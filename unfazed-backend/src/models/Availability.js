const mongoose = require('mongoose');

const TimeSlotSchema = new mongoose.Schema(
  {
    start_time: { type: String, required: true }, // "09:00"
    end_time: { type: String, required: true },   // "17:00"
  },
  { _id: false }
);

const DayScheduleSchema = new mongoose.Schema(
  {
    day_of_week: {
      type: Number,
      required: true,
      min: 0, // 0 = Sunday
      max: 6, // 6 = Saturday
    },
    is_active: {
      type: Boolean,
      default: true,
    },
    slots: {
      type: [TimeSlotSchema],
      default: [{ start_time: '09:00', end_time: '17:00' }],
    },
  },
  { _id: false }
);

const DateOverrideSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    is_available: { type: Boolean, default: true },
    slots: { type: [TimeSlotSchema], default: [] },
    reason: { type: String, default: '' },
  },
  { _id: false }
);

const BlockedSlotSchema = new mongoose.Schema(
  {
    start_time: { type: Date, required: true },
    end_time: { type: Date, required: true },
    reason: { type: String, default: 'Personal Block' },
  },
  { _id: false }
);

const AvailabilitySchema = new mongoose.Schema(
  {
    therapist_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Therapist',
      required: [true, 'Therapist ID is required'],
      unique: true,
      index: true,
    },
    timeZone: {
      type: String,
      default: 'Asia/Kolkata',
    },
    buffer_minutes: {
      type: Number,
      default: 10, // Buffer between sessions
      min: 0,
      max: 60,
    },
    session_durations: {
      type: [Number],
      default: [30, 45, 60, 90], // Supported session lengths in minutes
    },
    default_duration: {
      type: Number,
      default: 60,
    },
    weekly_schedule: {
      type: [DayScheduleSchema],
      default: () => [
        { day_of_week: 1, is_active: true, slots: [{ start_time: '09:00', end_time: '18:00' }] }, // Monday
        { day_of_week: 2, is_active: true, slots: [{ start_time: '09:00', end_time: '18:00' }] }, // Tuesday
        { day_of_week: 3, is_active: true, slots: [{ start_time: '09:00', end_time: '18:00' }] }, // Wednesday
        { day_of_week: 4, is_active: true, slots: [{ start_time: '09:00', end_time: '18:00' }] }, // Thursday
        { day_of_week: 5, is_active: true, slots: [{ start_time: '09:00', end_time: '18:00' }] }, // Friday
        { day_of_week: 6, is_active: true, slots: [{ start_time: '10:00', end_time: '14:00' }] }, // Saturday
        { day_of_week: 0, is_active: false, slots: [] },                                         // Sunday
      ],
    },
    date_overrides: {
      type: [DateOverrideSchema],
      default: [],
    },
    blocked_slots: {
      type: [BlockedSlotSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Availability', AvailabilitySchema);
