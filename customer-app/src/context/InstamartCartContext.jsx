import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const InstamartCartContext = createContext(null);
const STORAGE_KEY = 'swiggy_instamart_cart';

export function InstamartCartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return [];
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  const addProduct = useCallback((product) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) => (i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  }, []);

  const updateQty = useCallback((productId, delta) => {
    setItems((prev) =>
      prev
        .map((i) => (i.id === productId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const clearInstamartCart = useCallback(() => {
    setItems([]);
  }, []);

  const getQty = useCallback(
    (productId) => items.find((i) => i.id === productId)?.quantity || 0,
    [items]
  );

  const summary = useMemo(() => {
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const mrpTotal = items.reduce((sum, i) => sum + (i.mrp || i.price) * i.quantity, 0);
    const savings = Math.max(0, mrpTotal - total);
    return { itemCount, total, mrpTotal, savings };
  }, [items]);

  return (
    <InstamartCartContext.Provider
      value={{
        items,
        summary,
        isOpen,
        setIsOpen,
        addProduct,
        updateQty,
        clearInstamartCart,
        getQty,
      }}
    >
      {children}
    </InstamartCartContext.Provider>
  );
}

export function useInstamartCart() {
  const ctx = useContext(InstamartCartContext);
  if (!ctx) throw new Error('useInstamartCart must be used within InstamartCartProvider');
  return ctx;
}
