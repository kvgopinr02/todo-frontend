import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

function createLocalSubId() {
  return `sub_${Math.random().toString(36).slice(2, 10)}`;
}

export default function TaskModal({ isOpen, onClose, initialTask = null }) {
  const { addTask, updateTask, customSubOptions, updateProfileAndSettings, user } = useAuth();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Education');
  const [priority, setPriority] = useState('high');
  const [frequency, setFrequency] = useState('daily');
  const [subOptions, setSubOptions] = useState([]);
  const [newSubName, setNewSubName] = useState('');
  const [newSubStart, setNewSubStart] = useState('');
  const [newSubEnd, setNewSubEnd] = useState('');
  const [saveAsPreset, setSaveAsPreset] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialTask) {
      setName(initialTask.name || '');
      setCategory(initialTask.category || 'General');
      setPriority(initialTask.priority || 'medium');
      setFrequency(initialTask.frequency || 'daily');
      setSubOptions(
        Array.isArray(initialTask.subOptions)
          ? initialTask.subOptions.map((s) => ({
              id: s.id || createLocalSubId(),
              name: s.name || '',
              startTime: s.startTime || '',
              endTime: s.endTime || '',
            }))
          : []
      );
    } else {
      setName('');
      setCategory('Education');
      setPriority('high');
      setFrequency('daily');
      setSubOptions([]);
    }
    setNewSubName('');
    setNewSubStart('');
    setNewSubEnd('');
    setSaveAsPreset(false);
    setError('');
  }, [isOpen, initialTask]);

  if (!isOpen) return null;

  async function handleAddSubOption(presetName = null) {
    const targetName = (presetName !== null ? presetName : newSubName).trim();
    if (!targetName) return;

    setSubOptions((prev) => [
      ...prev,
      {
        id: createLocalSubId(),
        name: targetName,
        startTime: presetName !== null ? '' : newSubStart,
        endTime: presetName !== null ? '' : newSubEnd,
      },
    ]);

    if (presetName === null) {
      if (saveAsPreset && !customSubOptions.includes(targetName)) {
        try {
          await updateProfileAndSettings({
            settings: {
              ...(user?.settings || {}),
              customSubOptions: [...customSubOptions, targetName],
            },
          });
        } catch {
          // Non-blocking
        }
      }
      setNewSubName('');
      setNewSubStart('');
      setNewSubEnd('');
      setSaveAsPreset(false);
    }
  }

  function handleUpdateSub(id, field, value) {
    setSubOptions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  }

  function handleRemoveSub(id) {
    setSubOptions((prev) => prev.filter((item) => item.id !== id));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a task name.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const payload = {
        name: name.trim(),
        category: category.trim() || 'General',
        priority,
        frequency,
        subOptions: subOptions
          .filter((s) => s.name.trim())
          .map((s) => ({
            id: s.id,
            name: s.name.trim(),
            startTime: s.startTime || '',
            endTime: s.endTime || '',
          })),
      };

      if (initialTask?.id) {
        await updateTask(initialTask.id, payload);
      } else {
        await addTask(payload);
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save task');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
      <div className="modal-card modal-card--wide">
        <div className="modal-header">
          <h2 id="task-modal-title">{initialTask ? 'Edit Task' : 'Add New Task'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-stack">
          {error && <div className="alert-error">{error}</div>}

          <div className="form-grid-2">
            <label className="field">
              <span>Task Name *</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Study, Fitness, Personal"
                required
              />
            </label>

            <label className="field">
              <span>Category</span>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g., Education, Health, Personal"
                list="category-suggestions"
              />
              <datalist id="category-suggestions">
                <option value="Education" />
                <option value="Fitness" />
                <option value="Personal" />
                <option value="Work" />
                <option value="Mindfulness" />
              </datalist>
            </label>
          </div>

          <div className="form-grid-2">
            <label className="field">
              <span>Priority</span>
              <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </label>

            <label className="field">
              <span>Frequency</span>
              <select value={frequency} onChange={(e) => setFrequency(e.target.value)}>
                <option value="daily">Daily</option>
                <option value="weekdays">Weekdays (Mon–Fri)</option>
                <option value="weekends">Weekends (Sat–Sun)</option>
                <option value="custom">Flexible / Custom</option>
              </select>
            </label>
          </div>

          <div className="suboptions-builder">
            <div className="suboptions-builder__header">
              <div>
                <h3>Dynamic Sub-options</h3>
                <p className="muted-text small-text">
                  Add unlimited sub-tasks or time slots (e.g., DSA, Python, Morning, Before College).
                </p>
              </div>
            </div>

            <div className="preset-chips">
              <span className="preset-chips__label">Quick add:</span>
              {customSubOptions.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className="chip-btn"
                  onClick={() => handleAddSubOption(preset)}
                >
                  + {preset}
                </button>
              ))}
            </div>

            <div className="suboption-add-row">
              <input
                type="text"
                value={newSubName}
                onChange={(e) => setNewSubName(e.target.value)}
                placeholder="Custom sub-option name (e.g., Revision)"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubOption(null);
                  }
                }}
              />
              <input
                type="time"
                value={newSubStart}
                onChange={(e) => setNewSubStart(e.target.value)}
                title="Start time (optional)"
              />
              <input
                type="time"
                value={newSubEnd}
                onChange={(e) => setNewSubEnd(e.target.value)}
                title="End time (optional)"
              />
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => handleAddSubOption(null)}
              >
                Add
              </button>
            </div>

            {newSubName.trim() && !customSubOptions.includes(newSubName.trim()) && (
              <label className="checkbox-inline">
                <input
                  type="checkbox"
                  checked={saveAsPreset}
                  onChange={(e) => setSaveAsPreset(e.target.checked)}
                />
                <span>Save &ldquo;{newSubName.trim()}&rdquo; to my reusable sub-option presets</span>
              </label>
            )}

            {subOptions.length > 0 && (
              <div className="suboptions-list">
                {subOptions.map((sub) => (
                  <div key={sub.id} className="suboption-item">
                    <input
                      type="text"
                      value={sub.name}
                      onChange={(e) => handleUpdateSub(sub.id, 'name', e.target.value)}
                      placeholder="Sub-option name"
                    />
                    <input
                      type="time"
                      value={sub.startTime || ''}
                      onChange={(e) => handleUpdateSub(sub.id, 'startTime', e.target.value)}
                    />
                    <input
                      type="time"
                      value={sub.endTime || ''}
                      onChange={(e) => handleUpdateSub(sub.id, 'endTime', e.target.value)}
                    />
                    <button
                      type="button"
                      className="icon-btn icon-btn--danger"
                      onClick={() => handleRemoveSub(sub.id)}
                      title="Remove sub-option"
                    >
                      🗑
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Saving...' : initialTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
