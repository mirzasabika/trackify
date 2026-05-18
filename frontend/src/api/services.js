import api from './axios';

// ─── Auth ───────────────────────────────────────────────────
export const authAPI = {
  register:       (data) => api.post('/auth/register', data),
  login:          (data) => api.post('/auth/login', data),
  me:             ()     => api.get('/auth/me'),
  updateProfile:  (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/password', data),
};

// ─── Transactions ───────────────────────────────────────────
export const transactionAPI = {
  getAll:     (params) => api.get('/transactions', { params }),
  getOne:     (id)     => api.get(`/transactions/${id}`),
  create:     (data)   => api.post('/transactions', data),
  update:     (id, data) => api.put(`/transactions/${id}`, data),
  remove:     (id)     => api.delete(`/transactions/${id}`),
  bulkDelete: (ids)    => api.delete('/transactions', { data: { ids } }),
};

// ─── Budget ─────────────────────────────────────────────────
export const budgetAPI = {
  get:    ()     => api.get('/budget'),
  set:    (data) => api.post('/budget', data),
  remove: ()     => api.delete('/budget'),
};

// ─── Analytics ──────────────────────────────────────────────
export const analyticsAPI = {
  summary:    ()       => api.get('/analytics/summary'),
  monthly:    (months) => api.get('/analytics/monthly', { params: { months } }),
  categories: (params) => api.get('/analytics/categories', { params }),
  trends:     (months) => api.get('/analytics/trends', { params: { months } }),
};
