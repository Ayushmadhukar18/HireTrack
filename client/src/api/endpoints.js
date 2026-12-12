import { api } from './client';

/** Drops empty values and joins arrays so query strings stay tidy. */
const toParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && v.length === 0))
      .map(([k, v]) => [k, Array.isArray(v) ? v.join(',') : v]),
  );

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials).then((r) => r.data),
  register: (data) => api.post('/auth/register', data).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data.user),
  updateMe: (data) => api.patch('/auth/me', data).then((r) => r.data.user),
};

export const applicationsApi = {
  list: (params) => api.get('/applications', { params: toParams(params) }).then((r) => r.data),
  board: (params) => api.get('/applications/board', { params: toParams(params) }).then((r) => r.data.columns),
  get: (id) => api.get(`/applications/${id}`).then((r) => r.data.data),
  create: (data) => api.post('/applications', data).then((r) => r.data.data),
  update: (id, data) => api.patch(`/applications/${id}`, data).then((r) => r.data.data),
  move: (id, data) => api.patch(`/applications/${id}/move`, data).then((r) => r.data.data),
  remove: (id) => api.delete(`/applications/${id}`),
  reminders: (days = 14) => api.get('/applications/reminders', { params: { days } }).then((r) => r.data),
  exportCsv: () => api.get('/applications/export', { responseType: 'blob' }).then((r) => r.data),
};

export const statsApi = {
  get: () => api.get('/stats').then((r) => r.data.data),
};
