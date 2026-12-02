import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { user, code, customSubOptions, updateProfileAndSettings, showToast, logout } = useAuth();

  const [displayName, setDisplayName] = useState(user?.profile?.name || '');
  const [theme, setTheme] = useState(user?.settings?.theme === 'light' ? 'light' : 'dark');
  const [sleepGoal, setSleepGoal] = useState(user?.settings?.sleepGoalHours || 8);
  const [newPreset, setNewPreset] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSaveSettings(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfileAndSettings({
        profile: {
          ...(user?.profile || {}),
          name: displayName.trim(),
        },
        settings: {
          ...(user?.settings || {}),
          theme,
          sleepGoalHours: Number(sleepGoal),
          customSubOptions,
        },
      });
    } catch (err) {
      showToast(err.message || 'Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleAddPreset() {
    const trimmed = newPreset.trim();
    if (!trimmed) return;
    if (customSubOptions.includes(trimmed)) {
      showToast('Sub-option preset already exists', 'info');
      return;
    }
    try {
      await updateProfileAndSettings({
        settings: {
          ...(user?.settings || {}),
          customSubOptions: [...customSubOptions, trimmed],
        },
      });
      setNewPreset('');
    } catch (err) {
      showToast(err.message || 'Could not add preset', 'error');
    }
  }

  async function handleRemovePreset(item) {
    const next = customSubOptions.filter((s) => s !== item);
    try {
      await updateProfileAndSettings({
        settings: {
          ...(user?.settings || {}),
          customSubOptions: next,
        },
      });
    } catch (err) {
      showToast(err.message || 'Could not remove preset', 'error');
    }
  }

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(code);
      showToast('Access code copied!', 'success');
    } catch {
      showToast('Unable to copy code', 'error');
    }
  }

  function handleExportJson() {
    if (!user) return;
    const blob = new Blob([JSON.stringify(user, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${user.code}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Settings</h1>
          <p className="muted-text">Manage your access code, theme, profile, and dynamic sub-option presets.</p>
        </div>
      </header>

      <div className="two-col-grid">
        <form className="card form-stack" onSubmit={handleSaveSettings}>
          <h2>Profile & Preferences</h2>

          <label className="field">
            <span>Display Name (optional)</span>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g., Alex"
            />
          </label>

          <label className="field">
            <span>Theme</span>
            <select value={theme} onChange={(e) => setTheme(e.target.value)}>
              <option value="dark">Dark Mode</option>
              <option value="light">Light Mode</option>
            </select>
          </label>

          <label className="field">
            <span>Daily Sleep Goal (hours)</span>
            <input
              type="number"
              min="4"
              max="14"
              step="0.5"
              value={sleepGoal}
              onChange={(e) => setSleepGoal(e.target.value)}
            />
          </label>

          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </form>

        <section className="card form-stack">
          <h2>Private Access Code</h2>
          <p className="muted-text small-text">
            Your code is your only key to unlock your data on any device. Keep it private.
          </p>
          <div className="code-showcase">
            <span className="code-showcase__value">{code}</span>
          </div>
          <div className="inline-actions">
            <button type="button" className="btn btn--secondary" onClick={handleCopyCode}>
              Copy Code
            </button>
            <button type="button" className="btn btn--secondary" onClick={handleExportJson}>
              Download Backup JSON
            </button>
            <button type="button" className="btn btn--ghost btn--danger-text" onClick={logout}>
              Logout
            </button>
          </div>
        </section>
      </div>

      <section className="card form-stack" style={{ marginTop: '1.25rem' }}>
        <h2>Dynamic Sub-option Presets</h2>
        <p className="muted-text small-text">
          Customize your quick-pick sub-options for tasks (add unlimited options like Before College,
          After College, DSA, Python, Revision, etc.).
        </p>

        <div className="inline-add">
          <input
            type="text"
            value={newPreset}
            onChange={(e) => setNewPreset(e.target.value)}
            placeholder="Add new preset (e.g., Before Sleep)"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddPreset();
              }
            }}
          />
          <button type="button" className="btn btn--primary" onClick={handleAddPreset}>
            Add Preset
          </button>
        </div>

        <div className="preset-chips">
          {customSubOptions.map((item) => (
            <span key={item} className="preset-pill">
              <span>{item}</span>
              <button
                type="button"
                onClick={() => handleRemovePreset(item)}
                aria-label={`Remove ${item}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
