import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useUserData } from '../hooks/useUserData';
import { calculateSleepHours, formatReadableDate } from '../utils/dateUtils';

export default function SleepPage() {
  const { saveSleep, showToast } = useAuth();
  const { sleepRecords, todayStr } = useUserData();

  const [date, setDate] = useState(todayStr);
  const [bedTime, setBedTime] = useState('23:00');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [durationHours, setDurationHours] = useState(8);
  const [quality, setQuality] = useState(4);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const existing = sleepRecords.find((r) => r.date === date);
    if (existing) {
      setBedTime(existing.bedTime || '23:00');
      setWakeTime(existing.wakeTime || '07:00');
      setDurationHours(existing.durationHours ?? 8);
      setQuality(existing.quality ?? 4);
      setNotes(existing.notes || '');
    }
  }, [date, sleepRecords]);

  function handleTimeChange(nextBed, nextWake) {
    setBedTime(nextBed);
    setWakeTime(nextWake);
    const computed = calculateSleepHours(nextBed, nextWake);
    if (computed > 0) {
      setDurationHours(computed);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSleep({
        date,
        bedTime,
        wakeTime,
        durationHours: Number(durationHours),
        quality: Number(quality),
        notes,
      });
    } catch (err) {
      showToast(err.message || 'Could not save sleep record', 'error');
    } finally {
      setSaving(false);
    }
  }

  const recent = sleepRecords.slice(0, 14);

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Sleep Tracker</h1>
          <p className="muted-text">Log bedtime, wake time, duration, and sleep quality.</p>
        </div>
      </header>

      <div className="two-col-grid">
        <form className="card form-stack" onSubmit={handleSubmit}>
          <h2>Log Sleep</h2>

          <label className="field">
            <span>Date</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>

          <div className="form-grid-2">
            <label className="field">
              <span>Bedtime</span>
              <input
                type="time"
                value={bedTime}
                onChange={(e) => handleTimeChange(e.target.value, wakeTime)}
              />
            </label>

            <label className="field">
              <span>Wake Time</span>
              <input
                type="time"
                value={wakeTime}
                onChange={(e) => handleTimeChange(bedTime, e.target.value)}
              />
            </label>
          </div>

          <div className="form-grid-2">
            <label className="field">
              <span>Duration (Hours)</span>
              <input
                type="number"
                step="0.25"
                min="0"
                max="24"
                value={durationHours}
                onChange={(e) => setDurationHours(e.target.value)}
                required
              />
            </label>

            <label className="field">
              <span>Quality (1 – 5)</span>
              <select value={quality} onChange={(e) => setQuality(Number(e.target.value))}>
                <option value={5}>5 — Deep & Restful</option>
                <option value={4}>4 — Good</option>
                <option value={3}>3 — Average</option>
                <option value={2}>2 — Restless</option>
                <option value={1}>1 — Poor</option>
              </select>
            </label>
          </div>

          <label className="field">
            <span>Notes</span>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Caffeine late, woke up refreshed, etc."
            />
          </label>

          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Sleep Record'}
          </button>
        </form>

        <section className="card">
          <h2>Recent Sleep History</h2>
          {recent.length === 0 ? (
            <p className="muted-text">No sleep entries recorded yet.</p>
          ) : (
            <div className="history-list">
              {recent.map((item) => (
                <div key={item.date} className="history-item">
                  <div>
                    <strong>{formatReadableDate(item.date)}</strong>
                    <div className="muted-text small-text">
                      {item.bedTime || '--:--'} → {item.wakeTime || '--:--'}
                      {item.notes ? ` • ${item.notes}` : ''}
                    </div>
                  </div>
                  <div className="history-item__right">
                    <span className="pill pill--completed">{item.durationHours} hrs</span>
                    <span className="muted-text small-text">Quality {item.quality}/5</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
