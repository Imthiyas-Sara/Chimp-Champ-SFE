// client/src/pages/Game.jsx
import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useAuth from '../context/useAuth';
import { request } from '../api/client';
import ResultsScreen from '../components/ResultsScreen';
import '../styles/game.css';

const LEVELS = {
  easy: { missions: 5, lives: 5, time: null, pointsPerCorrect: 50 },
  medium: { missions: 5, lives: 3, time: 30, pointsPerCorrect: 75 },
  hard: { missions: 5, lives: 2, time: 20, pointsPerCorrect: 100 },
};

const PASS_THRESHOLD = 3;

const BANANA_URL = 'https://marcconrad.com/uob/banana/api.php';

export default function Game() {
  const { level } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const config = LEVELS[level];

  const [mission, setMission] = useState(1);
  const [missionsCleared, setMissionsCleared] = useState(0);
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
  const fetchPuzzleRef = useRef(null);
  const startTimeRef = useRef(null);
  const lockedRef = useRef(false);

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

  // Single outcome decision: 3+ cleared missions = complete, otherwise failed.
  // finalScore is passed explicitly so the last mission's points are included.
  const endGame = useCallback(
    async (finalLives, finalMissions, finalScore) => {
      clearTimer();
      clearRetry();

      const outcome = finalMissions >= PASS_THRESHOLD ? 'complete' : 'failed';
      const timeTaken = startTimeRef.current
        ? Math.floor((Date.now() - startTimeRef.current) / 1000)
        : 0;

      try {
        const data = await request('/api/scores', {
          method: 'POST',
          body: { level, score: finalScore, missionsCleared: finalMissions },
        });
        setFinalResult({
          outcome,
          user: data.user,
          score: finalScore,
          timeTaken,
          missionsCleared: finalMissions,
          livesLeft: finalLives,
          saveFailed: false,
        });
        if (refreshUser) refreshUser();
      } catch (err) {
        console.warn('Score save failed:', err.message);
        setFinalResult({
          outcome,
          user,
          score: finalScore,
          timeTaken,
          missionsCleared: finalMissions,
          livesLeft: finalLives,
          saveFailed: true,
        });
      }
      setPhase('over');
    },
    [clearRetry, clearTimer, level, user, refreshUser]
  );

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
      if (
        !data ||
        typeof data.question !== 'string' ||
        !Number.isInteger(data.solution)
      ) {
        throw new Error('Invalid puzzle payload');
      }

      console.log('🍌 ANSWER:', data.solution);

      if (!startTimeRef.current) startTimeRef.current = Date.now();

      setPuzzle({ question: data.question, solution: Number(data.solution) });
      setTimeLeft(config.time ?? null);
      setPhase('playing');
    } catch (err) {
      console.warn('Puzzle fetch failed:', err.message);
      setFeedback('🍌 Bananas are hiding… retrying!');
      retryTimeoutRef.current = setTimeout(() => {
        fetchPuzzleRef.current?.();
      }, 1500);
    } finally {
      setLoadingPuzzle(false);
    }
  }, [clearRetry, config.time]);

  const advanceMission = useCallback(() => {
    if (mission >= config.missions) {
      endGame(lives, missionsCleared, score);
      return;
    }
    setMission((m) => m + 1);
    fetchPuzzle();
  }, [config.missions, endGame, fetchPuzzle, lives, mission, missionsCleared, score]);

  const handleTimeUp = useCallback(() => {
    clearTimer();
    const nextLives = lives - 1;
    setLives(nextLives);

    if (nextLives <= 0) {
      setFeedback('⏰ Time up! No bananas left!');
      setTimeout(() => endGame(0, missionsCleared, score), 1200);
      return;
    }

    setFeedback('⏰ Time up! Lost a banana. Next puzzle…');
    setTimeout(() => advanceMission(), 1200);
  }, [advanceMission, clearTimer, endGame, lives, missionsCleared, score]);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    fetchPuzzleRef.current = fetchPuzzle;
  }, [fetchPuzzle]);

  useEffect(() => {
    if (!config) {
      navigate('/dashboard', { replace: true });
      return;
    }
    setMission(1);
    setMissionsCleared(0);
    setLives(config.lives);
    setScore(0);
    setFinalResult(null);
    setTimeLeft(config.time ?? null);
    startTimeRef.current = null;
    lockedRef.current = false;
    fetchPuzzle();
    return () => clearRetry();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (phase !== 'playing' || config.time == null) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((current) => {
        if (current == null) return current;
        if (current <= 1) {
          clearInterval(timerRef.current);
          timerRef.current = null;
          handleTimeUp();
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
  }, [phase, mission, config.time, handleTimeUp]);

  const submitAnswer = (e) => {
    e.preventDefault();
    if (phase !== 'playing' || !puzzle || lockedRef.current) return;

    const rawValue = answer.trim();
    const val = Number(rawValue);

    if (!rawValue || !Number.isInteger(val) || val < 0 || val > 9) {
      setFeedback('🐒 Ooh-ooh! A banana is a single digit 0–9');
      return;
    }

    if (val === puzzle.solution) {
      lockedRef.current = true;
      clearTimer();

      const nextMissions = missionsCleared + 1;
      const nextScore = score + config.pointsPerCorrect; // compute synchronously
      setScore(nextScore);
      setMissionsCleared(nextMissions);
      setFeedback(`🍌 Bananas collected! +${config.pointsPerCorrect}`);

      setTimeout(() => {
        if (mission >= config.missions) {
          endGame(lives, nextMissions, nextScore);
          return;
        }
        setMission((m) => m + 1);
        fetchPuzzle();
        lockedRef.current = false;
      }, 800);
      return;
    }

    // Wrong answer — no points, one life, same puzzle
    const nextLives = lives - 1;
    setLives(nextLives);
    setFeedback('🙈 Ooh-ooh-ah-ah! That banana is wrong!');
    setAnswer('');

    if (nextLives <= 0) {
      clearTimer();
      setTimeout(() => endGame(0, missionsCleared, score), 900);
    }
  };

  if (!config) return null;

  if (phase === 'over' && finalResult) {
    return (
      <ResultsScreen
        outcome={finalResult.outcome}
        score={finalResult.score}
        missionsCleared={finalResult.missionsCleared}
        missionsTotal={config.missions}
        timeTaken={finalResult.timeTaken}
        livesLeft={finalResult.livesLeft}
        totalPoints={finalResult.user?.totalPoints ?? 0}
        level={level}
      />
    );
  }

  return (
    <div className={`game-bg game-theme-${level}`}>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Mission</span>
          <span className="hud-value">
            {mission} / {config.missions}
          </span>
        </div>
        {config.time != null && (
          <div className="hud-item">
            <img src="/clock.png" alt="" className="hud-icon" />
            <span
              className={`hud-value ${
                timeLeft != null && timeLeft <= 5 ? 'hud-danger' : ''
              }`}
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
              <img
                src={puzzle.question}
                alt="Puzzle challenge"
                className="puzzle-image"
              />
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