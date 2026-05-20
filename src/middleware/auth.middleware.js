const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/user.repository');

const JWT_SECRET = process.env.JWT_SECRET || 'synctask_secret_jwt_signature_key_2026_secure_hash!';

/**
 * Authenticates client via Bearer JWT token in Authorization header
 */
const authenticateJWT = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Access denied. Authorization Bearer token is missing.'
      });
    }

    const token = authHeader.split(' ')[1];

    // Decode and verify the signature
    const decoded = jwt.verify(token, JWT_SECRET);

    // Verify user still exists in database
    const user = await userRepository.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Access denied. User account no longer exists.'
      });
    }

    // Attach user information to request
    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    next();
  } catch (error) {
    let message = 'Access denied. Invalid or expired signature.';
    if (error.name === 'TokenExpiredError') {
      message = 'Access denied. Signature has expired. Please log in again.';
    }

    return res.status(401).json({
      success: false,
      error: message
    });
  }
};

/**
 * Enforces Role-Based Access Controls
 * @param {...string} allowedRoles - array of permitted role strings
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized. Authentication required.'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Forbidden. Access requires authority role: [${allowedRoles.join(', ')}]. Current role: [${req.user.role}].`
      });
    }

    next();
  };
};

module.exports = {
  authenticateJWT,
  authorizeRoles
};
