// server/middleware/auth.js
const User = require('../models/User');

module.exports = async function requireAuth(req, res, next) {
  try {
    if (!req.session || !req.session.userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const user = await User.findById(req.session.userId);
    if (!user) {
      return req.session.destroy(() =>
        res.status(401).json({ message: 'User no longer exists' })
      );
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Authentication failed' });
  }
};