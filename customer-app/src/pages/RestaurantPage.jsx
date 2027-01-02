import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  Clock,
  MapPin,
  Search,
  Leaf,
  Award,
  ShoppingBag,
  ArrowRight,
  Tag,
} from 'lucide-react';
import { getRestaurantWithMenu } from '../services/dataService';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/format';
import QuantityControl from '../components/QuantityControl';
import './RestaurantPage.css';

export default function RestaurantPage() {
  const { id } = useParams();
  const { cart, summary, addItem, updateQuantity, getItemQuantity, setIsDrawerOpen } = useCart();
  const { addToast } = useToast();

  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [menuSearch, setMenuSearch] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    window.scrollTo({ top: 0 });

    getRestaurantWithMenu(id).then((res) => {
      if (!cancelled) {
        setRestaurant(res.restaurant);
        setMenu(res.menu || []);
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(menu.map((item) => item.category || 'Recommended')));
    return ['All', ...unique];
  }, [menu]);

  const filteredMenu = useMemo(() => {
    return menu.filter((item) => {
      if (vegOnly && !item.isVeg) return false;
      if (activeCategory !== 'All' && (item.category || 'Recommended') !== activeCategory) {
        return false;
      }
      if (menuSearch.trim()) {
        const q = menuSearch.trim().toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          (item.description || '').toLowerCase().includes(q) ||
          (item.category || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [menu, vegOnly, activeCategory, menuSearch]);

  const groupedMenu = useMemo(() => {
    const groups = new Map();
    filteredMenu.forEach((item) => {
      const cat = item.category || 'Recommended';
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat).push(item);
    });
    return Array.from(groups.entries());
  }, [filteredMenu]);

  function handleAdd(item) {
    if (!restaurant.isOpen) {
      addToast('This restaurant is currently closed.', 'error');
      return;
    }
    const isSameRestaurant = !cart.restaurant || cart.restaurant.id === restaurant.id || cart.items.length === 0;
    addItem(restaurant, item);
    if (isSameRestaurant) {
      addToast(`Added ${item.name} to cart`, 'success', 2000);
    }
  }

  if (loading) {
    return (
      <div className="container section">
        <div className="skeleton" style={{ height: 220, borderRadius: 20, marginBottom: 24 }} />
        <div className="skeleton" style={{ height: 110, borderRadius: 14, marginBottom: 14 }} />
        <div className="skeleton" style={{ height: 110, borderRadius: 14, marginBottom: 14 }} />
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="container section">
        <div className="state-card">
          <h3>Restaurant not found</h3>
          <p>The restaurant you are looking for might have moved or is no longer available.</p>
          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={16} /> Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="restaurant-page">
      <div className="container">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} /> Back to restaurants
        </Link>

        {/* Restaurant Hero Info Card */}
        <div className="rest-hero-card">
          <div className="rest-hero-media">
            <img src={restaurant.imageUrl || '/images/north-indian.jpg'} alt={restaurant.name} />
            {!restaurant.isOpen && (
              <div className="rest-closed-tag">Currently Closed</div>
            )}
          </div>

          <div className="rest-hero-info">
            <div className="rest-hero-top">
              <div>
                <div className="rest-badges-row">
                  {restaurant.isVegOnly && (
                    <span className="pill-tag veg">
                      <Leaf size={12} /> Pure Veg
                    </span>
                  )}
                  {restaurant.badge && !restaurant.isVegOnly && (
                    <span className="pill-tag orange">{restaurant.badge}</span>
                  )}
                </div>
                <h1>{restaurant.name}</h1>
                <p className="rest-hero-cuisine">{restaurant.cuisine.join(', ')}</p>
                <p className="rest-hero-address">
                  <MapPin size={14} /> {restaurant.address}
                </p>
              </div>

              <div className="rest-rating-box">
                <span className="rest-rating-score">
                  <Star size={16} fill="currentColor" strokeWidth={0} />
                  {restaurant.rating.toFixed(1)}
                </span>
                <span className="rest-rating-count">{restaurant.reviewCount || '1K+'} ratings</span>
              </div>
            </div>

            <div className="rest-meta-strip">
              <div className="rest-meta-item">
                <Clock size={16} />
                <span><strong>{restaurant.deliveryTimeMins} mins</strong> delivery</span>
              </div>
              <div className="rest-meta-item">
                <span><strong>{formatCurrency(restaurant.costForTwo)}</strong> for two</span>
              </div>
              {restaurant.offer && (
                <div className="rest-offer-chip">
                  <Tag size={14} /> {restaurant.offer}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Menu Controls */}
        <div className="menu-controls-bar">
          <div className="menu-search-wrap">
            <Search size={17} />
            <input
              type="search"
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              placeholder="Search dishes in menu..."
              aria-label="Search dishes in menu"
            />
          </div>

          <button
            type="button"
            className={`filter-chip ${vegOnly ? 'active veg' : ''}`}
            onClick={() => setVegOnly((v) => !v)}
          >
            <Leaf size={14} /> Veg Only
          </button>
        </div>

        {/* Category Pills */}
        <div className="menu-cat-tabs no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`menu-cat-tab ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu Sections */}
        {groupedMenu.length === 0 ? (
          <div className="state-card">
            <h3>No dishes match your filter</h3>
            <p>Try turning off Veg Only or clearing your search query.</p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setVegOnly(false);
                setMenuSearch('');
                setActiveCategory('All');
              }}
            >
              Show Full Menu
            </button>
          </div>
        ) : (
          <div className="menu-groups">
            {groupedMenu.map(([categoryName, items]) => (
              <section key={categoryName} className="menu-group">
                <h2 className="menu-group-title">
                  {categoryName} <span>({items.length})</span>
                </h2>

                <div className="menu-items-list">
                  {items.map((item) => {
                    const qty = getItemQuantity(item.id);
                    return (
                      <article key={item.id} className="menu-item-card">
                        <div className="menu-item-details">
                          <div className="menu-item-flags">
                            <span className={`diet-indicator ${item.isVeg ? '' : 'nonveg'}`} />
                            {item.bestseller && (
                              <span className="bestseller-flag">
                                <Award size={13} /> Bestseller
                              </span>
                            )}
                          </div>

                          <h3 className="menu-item-name">{item.name}</h3>
                          <p className="menu-item-price">{formatCurrency(item.price)}</p>

                          {item.rating && (
                            <span className="menu-item-rating">
                              <Star size={12} fill="currentColor" strokeWidth={0} /> {item.rating}
                            </span>
                          )}

                          <p className="menu-item-desc">{item.description}</p>
                        </div>

                        <div className="menu-item-action">
                          {item.imageUrl ? (
                            <div className="menu-item-photo">
                              <img src={item.imageUrl} alt={item.name} loading="lazy" />
                            </div>
                          ) : null}
                          <div className={`menu-qty-wrap ${item.imageUrl ? 'floating' : ''}`}>
                            <QuantityControl
                              quantity={qty}
                              disabled={item.isAvailable === false || !restaurant.isOpen}
                              onAdd={() => handleAdd(item)}
                              onIncrement={() => updateQuantity(item.id, 1)}
                              onDecrement={() => updateQuantity(item.id, -1)}
                            />
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {/* Floating Bottom Cart Bar */}
      {summary.itemCount > 0 && (
        <div className="floating-cart-bar-wrap">
          <div className="container">
            <button
              type="button"
              className="floating-cart-bar"
              onClick={() => setIsDrawerOpen(true)}
            >
              <div className="floating-cart-left">
                <ShoppingBag size={19} />
                <span>
                  <strong>{summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'}</strong> | {formatCurrency(summary.subtotal)}
                </span>
              </div>
              <span className="floating-cart-cta">
                View Cart <ArrowRight size={17} />
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
