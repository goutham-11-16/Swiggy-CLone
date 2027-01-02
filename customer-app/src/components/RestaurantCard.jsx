import { Link } from 'react-router-dom';
import { Star, Clock, MapPin } from 'lucide-react';
import { formatCurrency } from '../utils/format';
import './RestaurantCard.css';

export default function RestaurantCard({ restaurant }) {
  const isMidRating = restaurant.rating < 4.2;

  return (
    <Link
      to={`/restaurant/${restaurant.id}`}
      className={`restaurant-card ${restaurant.isOpen ? '' : 'closed'}`}
      aria-label={`View menu for ${restaurant.name}`}
    >
      <div className="restaurant-media">
        <img
          src={restaurant.imageUrl || '/images/north-indian.jpg'}
          alt={restaurant.name}
          loading="lazy"
        />
        <div className="restaurant-media-gradient" />

        {restaurant.badge && (
          <span className={`restaurant-badge ${restaurant.isVegOnly ? 'veg' : ''}`}>
            {restaurant.badge}
          </span>
        )}

        {!restaurant.isOpen && (
          <div className="restaurant-closed-overlay">
            <span>Currently Closed</span>
          </div>
        )}

        {restaurant.offer && restaurant.isOpen && (
          <span className="restaurant-offer">{restaurant.offer}</span>
        )}
      </div>

      <div className="restaurant-body">
        <div className="restaurant-top-row">
          <h3 className="restaurant-name">{restaurant.name}</h3>
          <span className={`rating-badge ${isMidRating ? 'mid' : ''}`}>
            <Star size={12} fill="currentColor" strokeWidth={0} />
            {restaurant.rating.toFixed(1)}
          </span>
        </div>

        <p className="restaurant-cuisine">{restaurant.cuisine.join(', ')}</p>

        <div className="restaurant-meta">
          <span className="meta-pill">
            <Clock size={14} /> {restaurant.deliveryTimeMins} mins
          </span>
          <span className="meta-dot">•</span>
          <span>{formatCurrency(restaurant.costForTwo)} for two</span>
        </div>

        <div className="restaurant-address">
          <MapPin size={13} />
          <span>{restaurant.address}</span>
          {restaurant.distanceKm && <span className="distance-chip">{restaurant.distanceKm} km</span>}
        </div>
      </div>
    </Link>
  );
}
