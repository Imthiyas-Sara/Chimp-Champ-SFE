// client/src/pages/AuthPage.jsx
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../context/useAuth';
import MusicButton from '../components/MusicButton';
import {
  isStrongPassword,
  PASSWORD_MESSAGE,
  PASSWORD_RULES,
} from '../utils/password';
import '../styles/auth.css';

export default function AuthPage({ mode }) {
  const { login, register } = useAuth();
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

  const goToLogin = () => {
    setError('');
    navigate('/login');
  };

  const goToRegister = () => {
    setError('');
    navigate('/register');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(loginEmail, loginPassword);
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

    if (!isStrongPassword(regPassword)) {
      setError(PASSWORD_MESSAGE);
      return;
    }

    setSubmitting(true);
    try {
      await register(regUsername, regEmail, regPassword);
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

      <div
        className={`auth-layout ${
          isRegister ? 'auth-layout-register' : 'auth-layout-login'
        }`}
      >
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
                {regPassword.length > 0 && (
                  <ul className="password-rules">
                    {PASSWORD_RULES.map((rule) => (
                      <li
                        key={rule.label}
                        className={
                          rule.test(regPassword) ? 'rule-ok' : 'rule-missing'
                        }
                      >
                        {rule.test(regPassword) ? '✓' : '○'} {rule.label}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                className="auth-submit"
                type="submit"
                disabled={submitting}
              >
                {submitting ? 'Creating account…' : 'Register'}
              </button>

              <p className="auth-switch">
                Already a champ?{' '}
                <button
                  type="button"
                  className="auth-switch-btn"
                  onClick={goToLogin}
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

              <button
                className="auth-submit"
                type="submit"
                disabled={submitting}
              >
                {submitting ? 'Logging in…' : 'Log in'}
              </button>

              <p className="auth-switch">
                No account yet?{' '}
                <button
                  type="button"
                  className="auth-switch-btn"
                  onClick={goToRegister}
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
    </div>
  );
}