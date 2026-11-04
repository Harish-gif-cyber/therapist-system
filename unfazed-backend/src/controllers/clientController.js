const Client = require('../models/Client');
const Session = require('../models/Session');
const Payment = require('../models/Payment');
const SessionNote = require('../models/SessionNote');
const ClientPackage = require('../models/ClientPackage');
const Therapist = require('../models/Therapist');
const crypto = require('crypto');

/**
 * List clients with sorting, filtering by status or search keyword
 */
exports.getClients = async (req, res, next) => {
  try {
    const { status, search, tag, sortBy = 'createdAt', order = 'desc' } = req.query;

    const query = { therapist_id: req.therapist._id };

    if (status && status !== 'all') {
      query.status = status;
    }

    if (tag) {
      query.tags = tag;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const sortOrder = order === 'asc' ? 1 : -1;
    const clients = await Client.find(query).sort({ [sortBy]: sortOrder });

    res.json({
      success: true,
      count: clients.length,
      clients,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Create a new client (Gated by canAccess('create_client'))
 */
exports.createClient = async (req, res, next) => {
  try {
    const { name, email, phone, tags, status } = req.body;

    if (!name || !email) {
      return res.status(400).json({ success: false, message: 'Name and email are required.' });
    }

    const accessToken = crypto.randomBytes(24).toString('hex');

    const client = await Client.create({
      therapist_id: req.therapist._id,
      name,
      email: email.toLowerCase(),
      phone,
      tags: tags || ['Individual', 'New Client'],
      status: status || 'active',
      access_token: accessToken,
    });

    res.status(201).json({
      success: true,
      client,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get individual client profile with aggregated session history, payment history, and notes
 */
exports.getClientProfile = async (req, res, next) => {
  try {
    const { clientId } = req.params;

    const client = await Client.findOne({
      _id: clientId,
      therapist_id: req.therapist._id,
    });

    if (!client) {
      return res.status(404).json({ success: false, message: 'Client not found.' });
    }

    // Aggregate sessions
    const sessions = await Session.find({
      client_id: clientId,
      therapist_id: req.therapist._id,
    }).sort({ start_time: -1 });

    // Aggregate payments
    const payments = await Payment.find({
      client_id: clientId,
      therapist_id: req.therapist._id,
    }).sort({ createdAt: -1 });

    // Aggregate clinical notes (Therapist can see both private and shared notes)
    const notes = await SessionNote.find({
      client_id: clientId,
      therapist_id: req.therapist._id,
    }).sort({ session_date: -1 });

    // Active client packages
    const packages = await ClientPackage.find({
      client_id: clientId,
      therapist_id: req.therapist._id,
    }).populate('package_id');

    res.json({
      success: true,
      client,
      sessions,
      payments,
      notes,
      packages,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Update client details or tags
 */
exports.updateClient = async (req, res, next) => {
  try {
    const { clientId } = req.params;
    const allowed = ['name', 'email', 'phone', 'status', 'tags'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const client = await Client.findOneAndUpdate(
      { _id: clientId, therapist_id: req.therapist._id },
      updates,
      { new: true }
    );

    if (!client) {
      return res.status(404).json({ success: false, message: 'Client not found.' });
    }

    res.json({
      success: true,
      client,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Client Portal API: Fetch client profile, upcoming sessions, and ONLY shared notes
 * (CRITICAL: Private notes are strictly excluded!)
 */
exports.getClientPortalData = async (req, res, next) => {
  try {
    const { token } = req.query;
    const { clientId } = req.params;

    let client = null;
    if (clientId) {
      client = await Client.findById(clientId);
    } else if (token) {
      client = await Client.findOne({ access_token: token });
    }

    if (!client) {
      return res.status(404).json({ success: false, message: 'Client access portal not found.' });
    }

    const therapist = await Therapist.findById(client.therapist_id).select(
      'name title slug avatar consultation_fee clinic_address phone timeZone'
    );

    const sessions = await Session.find({
      client_id: client._id,
      status: { $in: ['scheduled', 'completed'] },
    }).sort({ start_time: -1 });

    // Enforce at the API level: ONLY shared notes are returned!
    const sharedNotes = await SessionNote.find({
      client_id: client._id,
      type: 'shared', // STRICT ENFORCEMENT
    })
      .select('title content format session_date tags createdAt')
      .sort({ session_date: -1 });

    const packages = await ClientPackage.find({
      client_id: client._id,
      status: 'active',
    }).populate('package_id');

    res.json({
      success: true,
      client: {
        id: client._id,
        name: client.name,
        email: client.email,
        phone: client.phone,
        status: client.status,
        intake: client.intake,
        consent: client.consent,
        access_token: client.access_token,
      },
      therapist,
      sessions,
      sharedNotes, // Only shared notes!
      packages,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Submit or update intake form & digital consent
 */
exports.submitIntakeAndConsent = async (req, res, next) => {
  try {
    const { clientId } = req.params;
    const { intake, consent } = req.body;

    const updatePayload = {};

    if (intake) {
      updatePayload.intake = intake;
    }

    if (consent) {
      updatePayload.consent = {
        agreed: Boolean(consent.agreed),
        timestamp: new Date(),
        ip_address: req.ip || req.headers['x-forwarded-for'] || '127.0.0.1',
        terms_version: consent.terms_version || 'v1.0-2025',
        client_signature_name: consent.client_signature_name || req.body.name,
      };
    }

    const client = await Client.findByIdAndUpdate(clientId, updatePayload, { new: true });
    if (!client) {
      return res.status(404).json({ success: false, message: 'Client not found.' });
    }

    res.json({
      success: true,
      message: 'Intake and consent submitted successfully.',
      client,
    });
  } catch (err) {
    next(err);
  }
};
