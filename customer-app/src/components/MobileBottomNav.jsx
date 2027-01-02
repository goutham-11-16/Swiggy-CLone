import { Link, useLocation } from 'react-router-dom';
import { UtensilsCrossed, ShoppingBasket, Wine, Package, User, CalendarCheck } from 'lucide-react';
import './MobileBottomNav.css';

export default function MobileBottomNav() {
  const { pathname } = useLocation();
  const isDineoutSection = pathname.startsWith('/dineout');

  if (isDineoutSection) {
    return (
      <nav className="mobile-bottom-nav dark" aria-label="Dineout navigation">
        <Link to="/dineout" className={`mbn-item ${pathname === '/dineout' ? 'active dineout' : ''}`}>
          <Wine size={20} />
          <span>Dineout</span>
        </Link>
        <Link to="/dineout/bookings" className={`mbn-item ${pathname === '/dineout/bookings' ? 'active dineout' : ''}`}>
          <CalendarCheck size={20} />
          <span>Bookings</span>
        </Link>
        <Link to="/" className="mbn-item">
          <UtensilsCrossed size={20} />
          <span>Food</span>
        </Link>
        <Link to="/instamart" className="mbn-item">
          <ShoppingBasket size={20} />
          <span>Instamart</span>
        </Link>
        <Link to="/profile" className="mbn-item">
          <User size={20} />
          <span>Profile</span>
        </Link>
      </nav>
    );
  }

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      <Link to="/" className={`mbn-item ${pathname === '/' ? 'active' : ''}`}>
        <UtensilsCrossed size={20} />
        <span>Food</span>
      </Link>
      <Link to="/instamart" className={`mbn-item ${pathname === '/instamart' ? 'active instamart' : ''}`}>
        <ShoppingBasket size={20} />
        <span>Instamart</span>
      </Link>
      <Link to="/dineout" className="mbn-item">
        <Wine size={20} />
        <span>Dineout</span>
      </Link>
      <Link to="/orders" className={`mbn-item ${pathname.startsWith('/orders') ? 'active' : ''}`}>
        <Package size={20} />
        <span>Orders</span>
      </Link>
      <Link to="/profile" className={`mbn-item ${pathname === '/profile' ? 'active' : ''}`}>
        <User size={20} />
        <span>Profile</span>
      </Link>
    </nav>
  );
}
