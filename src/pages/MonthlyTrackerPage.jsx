import React, { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useUserData } from '../hooks/useUserData';
import {
  getCurrentMonthStr,
  getDaysInMonth,
  getTaskTrackableItems,
} from '../utils/dateUtils';

const CYCLE = ['pending', 'completed', 'missed', 'skipped'];
const SYMBOL = {
  pending: '·',
  completed: '✓',
  missed: '✕',
  skipped: '–',
};

export default function MonthlyTrackerPage() {
  const { setDailyRecordStatus, showToast } = useAuth();
  const { tasks, getStatus, todayStr } = useUserData();

  const [month, setMonth] = useState(getCurrentMonthStr());

  const [yearNum, monthNum] = month.split('-').map(Number);
  const daysCount = getDaysInMonth(yearNum, monthNum - 1);
  const days = useMemo(() => Array.from({ length: daysCount }, (_, i) => i + 1), [daysCount]);

  const items = useMemo(() => getTaskTrackableItems(tasks), [tasks]);

  async function handleCellClick(item, day) {
    const dateStr = `${month}-${String(day).padStart(2, '0')}`;
    const current = getStatus(dateStr, item.taskId, item.subOptionId);
    const next = CYCLE[(CYCLE.indexOf(current) + 1) % CYCLE.length];
    try {
      await setDailyRecordStatus({
        date: dateStr,
        taskId: item.taskId,
        subOptionId: item.subOptionId,
        status: next,
      });
    } catch (err) {
      showToast(err.message || 'Could not update cell', 'error');
    }
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Monthly Tracker</h1>
          <p className="muted-text">
            Click any cell to cycle status: Pending → Completed → Missed → Skipped.
          </p>
        </div>

        <div className="page-header__controls">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value || getCurrentMonthStr())}
            className="date-picker"
          />
        </div>
      </header>

      <div className="legend-row">
        <span className="legend-item"><i className="dot dot--completed" /> Completed (✓)</span>
        <span className="legend-item"><i className="dot dot--missed" /> Missed (✕)</span>
        <span className="legend-item"><i className="dot dot--skipped" /> Skipped (–)</span>
        <span className="legend-item"><i className="dot dot--pending" /> Pending (·)</span>
      </div>

      {items.length === 0 ? (
        <div className="empty-state">
          <h3>No tasks yet</h3>
          <p className="muted-text">Add tasks with dynamic sub-options to populate your monthly grid.</p>
        </div>
      ) : (
        <div className="card matrix-wrapper">
          <table className="matrix-table">
            <thead>
              <tr>
                <th className="matrix-sticky-col">Task / Sub-option</th>
                {days.map((d) => {
                  const dateStr = `${month}-${String(d).padStart(2, '0')}`;
                  const isToday = dateStr === todayStr;
                  return (
                    <th key={d} className={isToday ? 'matrix-today-col' : ''}>
                      {d}
                    </th>
                  );
                })}
                <th>Rate</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                let completed = 0;
                days.forEach((d) => {
                  const dateStr = `${month}-${String(d).padStart(2, '0')}`;
                  if (getStatus(dateStr, item.taskId, item.subOptionId) === 'completed') {
                    completed += 1;
                  }
                });
                const rate = Math.round((completed / days.length) * 100);

                return (
                  <tr key={item.key}>
                    <td className="matrix-sticky-col">
                      <div className="matrix-label">
                        <strong>{item.taskName}</strong>
                        {item.subName && <span>{item.subName}</span>}
                      </div>
                    </td>
                    {days.map((d) => {
                      const dateStr = `${month}-${String(d).padStart(2, '0')}`;
                      const st = getStatus(dateStr, item.taskId, item.subOptionId);
                      return (
                        <td key={d}>
                          <button
                            type="button"
                            className={`matrix-cell matrix-cell--${st}`}
                            onClick={() => handleCellClick(item, d)}
                            title={`${item.taskName}${item.subName ? ` (${item.subName})` : ''} • ${dateStr}: ${st}`}
                          >
                            {SYMBOL[st]}
                          </button>
                        </td>
                      );
                    })}
                    <td className="matrix-rate">{rate}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
