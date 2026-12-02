import React from 'react';

const STATUS_META = {
  pending: { label: 'Pending', icon: '○' },
  completed: { label: 'Completed', icon: '✓' },
  missed: { label: 'Missed', icon: '✕' },
  skipped: { label: 'Skipped', icon: '↷' },
};

export default function StatusBadge({ status = 'pending', onClick, interactive = false }) {
  const meta = STATUS_META[status] || STATUS_META.pending;

  if (interactive) {
    return (
      <button
        type="button"
        className={`status-badge status-badge--${status} status-badge--interactive`}
        onClick={onClick}
        title={`Status: ${meta.label} (click to cycle)`}
      >
        <span className="status-badge__icon">{meta.icon}</span>
        <span>{meta.label}</span>
      </button>
    );
  }

  return (
    <span className={`status-badge status-badge--${status}`}>
      <span className="status-badge__icon">{meta.icon}</span>
      <span>{meta.label}</span>
    </span>
  );
}
