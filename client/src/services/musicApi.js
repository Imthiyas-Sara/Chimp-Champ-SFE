// client/src/services/musicApi.js
import { request } from '../api/client';


export async function fetchMusicTrack(tag = 'relaxing') {
  const data = await request(`/api/music/track?tag=${encodeURIComponent(tag)}`);
  if (!data?.track) {
    throw new Error('No track returned');
  }
  return data.track;
}