// client/src/pages/Account.jsx
import { useRef, useState } from 'react';
import Navbar from '../components/Navbar';
import useAuth from '../context/useAuth';
import { request } from '../api/client';
import '../styles/account.css';

const BADGES = [
  {
    id: 'baby',
    name: 'Baby Monkey',
    image: '/badge-baby.png',
    emoji: '🐵',
    threshold: 0,
    next: 1000,
  },
  {
    id: 'explorer',
    name: 'Explorer Monkey',
    image: '/badge-explorer.png',
    emoji: '🐒',
    threshold: 1000,
    next: 5000,
  },
  {
    id: 'warrior',
    name: 'Warrior Monkey',
    image: '/badge-warrior.png',
    emoji: '🦍',
    threshold: 5000,
    next: 10000,
  },
  {
    id: 'king',
    name: 'Monkey King',
    image: '/badge-king.png',
    emoji: '👑',
    threshold: 10000,
    next: null,
  },
];

function computeBadge(totalPoints) {
  if (totalPoints >= 10000) return BADGES[3];
  if (totalPoints >= 5000) return BADGES[2];
  if (totalPoints >= 1000) return BADGES[1];
  return BADGES[0];
}

function formatJoinDate(iso) {
  if (!iso) return 'a young jungle explorer';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'a young jungle explorer';
  return d.toLocaleString('en-US', { month: 'long', year: 'numeric' });
}

export default function Account() {
  const { user, logout, refreshUser } = useAuth();
  const fileInputRef = useRef(null);

  const [editingName, setEditingName] = useState(false);
  const [newUsername, setNewUsername] = useState(user?.username ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!user) return null;

  const currentBadge = computeBadge(user.totalPoints || 0);

  // Progress toward next badge
  let progressPct = 100;
  let progressLabel = 'Max badge reached!';
  if (currentBadge.next != null) {
    const range = currentBadge.next - currentBadge.threshold;
    const earned = (user.totalPoints || 0) - currentBadge.threshold;
    progressPct = Math.min(100, Math.max(0, (earned / range) * 100));
    progressLabel = `${user.totalPoints} / ${currentBadge.next}`;
  }

  const joinedText = formatJoinDate(user.createdAt);
  const badgeSince = currentBadge.name === 'Baby Monkey' ? 'Jungle Baby' : currentBadge.name;

  // ---------- Handlers ----------
  const handleEditName = () => {
    setNewUsername(user.username);
    setEditingName(true);
    setError('');
    setSuccess('');
  };

  const handleSaveName = async () => {
    const trimmed = newUsername.trim();
    if (trimmed === user.username) {
      setEditingName(false);
      return;
    }
    if (trimmed.length < 3 || trimmed.length > 20) {
      setError('Username must be 3–20 characters');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await request('/api/auth/profile', {
        method: 'PATCH',
        body: { username: trimmed },
      });
      if (refreshUser) await refreshUser();
      setEditingName(false);
      setSuccess('Username updated!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingName(false);
    setNewUsername(user.username);
    setError('');
  };

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file');
      return;
    }
    if (file.size > 1024 * 1024) {
      setError('Image must be smaller than 1 MB');
      return;
    }

    // Convert to data URL
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target.result;
      setSaving(true);
      setError('');
      try {
        await request('/api/auth/profile', {
          method: 'PATCH',
          body: { profileImage: dataUrl },
        });
        if (refreshUser) await refreshUser();
        setSuccess('Profile picture updated!');
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError(err.message);
      } finally {
        setSaving(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLogout = async () => {
    await logout();
  };

  // ---------- Render ----------
  return (
    <div className="acc-bg">
      <Navbar user={user} />

      <main className="acc-main">
        <header className="acc-header">
          <h1 className="acc-title">My Account 🐒</h1>
          <p className="acc-subtitle">
            Your jungle adventure, all in one place
          </p>
        </header>

        {/* Profile block */}
        <section className="acc-profile">
          <div className="acc-avatar-wrap" onClick={handleImageClick}>
            {user.profileImage ? (
              <img
                src={user.profileImage}
                alt={user.username}
                className="acc-avatar"
              />
            ) : (
              <div className="acc-avatar acc-avatar-fallback">🐒</div>
            )}
            <span className="acc-avatar-overlay">Change</span>
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleImageChange}
              className="acc-avatar-input"
            />
          </div>

          <div className="acc-info">
            {editingName ? (
              <div className="acc-name-edit">
                <input
                  className="acc-name-input"
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  minLength={3}
                  maxLength={20}
                  autoFocus
                />
                <button
                  type="button"
                  className="acc-btn acc-btn-primary"
                  onClick={handleSaveName}
                  disabled={saving}
                >
                  {saving ? 'Saving…' : 'Save'}
                </button>
                <button
                  type="button"
                  className="acc-btn acc-btn-ghost"
                  onClick={handleCancelEdit}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="acc-name-row">
                <span className="acc-username">{user.username}</span>
                <button
                  type="button"
                  className="acc-edit-btn"
                  onClick={handleEditName}
                  title="Edit username"
                >
                  ✏️ Edit
                </button>
              </div>
            )}

            <div className="acc-meta">
              <span className="acc-meta-row">
                <span className="acc-meta-icon">📧</span>
                {user.email}
              </span>
              <span className="acc-meta-row">
                <span className="acc-meta-icon">📅</span>
                {badgeSince} since {joinedText}
              </span>
            </div>

            {error && <p className="acc-error">{error}</p>}
            {success && <p className="acc-success">{success}</p>}
          </div>
        </section>

        {/* Stats — two big cards */}
        <section className="acc-stats">
          <div className="acc-stat-card acc-stat-points">
            <div className="acc-stat-icon">🏆</div>
            <div className="acc-stat-info">
              <div className="acc-stat-label">Total Points</div>
              <div className="acc-stat-value">{user.totalPoints || 0}</div>
            </div>
          </div>

          <div className="acc-stat-card acc-stat-missions">
            <div className="acc-stat-icon">🎯</div>
            <div className="acc-stat-info">
              <div className="acc-stat-label">Missions Completed</div>
              <div className="acc-stat-value">
                {user.missionsCompleted || 0}
              </div>
            </div>
          </div>
        </section>

        {/* Badge progress */}
        <section className="acc-badge">
          <h2 className="acc-badge-title">Your Badge</h2>

          <div className="acc-badge-row">
            <div className="acc-badge-image-wrap">
              <img
                src={currentBadge.image}
                alt={currentBadge.name}
                className="acc-badge-image"
                onError={(e) => {
                  e.currentTarget.replaceWith(
                    Object.assign(document.createElement('span'), {
                      textContent: currentBadge.emoji,
                      className: 'acc-badge-emoji',
                    })
                  );
                }}
              />
            </div>
            <div className="acc-badge-info">
              <div className="acc-badge-name">{currentBadge.name}</div>
              <div className="acc-badge-progress-label">
                {currentBadge.next != null
                  ? `Next: ${
                      BADGES[BADGES.indexOf(currentBadge) + 1].name
                    }`
                  : 'Highest badge reached!'}
              </div>
            </div>
          </div>

          <div className="acc-progress-bar">
            <div
              className="acc-progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="acc-progress-label">{progressLabel}</div>
        </section>

        {/* Logout */}
        <button
          className="acc-logout"
          onClick={handleLogout}
          type="button"
        >
          Log out
        </button>
      </main>
    </div>
  );
}