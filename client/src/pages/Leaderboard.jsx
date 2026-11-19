// client/src/pages/Leaderboard.jsx
import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import useAuth from '../context/useAuth';
import { request } from '../api/client';
import '../styles/leaderboard.css';

const LEVELS = [
  { id: 'easy', emoji: '🌱', name: 'Easy' },
  { id: 'medium', emoji: '🌴', name: 'Medium' },
  { id: 'hard', emoji: '🌋', name: 'Hard' },
];

const BADGE_EMOJI = {
  'Baby Monkey': '🐵',
  'Explorer Monkey': '🐒',
  'Warrior Monkey': '🦍',
  'Monkey King': '👑',
};

const BADGE_IMAGE = {
  'Baby Monkey': '/badge-baby.png',
  'Explorer Monkey': '/badge-explorer.png',
  'Warrior Monkey': '/badge-warrior.png',
  'Monkey King': '/badge-king.png',
};

export default function Leaderboard() {
  const { user, refreshUser } = useAuth();
  const [tab, setTab] = useState('personal');

  const personal = user?.highestScores ?? { easy: 0, medium: 0, hard: 0 };
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  //AI usage to fix error
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (tab !== 'global') return;
    if (rankings.length > 0) return;

    setLoading(true);
    setError('');
    request('/api/leaderboard/global')
      .then((data) => setRankings(data.rankings || []))
      .catch((err) => setError(err.message || 'Could not load rankings'))
      .finally(() => setLoading(false));
  }, [tab, rankings.length]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const reloadPersonal = async () => {
    if (refreshUser) {
      try {
        await refreshUser();
      } catch {
        /* ignore */
      }
    }
  };

  return (
    <div className="lb-bg">
      <Navbar user={user} />

      <main className="lb-main">
        <header className="lb-header">
          <h1 className="lb-title">Jungle Leaderboard</h1>
          <p className="lb-subtitle">
            Climb the ranks and become the Jungle King 👑
          </p>
        </header>

        <div className="lb-tabs">
          <button
            type="button"
            className={`lb-tab ${tab === 'personal' ? 'active' : ''}`}
            onClick={() => setTab('personal')}
          >
            My Best Score
          </button>
          <button
            type="button"
            className={`lb-tab ${tab === 'global' ? 'active' : ''}`}
            onClick={() => setTab('global')}
          >
            Global Ranking
          </button>
        </div>

        {tab === 'personal' && (
          <section className="lb-personal">
            <div className="personal-header">
              <h2>Your Highest Score per Level</h2>
              <button
                type="button"
                className="lb-refresh"
                onClick={reloadPersonal}
                title="Refresh from server"
              >
                ⟳ Refresh
              </button>
            </div>

            <div className="personal-rows">
              {LEVELS.map((lvl) => (
                <div
                  key={lvl.id}
                  className={`personal-row personal-row-${lvl.id}`}
                >
                  <div className="personal-row-name">
                    <span className="personal-row-emoji">{lvl.emoji}</span>
                    <span>{lvl.name}</span>
                  </div>

                  <div className="personal-row-label">Best Score</div>

                  <div className="personal-row-score">
                    {personal?.[lvl.id] ?? 0}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'global' && (
          <section className="lb-global">
            {loading && <p className="lb-status">Loading rankings…</p>}
            {error && <p className="lb-error">{error}</p>}

            {!loading && !error && rankings.length === 0 && (
              <p className="lb-status">No players yet. Be the first!</p>
            )}

            {!loading && !error && rankings.length > 0 && (
              <div className="ranking-table">
                <div className="ranking-head">
                  <span className="col-rank">#</span>
                  <span className="col-player">Player</span>
                  <span className="col-badge">Badge</span>
                  <span className="col-points">Points</span>
                </div>

                {rankings.map((r) => {
                  const isMe = r.username === user?.username;
                  return (
                    <div
                      key={r.username}
                      className={`ranking-row ${isMe ? 'ranking-me' : ''}`}
                    >
                      <span className="col-rank">{r.rank}</span>
                      <span className="col-player">
                        {r.username}
                        {isMe && <span className="you-tag">YOU</span>}
                      </span>
                      <span className="col-badge">
                        <img
                          src={BADGE_IMAGE[r.badge]}
                          alt=""
                          className="rank-badge-img"
                          onError={(e) => {
                            e.currentTarget.replaceWith(
                              Object.assign(document.createElement('span'), {
                                textContent: BADGE_EMOJI[r.badge] ?? '🐵',
                                className: 'rank-badge-emoji',
                              })
                            );
                          }}
                        />
                        <span className="rank-badge-name">{r.badge}</span>
                      </span>
                      <span className="col-points">{r.totalPoints}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}