const Razorpay = require('razorpay');

let razorpayInstance = null;

try {
  const keyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || 'rzp_secret_placeholder';

  razorpayInstance = new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
  console.log(`[Razorpay] Initialized with Key ID: ${keyId}`);
} catch (error) {
  console.warn(`[Razorpay Warning] Failed to initialize official Razorpay client: ${error.message}`);
}

module.exports = razorpayInstance;
