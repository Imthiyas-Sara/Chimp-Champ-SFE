// client/src/components/LoadingScreen.jsx
import { useEffect } from 'react';
import MusicButton from './MusicButton';
import '../styles/loading.css';

export default function LoadingScreen({ onDone, durationMs = 5000 }) {
  useEffect(() => {
    const t = setTimeout(onDone, durationMs);
    return () => clearTimeout(t);
  }, [onDone, durationMs]);

  return (
    <div className="loading-wrapper">
      <div className="loading-overlay" />

      <div className="loading-music-control">
        <MusicButton />
      </div>

      <div className="loading-content">
        <h1 className="loading-title">CHIMP CHAMP</h1>

        <div className="loading-dots" aria-hidden="true">
          <span /><span /><span />
        </div>

        <p className="loading-text">Swinging into the jungle…</p>
      </div>
    </div>
  );
}