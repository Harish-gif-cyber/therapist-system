const jwt = require('jsonwebtoken');
const Therapist = require('../models/Therapist');

/**
 * Protects therapist routes by verifying Bearer JWT
 */
const requireTherapistAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. No token provided.',
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'unfazed_jwt_super_secret_key_2025');

    const therapist = await Therapist.findById(decoded.id).select('-password_hash');
    if (!therapist) {
      return res.status(401).json({
        success: false,
        message: 'Therapist associated with token no longer exists.',
      });
    }

    req.therapist = therapist;
    req.user = therapist;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.',
      error: error.message,
    });
  }
};

/**
 * Optional / client authentication for client portal routes
 */
const optionalClientAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'unfazed_jwt_super_secret_key_2025');
      req.clientUser = decoded;
    }
  } catch (err) {
    // optional, do not block
  }
  next();
};

module.exports = {
  requireTherapistAuth,
  optionalClientAuth,
};
