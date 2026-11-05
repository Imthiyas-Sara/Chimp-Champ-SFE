// client/src/components/LoadingScreen.jsx
import { useEffect } from 'react';
import MusicButton from './MusicButton';
import '../styles/loading.css';

export default function LoadingScreen({ onDone, durationMs = 5000 }) {
  const duration = typeof durationMs === 'number' && durationMs > 0 ? durationMs : 5000;

  useEffect(() => {
    const timer = setTimeout(onDone, duration);
    return () => clearTimeout(timer);
  }, [onDone, duration]);

  return (
    <div className="loading-wrapper" role="status" aria-live="polite">
      <div className="loading-overlay" />

      <div className="loading-music-control">
        <MusicButton />
      </div>

      {/* CENTER — logo */}
      <div className="loading-center">
        <img
          src="/logo1.png"
          alt="Chimp Champ"
          className="loading-logo"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      </div>

      {/* BOTTOM CENTER — dots + text */}
      <div className="loading-bottom">
        <div className="loading-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>

        <p className="loading-text">Swinging into the jungle…</p>
      </div>

      {/* BOTTOM-RIGHT — king */}
      <img
        src="/king.png"
        alt=""
        className="loading-king"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />
    </div>
  );
}