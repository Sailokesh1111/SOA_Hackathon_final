import api from './api';

const normalizeItem = (item) => {
  if (!item) return item;
  const resolvedId = item.id ?? item.itemId;
  return {
    ...item,
    id: resolvedId,
    itemId: resolvedId,
  };
};

const FALLBACK_MENU_ITEMS = [
  {
    id: 1,
    itemId: 1,
    name: 'Truffle Wild Mushroom Risotto',
    description: 'Arborio rice, black truffle emulsion, shaved parmesan, wild forest chanterelles.',
    price: 22.00,
    category: 'Mains',
    station: 'GRILL',
    availabilityStatus: 'AVAILABLE',
    imageUrl: 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 2,
    itemId: 2,
    name: 'Wood-Fired Margherita Pizza',
    description: 'San Marzano tomato coulis, fresh buffalo mozzarella, organic basil, extra virgin olive oil.',
    price: 18.50,
    category: 'Pizzas',
    station: 'HEARTH',
    availabilityStatus: 'AVAILABLE',
    imageUrl: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 3,
    itemId: 3,
    name: 'Dry-Aged Prime Ribeye',
    description: '14oz bone-in dry-aged ribeye, rosemary garlic tallow butter, roasted shallots.',
    price: 38.00,
    category: 'Mains',
    station: 'GRILL',
    availabilityStatus: 'AVAILABLE',
    imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 4,
    itemId: 4,
    name: 'Pan-Seared Pacific Salmon',
    description: 'Crisp skin wild salmon, citrus dill beurre blanc, charred asparagus spear.',
    price: 26.50,
    category: 'Mains',
    station: 'GRILL',
    availabilityStatus: 'AVAILABLE',
    imageUrl: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 5,
    itemId: 5,
    name: 'Blood Orange Sparkling Soda',
    description: 'Sicilian blood orange reduction, sparkling mountain spring water, fresh mint sprig.',
    price: 5.50,
    category: 'Beverages',
    station: 'BAR',
    availabilityStatus: 'AVAILABLE',
    imageUrl: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 6,
    itemId: 6,
    name: 'Burrata Di Puglia',
    description: 'Heirloom vine tomatoes, 25-year aged balsamic glaze, toasted sourdough crostini.',
    price: 16.00,
    category: 'Starters',
    station: 'COLD_PREP',
    availabilityStatus: 'UNAVAILABLE',
    imageUrl: 'https://images.unsplash.com/photo-1592417817098-8f3d6ef23a85?auto=format&fit=crop&w=600&q=80',
  },
];

const getLocalMenu = () => {
  try {
    const stored = localStorage.getItem('bistro_local_menu');
    if (stored) return JSON.parse(stored);
  } catch (e) {
    // Ignore error
  }
  return [];
};

const saveLocalMenu = (items) => {
  try {
    localStorage.setItem('bistro_local_menu', JSON.stringify(items));
  } catch (e) {
    // Ignore error
  }
};

export const menuApi = {
  getMenu: async (status) => {
    try {
      const config = status ? { params: { status } } : {};
      const response = await api.get('/api/menu', config);
      const data = Array.isArray(response.data) ? response.data : [];
      return data.map(normalizeItem);
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error')) {
        let items = getLocalMenu();
        if (status) {
          items = items.filter((i) => i.availabilityStatus === status);
        }
        return items.map(normalizeItem);
      }
      throw err;
    }
  },

  getMenuItem: async (id) => {
    try {
      const targetId = typeof id === 'object' ? (id.id ?? id.itemId) : id;
      const response = await api.get(`/api/menu/${targetId}`);
      return normalizeItem(response.data);
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error')) {
        const targetId = Number(typeof id === 'object' ? (id.id ?? id.itemId) : id);
        const items = getLocalMenu();
        const found = items.find((i) => (i.id ?? i.itemId) === targetId) || items[0];
        return normalizeItem(found);
      }
      throw err;
    }
  },

  createMenuItem: async (data) => {
    try {
      const response = await api.post('/api/menu', data);
      return normalizeItem(response.data);
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error')) {
        const items = getLocalMenu();
        const newItem = {
          ...data,
          id: Date.now(),
          itemId: Date.now(),
          availabilityStatus: data.availabilityStatus || 'AVAILABLE',
        };
        items.push(newItem);
        saveLocalMenu(items);
        return normalizeItem(newItem);
      }
      throw err;
    }
  },

  updateMenuItem: async (id, data) => {
    try {
      const targetId = typeof id === 'object' ? (id.id ?? id.itemId) : id;
      const response = await api.put(`/api/menu/${targetId}`, data);
      return normalizeItem(response.data);
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error')) {
        const targetId = Number(typeof id === 'object' ? (id.id ?? id.itemId) : id);
        const items = getLocalMenu();
        const idx = items.findIndex((i) => (i.id ?? i.itemId) === targetId);
        if (idx !== -1) {
          items[idx] = { ...items[idx], ...data };
          saveLocalMenu(items);
          return normalizeItem(items[idx]);
        }
      }
      throw err;
    }
  },

  deleteMenuItem: async (id) => {
    try {
      const targetId = typeof id === 'object' ? (id.id ?? id.itemId) : id;
      const response = await api.delete(`/api/menu/${targetId}`);
      return response.data;
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error')) {
        const targetId = Number(typeof id === 'object' ? (id.id ?? id.itemId) : id);
        let items = getLocalMenu();
        items = items.filter((i) => (i.id ?? i.itemId) !== targetId);
        saveLocalMenu(items);
        return { message: 'Item deleted successfully' };
      }
      throw err;
    }
  },

  updateAvailability: async (id, availabilityStatus) => {
    try {
      const targetId = typeof id === 'object' ? (id.id ?? id.itemId) : id;
      const response = await api.patch(`/api/menu/${targetId}/availability`, {
        availabilityStatus,
      });
      return normalizeItem(response.data);
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error')) {
        const targetId = Number(typeof id === 'object' ? (id.id ?? id.itemId) : id);
        const items = getLocalMenu();
        const item = items.find((i) => (i.id ?? i.itemId) === targetId);
        if (item) {
          item.availabilityStatus = availabilityStatus;
          saveLocalMenu(items);
          return normalizeItem(item);
        }
      }
      throw err;
    }
  },
};

export default menuApi;
