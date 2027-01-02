// Unified restaurant data loader that uses the API contract when enabled
// and falls back seamlessly to mock data if the backend is unavailable.

import { MOCK_RESTAURANTS } from '../data/mockData';
import { apiConfig, fetchRestaurantById, fetchRestaurants } from './api';

export async function getRestaurants({ search = '', cuisine = '', openOnly = false } = {}) {
  if (!apiConfig.useMockData) {
    try {
      const data = await fetchRestaurants({ search, cuisine, openOnly });
      if (Array.isArray(data?.restaurants)) {
        return { restaurants: data.restaurants, source: 'live' };
      }
    } catch {
      // Backend unavailable; fall back to local mock dataset
    }
  }

  let list = [...MOCK_RESTAURANTS];
  if (openOnly) {
    list = list.filter((r) => r.isOpen);
  }
  if (cuisine) {
    const target = cuisine.trim().toLowerCase();
    list = list.filter(
      (r) =>
        Array.isArray(r.cuisine) && r.cuisine.some((c) => c.toLowerCase().includes(target))
    );
  }
  if (search) {
    const q = search.trim().toLowerCase();
    list = list.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.address.toLowerCase().includes(q) ||
        r.cuisine.some((c) => c.toLowerCase().includes(q)) ||
        (r.menu || []).some((m) => m.name.toLowerCase().includes(q))
    );
  }
  return { restaurants: list, source: 'mock' };
}

export async function getRestaurantWithMenu(id) {
  if (!apiConfig.useMockData) {
    try {
      const data = await fetchRestaurantById(id);
      if (data?.restaurant) {
        return { restaurant: data.restaurant, menu: data.menu || [], source: 'live' };
      }
    } catch {
      // Backend unavailable; fall back to mock restaurant
    }
  }

  const found = MOCK_RESTAURANTS.find((r) => r.id === id);
  if (!found) {
    return { restaurant: null, menu: [], source: 'mock' };
  }
  const { menu, ...restaurant } = found;
  return { restaurant, menu: menu || [], source: 'mock' };
}
