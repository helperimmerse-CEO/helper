const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getRuntimeEnv } = require('../config/runtimeEnv');

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies && req.cookies.hi_token) {
    return req.cookies.hi_token;
  }
  if (req.query && req.query.token) {
    return String(req.query.token);
  }
  return null;
}

/**
 * Verifies JWT, loads user from MongoDB, and validates active account status.
 */
async function authenticate(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    const { JWT_SECRET } = getRuntimeEnv();
    if (!JWT_SECRET) {
      return res.status(500).json({ success: false, message: 'Server JWT configuration missing.' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findOne({ _id: decoded.userId, isDeleted: false });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Account not found or removed.' });
    }

    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: `Account is currently ${user.status}. Please contact administrator.`,
      });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Session expired. Please log in again.' });
    }
    return res.status(401).json({ success: false, message: 'Invalid authentication token.' });
  }
}

/**
 * Attaches req.user when a valid JWT is provided, without blocking anonymous visitors.
 */
async function optionalAuth(req, _res, next) {
  try {
    const token = extractToken(req);
    const { JWT_SECRET } = getRuntimeEnv();
    if (!token || !JWT_SECRET) return next();
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findOne({ _id: decoded.userId, isDeleted: false, status: 'active' });
    if (user) req.user = user;
  } catch {
    // Ignore invalid optional token
  }
  next();
}

/**
 * Role-based access control middleware.
 * Never trusts role claims from request body/headers; strictly checks authenticated MongoDB user role.
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }
    const effectiveAllowed = new Set(allowedRoles);
    if (effectiveAllowed.has('admin')) {
      effectiveAllowed.add('super_admin');
    }
    if (!effectiveAllowed.has(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not have permission to access this resource.',
      });
    }
    next();
  };
}

module.exports = {
  authenticate,
  optionalAuth,
  authorize,
};
