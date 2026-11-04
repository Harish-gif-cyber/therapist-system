const Lead = require('../models/Lead');
const Therapist = require('../models/Therapist');
const NotificationService = require('./notificationService');

class LeadDistributionService {
  /**
   * Distribute an incoming public profile inquiry to the designated therapist
   */
  static async captureLead({ therapistId, name, email, phone, message, preferred_timing }) {
    const therapist = await Therapist.findById(therapistId);
    if (!therapist) {
      throw new Error('Therapist not found');
    }

    const lead = await Lead.create({
      therapist_id: therapistId,
      name,
      email,
      phone,
      message,
      preferred_timing,
      status: 'new',
    });

    // Notify therapist via email about new prospect
    await NotificationService.sendEmail({
      to: therapist.email,
      subject: `New Client Inquiry from ${name}`,
      htmlText: `
        <div style="font-family: sans-serif; padding: 20px;">
          <h3 style="color: #0f766e;">You received a new inquiry on Unfazed</h3>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Phone:</strong> ${phone || 'Not provided'}</p>
          <p><strong>Message:</strong></p>
          <blockquote style="background: #f1f5f9; padding: 10px 15px; border-left: 4px solid #0f766e;">
            ${message}
          </blockquote>
          <p>You can manage this lead directly in your Unfazed Therapist Dashboard.</p>
        </div>
      `,
    });

    return lead;
  }
}

module.exports = LeadDistributionService;
