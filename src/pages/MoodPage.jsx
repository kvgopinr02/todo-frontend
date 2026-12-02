import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useUserData } from '../hooks/useUserData';
import { formatReadableDate } from '../utils/dateUtils';

const MOODS = [
  { key: 'great', label: 'Great', emoji: '😄' },
  { key: 'good', label: 'Good', emoji: '🙂' },
  { key: 'neutral', label: 'Neutral', emoji: '😐' },
  { key: 'bad', label: 'Low', emoji: '😔' },
  { key: 'awful', label: 'Rough', emoji: '😫' },
];

const SUGGESTED_TAGS = ['Focused', 'Productive', 'Calm', 'Tired', 'Stressed', 'Motivated', 'Grateful'];

export default function MoodPage() {
  const { saveMood, showToast } = useAuth();
  const { moodRecords, todayStr } = useUserData();

  const [date, setDate] = useState(todayStr);
  const [mood, setMood] = useState('good');
  const [energy, setEnergy] = useState(4);
  const [tags, setTags] = useState([]);
  const [customTag, setCustomTag] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const existing = moodRecords.find((r) => r.date === date);
    if (existing) {
      setMood(existing.mood || 'good');
      setEnergy(existing.energy ?? 4);
      setTags(Array.isArray(existing.tags) ? existing.tags : []);
      setNote(existing.note || '');
    }
  }, [date, moodRecords]);

  function toggleTag(tag) {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  }

  function handleAddCustomTag() {
    const t = customTag.trim();
    if (!t) return;
    if (!tags.includes(t)) {
      setTags((prev) => [...prev, t]);
    }
    setCustomTag('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await saveMood({
        date,
        mood,
        energy: Number(energy),
        tags,
        note,
      });
    } catch (err) {
      showToast(err.message || 'Could not save mood record', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Mood Tracker</h1>
          <p className="muted-text">Reflect on how you feel, your energy, and daily mindset.</p>
        </div>
      </header>

      <div className="two-col-grid">
        <form className="card form-stack" onSubmit={handleSubmit}>
          <h2>Log Mood</h2>

          <label className="field">
            <span>Date</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>

          <div className="field">
            <span>How are you feeling?</span>
            <div className="mood-picker">
              {MOODS.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  className={`mood-option ${mood === m.key ? 'mood-option--active' : ''}`}
                  onClick={() => setMood(m.key)}
                >
                  <span className="mood-option__emoji">{m.emoji}</span>
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          <label className="field">
            <span>Energy Level: {energy} / 5</span>
            <input
              type="range"
              min="1"
              max="5"
              value={energy}
              onChange={(e) => setEnergy(Number(e.target.value))}
            />
          </label>

          <div className="field">
            <span>Tags</span>
            <div className="preset-chips">
              {SUGGESTED_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`chip-btn ${tags.includes(tag) ? 'chip-btn--active' : ''}`}
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
            <div className="inline-add">
              <input
                type="text"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                placeholder="Add custom tag"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomTag();
                  }
                }}
              />
              <button type="button" className="btn btn--secondary btn--sm" onClick={handleAddCustomTag}>
                Add
              </button>
            </div>
          </div>

          <label className="field">
            <span>Reflection Note</span>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What went well today? What drained your energy?"
            />
          </label>

          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Mood Record'}
          </button>
        </form>

        <section className="card">
          <h2>Mood History</h2>
          {moodRecords.length === 0 ? (
            <p className="muted-text">No mood logs recorded yet.</p>
          ) : (
            <div className="history-list">
              {moodRecords.slice(0, 14).map((item) => {
                const meta = MOODS.find((m) => m.key === item.mood) || MOODS[2];
                return (
                  <div key={item.date} className="history-item">
                    <div>
                      <strong>
                        {meta.emoji} {formatReadableDate(item.date)}
                      </strong>
                      {item.note && <div className="muted-text small-text">{item.note}</div>}
                      {Array.isArray(item.tags) && item.tags.length > 0 && (
                        <div className="task-tags" style={{ marginTop: '6px' }}>
                          {item.tags.map((t) => (
                            <span key={t} className="tag">
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="history-item__right">
                      <span className="pill pill--pending" style={{ textTransform: 'capitalize' }}>
                        {meta.label}
                      </span>
                      <span className="muted-text small-text">Energy {item.energy}/5</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
