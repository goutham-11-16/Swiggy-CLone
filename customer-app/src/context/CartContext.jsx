import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_DELIVERY_FEE, PLATFORM_FEE } from '../utils/format';

const CartContext = createContext(null);
const STORAGE_KEY = 'swiggy_customer_cart';

const EMPTY_CART = {
  restaurant: null, // { id, name, address, imageUrl, deliveryTimeMins }
  items: [], // [{ itemId, name, price, isVeg, imageUrl, quantity }]
  coupon: null, // { code, discount, minOrder }
};

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return EMPTY_CART;
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [conflictPrompt, setConflictPrompt] = useState(null); // { restaurant, item }

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  const addItem = useCallback((restaurant, menuItem, { forceReplace = false } = {}) => {
    setCart((prev) => {
      if (
        prev.restaurant &&
        prev.items.length > 0 &&
        prev.restaurant.id !== restaurant.id &&
        !forceReplace
      ) {
        setConflictPrompt({ restaurant, item: menuItem });
        return prev;
      }

      const baseRestaurant = {
        id: restaurant.id,
        name: restaurant.name,
        address: restaurant.address || '',
        imageUrl: restaurant.imageUrl || '',
        deliveryTimeMins: restaurant.deliveryTimeMins || 30,
      };

      const startItems =
        forceReplace || !prev.restaurant || prev.restaurant.id !== restaurant.id
          ? []
          : prev.items;

      const existing = startItems.find((i) => i.itemId === menuItem.id);
      const nextItems = existing
        ? startItems.map((i) =>
            i.itemId === menuItem.id ? { ...i, quantity: i.quantity + 1 } : i
          )
        : [
            ...startItems,
            {
              itemId: menuItem.id,
              name: menuItem.name,
              price: Number(menuItem.price),
              isVeg: Boolean(menuItem.isVeg),
              imageUrl: menuItem.imageUrl || restaurant.imageUrl || '',
              quantity: 1,
            },
          ];

      return {
        restaurant: baseRestaurant,
        items: nextItems,
        coupon: forceReplace ? null : prev.coupon,
      };
    });
  }, []);

  const confirmReplaceCart = useCallback(() => {
    if (!conflictPrompt) return;
    addItem(conflictPrompt.restaurant, conflictPrompt.item, { forceReplace: true });
    setConflictPrompt(null);
  }, [conflictPrompt, addItem]);

  const cancelReplaceCart = useCallback(() => {
    setConflictPrompt(null);
  }, []);

  const updateQuantity = useCallback((itemId, delta) => {
    setCart((prev) => {
      const nextItems = prev.items
        .map((i) => (i.itemId === itemId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0);

      if (nextItems.length === 0) return EMPTY_CART;
      return { ...prev, items: nextItems };
    });
  }, []);

  const removeItem = useCallback((itemId) => {
    setCart((prev) => {
      const nextItems = prev.items.filter((i) => i.itemId !== itemId);
      if (nextItems.length === 0) return EMPTY_CART;
      return { ...prev, items: nextItems };
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart(EMPTY_CART);
  }, []);

  const applyCoupon = useCallback((coupon) => {
    setCart((prev) => ({ ...prev, coupon }));
  }, []);

  const removeCoupon = useCallback(() => {
    setCart((prev) => ({ ...prev, coupon: null }));
  }, []);

  const getItemQuantity = useCallback(
    (itemId) => cart.items.find((i) => i.itemId === itemId)?.quantity || 0,
    [cart.items]
  );

  const summary = useMemo(() => {
    const itemCount = cart.items.reduce((acc, i) => acc + i.quantity, 0);
    const subtotal = cart.items.reduce((acc, i) => acc + i.price * i.quantity, 0);
    const deliveryFee = itemCount > 0 ? DEFAULT_DELIVERY_FEE : 0;
    const platformFee = itemCount > 0 ? PLATFORM_FEE : 0;
    const discount =
      cart.coupon && subtotal >= cart.coupon.minOrder ? cart.coupon.discount : 0;
    const taxes = itemCount > 0 ? Math.round(subtotal * 0.05) : 0;
    const grandTotal = Math.max(0, subtotal + deliveryFee + platformFee + taxes - discount);
    return {
      itemCount,
      subtotal,
      deliveryFee,
      platformFee,
      taxes,
      discount,
      grandTotal,
    };
  }, [cart]);

  return (
    <CartContext.Provider
      value={{
        cart,
        summary,
        isDrawerOpen,
        setIsDrawerOpen,
        conflictPrompt,
        confirmReplaceCart,
        cancelReplaceCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        applyCoupon,
        removeCoupon,
        getItemQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
