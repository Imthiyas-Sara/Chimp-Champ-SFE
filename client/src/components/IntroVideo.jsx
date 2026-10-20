import { useRef, useState } from 'react';
import '../styles/intro.css';

export default function IntroVideo({ onFinish }) {
  const videoRef = useRef(null);
  const [hasError, setHasError] = useState(false);
  const [isMuted, setIsMuted] = useState(true); // autoplay starts muted

  const finish = () => onFinish();

  const toggleMute = () => {
    if (!videoRef.current) return;
    const next = !videoRef.current.muted;
    videoRef.current.muted = next;
    setIsMuted(next);
  };

  return (
    <div className="intro-wrapper">
      {!hasError ? (
        <video
          ref={videoRef}
          className="intro-video"
          src="/intro.mp4"
          autoPlay
          muted
          playsInline
          onEnded={finish}
          onError={() => {
            setHasError(true);
            finish();
          }}
        />
      ) : null}

      <div className="intro-controls">
        <button
          className="icon-btn"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute intro' : 'Mute intro'}
          aria-pressed={!isMuted}
          type="button"
        >
          <img
            src={isMuted ? '/mute.png' : '/unmute.png'}
            alt=""
            className="icon-btn-img"
          />
        </button>

        <button className="skip-btn" onClick={finish} aria-label="Skip intro" type="button">
          Skip ▸
        </button>
      </div>
    </div>
  );
}