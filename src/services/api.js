const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:10000').replace(/\/+$/, '');

async function request(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch {
    throw new Error('Unable to reach the backend server. Please check your connection or API URL.');
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok || (data && data.success === false)) {
    const message = (data && (data.error || data.message)) || `Request failed (${response.status})`;
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return data;
}

export const api = {
  health: () => request('/api/health'),

  // Auth
  register: () =>
    request('/api/auth/register', {
      method: 'POST',
    }),

  login: (code) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),

  // User
  getUser: (code) => request(`/api/users/${encodeURIComponent(code)}`),

  updateUser: (code, payload) =>
    request(`/api/users/${encodeURIComponent(code)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  // Tasks
  getTasks: (code) => request(`/api/users/${encodeURIComponent(code)}/tasks`),

  addTask: (code, task) =>
    request(`/api/users/${encodeURIComponent(code)}/tasks`, {
      method: 'POST',
      body: JSON.stringify(task),
    }),

  updateTask: (code, taskId, task) =>
    request(`/api/users/${encodeURIComponent(code)}/tasks/${encodeURIComponent(taskId)}`, {
      method: 'PUT',
      body: JSON.stringify(task),
    }),

  deleteTask: (code, taskId) =>
    request(`/api/users/${encodeURIComponent(code)}/tasks/${encodeURIComponent(taskId)}`, {
      method: 'DELETE',
    }),

  // Daily Records
  getDailyRecords: (code, params = {}) => {
    const query = new URLSearchParams();
    if (params.date) query.set('date', params.date);
    if (params.month) query.set('month', params.month);
    const qs = query.toString();
    return request(`/api/users/${encodeURIComponent(code)}/daily-records${qs ? `?${qs}` : ''}`);
  },

  saveDailyRecord: (code, record) =>
    request(`/api/users/${encodeURIComponent(code)}/daily-records`, {
      method: 'PUT',
      body: JSON.stringify(record),
    }),

  // Sleep
  getSleepRecords: (code) => request(`/api/users/${encodeURIComponent(code)}/sleep`),

  saveSleepRecord: (code, record) =>
    request(`/api/users/${encodeURIComponent(code)}/sleep`, {
      method: 'POST',
      body: JSON.stringify(record),
    }),

  // Mood
  getMoodRecords: (code) => request(`/api/users/${encodeURIComponent(code)}/mood`),

  saveMoodRecord: (code, record) =>
    request(`/api/users/${encodeURIComponent(code)}/mood`, {
      method: 'POST',
      body: JSON.stringify(record),
    }),
};

export { API_URL };
