import { createContext, useContext, useEffect, useState } from 'react';
import { ORDER_STAGES } from '../utils/checkout.js';

const OrderContext = createContext(null);
const STORAGE_KEY = 'grounded.orders.v1';

function loadOrders() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

// Orders are kept in this browser's localStorage for now. Once the backend
// has a database, replace these with API calls (POST /orders, GET /orders/:id).
export function OrderProvider({ children }) {
  const [orders, setOrders] = useState(loadOrders);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // storage full or blocked: the app still works for this session
    }
  }, [orders]);

  function addOrder(order) {
    setOrders((current) => [order, ...current]);
  }

  function getOrder(id) {
    return orders.find((o) => o.id === String(id).trim().toUpperCase());
  }

  function findOrder(id, email) {
    const order = getOrder(id);
    const match = order && order.customer.email.toLowerCase() === email.trim().toLowerCase();
    return match ? order : null;
  }

    // Used by the admin panel to edit an order (status, payment, tracking, notes).
  function updateOrder(id, patch) {
    setOrders((current) => current.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  }

 
  // Demo only: moves an order to its next stage. A real backend would
  // update the stage when the roastery and courier report progress.
  function advanceStage(id) {
    setOrders((current) =>
      current.map((o) =>
        o.id === id ? { ...o, stage: Math.min(o.stage + 1, ORDER_STAGES.length - 1) } : o
      )
    );
  }

  const value = { orders, addOrder, updateOrder, getOrder, findOrder, advanceStage };
  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrders() {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error('useOrders must be used inside an OrderProvider');
  return ctx;
}