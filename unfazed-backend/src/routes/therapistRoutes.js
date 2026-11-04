const express = require('express');
const router = express.Router();
const therapistController = require('../controllers/therapistController');
const { requireTherapistAuth } = require('../middleware/authMiddleware');

// Public branded link routes (e.g. /api/therapists/public/:slug)
router.get('/public/:slug', therapistController.getPublicProfileBySlug);
router.post('/public/:slug/inquiry', therapistController.submitPublicInquiry);

// Protected routes for therapist
router.get('/leads', requireTherapistAuth, therapistController.getLeads);
router.put('/leads/:leadId', requireTherapistAuth, therapistController.updateLeadStatus);

module.exports = router;
