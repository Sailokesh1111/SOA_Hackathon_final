import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('bistro_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('bistro_cart', JSON.stringify(items));
    } catch (e) {
      console.error('Failed to save cart to storage', e);
    }
  }, [items]);

  const addItem = (menuItem, quantity = 1) => {
    const qty = parseInt(quantity, 10) || 1;
    setItems((prevItems) => {
      const existingIndex = prevItems.findIndex(
        (i) => (i.id || i.itemId) === (menuItem.id || menuItem.itemId)
      );

      if (existingIndex > -1) {
        const nextItems = [...prevItems];
        nextItems[existingIndex] = {
          ...nextItems[existingIndex],
          quantity: nextItems[existingIndex].quantity + qty,
        };
        return nextItems;
      }

      return [
        ...prevItems,
        {
          id: menuItem.id || menuItem.itemId,
          itemId: menuItem.id || menuItem.itemId,
          name: menuItem.name,
          description: menuItem.description,
          price: Number(menuItem.price),
          quantity: qty,
        },
      ];
    });
  };

  const removeItem = (itemId) => {
    setItems((prev) => prev.filter((item) => (item.id || item.itemId) !== itemId));
  };

  const updateQuantity = (itemId, quantity) => {
    const qty = parseInt(quantity, 10);
    if (qty <= 0) {
      removeItem(itemId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        (item.id || item.itemId) === itemId ? { ...item, quantity: qty } : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const total = subtotal;

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        itemCount,
        subtotal,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export default CartContext;
