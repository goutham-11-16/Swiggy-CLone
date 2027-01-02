import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  MapPin,
  Clock,
  Tag,
  Users,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  Utensils,
  MessageSquare,
  Info,
} from 'lucide-react';
import {
  CITY_COORDINATES,
  DINEOUT_RESTAURANTS,
  calculateDistanceKm,
  getSlotsForDate,
  getUpcomingDates,
} from '../data/dineoutData';
import { useLocationContext } from '../context/LocationContext';
import { useDineoutBookings } from '../context/DineoutBookingContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/format';
import './DineoutRestaurantPage.css';

export default function DineoutRestaurantPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { location } = useLocationContext();
  const { createBooking, isDuplicateBooking } = useDineoutBookings();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const restaurant = useMemo(() => {
    const found = DINEOUT_RESTAURANTS.find((r) => r.id === id);
    if (!found) return null;
    const cityCenter = CITY_COORDINATES[location.cityId] || CITY_COORDINATES.bengaluru;
    const distanceKm = calculateDistanceKm(
      cityCenter.lat,
      cityCenter.lng,
      cityCenter.lat + (found.offsetLat || 0.008),
      cityCenter.lng + (found.offsetLng || 0.008)
    );
    return { ...found, distanceKm };
  }, [id, location.cityId]);

  const dates = useMemo(() => getUpcomingDates(7), []);

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [detailTab, setDetailTab] = useState('book'); // 'book' | 'menu' | 'reviews'
  const [guests, setGuests] = useState(2);
  const [selectedDate, setSelectedDate] = useState(dates[0].iso);
  const [selectedSlot, setSelectedSlot] = useState(searchParams.get('slot') || '');
  const [specialRequest, setSpecialRequest] = useState('');
  const [showSummaryStep, setShowSummaryStep] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const slots = useMemo(
    () => (restaurant ? getSlotsForDate(restaurant, selectedDate) : []),
    [restaurant, selectedDate]
  );

  if (!restaurant) {
    return (
      <div className="do-detail-page">
        <div className="container">
          <div className="do-empty">
            <h2>Restaurant not found</h2>
            <p>This Dineout spot may no longer be listed.</p>
            <Link to="/dineout" className="btn btn-primary">Back to Dineout</Link>
          </div>
        </div>
      </div>
    );
  }

  const gallery = restaurant.gallery?.length ? restaurant.gallery : [restaurant.imageUrl];
  const alreadyBookedSelected = selectedSlot && isDuplicateBooking(restaurant.id, selectedDate, selectedSlot);

  function handleReviewBooking() {
    if (!selectedSlot) {
      addToast('Please select an available time slot first.', 'error');
      return;
    }
    if (alreadyBookedSelected) {
      addToast('You already have a reservation for this restaurant, date & time.', 'error');
      return;
    }
    setShowSummaryStep(true);
  }

  function handleConfirmBooking() {
    const result = createBooking({
      restaurant,
      city: location.cityName,
      date: selectedDate,
      slot: selectedSlot,
      guests,
      specialRequest,
    });
    if (result.error) {
      addToast(result.error, 'error');
      return;
    }
    setConfirmedBooking(result.booking);
    addToast(`Table reserved at ${restaurant.name}!`, 'success');
  }

  // Step 7: Confirmation Screen
  if (confirmedBooking) {
    return (
      <div className="do-detail-page">
        <div className="container do-confirm-wrap">
          <div className="do-confirm-card">
            <div className="do-confirm-icon">
              <CheckCircle2 size={44} />
            </div>
            <span className="do-demo-pill">DEMO RESERVATION</span>
            <h1>Table Reserved!</h1>
            <p className="do-confirm-sub">
              Your prototype table booking is saved locally. No real restaurant reservation has been placed.
            </p>

            <div className="do-confirm-ref">
              <span>Booking Reference</span>
              <strong>{confirmedBooking.id}</strong>
            </div>

            <div className="do-confirm-rest">
              <img src={confirmedBooking.restaurantImage} alt={confirmedBooking.restaurantName} />
              <div>
                <h3>{confirmedBooking.restaurantName}</h3>
                <p>{confirmedBooking.locality}, {confirmedBooking.city}</p>
                <span>{confirmedBooking.offer}</span>
              </div>
            </div>

            <div className="do-confirm-grid">
              <div>
                <small>Date</small>
                <strong>{confirmedBooking.date}</strong>
              </div>
              <div>
                <small>Time</small>
                <strong>{confirmedBooking.slot}</strong>
              </div>
              <div>
                <small>Guests</small>
                <strong>{confirmedBooking.guests} {confirmedBooking.guests === 1 ? 'Person' : 'People'}</strong>
              </div>
              <div>
                <small>Booking Fee</small>
                <strong>₹0 (Free)</strong>
              </div>
            </div>

            <div className="do-confirm-actions">
              <Link to="/dineout/bookings" className="btn btn-primary btn-lg btn-full">
                View My Bookings
              </Link>
              <Link to="/dineout" className="btn btn-secondary btn-full">
                Back to Dineout
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="do-detail-page">
      <div className="container">
        <Link to="/dineout" className="do-back-link">
          <ArrowLeft size={16} /> Back to Dineout
        </Link>

        {/* Image Gallery */}
        <section className="do-gallery-card">
          <div className="do-gallery-main">
            <img src={gallery[activePhotoIdx]} alt={restaurant.name} />
            <span className="do-gallery-type">{restaurant.restaurantType}</span>
          </div>
          {gallery.length > 1 && (
            <div className="do-gallery-thumbs no-scrollbar">
              {gallery.map((img, i) => (
                <button
                  key={img + i}
                  type="button"
                  className={`do-thumb ${activePhotoIdx === i ? 'active' : ''}`}
                  onClick={() => setActivePhotoIdx(i)}
                  aria-label={`View photo ${i + 1}`}
                >
                  <img src={img} alt={`${restaurant.name} view ${i + 1}`} />
                </button>
              ))}
            </div>
          )}
        </section>

        <div className="do-detail-layout">
          {/* Left: Info + Tabs */}
          <div className="do-detail-main">
            <div className="do-info-card">
              <div className="do-info-top">
                <div>
                  <h1>{restaurant.name}</h1>
                  <p className="do-info-cuisine">{restaurant.cuisines.join(', ')}</p>
                </div>
                <div className="do-info-rating">
                  <span>
                    <Star size={14} fill="currentColor" strokeWidth={0} /> {restaurant.rating.toFixed(1)}
                  </span>
                  <small>{restaurant.reviewCount} reviews</small>
                </div>
              </div>

              <div className="do-info-meta">
                <span><MapPin size={15} /> {restaurant.address}, {location.cityName} ({restaurant.distanceKm} km)</span>
                <span><Clock size={15} /> {restaurant.openHours}</span>
                <span><Info size={15} /> {formatCurrency(restaurant.costForTwo)} for two (approx.)</span>
              </div>

              <div className="do-info-offer">
                <Tag size={15} />
                <div>
                  <strong>{restaurant.offer}</strong>
                  <span>{restaurant.extraOffer}</span>
                </div>
              </div>

              <div className="do-amenities">
                {restaurant.amenities.map((a) => (
                  <span key={a}>{a}</span>
                ))}
              </div>
            </div>

            {/* Detail Section Tabs */}
            <div className="do-detail-tabs">
              <button
                type="button"
                className={detailTab === 'book' ? 'active' : ''}
                onClick={() => setDetailTab('book')}
              >
                <Calendar size={15} /> Book Table
              </button>
              <button
                type="button"
                className={detailTab === 'menu' ? 'active' : ''}
                onClick={() => setDetailTab('menu')}
              >
                <Utensils size={15} /> Menu ({restaurant.menu.length})
              </button>
              <button
                type="button"
                className={detailTab === 'reviews' ? 'active' : ''}
                onClick={() => setDetailTab('reviews')}
              >
                <MessageSquare size={15} /> Reviews ({restaurant.reviews.length})
              </button>
            </div>

            {detailTab === 'menu' && (
              <div className="do-info-card">
                <div className="do-sec-head">
                  <h2>Dine-In Highlights Menu</h2>
                  <button
                    type="button"
                    className="do-link-btn"
                    onClick={() => navigate(`/restaurant/${restaurant.menuRestaurantId || 'royal-biryani-house'}`)}
                  >
                    Order Delivery →
                  </button>
                </div>
                <div className="do-menu-list">
                  {restaurant.menu.map((item) => (
                    <div key={item.id} className="do-menu-row">
                      <span className={`diet-indicator ${item.isVeg ? '' : 'nonveg'}`} />
                      <div>
                        <strong>{item.name}</strong>
                        <small>{item.category}</small>
                      </div>
                      <b>{formatCurrency(item.price)}</b>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {detailTab === 'reviews' && (
              <div className="do-info-card">
                <h2>Guest Reviews (Sample)</h2>
                <div className="do-reviews-list">
                  {restaurant.reviews.map((rev) => (
                    <div key={rev.author} className="do-review-item">
                      <div className="do-review-top">
                        <strong>{rev.author}</strong>
                        <span className="do-rating-green">
                          <Star size={11} fill="currentColor" strokeWidth={0} /> {rev.rating}.0
                        </span>
                      </div>
                      <p>{rev.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {detailTab === 'book' && !showSummaryStep && (
              <div className="do-info-card do-booking-flow">
                <span className="do-demo-pill">DEMO BOOKING · SAVED LOCALLY</span>
                <h2>Reserve your table</h2>

                {/* Step 3: Number of Guests */}
                <div className="do-step-block">
                  <h3><Users size={16} /> 1. Select Number of Guests</h3>
                  <div className="do-guest-pills">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <button
                        key={n}
                        type="button"
                        className={`do-pill-choice ${guests === n ? 'active' : ''}`}
                        onClick={() => setGuests(n)}
                      >
                        {n} {n === 1 ? 'Person' : 'People'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step 4: Booking Date (future dates only) */}
                <div className="do-step-block">
                  <h3><Calendar size={16} /> 2. Select Booking Date</h3>
                  <div className="do-date-strip no-scrollbar">
                    {dates.map((d) => (
                      <button
                        key={d.iso}
                        type="button"
                        className={`do-date-pill ${selectedDate === d.iso ? 'active' : ''}`}
                        onClick={() => {
                          setSelectedDate(d.iso);
                          setSelectedSlot('');
                        }}
                      >
                        <span>{d.dayName}</span>
                        <strong>{d.dateLabel}</strong>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step 5: Available Time Slots */}
                <div className="do-step-block">
                  <h3><Clock size={16} /> 3. Select Time Slot</h3>
                  <div className="do-slots-grid">
                    {slots.map((s) => {
                      const isDup = isDuplicateBooking(restaurant.id, selectedDate, s.time);
                      const disabled = !s.available || isDup;
                      return (
                        <button
                          key={s.time}
                          type="button"
                          disabled={disabled}
                          className={`do-slot-choice ${selectedSlot === s.time ? 'active' : ''} ${disabled ? 'disabled' : ''}`}
                          onClick={() => setSelectedSlot(s.time)}
                        >
                          <span>{s.time}</span>
                          {isDup && <small>Booked</small>}
                          {!s.available && !isDup && <small>Full</small>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="do-step-block">
                  <label className="form-label" htmlFor="do-req" style={{ color: '#e5e7eb' }}>
                    Special Request (Optional)
                  </label>
                  <input
                    id="do-req"
                    type="text"
                    className="form-input do-dark-input"
                    value={specialRequest}
                    onChange={(e) => setSpecialRequest(e.target.value)}
                    placeholder="Window seat, birthday celebration, quiet corner..."
                  />
                </div>

                <button
                  type="button"
                  className="btn btn-primary btn-lg btn-full"
                  onClick={handleReviewBooking}
                >
                  Continue to Booking Summary
                </button>
              </div>
            )}

            {/* Step 6: Booking Summary */}
            {detailTab === 'book' && showSummaryStep && (
              <div className="do-info-card do-summary-card">
                <span className="do-demo-pill">STEP 6 · REVIEW & CONFIRM</span>
                <h2>Booking Summary</h2>

                <div className="do-confirm-rest">
                  <img src={restaurant.imageUrl} alt={restaurant.name} />
                  <div>
                    <h3>{restaurant.name}</h3>
                    <p>{restaurant.address}, {location.cityName}</p>
                    <span>{restaurant.offer}</span>
                  </div>
                </div>

                <div className="do-confirm-grid">
                  <div>
                    <small>Date</small>
                    <strong>{selectedDate}</strong>
                  </div>
                  <div>
                    <small>Time</small>
                    <strong>{selectedSlot}</strong>
                  </div>
                  <div>
                    <small>Guests</small>
                    <strong>{guests} {guests === 1 ? 'Person' : 'People'}</strong>
                  </div>
                  <div>
                    <small>Booking Fee</small>
                    <strong>₹0 (Free Demo)</strong>
                  </div>
                </div>

                {specialRequest.trim() && (
                  <p className="do-req-preview">Request: &ldquo;{specialRequest.trim()}&rdquo;</p>
                )}

                <div className="do-summary-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-full"
                    onClick={() => setShowSummaryStep(false)}
                  >
                    Modify Selection
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-lg btn-full"
                    onClick={handleConfirmBooking}
                  >
                    Confirm Booking
                  </button>
                </div>

                <p className="do-summary-disclaimer">
                  <ShieldCheck size={14} /> Prototype demo booking — stored in your browser, not sent to a live restaurant.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
