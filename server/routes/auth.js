// server/routes/auth.js
const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const requireAuth = require('../middleware/auth');

const router = express.Router();

function sanitizeUser(user) {
  return {
    id: user._id,
    username: user.username,
    email: user.email,
    totalPoints: user.totalPoints,
    highestScores: user.highestScores,
    badge: user.badge,
    profileImage: user.profileImage || '',
    missionsCompleted: user.missionsCompleted || 0,
    createdAt: user.createdAt,
  };
}

router.patch('/profile', requireAuth, async (req, res) => {
  try {
    const { username, profileImage } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (username !== undefined) {
      const trimmed = String(username).trim();
      if (trimmed.length < 3 || trimmed.length > 20) {
        return res
          .status(400)
          .json({ message: 'Username must be 3–20 characters' });
      }
      // Check for conflict
      if (trimmed !== user.username) {
        const conflict = await User.findOne({ username: trimmed });
        if (conflict) {
          return res.status(409).json({ message: 'Username already in use' });
        }
        user.username = trimmed;
      }
    }

    if (profileImage !== undefined) {
      // Basic validation: only allow data:image/* URLs
      if (profileImage && !profileImage.startsWith('data:image/')) {
        return res.status(400).json({ message: 'Invalid image data' });
      }
      // Cap at ~1 MB base64 — beyond that, reject (prevents DB bloat)
      if (profileImage && profileImage.length > 1_400_000) {
        return res
          .status(413)
          .json({ message: 'Image too large (max ~1 MB)' });
      }
      user.profileImage = profileImage;
    }

    await user.save();

    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    console.error('profile update error:', err);
    return res.status(500).json({ message: 'Profile update failed' });
  }
});

function regenerateSession(req) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => (err ? reject(err) : resolve()));
  });
}

function saveSession(req) {
  return new Promise((resolve, reject) => {
    req.session.save((err) => (err ? reject(err) : resolve()));
  });
}

// ---------- POST /api/auth/register ----------
// Creates the account. Does NOT establish a session.
// The user must log in explicitly afterwards.
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res
        .status(400)
        .json({ message: 'Username, email, and password are required' });
    }
    if (password.length < 8) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 8 characters' });
    }

    const existing = await User.findOne({
      $or: [{ username }, { email: email.toLowerCase() }],
    });
    if (existing) {
      return res
        .status(409)
        .json({ message: 'Username or email already in use' });
    }

    // NOTE: no manual hashing here. User model's pre('save') hook does it.
    const user = await User.create({ username, email, password });

    // Deliberately NO session creation — the user must log in.
    return res.status(201).json({ user: sanitizeUser(user) });
  } catch (err) {
    console.error('register error:', err);
    return res.status(500).json({ message: 'Registration failed' });
  }
});

// ---------- POST /api/auth/login ----------
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({
      email: email.toLowerCase(),
    }).select('+password');

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    await regenerateSession(req);
    req.session.userId = user._id.toString();
    await saveSession(req);

    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    console.error('login error:', err);
    return res.status(500).json({ message: 'Login failed' });
  }
});

// ---------- POST /api/auth/logout ----------
router.post('/logout', (req, res) => {
  if (!req.session) return res.status(204).end();
  req.session.destroy((err) => {
    if (err) {
      console.error('logout error:', err);
      return res.status(500).json({ message: 'Logout failed' });
    }
    res.clearCookie('chimp.sid');
    return res.status(204).end();
  });
});

// ---------- GET /api/auth/me ----------
router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: sanitizeUser(req.user) });
});

module.exports = router;