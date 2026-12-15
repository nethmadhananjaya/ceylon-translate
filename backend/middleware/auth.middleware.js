const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/userModel');

const authenticate = async (req, res, next) => {
  const header = req.get('Authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : header;
  if (!token) return res.status(401).json({ message: 'Authentication required.' });

  try {
    const decoded = jwt.verify(token, config.getJwtSecret(), { algorithms: ['HS256'], issuer: 'ceylon-translate' });
    const user = await User.findById(decoded.userId).select('_id email role tokenVersion');
    if (!user) return res.status(401).json({ message: 'Account no longer exists.' });
    if ((decoded.tokenVersion || 0) !== (user.tokenVersion || 0)) return res.status(401).json({ message: 'Your session has expired. Please log in again.' });
    req.user = { userId: user._id.toString(), email: user.email, role: user.role };
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Your session is invalid or expired. Please log in again.' });
  }
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Administrator permission required.' });
  }
  next();
};

module.exports = { authenticate, requireAdmin };
