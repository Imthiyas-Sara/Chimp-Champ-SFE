import { useState, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import IntroVideo from './components/IntroVideo';
import LoadingScreen from './components/LoadingScreen';
import Login from './pages/Login';
import Register from './pages/Register';

const PHASE = {
  INTRO: 'intro',
  LOADING: 'loading',
  APP: 'app',
};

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
      <Routes>
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*"         element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}