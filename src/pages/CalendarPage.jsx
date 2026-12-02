import React, { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useUserData } from '../hooks/useUserData';
import {
  formatReadableDate,
  getMonthMatrix,
  getTaskTrackableItems,
} from '../utils/dateUtils';
import StatusBadge from '../components/StatusBadge';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const STATUS_CYCLE = ['pending', 'completed', 'missed', 'skipped'];

export default function CalendarPage() {
  const { setDailyRecordStatus, showToast } = useAuth();
  const { tasks, getStatus, todayStr, sleepRecords, moodRecords } = useUserData();

  const todayObj = new Date();
  const [viewYear, setViewYear] = useState(todayObj.getFullYear());
  const [viewMonth, setViewMonth] = useState(todayObj.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayStr);

  const cells = useMemo(() => getMonthMatrix(viewYear, viewMonth), [viewYear, viewMonth]);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });

  function prevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  const selectedItems = useMemo(
    () => getTaskTrackableItems(tasks, selectedDate),
    [tasks, selectedDate]
  );

  const selectedSleep = sleepRecords.find((s) => s.date === selectedDate);
  const selectedMood = moodRecords.find((m) => m.date === selectedDate);

  async function handleCycle(item) {
    const cur = getStatus(selectedDate, item.taskId, item.subOptionId);
    const next = STATUS_CYCLE[(STATUS_CYCLE.indexOf(cur) + 1) % STATUS_CYCLE.length];
    try {
      await setDailyRecordStatus({
        date: selectedDate,
        taskId: item.taskId,
        subOptionId: item.subOptionId,
        status: next,
      });
    } catch (err) {
      showToast(err.message || 'Update failed', 'error');
    }
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Calendar</h1>
          <p className="muted-text">Inspect daily completion, sleep, and mood across the month.</p>
        </div>
        <div className="page-header__controls">
          <button type="button" className="btn btn--secondary btn--sm" onClick={prevMonth}>
            ← Prev
          </button>
          <span className="month-title">{monthLabel}</span>
          <button type="button" className="btn btn--secondary btn--sm" onClick={nextMonth}>
            Next →
          </button>
        </div>
      </header>

      <div className="calendar-layout">
        <div className="card calendar-card">
          <div className="calendar-weekdays">
            {WEEKDAYS.map((day) => (
              <div key={day} className="calendar-weekday">
                {day}
              </div>
            ))}
          </div>
          <div className="calendar-grid">
            {cells.map((cell, idx) => {
              if (!cell) {
                return <div key={`empty-${idx}`} className="calendar-cell calendar-cell--empty" />;
              }

              const items = getTaskTrackableItems(tasks, cell.dateStr);
              const doneCount = items.filter(
                (i) => getStatus(cell.dateStr, i.taskId, i.subOptionId) === 'completed'
              ).length;
              const pct = items.length > 0 ? Math.round((doneCount / items.length) * 100) : 0;
              const hasSleep = sleepRecords.some((s) => s.date === cell.dateStr);
              const hasMood = moodRecords.some((m) => m.date === cell.dateStr);

              const isSelected = cell.dateStr === selectedDate;
              const isToday = cell.dateStr === todayStr;

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateStr)}
                  className={`calendar-cell ${isSelected ? 'calendar-cell--selected' : ''} ${
                    isToday ? 'calendar-cell--today' : ''
                  }`}
                >
                  <div className="calendar-cell__top">
                    <span className="calendar-cell__day">{cell.day}</span>
                    {items.length > 0 && <span className="calendar-cell__pct">{pct}%</span>}
                  </div>
                  {items.length > 0 && (
                    <div className="calendar-cell__bar">
                      <div style={{ width: `${pct}%` }} />
                    </div>
                  )}
                  <div className="calendar-cell__dots">
                    {hasSleep && <span title="Sleep logged">🌙</span>}
                    {hasMood && <span title="Mood logged">☺</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="card calendar-detail">
          <h2>{formatReadableDate(selectedDate)}</h2>

          <div className="detail-wellness">
            <div className="detail-chip">
              <span>Sleep</span>
              <strong>{selectedSleep ? `${selectedSleep.durationHours}h (${selectedSleep.quality}/5)` : '—'}</strong>
            </div>
            <div className="detail-chip">
              <span>Mood</span>
              <strong style={{ textTransform: 'capitalize' }}>
                {selectedMood ? selectedMood.mood : '—'}
              </strong>
            </div>
          </div>

          <h3>Tasks & Sub-options</h3>
          {selectedItems.length === 0 ? (
            <p className="muted-text">No tasks scheduled on this day.</p>
          ) : (
            <div className="detail-list">
              {selectedItems.map((item) => {
                const st = getStatus(selectedDate, item.taskId, item.subOptionId);
                return (
                  <div key={item.key} className="detail-item">
                    <div>
                      <div className="detail-item__title">{item.taskName}</div>
                      {item.subName && <div className="muted-text small-text">{item.subName}</div>}
                    </div>
                    <StatusBadge status={st} interactive onClick={() => handleCycle(item)} />
                  </div>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
