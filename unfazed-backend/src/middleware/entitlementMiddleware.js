const { canAccess } = require('../services/entitlementService');

/**
 * Express middleware factory to gate routes via centralized canAccess()
 * Usage: router.post('/clients', requireTherapistAuth, requireEntitlement('create_client'), clientController.createClient)
 */
const requireEntitlement = (featureKey) => {
  return async (req, res, next) => {
    try {
      const therapistId = req.therapist?._id;
      if (!therapistId) {
        return res.status(401).json({
          success: false,
          message: 'Therapist context missing for entitlement evaluation.',
        });
      }

      const accessResult = await canAccess(therapistId, featureKey, {
        body: req.body,
        query: req.query,
      });

      if (!accessResult.allowed) {
        return res.status(403).json({
          success: false,
          upgradeRequired: true,
          featureKey,
          message: accessResult.reason || 'Upgrade required to access this feature.',
          tier: accessResult.tier,
          limit: accessResult.limit,
          currentCount: accessResult.currentCount,
        });
      }

      req.entitlement = accessResult;
      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = {
  requireEntitlement,
};
