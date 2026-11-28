import api from './api';

const normalizeUser = (user) => {
  if (!user) return user;
  const resolvedId = user.id ?? user.userId;
  return {
    ...user,
    id: resolvedId,
    userId: resolvedId,
  };
};

export const userApi = {
  getProfile: async (userId) => {
    try {
      const config = userId ? { params: { userId } } : {};
      const response = await api.get('/api/users/profile', config);
      return normalizeUser(response.data);
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error')) {
        const storedUser = localStorage.getItem('bistro_user') || sessionStorage.getItem('bistro_user');
        if (storedUser) return normalizeUser(JSON.parse(storedUser));
        return null;
      }
      if (userId) {
        try {
          const fallbackResponse = await api.get(`/api/users/${userId}`);
          return normalizeUser(fallbackResponse.data);
        } catch (e) {
          const storedUser = localStorage.getItem('bistro_user') || sessionStorage.getItem('bistro_user');
          if (storedUser) return normalizeUser(JSON.parse(storedUser));
          return null;
        }
      }
      throw err;
    }
  },

  getUserById: async (id) => {
    try {
      const response = await api.get(`/api/users/${id}`);
      return normalizeUser(response.data);
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error')) {
        const roster = JSON.parse(localStorage.getItem('bistro_staff_roster') || '[]');
        const registered = JSON.parse(localStorage.getItem('bistro_registered_users') || '[]');
        const all = [...roster, ...registered];
        const found = all.find((u) => String(u.id ?? u.userId) === String(id));
        return found ? normalizeUser(found) : null;
      }
      throw err;
    }
  },

  getAllUsers: async () => {
    try {
      const response = await api.get('/api/users');
      const data = Array.isArray(response.data) ? response.data : [];
      return data.map(normalizeUser);
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error')) {
        const roster = JSON.parse(localStorage.getItem('bistro_staff_roster') || '[]');
        const registered = JSON.parse(localStorage.getItem('bistro_registered_users') || '[]');
        const combined = [...roster, ...registered];
        return combined.map(normalizeUser);
      }
      throw err;
    }
  },
};

export default userApi;
