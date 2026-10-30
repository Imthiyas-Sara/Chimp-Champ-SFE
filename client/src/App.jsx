// client/src/App.jsx
import { useState, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import IntroVideo from './components/IntroVideo';
import LoadingScreen from './components/LoadingScreen';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Game from './pages/Game';
import Leaderboard from './pages/Leaderboard';
import { AuthProvider } from './context/AuthContext';
import { MusicProvider } from './context/MusicContext';
import useAuth from './context/useAuth';

const PHASE = { INTRO: 'intro', LOADING: 'loading', APP: 'app' };

function Protected({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div style={{ padding: 40 }}>Loading…</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/dashboard"
        element={
          <Protected>
            <Dashboard />
          </Protected>
        }
      />

      <Route
        path="/game/:level"
        element={
          <Protected>
            <Game />
          </Protected>
        }
      />

      <Route
        path="/guide"
        element={
          <Protected>
            <div style={{ padding: 40, color: '#fff' }}>Guide – coming soon</div>
          </Protected>
        }
      />
      <Route
        path="/leaderboard"
        element={
          <Protected>
            <Leaderboard />
          </Protected>
        }
      />
      <Route
        path="/account"
        element={
          <Protected>
            <div style={{ padding: 40, color: '#fff' }}>Account – coming soon</div>
          </Protected>
        }
      />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  const [phase, setPhase] = useState(() =>
    sessionStorage.getItem('introSeen') ? PHASE.APP : PHASE.INTRO
  );

  const goToLoading = useCallback(() => setPhase(PHASE.LOADING), []);
  const goToApp = useCallback(() => {
    sessionStorage.setItem('introSeen', 'true');
    setPhase(PHASE.APP);
  }, []);

  if (phase === PHASE.INTRO) return <IntroVideo onFinish={goToLoading} />;
  if (phase === PHASE.LOADING) return <LoadingScreen onDone={goToApp} />;

  return (
    <BrowserRouter>
      <AuthProvider>
        <MusicProvider>
          <AppRoutes />
        </MusicProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}