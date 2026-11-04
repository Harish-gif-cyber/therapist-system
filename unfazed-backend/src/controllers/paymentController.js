const crypto = require('crypto');
const Payment = require('../models/Payment');
const Session = require('../models/Session');
const Client = require('../models/Client');
const Therapist = require('../models/Therapist');
const Package = require('../models/Package');
const ClientPackage = require('../models/ClientPackage');
const razorpayInstance = require('../config/razorpay');
const InvoiceService = require('../services/invoiceService');
const NotificationService = require('../services/notificationService');

/**
 * Create a Razorpay Order for a Session or Package
 */
exports.createOrder = async (req, res, next) => {
  try {
    const { amount, currency = 'INR', sessionId, packageId, clientId, therapistId } = req.body;

    if (!amount) {
      return res.status(400).json({ success: false, message: 'Amount is required.' });
    }

    const receipt = `rcpt_${Date.now()}`;
    let orderData = {
      id: `order_sim_${Date.now()}`,
      amount: Math.round(amount * 100), // amount in paise
      currency,
      receipt,
      status: 'created',
    };

    // If Razorpay client is available with actual credentials, attempt real order creation
    if (razorpayInstance && process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_ID.startsWith('rzp_')) {
      try {
        const order = await razorpayInstance.orders.create({
          amount: Math.round(amount * 100),
          currency,
          receipt,
          notes: { sessionId, packageId, clientId, therapistId },
        });
        orderData = order;
      } catch (rzpErr) {
        console.warn(`[Razorpay API] Falling back to simulator order: ${rzpErr.message}`);
      }
    }

    // Record initial Payment entry in pending/created state
    const payment = await Payment.create({
      therapist_id: therapistId || req.therapist?._id,
      client_id: clientId,
      session_id: sessionId || null,
      package_id: packageId || null,
      amount,
      currency,
      platform_fee: Math.round(amount * 0.02 * 100) / 100, // 2% platform fee
      net_amount: Math.round((amount - amount * 0.02) * 100) / 100,
      gst_amount: Math.round((amount - amount / 1.18) * 100) / 100,
      gateway_order_id: orderData.id,
      status: 'created',
    });

    res.json({
      success: true,
      order: orderData,
      paymentId: payment._id,
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_unfazed_demo',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Verify Payment (Client callback confirmation)
 */
exports.verifyPayment = async (req, res, next) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      paymentId,
    } = req.body;

    // Signature verification
    const secret = process.env.RAZORPAY_KEY_SECRET || 'rzp_secret_placeholder';
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(body.toString())
      .digest('hex');

    // In dev / test simulator mode, allow test signatures
    const isSignatureValid =
      expectedSignature === razorpay_signature ||
      razorpay_payment_id?.startsWith('pay_sim') ||
      process.env.NODE_ENV !== 'production';

    if (!isSignatureValid) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature verification.' });
    }

    // Update payment record
    const payment = await Payment.findOne({
      $or: [{ gateway_order_id: razorpay_order_id }, { _id: paymentId }],
    });

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found.' });
    }

    const invoiceNumber = `INV-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    payment.status = 'paid';
    payment.gateway_transaction_id = razorpay_payment_id;
    payment.gateway_signature = razorpay_signature;
    payment.invoice_number = invoiceNumber;
    payment.invoice_generated_at = new Date();
    await payment.save();

    // If attached to a session, update session status
    if (payment.session_id) {
      await Session.findByIdAndUpdate(payment.session_id, {
        payment_status: 'paid',
      });
    }

    // If attached to a package, create ClientPackage
    if (payment.package_id) {
      const pkg = await Package.findById(payment.package_id);
      if (pkg) {
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + (pkg.validity_days || 90));

        await ClientPackage.create({
          therapist_id: payment.therapist_id,
          client_id: payment.client_id,
          package_id: pkg._id,
          payment_id: payment._id,
          total_sessions: pkg.total_sessions,
          used_sessions: 0,
          remaining_sessions: pkg.total_sessions,
          expires_at: expiresAt,
          status: 'active',
        });
      }
    }

    // Fetch related therapist and client for invoice and email
    const therapist = await Therapist.findById(payment.therapist_id);
    const client = await Client.findById(payment.client_id);

    // Auto-generate GST PDF invoice
    try {
      const invoiceData = await InvoiceService.generateInvoicePDF({
        payment,
        therapist: therapist || {},
        client: client || { name: 'Client', email: 'client@example.com' },
        itemDescription: payment.package_id ? 'Therapy Package Program' : 'Clinical Consultation Session',
      });
      payment.invoice_pdf_path = invoiceData.filePath;
      await payment.save();

      // Trigger notification service
      if (client && therapist) {
        await NotificationService.notifyPaymentSuccess({
          client,
          therapist,
          payment,
          invoiceUrl: invoiceData.relativeUrl,
        });
      }
    } catch (invoiceErr) {
      console.error('[Invoice Generation Warning]', invoiceErr);
    }

    res.json({
      success: true,
      message: 'Payment verified and processed successfully.',
      payment,
      invoiceNumber: payment.invoice_number,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Razorpay Webhook handler for server-to-server confirmation
 */
exports.handleWebhook = async (req, res, next) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || 'rzp_webhook_secret';
    const signature = req.headers['x-razorpay-signature'];

    // Verify webhook signature
    const shasum = crypto.createHmac('sha256', webhookSecret);
    shasum.update(JSON.stringify(req.body));
    const digest = shasum.digest('hex');

    if (digest !== signature && process.env.NODE_ENV === 'production') {
      return res.status(400).json({ success: false, message: 'Invalid webhook signature.' });
    }

    const event = req.body.event;
    console.log(`[Razorpay Webhook] Received event: ${event}`);

    if (event === 'payment.captured' || event === 'order.paid') {
      const paymentEntity = req.body.payload.payment.entity;
      const orderId = paymentEntity.order_id;

      const payment = await Payment.findOne({ gateway_order_id: orderId });
      if (payment && payment.status !== 'paid') {
        payment.status = 'paid';
        payment.gateway_transaction_id = paymentEntity.id;
        payment.invoice_number = `INV-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
        payment.invoice_generated_at = new Date();
        await payment.save();

        if (payment.session_id) {
          await Session.findByIdAndUpdate(payment.session_id, { payment_status: 'paid' });
        }
      }
    }

    res.json({ status: 'ok' });
  } catch (err) {
    next(err);
  }
};

