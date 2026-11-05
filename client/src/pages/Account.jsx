// client/src/pages/Account.jsx
import { useRef, useState, useEffect } from 'react';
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

const AVATAR_SIZE = 150; // px — display size of the editor circle
const OUTPUT_SIZE = 512; // px — exported image size

export default function Account() {
  const { user, logout, refreshUser } = useAuth();
  const fileInputRef = useRef(null);
  const editorImageRef = useRef(null);
  const dragStateRef = useRef({
    dragging: false,
    startX: 0,
    startY: 0,
    startOffsetX: 0,
    startOffsetY: 0,
  });

  const [editingName, setEditingName] = useState(false);
  const [newUsername, setNewUsername] = useState(user?.username ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Avatar editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorSrc, setEditorSrc] = useState(null);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [zoom, setZoom] = useState(1);

  // Keep the editable field in sync after a profile refresh.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (user?.username) setNewUsername(user.username);
  }, [user]);
  /* eslint-enable react-hooks/set-state-in-effect */

  if (!user) return null;

  const currentBadge = computeBadge(user.totalPoints || 0);

  let progressPct = 100;
  let progressLabel = 'Max badge reached!';
  if (currentBadge.next != null) {
    const range = currentBadge.next - currentBadge.threshold;
    const earned = (user.totalPoints || 0) - currentBadge.threshold;
    progressPct = Math.min(100, Math.max(0, (earned / range) * 100));
    progressLabel = `${user.totalPoints} / ${currentBadge.next}`;
  }

  const joinedText = formatJoinDate(user.createdAt);
  const badgeSince =
    currentBadge.name === 'Baby Monkey' ? 'Jungle Baby' : currentBadge.name;

  // ---------- Helper: compute cover scale + display size ----------
  const getCoverDims = (img, scale) => {
    const circleSize = AVATAR_SIZE;
    if (!img || !img.naturalWidth || !img.naturalHeight) {
      return { dispW: circleSize, dispH: circleSize, maxOffsetX: 0, maxOffsetY: 0 };
    }
    const coverScale = Math.max(
      circleSize / img.naturalWidth,
      circleSize / img.naturalHeight
    );
    const dispW = img.naturalWidth * coverScale * scale;
    const dispH = img.naturalHeight * coverScale * scale;
    const maxOffsetX = Math.max(0, (dispW - circleSize) / 2);
    const maxOffsetY = Math.max(0, (dispH - circleSize) / 2);
    return { dispW, dispH, maxOffsetX, maxOffsetY };
  };

  // ---------- Name editing ----------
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

  // ---------- Avatar editing ----------
  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be smaller than 5 MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      setEditorSrc(ev.target.result);
      setOffsetX(0);
      setOffsetY(0);
      setZoom(1);
      setEditorOpen(true);
      setError('');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // ---------- Drag handlers ----------
  const onDragStart = (e) => {
    const point = e.touches ? e.touches[0] : e;
    dragStateRef.current = {
      dragging: true,
      startX: point.clientX,
      startY: point.clientY,
      startOffsetX: offsetX,
      startOffsetY: offsetY,
    };
  };

  const onDragMove = (e) => {
    if (!dragStateRef.current.dragging || !editorImageRef.current) return;
    const point = e.touches ? e.touches[0] : e;
    const dx = point.clientX - dragStateRef.current.startX;
    const dy = point.clientY - dragStateRef.current.startY;

    const { maxOffsetX, maxOffsetY } = getCoverDims(
      editorImageRef.current,
      zoom
    );

    const rawX = dragStateRef.current.startOffsetX + dx;
    const rawY = dragStateRef.current.startOffsetY + dy;

    const clampedX = Math.max(-maxOffsetX, Math.min(maxOffsetX, rawX));
    const clampedY = Math.max(-maxOffsetY, Math.min(maxOffsetY, rawY));

    setOffsetX(clampedX);
    setOffsetY(clampedY);
  };

  const onDragEnd = () => {
    dragStateRef.current.dragging = false;
  };

  // ---------- Zoom change with re-clamp ----------
  const handleZoomChange = (e) => {
    const newZoom = parseFloat(e.target.value);
    setZoom(newZoom);

    const img = editorImageRef.current;
    if (!img) return;

    const { maxOffsetX, maxOffsetY } = getCoverDims(img, newZoom);

    setOffsetX((prev) => Math.max(-maxOffsetX, Math.min(maxOffsetX, prev)));
    setOffsetY((prev) => Math.max(-maxOffsetY, Math.min(maxOffsetY, prev)));
  };

  // ---------- Save avatar ----------
  const handleSaveAvatar = async () => {
    if (!editorSrc) return;
    setSaving(true);
    setError('');

    try {
      const canvas = document.createElement('canvas');
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;
      const ctx = canvas.getContext('2d');

      // Solid background as fallback
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

      // Load the source image
      const img = new Image();
      img.src = editorSrc;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      const circleSize = AVATAR_SIZE;
      const scale = zoom;

      // Same math as the editor
      const coverScale = Math.max(
        circleSize / img.naturalWidth,
        circleSize / img.naturalHeight
      );
      const dispW = img.naturalWidth * coverScale * scale;
      const dispH = img.naturalHeight * coverScale * scale;

      const imgX = (circleSize - dispW) / 2 + offsetX;
      const imgY = (circleSize - dispH) / 2 + offsetY;

      const scaleOut = OUTPUT_SIZE / circleSize;

      ctx.drawImage(
        img,
        imgX * scaleOut,
        imgY * scaleOut,
        dispW * scaleOut,
        dispH * scaleOut
      );

      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);

      await request('/api/auth/profile', {
        method: 'PATCH',
        body: { profileImage: dataUrl },
      });
      if (refreshUser) await refreshUser();
      setEditorOpen(false);
      setEditorSrc(null);
      setSuccess('Profile picture updated!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Could not save image');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelAvatar = () => {
    setEditorOpen(false);
    setEditorSrc(null);
    setError('');
  };

  // ---------- Logout ----------
  const handleLogout = async () => {
    await logout();
  };

  // ---------- Render ----------
  return (
    <div className="acc-bg">
      <Navbar user={user} />

      <main className="acc-main">
        <header className="acc-header">
          <h1 className="acc-title">My Account</h1>
          <p className="acc-subtitle">Your jungle adventure, all in one place</p>
        </header>

        {/* Avatar editor modal */}
        {editorOpen && (
          <div className="acc-editor-overlay">
            <div className="acc-editor">
              <h3>Adjust your photo</h3>
              <p className="acc-editor-hint">
                Drag to reposition. Use the slider to zoom.
              </p>

              <div
                className="acc-editor-circle"
                onMouseDown={onDragStart}
                onMouseMove={onDragMove}
                onMouseUp={onDragEnd}
                onMouseLeave={onDragEnd}
                onTouchStart={onDragStart}
                onTouchMove={onDragMove}
                onTouchEnd={onDragEnd}
                style={{ width: AVATAR_SIZE, height: AVATAR_SIZE }}
              >
                {editorSrc && (
                  <img
                    ref={editorImageRef}
                    src={editorSrc}
                    alt=""
                    draggable={false}
                    onLoad={() => {
                      setOffsetX(0);
                      setOffsetY(0);
                    }}
                    style={{
                      transform: `translate(${offsetX}px, ${offsetY}px) scale(${zoom})`,
                      transformOrigin: 'center center',
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      pointerEvents: 'none',
                      userSelect: 'none',
                    }}
                  />
                )}
              </div>

              <div className="acc-editor-zoom">
                <label htmlFor="avatar-zoom">Zoom</label>
                <input
                  id="avatar-zoom"
                  type="range"
                  min="1"
                  max="3"
                  step="0.05"
                  value={zoom}
                  onChange={handleZoomChange}
                />
              </div>

              {error && <p className="acc-error">{error}</p>}

              <div className="acc-editor-actions">
                <button
                  type="button"
                  className="acc-btn acc-btn-ghost"
                  onClick={handleCancelAvatar}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="acc-btn acc-btn-primary"
                  onClick={handleSaveAvatar}
                  disabled={saving}
                >
                  {saving ? 'Saving…' : 'Save photo'}
                </button>
              </div>
            </div>
          </div>
        )}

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
              <img
                src="/account-icon.png"
                alt=""
                className="acc-avatar acc-avatar-usericon"
              />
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

            {error && !editorOpen && <p className="acc-error">{error}</p>}
            {success && <p className="acc-success">{success}</p>}
          </div>
        </section>

        {/* Stats */}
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
              <div className="acc-stat-value">{user.missionsCompleted || 0}</div>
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
                  ? `Next: ${BADGES[BADGES.indexOf(currentBadge) + 1].name}`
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
        <button className="acc-logout" onClick={handleLogout} type="button">
          Log out
        </button>
      </main>
    </div>
  );
}