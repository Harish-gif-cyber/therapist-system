const Therapist = require('../models/Therapist');
const Client = require('../models/Client');
const SubscriptionTierConfig = require('../models/SubscriptionTierConfig');

/**
 * Default tier configuration fallback in case database tier configs are not initialized
 */
const DEFAULT_TIERS = {
  Starter: {
    tier_id: 'Starter',
    name: 'Starter Plan',
    monthly_price: 0,
    caps: {
      max_active_clients: 5,
      max_packages: 1,
      analytics_history_days: 30,
      storage_mb: 250,
    },
    feature_flags: {
      soap_dap_templates: false,
      advanced_analytics: false,
      whatsapp_reminders: false,
      custom_branding: false,
      session_packages: true,
      export_invoices: true,
    },
  },
  Pro: {
    tier_id: 'Pro',
    name: 'Professional Practice',
    monthly_price: 1499,
    caps: {
      max_active_clients: 30,
      max_packages: 5,
      analytics_history_days: 365,
      storage_mb: 2000,
    },
    feature_flags: {
      soap_dap_templates: true,
      advanced_analytics: true,
      whatsapp_reminders: true,
      custom_branding: true,
      session_packages: true,
      export_invoices: true,
    },
  },
  Practice: {
    tier_id: 'Practice',
    name: 'Clinic & Group Practice',
    monthly_price: 3499,
    caps: {
      max_active_clients: -1, // Unlimited
      max_packages: 20,
      analytics_history_days: -1,
      storage_mb: 10000,
    },
    feature_flags: {
      soap_dap_templates: true,
      advanced_analytics: true,
      whatsapp_reminders: true,
      custom_branding: true,
      session_packages: true,
      export_invoices: true,
    },
  },
};

/**
 * Fetch therapist's active tier configuration
 */
async function getTierConfig(tierId) {
  const config = await SubscriptionTierConfig.findOne({ tier_id: tierId, is_active: true });
  if (config) {
    return config.toObject();
  }
  return DEFAULT_TIERS[tierId] || DEFAULT_TIERS['Starter'];
}

/**
 * Centralized Entitlement Service function: canAccess(therapistId, featureKey, context)
 *
 * Supported feature keys:
 *  - 'create_client': checks active client cap
 *  - 'soap_dap_templates': checks if clinician can use structured clinical SOAP/DAP notes
 *  - 'advanced_analytics': checks if clinician can view deep cohort/no-show analytics
 *  - 'whatsapp_reminders': checks automated WhatsApp notifications
 *  - 'custom_branding': checks custom portal branding
 *  - 'session_packages': checks multi-session packages
 */
async function canAccess(therapistId, featureKey, context = {}) {
  const therapist = await Therapist.findById(therapistId).select('subscription_tier subscription_status subscription_valid_until');
  if (!therapist) {
    return {
      allowed: false,
      reason: 'Therapist not found',
      featureKey,
    };
  }

  const tierId = therapist.subscription_tier || 'Starter';
  const tierConfig = await getTierConfig(tierId);

  // Check feature-specific logic
  switch (featureKey) {
    case 'create_client': {
      const maxClients = tierConfig.caps?.max_active_clients ?? 5;
      if (maxClients === -1) {
        return { allowed: true, tier: tierId, limit: 'unlimited' };
      }

      const activeCount = await Client.countDocuments({
        therapist_id: therapistId,
        status: 'active',
      });

      if (activeCount >= maxClients) {
        return {
          allowed: false,
          reason: `Active client limit reached for your ${tierConfig.name} (${activeCount}/${maxClients}). Upgrade to Pro for up to 30 clients or Practice for unlimited.`,
          featureKey,
          currentCount: activeCount,
          limit: maxClients,
          tier: tierId,
          upgradeRequired: true,
        };
      }

      return {
        allowed: true,
        currentCount: activeCount,
        limit: maxClients,
        tier: tierId,
      };
    }

    case 'soap_dap_templates': {
      const hasAccess = Boolean(tierConfig.feature_flags?.soap_dap_templates);
      if (!hasAccess) {
        return {
          allowed: false,
          reason: 'Structured SOAP & DAP clinical templates require a Pro or Practice subscription.',
          featureKey,
          tier: tierId,
          upgradeRequired: true,
        };
      }
      return { allowed: true, tier: tierId };
    }

    case 'advanced_analytics': {
      const hasAccess = Boolean(tierConfig.feature_flags?.advanced_analytics);
      if (!hasAccess) {
        return {
          allowed: false,
          reason: 'Advanced analytics (revenue forecasting, retention cohorts, no-show trends) is available on Pro and Practice tiers.',
          featureKey,
          tier: tierId,
          upgradeRequired: true,
        };
      }
      return { allowed: true, tier: tierId };
    }

    case 'whatsapp_reminders': {
      const hasAccess = Boolean(tierConfig.feature_flags?.whatsapp_reminders);
      return {
        allowed: hasAccess,
        reason: hasAccess ? null : 'Automated WhatsApp reminder triggers require a Pro subscription.',
        tier: tierId,
      };
    }

    default: {
      // Check general feature_flags mapping
      const flagAllowed = Boolean(tierConfig.feature_flags?.[featureKey]);
      return {
        allowed: flagAllowed,
        reason: flagAllowed ? null : `Feature '${featureKey}' is not included in ${tierConfig.name}.`,
        tier: tierId,
      };
    }
  }
}

/**
 * Returns complete entitlement profile for the frontend useEntitlement hook
 */
async function getTherapistEntitlements(therapistId) {
  const therapist = await Therapist.findById(therapistId).select('subscription_tier subscription_status subscription_valid_until');
  if (!therapist) {
    return null;
  }

  const tierId = therapist.subscription_tier || 'Starter';
  const tierConfig = await getTierConfig(tierId);
  const activeClientCount = await Client.countDocuments({ therapist_id: therapistId, status: 'active' });

  return {
    tier: tierId,
    tierName: tierConfig.name,
    status: therapist.subscription_status,
    validUntil: therapist.subscription_valid_until,
    caps: tierConfig.caps,
    featureFlags: tierConfig.feature_flags,
    usage: {
      activeClients: activeClientCount,
      clientLimit: tierConfig.caps?.max_active_clients ?? 5,
      isClientLimitReached: tierConfig.caps?.max_active_clients !== -1 && activeClientCount >= (tierConfig.caps?.max_active_clients ?? 5),
    },
  };
}

module.exports = {
  canAccess,
  getTherapistEntitlements,
  DEFAULT_TIERS,
};
