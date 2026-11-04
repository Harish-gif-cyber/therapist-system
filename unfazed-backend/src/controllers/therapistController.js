const Therapist = require('../models/Therapist');
const Package = require('../models/Package');
const Lead = require('../models/Lead');
const LeadDistributionService = require('../services/leadDistributionService');

/**
 * Public profile lookup by slug (e.g. /:slug -> unfazed.in/dr-sharma)
 */
exports.getPublicProfileBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const therapist = await Therapist.findOne({ slug: slug.toLowerCase() }).select('-password_hash');

    if (!therapist) {
      return res.status(404).json({
        success: false,
        message: 'Therapist profile not found for this custom URL.',
      });
    }

    // Retrieve active packages created by therapist
    const packages = await Package.find({
      therapist_id: therapist._id,
      is_active: true,
    }).sort({ total_sessions: 1 });

    res.json({
      success: true,
      therapist: {
        id: therapist._id,
        name: therapist.name,
        title: therapist.title,
        slug: therapist.slug,
        bio: therapist.bio,
        specializations: therapist.specializations,
        languages: therapist.languages,
        credentials: therapist.credentials,
        experience_years: therapist.experience_years,
        consultation_fee: therapist.consultation_fee,
        currency: therapist.currency,
        avatar: therapist.avatar,
        phone: therapist.phone,
        clinic_address: therapist.clinic_address,
        timeZone: therapist.timeZone,
      },
      packages,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Public submission of inquiry / contact lead
 */
exports.submitPublicInquiry = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const therapist = await Therapist.findOne({ slug: slug.toLowerCase() });
    if (!therapist) {
      return res.status(404).json({ success: false, message: 'Therapist not found.' });
    }

    const { name, email, phone, message, preferred_timing } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Please provide your name, email, and message.' });
    }

    const lead = await LeadDistributionService.captureLead({
      therapistId: therapist._id,
      name,
      email,
      phone,
      message,
      preferred_timing,
    });

    res.status(201).json({
      success: true,
      message: 'Inquiry sent successfully to the therapist.',
      leadId: lead._id,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Therapist views received leads/inquiries
 */
exports.getLeads = async (req, res, next) => {
  try {
    const leads = await Lead.find({ therapist_id: req.therapist._id }).sort({ createdAt: -1 });
    res.json({
      success: true,
      leads,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Therapist updates lead status
 */
exports.updateLeadStatus = async (req, res, next) => {
  try {
    const { leadId } = req.params;
    const { status } = req.body;

    const lead = await Lead.findOneAndUpdate(
      { _id: leadId, therapist_id: req.therapist._id },
      { status },
      { new: true }
    );

    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found.' });
    }

    res.json({
      success: true,
      lead,
    });
  } catch (err) {
    next(err);
  }
};
