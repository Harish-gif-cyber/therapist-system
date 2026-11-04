const nodemailer = require('nodemailer');

// In-memory event log / queue for dispatched notifications (inspected during tests/audits)
const notificationQueue = [];

let mailTransporter = null;

// Initialize Nodemailer if SMTP configured, else use test/stream transport
if (process.env.SMTP_HOST && process.env.SMTP_USER) {
  mailTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
} else {
  // Graceful fallback to ethereal/console transporter so server never throws
  nodemailer.createTestAccount().then((account) => {
    mailTransporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: account ? account.user : 'test_user',
        pass: account ? account.pass : 'test_pass',
      },
    });
  }).catch(() => {
    mailTransporter = null;
  });
}

/**
 * Event-Driven Notification Service
 */
class NotificationService {
  /**
   * Stubbed WhatsApp Layer - logs event payload and queues for webhook/cloud API
   */
  static async sendWhatsApp({ to, templateName, parameters }) {
    const payload = {
      channel: 'WHATSAPP',
      timestamp: new Date().toISOString(),
      to,
      templateName,
      parameters,
      status: 'QUEUED_STUB',
    };

    notificationQueue.push(payload);
    console.log(`[NotificationService:WhatsApp] [${templateName}] Simulated dispatch to ${to}:`, parameters);
    return { success: true, stub: true, queuedId: `wa_${Date.now()}` };
  }

  /**
   * Email Dispatcher using Nodemailer
   */
  static async sendEmail({ to, subject, htmlText, text }) {
    const payload = {
      channel: 'EMAIL',
      timestamp: new Date().toISOString(),
      to,
      subject,
      status: 'SENT',
    };

    try {
      if (mailTransporter) {
        const info = await mailTransporter.sendMail({
          from: process.env.EMAIL_FROM || '"Unfazed Therapy" <care@unfazed.in>',
          to,
          subject,
          text: text || '',
          html: htmlText || `<p>${text}</p>`,
        });
        payload.messageId = info.messageId;
        console.log(`[NotificationService:Email] Dispatched to ${to}: ${subject} (id: ${info.messageId})`);
      } else {
        console.log(`[NotificationService:Email Mock] Dispatched to ${to}: ${subject}`);
      }
    } catch (err) {
      console.warn(`[NotificationService:Email Error] Failed to send email to ${to}: ${err.message}`);
      payload.status = 'FAILED';
      payload.error = err.message;
    }

    notificationQueue.push(payload);
    return payload;
  }

  /**
   * Domain Event: Booking Confirmed
   */
  static async notifyBookingConfirmed({ client, therapist, session }) {
    const dateStr = new Date(session.start_time).toLocaleString('en-IN', {
      timeZone: therapist.timeZone || 'Asia/Kolkata',
      dateStyle: 'full',
      timeStyle: 'short',
    });

    // 1. Send Email to Client
    await this.sendEmail({
      to: client.email,
      subject: `Confirmed: Therapy Session with ${therapist.name}`,
      htmlText: `
        <div style="font-family: sans-serif; padding: 20px; line-height: 1.6; color: #334155;">
          <h2 style="color: #0f766e;">Your session is confirmed</h2>
          <p>Hi ${client.name},</p>
          <p>Your session with <strong>${therapist.name}</strong> is scheduled for:</p>
          <p style="background: #f0fdf4; padding: 12px; border-radius: 6px; font-weight: 600; color: #166534;">
            📅 ${dateStr}
          </p>
          <p>Meeting link: <a href="${session.meeting_link}" target="_blank">${session.meeting_link}</a></p>
          <p>Best regards,<br/>${therapist.name} & The Unfazed Team</p>
        </div>
      `,
    });

    // 2. Dispatch stubbed WhatsApp notification
    if (client.phone) {
      await this.sendWhatsApp({
        to: client.phone,
        templateName: 'booking_confirmation_v1',
        parameters: {
          clientName: client.name,
          therapistName: therapist.name,
          dateTime: dateStr,
          meetingLink: session.meeting_link,
        },
      });
    }

    return true;
  }

  /**
   * Domain Event: 24-Hour Reminder
   */
  static async notify24hReminder({ client, therapist, session }) {
    const dateStr = new Date(session.start_time).toLocaleTimeString('en-IN', {
      timeZone: therapist.timeZone || 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
    });

    if (client.phone) {
      await this.sendWhatsApp({
        to: client.phone,
        templateName: 'session_reminder_24h',
        parameters: {
          clientName: client.name,
          therapistName: therapist.name,
          time: dateStr,
          meetingLink: session.meeting_link,
        },
      });
    }
  }

  /**
   * Domain Event: Post-Session Follow-Up & Shared Notes Ready
   */
  static async notifyPostSession({ client, therapist, session }) {
    await this.sendEmail({
      to: client.email,
      subject: `Session Follow-Up & Resources from ${therapist.name}`,
      htmlText: `
        <div style="font-family: sans-serif; padding: 20px; color: #334155;">
          <h3 style="color: #0f766e;">Thank you for attending today's session</h3>
          <p>Hi ${client.name},</p>
          <p>Your therapist ${therapist.name} has shared updated reflections and resources in your private client portal.</p>
          <p>You can access your portal at any time to review shared notes and book your next appointment.</p>
        </div>
      `,
    });
  }

  /**
   * Domain Event: Payment Received & Invoice Issued
   */
  static async notifyPaymentSuccess({ client, therapist, payment, invoiceUrl }) {
    await this.sendEmail({
      to: client.email,
      subject: `Payment Receipt: ₹${payment.amount} for session with ${therapist.name}`,
      htmlText: `
        <div style="font-family: sans-serif; padding: 20px; color: #334155;">
          <h3>Payment Confirmation</h3>
          <p>Hi ${client.name},</p>
          <p>We received your payment of <strong>₹${payment.amount}</strong> for session / package ID: ${payment._id}.</p>
          <p>Invoice number: <strong>${payment.invoice_number || 'INV-' + payment._id}</strong></p>
        </div>
      `,
    });
  }

  /**
   * Domain Event: Waitlist Slot Freed
   */
  static async notifyWaitlistSlot({ client, therapist, slotDate }) {
    await this.sendEmail({
      to: client.email,
      subject: `A slot has opened up with ${therapist.name}!`,
      text: `Hi ${client.name}, a slot has freed up on ${slotDate}. Visit the booking page to reserve it.`,
    });
  }

  static getQueue() {
    return notificationQueue;
  }
}

module.exports = NotificationService;
