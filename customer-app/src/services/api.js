// API client strictly aligned with API_CONTRACT.md
// Never invents backend endpoints. Supports seamless mock fallback when backend is unavailable.
// Note: When testing on a phone over Wi-Fi, "localhost" points to the phone itself, not your laptop.
// Configure VITE_API_BASE_URL in customer-app/.env (e.g. http://<YOUR_LAPTOP_WIFI_IP>:5000/api).
function resolveApiBaseUrl() {
  const configured = import.meta.env.VITE_API_BASE_URL;
  if (configured) return configured.replace(/\/$/, '');
  const host = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : 'localhost';
  return `http://${host}:5000/api`;
}

const API_BASE_URL = resolveApiBaseUrl();
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA !== 'false';

function getAuthToken() {
  try {
    return localStorage.getItem('swiggy_id_token') || '';
  } catch {
    return '';
  }
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeoutMs || 5000);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const err = new Error(data.error || `Request failed (${response.status})`);
      err.status = response.status;
      err.data = data;
      throw err;
    }
    return data;
  } finally {
    clearTimeout(timeoutId);
  }
}

export const apiConfig = {
  baseUrl: API_BASE_URL,
  useMockData: USE_MOCK_DATA,
};

// GET /health
export async function checkHealth() {
  if (USE_MOCK_DATA) return { status: 'mock', mode: 'mock' };
  return request('/health');
}

// POST /auth/register
// Payload: { name, email, password, role: "customer", phone, address }
export async function registerCustomer({ name, email, password, phone = '', address = '' }) {
  return request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password, role: 'customer', phone, address }),
  });
}

// POST /auth/login
// Payload: { idToken }
export async function loginWithIdToken(idToken) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ idToken }),
  });
}

// GET /auth/me
export async function fetchCurrentUser() {
  return request('/auth/me');
}

// GET /restaurants?search=...&cuisine=...&openOnly=true
export async function fetchRestaurants({ search = '', cuisine = '', openOnly = false } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (cuisine.trim()) params.set('cuisine', cuisine.trim());
  if (openOnly) params.set('openOnly', 'true');
  const query = params.toString();
  return request(`/restaurants${query ? `?${query}` : ''}`);
}

// GET /restaurants/:id
export async function fetchRestaurantById(id) {
  return request(`/restaurants/${encodeURIComponent(id)}`);
}

// POST /orders
// Payload: { restaurantId, items: [{ itemId, quantity }], deliveryAddress }
export async function placeOrder({ restaurantId, items, deliveryAddress }) {
  return request('/orders', {
    method: 'POST',
    body: JSON.stringify({ restaurantId, items, deliveryAddress }),
  });
}

// GET /orders/my
export async function fetchMyOrders() {
  return request('/orders/my');
}

// GET /orders/:id
export async function fetchOrderById(orderId) {
  return request(`/orders/${encodeURIComponent(orderId)}`);
}
