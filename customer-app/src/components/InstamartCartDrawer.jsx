import { X, ShoppingBasket, Trash2, CheckCircle2, Minus, Plus } from 'lucide-react';
import { useInstamartCart } from '../context/InstamartCartContext';
import { useLocationContext } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/format';
import './InstamartCartDrawer.css';

export default function InstamartCartDrawer() {
  const { items, summary, isOpen, setIsOpen, updateQty, clearInstamartCart } = useInstamartCart();
  const { location } = useLocationContext();
  const { addToast } = useToast();

  if (!isOpen) return null;

  function handlePlaceGroceryOrder() {
    clearInstamartCart();
    setIsOpen(false);
    addToast(
      `Instamart demo order placed! Arriving at ${location.label} in ~${location.instamartEtaMins || 8} mins.`,
      'success',
      4000
    );
  }

  return (
    <div className="drawer-backdrop" onClick={() => setIsOpen(false)} role="dialog" aria-modal="true" aria-label="Instamart Cart">
      <aside className="cart-drawer im-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="cart-drawer-header im-drawer-header">
          <div>
            <h3>Instamart Cart</h3>
            <p>
              Delivery in <strong>{location.instamartEtaMins || 8} mins</strong> to {location.label}
            </p>
          </div>
          <div className="cart-drawer-head-actions">
            {summary.itemCount > 0 && (
              <button type="button" className="btn-clear-cart" onClick={clearInstamartCart}>
                <Trash2 size={15} /> Clear
              </button>
            )}
            <button type="button" className="icon-close-btn" onClick={() => setIsOpen(false)} aria-label="Close Instamart cart">
              <X size={19} />
            </button>
          </div>
        </div>

        {summary.itemCount === 0 ? (
          <div className="cart-empty">
            <div className="state-card-icon" style={{ background: '#e6f7f2', color: '#0d9488' }}>
              <ShoppingBasket size={30} />
            </div>
            <h4>Your Instamart basket is empty</h4>
            <p>Add fresh vegetables, snacks, dairy, and daily essentials for express delivery.</p>
          </div>
        ) : (
          <>
            <div className="cart-drawer-body">
              {summary.savings > 0 && (
                <div className="im-savings-strip">
                  <CheckCircle2 size={16} /> You saved <strong>{formatCurrency(summary.savings)}</strong> on this basket!
                </div>
              )}

              <div className="cart-items-list">
                {items.map((item) => (
                  <div key={item.id} className="im-cart-row">
                    <img src={item.image} alt={item.name} />
                    <div className="im-cart-meta">
                      <strong>{item.name}</strong>
                      <span>{item.unit}</span>
                      <div className="im-cart-prices">
                        <b>{formatCurrency(item.price * item.quantity)}</b>
                        {item.mrp > item.price && (
                          <s>{formatCurrency(item.mrp * item.quantity)}</s>
                        )}
                      </div>
                    </div>
                    <div className="im-qty-pill">
                      <button type="button" onClick={() => updateQty(item.id, -1)} aria-label="Decrease">
                        <Minus size={14} strokeWidth={2.5} />
                      </button>
                      <span>{item.quantity}</span>
                      <button type="button" onClick={() => updateQty(item.id, 1)} aria-label="Increase">
                        <Plus size={14} strokeWidth={2.5} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="cart-drawer-footer">
              <div className="drawer-footer-total">
                <span>To Pay ({summary.itemCount} items)</span>
                <strong>{formatCurrency(summary.total)}</strong>
              </div>
              <button type="button" className="btn im-checkout-btn btn-lg" onClick={handlePlaceGroceryOrder}>
                Order Now
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
