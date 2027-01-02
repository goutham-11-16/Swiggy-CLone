import { Check, ChefHat, Bike, PackageCheck, ShoppingBag, ThumbsUp, XCircle } from 'lucide-react';
import { ORDER_STATUS_STEPS, formatDateTime } from '../utils/format';
import './OrderStatusTracker.css';

const STEP_ICONS = {
  PLACED: ShoppingBag,
  ACCEPTED: ThumbsUp,
  PREPARING: ChefHat,
  READY_FOR_PICKUP: PackageCheck,
  OUT_FOR_DELIVERY: Bike,
  DELIVERED: Check,
};

export default function OrderStatusTracker({ status, statusHistory = [] }) {
  if (status === 'CANCELLED') {
    return (
      <div className="cancelled-banner">
        <XCircle size={24} />
        <div>
          <strong>Order Cancelled</strong>
          <p>This order was cancelled. Any applicable refund will be processed to your original payment method.</p>
        </div>
      </div>
    );
  }

  const activeIndex = ORDER_STATUS_STEPS.findIndex((s) => s.key === status);

  return (
    <div className="tracker-wrap">
      <div className="tracker-steps">
        {ORDER_STATUS_STEPS.map((step, index) => {
          const Icon = STEP_ICONS[step.key] || Check;
          const isCompleted = index < activeIndex || status === 'DELIVERED';
          const isCurrent = index === activeIndex && status !== 'DELIVERED';
          const historyEntry = statusHistory.find((h) => h.status === step.key);

          return (
            <div
              key={step.key}
              className={`tracker-step ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}
            >
              <div className="tracker-line-wrap">
                <div className="tracker-node">
                  <Icon size={16} />
                </div>
                {index < ORDER_STATUS_STEPS.length - 1 && <div className="tracker-connector" />}
              </div>
              <div className="tracker-content">
                <div className="tracker-title-row">
                  <strong>{step.label}</strong>
                  {historyEntry?.updatedAt && (
                    <span className="tracker-time">{formatDateTime(historyEntry.updatedAt)}</span>
                  )}
                </div>
                <p>{step.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
