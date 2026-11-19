// server/routes/music.js
const express = require('express');
const { fetchJamendoTrack } = require('../services/jamendoApi');

const router = express.Router();

// GET /api/music/track?tag=relaxing
router.get('/track', async (req, res) => {
  try {
    const tag = req.query.tag || 'relaxing';
    const track = await fetchJamendoTrack(tag);
    return res.json({ track });
  } catch (err) {
    console.error('music fetch error:', err.message);

    if (err.message === 'JAMENDO_CLIENT_ID not configured') {
      return res.status(500).json({ message: 'Music service not configured' });
    }
    if (err.message === 'No track found') {
      return res.status(404).json({ message: 'No track found' });
    }
    return res.status(500).json({ message: 'Music fetch failed' });
  }
});

module.exports = router;