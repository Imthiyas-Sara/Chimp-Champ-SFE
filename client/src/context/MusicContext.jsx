// client/src/context/MusicContext.jsx
import { useCallback, useEffect, useRef, useState } from 'react';
import MusicContext from './MusicContextValue';
import { fetchMusicTrack } from '../services/musicApi';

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

  // Keep the <audio> element's muted state in sync with React state
  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = isMuted;
  }, [isMuted]);

  // Fetch the track once on mount so it's ready to play
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const track = await fetchMusicTrack('relaxing');
        if (cancelled) return;
        setSrc(track.audio);
        if (audioRef.current) {
          audioRef.current.src = track.audio;
          audioRef.current.muted = isMuted;
          try {
            await audioRef.current.play();
            if (!cancelled) setIsPlaying(true);
          } catch {
            // Autoplay blocked — will start on first user gesture
          }
        }
      } catch (err) {
        // eslint-disable-next-line no-console
        console.warn('Music preload failed:', err.message);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // On the first user interaction anywhere, unlock and start the audio
  useEffect(() => {
    const unlock = async () => {
      const audio = audioRef.current;
      if (!audio) return;

      audio.muted = isMuted;
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        // Still blocked — no-op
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

  const loadTrack = useCallback(async () => {
    const track = await fetchMusicTrack('relaxing');
    const audioUrl = track?.audio;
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

    // If music isn't playing yet, the click is our chance to start it
    if (!isPlaying && !loading) {
      playMusic();
    }
  }, [isMuted, isPlaying, loading, playMusic]);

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