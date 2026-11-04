const mongoose = require('mongoose');

const TherapistSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Therapist name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/\S+@\S+\.\S+/, 'Please provide a valid email'],
    },
    password_hash: {
      type: String,
      required: [true, 'Password is required'],
      select: false, // Don't return password in normal queries
    },
    slug: {
      type: String,
      required: [true, 'Unique profile slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      default: 'Licensed Clinical Psychologist',
    },
    bio: {
      type: String,
      default: 'Dedicated to helping individuals navigate stress, anxiety, life transitions, and emotional well-being through evidence-based psychotherapy.',
    },
    specializations: {
      type: [String],
      default: ['Anxiety & Depression', 'Cognitive Behavioral Therapy (CBT)', 'Stress Management', 'Relationship Counseling'],
    },
    languages: {
      type: [String],
      default: ['English', 'Hindi'],
    },
    credentials: {
      type: String,
      default: 'M.Phil Clinical Psychology, RCI Registered (A12345)',
    },
    experience_years: {
      type: Number,
      default: 8,
    },
    consultation_fee: {
      type: Number,
      default: 1500, // INR
    },
    currency: {
      type: String,
      default: 'INR',
    },
    avatar: {
      type: String,
      default: 'https://images.unsplash.com/photo-1594824813637-c737976e1966?w=400&auto=format&fit=crop&q=80',
    },
    phone: {
      type: String,
      default: '+91 98765 43210',
    },
    clinic_address: {
      type: String,
      default: 'Online Consultations & Clinic #204, Indiranagar, Bengaluru',
    },
    subscription_tier: {
      type: String,
      default: 'Starter', // Starter, Pro, Practice
      ref: 'SubscriptionTierConfig',
    },
    subscription_status: {
      type: String,
      enum: ['active', 'trial', 'past_due', 'cancelled'],
      default: 'active',
    },
    subscription_valid_until: {
      type: Date,
      default: () => new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
    },
    timeZone: {
      type: String,
      default: 'Asia/Kolkata',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Therapist', TherapistSchema);
