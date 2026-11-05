// client/src/components/Navbar.jsx
import { Link, useLocation } from 'react-router-dom';
import MusicButton from './MusicButton';

export default function Navbar({ user }) {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="navbar-logo">
        <img src="/chimplogo.png" alt="" className="navbar-logo-img" />
      </Link>

      <div className="navbar-links">
        <Link
          to="/dashboard"
          className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
        >
          Play
        </Link>
        <Link
          to="/leaderboard"
          className={`nav-link ${isActive('/leaderboard') ? 'active' : ''}`}
        >
          Leaderboard
        </Link>
        <Link
          to="/guide"
          className={`nav-link ${isActive('/guide') ? 'active' : ''}`}
        >
          Guide
        </Link>
      </div>

      <div className="navbar-actions">
        <MusicButton />
        <Link to="/account" className="nav-icon-btn" aria-label="Account">
          {user?.profileImage ? (
            <img
              src={user.profileImage}
              alt={user.username}
              className="nav-icon nav-icon-avatar"
            />
          ) : (
            <img src="/account-icon.png" alt="" className="nav-icon" />
          )}
        </Link>
      </div>
    </nav>
  );
}