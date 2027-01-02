// Format price in Indian Rupees
export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

// Format ISO timestamp to readable date/time
export function formatDateTime(iso) {
  if (!iso) return '';
  try {
    const date = new Date(iso);
    return date.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

// Format relative ETA or order ID display
export function formatOrderCode(id) {
  if (!id) return 'ORD-0000';
  const cleaned = String(id).replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  return `ORD-${cleaned.slice(-6)}`;
}

// Order status metadata aligned with backend API_CONTRACT.md
export const ORDER_STATUS_STEPS = [
  { key: 'PLACED', label: 'Order Placed', description: 'We have received your order.' },
  { key: 'ACCEPTED', label: 'Accepted', description: 'Restaurant confirmed your order.' },
  { key: 'PREPARING', label: 'Preparing', description: 'Chef is freshly cooking your food.' },
  { key: 'READY_FOR_PICKUP', label: 'Ready for Pickup', description: 'Packed and awaiting delivery partner.' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', description: 'Delivery partner is on the way.' },
  { key: 'DELIVERED', label: 'Delivered', description: 'Enjoy your delicious meal!' },
];

export const ORDER_STATUS_META = {
  PLACED: { label: 'Order Placed', tone: 'info' },
  ACCEPTED: { label: 'Confirmed', tone: 'info' },
  PREPARING: { label: 'Preparing', tone: 'warning' },
  READY_FOR_PICKUP: { label: 'Ready for Pickup', tone: 'warning' },
  OUT_FOR_DELIVERY: { label: 'On the Way', tone: 'primary' },
  DELIVERED: { label: 'Delivered', tone: 'success' },
  CANCELLED: { label: 'Cancelled', tone: 'danger' },
};

export const DEFAULT_DELIVERY_FEE = 40;
export const PLATFORM_FEE = 6;
