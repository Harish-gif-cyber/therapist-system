const express = require('express');
const router = express.Router();
const clientController = require('../controllers/clientController');
const { requireTherapistAuth } = require('../middleware/authMiddleware');
const { requireEntitlement } = require('../middleware/entitlementMiddleware');

// Therapist management routes
router.get('/', requireTherapistAuth, clientController.getClients);
// Gated by centralized entitlement check for active client cap
router.post('/', requireTherapistAuth, requireEntitlement('create_client'), clientController.createClient);
router.get('/:clientId', requireTherapistAuth, clientController.getClientProfile);
router.put('/:clientId', requireTherapistAuth, clientController.updateClient);

// Client-facing portal routes (protected by token or public client ID)
router.get('/portal/data', clientController.getClientPortalData);
router.get('/portal/data/:clientId', clientController.getClientPortalData);
router.post('/portal/:clientId/intake', clientController.submitIntakeAndConsent);

module.exports = router;
