// client/src/components/MusicButton.jsx
import useMusic from '../context/useMusic';

export default function MusicButton() {
  const { isPlaying, isMuted, loading, toggleMute } = useMusic();

  const handleClick = () => {
    if (loading) return;
    toggleMute();
  };

  const iconSrc = isMuted ? '/mute.png' : '/unmute.png';
  const title = loading
    ? 'Loading music…'
    : isMuted
    ? 'Unmute music'
    : 'Mute music';

  return (
    <button
      className="nav-icon-btn"
      onClick={handleClick}
      disabled={loading}
      aria-label={title}
      aria-pressed={!isMuted}
      title={title}
      type="button"
    >
      <img src={iconSrc} alt="" className="nav-icon" />
    </button>
  );
}