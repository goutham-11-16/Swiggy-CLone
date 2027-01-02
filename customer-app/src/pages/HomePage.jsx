import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ChevronDown,
  MapPin,
  Search,
  Mic,
  Sparkles,
  ShoppingBag,
  User,
  Menu,
  X,
  Heart,
  Star,
  Clock,
  SlidersHorizontal,
  Zap,
  Tag,
  PartyPopper,
  TrainFront,
  LayoutGrid,
  BadgePercent,
  Leaf,
  Package,
} from 'lucide-react';
import { FOOD_CATEGORIES } from '../data/mockData';
import { FOOD_SUB_TABS, PARTNER_BRANDS } from '../data/ecosystemData';
import { getRestaurants } from '../services/dataService';
import { useLocationContext } from '../context/LocationContext';
import { useFestivalTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import ServiceSwitcher from '../components/ServiceSwitcher';
import CategoryStrip from '../components/CategoryStrip';
import RestaurantCard from '../components/RestaurantCard';
import './HomePage.css';

const SUB_TAB_ICONS = {
  all: LayoutGrid,
  store99: BadgePercent,
  offers: Tag,
  party: PartyPopper,
  bolt: Zap,
  train: TrainFront,
};

export default function HomePage({ searchQuery, onSearchChange, onOpenLocation, onOpenThemes }) {
  const { location } = useLocationContext();
  const { activeTheme } = useFestivalTheme();
  const { user, isAuthenticated } = useAuth();
  const { summary, setIsDrawerOpen } = useCart();
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Interactive controls matching reference screenshots
  const [localSearch, setLocalSearch] = useState(searchQuery || '');
  const [vegOnly, setVegOnly] = useState(false);
  const [subTab, setSubTab] = useState('all');
  const [segment, setSegment] = useState('top'); // 'top' | 'bolt'
  const [activeCuisine, setActiveCuisine] = useState(searchParams.get('cuisine') || '');
  const [rating4Plus, setRating4Plus] = useState(false);
  const [openNowOnly, setOpenNowOnly] = useState(false);
  const [sortBy, setSortBy] = useState('relevance');
  const [favorites, setFavorites] = useState({});
  const [rateDismissed, setRateDismissed] = useState(false);
  const [ratedStars, setRatedStars] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setActiveCuisine(searchParams.get('cuisine') || '');
    const paramSearch = searchParams.get('search');
    if (paramSearch !== null) {
      setLocalSearch(paramSearch);
      onSearchChange?.(paramSearch);
    }
  }, [searchParams, onSearchChange]);

  useEffect(() => {
    setLocalSearch(searchQuery || '');
  }, [searchQuery]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    getRestaurants({
      search: searchQuery || '',
      cuisine: activeCuisine,
      openOnly: openNowOnly,
    })
      .then((res) => {
        if (!cancelled) {
          setRestaurants(res.restaurants || []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Could not load restaurants right now.');
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [searchQuery, activeCuisine, openNowOnly]);

  const filteredRestaurants = useMemo(() => {
    let list = [...restaurants];
    if (vegOnly) list = list.filter((r) => r.isVegOnly);
    if (rating4Plus) list = list.filter((r) => r.rating >= 4.4);
    if (segment === 'bolt' || subTab === 'bolt') list = list.filter((r) => r.deliveryTimeMins <= 26);
    if (subTab === 'store99') list = list.filter((r) => r.costForTwo <= 380);
    if (subTab === 'offers') list = list.filter((r) => Boolean(r.offer));
    if (subTab === 'party') list = list.filter((r) => r.costForTwo >= 380);

    switch (sortBy) {
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'deliveryTime':
        list.sort((a, b) => a.deliveryTimeMins - b.deliveryTimeMins);
        break;
      case 'costLow':
        list.sort((a, b) => a.costForTwo - b.costForTwo);
        break;
      case 'costHigh':
        list.sort((a, b) => b.costForTwo - a.costForTwo);
        break;
      case 'cuisine':
        list.sort((a, b) => (a.cuisine[0] || '').localeCompare(b.cuisine[0] || ''));
        break;
      default:
        list.sort((a, b) => Number(b.isOpen) - Number(a.isOpen) || b.rating - a.rating);
    }
    return list;
  }, [restaurants, vegOnly, rating4Plus, segment, subTab, sortBy]);

  // Exact dish matches when searching Food Delivery (never mixes unrelated grocery/dineout items)
  const matchingDishes = useMemo(() => {
    const q = (searchQuery || '').trim().toLowerCase();
    if (!q) return [];
    const results = [];
    restaurants.forEach((rest) => {
      (rest.menu || []).forEach((item) => {
        if (vegOnly && !item.isVeg) return;
        const match =
          item.name.toLowerCase().includes(q) ||
          (item.category || '').toLowerCase().includes(q) ||
          (item.description || '').toLowerCase().includes(q);
        if (match) {
          results.push({ ...item, restaurantId: rest.id, restaurantName: rest.name, deliveryTimeMins: rest.deliveryTimeMins });
        }
      });
    });
    if (sortBy === 'costLow') results.sort((a, b) => a.price - b.price);
    else if (sortBy === 'costHigh') results.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') results.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return results;
  }, [restaurants, searchQuery, vegOnly, sortBy]);

  const spotlightRestaurants = useMemo(() => {
    const base = segment === 'bolt'
      ? [...restaurants].sort((a, b) => a.deliveryTimeMins - b.deliveryTimeMins)
      : [...restaurants].sort((a, b) => b.rating - a.rating);
    return base.filter((r) => (vegOnly ? r.isVegOnly : true)).slice(0, 4);
  }, [restaurants, segment, vegOnly]);

  const hasFilters =
    Boolean(activeCuisine) || Boolean(searchQuery) || vegOnly || rating4Plus || openNowOnly || subTab !== 'all' || sortBy !== 'relevance';

  function handleSearchSubmit(e) {
    e.preventDefault();
    onSearchChange?.(localSearch.trim());
    document.getElementById('restaurants-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleSelectCategory(cuisine) {
    setActiveCuisine(cuisine);
    const next = new URLSearchParams(searchParams);
    if (cuisine) next.set('cuisine', cuisine);
    else next.delete('cuisine');
    setSearchParams(next, { replace: true });
    document.getElementById('restaurants-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleClearAll() {
    setActiveCuisine('');
    setVegOnly(false);
    setRating4Plus(false);
    setOpenNowOnly(false);
    setSubTab('all');
    setSegment('top');
    setSortBy('relevance');
    setLocalSearch('');
    onSearchChange?.('');
    setSearchParams({}, { replace: true });
  }

  function handleCopyOffer(code) {
    navigator.clipboard?.writeText(code).catch(() => {});
    addToast(`Coupon "${code}" copied! Apply it at checkout.`, 'success');
  }

  function toggleFav(e, id) {
    e.preventDefault();
    e.stopPropagation();
    setFavorites((prev) => {
      const next = !prev[id];
      addToast(next ? 'Saved to favorites!' : 'Removed from favorites', 'info', 1800);
      return { ...prev, [id]: next };
    });
  }

  function handleRate(star) {
    setRatedStars(star);
    addToast(`Thanks for rating ${star} star${star > 1 ? 's' : ''}!`, 'success');
    setTimeout(() => setRateDismissed(true), 700);
  }

  return (
    <div className="food-home" data-theme={activeTheme.id}>
      {/* Festive Top Shell matching reference screenshot */}
      <section className="festive-shell" style={{ background: activeTheme.headerGradient }}>
        {activeTheme.decoration !== 'none' && (
          <div className={`festival-decor decor-${activeTheme.decoration}`} aria-hidden="true" />
        )}

        <div className="container festive-inner">
          {/* Top Bar: Location on left, Theme pill + Sign In + Cart + Menu on right */}
          <header className="festive-topbar">
            <div className="festive-top-left">
              <Link to="/" className="festive-logo-mark" aria-label="Swiggy Home">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 2C7.8 2 4.5 5.2 4.5 9.2c0 4.8 6.4 11.7 7.1 12.4.2.2.6.2.8 0 .7-.7 7.1-7.6 7.1-12.4C19.5 5.2 16.2 2 12 2Z"
                    fill="#ffffff"
                  />
                  <circle cx="12" cy="9.5" r="2.6" fill="#fc8019" />
                </svg>
              </Link>

              <button
                type="button"
                className="festive-loc-btn"
                onClick={onOpenLocation}
                aria-label="Select delivery location"
              >
                <span className="festive-loc-title">
                  <MapPin size={15} className="pin-accent" />
                  <strong>{location.label}</strong>
                  <ChevronDown size={15} />
                </span>
                <span className="festive-loc-addr">{location.area}</span>
              </button>
            </div>

            <div className="festive-top-right">
              <button
                type="button"
                className="occasion-chip"
                onClick={onOpenThemes}
                title="Preview festival & occasion themes"
              >
                <Sparkles size={13} />
                <span>{activeTheme.badge}</span>
              </button>

              <Link to="/orders" className="festive-nav-link desktop-only">
                <Package size={17} />
                <span>Orders</span>
              </Link>

              {isAuthenticated ? (
                <Link to="/profile" className="festive-nav-link desktop-only">
                  <span className="mini-avatar">{user.name?.charAt(0)?.toUpperCase() || 'U'}</span>
                  <span>{user.name?.split(' ')[0]}</span>
                </Link>
              ) : (
                <Link to="/login" className="festive-nav-link desktop-only">
                  <User size={17} />
                  <span>Sign In</span>
                </Link>
              )}

              <button
                type="button"
                className="festive-cart-btn"
                onClick={() => setIsDrawerOpen(true)}
                aria-label={`Open cart with ${summary.itemCount} items`}
              >
                <ShoppingBag size={17} />
                <span className="desktop-only">Cart</span>
                {summary.itemCount > 0 && <span className="cart-count-pill">{summary.itemCount}</span>}
              </button>

              <button
                type="button"
                className="festive-menu-btn"
                onClick={() => setDrawerOpen((v) => !v)}
                aria-label="Open quick menu"
              >
                {drawerOpen ? <X size={19} /> : <Menu size={19} />}
              </button>
            </div>
          </header>

          {drawerOpen && (
            <div className="festive-quick-menu">
              <Link to="/instamart" onClick={() => setDrawerOpen(false)}>🧺 Instamart Grocery</Link>
              <Link to="/dineout" onClick={() => setDrawerOpen(false)}>🍽️ Dineout Table Booking</Link>
              <Link to="/orders" onClick={() => setDrawerOpen(false)}>📦 Orders & Tracking</Link>
              <Link to={isAuthenticated ? '/profile' : '/login'} onClick={() => setDrawerOpen(false)}>
                👤 {isAuthenticated ? `Profile (${user.name})` : 'Login / Sign Up'}
              </Link>
              <button type="button" onClick={() => { setDrawerOpen(false); onOpenThemes?.(); }}>
                🎨 Change Festival Theme
              </button>
            </div>
          )}

          {/* 3-Tab Service Switcher: Food | Instamart | Dineout */}
          <div className="festive-switcher-row">
            <ServiceSwitcher active="food" variant="dark" />
          </div>

          {/* Search bar + VEG Toggle matching reference screenshot */}
          <div className="festive-search-row">
            <form className="festive-search-box" onSubmit={handleSearchSubmit} role="search">
              <Search size={19} className="f-search-icon" />
              <input
                type="search"
                value={localSearch}
                onChange={(e) => {
                  setLocalSearch(e.target.value);
                  onSearchChange?.(e.target.value);
                }}
                placeholder="Try 'Something light to eat'"
                aria-label="Search for restaurants or dishes"
              />
              {localSearch ? (
                <button
                  type="button"
                  className="f-clear-btn"
                  onClick={() => {
                    setLocalSearch('');
                    onSearchChange?.('');
                  }}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              ) : (
                <span className="f-mic-icon" title="Search by dish or restaurant" aria-hidden="true">
                  <Mic size={18} />
                </span>
              )}
            </form>

            <button
              type="button"
              className={`veg-toggle-card ${vegOnly ? 'active' : ''}`}
              onClick={() => setVegOnly((v) => !v)}
              aria-pressed={vegOnly}
              aria-label="Toggle Pure Veg filter"
            >
              <span className="veg-word">VEG</span>
              <span className="veg-switch-track">
                <span className="veg-switch-thumb" />
              </span>
            </button>
          </div>

          {/* Sub-Category Icon Bar (All | 99 Store | Offers | Party | Bolt | Food on Train) */}
          <div className="food-subtabs no-scrollbar" role="tablist" aria-label="Food shortcuts">
            {FOOD_SUB_TABS.map((t) => {
              const Icon = SUB_TAB_ICONS[t.id] || LayoutGrid;
              const active = subTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`food-subtab ${active ? 'active' : ''}`}
                  onClick={() => setSubTab(t.id)}
                >
                  <span className="subtab-icon-wrap">
                    <Icon size={20} />
                    {t.badge && <span className="subtab-bolt-pill">{t.badge}</span>}
                  </span>
                  <span className="subtab-label">{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Dynamic Festival / Occasion Hero Banner */}
          <div className="occasion-hero" style={{ background: activeTheme.heroBannerBg }}>
            <div className="occasion-art left" aria-hidden="true">
              {activeTheme.emoji}
            </div>
            <div className="occasion-copy">
              <span className="occasion-tag">{activeTheme.label} · {location.cityName}</span>
              <h1>{activeTheme.headline}</h1>
              <p>{activeTheme.subtitle}</p>
            </div>
            <div className="occasion-art right" aria-hidden="true">
              <img src="/images/food/pizza/margherita-pizza.jpg" alt="" />
            </div>
          </div>

          {/* 4 Horizontal Promo Deal Cards matching reference */}
          <div className="promo-cards-row no-scrollbar">
            {activeTheme.promoCards.map((card) => (
              <button
                key={card.id}
                type="button"
                className="festive-promo-card"
                style={{ background: card.bg }}
                onClick={() => handleCopyOffer(card.code)}
              >
                <span className="fp-title">{card.title}</span>
                <strong className="fp-big">{card.big}</strong>
                <span className="fp-tag">{card.tag} • {card.code}</span>
              </button>
            ))}
          </div>

          {/* Powered By Brand Circles */}
          <div className="powered-by-row">
            <span className="powered-label">POWERED BY</span>
            <div className="partner-circles">
              {PARTNER_BRANDS.map((b) => (
                <span key={b.id} className="partner-circle" style={{ borderColor: b.color, color: b.color }} title={b.name}>
                  {b.initials}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main White Body matching reference */}
      <section className="home-white-sheet">
        <div className="container">
          {/* Segmented Toggle: TOP RATED | FOOD IN 15 MINS */}
          <div className="segment-toggle-wrap">
            <div className="segment-toggle" role="tablist" aria-label="Quick sort">
              <button
                type="button"
                role="tab"
                aria-selected={segment === 'top'}
                className={`segment-btn ${segment === 'top' ? 'active' : ''}`}
                onClick={() => setSegment('top')}
              >
                TOP RATED
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={segment === 'bolt'}
                className={`segment-btn ${segment === 'bolt' ? 'active' : ''}`}
                onClick={() => setSegment('bolt')}
              >
                FOOD IN 15 MINS
              </button>
            </div>
          </div>

          {/* Horizontal Spotlight Cards matching reference FB Cakes / A2B / Ibaco row */}
          <div className="spotlight-scroll no-scrollbar">
            {spotlightRestaurants.map((r, idx) => (
              <Link key={r.id} to={`/restaurant/${r.id}`} className="spotlight-card">
                <div className="spotlight-media">
                  <img src={r.imageUrl || '/images/north-indian.jpg'} alt={r.name} loading="lazy" />
                  <div className="spotlight-grad" />
                  <button
                    type="button"
                    className={`spot-heart ${favorites[r.id] ? 'liked' : ''}`}
                    onClick={(e) => toggleFav(e, r.id)}
                    aria-label="Save restaurant"
                  >
                    <Heart size={16} fill={favorites[r.id] ? '#ef4444' : 'rgba(0,0,0,0.35)'} />
                  </button>
                  <span className="spot-offer">
                    {idx === 0 ? 'ITEMS AT ₹79' : r.offer || `${r.deliveryTimeMins} MINS`}
                  </span>
                </div>
                <strong className="spot-name">{r.name}</strong>
                <span className="spot-meta">
                  <Star size={12} fill="#16a34a" color="#16a34a" /> {r.rating.toFixed(1)} · <Clock size={12} /> {r.deliveryTimeMins} mins
                </span>
              </Link>
            ))}
          </div>

          {/* Dismissible Rate Your Order Strip matching reference */}
          {!rateDismissed && (
            <div className="rate-order-strip">
              <div className="rate-copy">
                <strong>South Dosa Corner</strong>
                <span>Rate Your Order</span>
              </div>
              <div className="rate-stars" role="group" aria-label="Rate your recent order">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => handleRate(star)}
                    aria-label={`Rate ${star} stars`}
                    className="star-btn"
                  >
                    <Star
                      size={22}
                      fill={star <= ratedStars ? '#fc8019' : 'transparent'}
                      color={star <= ratedStars ? '#fc8019' : '#d1d5db'}
                    />
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="rate-close"
                onClick={() => setRateDismissed(true)}
                aria-label="Dismiss rating prompt"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* Location-aware ecosystem teaser cards for Instamart & Dineout */}
          <div className="ecosystem-teasers">
            <Link to="/instamart" className="eco-card mint">
              <div>
                <span className="eco-pill mint">
                  {location.instamartAvailable ? `INSTAMART · ${location.instamartEtaMins || 6} MINS` : 'INSTAMART · COMING SOON'}
                </span>
                <h3>Fresh groceries &amp; festive essentials</h3>
                <p>{location.instamartBanner}</p>
              </div>
              <span className="eco-cta">Shop →</span>
            </Link>

            <Link to="/dineout" className="eco-card dark">
              <div>
                <span className="eco-pill gold">DINEOUT · {location.cityName.toUpperCase()}</span>
                <h3>{activeTheme.dineoutTitle}</h3>
                <p>{location.dineoutCoupon}</p>
              </div>
              <span className="eco-cta">Book Table →</span>
            </Link>
          </div>
        </div>

        {/* Food Category Carousel */}
        <CategoryStrip
          categories={FOOD_CATEGORIES}
          activeCategory={activeCuisine}
          onSelect={handleSelectCategory}
        />

        {/* All Filterable Restaurants Grid */}
        <section className="section" id="restaurants-section">
          <div className="container">
            <div className="section-header">
              <div>
                <h2 className="section-title">
                  {activeCuisine
                    ? `${activeCuisine} in ${location.label}`
                    : searchQuery
                      ? `Results for "${searchQuery}"`
                      : `Restaurants delivering to ${location.label}`}
                </h2>
                <p className="section-subtitle">
                  {loading
                    ? 'Loading kitchens near you...'
                    : `${filteredRestaurants.length} restaurants · ${location.cityName}`}
                </p>
              </div>

              {hasFilters && (
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleClearAll}>
                  <X size={14} /> Clear filters
                </button>
              )}
            </div>

            <div className="filter-bar no-scrollbar" role="toolbar" aria-label="Restaurant filters">
              <span className="filter-bar-label">
                <SlidersHorizontal size={15} /> Filters
              </span>
              <button
                type="button"
                className={`filter-chip ${vegOnly ? 'active veg' : ''}`}
                onClick={() => setVegOnly((v) => !v)}
              >
                <Leaf size={14} /> Pure Veg
              </button>
              <button
                type="button"
                className={`filter-chip ${rating4Plus ? 'active' : ''}`}
                onClick={() => setRating4Plus((v) => !v)}
              >
                <Star size={14} /> Rating 4.4+
              </button>
              <button
                type="button"
                className={`filter-chip ${openNowOnly ? 'active' : ''}`}
                onClick={() => setOpenNowOnly((v) => !v)}
              >
                Open Now
              </button>
              <div className="filter-sort-wrap">
                <label htmlFor="sort-rest" className="sort-label">Sort:</label>
                <select
                  id="sort-rest"
                  className="filter-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="relevance">Recommended</option>
                  <option value="rating">Highest Rated</option>
                  <option value="deliveryTime">Fastest Delivery</option>
                  <option value="costLow">Price: Low to High</option>
                  <option value="costHigh">Price: High to Low</option>
                </select>
              </div>
            </div>

            {matchingDishes.length > 0 && (
              <div style={{ marginBottom: 26 }}>
                <h3 style={{ fontSize: '1.08rem', fontWeight: 800, marginBottom: 12 }}>
                  Matching Dishes ({matchingDishes.length})
                </h3>
                <div className="spotlight-scroll no-scrollbar">
                  {matchingDishes.map((dish) => (
                    <Link key={`${dish.restaurantId}-${dish.id}`} to={`/restaurant/${dish.restaurantId}`} className="spotlight-card">
                      <div className="spotlight-media">
                        <img src={dish.imageUrl} alt={dish.name} loading="lazy" />
                        <div className="spotlight-grad" />
                        <span className="spot-offer">₹{dish.price}</span>
                      </div>
                      <strong className="spot-name">{dish.name}</strong>
                      <span className="spot-meta">{dish.restaurantName} · {dish.deliveryTimeMins} mins</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {error ? (
              <div className="state-card">
                <h3>Oops! Could not load restaurants</h3>
                <p>{error}</p>
                <button type="button" className="btn btn-primary" onClick={handleClearAll}>
                  Retry
                </button>
              </div>
            ) : loading ? (
              <div className="restaurants-grid">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="restaurant-skeleton">
                    <div className="skeleton skeleton-img" />
                    <div className="skeleton skeleton-line lg" />
                    <div className="skeleton skeleton-line md" />
                  </div>
                ))}
              </div>
            ) : filteredRestaurants.length === 0 ? (
              <div className="state-card">
                <h3>No matching restaurants found</h3>
                <p>Try clearing filters or switching back to &ldquo;All&rdquo;.</p>
                <button type="button" className="btn btn-primary" onClick={handleClearAll}>
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="restaurants-grid">
                {filteredRestaurants.map((restaurant) => (
                  <RestaurantCard key={restaurant.id} restaurant={restaurant} />
                ))}
              </div>
            )}
          </div>
        </section>
      </section>
    </div>
  );
}
