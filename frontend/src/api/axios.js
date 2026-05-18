import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('trackify_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle errors globally
api.interceptors.response.use(
  res => res,
  err => {
    const status  = err.response?.status;
    const message = err.response?.data?.message || err.message || 'Something went wrong';

    if (status === 401) {
      localStorage.removeItem('trackify_token');
      localStorage.removeItem('trackify_user');
      window.location.href = '/login';
    } else if (status !== 422 && status !== 400) {
      toast.error(message);
    }

    return Promise.reject(err);
  }
);

export default api;
