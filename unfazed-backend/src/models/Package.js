const mongoose = require('mongoose');

const PackageSchema = new mongoose.Schema(
  {
    therapist_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Therapist',
      required: [true, 'Therapist ID is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Package title is required'],
      trim: true, // e.g. "3-Session Kickstart", "6-Session Healing Bundle", "12-Session Deep Work"
    },
    description: {
      type: String,
      default: 'Discounted multi-session therapy package designed for steady, committed progress.',
    },
    total_sessions: {
      type: Number,
      required: [true, 'Total sessions count is required'],
      enum: [3, 4, 6, 8, 10, 12],
    },
    price: {
      type: Number,
      required: [true, 'Total price is required'], // Total amount in INR
    },
    per_session_rate: {
      type: Number,
      required: [true, 'Per-session rate is required'],
    },
    discount_percentage: {
      type: Number,
      default: 10,
    },
    validity_days: {
      type: Number,
      default: 90, // Valid for 3 months
    },
    is_active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Package', PackageSchema);
