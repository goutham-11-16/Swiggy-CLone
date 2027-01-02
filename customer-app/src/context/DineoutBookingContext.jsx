import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const DineoutBookingContext = createContext(null);
const STORAGE_KEY = 'swiggy_dineout_bookings_v2';

const DEMO_PAST_DATE = (() => {
  const d = new Date();
  d.setDate(d.getDate() - 4);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
})();

const INITIAL_DEMO_BOOKINGS = [
  {
    id: 'DIN-DEMO01',
    restaurantId: 'do-south-dosa-corner',
    restaurantName: 'South Dosa Corner Dine-In',
    restaurantImage: '/images/dineout/restaurants/south-dining-hall.jpg',
    locality: 'Heritage Arcade',
    city: 'Bengaluru',
    date: DEMO_PAST_DATE,
    slot: '1:00 PM',
    guests: 2,
    offer: 'Flat 20% off',
    bookingFee: 0,
    status: 'COMPLETED',
    isDemo: true,
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export function DineoutBookingProvider({ children }) {
  const [bookings, setBookings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return INITIAL_DEMO_BOOKINGS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // ignore storage errors
    }
  }, [bookings]);

  const isDuplicateBooking = useCallback(
    (restaurantId, date, slot) =>
      bookings.some(
        (b) =>
          b.restaurantId === restaurantId &&
          b.date === date &&
          b.slot === slot &&
          b.status === 'UPCOMING'
      ),
    [bookings]
  );

  const createBooking = useCallback(
    ({ restaurant, city, date, slot, guests, specialRequest = '' }) => {
      if (isDuplicateBooking(restaurant.id, date, slot)) {
        return { error: 'You already have an upcoming reservation for this restaurant, date, and time slot.' };
      }

      const ref = `DIN-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      const entry = {
        id: ref,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        restaurantImage: restaurant.imageUrl,
        locality: restaurant.locality,
        city,
        date,
        slot,
        guests,
        offer: restaurant.offer,
        bookingFee: 0,
        specialRequest: specialRequest.trim(),
        status: 'UPCOMING',
        isDemo: true,
        createdAt: new Date().toISOString(),
      };

      setBookings((prev) => [entry, ...prev]);
      return { booking: entry };
    },
    [isDuplicateBooking]
  );

  const cancelBooking = useCallback((bookingId) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId && b.status === 'UPCOMING'
          ? { ...b, status: 'CANCELLED', cancelledAt: new Date().toISOString() }
          : b
      )
    );
  }, []);

  return (
    <DineoutBookingContext.Provider
      value={{ bookings, createBooking, cancelBooking, isDuplicateBooking }}
    >
      {children}
    </DineoutBookingContext.Provider>
  );
}

export function useDineoutBookings() {
  const ctx = useContext(DineoutBookingContext);
  if (!ctx) throw new Error('useDineoutBookings must be used within DineoutBookingProvider');
  return ctx;
}
