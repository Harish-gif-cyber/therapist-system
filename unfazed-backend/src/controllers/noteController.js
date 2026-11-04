const SessionNote = require('../models/SessionNote');
const Session = require('../models/Session');
const Client = require('../models/Client');
const { canAccess } = require('../services/entitlementService');
const NotificationService = require('../services/notificationService');

/**
 * Get all clinical notes for a client (Therapist View - returns both private and shared)
 */
exports.getClientNotesForTherapist = async (req, res, next) => {
  try {
    const { clientId } = req.params;
    const { type, format } = req.query;

    const query = {
      client_id: clientId,
      therapist_id: req.therapist._id,
    };

    if (type && ['private', 'shared'].includes(type)) {
      query.type = type;
    }

    if (format && ['freeform', 'soap', 'dap'].includes(format)) {
      query.format = format;
    }

    const notes = await SessionNote.find(query).sort({ session_date: -1 });

    res.json({
      success: true,
      count: notes.length,
      notes,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Create a new clinical note (Therapist)
 * Gated by entitlement check if SOAP or DAP template is chosen!
 */
exports.createNote = async (req, res, next) => {
  try {
    const {
      client_id,
      session_id,
      type = 'private',
      format = 'freeform',
      title,
      content,
      soap_data,
      dap_data,
      tags,
      session_date,
    } = req.body;

    if (!client_id) {
      return res.status(400).json({ success: false, message: 'client_id is required.' });
    }

    // CRITICAL ENTITLEMENT CHECK:
    // If format is 'soap' or 'dap', enforce entitlement via canAccess()
    if (format === 'soap' || format === 'dap') {
      const access = await canAccess(req.therapist._id, 'soap_dap_templates');
      if (!access.allowed) {
        return res.status(403).json({
          success: false,
          upgradeRequired: true,
          featureKey: 'soap_dap_templates',
          message: access.reason || 'Structured SOAP & DAP templates require a Pro or Practice subscription.',
          tier: access.tier,
        });
      }
    }

    const note = await SessionNote.create({
      therapist_id: req.therapist._id,
      client_id,
      session_id: session_id || null,
      type, // 'private' or 'shared'
      format,
      title: title || (format.toUpperCase() + ' Clinical Note'),
      content: content || '',
      soap_data: soap_data || {},
      dap_data: dap_data || {},
      tags: tags || [],
      session_date: session_date || new Date(),
    });

    // If attached to a session, increment notes_count
    if (session_id) {
      await Session.findByIdAndUpdate(session_id, { $inc: { notes_count: 1 } });
    }

    // If marked as shared, notify client that notes/homework have been shared
    if (type === 'shared') {
      const client = await Client.findById(client_id);
      if (client) {
        await NotificationService.notifyPostSession({
          client,
          therapist: req.therapist,
          session: { _id: session_id },
        });
      }
    }

    res.status(201).json({
      success: true,
      note,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Update clinical note
 */
exports.updateNote = async (req, res, next) => {
  try {
    const { noteId } = req.params;
    const { type, format, title, content, soap_data, dap_data, tags } = req.body;

    // Check entitlement if converting to structured templates
    if (format === 'soap' || format === 'dap') {
      const access = await canAccess(req.therapist._id, 'soap_dap_templates');
      if (!access.allowed) {
        return res.status(403).json({
          success: false,
          upgradeRequired: true,
          featureKey: 'soap_dap_templates',
          message: access.reason,
        });
      }
    }

    const updates = {};
    if (type) updates.type = type;
    if (format) updates.format = format;
    if (title) updates.title = title;
    if (content !== undefined) updates.content = content;
    if (soap_data) updates.soap_data = soap_data;
    if (dap_data) updates.dap_data = dap_data;
    if (tags) updates.tags = tags;

    const note = await SessionNote.findOneAndUpdate(
      { _id: noteId, therapist_id: req.therapist._id },
      updates,
      { new: true }
    );

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found.' });
    }

    res.json({
      success: true,
      note,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Delete clinical note
 */
exports.deleteNote = async (req, res, next) => {
  try {
    const { noteId } = req.params;
    const note = await SessionNote.findOneAndDelete({
      _id: noteId,
      therapist_id: req.therapist._id,
    });

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found.' });
    }

    res.json({
      success: true,
      message: 'Note deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * CLIENT FACING ROUTE:
 * Strictly returns ONLY notes where type === 'shared'.
 * API / serializer level guarantee: private notes are strictly filtered out!
 */
exports.getSharedNotesForClient = async (req, res, next) => {
  try {
    const { clientId } = req.params;

    // STRICT GUARANTEE: type MUST be 'shared'
    const notes = await SessionNote.find({
      client_id: clientId,
      type: 'shared',
    })
      .select('title content format session_date tags createdAt updatedAt')
      .sort({ session_date: -1 });

    res.json({
      success: true,
      count: notes.length,
      notes,
    });
  } catch (err) {
    next(err);
  }
};
