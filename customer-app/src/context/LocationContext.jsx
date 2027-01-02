import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CITIES } from '../data/ecosystemData';

const LocationContext = createContext(null);
const STORAGE_KEY = 'swiggy_customer_location_v2';

const DEFAULT_CITY = CITIES[0];
const DEFAULT_LOCATION = {
  ...DEFAULT_CITY.areas[0],
  cityId: DEFAULT_CITY.id,
  cityName: DEFAULT_CITY.name,
  state: DEFAULT_CITY.state,
  region: DEFAULT_CITY.region,
  instamartAvailable: DEFAULT_CITY.instamartAvailable,
  instamartBanner: DEFAULT_CITY.instamartBanner,
  dineoutCoupon: DEFAULT_CITY.dineoutCoupon,
  source: 'manual',
};

function enrichLocation(areaObj, cityObj, source = 'manual') {
  return {
    id: areaObj.id,
    label: areaObj.label,
    area: areaObj.area,
    cityId: cityObj.id,
    cityName: cityObj.name,
    state: cityObj.state,
    region: cityObj.region,
    instamartAvailable: cityObj.instamartAvailable,
    instamartEtaMins: areaObj.instamartEtaMins ?? cityObj.instamartEtaMins,
    instamartBanner: cityObj.instamartBanner,
    dineoutCoupon: cityObj.dineoutCoupon,
    source,
  };
}

export function LocationProvider({ children }) {
  const [location, setLocationState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return DEFAULT_LOCATION;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(location));
    } catch {
      // ignore storage errors
    }
  }, [location]);

  const selectCityArea = useCallback((cityId, areaId) => {
    const city = CITIES.find((c) => c.id === cityId) || CITIES[0];
    const area = city.areas.find((a) => a.id === areaId) || city.areas[0];
    const next = enrichLocation(area, city, 'manual');
    setLocationState(next);
    return next;
  }, []);

  const setCustomLocation = useCallback((label, fullArea) => {
    const matchedCity =
      CITIES.find((c) => fullArea.toLowerCase().includes(c.name.toLowerCase())) || CITIES[0];
    const next = enrichLocation(
      {
        id: `custom-${Date.now()}`,
        label: label.slice(0, 26),
        area: fullArea,
        instamartEtaMins: matchedCity.instamartEtaMins,
      },
      matchedCity,
      'manual'
    );
    setLocationState(next);
    return next;
  }, []);

  // Explicitly called only after user clicks "Use Current Location"
  const detectCurrentLocation = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser. Please choose manually.'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          // Try finding closest supported city using rough lat/lng centers
          const cityCenters = [
            { id: 'bengaluru', lat: 12.9716, lng: 77.5946 },
            { id: 'tirupati', lat: 13.6288, lng: 79.4192 },
            { id: 'chennai', lat: 13.0827, lng: 80.2707 },
            { id: 'hyderabad', lat: 17.385, lng: 78.4867 },
            { id: 'mumbai', lat: 19.076, lng: 72.8777 },
            { id: 'mysuru', lat: 12.2958, lng: 76.6394 },
          ];
          let closest = cityCenters[0];
          let bestDist = Infinity;
          cityCenters.forEach((c) => {
            const d = Math.hypot(c.lat - latitude, c.lng - longitude);
            if (d < bestDist) {
              bestDist = d;
              closest = c;
            }
          });
          const city = CITIES.find((c) => c.id === closest.id) || CITIES[0];
          const area = {
            ...city.areas[0],
            id: `gps-${city.id}`,
            label: `${city.areas[0].label} (GPS)`,
            area: `${city.areas[0].area} · ${latitude.toFixed(3)}, ${longitude.toFixed(3)}`,
          };
          const next = enrichLocation(area, city, 'gps');
          setLocationState(next);
          resolve(next);
        },
        (err) => {
          if (err.code === 1) {
            reject(new Error('Location permission was denied. Please pick your city or area manually.'));
          } else {
            reject(new Error('Could not detect your location right now. Please select manually.'));
          }
        },
        { enableHighAccuracy: false, timeout: 7000 }
      );
    });
  }, []);

  const popularLocations = useMemo(
    () => CITIES.flatMap((c) => c.areas.slice(0, 2).map((a) => enrichLocation(a, c))),
    []
  );

  return (
    <LocationContext.Provider
      value={{
        location,
        cities: CITIES,
        popularLocations,
        setLocation: setLocationState,
        selectCityArea,
        setCustomLocation,
        detectCurrentLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationContext() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocationContext must be used within LocationProvider');
  return ctx;
}
