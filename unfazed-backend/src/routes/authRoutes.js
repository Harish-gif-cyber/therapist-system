const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { requireTherapistAuth } = require('../middleware/authMiddleware');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', requireTherapistAuth, authController.getMe);
router.put('/profile', requireTherapistAuth, authController.updateProfile);
router.put('/tier', requireTherapistAuth, authController.updateTier);

module.exports = router;
