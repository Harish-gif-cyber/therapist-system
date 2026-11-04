const mongoose = require('mongoose');

const SessionSchema = new mongoose.Schema(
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
    package_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ClientPackage',
    },
    start_time: {
      type: Date,
      required: [true, 'Start time is required'],
      index: true,
    },
    end_time: {
      type: Date,
      required: [true, 'End time is required'],
    },
    duration_minutes: {
      type: Number,
      enum: [30, 45, 50, 60, 90],
      default: 50,
    },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled', 'no_show'],
      default: 'scheduled',
      index: true,
    },
    service_type: {
      type: String,
      default: 'Individual Psychotherapy',
    },
    fee: {
      type: Number,
      required: true,
      default: 1500,
    },
    meeting_link: {
      type: String,
      default: 'https://meet.google.com/unfazed-session',
    },
    cancellation_reason: {
      type: String,
    },
    payment_status: {
      type: String,
      enum: ['pending', 'paid', 'package_credit', 'refunded'],
      default: 'pending',
    },
    notes_count: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent double booking at the database index level
SessionSchema.index({ therapist_id: 1, start_time: 1, status: 1 });

module.exports = mongoose.model('Session', SessionSchema);
