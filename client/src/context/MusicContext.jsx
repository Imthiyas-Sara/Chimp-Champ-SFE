// client/src/context/MusicContext.jsx
import { useRef, useState, useCallback, useEffect } from 'react';
import { request } from '../api/client';
import MusicContext from './MusicContextValue';

// Tiny silent WAV used to unlock the <audio> element during a user gesture
// (browser autoplay policy requires a gesture before unmuted playback).
const SILENT_SRC =
  'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQAAAAA=';

// Persist user's mute preference across reloads
const MUTE_PREF_KEY = 'chimp.music.muted';

export function MusicProvider({ children }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(() => {
    try {
      return localStorage.getItem(MUTE_PREF_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [loading, setLoading] = useState(false);
  const [src, setSrc] = useState(null);

  // Keep the <audio> element in sync with state
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Preload a track on mount so it's ready to play
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await request('/api/music/track?tag=relaxing');
        if (cancelled) return;
        setSrc(data.track.audio);
        if (audioRef.current) {
          audioRef.current.src = data.track.audio;
          audioRef.current.muted = isMuted;
          try {
            await audioRef.current.play();
            if (!cancelled) setIsPlaying(true);
          } catch {
            /* blocked — will start on first gesture below */
          }
        }
      } catch (err) {
        // eslint-disable-next-line no-console
        console.warn('Preload track failed:', err.message);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // First user gesture anywhere unmutes and starts playback
  useEffect(() => {
    const unlock = async () => {
      const audio = audioRef.current;
      if (!audio) return;
      audio.muted = isMuted;
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        /* still blocked */
      }
      document.removeEventListener('pointerdown', unlock);
      document.removeEventListener('keydown', unlock);
    };
    document.addEventListener('pointerdown', unlock);
    document.addEventListener('keydown', unlock);
    return () => {
      document.removeEventListener('pointerdown', unlock);
      document.removeEventListener('keydown', unlock);
    };
  }, [isMuted]);

  const playMusic = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || loading || isPlaying) return;

    try {
      audio.muted = true;
      audio.src = SILENT_SRC;
      await audio.play();
    } catch {
      /* continue */
    }

    if (!src) {
      setLoading(true);
      try {
        const data = await request('/api/music/track?tag=relaxing');
        setSrc(data.track.audio);
        audio.src = data.track.audio;
        audio.muted = isMuted;
        await audio.play();
        setIsPlaying(true);
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('Music load failed:', err);
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      audio.src = src;
      audio.muted = isMuted;
      await audio.play();
      setIsPlaying(true);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Resume failed:', err);
    }
  }, [loading, isPlaying, src, isMuted]);

  const pauseMusic = useCallback(() => {
    const audio = audioRef.current;
    if (audio && isPlaying) {
      audio.pause();
      setIsPlaying(false);
    }
  }, [isPlaying]);

  const toggleMute = useCallback(() => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    try {
      localStorage.setItem(MUTE_PREF_KEY, String(nextMuted));
    } catch {
      /* storage blocked */
    }
    if (audioRef.current) {
      audioRef.current.muted = nextMuted;
    }
    if (!isPlaying && !loading) {
      playMusic();
    }
  }, [isMuted, isPlaying, loading, playMusic]);

  const stopMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    setIsPlaying(false);
  }, []);

  const value = {
    isPlaying,
    isMuted,
    loading,
    playMusic,
    pauseMusic,
    toggleMute,
    stopMusic,
  };

  return (
    <MusicContext.Provider value={value}>
      <audio ref={audioRef} loop preload="auto" />
      {children}
    </MusicContext.Provider>
  );
}