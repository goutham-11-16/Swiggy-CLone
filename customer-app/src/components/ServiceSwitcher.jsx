import { Link } from 'react-router-dom';
import { useLocationContext } from '../context/LocationContext';
import './ServiceSwitcher.css';

export default function ServiceSwitcher({ active = 'food', variant = 'dark' }) {
  const { location } = useLocationContext();
  const etaLabel = location?.instamartAvailable
    ? `${location.instamartEtaMins || 6} mins`
    : 'Soon';

  return (
    <div className={`service-switcher variant-${variant}`} role="tablist" aria-label="Switch Swiggy service">
      <Link
        to="/"
        role="tab"
        aria-selected={active === 'food'}
        className={`service-tab ${active === 'food' ? 'active' : ''}`}
      >
        <span className="service-tab-icon food-icon" aria-hidden="true">
          🍔
        </span>
        <span className="service-tab-label">Food</span>
      </Link>

      <Link
        to="/instamart"
        role="tab"
        aria-selected={active === 'instamart'}
        className={`service-tab ${active === 'instamart' ? 'active' : ''}`}
      >
        <span className="service-tab-icon basket-icon" aria-hidden="true">
          🧺
        </span>
        <span className={`service-eta-pill ${location?.instamartAvailable ? '' : 'soon'}`}>
          {etaLabel}
        </span>
        <span className="service-tab-label">Instamart</span>
      </Link>

      <Link
        to="/dineout"
        role="tab"
        aria-selected={active === 'dineout'}
        className={`service-tab ${active === 'dineout' ? 'active' : ''}`}
      >
        <span className="service-tab-icon dineout-icon" aria-hidden="true">
          🍽️
        </span>
        <span className="service-tab-label">Dineout</span>
      </Link>
    </div>
  );
}
