// client/src/components/ResultsScreen.jsx
import { useNavigate } from 'react-router-dom';
import '../styles/results.css';

const BADGES = [
  {
    id: 'baby',
    name: 'Baby Monkey',
    image: '/badge-baby.png',
    emoji: '🐵',
    threshold: 0,
    next: 1000,
  },
  {
    id: 'explorer',
    name: 'Explorer Monkey',
    image: '/badge-explorer.png',
    emoji: '🐒',
    threshold: 1000,
    next: 5000,
  },
  {
    id: 'warrior',
    name: 'Warrior Monkey',
    image: '/badge-warrior.png',
    emoji: '🦍',
    threshold: 5000,
    next: 10000,
  },
  {
    id: 'king',
    name: 'Monkey King',
    image: '/badge-king.png',
    emoji: '👑',
    threshold: 10000,
    next: null,
  },
];

function computeBadge(totalPoints) {
  if (totalPoints >= 10000) return BADGES[3];
  if (totalPoints >= 5000) return BADGES[2];
  if (totalPoints >= 1000) return BADGES[1];
  return BADGES[0];
}

function formatTime(seconds) {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}

export default function ResultsScreen({
  outcome,
  score,
  missionsCleared,
  missionsTotal,
  timeTaken,
  livesLeft,
  totalPoints,
  level,
}) {
  const navigate = useNavigate();

  const isComplete = outcome === 'complete';
  const currentBadge = computeBadge(totalPoints);

  // Progress toward the next badge
  let progressPct = 100;
  let progressLabel = 'Max badge reached!';
  if (currentBadge.next != null) {
    const range = currentBadge.next - currentBadge.threshold;
    const earned = totalPoints - currentBadge.threshold;
    progressPct = Math.min(100, Math.max(0, (earned / range) * 100));
    progressLabel = `${totalPoints} / ${currentBadge.next}`;
  }

  return (
    <div className={`results-bg ${isComplete ? 'results-complete' : 'results-failed'}`}>
      <div className="results-card">
        {/* HEADER */}
        <div className="results-header">
          <img
            src={isComplete ? '/level-complete.png' : '/level-failed.png'}
            alt=""
            className="results-image"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <div className="results-header-text">
              <h1>
                {isComplete ? 'Level Complete!' : 'Level Failed'} — {level.toUpperCase()}
              </h1>
            <p className="results-sentence">
              {isComplete
                ? 'You swung through every mission like a true Champ!'
                : 'Out of bananas… the jungle got the better of you.'}
            </p>
          </div>
        </div>

        {/* STATS */}
        <div className="results-stats">
          <div className="stat">
            <span className="stat-emoji">🏆</span>
            <span className="stat-label">Score</span>
            <span className="stat-value">{score}</span>
          </div>
          <div className="stat">
            <span className="stat-emoji">🎯</span>
            <span className="stat-label">Missions</span>
            <span className="stat-value">
              {missionsCleared} / {missionsTotal}
            </span>
          </div>
          <div className="stat">
            <span className="stat-emoji">⏱️</span>
            <span className="stat-label">Time Taken</span>
            <span className="stat-value">{formatTime(timeTaken)}</span>
          </div>
          <div className="stat">
            <span className="stat-emoji">{livesLeft > 0 ? '❤️' : '💔'}</span>
            <span className="stat-label">Lives Left</span>
            <span className="stat-value">{livesLeft}</span>
          </div>
        </div>

        {/* SINGLE BADGE + PROGRESS */}
        <div className="badge-section">
          <h2 className="badge-title">Your Badge</h2>

          <div className="badge-single">
            <img
              src={currentBadge.image}
              alt={currentBadge.name}
              className="badge-single-image"
              onError={(e) => {
                e.currentTarget.replaceWith(
                  Object.assign(document.createElement('span'), {
                    textContent: currentBadge.emoji,
                    className: 'badge-single-emoji',
                  })
                );
              }}
            />
            <span className="badge-single-name">{currentBadge.name}</span>
          </div>

          <div className="progress-block">
            <div className="progress-label-row">
              <span className="progress-name">
                {currentBadge.next != null
                  ? `Next: ${
                      BADGES[BADGES.indexOf(currentBadge) + 1].name
                    }`
                  : 'Highest badge reached!'}
              </span>
              <span className="progress-value">{progressLabel}</span>
            </div>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* ACTIONS */}
        <div className="results-actions">
          <button
            className="results-btn results-btn-primary"
            onClick={() => navigate('/dashboard')}
            type="button"
          >
            {isComplete ? 'Dashboard' : 'Play Again'}
          </button>
          <button
            className="results-btn results-btn-secondary"
            onClick={() => navigate('/leaderboard')}
            type="button"
          >
            View Leaderboard
          </button>
        </div>
      </div>
    </div>
  );
}