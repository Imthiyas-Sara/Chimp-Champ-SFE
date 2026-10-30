// client/src/components/MusicButton.jsx
import { useRef, useState, useEffect, useCallback } from 'react';
import { request } from '../api/client';

export default function MusicButton() {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [src, setSrc] = useState(null);

  const loadAndPlay = useCallback(async () => {
    try {
      setLoading(true);
      const data = await request('/api/music/track?tag=relaxing');
      const audioUrl = data?.track?.audio;
      if (!audioUrl) throw new Error('Music API returned no audio URL');

      setSrc(audioUrl);
      await new Promise((r) => setTimeout(r, 0));
      if (audioRef.current) {
        audioRef.current.src = audioUrl;
        audioRef.current.load();
        await audioRef.current.play();
        setIsPlaying(true);
      }
    } catch (err) {
      console.warn('Music load failed:', err.message);
      setIsPlaying(false);
    } finally {
      setLoading(false);
    }
  }, []);

  const toggle = () => {
    if (!audioRef.current) return;

    if (!src) {
      loadAndPlay();
      return;
    }

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => {
          console.warn('Play failed:', err);
        });
    }
  };

  useEffect(() => {
    if (audioRef.current && src) {
      audioRef.current.load();
    }
  }, [src]);

  return (
    <>
      <audio ref={audioRef} src={src || undefined} loop preload="auto" />
      <button
        className="nav-icon-btn"
        onClick={toggle}
        disabled={loading}
        aria-label={isPlaying ? 'Mute music' : 'Play music'}
        aria-pressed={isPlaying}
        title={loading ? 'Loading…' : isPlaying ? 'Mute' : 'Play music'}
        type="button"
      >
        <img
          src={isPlaying ? '/unmute.png' : '/mute.png'}
          alt=""
          className="nav-icon"
        />
      </button>
    </>
  );
}