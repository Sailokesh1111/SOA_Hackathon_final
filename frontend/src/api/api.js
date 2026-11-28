import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('bistro_token') || sessionStorage.getItem('bistro_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle errors (401, 403, network errors)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response ? error.response.status : null;

    if (status === 401) {
      // Clear token and fire session expired event
      localStorage.removeItem('bistro_token');
      localStorage.removeItem('bistro_user');
      sessionStorage.removeItem('bistro_token');
      sessionStorage.removeItem('bistro_user');

      window.dispatchEvent(
        new CustomEvent('auth:session_expired', {
          detail: { message: 'Your session has expired. Please log in again.' },
        })
      );
    } else if (status === 403) {
      window.dispatchEvent(
        new CustomEvent('auth:forbidden', {
          detail: { message: 'You do not have permission to perform this action.' },
        })
      );
    }

    return Promise.reject(error);
  }
);

export default api;
