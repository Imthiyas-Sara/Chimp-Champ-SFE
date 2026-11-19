// client/src/components/IntroVideo.jsx
import { useRef, useState, useEffect } from 'react';
import '../styles/intro.css';

export default function IntroVideo({ onFinish }) {
  const videoRef = useRef(null);
  const [hasError, setHasError] = useState(false);

  const finish = () => onFinish();

  
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    
    video.muted = true;
    video.play().catch(() => {});

    
    const startSound = () => {
      if (!videoRef.current) return;
      videoRef.current.muted = false;
      document.removeEventListener('pointerdown', startSound);
      document.removeEventListener('keydown', startSound);
    };

    document.addEventListener('pointerdown', startSound);
    document.addEventListener('keydown', startSound);

    return () => {
      document.removeEventListener('pointerdown', startSound);
      document.removeEventListener('keydown', startSound);
    };
  }, []);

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
          className="skip-btn"
          onClick={finish}
          aria-label="Skip intro"
          type="button"
        >
          Skip ▸
        </button>
      </div>
    </div>
  );
}