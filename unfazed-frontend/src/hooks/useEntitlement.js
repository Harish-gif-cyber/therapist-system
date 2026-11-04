import { useAuth } from '../context/AuthContext';

/**
 * Frontend Entitlement Hook
 * Single source of truth for feature gating in UI components.
 * NO component checks tier strings directly.
 */
export const useEntitlement = () => {
  const { entitlements, switchTier } = useAuth();

  const tier = entitlements?.tier || 'Starter';
  const featureFlags = entitlements?.featureFlags || {};
  const caps = entitlements?.caps || {};
  const usage = entitlements?.usage || {};

  /**
   * canAccess(featureKey)
   * Evaluates feature access or caps without checking tier names directly
   */
  const canAccess = (featureKey) => {
    if (!entitlements) {
      return { allowed: false, reason: 'Entitlements not loaded' };
    }

    switch (featureKey) {
      case 'create_client': {
        const max = caps.max_active_clients ?? 5;
        if (max === -1) return { allowed: true };
        const current = usage.activeClients || 0;
        const allowed = current < max;
        return {
          allowed,
          current,
          max,
          reason: allowed ? null : `You have reached your limit of ${max} active clients. Upgrade to Pro for up to 30 or Practice for unlimited.`,
        };
      }

      case 'soap_dap_templates': {
        const allowed = Boolean(featureFlags.soap_dap_templates);
        return {
          allowed,
          reason: allowed ? null : 'Structured SOAP and DAP clinical templates require a Pro subscription.',
        };
      }

      case 'advanced_analytics': {
        const allowed = Boolean(featureFlags.advanced_analytics);
        return {
          allowed,
          reason: allowed ? null : 'Detailed analytics trends, cohort retention, and no-show analysis require a Pro subscription.',
        };
      }

      case 'whatsapp_reminders': {
        const allowed = Boolean(featureFlags.whatsapp_reminders);
        return {
          allowed,
          reason: allowed ? null : 'Automated WhatsApp reminders require a Pro subscription.',
        };
      }

      case 'custom_branding': {
        const allowed = Boolean(featureFlags.custom_branding);
        return {
          allowed,
          reason: allowed ? null : 'Custom branding requires a Pro or Practice subscription.',
        };
      }

      default: {
        const allowed = Boolean(featureFlags[featureKey]);
        return {
          allowed,
          reason: allowed ? null : `Feature ${featureKey} is not enabled in your current plan.`,
        };
      }
    }
  };

  return {
    tier,
    tierName: entitlements?.tierName || 'Starter Plan',
    entitlements,
    canAccess,
    upgradePlan: switchTier,
    activeClientCount: usage.activeClients || 0,
    maxActiveClients: caps.max_active_clients ?? 5,
    isClientLimitReached: Boolean(usage.isClientLimitReached),
  };
};

export default useEntitlement;
