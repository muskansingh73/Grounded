import { createContext, useContext, useMemo, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // In-memory only for now — swap for localStorage or a server cart
  // once the backend exists.
  const [items, setItems] = useState([]);

  function addItem(product) {
    setItems((current) => {
      const existing = current.find((line) => line.id === product.id);
      if (existing) {
        return current.map((line) =>
          line.id === product.id ? { ...line, qty: line.qty + 1 } : line
        );
      }
      return [...current, { ...product, qty: 1 }];
    });
  }

  function removeItem(id) {
    setItems((current) => current.filter((line) => line.id !== id));
  }

  function clearCart() {
    setItems([]);
  }

  function setQty(id, qty) {
    if (qty < 1) return removeItem(id);
    setItems((current) =>
      current.map((line) => (line.id === id ? { ...line, qty } : line))
    );
  }

  const count = useMemo(() => items.reduce((sum, line) => sum + line.qty, 0), [items]);
  const subtotal = useMemo(
    () => items.reduce((sum, line) => sum + line.qty * line.price, 0),
    [items]
  );

  const value = { items, addItem, removeItem, setQty, clearCart, count, subtotal };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside a CartProvider');
  return ctx;
}