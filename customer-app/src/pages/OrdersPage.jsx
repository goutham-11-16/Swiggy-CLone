import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Package,
  ArrowLeft,
  ArrowRight,
  MapPin,
  Phone,
  Bike,
  RotateCcw,
  Play,
  XCircle,
  Clock,
} from 'lucide-react';
import { useOrders } from '../context/OrdersContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { MOCK_RESTAURANTS } from '../data/mockData';
import { ORDER_STATUS_META, formatCurrency, formatDateTime, formatOrderCode } from '../utils/format';
import OrderStatusTracker from '../components/OrderStatusTracker';
import './OrdersPage.css';

export function OrdersPage() {
  const { orders } = useOrders();
  const { addItem, clearCart, setIsDrawerOpen } = useCart();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState('active');

  const activeOrders = orders.filter((o) => !['DELIVERED', 'CANCELLED'].includes(o.status));
  const pastOrders = orders.filter((o) => ['DELIVERED', 'CANCELLED'].includes(o.status));
  const displayed = tab === 'active' ? activeOrders : pastOrders;

  function handleReorder(order) {
    const rest = MOCK_RESTAURANTS.find((r) => r.id === order.restaurantId);
    if (!rest) {
      addToast('This restaurant is currently unavailable for reorder.', 'error');
      return;
    }
    clearCart();
    order.items.forEach((orderItem) => {
      const menuItem = rest.menu?.find((m) => m.id === orderItem.itemId) || {
        id: orderItem.itemId,
        name: orderItem.name,
        price: orderItem.price,
        isVeg: true,
        imageUrl: rest.imageUrl,
      };
      for (let i = 0; i < orderItem.quantity; i += 1) {
        addItem(rest, menuItem, { forceReplace: true });
      }
    });
    addToast(`Added items from ${order.restaurantName} to cart!`, 'success');
    setIsDrawerOpen(true);
    navigate(`/restaurant/${rest.id}`);
  }

  return (
    <div className="orders-page">
      <div className="container">
        <div className="orders-header">
          <div>
            <h1>My Orders</h1>
            <p>Track active deliveries and reorder your favorites</p>
          </div>

          <div className="orders-tabs">
            <button
              type="button"
              className={`orders-tab ${tab === 'active' ? 'active' : ''}`}
              onClick={() => setTab('active')}
            >
              Active ({activeOrders.length})
            </button>
            <button
              type="button"
              className={`orders-tab ${tab === 'past' ? 'active' : ''}`}
              onClick={() => setTab('past')}
            >
              Past Orders ({pastOrders.length})
            </button>
          </div>
        </div>

        {displayed.length === 0 ? (
          <div className="state-card">
            <div className="state-card-icon">
              <Package size={28} />
            </div>
            <h3>{tab === 'active' ? 'No active orders' : 'No past orders yet'}</h3>
            <p>
              {tab === 'active'
                ? 'Hungry? Place an order from your favorite restaurant and track it live here.'
                : 'Your delivered and cancelled orders will show up here.'}
            </p>
            <Link to="/" className="btn btn-primary">
              Browse Restaurants
            </Link>
          </div>
        ) : (
          <div className="orders-list">
            {displayed.map((order) => {
              const meta = ORDER_STATUS_META[order.status] || { label: order.status, tone: 'info' };
              return (
                <article key={order.id} className="order-card">
                  <div className="order-card-top">
                    <div>
                      <div className="order-id-row">
                        <span className="order-code">{formatOrderCode(order.id)}</span>
                        <span className={`status-pill tone-${meta.tone}`}>{meta.label}</span>
                      </div>
                      <h3>{order.restaurantName}</h3>
                      <p className="order-meta">
                        <Clock size={13} /> {formatDateTime(order.createdAt)} · {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                      </p>
                    </div>
                    <strong className="order-total">{formatCurrency(order.total)}</strong>
                  </div>

                  <div className="order-items-preview">
                    {order.items.map((item) => `${item.quantity}× ${item.name}`).join(' · ')}
                  </div>

                  <div className="order-card-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleReorder(order)}
                    >
                      <RotateCcw size={14} /> Reorder
                    </button>
                    <Link to={`/orders/${order.id}`} className="btn btn-primary btn-sm">
                      {tab === 'active' ? 'Track Order' : 'View Details'} <ArrowRight size={14} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function OrderDetailPage() {
  const { orderId } = useParams();
  const { getOrderById, advanceOrderStatus, cancelOrder } = useOrders();
  const { addToast } = useToast();

  const order = getOrderById(orderId);

  if (!order) {
    return (
      <div className="container section">
        <div className="state-card">
          <h3>Order not found</h3>
          <p>We couldn&apos;t find that order in your history.</p>
          <Link to="/orders" className="btn btn-primary">
            Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  const meta = ORDER_STATUS_META[order.status] || { label: order.status, tone: 'info' };
  const isFinished = ['DELIVERED', 'CANCELLED'].includes(order.status);

  function handleSimulateNext() {
    advanceOrderStatus(order.id);
    addToast('Order status updated (demo simulation).', 'info');
  }

  function handleCancel() {
    cancelOrder(order.id);
    addToast('Order cancelled.', 'success');
  }

  return (
    <div className="orders-page">
      <div className="container">
        <Link to="/orders" className="back-link">
          <ArrowLeft size={16} /> Back to My Orders
        </Link>

        <div className="order-detail-header">
          <div>
            <div className="order-id-row">
              <span className="order-code">{formatOrderCode(order.id)}</span>
              <span className={`status-pill tone-${meta.tone}`}>{meta.label}</span>
            </div>
            <h1>{order.restaurantName}</h1>
            <p className="order-meta">Placed on {formatDateTime(order.createdAt)}</p>
          </div>

          <div className="order-detail-controls">
            {order.status === 'PLACED' && (
              <button type="button" className="btn btn-danger-outline btn-sm" onClick={handleCancel}>
                <XCircle size={15} /> Cancel Order
              </button>
            )}
            {!isFinished && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleSimulateNext}>
                <Play size={14} /> Simulate Next Step
              </button>
            )}
          </div>
        </div>

        <div className="order-detail-grid">
          {/* Tracker */}
          <section className="detail-card">
            <h2>Live Order Tracking</h2>
            <OrderStatusTracker status={order.status} statusHistory={order.statusHistory} />
          </section>

          {/* Info Sidebar */}
          <div className="detail-sidebar">
            {order.deliveryPartnerName && (
              <section className="detail-card partner-card">
                <div className="partner-avatar">
                  <Bike size={22} />
                </div>
                <div className="partner-info">
                  <span className="partner-label">Delivery Partner</span>
                  <strong>{order.deliveryPartnerName}</strong>
                  {order.deliveryPartnerPhone && <span>{order.deliveryPartnerPhone}</span>}
                </div>
                {order.deliveryPartnerPhone && (
                  <a href={`tel:${order.deliveryPartnerPhone}`} className="btn btn-secondary btn-sm" aria-label="Call delivery partner">
                    <Phone size={15} />
                  </a>
                )}
              </section>
            )}

            <section className="detail-card">
              <h3>
                <MapPin size={16} /> Delivery Address
              </h3>
              <p className="detail-address">{order.deliveryAddress}</p>
            </section>

            <section className="detail-card">
              <h3>Order Summary</h3>
              <div className="detail-items">
                {order.items.map((item) => (
                  <div key={item.itemId} className="detail-item-row">
                    <span>{item.quantity}× {item.name}</span>
                    <strong>{formatCurrency(item.price * item.quantity)}</strong>
                  </div>
                ))}
              </div>
              <div className="summary-bill" style={{ borderTop: '1px dashed var(--color-border)', paddingTop: 12, marginTop: 12 }}>
                <div className="bill-row">
                  <span>Subtotal</span>
                  <span>{formatCurrency(order.subtotal)}</span>
                </div>
                <div className="bill-row">
                  <span>Delivery Fee</span>
                  <span>{formatCurrency(order.deliveryFee)}</span>
                </div>
                <div className="bill-row total">
                  <span>Total Paid</span>
                  <span>{formatCurrency(order.total)}</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
