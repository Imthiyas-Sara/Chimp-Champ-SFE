// server/routes/music.js
const express = require('express');
const router = express.Router();

const JAMENDO_BASE = 'https://api.jamendo.com/v3.0';

// GET /api/music/track?tag=relaxing
// Fetches one Jamendo track and returns a minimal shape.
// The Client ID never leaves the server.
router.get('/track', async (req, res) => {
  try {
    const clientId = process.env.JAMENDO_CLIENT_ID;
    if (!clientId) {
      return res.status(500).json({ message: 'Music service not configured' });
    }

    const tag = req.query.tag || 'relaxing';
    const url =
      `${JAMENDO_BASE}/tracks/?client_id=${encodeURIComponent(clientId)}` +
      `&format=json&limit=1&audioformat=mp32&tags=${encodeURIComponent(tag)}`;

    const upstream = await fetch(url);
    if (!upstream.ok) {
      throw new Error(`Jamendo API ${upstream.status}`);
    }

    const data = await upstream.json();

    if (!Array.isArray(data?.results) || !data.results.length) {
      return res.status(404).json({ message: 'No track found' });
    }

    const t = data.results[0];
    if (!t.audio) {
      return res.status(502).json({ message: 'Music track has no playable audio' });
    }

    return res.json({
      track: {
        id: t.id,
        name: t.name,
        artist: t.artist_name,
        duration: t.duration,
        audio: t.audio,
        image: t.image,
      },
    });
  } catch (err) {
    console.error('music fetch error:', err);
    return res.status(500).json({ message: 'Music fetch failed' });
  }
});

module.exports = router;