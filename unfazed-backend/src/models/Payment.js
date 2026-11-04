const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema(
  {
    therapist_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Therapist',
      required: [true, 'Therapist ID is required'],
      index: true,
    },
    client_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      required: [true, 'Client ID is required'],
      index: true,
    },
    session_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Session',
    },
    package_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Package',
    },
    amount: {
      type: Number,
      required: [true, 'Payment amount is required'], // in INR
    },
    currency: {
      type: String,
      default: 'INR',
    },
    platform_fee: {
      type: Number,
      default: 0, // e.g. 2% or flat fee
    },
    gst_rate_percent: {
      type: Number,
      default: 18, // 18% GST standard in India
    },
    gst_amount: {
      type: Number,
      default: 0,
    },
    net_amount: {
      type: Number,
      default: 0, // Amount therapist actually receives (Amount - platform fee)
    },
    gateway_order_id: {
      type: String,
      index: true,
    },
    gateway_transaction_id: {
      type: String, // razorpay_payment_id
      index: true,
    },
    gateway_signature: {
      type: String,
    },
    status: {
      type: String,
      enum: ['created', 'pending', 'paid', 'failed', 'refunded'],
      default: 'created',
      index: true,
    },
    payment_method: {
      type: String,
      default: 'UPI / Card',
    },
    invoice_number: {
      type: String,
      unique: true,
      sparse: true,
    },
    invoice_pdf_path: {
      type: String,
    },
    invoice_generated_at: {
      type: Date,
    },
    notes: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Payment', PaymentSchema);
