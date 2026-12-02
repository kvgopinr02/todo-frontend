import React, { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useUserData } from '../hooks/useUserData';
import {
  formatReadableDate,
  getTaskTrackableItems,
  isTaskScheduledForDate,
} from '../utils/dateUtils';
import StatusBadge from '../components/StatusBadge';

const STATUS_CYCLE = ['pending', 'completed', 'missed', 'skipped'];

export default function TodayTasksPage({ onOpenAddTask, onOpenEditTask }) {
  const { setDailyRecordStatus, deleteTask, showToast } = useAuth();
  const { tasks, getStatus, todayStr, sleepRecords, moodRecords } = useUserData();

  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const categories = useMemo(() => {
    const set = new Set(tasks.map((t) => t.category || 'General'));
    return ['All', ...Array.from(set)];
  }, [tasks]);

  const scheduledTasks = useMemo(
    () =>
      tasks.filter((task) => {
        if (!isTaskScheduledForDate(task, selectedDate)) return false;
        if (categoryFilter !== 'All' && (task.category || 'General') !== categoryFilter) return false;
        if (priorityFilter !== 'All' && task.priority !== priorityFilter) return false;
        return true;
      }),
    [tasks, selectedDate, categoryFilter, priorityFilter]
  );

  const trackableToday = useMemo(
    () => getTaskTrackableItems(tasks, selectedDate),
    [tasks, selectedDate]
  );

  const summary = useMemo(() => {
    let completed = 0;
    let missed = 0;
    let skipped = 0;
    let pending = 0;

    trackableToday.forEach((item) => {
      const st = getStatus(selectedDate, item.taskId, item.subOptionId);
      if (st === 'completed') completed += 1;
      else if (st === 'missed') missed += 1;
      else if (st === 'skipped') skipped += 1;
      else pending += 1;
    });

    const total = trackableToday.length;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, missed, skipped, pending, rate };
  }, [trackableToday, getStatus, selectedDate]);

  const daySleep = sleepRecords.find((s) => s.date === selectedDate);
  const dayMood = moodRecords.find((m) => m.date === selectedDate);

  async function handleStatusChange(taskId, subOptionId, nextStatus) {
    try {
      await setDailyRecordStatus({
        date: selectedDate,
        taskId,
        subOptionId,
        status: nextStatus,
      });
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
    }
  }

  function handleCycleStatus(taskId, subOptionId) {
    const current = getStatus(selectedDate, taskId, subOptionId);
    const idx = STATUS_CYCLE.indexOf(current);
    const next = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
    handleStatusChange(taskId, subOptionId, next);
  }

  async function handleDeleteTask(task) {
    if (!window.confirm(`Delete task "${task.name}"?`)) return;
    try {
      await deleteTask(task.id);
    } catch (err) {
      showToast(err.message || 'Failed to delete task', 'error');
    }
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Today&apos;s Tasks</h1>
          <p className="muted-text">{formatReadableDate(selectedDate)}</p>
        </div>

        <div className="page-header__controls">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value || todayStr)}
            className="date-picker"
          />
          {selectedDate !== todayStr && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => setSelectedDate(todayStr)}
            >
              Jump to Today
            </button>
          )}
          <button type="button" className="btn btn--primary" onClick={onOpenAddTask}>
            + Add Task
          </button>
        </div>
      </header>

      <section className="stats-row">
        <div className="stat-card">
          <span className="stat-card__label">Daily Completion</span>
          <strong className="stat-card__value">{summary.rate}%</strong>
          <div className="progress-bar">
            <div className="progress-bar__fill" style={{ width: `${summary.rate}%` }} />
          </div>
          <span className="muted-text small-text">
            {summary.completed} of {summary.total} items completed
          </span>
        </div>

        <div className="stat-card">
          <span className="stat-card__label">Breakdown</span>
          <div className="breakdown-pills">
            <span className="pill pill--completed">✓ {summary.completed} Done</span>
            <span className="pill pill--pending">○ {summary.pending} Pending</span>
            <span className="pill pill--missed">✕ {summary.missed} Missed</span>
            <span className="pill pill--skipped">↷ {summary.skipped} Skipped</span>
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-card__label">Wellness Snapshot</span>
          <div className="wellness-mini">
            <div>
              <span className="muted-text">Sleep: </span>
              <strong>{daySleep ? `${daySleep.durationHours} hrs` : 'Not logged'}</strong>
            </div>
            <div>
              <span className="muted-text">Mood: </span>
              <strong style={{ textTransform: 'capitalize' }}>
                {dayMood ? `${dayMood.mood} (${dayMood.energy}/5 energy)` : 'Not logged'}
              </strong>
            </div>
          </div>
        </div>
      </section>

      <section className="filter-bar">
        <div className="filter-group">
          <label>
            Category:
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>

          <label>
            Priority:
            <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
              <option value="All">All</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </label>
        </div>
      </section>

      {scheduledTasks.length === 0 ? (
        <div className="empty-state">
          <h3>No tasks scheduled for this view</h3>
          <p className="muted-text">
            Create your first task with dynamic sub-options (like Study → DSA, Python, SQL).
          </p>
          <button type="button" className="btn btn--primary" onClick={onOpenAddTask}>
            + Create First Task
          </button>
        </div>
      ) : (
        <div className="task-list">
          {scheduledTasks.map((task) => {
            const subs = Array.isArray(task.subOptions) ? task.subOptions : [];
            const taskOnlyStatus = getStatus(selectedDate, task.id, null);

            return (
              <article key={task.id} className="task-card">
                <div className="task-card__header">
                  <div className="task-card__title-group">
                    <h3>{task.name}</h3>
                    <div className="task-tags">
                      <span className="tag">{task.category || 'General'}</span>
                      <span className={`tag tag--priority-${task.priority || 'medium'}`}>
                        {task.priority || 'medium'}
                      </span>
                      <span className="tag">{task.frequency || 'daily'}</span>
                    </div>
                  </div>

                  <div className="task-card__actions">
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => onOpenEditTask(task)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm btn--danger-text"
                      onClick={() => handleDeleteTask(task)}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {subs.length > 0 ? (
                  <div className="subtask-rows">
                    {subs.map((sub) => {
                      const status = getStatus(selectedDate, task.id, sub.id);
                      const hasTime = sub.startTime || sub.endTime;

                      return (
                        <div key={sub.id} className={`subtask-row subtask-row--${status}`}>
                          <div className="subtask-row__info">
                            <button
                              type="button"
                              className={`check-circle check-circle--${status}`}
                              onClick={() =>
                                handleStatusChange(
                                  task.id,
                                  sub.id,
                                  status === 'completed' ? 'pending' : 'completed'
                                )
                              }
                              aria-label={`Toggle ${sub.name}`}
                            >
                              {status === 'completed' ? '✓' : ''}
                            </button>
                            <div>
                              <span className="subtask-row__name">{sub.name}</span>
                              {hasTime && (
                                <span className="subtask-row__time">
                                  {sub.startTime || '--:--'} – {sub.endTime || '--:--'}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="subtask-row__controls">
                            <StatusBadge
                              status={status}
                              interactive
                              onClick={() => handleCycleStatus(task.id, sub.id)}
                            />
                            <select
                              aria-label={`Set status for ${sub.name}`}
                              value={status}
                              onChange={(e) => handleStatusChange(task.id, sub.id, e.target.value)}
                              className="status-select"
                            >
                              <option value="pending">Pending</option>
                              <option value="completed">Completed</option>
                              <option value="missed">Missed</option>
                              <option value="skipped">Skipped</option>
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="subtask-rows">
                    <div className={`subtask-row subtask-row--${taskOnlyStatus}`}>
                      <div className="subtask-row__info">
                        <button
                          type="button"
                          className={`check-circle check-circle--${taskOnlyStatus}`}
                          onClick={() =>
                            handleStatusChange(
                              task.id,
                              null,
                              taskOnlyStatus === 'completed' ? 'pending' : 'completed'
                            )
                          }
                          aria-label={`Toggle ${task.name}`}
                        >
                          {taskOnlyStatus === 'completed' ? '✓' : ''}
                        </button>
                        <span className="subtask-row__name">Mark task for {selectedDate}</span>
                      </div>

                      <div className="subtask-row__controls">
                        <StatusBadge
                          status={taskOnlyStatus}
                          interactive
                          onClick={() => handleCycleStatus(task.id, null)}
                        />
                        <select
                          aria-label={`Set status for ${task.name}`}
                          value={taskOnlyStatus}
                          onChange={(e) => handleStatusChange(task.id, null, e.target.value)}
                          className="status-select"
                        >
                          <option value="pending">Pending</option>
                          <option value="completed">Completed</option>
                          <option value="missed">Missed</option>
                          <option value="skipped">Skipped</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
