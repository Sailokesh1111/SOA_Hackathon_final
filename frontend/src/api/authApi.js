import api from './api';

export const authApi = {
  login: async (credentials) => {
    const response = await api.post('/api/auth/login', credentials);
    return response.data;
  },

  register: async (userData) => {
    const response = await api.post('/api/auth/register', userData);
    return response.data;
  },

  changePassword: async (data) => {
    const response = await api.post('/api/auth/change-password', data);
    return response.data;
  },
};


export default authApi;
