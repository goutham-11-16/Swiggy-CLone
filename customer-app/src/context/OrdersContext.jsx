import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { MOCK_INITIAL_ORDERS } from '../data/mockData';
import { apiConfig, fetchMyOrders, placeOrder as apiPlaceOrder } from '../services/api';
import { DEFAULT_DELIVERY_FEE, ORDER_STATUS_STEPS } from '../utils/format';

const OrdersContext = createContext(null);
const STORAGE_KEY = 'swiggy_customer_orders';

export function OrdersProvider({ children }) {
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return MOCK_INITIAL_ORDERS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore storage errors
    }
  }, [orders]);

  const refreshOrders = useCallback(async () => {
    if (apiConfig.useMockData) return orders;
    try {
      const data = await fetchMyOrders();
      if (Array.isArray(data?.orders)) {
        setOrders(data.orders);
        return data.orders;
      }
    } catch {
      // fallback to local state
    }
    return orders;
  }, [orders]);

  const createOrder = useCallback(async ({ restaurant, items, deliveryAddress, user, discount = 0 }) => {
    if (!apiConfig.useMockData) {
      try {
        const res = await apiPlaceOrder({
          restaurantId: restaurant.id,
          items: items.map((i) => ({ itemId: i.itemId, quantity: i.quantity })),
          deliveryAddress,
        });
        if (res?.order) {
          setOrders((prev) => [res.order, ...prev]);
          return { order: res.order, mode: 'live' };
        }
      } catch {
        // Fallback to mock order placement if backend is unavailable
      }
    }

    await new Promise((r) => setTimeout(r, 450));
    const now = new Date().toISOString();
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const deliveryFee = DEFAULT_DELIVERY_FEE;
    const total = Math.max(0, subtotal + deliveryFee - discount);

    const newOrder = {
      id: `ord-${Date.now().toString(36)}`,
      customerId: user?.uid || 'demo-customer-001',
      customerName: user?.name || 'Guest Customer',
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      restaurantAddress: restaurant.address || '',
      restaurantOwnerId: restaurant.ownerId || '',
      deliveryPartnerId: null,
      items: items.map((i) => ({
        itemId: i.itemId,
        name: i.name,
        price: Number(i.price),
        quantity: Number(i.quantity),
      })),
      subtotal,
      deliveryFee,
      total,
      deliveryAddress,
      status: 'PLACED',
      statusHistory: [
        { status: 'PLACED', updatedBy: user?.uid || 'demo-customer-001', updatedAt: now },
      ],
      createdAt: now,
      updatedAt: now,
    };

    setOrders((prev) => [newOrder, ...prev]);
    return { order: newOrder, mode: 'mock' };
  }, []);

  // Demo helper to simulate live order status progression in mock mode
  const advanceOrderStatus = useCallback((orderId) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId || order.status === 'CANCELLED' || order.status === 'DELIVERED') {
          return order;
        }
        const idx = ORDER_STATUS_STEPS.findIndex((s) => s.key === order.status);
        const nextStep = ORDER_STATUS_STEPS[idx + 1];
        if (!nextStep) return order;
        const now = new Date().toISOString();
        return {
          ...order,
          status: nextStep.key,
          deliveryPartnerId:
            nextStep.key === 'OUT_FOR_DELIVERY' ? order.deliveryPartnerId || 'dp-rahul-09' : order.deliveryPartnerId,
          deliveryPartnerName:
            nextStep.key === 'OUT_FOR_DELIVERY' ? order.deliveryPartnerName || 'Rahul Kumar' : order.deliveryPartnerName,
          statusHistory: [
            ...(order.statusHistory || []),
            { status: nextStep.key, updatedBy: 'demo-simulator', updatedAt: now },
          ],
          updatedAt: now,
        };
      })
    );
  }, []);

  const cancelOrder = useCallback((orderId) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId || order.status !== 'PLACED') return order;
        const now = new Date().toISOString();
        return {
          ...order,
          status: 'CANCELLED',
          statusHistory: [
            ...(order.statusHistory || []),
            { status: 'CANCELLED', updatedBy: order.customerId, updatedAt: now },
          ],
          updatedAt: now,
        };
      })
    );
  }, []);

  const getOrderById = useCallback(
    (orderId) => orders.find((o) => o.id === orderId) || null,
    [orders]
  );

  return (
    <OrdersContext.Provider
      value={{ orders, refreshOrders, createOrder, advanceOrderStatus, cancelOrder, getOrderById }}
    >
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error('useOrders must be used within OrdersProvider');
  return ctx;
}
