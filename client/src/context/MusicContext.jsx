import { useCallback, useEffect, useRef, useState } from 'react';
import { request } from '../api/client';
import MusicContext from './MusicContextValue';

const MUTE_PREF_KEY = 'chimp.music.muted';
const SILENT_SRC =
  'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQAAAAA=';

function readMutePreference() {
  try {
    return localStorage.getItem(MUTE_PREF_KEY) === 'true';
  } catch {
    return false;
  }
}

function saveMutePreference(value) {
  try {
    localStorage.setItem(MUTE_PREF_KEY, String(value));
  } catch {
    // Storage can be unavailable in private browsing.
  }
}

export function MusicProvider({ children }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(readMutePreference);
  const [loading, setLoading] = useState(false);
  const [src, setSrc] = useState(null);

  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = isMuted;
  }, [isMuted]);

  const loadTrack = useCallback(async () => {
    const data = await request('/api/music/track?tag=relaxing');
    const audioUrl = data?.track?.audio;
    if (!audioUrl) throw new Error('Music API returned no audio URL');
    setSrc(audioUrl);
    return audioUrl;
  }, []);

  const playMusic = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || loading || isPlaying) return;

    setLoading(true);
    try {
      audio.muted = true;
      audio.src = SILENT_SRC;
      await audio.play().catch(() => {});

      const audioUrl = src || (await loadTrack());
      audio.src = audioUrl;
      audio.muted = isMuted;
      audio.load();
      await audio.play();
      setIsPlaying(true);
    } catch (err) {
      console.warn('Music playback failed:', err.message);
      setIsPlaying(false);
    } finally {
      setLoading(false);
    }
  }, [isMuted, isPlaying, loadTrack, loading, src]);

  const pauseMusic = useCallback(() => {
    if (audioRef.current && isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  }, [isPlaying]);

  const toggleMute = useCallback(() => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    saveMutePreference(nextMuted);
    if (audioRef.current) audioRef.current.muted = nextMuted;
  }, [isMuted]);

  const stopMusic = useCallback(() => {
    if (!audioRef.current) return;
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
    setIsPlaying(false);
  }, []);

  return (
    <MusicContext.Provider
      value={{
        isPlaying,
        isMuted,
        loading,
        playMusic,
        pauseMusic,
        toggleMute,
        stopMusic,
      }}
    >
      <audio ref={audioRef} loop preload="auto" />
      {children}
    </MusicContext.Provider>
  );
}
