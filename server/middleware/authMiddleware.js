const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verify JWT token — protects any route it's applied to
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Extract token from "Bearer <token>"
      token = req.headers.authorization.split(' ')[1];

      // Verify token — throws error if expired or tampered
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Attach user info to req so all downstream handlers can access it
      req.user = decoded;
      next();
    } catch (error) {
      return res.status(401).json({ message: 'Token is invalid or expired' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'No token provided, access denied' });
  }
};

// Allow only specific roles
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Required role: ${roles.join(' or ')}`
      });
    }
    next();
  };
};

// Allow only verified responders
const requireVerified = (req, res, next) => {
  if (!req.user.verified) {
    return res.status(403).json({
      message: 'Access denied. Your account is not yet verified by admin.'
    });
  }
  next();
};

module.exports = { protect, requireRole, requireVerified };