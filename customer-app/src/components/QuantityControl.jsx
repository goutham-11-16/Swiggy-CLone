import { Minus, Plus } from 'lucide-react';
import './QuantityControl.css';

export default function QuantityControl({ quantity, onAdd, onIncrement, onDecrement, size = 'md', disabled = false }) {
  if (disabled) {
    return <span className="qty-unavailable">Out of stock</span>;
  }

  if (!quantity || quantity <= 0) {
    return (
      <button type="button" className={`qty-add-btn qty-${size}`} onClick={onAdd}>
        ADD
      </button>
    );
  }

  return (
    <div className={`qty-stepper qty-${size}`} role="group" aria-label="Quantity control">
      <button type="button" className="qty-step-btn" onClick={onDecrement} aria-label="Decrease quantity">
        <Minus size={14} strokeWidth={3} />
      </button>
      <span className="qty-count">{quantity}</span>
      <button type="button" className="qty-step-btn" onClick={onIncrement} aria-label="Increase quantity">
        <Plus size={14} strokeWidth={3} />
      </button>
    </div>
  );
}
