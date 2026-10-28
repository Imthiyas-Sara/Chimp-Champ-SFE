// client/src/context/MusicContext.jsx
import { createContext, useContext, useRef, useState, useCallback } from 'react';
import { request } from '../api/client';

const MusicContext = createContext(null);

export function MusicProvider({ children }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [src, setSrc] = useState(null);

  // Start (or resume) playback. Fetches a track on first call.
  const playMusic = useCallback(async () => {
    if (loading) return;
    if (audioRef.current && isPlaying) return; // already playing

    if (!src) {
      setLoading(true);
      try {
        const data = await request('/api/music/track?tag=relaxing');
        setSrc(data.track.audio);
        await new Promise((r) => setTimeout(r, 120));
        if (audioRef.current) {
          audioRef.current.muted = isMuted;
          await audioRef.current.play();
          setIsPlaying(true);
        }
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('Music load failed:', err);
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      await audioRef.current.play();
      setIsPlaying(true);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Resume failed:', err);
    }
  }, [loading, isPlaying, src, isMuted]);

  const pauseMusic = useCallback(() => {
    if (audioRef.current && isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  }, [isPlaying]);

  const toggleMute = useCallback(() => {
    if (!audioRef.current) return;
    const nextMuted = !audioRef.current.muted;
    audioRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  }, []);

  const stopMusic = useCallback(() => {
    if (!audioRef.current) return;
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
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
      <audio ref={audioRef} src={src || undefined} loop preload="auto" />
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error('useMusic must be used inside <MusicProvider>');
  return ctx;
}