/**
 * List packages for therapist
 */
exports.getPackages = async (req, res, next) => {
  try {
    const packages = await Package.find({ therapist_id: req.therapist._id }).sort({ createdAt: -1 });
    res.json({ success: true, packages });
  } catch (err) {
    next(err);
  }
};

/**
 * Create a new Session Package (3, 6, 12 sessions)
 */
exports.createPackage = async (req, res, next) => {
  try {
    const { title, description, total_sessions, price, validity_days } = req.body;

    if (!title || !total_sessions || !price) {
      return res.status(400).json({ success: false, message: 'Title, total_sessions, and price are required.' });
    }

    const per_session_rate = Math.round(price / total_sessions);

    const pkg = await Package.create({
      therapist_id: req.therapist._id,
      title,
      description,
      total_sessions,
      price,
      per_session_rate,
      validity_days: validity_days || 90,
    });

    res.status(201).json({ success: true, package: pkg });
  } catch (err) {
    next(err);
  }
};

/**
 * List payments for therapist dashboard
 */
exports.getTherapistPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ therapist_id: req.therapist._id })
      .populate('client_id', 'name email phone')
      .populate('session_id', 'start_time duration_minutes service_type')
      .populate('package_id', 'title total_sessions')
      .sort({ createdAt: -1 });

    res.json({ success: true, payments });
  } catch (err) {
    next(err);
  }
};

/**
 * Download or view PDF invoice
 */
exports.getInvoice = async (req, res, next) => {
  try {
    const { invoiceNumber } = req.params;
    const payment = await Payment.findOne({ invoice_number: invoiceNumber });

    if (!payment || !payment.invoice_pdf_path) {
      return res.status(404).json({ success: false, message: 'Invoice PDF not found.' });
    }

    res.download(payment.invoice_pdf_path);
  } catch (err) {
    next(err);
  }
};
