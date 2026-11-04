const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Therapist = require('../models/Therapist');
const Availability = require('../models/Availability');
const { generateUniqueSlug } = require('../utils/generateSlug');
const { getTherapistEntitlements } = require('../services/entitlementService');

const JWT_SECRET = process.env.JWT_SECRET || 'unfazed_jwt_super_secret_key_2025';

function signToken(therapist) {
  return jwt.sign(
    {
      id: therapist._id,
      email: therapist.email,
      role: 'therapist',
      slug: therapist.slug,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, bio, specializations, languages, consultation_fee, credentials, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
    }

    const existing = await Therapist.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'A therapist with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);
    const slug = await generateUniqueSlug(name, Therapist);

    const therapist = await Therapist.create({
      name,
      email: email.toLowerCase(),
      password_hash,
      slug,
      bio: bio || undefined,
      specializations: specializations || undefined,
      languages: languages || undefined,
      consultation_fee: consultation_fee || 1500,
      credentials: credentials || undefined,
      phone: phone || undefined,
      subscription_tier: 'Starter',
    });

    // Automatically create default availability schedule
    await Availability.create({
      therapist_id: therapist._id,
      timeZone: 'Asia/Kolkata',
      buffer_minutes: 10,
      session_durations: [30, 45, 60, 90],
    });

    const token = signToken(therapist);
    const entitlements = await getTherapistEntitlements(therapist._id);

    res.status(201).json({
      success: true,
      token,
      therapist: {
        id: therapist._id,
        name: therapist.name,
        email: therapist.email,
        slug: therapist.slug,
        subscription_tier: therapist.subscription_tier,
      },
      entitlements,
    });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password.' });
    }

    const therapist = await Therapist.findOne({ email: email.toLowerCase() }).select('+password_hash');
    if (!therapist) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, therapist.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = signToken(therapist);
    const entitlements = await getTherapistEntitlements(therapist._id);

    const safeTherapist = therapist.toObject();
    delete safeTherapist.password_hash;

    res.json({
      success: true,
      token,
      therapist: safeTherapist,
      entitlements,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const therapist = await Therapist.findById(req.therapist._id);
    const entitlements = await getTherapistEntitlements(req.therapist._id);

    res.json({
      success: true,
      therapist,
      entitlements,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'title',
      'bio',
      'specializations',
      'languages',
      'credentials',
      'experience_years',
      'consultation_fee',
      'avatar',
      'phone',
      'clinic_address',
      'timeZone',
    ];

    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    // If name changed, optionally regenerate slug if requested
    if (req.body.name && req.body.regenerateSlug) {
      updates.slug = await generateUniqueSlug(req.body.name, Therapist, req.therapist._id);
    }

    const updated = await Therapist.findByIdAndUpdate(req.therapist._id, updates, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      therapist: updated,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateTier = async (req, res, next) => {
  try {
    const { tier } = req.body;
    if (!['Starter', 'Pro', 'Practice'].includes(tier)) {
      return res.status(400).json({ success: false, message: 'Invalid tier specified.' });
    }

    const updated = await Therapist.findByIdAndUpdate(
      req.therapist._id,
      {
        subscription_tier: tier,
        subscription_status: 'active',
        subscription_valid_until: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      },
      { new: true }
    );

    const entitlements = await getTherapistEntitlements(req.therapist._id);

    res.json({
      success: true,
      message: `Plan updated to ${tier}`,
      therapist: updated,
      entitlements,
    });
  } catch (err) {
    next(err);
  }
};
