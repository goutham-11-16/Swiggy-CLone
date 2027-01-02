import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Plus,
  Check,
  Tag,
  CreditCard,
  Smartphone,
  Wallet,
  ShoppingBag,
  ShieldCheck,
  ArrowLeft,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrdersContext';
import { useToast } from '../context/ToastContext';
import { PROMO_OFFERS } from '../data/mockData';
import { formatCurrency } from '../utils/format';
import QuantityControl from '../components/QuantityControl';
import './CheckoutPage.css';

const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI (GPay / PhonePe)', icon: Smartphone },
  { id: 'card', label: 'Credit / Debit Card', icon: CreditCard },
  { id: 'cod', label: 'Cash on Delivery', icon: Wallet },
];

export default function CheckoutPage() {
  const { user, isAuthenticated, addresses, addAddress } = useAuth();
  const { cart, summary, updateQuantity, applyCoupon, removeCoupon, clearCart } = useCart();
  const { createOrder } = useOrders();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [selectedAddressId, setSelectedAddressId] = useState(addresses[0]?.id || '');
  const [showNewAddress, setShowNewAddress] = useState(addresses.length === 0);
  const [newLabel, setNewLabel] = useState('Home');
  const [newAddressText, setNewAddressText] = useState('');
  const [newLandmark, setNewLandmark] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [couponInput, setCouponInput] = useState('');
  const [placing, setPlacing] = useState(false);

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) || addresses[0];

  function handleSaveAddress(e) {
    e.preventDefault();
    if (!newAddressText.trim()) {
      addToast('Please enter a full delivery address.', 'error');
      return;
    }
    const saved = addAddress({
      label: newLabel,
      fullAddress: newAddressText.trim(),
      landmark: newLandmark.trim(),
    });
    setSelectedAddressId(saved.id);
    setNewAddressText('');
    setNewLandmark('');
    setShowNewAddress(false);
    addToast('Delivery address saved!', 'success');
  }

  function handleApplyCoupon(offer) {
    if (summary.subtotal < offer.minOrder) {
      addToast(`Add ${formatCurrency(offer.minOrder - summary.subtotal)} more to use ${offer.code}`, 'info');
      return;
    }
    applyCoupon(offer);
    setCouponInput('');
    addToast(`Applied ${offer.code} — saved ${formatCurrency(offer.discount)}!`, 'success');
  }

  function handleManualCoupon(e) {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    const found = PROMO_OFFERS.find((o) => o.code === code);
    if (!found) {
      addToast('Invalid coupon code. Try SWIGGY50, FEAST150, or FREEDEL.', 'error');
      return;
    }
    handleApplyCoupon(found);
  }

  async function handlePlaceOrder() {
    if (!selectedAddress) {
      addToast('Please add or select a delivery address.', 'error');
      setShowNewAddress(true);
      return;
    }

    setPlacing(true);
    try {
      const { order } = await createOrder({
        restaurant: cart.restaurant,
        items: cart.items,
        deliveryAddress: selectedAddress.fullAddress,
        user,
        discount: summary.discount,
      });
      clearCart();
      addToast('Order placed successfully!', 'success');
      navigate(`/orders/${order.id}`);
    } catch {
      addToast('Could not place order. Please try again.', 'error');
    } finally {
      setPlacing(false);
    }
  }

  if (summary.itemCount === 0) {
    return (
      <div className="container section">
        <div className="state-card">
          <div className="state-card-icon">
            <ShoppingBag size={30} />
          </div>
          <h3>Your cart is empty</h3>
          <p>Add delicious dishes from any restaurant to proceed to checkout.</p>
          <Link to="/" className="btn btn-primary">
            Explore Restaurants
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="container">
        <Link to={cart.restaurant ? `/restaurant/${cart.restaurant.id}` : '/'} className="back-link">
          <ArrowLeft size={16} /> Back to menu
        </Link>

        <div className="checkout-heading">
          <h1>Checkout</h1>
          <p>Complete your delivery address and review your order</p>
        </div>

        <div className="checkout-layout">
          {/* Left Column */}
          <div className="checkout-main">
            {/* Auth nudge */}
            {!isAuthenticated && (
              <div className="checkout-banner">
                <div>
                  <strong>Ordering as Guest</strong>
                  <p>Sign in for faster checkout and saved addresses across devices.</p>
                </div>
                <Link to="/login" className="btn btn-secondary btn-sm">
                  Sign In
                </Link>
              </div>
            )}

            {/* Step 1: Delivery Address */}
            <section className="checkout-card">
              <div className="checkout-card-header">
                <span className="step-num">1</span>
                <div>
                  <h2>Delivery Address</h2>
                  <p>Where should we deliver your food?</p>
                </div>
                {!showNewAddress && (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowNewAddress(true)}>
                    <Plus size={15} /> Add New
                  </button>
                )}
              </div>

              <div className="address-grid">
                {addresses.map((addr) => {
                  const active = selectedAddress?.id === addr.id;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      className={`address-option ${active ? 'active' : ''}`}
                      onClick={() => setSelectedAddressId(addr.id)}
                    >
                      <div className="address-option-top">
                        <span className="address-label-chip">
                          <MapPin size={13} /> {addr.label}
                        </span>
                        {active && (
                          <span className="address-check">
                            <Check size={14} strokeWidth={3} />
                          </span>
                        )}
                      </div>
                      <p className="address-full">{addr.fullAddress}</p>
                      {addr.landmark && <span className="address-landmark">Landmark: {addr.landmark}</span>}
                    </button>
                  );
                })}
              </div>

              {showNewAddress && (
                <form className="new-address-form" onSubmit={handleSaveAddress}>
                  <div className="new-address-top">
                    <h4>Add a New Address</h4>
                    {addresses.length > 0 && (
                      <button type="button" className="btn-ghost" onClick={() => setShowNewAddress(false)}>
                        <X size={16} />
                      </button>
                    )}
                  </div>
                  <div className="label-pills">
                    {['Home', 'Work', 'Other'].map((lbl) => (
                      <button
                        key={lbl}
                        type="button"
                        className={`filter-chip ${newLabel === lbl ? 'active' : ''}`}
                        onClick={() => setNewLabel(lbl)}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="addr-full">Full Address *</label>
                    <textarea
                      id="addr-full"
                      className="form-textarea"
                      rows={2}
                      value={newAddressText}
                      onChange={(e) => setNewAddressText(e.target.value)}
                      placeholder="Flat / House No., Building, Street, Area, City, Pincode"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="addr-landmark">Landmark (Optional)</label>
                    <input
                      id="addr-landmark"
                      type="text"
                      className="form-input"
                      value={newLandmark}
                      onChange={(e) => setNewLandmark(e.target.value)}
                      placeholder="Near metro station, park, or temple"
                    />
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary btn-sm">
                      Save & Select Address
                    </button>
                  </div>
                </form>
              )}
            </section>

            {/* Step 2: Payment Method */}
            <section className="checkout-card">
              <div className="checkout-card-header">
                <span className="step-num">2</span>
                <div>
                  <h2>Payment Method</h2>
                  <p>Simulated checkout mode (no real charges)</p>
                </div>
              </div>

              <div className="payment-options">
                {PAYMENT_METHODS.map((pm) => {
                  const Icon = pm.icon;
                  const active = paymentMethod === pm.id;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      className={`payment-option ${active ? 'active' : ''}`}
                      onClick={() => setPaymentMethod(pm.id)}
                    >
                      <Icon size={18} />
                      <span>{pm.label}</span>
                      {active && <Check size={16} className="payment-check" />}
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Column: Order Summary */}
          <aside className="checkout-sidebar">
            <div className="summary-card">
              {cart.restaurant && (
                <div className="summary-rest">
                  <img
                    src={cart.restaurant.imageUrl || '/images/north-indian.jpg'}
                    alt={cart.restaurant.name}
                  />
                  <div>
                    <strong>{cart.restaurant.name}</strong>
                    <span>{cart.restaurant.address}</span>
                  </div>
                </div>
              )}

              <div className="summary-items">
                {cart.items.map((item) => (
                  <div key={item.itemId} className="summary-item-row">
                    <div className="summary-item-left">
                      <span className={`diet-indicator ${item.isVeg ? '' : 'nonveg'}`} />
                      <span className="summary-item-name">{item.name}</span>
                    </div>
                    <QuantityControl
                      size="sm"
                      quantity={item.quantity}
                      onIncrement={() => updateQuantity(item.itemId, 1)}
                      onDecrement={() => updateQuantity(item.itemId, -1)}
                    />
                    <span className="summary-item-price">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Coupons */}
              <div className="coupon-section">
                <form className="coupon-form" onSubmit={handleManualCoupon}>
                  <div className="coupon-input-wrap">
                    <Tag size={15} />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Enter coupon code"
                    />
                  </div>
                  <button type="submit" className="btn btn-secondary btn-sm">
                    Apply
                  </button>
                </form>

                {cart.coupon ? (
                  <div className="applied-coupon">
                    <span>
                      <strong>{cart.coupon.code}</strong> applied — saving {formatCurrency(summary.discount)}
                    </span>
                    <button type="button" onClick={removeCoupon} aria-label="Remove coupon">
                      <X size={15} />
                    </button>
                  </div>
                ) : (
                  <div className="quick-coupons">
                    {PROMO_OFFERS.map((offer) => (
                      <button
                        key={offer.id}
                        type="button"
                        className="quick-coupon-btn"
                        onClick={() => handleApplyCoupon(offer)}
                      >
                        {offer.code} ({offer.title})
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Bill */}
              <div className="summary-bill">
                <div className="bill-row">
                  <span>Item Total</span>
                  <span>{formatCurrency(summary.subtotal)}</span>
                </div>
                <div className="bill-row">
                  <span>Delivery Fee</span>
                  <span>{formatCurrency(summary.deliveryFee)}</span>
                </div>
                <div className="bill-row">
                  <span>Platform Fee</span>
                  <span>{formatCurrency(summary.platformFee)}</span>
                </div>
                <div className="bill-row">
                  <span>GST & Charges (5%)</span>
                  <span>{formatCurrency(summary.taxes)}</span>
                </div>
                {summary.discount > 0 && (
                  <div className="bill-row discount">
                    <span>Coupon Discount</span>
                    <span>-{formatCurrency(summary.discount)}</span>
                  </div>
                )}
                <div className="bill-row total">
                  <span>To Pay</span>
                  <span>{formatCurrency(summary.grandTotal)}</span>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-lg btn-full"
                onClick={handlePlaceOrder}
                disabled={placing}
              >
                {placing ? 'Placing Order...' : `Place Order • ${formatCurrency(summary.grandTotal)}`}
              </button>

              <p className="checkout-secure-note">
                <ShieldCheck size={15} /> 100% safe & contactless delivery
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
