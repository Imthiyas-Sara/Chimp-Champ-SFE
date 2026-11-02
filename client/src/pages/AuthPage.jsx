// client/src/pages/AuthPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../context/useAuth';
import MusicButton from '../components/MusicButton';
import '../styles/auth.css';

export default function AuthPage({ mode }) {
  const { login, register, refreshUser, user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const justRegistered = Boolean(location.state?.registered);

  const isRegister = mode === 'register';

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // If the user already has an active session, don't show login/register.
  // Redirect them straight to the dashboard.
  useEffect(() => {
    if (!loading && user) {
      navigate('/dashboard', { replace: true });
    }
  }, [loading, user, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(loginEmail, loginPassword);
      // Confirm the session is actually live before navigating
      if (refreshUser) await refreshUser();
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (regPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    setSubmitting(true);
    try {
      await register(regUsername, regEmail, regPassword);
      // No session is created on register (you must log in), so we just
      // forward to /login with a success message. No refreshUser here.
      navigate('/login', { state: { registered: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-bg">
      <div className="auth-music-control">
        <MusicButton />
      </div>

      <div className={`auth-layout ${isRegister ? 'auth-layout-register' : 'auth-layout-login'}`}>
        {/* LEFT SLOT — flyKing.png on login, register form on register */}
        <div className="auth-slot auth-slot-left">
          <div className="auth-pane auth-pane-image auth-pane-image-king">
            <img
              src="/flyKing.png"
              alt="Chimp Champ"
              className="auth-image"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>

          <div className="auth-pane auth-pane-form auth-pane-form-register">
            <form className="auth-form" onSubmit={handleRegister} noValidate>
              <h1>Join the Jungle</h1>
              <p className="auth-subtitle">Create your Chimp Champ account</p>

              {error && <p className="auth-error">{error}</p>}

              <div className="auth-field">
                <label htmlFor="reg-username">Username</label>
                <input
                  id="reg-username"
                  type="text"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  autoComplete="username"
                  minLength={3}
                  maxLength={20}
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="reg-email">Email</label>
                <input
                  id="reg-email"
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="reg-password">Password</label>
                <input
                  id="reg-password"
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>

              <button className="auth-submit" type="submit" disabled={submitting}>
                {submitting ? 'Creating account…' : 'Register'}
              </button>

              <p className="auth-switch">
                Already a champ?{' '}
                <button
                  type="button"
                  className="auth-switch-btn"
                  onClick={() => navigate('/login')}
                >
                  Log in
                </button>
              </p>
            </form>
          </div>
        </div>

        {/* RIGHT SLOT — login form on login, flyKingF.png on register */}
        <div className="auth-slot auth-slot-right">
          <div className="auth-pane auth-pane-form auth-pane-form-login">
            <form className="auth-form" onSubmit={handleLogin} noValidate>
              <h1>Chimp Champ</h1>
              <p className="auth-subtitle">Log in to continue your climb</p>

              {justRegistered && !error && (
                <p className="auth-success">
                  Account created. Please log in to start your session.
                </p>
              )}
              {error && <p className="auth-error">{error}</p>}

              <div className="auth-field">
                <label htmlFor="login-email">Email</label>
                <input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>

              <button className="auth-submit" type="submit" disabled={submitting}>
                {submitting ? 'Logging in…' : 'Log in'}
              </button>

              <p className="auth-switch">
                No account yet?{' '}
                <button
                  type="button"
                  className="auth-switch-btn"
                  onClick={() => navigate('/register')}
                >
                  Create one
                </button>
              </p>
            </form>
          </div>

          <div className="auth-pane auth-pane-image auth-pane-image-kingf">
            <img
              src="/flyKingF.png"
              alt="Join the jungle"
              className="auth-image"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        </div>
      </div>

      {/* Session indicator — dev only, hidden in production */}
      {import.meta.env.DEV && (
        <SessionIndicator user={user} loading={loading} />
      )}
    </div>
  );
}

// Small helper — shows whether a session is currently active.
// Only visible in dev mode; helps during development and demos.
function SessionIndicator({ user, loading }) {
  if (loading) {
    return (
      <div className="session-indicator session-loading">
        <span className="session-dot" />
        Checking session…
      </div>
    );
  }

  return (
    <div className={`session-indicator ${user ? 'session-active' : 'session-none'}`}>
      <span className="session-dot" />
      {user ? `Session active · ${user.username}` : 'No session'}
    </div>
  );
}