import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  MapPin,
  Search,
  Sparkles,
  Star,
  Heart,
  SlidersHorizontal,
  X,
  Percent,
  Menu,
  CalendarCheck,
  ArrowRight,
  Tag,
  Clock,
} from 'lucide-react';
import {
  CITY_COORDINATES,
  DINEOUT_CRAVINGS,
  DINEOUT_MOODS,
  DINEOUT_RESTAURANTS,
  DINEOUT_TYPES,
  calculateDistanceKm,
  getSlotsForDate,
  getUpcomingDates,
} from '../data/dineoutData';
import { useLocationContext } from '../context/LocationContext';
import { useFestivalTheme } from '../context/ThemeContext';
import { useDineoutBookings } from '../context/DineoutBookingContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/format';
import ServiceSwitcher from '../components/ServiceSwitcher';
import './DineoutPage.css';

export default function DineoutPage({ onOpenLocation, onOpenThemes }) {
  const { location } = useLocationContext();
  const { activeTheme } = useFestivalTheme();
  const { bookings } = useDineoutBookings();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [mood, setMood] = useState('all');
  const [cuisineFilter, setCuisineFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [minRating, setMinRating] = useState(0);
  const [maxPrice, setMaxPrice] = useState(2500);
  const [minDiscount, setMinDiscount] = useState(0);
  const [availableTodayOnly, setAvailableTodayOnly] = useState(false);
  const [vegOnly, setVegOnly] = useState(false);
  const [sortBy, setSortBy] = useState('nearest');
  const [filterOpen, setFilterOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [slide, setSlide] = useState(0);
  const [favorites, setFavorites] = useState({});

  const todayIso = useMemo(() => getUpcomingDates(1)[0].iso, []);
  const upcomingCount = useMemo(
    () => bookings.filter((b) => b.status === 'UPCOMING').length,
    [bookings]
  );

  // Enrich prototype restaurants with approximate distances from selected city coordinates
  const cityRestaurants = useMemo(() => {
    const cityCenter = CITY_COORDINATES[location.cityId] || CITY_COORDINATES.bengaluru;
    return DINEOUT_RESTAURANTS.filter(
      (r) => !r.cities || r.cities.includes(location.cityId)
    ).map((r) => {
      const distKm = calculateDistanceKm(
        cityCenter.lat,
        cityCenter.lng,
        cityCenter.lat + (r.offsetLat || 0.008),
        cityCenter.lng + (r.offsetLng || 0.008)
      );
      const todaySlots = getSlotsForDate(r, todayIso).filter((s) => s.available);
      return { ...r, distanceKm: distKm, todaySlots };
    });
  }, [location.cityId, todayIso]);

  const allCuisines = useMemo(() => {
    const set = new Set();
    DINEOUT_RESTAURANTS.forEach((r) => r.cuisines.forEach((c) => set.add(c)));
    return Array.from(set).sort();
  }, []);

  const filtered = useMemo(() => {
    const list = cityRestaurants.filter((r) => {
      if (mood !== 'all' && !r.moods.includes(mood)) return false;
      if (cuisineFilter && !r.cuisines.some((c) => c.toLowerCase().includes(cuisineFilter.toLowerCase()))) {
        return false;
      }
      if (typeFilter !== 'All' && r.restaurantType !== typeFilter) return false;
      if (minRating > 0 && r.rating < minRating) return false;
      if (r.costForTwo > maxPrice) return false;
      if (minDiscount > 0 && r.discountPercent < minDiscount) return false;
      if (availableTodayOnly && r.todaySlots.length === 0) return false;
      if (vegOnly && !r.isVegOnly) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return (
          r.name.toLowerCase().includes(q) ||
          r.locality.toLowerCase().includes(q) ||
          r.address.toLowerCase().includes(q) ||
          r.restaurantType.toLowerCase().includes(q) ||
          r.cuisines.some((c) => c.toLowerCase().includes(q))
        );
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'discount':
        sorted.sort((a, b) => b.discountPercent - a.discountPercent);
        break;
      case 'costLow':
        sorted.sort((a, b) => a.costForTwo - b.costForTwo);
        break;
      case 'costHigh':
        sorted.sort((a, b) => b.costForTwo - a.costForTwo);
        break;
      default:
        sorted.sort((a, b) => a.distanceKm - b.distanceKm);
    }
    return sorted;
  }, [cityRestaurants, mood, cuisineFilter, typeFilter, minRating, maxPrice, minDiscount, availableTodayOnly, vegOnly, query, sortBy]);

  const spotlight = useMemo(() => cityRestaurants.filter((r) => r.isSpotlight), [cityRestaurants]);
  const mostBooked = useMemo(() => cityRestaurants.filter((r) => r.isMostBooked).slice(0, 4), [cityRestaurants]);
  const sponsored = useMemo(() => cityRestaurants.filter((r) => r.isSponsored), [cityRestaurants]);

  const heroSlides = useMemo(
    () => [
      {
        id: 'celebration',
        title: activeTheme.id === 'newyear' ? 'Cheers To 2027' : activeTheme.dineoutTitle,
        subtitle:
          activeTheme.id === 'newyear'
            ? 'Start it on a delicious note at top spots'
            : activeTheme.dineoutSubtitle,
        image: '/images/dineout/hero/cheers-2027.jpg',
        bg: activeTheme.dineoutBg,
        cta: 'Book a table',
      },
      {
        id: 'rooftop',
        title: `${location.cityName} Dining Carnival`,
        subtitle: `Save up to 40% on dining bills across ${cityRestaurants.length} top spots`,
        image: '/images/dineout/restaurants/modern-bistro.jpg',
        bg: 'linear-gradient(135deg, #172554 0%, #0f172a 100%)',
        cta: 'Explore Offers',
      },
    ],
    [activeTheme, location.cityName, cityRestaurants.length]
  );

  const activeFilterCount =
    (cuisineFilter ? 1 : 0) +
    (typeFilter !== 'All' ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (maxPrice < 2500 ? 1 : 0) +
    (minDiscount > 0 ? 1 : 0) +
    (availableTodayOnly ? 1 : 0) +
    (vegOnly ? 1 : 0);

  function clearAllFilters() {
    setMood('all');
    setCuisineFilter('');
    setTypeFilter('All');
    setMinRating(0);
    setMaxPrice(2500);
    setMinDiscount(0);
    setAvailableTodayOnly(false);
    setVegOnly(false);
    setQuery('');
    setSortBy('nearest');
  }

  function toggleFav(e, id) {
    e.preventDefault();
    e.stopPropagation();
    setFavorites((prev) => {
      const next = !prev[id];
      addToast(next ? 'Saved to Dineout favorites' : 'Removed from favorites', 'info', 1500);
      return { ...prev, [id]: next };
    });
  }

  const activeHero = heroSlides[slide];

  return (
    <div className="do-page">
      <div className="container do-inner">
        {/* Top bar matching Swiggy Dineout mobile reference */}
        <header className="do-topbar">
          <button type="button" className="do-loc-btn" onClick={onOpenLocation} aria-label="Change location">
            <span className="do-loc-title">
              <MapPin size={15} className="pin-accent" />
              <strong>{location.label}</strong>
              <ChevronDown size={15} />
            </span>
            <span className="do-loc-addr">{location.area}</span>
          </button>

          <div className="do-topbar-right">
            <Link to="/dineout/bookings" className="do-bookings-pill">
              <CalendarCheck size={15} />
              <span>Bookings</span>
              {upcomingCount > 0 && <b className="do-bk-dot">{upcomingCount}</b>}
            </Link>

            <button type="button" className="occasion-chip" onClick={onOpenThemes} title="Festival theme">
              <Sparkles size={13} />
              <span>{activeTheme.badge}</span>
            </button>

            <button
              type="button"
              className="do-menu-btn"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle quick menu"
            >
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </header>

        {menuOpen && (
          <div className="festive-quick-menu">
            <Link to="/dineout/bookings" onClick={() => setMenuOpen(false)}>📅 My Bookings ({upcomingCount})</Link>
            <Link to="/" onClick={() => setMenuOpen(false)}>🍔 Food Delivery</Link>
            <Link to="/instamart" onClick={() => setMenuOpen(false)}>🧺 Instamart Grocery</Link>
            <Link to="/orders" onClick={() => setMenuOpen(false)}>📦 Delivery Orders</Link>
            <Link to="/profile" onClick={() => setMenuOpen(false)}>👤 My Profile</Link>
          </div>
        )}

        <div className="festive-switcher-row">
          <ServiceSwitcher active="dineout" variant="obsidian" />
        </div>

        {/* Search Bar matching reference */}
        <div className="do-search-box">
          <Search size={19} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for restaurant, area, vibe..."
            aria-label="Search restaurants by name, locality, cuisine, or category"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Golden Dinecash Strip matching mobile screenshot */}
      <div className="do-dinecash-ribbon">
        <div className="container do-dinecash-inner">
          <span className="do-dc-coin">₹</span>
          <span>Earn flat <strong>20% Dinecash</strong>, on every bill payment</span>
        </div>
      </div>

      <div className="container do-inner do-main-stack">
        {/* Hero Celebration Carousel matching "Cheers To 2027" screenshot */}
        <section className="do-hero-card" style={{ background: activeHero.bg }}>
          <img src={activeHero.image} alt={activeHero.title} className="do-hero-img" />
          <div className="do-hero-scrim" />
          <div className="do-hero-content">
            <span className="do-hero-eyebrow">
              {activeTheme.emoji} {activeTheme.label} · {location.cityName}
            </span>
            <h1>{activeHero.title}</h1>
            <p>{activeHero.subtitle}</p>
            <button
              type="button"
              className="do-book-hero-btn"
              onClick={() => document.getElementById('do-explore')?.scrollIntoView({ behavior: 'smooth' })}
            >
              {activeHero.cta}
            </button>
          </div>
        </section>

        <div className="do-dots" role="tablist" aria-label="Hero slides">
          {heroSlides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={slide === idx}
              className={`do-dot ${slide === idx ? 'active' : ''}`}
              onClick={() => setSlide(idx)}
              aria-label={`Slide ${idx + 1}`}
            />
          ))}
        </div>

        {/* What's your mood today? — 7 DISTINCT restaurant interior images */}
        <section className="do-section">
          <div className="do-sec-head">
            <h2 className="do-section-title">What&apos;s your mood today?</h2>
            {mood !== 'all' && (
              <button type="button" className="do-link-btn" onClick={() => setMood('all')}>
                Reset
              </button>
            )}
          </div>
          <div className="do-moods-scroll no-scrollbar">
            {DINEOUT_MOODS.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`do-mood-card ${mood === m.id ? 'active' : ''}`}
                onClick={() => {
                  setMood(m.id);
                  document.getElementById('do-explore')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <span className="do-mood-label">{m.label}</span>
                <div className="do-mood-img">
                  <img src={m.image} alt={m.label} loading="lazy" />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Promotional Dining Voucher Banner matching "dibs" card */}
        <section className="do-dibs-banner">
          <div className="do-dibs-left">
            <span className="do-dibs-brand">PRE-BOOK</span>
            <h3>Save up to 40% on dining bills in {location.cityName}</h3>
            <span className="do-dibs-pill">DEMO OFFERS · NO BOOKING FEE</span>
          </div>
          <button
            type="button"
            className="do-dibs-cta"
            onClick={() => {
              setMinDiscount(25);
              document.getElementById('do-explore')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            View Offers <ChevronRight size={16} />
          </button>
        </section>

        {/* In the spotlight — horizontal restaurant interior cards */}
        {spotlight.length > 0 && (
          <section className="do-section">
            <h2 className="do-section-title">In the spotlight</h2>
            <div className="do-h-cards no-scrollbar">
              {spotlight.map((r) => (
                <Link key={r.id} to={`/dineout/${r.id}`} className="do-spot-card">
                  <div className="do-spot-media">
                    <img src={r.imageUrl} alt={r.name} loading="lazy" />
                    <button
                      type="button"
                      className="do-heart-btn"
                      onClick={(e) => toggleFav(e, r.id)}
                      aria-label="Favorite restaurant"
                    >
                      <Heart size={15} fill={favorites[r.id] ? '#ef4444' : 'rgba(0,0,0,0.4)'} color="#fff" />
                    </button>
                    <span className="do-rating-green">
                      <Star size={11} fill="currentColor" strokeWidth={0} /> {r.rating.toFixed(1)}
                    </span>
                  </div>
                  <strong>{r.name}</strong>
                  <span className="do-spot-sub">{r.distanceKm} km · {r.locality}</span>
                  <span className="do-spot-offer">
                    <Tag size={11} /> {r.offer}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Fresh & Buzzing — Most booked near you dark grouped list matching screenshot */}
        {mostBooked.length > 0 && (
          <section className="do-section">
            <h2 className="do-section-title">Fresh &amp; Buzzing</h2>
            <div className="do-buzz-card">
              <div className="do-buzz-head">
                <div>
                  <h3>Most booked near you</h3>
                  <p>See {location.cityName}&apos;s favorite tables today</p>
                </div>
                <button
                  type="button"
                  className="do-buzz-arrow"
                  onClick={() => {
                    setSortBy('rating');
                    document.getElementById('do-explore')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  aria-label="Sort by highest rated"
                >
                  <ArrowRight size={18} />
                </button>
              </div>
              <div className="do-buzz-list">
                {mostBooked.map((r) => (
                  <Link key={r.id} to={`/dineout/${r.id}`} className="do-buzz-row">
                    <img src={r.imageUrl} alt={r.name} loading="lazy" />
                    <div className="do-buzz-meta">
                      <strong>{r.name}</strong>
                      <span>
                        <Star size={11} fill="#22c55e" color="#22c55e" /> {r.rating.toFixed(1)} · {r.distanceKm} km · {r.cuisines.join(', ')}
                      </span>
                      <b className="do-buzz-offer">
                        <Tag size={11} /> {r.offer}
                      </b>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Sponsored Picks */}
        {sponsored.length > 0 && (
          <section className="do-section">
            <div className="do-sec-head">
              <h2 className="do-section-title">Recommended picks</h2>
              <button
                type="button"
                className="do-link-btn"
                onClick={() => {
                  setSortBy('discount');
                  document.getElementById('do-explore')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Best Deals →
              </button>
            </div>
            <div className="do-h-cards no-scrollbar">
              {sponsored.map((r) => (
                <Link key={r.id} to={`/dineout/${r.id}`} className="do-spot-card">
                  <div className="do-spot-media">
                    <img src={r.imageUrl} alt={r.name} loading="lazy" />
                    <span className="do-rating-green">
                      <Star size={11} fill="currentColor" strokeWidth={0} /> {r.rating.toFixed(1)}
                    </span>
                  </div>
                  <strong>{r.name}</strong>
                  <span className="do-spot-sub">{r.distanceKm} km · {r.cuisines.slice(0, 2).join(', ')}</span>
                  <span className="do-spot-offer">
                    <Tag size={11} /> {r.offer}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Explore quick cravings circular icons matching screenshot */}
        <section className="do-section">
          <h2 className="do-section-title">Explore quick cravings</h2>
          <div className="do-cravings-scroll no-scrollbar">
            {DINEOUT_CRAVINGS.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`do-craving-btn ${cuisineFilter === c.id ? 'active' : ''}`}
                onClick={() => {
                  setCuisineFilter((prev) => (prev === c.id ? '' : c.id));
                  document.getElementById('do-explore')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <div className="do-craving-circle">
                  <img src={c.image} alt={c.label} loading="lazy" />
                </div>
                <span>{c.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Sticky Filter & Sort Toolbar + Full Restaurant Listings */}
        <section className="do-section" id="do-explore">
          <div className="do-toolbar no-scrollbar" role="toolbar" aria-label="Dineout filters">
            <button
              type="button"
              className={`do-tb-btn ${activeFilterCount > 0 ? 'active' : ''}`}
              onClick={() => setFilterOpen(true)}
            >
              <SlidersHorizontal size={14} /> Filter {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
            </button>

            <select
              className="do-tb-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort restaurants"
            >
              <option value="nearest">Sort: Nearest first</option>
              <option value="rating">Sort: Highest rated</option>
              <option value="discount">Sort: Highest discount</option>
              <option value="costLow">Cost: Low to High</option>
              <option value="costHigh">Cost: High to Low</option>
            </select>

            <button
              type="button"
              className={`do-tb-btn ${availableTodayOnly ? 'active' : ''}`}
              onClick={() => setAvailableTodayOnly((v) => !v)}
            >
              Available Today
            </button>

            <button
              type="button"
              className={`do-tb-btn ${minDiscount >= 20 ? 'active' : ''}`}
              onClick={() => setMinDiscount((v) => (v >= 20 ? 0 : 20))}
            >
              Flat 20%+ Off
            </button>

            <button
              type="button"
              className={`do-tb-btn ${vegOnly ? 'active veg' : ''}`}
              onClick={() => setVegOnly((v) => !v)}
            >
              Pure Veg
            </button>

            <button
              type="button"
              className={`do-tb-btn ${minRating >= 4.5 ? 'active' : ''}`}
              onClick={() => setMinRating((v) => (v >= 4.5 ? 0 : 4.5))}
            >
              Rating 4.5+
            </button>
          </div>

          <div className="do-listings-head">
            <div>
              <h2>{filtered.length} restaurants to explore</h2>
              <p className="do-demo-note">Demo prototype data · approximate distances from {location.cityName}</p>
            </div>
            {(activeFilterCount > 0 || mood !== 'all' || query) && (
              <button type="button" className="do-link-btn" onClick={clearAllFilters}>
                Clear all
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="do-empty">
              <h3>No restaurants match your filters</h3>
              <p>Try clearing filters or switching to another city/area.</p>
              <button type="button" className="btn btn-primary" onClick={clearAllFilters}>
                Show All Restaurants
              </button>
            </div>
          ) : (
            <div className="do-grid">
              {filtered.map((r) => (
                <article
                  key={r.id}
                  className="do-rest-card"
                  onClick={() => navigate(`/dineout/${r.id}`)}
                >
                  <div className="do-rest-media">
                    <img src={r.imageUrl} alt={r.name} loading="lazy" />
                    <button
                      type="button"
                      className="do-heart-btn"
                      onClick={(e) => toggleFav(e, r.id)}
                      aria-label="Favorite restaurant"
                    >
                      <Heart size={16} fill={favorites[r.id] ? '#ef4444' : 'rgba(0,0,0,0.4)'} color="#fff" />
                    </button>
                    <span className="do-offer-ribbon">
                      <Tag size={12} /> {r.offer}
                    </span>
                  </div>

                  <div className="do-rest-body">
                    <div className="do-rest-top">
                      <h3>{r.name}</h3>
                      <span className="do-rating-green">
                        <Star size={11} fill="currentColor" strokeWidth={0} /> {r.rating.toFixed(1)}
                      </span>
                    </div>

                    <p className="do-rest-meta">
                      {r.distanceKm} km, {r.locality} · {r.restaurantType}
                    </p>
                    <p className="do-rest-cuisine">
                      {formatCurrency(r.costForTwo)} for two • {r.cuisines.join(', ')}
                    </p>

                    <div className="do-slots-preview">
                      {r.todaySlots.slice(0, 3).map((s) => (
                        <button
                          key={s.time}
                          type="button"
                          className="do-slot-mini"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/dineout/${r.id}?slot=${encodeURIComponent(s.time)}`);
                          }}
                        >
                          <Clock size={11} /> {s.time}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="do-book-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/dineout/${r.id}`);
                      }}
                    >
                      Book Table
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Floating Exclusive Bill Payment Coupon Bar matching screenshot */}
      <div className="do-coupon-float-wrap">
        <div className="container">
          <div className="do-coupon-bar">
            <span className="do-pct-badge">
              <Percent size={16} />
            </span>
            <div>
              <small>Exclusively for you</small>
              <strong>{location.dineoutCoupon || 'Flat 10% off on your bill payment'}</strong>
            </div>
            <ChevronRight size={19} className="do-coupon-arrow" />
          </div>
        </div>
      </div>

      {/* Advanced Filter Modal */}
      {filterOpen && (
        <div className="modal-backdrop" onClick={() => setFilterOpen(false)} role="dialog" aria-modal="true" aria-label="Filter Dineout restaurants">
          <div className="modal-card do-filter-modal" onClick={(e) => e.stopPropagation()}>
            <div className="do-fm-head">
              <h3>Filters</h3>
              <button type="button" className="do-modal-close static" onClick={() => setFilterOpen(false)} aria-label="Close filters">
                <X size={18} />
              </button>
            </div>

            <div className="do-fm-body">
              <div className="do-fm-group">
                <label>Cuisine</label>
                <div className="do-fm-pills">
                  <button type="button" className={`do-tb-btn ${!cuisineFilter ? 'active' : ''}`} onClick={() => setCuisineFilter('')}>All</button>
                  {allCuisines.map((c) => (
                    <button key={c} type="button" className={`do-tb-btn ${cuisineFilter === c ? 'active' : ''}`} onClick={() => setCuisineFilter(c)}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="do-fm-group">
                <label>Restaurant Type</label>
                <div className="do-fm-pills">
                  {DINEOUT_TYPES.map((t) => (
                    <button key={t} type="button" className={`do-tb-btn ${typeFilter === t ? 'active' : ''}`} onClick={() => setTypeFilter(t)}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="do-fm-group">
                <label>Minimum Rating</label>
                <div className="do-fm-pills">
                  {[0, 4.0, 4.3, 4.5].map((r) => (
                    <button key={r} type="button" className={`do-tb-btn ${minRating === r ? 'active' : ''}`} onClick={() => setMinRating(r)}>
                      {r === 0 ? 'Any' : `${r}+ ★`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="do-fm-group">
                <label htmlFor="do-max-price">Max Cost for Two: <strong>{formatCurrency(maxPrice)}</strong></label>
                <input
                  id="do-max-price"
                  type="range"
                  min={700}
                  max={2500}
                  step={100}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#fc8019' }}
                />
              </div>

              <div className="do-fm-group">
                <label>Minimum Discount</label>
                <div className="do-fm-pills">
                  {[0, 15, 20, 30].map((d) => (
                    <button key={d} type="button" className={`do-tb-btn ${minDiscount === d ? 'active' : ''}`} onClick={() => setMinDiscount(d)}>
                      {d === 0 ? 'Any' : `${d}%+ OFF`}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="do-fm-foot">
              <button type="button" className="btn btn-secondary btn-full" onClick={clearAllFilters}>
                Reset
              </button>
              <button type="button" className="btn btn-primary btn-full" onClick={() => setFilterOpen(false)}>
                Show {filtered.length} Places
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
