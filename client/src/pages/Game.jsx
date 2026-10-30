// client/src/pages/Game.jsx
import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { request } from '../api/client';
import '../styles/game.css';

const LEVELS = {
  easy: { missions: 5, lives: 5, time: null, pointsPerCorrect: 50 },
  medium: { missions: 5, lives: 3, time: 30, pointsPerCorrect: 75 },
  hard: { missions: 5, lives: 2, time: 20, pointsPerCorrect: 100 },
};

const BANANA_URL = 'https://marcconrad.com/uob/banana/api.php';

export default function Game() {
  const { level } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const config = LEVELS[level];

  const [mission, setMission] = useState(1);
  const [lives, setLives] = useState(config?.lives ?? 0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState(null);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [loadingPuzzle, setLoadingPuzzle] = useState(false);
  const [timeLeft, setTimeLeft] = useState(config?.time ?? null);
  const [phase, setPhase] = useState('loading');
  const [finalResult, setFinalResult] = useState(null);

  const timerRef = useRef(null);
  const retryTimeoutRef = useRef(null);
  const handleTimeUpRef = useRef(null);
  const advancingRef = useRef(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const clearRetry = useCallback(() => {
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
      retryTimeoutRef.current = null;
    }
  }, []);

  const endGame = useCallback(async () => {
    clearTimer();
    clearRetry();
    setPhase('over');

    try {
      const data = await request('/api/scores', {
        method: 'POST',
        body: { level, score },
      });
      setFinalResult({ user: data.user, score });
      if (refreshUser) refreshUser();
    } catch (err) {
      console.warn('Score save failed:', err.message);
      setFinalResult({ user, score, saveFailed: true });
    }
  }, [clearRetry, clearTimer, level, score, user, refreshUser]);

  const fetchPuzzle = useCallback(async () => {
    try {
      clearRetry();
      setLoadingPuzzle(true);
      setPuzzle(null);
      setFeedback('');
      setAnswer('');

      const res = await fetch(BANANA_URL, { cache: 'no-store' });
      if (!res.ok) throw new Error(`Banana API ${res.status}`);

      const data = await res.json();
      if (!data || typeof data.question !== 'string' || !Number.isInteger(data.solution)) {
        throw new Error('Invalid puzzle payload');
      }

      setPuzzle({ question: data.question, solution: Number(data.solution) });
      setTimeLeft(config.time ?? null);
      setPhase('playing');
    } catch (err) {
      console.warn('Puzzle fetch failed:', err.message);
      setFeedback('🍌 Bananas are hiding… retrying!');
      retryTimeoutRef.current = setTimeout(() => {
        fetchPuzzle();
      }, 1500);
    } finally {
      setLoadingPuzzle(false);
    }
  }, [clearRetry, config.time]);

  const advanceMission = useCallback(() => {
    if (advancingRef.current) return;
    advancingRef.current = true;

    setTimeout(() => {
      advancingRef.current = false;
    }, 0);

    if (mission >= config.missions) {
      endGame();
      return;
    }

    setMission((current) => current + 1);
    fetchPuzzle();
  }, [config.missions, endGame, fetchPuzzle, mission]);

  const handleTimeUp = useCallback(() => {
    clearTimer();

    const nextLives = lives - 1;
    setLives(nextLives);

    if (nextLives <= 0) {
      setFeedback('⏰ Time up! No bananas left!');
      setTimeout(() => endGame(), 1200);
      return;
    }

    setFeedback('⏰ Time up! Lost a banana. Next puzzle…');
    setTimeout(() => advanceMission(), 1200);
  }, [advanceMission, clearTimer, endGame, lives]);

  handleTimeUpRef.current = handleTimeUp;

  useEffect(() => {
    if (!config) {
      navigate('/dashboard', { replace: true });
      return;
    }

    setMission(1);
    setLives(config.lives);
    setScore(0);
    setFinalResult(null);
    setTimeLeft(config.time ?? null);
    advancingRef.current = false;
    fetchPuzzle();

    return () => clearRetry();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);

  useEffect(() => {
    if (phase !== 'playing' || config.time == null) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((current) => {
        if (current == null) return current;

        if (current <= 1) {
          clearInterval(timerRef.current);
          timerRef.current = null;
          handleTimeUpRef.current?.();
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [phase, mission, config.time]);

  const submitAnswer = (e) => {
    e.preventDefault();
    if (phase !== 'playing' || !puzzle) return;
    if (advancingRef.current) return;

    const rawValue = answer.trim();
    const val = Number(rawValue);

    if (!rawValue || !Number.isInteger(val) || val < 0 || val > 9) {
      setFeedback('🐒 Ooh-ooh! A banana is a single digit 0–9');
      return;
    }

    if (val === puzzle.solution) {
      clearTimer();
      setScore((current) => current + config.pointsPerCorrect);
      setFeedback(`🍌 Bananas collected! +${config.pointsPerCorrect}`);
      setPhase('transition');
      setTimeout(() => {
        setPhase('playing');
        advanceMission();
      }, 800);
      return;
    }

    // Wrong answer: no points added, one life lost, same puzzle stays.
    const nextLives = lives - 1;
    setLives(nextLives);
    setFeedback('🙈 Ooh-ooh-ah-ah! That banana is wrong!');
    setAnswer('');

    if (nextLives <= 0) {
      clearTimer();
      setTimeout(() => endGame(), 900);
    }
  };

  if (!config) return null;

  if (phase === 'over' && finalResult) {
    return (
      <div className={`game-bg game-theme-${level}`}>
        <div className="game-over-card">
          <h1>Level Complete</h1>
          <p className="game-over-score">Score: {finalResult.score}</p>
          <p className="game-over-badge">Badge: {finalResult.user?.badge}</p>
          <p className="game-over-points">Total points: {finalResult.user?.totalPoints}</p>
          {finalResult.saveFailed && (
            <p className="game-over-warn">Score could not be saved.</p>
          )}
          <button
            className="game-btn"
            onClick={() => navigate('/dashboard')}
            type="button"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`game-bg game-theme-${level}`}>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Mission</span>
          <span className="hud-value">{mission} / {config.missions}</span>
        </div>

        {config.time != null && (
          <div className="hud-item">
            <img src="/clock.png" alt="" className="hud-icon" />
            <span
              className={`hud-value ${timeLeft != null && timeLeft <= 5 ? 'hud-danger' : ''}`}
            >
              {timeLeft}s
            </span>
          </div>
        )}

        <div className="hud-item hud-item-lives">
          <span className="hud-label">Lives</span>
          <div className="hud-hearts">
            {Array.from({ length: config.lives }).map((_, i) => (
              <img
                key={i}
                src={i < lives ? '/heart.png' : '/heart-empty.png'}
                alt={i < lives ? 'life' : 'lost'}
                className="hud-heart"
              />
            ))}
          </div>
        </div>

        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-value">{score}</span>
        </div>
      </div>

      <h2 className="game-title">
        Mission {mission} of {config.missions} — {level.toUpperCase()}
      </h2>

      <div className="game-board">
        {loadingPuzzle || !puzzle ? (
          <div className="puzzle-loading">Loading puzzle…</div>
        ) : (
          <>
            <div className="puzzle-card">
              <img src={puzzle.question} alt="Puzzle challenge" className="puzzle-image" />
            </div>

            <form className="answer-form" onSubmit={submitAnswer}>
              <label htmlFor="answer-input" className="answer-label">
                🍌 Enter bananas (0–9)
              </label>
              <input
                id="answer-input"
                className="answer-input"
                type="number"
                min="0"
                max="9"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="?"
                autoFocus
                disabled={phase !== 'playing'}
              />
              <button
                className="game-btn"
                type="submit"
                disabled={phase !== 'playing'}
              >
                Enter
              </button>
            </form>

            {feedback && <p className="game-feedback">{feedback}</p>}
          </>
        )}
      </div>
    </div>
  );
}