const express = require('express');
const router = express.Router();
const schedulingController = require('../controllers/schedulingController');
const { requireTherapistAuth } = require('../middleware/authMiddleware');

// Therapist availability management
router.get('/my-availability', requireTherapistAuth, schedulingController.getMyAvailability);
router.put('/my-availability', requireTherapistAuth, schedulingController.updateAvailability);
router.get('/therapist-sessions', requireTherapistAuth, schedulingController.getTherapistSessions);
router.put('/sessions/:sessionId/status', requireTherapistAuth, schedulingController.updateSessionStatus);

// Client-facing public slot discovery and booking
router.get('/slots/:therapistSlug', schedulingController.getAvailableSlotsForDate);
router.post('/book/:therapistSlug', schedulingController.bookSlot);

module.exports = router;
