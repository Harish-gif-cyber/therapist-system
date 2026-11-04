const mongoose = require('mongoose');

const IntakeDemographicsSchema = new mongoose.Schema(
  {
    age: { type: Number },
    gender: { type: String, enum: ['Female', 'Male', 'Non-Binary', 'Prefer not to say', 'Other'], default: 'Prefer not to say' },
    occupation: { type: String },
    emergency_contact_name: { type: String },
    emergency_contact_phone: { type: String },
    relationship: { type: String },
  },
  { _id: false }
);

const IntakeSchema = new mongoose.Schema(
  {
    demographics: { type: IntakeDemographicsSchema, default: () => ({}) },
    presenting_concern: { type: String, default: '' },
    history: { type: String, default: '' },
    previous_therapy: { type: Boolean, default: false },
    current_medications: { type: String, default: 'None' },
    goals_for_therapy: { type: String, default: '' },
    custom_fields: { type: Map, of: mongoose.Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

const ConsentSchema = new mongoose.Schema(
  {
    agreed: { type: Boolean, default: false },
    timestamp: { type: Date },
    ip_address: { type: String, default: '127.0.0.1' },
    terms_version: { type: String, default: 'v1.0-2025' },
    client_signature_name: { type: String },
  },
  { _id: false }
);

const ClientSchema = new mongoose.Schema(
  {
    therapist_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Therapist',
      required: [true, 'Therapist ID reference is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Client name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Client email is required'],
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'prospective', 'completed'],
      default: 'active',
      index: true,
    },
    tags: {
      type: [String],
      default: ['Individual', 'New Client'],
    },
    intake: {
      type: IntakeSchema,
      default: () => ({}),
    },
    consent: {
      type: ConsentSchema,
      default: () => ({}),
    },
    last_session: {
      type: Date,
    },
    access_token: {
      type: String,
      // Lightweight token allowing client to view their personal portal
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure uniqueness of client per therapist
ClientSchema.index({ therapist_id: 1, email: 1 });

module.exports = mongoose.model('Client', ClientSchema);
