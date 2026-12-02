import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: "Today's Tasks", icon: '✓', end: true },
  { to: '/dashboard/calendar', label: 'Calendar', icon: '📅' },
  { to: '/dashboard/monthly', label: 'Monthly Tracker', icon: '▦' },
  { to: '/dashboard/stats', label: 'Statistics', icon: '📊' },
  { to: '/dashboard/sleep', label: 'Sleep', icon: '🌙' },
  { to: '/dashboard/mood', label: 'Mood', icon: '☺' },
  { to: '/dashboard/settings', label: 'Settings', icon: '⚙' },
];

export default function Sidebar({ onOpenAddTask, mobileOpen, onCloseMobile }) {
  const { user, code, logout, showToast, updateProfileAndSettings } = useAuth();

  const currentTheme = user?.settings?.theme === 'light' ? 'light' : 'dark';

  async function handleToggleTheme() {
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    try {
      await updateProfileAndSettings({
        settings: {
          ...(user?.settings || {}),
          theme: nextTheme,
        },
      });
    } catch {
      // handled in context
    }
  }

  async function handleCopyCode() {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      showToast(`Copied ${code}`, 'success');
    } catch {
      showToast('Copy failed', 'error');
    }
  }

  return (
    <>
      {mobileOpen && <div className="sidebar-overlay" onClick={onCloseMobile} />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__brand">
          <div className="brand-mark">✓</div>
          <div>
            <div className="brand-title">Daily Progress</div>
            <div className="brand-sub">To-Do & Habit Tracker</div>
          </div>
        </div>

        <button
          type="button"
          className="btn btn--primary sidebar__add-btn"
          onClick={() => {
            onOpenAddTask();
            onCloseMobile();
          }}
        >
          + Add Task
        </button>

        <nav className="sidebar__nav">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
              }
            >
              <span className="sidebar__icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__footer">
          <div className="user-code-card" onClick={handleCopyCode} title="Click to copy access code">
            <span className="user-code-card__label">Access Code</span>
            <span className="user-code-card__value">{code}</span>
          </div>

          <div className="sidebar__footer-actions">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={handleToggleTheme}
              title="Toggle Dark / Light theme"
            >
              {currentTheme === 'dark' ? '☀ Light' : '🌙 Dark'}
            </button>
            <button type="button" className="btn btn--ghost btn--sm btn--danger-text" onClick={logout}>
              Logout
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
