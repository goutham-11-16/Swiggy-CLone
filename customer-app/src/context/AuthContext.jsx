import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_DEMO_ADDRESSES } from '../data/mockData';
import { apiConfig, fetchCurrentUser, registerCustomer } from '../services/api';

const AuthContext = createContext(null);
const USER_STORAGE_KEY = 'swiggy_customer_user';
const ADDRESSES_STORAGE_KEY = 'swiggy_customer_addresses';

const DEMO_USER = {
  uid: 'demo-customer-001',
  name: 'Harsha Vardhini',
  email: 'harsha@example.com',
  role: 'customer',
  phone: '+91 98765 43210',
  address: DEFAULT_DEMO_ADDRESSES[0].fullAddress,
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return null;
  });

  const [addresses, setAddresses] = useState(() => {
    try {
      const saved = localStorage.getItem(ADDRESSES_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return DEFAULT_DEMO_ADDRESSES;
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      if (user) localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      else localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(ADDRESSES_STORAGE_KEY, JSON.stringify(addresses));
    } catch {
      // ignore
    }
  }, [addresses]);

  // Verify live session if live mode is enabled and token exists
  useEffect(() => {
    if (apiConfig.useMockData) return;
    const token = localStorage.getItem('swiggy_id_token');
    if (!token) return;
    fetchCurrentUser()
      .then((res) => {
        if (res?.user) setUser(res.user);
      })
      .catch(() => {
        // Leave existing state gracefully if backend is unavailable
      });
  }, []);

  const login = useCallback(async ({ email, password }) => {
    setLoading(true);
    try {
      // Simulate brief network latency in mock mode
      await new Promise((r) => setTimeout(r, 350));

      if (!email || !password) {
        throw new Error('Please enter both email and password.');
      }

      const nameFromEmail = email
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

      const loggedInUser = {
        ...DEMO_USER,
        name: email.toLowerCase() === DEMO_USER.email ? DEMO_USER.name : nameFromEmail,
        email: email.trim().toLowerCase(),
      };

      setUser(loggedInUser);
      return { user: loggedInUser, mode: 'mock' };
    } finally {
      setLoading(false);
    }
  }, []);

  const demoLogin = useCallback(() => {
    setUser(DEMO_USER);
    return DEMO_USER;
  }, []);

  const signup = useCallback(async ({ name, email, password, phone = '', address = '' }) => {
    setLoading(true);
    try {
      if (!apiConfig.useMockData) {
        try {
          const data = await registerCustomer({ name, email, password, phone, address });
          if (data?.user) {
            setUser(data.user);
            return { user: data.user, mode: 'live' };
          }
        } catch {
          // Graceful fallback to mock account creation when backend is offline
        }
      }

      await new Promise((r) => setTimeout(r, 400));
      const newUser = {
        uid: `cust-${Date.now()}`,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role: 'customer',
        phone: phone.trim(),
        address: address.trim(),
        createdAt: new Date().toISOString(),
      };
      setUser(newUser);
      if (address.trim()) {
        setAddresses((prev) => [
          { id: `addr-${Date.now()}`, label: 'Home', fullAddress: address.trim(), landmark: '' },
          ...prev,
        ]);
      }
      return { user: newUser, mode: 'mock' };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    try {
      localStorage.removeItem('swiggy_id_token');
    } catch {
      // ignore
    }
  }, []);

  const updateProfile = useCallback((updates) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  }, []);

  const addAddress = useCallback(({ label, fullAddress, landmark = '' }) => {
    const entry = {
      id: `addr-${Date.now()}`,
      label: label || 'Other',
      fullAddress: fullAddress.trim(),
      landmark: landmark.trim(),
    };
    setAddresses((prev) => [entry, ...prev]);
    return entry;
  }, []);

  const removeAddress = useCallback((id) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading,
        addresses,
        login,
        demoLogin,
        signup,
        logout,
        updateProfile,
        addAddress,
        removeAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
