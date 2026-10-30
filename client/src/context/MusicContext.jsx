// client/src/context/MusicContext.jsx
import { useRef, useState, useCallback } from 'react';
import { request } from '../api/client';
import MusicContext from './MusicContextValue';

// Tiny silent WAV used to unlock the <audio> element during the user gesture
// (browser autoplay policy requires a gesture before unmuted playback).
const SILENT_SRC =
  'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQAAAAA=';

export function MusicProvider({ children }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [src, setSrc] = useState(null);

  const playMusic = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || loading || isPlaying) return;

    // 1. Unlock during the user gesture (before any await)
    try {
      audio.muted = true;
      audio.src = SILENT_SRC;
      await audio.play();
    } catch {
      // Continue — real play() may still work
    }

    // 2. Fetch the real track
    if (!src) {
      setLoading(true);
      try {
        const data = await request('/api/music/track?tag=relaxing');
        setSrc(data.track.audio);

        // 3. Play the real audio — element is already unlocked
        audio.src = data.track.audio;
        audio.muted = false;
        await audio.play();
        setIsPlaying(true);
        setIsMuted(false);
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('Music load failed:', err);
      } finally {
        setLoading(false);
      }
      return;
    }

    // Resume existing source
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
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setIsMuted(audio.muted);
  }, []);

  const stopMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    setIsPlaying(false);
  }, []);

  return (
    <MusicContext.Provider
      value={{ isPlaying, isMuted, loading, playMusic, pauseMusic, toggleMute, stopMusic }}
    >
      {/* The <audio> element has no src attribute initially */}
      <audio ref={audioRef} loop preload="auto" />
      {children}
    </MusicContext.Provider>
  );
}