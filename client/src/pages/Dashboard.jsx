// client/src/pages/Dashboard.jsx
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import useAuth from '../context/useAuth';
import '../styles/dashboard.css';

const LEVELS = [
  {
    id: 'easy',
    name: 'EASY',
    image: '/easy.png',
  },
  {
    id: 'medium',
    name: 'MEDIUM',
    image: '/medium.png',
  },
  {
    id: 'hard',
    name: 'HARD',
    image: '/hard.png',
  },
];

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handlePlay = (levelId) => {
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
              <div className="level-image-wrap">
                <img
                  src={level.image}
                  alt={`${level.name} level`}
                  className="level-image"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>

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