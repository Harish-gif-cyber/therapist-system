const mongoose = require('mongoose');

const TierCapsSchema = new mongoose.Schema(
  {
    max_active_clients: {
      type: Number,
      required: true,
      default: 5, // -1 means unlimited
    },
    max_packages: {
      type: Number,
      default: 2,
    },
    analytics_history_days: {
      type: Number,
      default: 30, // 30 days for Starter, 365 for Pro, -1 for Enterprise
    },
    storage_mb: {
      type: Number,
      default: 500,
    },
  },
  { _id: false }
);

const FeatureFlagsSchema = new mongoose.Schema(
  {
    soap_dap_templates: {
      type: Boolean,
      default: false, // Only Pro & Practice get clinical SOAP/DAP templates
    },
    advanced_analytics: {
      type: Boolean,
      default: false, // Detailed trend breakdowns, cohort retention, no-show pipeline
    },
    whatsapp_reminders: {
      type: Boolean,
      default: false, // Automated WhatsApp reminder triggers
    },
    custom_branding: {
      type: Boolean,
      default: false, // Custom brand colors and logo on client portal
    },
    session_packages: {
      type: Boolean,
      default: true,
    },
    export_invoices: {
      type: Boolean,
      default: true,
    },
    priority_support: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const SubscriptionTierConfigSchema = new mongoose.Schema(
  {
    tier_id: {
      type: String,
      required: true,
      unique: true, // 'Starter', 'Pro', 'Practice'
      trim: true,
    },
    name: {
      type: String,
      required: true,
    },
    tagline: {
      type: String,
      default: '',
    },
    monthly_price: {
      type: Number,
      required: true, // Configuration-driven: 0, 1499, 2999
    },
    annual_price: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    caps: {
      type: TierCapsSchema,
      required: true,
      default: () => ({}),
    },
    feature_flags: {
      type: FeatureFlagsSchema,
      required: true,
      default: () => ({}),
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

module.exports = mongoose.model('SubscriptionTierConfig', SubscriptionTierConfigSchema);
