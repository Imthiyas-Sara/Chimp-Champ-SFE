// client/src/components/MusicButton.jsx
import { useMusic } from '../context/MusicContext';

export default function MusicButton() {
  const { isPlaying, isMuted, loading, playMusic, pauseMusic, toggleMute } =
    useMusic();

  const handleClick = () => {
    if (loading) return;

    if (!isPlaying) {
      playMusic();
      return;
    }

    // Playing — toggle mute
    toggleMute();
  };

  const iconSrc = isMuted ? '/mute.png' : '/unmute.png';
  const title = loading
    ? 'Loading music…'
    : !isPlaying
    ? 'Play music'
    : isMuted
    ? 'Unmute music'
    : 'Mute music';

  return (
    <button
      className="nav-icon-btn"
      onClick={handleClick}
      onContextMenu={(e) => {
        e.preventDefault();
        pauseMusic();
      }}
      disabled={loading}
      aria-label={title}
      aria-pressed={isPlaying && !isMuted}
      title={title}
      type="button"
    >
      <img src={iconSrc} alt="" className="nav-icon" />
    </button>
  );
}