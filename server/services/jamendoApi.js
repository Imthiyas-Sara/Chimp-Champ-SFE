// server/services/jamendoApi.js

const JAMENDO_BASE = 'https://api.jamendo.com/v3.0';

async function fetchJamendoTrack(tag = 'relaxing') {
  const clientId = process.env.JAMENDO_CLIENT_ID;
  if (!clientId) {
    throw new Error('JAMENDO_CLIENT_ID not configured');
  }

  const url =
    `${JAMENDO_BASE}/tracks/?client_id=${encodeURIComponent(clientId)}` +
    `&format=json&limit=1&audioformat=mp32&tags=${encodeURIComponent(tag)}`;

  const upstream = await fetch(url);
  const data = await upstream.json();

  if (!data?.results?.length) {
    throw new Error('No track found');
  }

  const t = data.results[0];
  return {
    id: t.id,
    name: t.name,
    artist: t.artist_name,
    duration: t.duration,
    audio: t.audio,
    image: t.image,
  };
}

module.exports = { fetchJamendoTrack };