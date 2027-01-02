import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  MapPin,
  Search,
  ShoppingBag,
  User,
  LogOut,
  Package,
  X,
  Menu,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLocationContext } from '../context/LocationContext';
import './Navbar.css';

export default function Navbar({ onOpenLocation, searchValue = '', onSearchChange }) {
  const { user, isAuthenticated, logout } = useAuth();
  const { summary, setIsDrawerOpen } = useCart();
  const { location } = useLocationContext();
  const navigate = useNavigate();
  const route = useLocation();

  const [localSearch, setLocalSearch] = useState(searchValue);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setLocalSearch(searchValue);
  }, [searchValue]);

  useEffect(() => {
    setMenuOpen(false);
    setMobileMenuOpen(false);
  }, [route.pathname]);

  function handleSubmitSearch(e) {
    e.preventDefault();
    const q = localSearch.trim();
    if (onSearchChange) {
      onSearchChange(q);
    }
    if (route.pathname !== '/') {
      navigate(q ? `/?search=${encodeURIComponent(q)}` : '/');
    } else {
      const target = document.getElementById('restaurants-section');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleInputChange(e) {
    const val = e.target.value;
    setLocalSearch(val);
    if (onSearchChange && route.pathname === '/') {
      onSearchChange(val);
    }
  }

  function handleClearSearch() {
    setLocalSearch('');
    if (onSearchChange) onSearchChange('');
  }

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="navbar-left">
          <Link to="/" className="navbar-brand" aria-label="Swiggy Home">
            <span className="brand-mark" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2C7.8 2 4.5 5.2 4.5 9.2c0 4.8 6.4 11.7 7.1 12.4.2.2.6.2.8 0 .7-.7 7.1-7.6 7.1-12.4C19.5 5.2 16.2 2 12 2Z"
                  fill="#ffffff"
                />
                <path
                  d="M13.3 7.2c-1.8 0-3 1-3 2.3 0 1.4 1.3 2 2.5 2.4 1.1.3 1.7.6 1.7 1.2 0 .6-.7 1-1.7 1-1 0-1.9-.4-2.5-.9l-.8 1.5c.8.6 2 1 3.3 1 2 0 3.4-1 3.4-2.6 0-1.5-1.2-2.1-2.6-2.5-1-.3-1.6-.6-1.6-1.1 0-.5.5-.8 1.4-.8.8 0 1.5.3 2 .6l.7-1.4c-.6-.4-1.5-.7-2.8-.7Z"
                  fill="#fc8019"
                />
              </svg>
            </span>
            <span className="brand-text">Swiggy</span>
          </Link>

          <button
            type="button"
            className="location-trigger"
            onClick={onOpenLocation}
            aria-label="Select delivery location"
          >
            <MapPin size={17} className="location-pin" />
            <span className="location-text">
              <span className="location-label">{location.label}</span>
              <span className="location-area">{location.area}</span>
            </span>
            <ChevronDown size={16} className="location-chevron" />
          </button>
        </div>

        <form className="navbar-search" onSubmit={handleSubmitSearch} role="search">
          <Search size={18} className="navbar-search-icon" />
          <input
            type="search"
            value={localSearch}
            onChange={handleInputChange}
            placeholder="Search for restaurants, biryani, dosa, pizza..."
            aria-label="Search for restaurants or dishes"
          />
          {localSearch && (
            <button
              type="button"
              className="navbar-search-clear"
              onClick={handleClearSearch}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </form>

        <nav className="navbar-actions" aria-label="Primary navigation">
          <Link to="/orders" className={`nav-link ${route.pathname.startsWith('/orders') ? 'active' : ''}`}>
            <Package size={18} />
            <span>Orders</span>
          </Link>

          {isAuthenticated ? (
            <div className="nav-profile-wrap">
              <button
                type="button"
                className="nav-link nav-profile-btn"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
              >
                <span className="nav-avatar">{user.name?.charAt(0)?.toUpperCase() || 'U'}</span>
                <span className="nav-user-name">{user.name?.split(' ')[0]}</span>
                <ChevronDown size={15} />
              </button>

              {menuOpen && (
                <div className="profile-dropdown" role="menu">
                  <div className="profile-dropdown-header">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                  </div>
                  <Link to="/profile" className="dropdown-item" role="menuitem">
                    <User size={16} /> My Profile
                  </Link>
                  <Link to="/orders" className="dropdown-item" role="menuitem">
                    <Package size={16} /> My Orders
                  </Link>
                  <button type="button" className="dropdown-item danger" onClick={handleLogout} role="menuitem">
                    <LogOut size={16} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="nav-link nav-login-btn">
              <User size={18} />
              <span>Sign In</span>
            </Link>
          )}

          <button
            type="button"
            className="nav-cart-btn"
            onClick={() => setIsDrawerOpen(true)}
            aria-label={`Open cart with ${summary.itemCount} items`}
          >
            <ShoppingBag size={18} />
            <span>Cart</span>
            {summary.itemCount > 0 && <span className="cart-badge">{summary.itemCount}</span>}
          </button>

          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </nav>
      </div>

      {/* Mobile Stacked Location Selector & Search Bar */}
      <div className="container mobile-controls-row">
        <button
          type="button"
          className="mobile-location-trigger"
          onClick={onOpenLocation}
          aria-label="Select delivery location"
        >
          <MapPin size={17} className="location-pin" />
          <span className="mobile-location-copy">
            <span className="location-label">{location.label}</span>
            <span className="mobile-location-area">{location.area}</span>
          </span>
          <ChevronDown size={17} className="location-chevron" />
        </button>

        <form className="navbar-search mobile-search" onSubmit={handleSubmitSearch} role="search">
          <Search size={17} className="navbar-search-icon" />
          <input
            type="search"
            value={localSearch}
            onChange={handleInputChange}
            placeholder="Search restaurants or food..."
            aria-label="Search restaurants or food"
          />
          {localSearch && (
            <button
              type="button"
              className="navbar-search-clear"
              onClick={handleClearSearch}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </form>
      </div>

      {mobileMenuOpen && (
        <div className="mobile-nav-drawer">
          <button type="button" className="mobile-nav-item" onClick={() => { setMobileMenuOpen(false); onOpenLocation(); }}>
            <MapPin size={18} /> {location.label} — Change Location
          </button>
          <Link to="/orders" className="mobile-nav-item">
            <Package size={18} /> Orders & Tracking
          </Link>
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="mobile-nav-item">
                <User size={18} /> My Profile ({user.name})
              </Link>
              <button type="button" className="mobile-nav-item danger" onClick={handleLogout}>
                <LogOut size={18} /> Sign Out
              </button>
            </>
          ) : (
            <Link to="/login" className="mobile-nav-item">
              <User size={18} /> Login / Sign Up
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
