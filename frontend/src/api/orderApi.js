import api from './api';

const normalizeOrder = (order) => {
  if (!order) return order;
  const resolvedId = order.id ?? order.orderId;
  const items = Array.isArray(order.items)
    ? order.items.map((item) => ({
        ...item,
        id: item.id ?? item.itemId,
        itemId: item.itemId ?? item.id,
        name: item.name ?? item.itemName,
        itemName: item.itemName ?? item.name,
        price: item.price ?? item.unitPrice,
        unitPrice: item.unitPrice ?? item.price,
      }))
    : [];

  return {
    ...order,
    id: resolvedId,
    orderId: resolvedId,
    tableNumber: order.tableNumber || order.table || 1,
    diningType: 'Dine-In',
    items,
  };
};

// Start with empty orders: no hardcoded dummy data!
const getLocalOrders = () => {
  try {
    const stored = localStorage.getItem('bistro_local_orders');
    if (stored) return JSON.parse(stored);
  } catch (e) {
    // Ignore error
  }
  return [];
};

const saveLocalOrders = (orders) => {
  try {
    localStorage.setItem('bistro_local_orders', JSON.stringify(orders));
    // Trigger cross-window sync event
    localStorage.setItem('bistro_sync_event', Date.now().toString());
  } catch (e) {
    // Ignore error
  }
};

const notifyOrderChange = (order) => {
  window.dispatchEvent(new CustomEvent('bistro_orders_changed', { detail: order }));
};

export const orderApi = {
  createOrder: async (data) => {
    const tableNum = data.tableNumber || 1;
    const notes = data.notes || '';

    try {
      const formattedData = {
        userId: data.userId,
        items: data.items.map((item) => ({
          itemId: item.itemId || item.id || item.menuItemId,
          menuItemId: item.itemId || item.id || item.menuItemId,
          quantity: item.quantity,
        })),
      };

      const response = await api.post('/api/orders', formattedData);
      const normalized = normalizeOrder({
        ...response.data,
        tableNumber: tableNum,
        notes,
      });

      // Also persist to local sync cache so staff and admin see it immediately
      const orders = getLocalOrders();
      orders.unshift(normalized);
      saveLocalOrders(orders);
      notifyOrderChange(normalized);

      return normalized;
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error')) {
        const orders = getLocalOrders();
        const newId = 100 + orders.length + 1;
        const total = (data.items || []).reduce(
          (sum, item) => sum + (Number(item.price) || 15) * (Number(item.quantity) || 1),
          0
        );

        const newOrder = {
          id: newId,
          orderId: newId,
          userId: data.userId || 101,
          tableNumber: tableNum,
          diningType: 'Dine-In',
          notes,
          status: 'PLACED',
          createdAt: new Date().toISOString(),
          totalAmount: total,
          items: (data.items || []).map((item) => ({
            id: item.id || item.itemId,
            itemId: item.id || item.itemId,
            name: item.name || item.itemName || 'Dish Item',
            itemName: item.name || item.itemName || 'Dish Item',
            price: item.price || item.unitPrice || 12.00,
            quantity: item.quantity || 1,
          })),
        };

        orders.unshift(newOrder);
        saveLocalOrders(orders);
        notifyOrderChange(newOrder);

        return normalizeOrder(newOrder);
      }
      throw err;
    }
  },

  getOrder: async (id) => {
    try {
      const targetId = typeof id === 'object' ? (id.id ?? id.orderId) : id;
      const response = await api.get(`/api/orders/${targetId}`);
      return normalizeOrder(response.data);
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error')) {
        const targetId = Number(typeof id === 'object' ? (id.id ?? id.orderId) : id);
        const orders = getLocalOrders();
        const found = orders.find((o) => (o.id ?? o.orderId) === targetId);
        if (found) return normalizeOrder(found);
      }
      throw err;
    }
  },

  getUserOrders: async (userId) => {
    try {
      const response = await api.get(`/api/orders/user/${userId}`);
      const data = Array.isArray(response.data) ? response.data : [];
      if (data.length > 0) return data.map(normalizeOrder);
      return getLocalOrders().filter((o) => !userId || String(o.userId) === String(userId)).map(normalizeOrder);
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error')) {
        const orders = getLocalOrders();
        return orders.filter((o) => !userId || String(o.userId) === String(userId)).map(normalizeOrder);
      }
      throw err;
    }
  },

  getAllOrders: async () => {
    try {
      const response = await api.get('/api/orders');
      const data = Array.isArray(response.data) ? response.data : [];
      if (data.length > 0) return data.map(normalizeOrder);
      return getLocalOrders().map(normalizeOrder);
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error')) {
        const orders = getLocalOrders();
        return orders.map(normalizeOrder);
      }
      throw err;
    }
  },

  updateOrderStatus: async (id, status) => {
    try {
      const targetId = typeof id === 'object' ? (id.id ?? id.orderId) : id;
      const response = await api.put(`/api/orders/${targetId}/status`, { status });
      const normalized = normalizeOrder(response.data);

      // Sync local cache
      const orders = getLocalOrders();
      const idx = orders.findIndex((o) => (o.id ?? o.orderId) === targetId);
      if (idx !== -1) {
        orders[idx] = { ...orders[idx], ...normalized, status };
        saveLocalOrders(orders);
        notifyOrderChange(orders[idx]);
      }

      return normalized;
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error')) {
        const targetId = Number(typeof id === 'object' ? (id.id ?? id.orderId) : id);
        const orders = getLocalOrders();
        const idx = orders.findIndex((o) => (o.id ?? o.orderId) === targetId);
        if (idx !== -1) {
          orders[idx].status = status;
          saveLocalOrders(orders);
          notifyOrderChange(orders[idx]);
          return normalizeOrder(orders[idx]);
        }
      }
      throw err;
    }
  },

  // Clear demo data helper
  clearAllOrders: () => {
    localStorage.removeItem('bistro_local_orders');
    saveLocalOrders([]);
    notifyOrderChange(null);
  },
};

export default orderApi;
