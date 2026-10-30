// client/src/pages/Dashboard.jsx
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import '../styles/dashboard.css';

const LEVELS = [
  {
    id: 'easy',
    emoji: '🌱',
    name: 'EASY',
    missions: 5,
    lives: 5,
    timeText: 'No time limit',
  },
  {
    id: 'medium',
    emoji: '🌴',
    name: 'MEDIUM',
    missions: 5,
    lives: 3,
    timeText: '30 seconds per mission',
  },
  {
    id: 'hard',
    emoji: '🌋',
    name: 'HARD',
    missions: 5,
    lives: 2,
    timeText: '20 seconds per mission',
  },
];

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handlePlay = (levelId) => {
    // Route to /game/:level — page will be built next
    navigate(`/game/${levelId}`);
  };

  return (
    <div className="dashboard-bg">
      <Navbar user={user} />

      <main className="dashboard-main">
        <h1 className="dashboard-title">Choose Your Challenge</h1>

        <div className="levels-grid">
          {LEVELS.map((level) => (
            <div key={level.id} className={`level-card level-${level.id}`}>
              <div className="level-emoji">{level.emoji}</div>
              <h2 className="level-name">{level.name}</h2>

              <ul className="level-details">
                <li>{level.missions} missions</li>
                <li>{level.lives} lives</li>
                <li>{level.timeText}</li>
              </ul>

              <button
                className="level-play-btn"
                onClick={() => handlePlay(level.id)}
                type="button"
              >
                Play
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}