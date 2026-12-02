export function getTodayStr() {
  const now = new Date();
  return formatDateLocal(now);
}

export function formatDateLocal(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentMonthStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function formatReadableDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getDaysInMonth(year, monthIndexZeroBased) {
  return new Date(year, monthIndexZeroBased + 1, 0).getDate();
}

export function getMonthMatrix(year, monthIndexZeroBased) {
  const firstDay = new Date(year, monthIndexZeroBased, 1);
  const startWeekday = firstDay.getDay(); // 0 = Sun
  const totalDays = getDaysInMonth(year, monthIndexZeroBased);

  const cells = [];
  for (let i = 0; i < startWeekday; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= totalDays; day += 1) {
    const dateStr = `${year}-${String(monthIndexZeroBased + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    cells.push({ day, dateStr });
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}

export function isTaskScheduledForDate(task, dateStr) {
  if (!task) return false;
  const freq = task.frequency || 'daily';
  if (freq === 'daily' || freq === 'custom') return true;
  if (freq === 'once') {
    return !task.targetDate || task.targetDate === dateStr;
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const dayOfWeek = new Date(y, m - 1, d).getDay(); // 0 Sun .. 6 Sat
  if (freq === 'weekdays') return dayOfWeek >= 1 && dayOfWeek <= 5;
  if (freq === 'weekends') return dayOfWeek === 0 || dayOfWeek === 6;
  return true;
}

export function getTaskTrackableItems(tasks, dateStr = null) {
  const items = [];
  (tasks || []).forEach((task) => {
    if (dateStr && !isTaskScheduledForDate(task, dateStr)) {
      return;
    }
    const subs = Array.isArray(task.subOptions) ? task.subOptions : [];
    if (subs.length > 0) {
      subs.forEach((sub) => {
        items.push({
          key: `${task.id}::${sub.id}`,
          taskId: task.id,
          subOptionId: sub.id,
          taskName: task.name,
          subName: sub.name,
          category: task.category,
          priority: task.priority,
          startTime: sub.startTime || '',
          endTime: sub.endTime || '',
        });
      });
    } else {
      items.push({
        key: `${task.id}::null`,
        taskId: task.id,
        subOptionId: null,
        taskName: task.name,
        subName: null,
        category: task.category,
        priority: task.priority,
        startTime: '',
        endTime: '',
      });
    }
  });
  return items;
}

export function calculateSleepHours(bedTime, wakeTime) {
  if (!bedTime || !wakeTime) return 0;
  const [bh, bm] = bedTime.split(':').map(Number);
  const [wh, wm] = wakeTime.split(':').map(Number);
  if ([bh, bm, wh, wm].some((n) => Number.isNaN(n))) return 0;
  let startMin = bh * 60 + bm;
  let endMin = wh * 60 + wm;
  if (endMin <= startMin) {
    endMin += 24 * 60;
  }
  return Math.round(((endMin - startMin) / 60) * 100) / 100;
}
