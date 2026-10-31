// client/src/pages/Guide.jsx
import Navbar from '../components/Navbar';
import useAuth from '../context/useAuth';
import '../styles/guide.css';

const BADGES = [
  {
    id: 'baby',
    name: 'Baby Monkey',
    image: '/badge-baby.png',
    emoji: '🐵',
    range: 'Below 1,000 points',
    description:
      'Every jungle king started as a baby monkey. Keep swinging!',
  },
  {
    id: 'explorer',
    name: 'Explorer Monkey',
    image: '/badge-explorer.png',
    emoji: '🐒',
    range: '1,000 – 4,999 points',
    description:
      'You have started exploring the jungle. Keep climbing!',
  },
  {
    id: 'warrior',
    name: 'Warrior Monkey',
    image: '/badge-warrior.png',
    emoji: '🦍',
    range: '5,000 – 9,999 points',
    description:
      'A fierce warrior of the jungle. Your strength is showing!',
  },
  {
    id: 'king',
    name: 'Monkey King',
    image: '/badge-king.png',
    emoji: '👑',
    range: '10,000 points or more',
    description:
      'You rule the jungle. All hail the Monkey King!',
  },
];

export default function Guide() {
  const { user } = useAuth();

  return (
    <div className="guide-bg">
      <Navbar user={user} />

      <main className="guide-main">
        <header className="guide-header">
          <h1 className="guide-title">Game Guidelines</h1>
          <p className="guide-intro">
            Welcome to Monkey Math! Test your math skills, solve
            challenges, earn points, and become the Jungle King!
          </p>
        </header>

        {/* ---- SECTION 1 — HOW TO PLAY ---- */}
        <section className="guide-section">
          <h2 className="guide-section-title">
            <span className="guide-section-number">1</span>
            How to Play
          </h2>

          <ol className="guide-list">
            <li>Register or log in to access your player profile.</li>
            <li>
              Choose one of the three difficulty levels:{' '}
              <strong>Easy</strong>, <strong>Medium</strong>, or{' '}
              <strong>Hard</strong>.
            </li>
            <li>Solve the five math missions in each level.</li>
            <li>Enter your answer before the timer runs out.</li>
            <li>
              Earn points for correct answers and try to achieve your
              highest score.
            </li>
          </ol>
        </section>

        {/* ---- SECTION 2 — GAME RULES ---- */}
        <section className="guide-section">
          <h2 className="guide-section-title">
            <span className="guide-section-number">2</span>
            Game Rules
          </h2>

          <ul className="guide-list guide-list-bullets">
            <li>Each level consists of five math missions.</li>
            <li>A correct answer earns points.</li>
            <li>An incorrect answer costs one life.</li>
            <li>
              If the timer runs out, the mission is considered unsuccessful
              and costs one life.
            </li>
            <li>
              The game ends when all five missions are completed or all
              lives are lost.
            </li>
            <li>
              Try to complete all missions with as many lives remaining as
              possible.
            </li>
          </ul>

          <div className="guide-level-summary">
            <div className="guide-level-item guide-level-easy">
              <span className="guide-level-emoji">🌱</span>
              <div>
                <div className="guide-level-name">Easy</div>
                <div className="guide-level-details">
                  5 missions · 5 lives · No time limit · 50 pts / correct
                </div>
              </div>
            </div>
            <div className="guide-level-item guide-level-medium">
              <span className="guide-level-emoji">🌴</span>
              <div>
                <div className="guide-level-name">Medium</div>
                <div className="guide-level-details">
                  5 missions · 3 lives · 30s per mission · 75 pts / correct
                </div>
              </div>
            </div>
            <div className="guide-level-item guide-level-hard">
              <span className="guide-level-emoji">🌋</span>
              <div>
                <div className="guide-level-name">Hard</div>
                <div className="guide-level-details">
                  5 missions · 2 lives · 20s per mission · 100 pts / correct
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---- SECTION 3 — BADGE SYSTEM ---- */}
        <section className="guide-section">
          <h2 className="guide-section-title">
            <span className="guide-section-number">3</span>
            Badge System
          </h2>

          <p className="guide-section-note">
            Your badge reflects your <strong>total points</strong> across
            all levels. Keep playing to climb the ranks!
          </p>

          <div className="guide-badges">
            {BADGES.map((badge) => (
              <div key={badge.id} className={`guide-badge guide-badge-${badge.id}`}>
                <div className="guide-badge-image-wrap">
                  <img
                    src={badge.image}
                    alt={badge.name}
                    className="guide-badge-image"
                    onError={(e) => {
                      e.currentTarget.replaceWith(
                        Object.assign(document.createElement('span'), {
                          textContent: badge.emoji,
                          className: 'guide-badge-emoji',
                        })
                      );
                    }}
                  />
                </div>
                <div className="guide-badge-info">
                  <div className="guide-badge-name">{badge.name}</div>
                  <div className="guide-badge-range">{badge.range}</div>
                  <div className="guide-badge-desc">{badge.description}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ---- CTA ---- */}
        <div className="guide-cta">
          <p>
            Ready to play? Grab a banana, sharpen your math skills, and
            begin your jungle adventure! 🍌
          </p>
        </div>
      </main>
    </div>
  );
}