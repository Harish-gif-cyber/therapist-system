const express = require('express');
const router = express.Router();
const noteController = require('../controllers/noteController');
const { requireTherapistAuth } = require('../middleware/authMiddleware');

// Therapist routes (access both private and shared notes)
router.get('/client/:clientId', requireTherapistAuth, noteController.getClientNotesForTherapist);
router.post('/', requireTherapistAuth, noteController.createNote);
router.put('/:noteId', requireTherapistAuth, noteController.updateNote);
router.delete('/:noteId', requireTherapistAuth, noteController.deleteNote);

// Client portal route: STRICTLY SHARED NOTES ONLY
router.get('/shared/:clientId', noteController.getSharedNotesForClient);

module.exports = router;
