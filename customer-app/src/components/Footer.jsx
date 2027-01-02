import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone } from 'lucide-react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <div className="footer-logo">
            <span className="brand-mark" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2C7.8 2 4.5 5.2 4.5 9.2c0 4.8 6.4 11.7 7.1 12.4.2.2.6.2.8 0 .7-.7 7.1-7.6 7.1-12.4C19.5 5.2 16.2 2 12 2Z"
                  fill="#ffffff"
                />
                <circle cx="12" cy="9.5" r="2.6" fill="#fc8019" />
              </svg>
            </span>
            <span className="footer-logo-text">Swiggy</span>
          </div>
          <p className="footer-tagline">
            Fresh flavors from Bengaluru&apos;s best restaurants, delivered hot right to your doorstep.
          </p>
          <p className="footer-copy">© {new Date().getFullYear()} Swiggy Clone · Customer App</p>
        </div>

        <div className="footer-col">
          <h4>Explore</h4>
          <Link to="/">Food Delivery</Link>
          <Link to="/instamart">Instamart Grocery</Link>
          <Link to="/dineout">Dineout Booking</Link>
          <Link to="/?cuisine=Biryani">Biryani &amp; More</Link>
        </div>

        <div className="footer-col">
          <h4>Account</h4>
          <Link to="/login">Sign In</Link>
          <Link to="/signup">Create Account</Link>
          <Link to="/orders">Orders & Tracking</Link>
          <Link to="/profile">My Profile</Link>
        </div>

        <div className="footer-col">
          <h4>Support</h4>
          <span className="footer-meta"><MapPin size={15} /> Indiranagar, Bengaluru</span>
          <span className="footer-meta"><Phone size={15} /> +91 80 4123 4567</span>
          <span className="footer-meta"><Mail size={15} /> support@swiggyclone.local</span>
        </div>
      </div>
    </footer>
  );
}
