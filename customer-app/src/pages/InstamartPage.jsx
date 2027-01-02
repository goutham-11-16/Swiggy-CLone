import { useEffect, useMemo, useState } from 'react';
import {
  ChevronRight,
  Search,
  Bookmark,
  ClipboardList,
  ShoppingBasket,
  Minus,
  Plus,
  MapPin,
  Sparkles,
  AlertCircle,
  Star,
  Lock,
  Heart,
  X,
} from 'lucide-react';
import {
  INSTAMART_CATEGORIES,
  INSTAMART_CATEGORY_GROUPS,
  INSTAMART_PRODUCTS,
  INSTAMART_QUICK_PILLS,
  INSTAMART_SEARCH_PLACEHOLDERS,
} from '../data/ecosystemData';
import { useLocationContext } from '../context/LocationContext';
import { useFestivalTheme } from '../context/ThemeContext';
import { useInstamartCart } from '../context/InstamartCartContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/format';
import ServiceSwitcher from '../components/ServiceSwitcher';
import './InstamartPage.css';

function QtyControl({ qty, onAdd, onInc, onDec, variant = 'outline', label = 'ADD' }) {
  if (qty === 0) {
    return (
      <button type="button" className={`im-btn-${variant}`} onClick={onAdd} aria-label={label}>
        {variant === 'fab' ? <Plus size={18} strokeWidth={2.8} /> : label}
      </button>
    );
  }
  return (
    <div className="im-qty-pill" role="group" aria-label="Quantity control">
      <button type="button" onClick={onDec} aria-label="Decrease quantity">
        <Minus size={14} strokeWidth={2.5} />
      </button>
      <span>{qty}</span>
      <button type="button" onClick={onInc} aria-label="Increase quantity">
        <Plus size={14} strokeWidth={2.5} />
      </button>
    </div>
  );
}

