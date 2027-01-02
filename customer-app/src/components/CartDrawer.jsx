import { useNavigate } from 'react-router-dom';
import { X, ShoppingBag, Trash2, ArrowRight, Clock } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/format';
import QuantityControl from './QuantityControl';
import './CartDrawer.css';

export default function CartDrawer() {
  const { cart, summary, isDrawerOpen, setIsDrawerOpen, updateQuantity, clearCart } = useCart();
  const navigate = useNavigate();

  if (!isDrawerOpen) return null;

  function handleCheckout() {
    setIsDrawerOpen(false);
    navigate('/checkout');
  }

  function handleBrowse() {
    setIsDrawerOpen(false);
    navigate('/');
  }

  return (
    <div className="drawer-backdrop" onClick={() => setIsDrawerOpen(false)} role="dialog" aria-modal="true" aria-label="Shopping cart">
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="cart-drawer-header">
          <div>
            <h3>Your Cart</h3>
            {summary.itemCount > 0 && (
              <p>{summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'} added</p>
            )}
          </div>
          <div className="cart-drawer-head-actions">
            {summary.itemCount > 0 && (
              <button type="button" className="btn-clear-cart" onClick={clearCart} title="Clear cart">
                <Trash2 size={16} /> Clear
              </button>
            )}
            <button
              type="button"
              className="icon-close-btn"
              onClick={() => setIsDrawerOpen(false)}
              aria-label="Close cart"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {summary.itemCount === 0 ? (
          <div className="cart-empty">
            <div className="state-card-icon">
              <ShoppingBag size={30} />
            </div>
            <h4>Your cart is empty</h4>
            <p>Good food is always cooking! Add your favorite dishes to get started.</p>
            <button type="button" className="btn btn-primary" onClick={handleBrowse}>
              Browse Restaurants
            </button>
          </div>
        ) : (
          <>
            <div className="cart-drawer-body">
              {cart.restaurant && (
                <button
                  type="button"
                  className="cart-restaurant-banner"
                  onClick={() => {
                    setIsDrawerOpen(false);
                    navigate(`/restaurant/${cart.restaurant.id}`);
                  }}
                >
                  <img
                    src={cart.restaurant.imageUrl || '/images/north-indian.jpg'}
                    alt={cart.restaurant.name}
                  />
                  <div className="cart-rest-info">
                    <strong>{cart.restaurant.name}</strong>
                    <span>
                      <Clock size={12} /> {cart.restaurant.deliveryTimeMins || 30} mins · {cart.restaurant.address}
                    </span>
                  </div>
                </button>
              )}

              <div className="cart-items-list">
                {cart.items.map((item) => (
                  <div key={item.itemId} className="cart-item-row">
                    <div className="cart-item-left">
                      <span className={`diet-indicator ${item.isVeg ? '' : 'nonveg'}`} />
                      <div>
                        <p className="cart-item-name">{item.name}</p>
                        <span className="cart-item-unit">{formatCurrency(item.price)}</span>
                      </div>
                    </div>
                    <div className="cart-item-right">
                      <QuantityControl
                        size="sm"
                        quantity={item.quantity}
                        onIncrement={() => updateQuantity(item.itemId, 1)}
                        onDecrement={() => updateQuantity(item.itemId, -1)}
                      />
                      <span className="cart-item-total">{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-bill-box">
                <h4>Bill Summary</h4>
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
                    <span>Promo ({cart.coupon?.code})</span>
                    <span>-{formatCurrency(summary.discount)}</span>
                  </div>
                )}
                <div className="bill-row total">
                  <span>To Pay</span>
                  <span>{formatCurrency(summary.grandTotal)}</span>
                </div>
              </div>
            </div>

            <div className="cart-drawer-footer">
              <div className="drawer-footer-total">
                <span>Total to pay</span>
                <strong>{formatCurrency(summary.grandTotal)}</strong>
              </div>
              <button type="button" className="btn btn-primary btn-lg" onClick={handleCheckout}>
                Checkout <ArrowRight size={18} />
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
