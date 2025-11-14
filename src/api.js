const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

async function request(path, opts = {}) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json', ...(opts.headers||{}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...opts, headers });
  const text = await res.text();
  try {
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) throw data || { error: 'Request failed' };
    return data;
  } catch (err) {
    throw err;
  }
}

export const auth = {
  signup: (username, password) => request('/api/auth/signup', { method: 'POST', body: JSON.stringify({ username, password }) }),
  login: (username, password) => request('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
};

export const tasks = {
  list: () => request('/api/tasks'),
  create: (payload) => request('/api/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) => request(`/api/tasks/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) => request(`/api/tasks/${id}`, { method: 'DELETE' }),
};
