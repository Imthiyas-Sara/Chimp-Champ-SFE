// server/routes/leaderboard.js
const express = require('express');
const User = require('../models/User');
const router = express.Router();

router.get('/global', async (req, res) => {
  try {
    const users = await User.find({})
      .select('username badge totalPoints highestScores')
      .sort({ totalPoints: -1 })
      .limit(100)
      .lean();

    const rankings = users.map((u, idx) => ({
      rank: idx + 1,
      username: u.username,
      badge: u.badge,
      totalPoints: u.totalPoints,
      highestScores: u.highestScores,
    }));

    return res.json({ rankings });
  } catch (err) {
    console.error('leaderboard error:', err);
    return res.status(500).json({ message: 'Leaderboard fetch failed' });
  }
});

module.exports = router;