export default function InstamartPage({ onOpenLocation, onOpenThemes }) {
  const { location } = useLocationContext();
  const { activeTheme } = useFestivalTheme();
  const { summary, addProduct, updateQty, getQty, setIsOpen } = useInstamartCart();
  const { addToast } = useToast();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [savedIds, setSavedIds] = useState({});
  const [savedOnly, setSavedOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);

  // Realistic brief skeleton loading when switching locations
  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 320);
    return () => clearTimeout(t);
  }, [location?.id]);

  // Cycle animated placeholder like real Instamart reference screenshots
  useEffect(() => {
    const id = setInterval(() => {
      setPlaceholderIdx((i) => (i + 1) % INSTAMART_SEARCH_PLACEHOLDERS.length);
    }, 3200);
    return () => clearInterval(id);
  }, []);

  const oneRupeeItems = useMemo(() => INSTAMART_PRODUCTS.filter((p) => p.section === 'oneRupee'), []);
  const mostShopped = useMemo(() => INSTAMART_PRODUCTS.filter((p) => p.section === 'mostShopped'), []);
  const freshEveryday = useMemo(() => INSTAMART_PRODUCTS.filter((p) => p.section === 'freshEveryday'), []);
  const farmToDoor = useMemo(() => INSTAMART_PRODUCTS.filter((p) => p.section === 'farmToDoor'), []);
  const bestPrices = useMemo(() => INSTAMART_PRODUCTS.filter((p) => p.section === 'bestPrices'), []);
  const pantryPicks = useMemo(() => INSTAMART_PRODUCTS.filter((p) => p.section === 'pantry'), []);

  const filteredProducts = useMemo(() => {
    const list = INSTAMART_PRODUCTS.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (savedOnly && !savedIds[p.id]) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          (p.brand || '').toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tag.toLowerCase().includes(q)
        );
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'bestselling':
        sorted.sort((a, b) => Number(b.bestselling) - Number(a.bestselling) || (b.popularity || 0) - (a.popularity || 0));
        break;
      case 'priceLow':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'priceHigh':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'discount':
        sorted.sort((a, b) => {
          const dA = a.discountPercent ?? Math.round(((a.mrp - a.price) / a.mrp) * 100);
          const dB = b.discountPercent ?? Math.round(((b.mrp - b.price) / b.mrp) * 100);
          return dB - dA;
        });
        break;
      case 'category':
        sorted.sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
        break;
      default:
        sorted.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
    }
    return sorted;
  }, [category, query, savedOnly, savedIds, sortBy]);

  const unavailable = !location.instamartAvailable;
  const isFiltering = Boolean(query.trim()) || category !== 'all' || savedOnly;
  const freeDeliveryThreshold = 99;
  const freeDeliveryRemaining = Math.max(0, freeDeliveryThreshold - summary.total);

  function handleAdd(product) {
    if (unavailable) {
      addToast(`Instamart is coming soon to ${location.cityName}. Switch city to order.`, 'info');
      return;
    }
    addProduct(product);
    addToast(`Added ${product.name} to cart`, 'success', 1600);
  }

  function toggleBookmark(id) {
    setSavedIds((prev) => {
      const next = !prev[id];
      addToast(next ? 'Saved to your Instamart list' : 'Removed from saved list', 'info', 1500);
      return { ...prev, [id]: next };
    });
  }

  function scrollToCatalog(catId = 'all') {
    setCategory(catId);
    setTimeout(() => {
      document.getElementById('im-catalog-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }

  return (
    <div className="im-page">
      {/* Top Mint Header matching Instamart reference screenshots */}
      <section className="im-header">
        <div className="container im-header-inner">
          <div className="im-topbar">
            <button type="button" className="im-eta-loc-btn" onClick={onOpenLocation}>
              <strong className="im-eta-headline">
                {unavailable ? 'Coming Soon' : `${location.instamartEtaMins || 6} Mins`}
                <ChevronRight size={20} />
              </strong>
              <span className="im-eta-sub">
                To {location.label}: {location.area}
              </span>
            </button>

            <div className="im-topbar-right">
              <button type="button" className="occasion-chip" onClick={onOpenThemes} title="Change festival theme">
                <Sparkles size={13} />
                <span>{activeTheme.badge}</span>
              </button>
              <button
                type="button"
                className="im-icon-circle"
                onClick={() => setIsOpen(true)}
                aria-label="Open Instamart cart"
              >
                <ShoppingBasket size={19} />
                {summary.itemCount > 0 && <span className="im-mini-badge">{summary.itemCount}</span>}
              </button>
            </div>
          </div>

          <div className="festive-switcher-row">
            <ServiceSwitcher active="instamart" variant="light" />
          </div>

          {/* Search bar + Saved list button */}
          <div className="im-search-row">
            <div className="im-search-box">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={INSTAMART_SEARCH_PLACEHOLDERS[placeholderIdx]}
                aria-label="Search groceries"
              />
              {query ? (
                <button type="button" className="im-clear-btn" onClick={() => setQuery('')} aria-label="Clear search">
                  <X size={16} />
                </button>
              ) : (
                <Search size={19} className="im-search-icon" />
              )}
              <span className="im-search-divider" />
              <ClipboardList size={19} className="im-list-icon" />
            </div>

            <button
              type="button"
              className={`im-saved-btn ${savedOnly ? 'active' : ''}`}
              onClick={() => setSavedOnly((v) => !v)}
              aria-pressed={savedOnly}
              aria-label="Filter saved items"
              title="View bookmarked items"
            >
              <Bookmark size={19} fill={savedOnly ? '#0d9488' : 'none'} />
            </button>
          </div>
        </div>
      </section>

      <div className="container im-body">
        {/* Service Availability / Dynamic Festival Strip */}
        {unavailable ? (
          <div className="im-unavailable-banner">
            <AlertCircle size={20} />
            <div>
              <strong>Express delivery expanding soon to {location.cityName}</strong>
              <p>Browse our catalog below or switch to Bengaluru, Tirupati, Chennai, Hyderabad, or Mumbai for instant delivery.</p>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenLocation}>
              <MapPin size={14} /> Change Area
            </button>
          </div>
        ) : (
          <div className="im-festival-strip" style={{ background: activeTheme.heroBannerBg }}>
            <span className="im-fest-emoji">{activeTheme.emoji}</span>
            <div>
              <strong>{activeTheme.label} Specials</strong>
              <p>{activeTheme.instamartNote}</p>
            </div>
            <button type="button" className="im-fest-cta" onClick={() => scrollToCatalog('all')}>
              Shop Deals
            </button>
          </div>
        )}

        {loading ? (
          <div className="im-skeleton-wrap">
            <div className="skeleton" style={{ height: 260, borderRadius: 24 }} />
            <div className="im-skeleton-row">
              <div className="skeleton" style={{ height: 180, borderRadius: 18 }} />
              <div className="skeleton" style={{ height: 180, borderRadius: 18 }} />
              <div className="skeleton" style={{ height: 180, borderRadius: 18 }} />
              <div className="skeleton" style={{ height: 180, borderRadius: 18 }} />
            </div>
          </div>
        ) : (
          <>
            {/* Hide big showcase carousel when actively searching/filtering */}
            {!isFiltering && (
              <>
                {/* Horizontal Promo Deal Cards Carousel matching reference screenshots */}
                <section className="im-deals-carousel no-scrollbar" aria-label="Featured Instamart deals">
                  {/* Card 1: ₹1 Store (Lavender) */}
                  <div className="im-deal-card lavender">
                    <div className="im-dc-head">
                      <span className="im-rupee-pill">₹1 Store</span>
                      <p>Shop for ₹99 to get 1 item at ₹1</p>
                    </div>
                    <div className="im-dc-items">
                      {oneRupeeItems.map((item) => (
                        <div key={item.id} className="im-dc-row">
                          <img src={item.image} alt={item.name} />
                          <div className="im-dc-meta">
                            <strong>{item.name}</strong>
                            <span>{item.unit}</span>
                          </div>
                          <QtyControl
                            qty={getQty(item.id)}
                            label="Select"
                            onAdd={() => handleAdd(item)}
                            onInc={() => updateQty(item.id, 1)}
                            onDec={() => updateQty(item.id, -1)}
                          />
                          <div className="im-dc-price">
                            <s>{formatCurrency(item.mrp)}</s>
                            <b>{formatCurrency(item.price)}</b>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button type="button" className="im-dc-foot-link" onClick={() => scrollToCatalog('fruits-veg')}>
                      See all <ChevronRight size={15} />
                    </button>
                  </div>

                  {/* Card 2: Dynamic Festival / Finale Sale 2x2 Card (Plum/Theme) */}
                  <div className="im-deal-card sale-dark" style={{ background: activeTheme.headerGradient }}>
                    <div className="im-sale-title">
                      <span className="im-sale-badge">{activeTheme.badge}</span>
                      <h3>{activeTheme.id === 'default' ? 'MEGA GROCERY SALE' : `${activeTheme.label.toUpperCase()} SALE`}</h3>
                    </div>
                    <div className="im-sale-grid">
                      <button type="button" className="im-sale-tile" onClick={() => scrollToCatalog('fruits-veg')}>
                        <strong>Fresh Produce</strong>
                        <img src="/images/instamart/vegetables/tomato.jpg" alt="Fresh Produce" />
                        <span>₹1 STORE</span>
                      </button>
                      <button type="button" className="im-sale-tile" onClick={() => scrollToCatalog('personal-care')}>
                        <strong>Personal Care</strong>
                        <img src="/images/instamart/personal-care/skincare-serum.jpg" alt="Personal Care" />
                        <span>UP TO 29% OFF</span>
                      </button>
                      <button type="button" className="im-sale-tile" onClick={() => scrollToCatalog('snacks')}>
                        <strong>Snacks &amp; Biscuits</strong>
                        <img src="/images/instamart/snacks/oreo-cookies.jpg" alt="Snacks & Biscuits" />
                        <span>STARTS AT ₹32</span>
                      </button>
                      <button type="button" className="im-sale-tile" onClick={() => scrollToCatalog('chocolates')}>
                        <strong>Chocolates</strong>
                        <img src="/images/instamart/snacks/chocolate-bar.jpg" alt="Chocolates" />
                        <span>UP TO 23% OFF</span>
                      </button>
                    </div>
                    <button type="button" className="im-dc-foot-link light" onClick={() => scrollToCatalog('all')}>
                      See all »
                    </button>
                  </div>

                  {/* Card 3: Most Shopped Near You (Mint) */}
                  <div className="im-deal-card mint">
                    <div className="im-dc-head">
                      <div>
                        <h3>Most shopped near you</h3>
                        <p>Popular in {location.label}</p>
                      </div>
                      <span className="im-dc-emoji" aria-hidden="true">🛍️</span>
                    </div>
                    <div className="im-dc-items">
                      {mostShopped.map((item) => (
                        <div key={item.id} className="im-dc-row">
                          <img src={item.image} alt={item.name} />
                          <div className="im-dc-meta">
                            <strong>{item.name}</strong>
                            <span>{item.unit}</span>
                          </div>
                          <QtyControl
                            qty={getQty(item.id)}
                            onAdd={() => handleAdd(item)}
                            onInc={() => updateQty(item.id, 1)}
                            onDec={() => updateQty(item.id, -1)}
                          />
                          <div className="im-dc-price">
                            <s>{formatCurrency(item.mrp)}</s>
                            <b>{formatCurrency(item.price)}</b>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button type="button" className="im-dc-foot-link" onClick={() => scrollToCatalog('all')}>
                      See all <ChevronRight size={15} />
                    </button>
                  </div>

                  {/* Card 4: FRESH EVERYDAY (Aqua Cyan) */}
                  <div className="im-deal-card aqua">
                    <div className="im-dc-head">
                      <div>
                        <h3>FRESH EVERYDAY</h3>
                        <p>Dairy, eggs &amp; morning staples</p>
                      </div>
                      <span className="im-dc-emoji" aria-hidden="true">🥛</span>
                    </div>
                    <div className="im-dc-items">
                      {freshEveryday.map((item) => (
                        <div key={item.id} className="im-dc-row">
                          <img src={item.image} alt={item.name} />
                          <div className="im-dc-meta">
                            <strong>{item.name}</strong>
                            <span>{item.unit}</span>
                          </div>
                          <QtyControl
                            qty={getQty(item.id)}
                            onAdd={() => handleAdd(item)}
                            onInc={() => updateQty(item.id, 1)}
                            onDec={() => updateQty(item.id, -1)}
                          />
                          <div className="im-dc-price">
                            <s>{formatCurrency(item.mrp)}</s>
                            <b>{formatCurrency(item.price)}</b>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button type="button" className="im-dc-foot-link" onClick={() => scrollToCatalog('dairy')}>
                      See all <ChevronRight size={15} />
                    </button>
                  </div>

                  {/* Card 5: OFFERS CURATED FOR YOU (Soft Lilac 2x2) */}
                  <div className="im-deal-card lilac">
                    <div className="im-curated-head">
                      <h3>OFFERS CURATED FOR YOU</h3>
                    </div>
                    <div className="im-curated-grid">
                      <button type="button" className="im-curated-tile" onClick={() => scrollToCatalog('fruits-veg')}>
                        <strong>Lowest prices</strong>
                        <span>Fruits &amp; veggies</span>
                        <img src="/images/instamart/fruits/banana.jpg" alt="Fresh Fruits" />
                      </button>
                      <button type="button" className="im-curated-tile" onClick={() => scrollToCatalog('snacks')}>
                        <strong>Biscuits &amp; Chips</strong>
                        <span>On bestsellers</span>
                        <img src="/images/instamart/snacks/potato-chips.jpg" alt="Potato Chips" />
                      </button>
                      <button type="button" className="im-curated-tile" onClick={() => scrollToCatalog('fruits-veg')}>
                        <strong>Mandi Bazaar</strong>
                        <span>STARTS AT ₹1</span>
                        <img src="/images/instamart/vegetables/cauliflower.jpg" alt="Cauliflower" />
                      </button>
                      <button type="button" className="im-curated-tile" onClick={() => scrollToCatalog('dairy')}>
                        <strong>Daily Dairy</strong>
                        <span>Milk &amp; eggs</span>
                        <img src="/images/instamart/dairy/white-eggs.jpg" alt="Farm Fresh Eggs" />
                      </button>
                    </div>
                    <button type="button" className="im-dc-foot-link" onClick={() => scrollToCatalog('all')}>
                      Check out more offers »
                    </button>
                  </div>
                </section>

                {/* Quick Shortcut Pills matching reference */}
                <div className="im-quick-pills no-scrollbar">
                  {INSTAMART_QUICK_PILLS.map((pill) => (
                    <button
                      key={pill.id}
                      type="button"
                      className={`im-qp-card ${category === pill.category ? 'active' : ''}`}
                      onClick={() => scrollToCatalog(pill.category)}
                    >
                      <span className={`im-qp-box ${pill.green ? 'green' : ''}`}>
                        <span className="im-qp-emoji">{pill.emoji}</span>
                        {pill.badge && <span className="im-qp-sale">{pill.badge}</span>}
                      </span>
                      <span className="im-qp-label">{pill.label}</span>
                    </button>
                  ))}
                </div>

                {/* Farm to Door Carousel matching reference */}
                <section className="im-section">
                  <div className="im-sec-head">
                    <h2>Farm to Door</h2>
                    <button type="button" className="im-see-all" onClick={() => scrollToCatalog('fruits-veg')}>
                      See All <ChevronRight size={16} />
                    </button>
                  </div>
                  <div className="im-h-scroll no-scrollbar">
                    {farmToDoor.map((item) => {
                      const qty = getQty(item.id);
                      const offPct = Math.round(((item.mrp - item.price) / item.mrp) * 100);
                      return (
                        <article key={item.id} className="im-farm-card">
                          <div className="im-farm-media" style={{ background: item.bg }}>
                            <img src={item.image} alt={item.name} loading="lazy" />
                            <button
                              type="button"
                              className="im-bookmark-tag"
                              onClick={() => toggleBookmark(item.id)}
                              aria-label="Save item"
                            >
                              <Bookmark size={14} fill={savedIds[item.id] ? '#2563eb' : '#fff'} color={savedIds[item.id] ? '#2563eb' : '#64748b'} />
                            </button>
                            <span className="im-veg-corner">
                              <span className="diet-indicator" />
                            </span>
                            <div className="im-fab-pos">
                              <QtyControl
                                variant="fab"
                                qty={qty}
                                onAdd={() => handleAdd(item)}
                                onInc={() => updateQty(item.id, 1)}
                                onDec={() => updateQty(item.id, -1)}
                              />
                            </div>
                          </div>
                          <span className="im-unit-chip">{item.unit}</span>
                          <div className="im-farm-prices">
                            <strong>{formatCurrency(item.price)}</strong>
                            <s>{formatCurrency(item.mrp)}</s>
                          </div>
                          <span className="im-off-green">{offPct}% OFF</span>
                          <h3>{item.name}</h3>
                          <span className="im-eta-tiny">{location.instamartEtaMins || 9} MINS</span>
                        </article>
                      );
                    })}
                  </div>
                </section>

                {/* Grouped Category Grids matching reference screenshots */}
                {INSTAMART_CATEGORY_GROUPS.map((group) => (
                  <section key={group.id} className="im-section">
                    <h2 className="im-section-title">{group.title}</h2>
                    <div className="im-group-grid">
                      {group.items.map((tile) => (
                        <button
                          key={tile.id + tile.name}
                          type="button"
                          className="im-group-tile"
                          onClick={() => scrollToCatalog(tile.filterCat || tile.id)}
                        >
                          <div className="im-group-img" style={{ background: tile.bg }}>
                            <img src={tile.image} alt={tile.name} loading="lazy" />
                          </div>
                          <span>{tile.name}</span>
                        </button>
                      ))}
                    </div>
                  </section>
                ))}

                {/* BEST PRICES, ALWAYS! Magenta highlight strip */}
                <section className="im-section">
                  <h2 className="im-magenta-heading">✦ BEST PRICES, ALWAYS! ✦</h2>
                  <div className="im-best-row no-scrollbar">
                    {bestPrices.map((item) => {
                      const saveAmt = item.mrp - item.price;
                      const offPct = Math.round((saveAmt / item.mrp) * 100);
                      return (
                        <article key={item.id} className="im-best-card">
                          <div className="im-best-top">
                            <span className="im-best-off">{offPct}% OFF</span>
                            <strong>SAVE {formatCurrency(saveAmt)}</strong>
                            <img src={item.image} alt={item.name} loading="lazy" />
                          </div>
                          <div className="im-best-foot">
                            <div>
                              <b>{formatCurrency(item.price)}</b>
                              <s>{formatCurrency(item.mrp)}</s>
                            </div>
                            <QtyControl
                              qty={getQty(item.id)}
                              onAdd={() => handleAdd(item)}
                              onInc={() => updateQty(item.id, 1)}
                              onDec={() => updateQty(item.id, -1)}
                            />
                          </div>
                          <p className="im-best-name">{item.name}</p>
                        </article>
                      );
                    })}
                  </div>
                </section>

                {/* Regional Pantry Picks with Green Lock Price */}
                <section className="im-section">
                  <div className="im-sec-head">
                    <h2>Regional pantry picks</h2>
                    <button type="button" className="im-see-all" onClick={() => scrollToCatalog('grains')}>
                      See All <ChevronRight size={16} />
                    </button>
                  </div>
                  <div className="im-h-scroll no-scrollbar">
                    {pantryPicks.map((item) => {
                      const offPct = Math.round(((item.mrp - item.price) / item.mrp) * 100);
                      return (
                        <article key={item.id} className="im-farm-card pantry">
                          <div className="im-farm-media" style={{ background: item.bg }}>
                            <img src={item.image} alt={item.name} loading="lazy" />
                            <span className="im-tag-top">{item.tag}</span>
                            <div className="im-fab-pos">
                              <QtyControl
                                variant="fab"
                                qty={getQty(item.id)}
                                onAdd={() => handleAdd(item)}
                                onInc={() => updateQty(item.id, 1)}
                                onDec={() => updateQty(item.id, -1)}
                              />
                            </div>
                          </div>
                          <span className="im-unit-chip">{item.unit}</span>
                          <div className="im-lock-row">
                            <strong>{formatCurrency(item.price)}</strong>
                            {item.lockPrice && (
                              <span className="im-lock-pill">
                                <Lock size={10} /> {formatCurrency(item.lockPrice)}
                              </span>
                            )}
                          </div>
                          <span className="im-off-green">{offPct}% OFF</span>
                          <h3>{item.name}</h3>
                          <span className="im-rating-tiny">
                            <Star size={11} fill="#16a34a" color="#16a34a" /> {item.rating} ({item.votes}) · {location.instamartEtaMins || 9} MINS
                          </span>
                        </article>
                      );
                    })}
                  </div>
                </section>
              </>
            )}

            {/* Filterable Full Catalog Section */}
            <section className="im-section" id="im-catalog-section">
              <div className="im-sec-head" style={{ flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <h2>
                    {savedOnly
                      ? 'Your Saved Essentials'
                      : category === 'all'
                        ? 'All Groceries & Essentials'
                        : INSTAMART_CATEGORIES.find((c) => c.id === category)?.name}
                  </h2>
                  <span className="im-count-text">{filteredProducts.length} items</span>
                </div>
                <div className="filter-sort-wrap" style={{ marginLeft: 'auto' }}>
                  <label htmlFor="im-sort" className="sort-label">Sort:</label>
                  <select
                    id="im-sort"
                    className="filter-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="popular">Popular</option>
                    <option value="priceLow">Price: Low to High</option>
                    <option value="priceHigh">Price: High to Low</option>
                    <option value="discount">Highest Discount</option>
                    <option value="category">Category-wise</option>
                  </select>
                </div>
              </div>

              <div className="im-filter-pills no-scrollbar">
                {INSTAMART_CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`im-filter-chip ${category === c.id ? 'active' : ''}`}
                    onClick={() => setCategory(c.id)}
                  >
                    {c.name}
                  </button>
                ))}
              </div>

              {filteredProducts.length === 0 ? (
                <div className="state-card">
                  <h3>No matching groceries</h3>
                  <p>Try another keyword or clear your filters to see all Instamart essentials.</p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setQuery('');
                      setCategory('all');
                      setSavedOnly(false);
                    }}
                  >
                    Show All Items
                  </button>
                </div>
              ) : (
                <div className="im-products-grid">
                  {filteredProducts.map((item) => {
                    const qty = getQty(item.id);
                    const offPct = Math.round(((item.mrp - item.price) / item.mrp) * 100);
                    return (
                      <article key={item.id} className="im-product-card">
                        <div className="im-prod-media" style={{ background: item.bg }}>
                          <img src={item.image} alt={item.name} loading="lazy" />
                          {offPct > 0 && <span className="im-off-pill">{offPct}% OFF</span>}
                          <button
                            type="button"
                            className="im-card-save"
                            onClick={() => toggleBookmark(item.id)}
                            aria-label="Bookmark item"
                          >
                            <Bookmark size={14} fill={savedIds[item.id] ? '#2563eb' : 'none'} />
                          </button>
                        </div>
                        <div className="im-prod-body">
                          <span className="im-prod-tag">{item.brand ? `${item.brand} · ` : ''}{item.tag}</span>
                          <h3>{item.name}</h3>
                          <p className="im-prod-unit">{item.unit}</p>
                          <div className="im-prod-footer">
                            <div className="im-prod-prices">
                              <strong>{formatCurrency(item.price)}</strong>
                              {item.mrp > item.price && <s>{formatCurrency(item.mrp)}</s>}
                            </div>
                            <QtyControl
                              qty={qty}
                              onAdd={() => handleAdd(item)}
                              onInc={() => updateQty(item.id, 1)}
                              onDec={() => updateQty(item.id, -1)}
                            />
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Instamart Footer Signature matching reference */}
            <div className="im-signature">
              <strong className="im-sig-word">instamart</strong>
              <span>
                Crafted with <Heart size={13} fill="#2563eb" color="#2563eb" /> in Bengaluru, India
              </span>
            </div>
          </>
        )}
      </div>

      {/* Free Delivery Progress Strip matching reference screenshot */}
      <div className="im-free-strip">
        {freeDeliveryRemaining > 0 ? (
          <span>
            <strong>FREE DELIVERY</strong> on orders above ₹{freeDeliveryThreshold}
          </span>
        ) : (
          <span>
            🎉 <strong>FREE DELIVERY unlocked!</strong> Place your order now
          </span>
        )}
      </div>

      {/* Vibrant Blue Floating Cart Bar */}
      {summary.itemCount > 0 && (
        <div className="im-float-cart-wrap">
          <div className="container">
            <button type="button" className="im-float-cart" onClick={() => setIsOpen(true)}>
              <div className="im-fc-left">
                <strong>Offers unlocked!</strong>
                {summary.savings > 0 && <span>Saved {formatCurrency(summary.savings)}</span>}
              </div>
              <div className="im-fc-right">
                <div>
                  <strong>CART</strong>
                  <span>{summary.itemCount} {summary.itemCount === 1 ? 'ITEM' : 'ITEMS'}</span>
                </div>
                <ChevronRight size={20} />
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
