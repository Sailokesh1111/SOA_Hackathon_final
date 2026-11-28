import api from './api';

const formatOrderTypeLabel = (orderType) => {
  switch (orderType) {
    case 'TAKEAWAY':
      return 'Takeaway';
    case 'DELIVERY':
      return 'Delivery';
    case 'DINE_IN':
    default:
      return 'Dine-In';
  }
};

const normalizeOrder = (order) => {
  if (!order) return order;
  const resolvedId = order.id ?? order.orderId;
  const orderType = order.orderType || 'DINE_IN';
  const tableNumber = orderType === 'DINE_IN' ? (order.tableNumber ?? order.table ?? null) : null;
  const kitchenNotes = order.kitchenNotes ?? order.notes ?? '';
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
    orderType,
    tableNumber,
    kitchenNotes,
    notes: kitchenNotes,
    diningType: formatOrderTypeLabel(orderType),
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
    const orderType = data.orderType || 'DINE_IN';
    const tableNum = orderType === 'DINE_IN' ? (data.tableNumber || 1) : null;
    const notes = (data.kitchenNotes ?? data.notes ?? '').trim();

    try {
      const formattedData = {
        userId: data.userId,
        orderType,
        ...(tableNum ? { tableNumber: tableNum } : {}),
        ...(notes ? { kitchenNotes: notes } : {}),
        items: data.items.map((item) => ({
          itemId: item.itemId || item.id || item.menuItemId,
          menuItemId: item.itemId || item.id || item.menuItemId,
          quantity: item.quantity,
        })),
      };

      const response = await api.post('/api/orders', formattedData);
      const normalized = normalizeOrder({
        ...response.data,
        orderType: response.data?.orderType || orderType,
        tableNumber: response.data?.tableNumber ?? tableNum,
        kitchenNotes: response.data?.kitchenNotes ?? notes,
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
          orderType,
          tableNumber: tableNum,
          diningType: formatOrderTypeLabel(orderType),
          kitchenNotes: notes,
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
