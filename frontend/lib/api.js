import axios from 'axios';
import { clearSession } from './auth';

const api = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api' });
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      config.sessionToken = token;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestToken = error.config?.sessionToken;
    const currentToken = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (
      typeof window !== 'undefined' &&
      error.response?.status === 401 &&
      requestToken &&
      (!currentToken || requestToken === currentToken)
    ) {
      clearSession();
      if (window.location.pathname !== '/login') window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

export default api;
