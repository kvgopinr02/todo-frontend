import React, { useMemo } from 'react';
import { useUserData } from '../hooks/useUserData';
import { formatDateLocal, getTaskTrackableItems } from '../utils/dateUtils';

export default function StatisticsPage() {
  const { tasks, dailyRecords, sleepRecords, moodRecords, getStatus } = useUserData();

  const last14Days = useMemo(() => {
    const arr = [];
    const now = new Date();
    for (let i = 13; i >= 0; i -= 1) {
      const dt = new Date(now);
      dt.setDate(now.getDate() - i);
      const dateStr = formatDateLocal(dt);
      const scheduled = getTaskTrackableItems(tasks, dateStr);
      const completed = scheduled.filter(
        (item) => getStatus(dateStr, item.taskId, item.subOptionId) === 'completed'
      ).length;
      const pct = scheduled.length > 0 ? Math.round((completed / scheduled.length) * 100) : 0;
      arr.push({
        dateStr,
        label: dt.toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' }),
        pct,
        completed,
        total: scheduled.length,
      });
    }
    return arr;
  }, [tasks, getStatus]);

  const statusTotals = useMemo(() => {
    const counts = { completed: 0, missed: 0, skipped: 0, pending: 0 };
    dailyRecords.forEach((r) => {
      if (counts[r.status] !== undefined) counts[r.status] += 1;
    });
    return counts;
  }, [dailyRecords]);

  const streaks = useMemo(() => {
    const now = new Date();
    let currentStreak = 0;
    let bestStreak = 0;
    let running = 0;

    for (let i = 0; i < 60; i += 1) {
      const dt = new Date(now);
      dt.setDate(now.getDate() - i);
      const dateStr = formatDateLocal(dt);
      const scheduled = getTaskTrackableItems(tasks, dateStr);
      const completed = scheduled.filter(
        (item) => getStatus(dateStr, item.taskId, item.subOptionId) === 'completed'
      ).length;

      if (scheduled.length > 0 && completed > 0) {
        running += 1;
        if (i === currentStreak) {
          currentStreak += 1;
        }
        if (running > bestStreak) {
          bestStreak = running;
        }
      } else {
        running = 0;
      }
    }
    return { currentStreak, bestStreak };
  }, [tasks, getStatus]);

  const avgSleep = useMemo(() => {
    if (sleepRecords.length === 0) return '—';
    const sum = sleepRecords.reduce((acc, r) => acc + (Number(r.durationHours) || 0), 0);
    return `${(sum / sleepRecords.length).toFixed(1)} hrs`;
  }, [sleepRecords]);

  const topMood = useMemo(() => {
    if (moodRecords.length === 0) return '—';
    const freq = {};
    moodRecords.forEach((m) => {
      freq[m.mood] = (freq[m.mood] || 0) + 1;
    });
    return Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0];
  }, [moodRecords]);

  const categoryBreakdown = useMemo(() => {
    const map = {};
    tasks.forEach((t) => {
      const cat = t.category || 'General';
      if (!map[cat]) map[cat] = { tasks: 0, subOptions: 0 };
      map[cat].tasks += 1;
      map[cat].subOptions += Array.isArray(t.subOptions) && t.subOptions.length > 0 ? t.subOptions.length : 1;
    });
    return Object.entries(map);
  }, [tasks]);

  const avg14Rate = useMemo(() => {
    const active = last14Days.filter((d) => d.total > 0);
    if (active.length === 0) return 0;
    return Math.round(active.reduce((sum, d) => sum + d.pct, 0) / active.length);
  }, [last14Days]);

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Statistics</h1>
          <p className="muted-text">Track consistency, streaks, and wellness trends over time.</p>
        </div>
      </header>

      <section className="stats-grid-4">
        <div className="stat-card">
          <span className="stat-card__label">14-Day Avg Completion</span>
          <strong className="stat-card__value">{avg14Rate}%</strong>
          <span className="muted-text small-text">Across active scheduled days</span>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">Current Streak</span>
          <strong className="stat-card__value">{streaks.currentStreak}d</strong>
          <span className="muted-text small-text">Best: {streaks.bestStreak} days</span>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">Average Sleep</span>
          <strong className="stat-card__value">{avgSleep}</strong>
          <span className="muted-text small-text">{sleepRecords.length} logged nights</span>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">Most Common Mood</span>
          <strong className="stat-card__value" style={{ textTransform: 'capitalize' }}>
            {topMood}
          </strong>
          <span className="muted-text small-text">{moodRecords.length} logged days</span>
        </div>
      </section>

      <section className="card chart-card">
        <h2>Last 14 Days Completion (%)</h2>
        <div className="bar-chart">
          {last14Days.map((day) => (
            <div key={day.dateStr} className="bar-chart__col" title={`${day.dateStr}: ${day.completed}/${day.total} (${day.pct}%)`}>
              <span className="bar-chart__pct">{day.pct}%</span>
              <div className="bar-chart__track">
                <div className="bar-chart__fill" style={{ height: `${day.pct}%` }} />
              </div>
              <span className="bar-chart__label">{day.label}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="two-col-grid">
        <section className="card">
          <h2>Recorded Status Totals</h2>
          <div className="status-summary-list">
            <div className="status-summary-row">
              <span>Completed</span>
              <strong>{statusTotals.completed}</strong>
            </div>
            <div className="status-summary-row">
              <span>Missed</span>
              <strong>{statusTotals.missed}</strong>
            </div>
            <div className="status-summary-row">
              <span>Skipped</span>
              <strong>{statusTotals.skipped}</strong>
            </div>
            <div className="status-summary-row">
              <span>Pending</span>
              <strong>{statusTotals.pending}</strong>
            </div>
          </div>
        </section>

        <section className="card">
          <h2>Tasks by Category</h2>
          {categoryBreakdown.length === 0 ? (
            <p className="muted-text">Add tasks to see category distribution.</p>
          ) : (
            <div className="status-summary-list">
              {categoryBreakdown.map(([cat, info]) => (
                <div key={cat} className="status-summary-row">
                  <span>{cat}</span>
                  <strong>
                    {info.tasks} task{info.tasks === 1 ? '' : 's'} ({info.subOptions} trackable)
                  </strong>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
