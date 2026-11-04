const mongoose = require('mongoose');

const SoapDataSchema = new mongoose.Schema(
  {
    subjective: { type: String, default: '' }, // Client's reported experiences, mood, feelings
    objective: { type: String, default: '' },  // Clinician's factual observations, behavior, affect
    assessment: { type: String, default: '' }, // Clinical synthesis, DSM/ICD impressions, progress
    plan: { type: String, default: '' },       // Next steps, homework, upcoming intervention
  },
  { _id: false }
);

const DapDataSchema = new mongoose.Schema(
  {
    description: { type: String, default: '' }, // Description of session content & client state
    assessment: { type: String, default: '' },  // Clinical evaluation of progress & response
    plan: { type: String, default: '' },        // Treatment plan and immediate tasks
  },
  { _id: false }
);

const SessionNoteSchema = new mongoose.Schema(
  {
    therapist_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Therapist',
      required: [true, 'Therapist reference is required'],
      index: true,
    },
    client_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      required: [true, 'Client reference is required'],
      index: true,
    },
    session_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Session',
    },
    // CRITICAL: Type field enforces private vs. shared notes
    type: {
      type: String,
      enum: ['private', 'shared'],
      required: [true, 'Note type (private or shared) is required'],
      default: 'private',
      index: true,
    },
    format: {
      type: String,
      enum: ['freeform', 'soap', 'dap'],
      default: 'freeform',
    },
    title: {
      type: String,
      default: 'Session Clinical Note',
    },
    content: {
      type: String,
      default: '', // Rich text or markdown content for freeform notes
    },
    soap_data: {
      type: SoapDataSchema,
      default: () => ({}),
    },
    dap_data: {
      type: DapDataSchema,
      default: () => ({}),
    },
    tags: {
      type: [String],
      default: [],
    },
    session_date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('SessionNote', SessionNoteSchema);
