import { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { LocationProvider } from './context/LocationContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { InstamartCartProvider } from './context/InstamartCartContext';
import { DineoutBookingProvider } from './context/DineoutBookingContext';
import { OrdersProvider } from './context/OrdersContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LocationModal from './components/LocationModal';
import ThemePreviewModal from './components/ThemePreviewModal';
import CartDrawer from './components/CartDrawer';
import InstamartCartDrawer from './components/InstamartCartDrawer';
import CartConflictModal from './components/CartConflictModal';
import MobileBottomNav from './components/MobileBottomNav';
import HomePage from './pages/HomePage';
import InstamartPage from './pages/InstamartPage';
import DineoutPage from './pages/DineoutPage';
import DineoutRestaurantPage from './pages/DineoutRestaurantPage';
import DineoutBookingsPage from './pages/DineoutBookingsPage';
import RestaurantPage from './pages/RestaurantPage';
import CheckoutPage from './pages/CheckoutPage';
import { LoginPage, SignupPage } from './pages/AuthPages';
import { OrdersPage, OrderDetailPage } from './pages/OrdersPage';
import ProfilePage from './pages/ProfilePage';

function AppLayout() {
  const [locationOpen, setLocationOpen] = useState(false);
  const [themesOpen, setThemesOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const route = useLocation();

  // Flagship ecosystem pages render their own reference-matched headers
  const hasCustomHeader = ['/', '/instamart'].includes(route.pathname) || route.pathname.startsWith('/dineout');

  return (
    <div className="app-shell">
      {!hasCustomHeader && (
        <Navbar
          onOpenLocation={() => setLocationOpen(true)}
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
        />
      )}

      <main className="app-main">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onOpenLocation={() => setLocationOpen(true)}
                onOpenThemes={() => setThemesOpen(true)}
              />
            }
          />
          <Route
            path="/instamart"
            element={
              <InstamartPage
                onOpenLocation={() => setLocationOpen(true)}
                onOpenThemes={() => setThemesOpen(true)}
              />
            }
          />
          <Route
            path="/dineout"
            element={
              <DineoutPage
                onOpenLocation={() => setLocationOpen(true)}
                onOpenThemes={() => setThemesOpen(true)}
              />
            }
          />
          <Route path="/dineout/bookings" element={<DineoutBookingsPage />} />
          <Route path="/dineout/:id" element={<DineoutRestaurantPage />} />
          <Route path="/restaurant/:id" element={<RestaurantPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:orderId" element={<OrderDetailPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route
            path="*"
            element={
              <div className="container section">
                <div className="state-card">
                  <h3>Page not found</h3>
                  <p>Let&apos;s get you back to delicious food.</p>
                  <Link to="/" className="btn btn-primary">
                    Go to Homepage
                  </Link>
                </div>
              </div>
            }
          />
        </Routes>
      </main>

      <Footer />
      <MobileBottomNav />
      <LocationModal isOpen={locationOpen} onClose={() => setLocationOpen(false)} />
      <ThemePreviewModal isOpen={themesOpen} onClose={() => setThemesOpen(false)} />
      <CartDrawer />
      <InstamartCartDrawer />
      <CartConflictModal />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <LocationProvider>
          <ThemeProvider>
            <AuthProvider>
              <CartProvider>
                <InstamartCartProvider>
                  <DineoutBookingProvider>
                    <OrdersProvider>
                      <AppLayout />
                    </OrdersProvider>
                  </DineoutBookingProvider>
                </InstamartCartProvider>
              </CartProvider>
            </AuthProvider>
          </ThemeProvider>
        </LocationProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
