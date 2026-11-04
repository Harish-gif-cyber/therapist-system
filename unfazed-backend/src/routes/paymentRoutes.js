const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { requireTherapistAuth } = require('../middleware/authMiddleware');

// Order creation & client verification
router.post('/orders', paymentController.createOrder);
router.post('/verify', paymentController.verifyPayment);
router.post('/webhook', paymentController.handleWebhook);

// Invoices
router.get('/invoices/:invoiceNumber', paymentController.getInvoice);

// Therapist packages & payments management
router.get('/packages', requireTherapistAuth, paymentController.getPackages);
router.post('/packages', requireTherapistAuth, paymentController.createPackage);
router.get('/history', requireTherapistAuth, paymentController.getTherapistPayments);

module.exports = router;
