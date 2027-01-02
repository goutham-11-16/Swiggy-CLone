import { AlertTriangle } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartConflictModal() {
  const { cart, conflictPrompt, confirmReplaceCart, cancelReplaceCart } = useCart();

  if (!conflictPrompt) return null;

  return (
    <div className="modal-backdrop" onClick={cancelReplaceCart} role="dialog" aria-modal="true" aria-label="Replace cart items">
      <div className="modal-card" style={{ padding: '26px', maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'var(--color-primary-light)', color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            <AlertTriangle size={22} />
          </div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Items already in cart</h3>
        </div>
        <p style={{ fontSize: '0.93rem', color: 'var(--color-text-secondary)', lineHeight: 1.55, marginBottom: '22px' }}>
          Your cart contains items from <strong>{cart.restaurant?.name}</strong>. Would you like to reset the cart and add <strong>{conflictPrompt.item.name}</strong> from <strong>{conflictPrompt.restaurant.name}</strong> instead?
        </p>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button type="button" className="btn btn-secondary btn-full" onClick={cancelReplaceCart}>
            No, Keep Cart
          </button>
          <button type="button" className="btn btn-primary btn-full" onClick={confirmReplaceCart}>
            Yes, Start Afresh
          </button>
        </div>
      </div>
    </div>
  );
}
