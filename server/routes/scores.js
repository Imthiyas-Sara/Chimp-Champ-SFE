// server/routes/scores.js
const express = require('express');
const User = require('../models/User');
const requireAuth = require('../middleware/auth');

const router = express.Router();

const VALID_LEVELS = ['easy', 'medium', 'hard'];
const scoreRoutes = require('./routes/scores');
app.use('/api/scores', scoreRoutes);
// POST /api/scores  { level: 'easy'|'medium'|'hard', score: Number }
// Updates highest score for that level atomically and adds to totalPoints.
router.post('/', requireAuth, async (req, res) => {
  try {
    const { level, score } = req.body;

    if (!VALID_LEVELS.includes(level)) {
      return res.status(400).json({ message: 'Invalid level' });
    }
    if (typeof score !== 'number' || score < 0) {
      return res.status(400).json({ message: 'Invalid score' });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Only raise the per-level high score, never lower it
    if (score > (user.highestScores[level] || 0)) {
      user.highestScores[level] = score;
    }
    user.totalPoints += score;
    user.updateBadge();
    await user.save();

    return res.json({
      user: {
        id: user._id,
        username: user.username,
        totalPoints: user.totalPoints,
        highestScores: user.highestScores,
        badge: user.badge,
      },
    });
  } catch (err) {
    console.error('score save error:', err);
    return res.status(500).json({ message: 'Score save failed' });
  }
});

module.exports = router;