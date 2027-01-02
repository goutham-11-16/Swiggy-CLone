import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, Users, XCircle, MapPin } from 'lucide-react';
import { useDineoutBookings } from '../context/DineoutBookingContext';
import { useToast } from '../context/ToastContext';
import './DineoutBookingsPage.css';

export default function DineoutBookingsPage() {
  const { bookings, cancelBooking } = useDineoutBookings();
  const { addToast } = useToast();
  const [tab, setTab] = useState('UPCOMING');

  const upcoming = bookings.filter((b) => b.status === 'UPCOMING');
  const previous = bookings.filter((b) => b.status === 'COMPLETED');
  const cancelled = bookings.filter((b) => b.status === 'CANCELLED');

  const displayed =
    tab === 'UPCOMING' ? upcoming : tab === 'COMPLETED' ? previous : cancelled;

  function handleCancel(id, name) {
    cancelBooking(id);
    addToast(`Cancelled demo reservation at ${name}.`, 'info');
  }

  return (
    <div className="do-bk-page">
      <div className="container">
        <Link to="/dineout" className="do-back-link">
          <ArrowLeft size={16} /> Back to Dineout
        </Link>

        <div className="do-bk-header">
          <div>
            <span className="do-demo-pill">DEMO BOOKINGS · SAVED LOCALLY</span>
            <h1>My Table Bookings</h1>
            <p>Manage your upcoming, previous, and cancelled Dineout reservations.</p>
          </div>
        </div>

        <div className="do-bk-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'UPCOMING'}
            className={tab === 'UPCOMING' ? 'active' : ''}
            onClick={() => setTab('UPCOMING')}
          >
            Upcoming ({upcoming.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'COMPLETED'}
            className={tab === 'COMPLETED' ? 'active' : ''}
            onClick={() => setTab('COMPLETED')}
          >
            Previous ({previous.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'CANCELLED'}
            className={tab === 'CANCELLED' ? 'active' : ''}
            onClick={() => setTab('CANCELLED')}
          >
            Cancelled ({cancelled.length})
          </button>
        </div>

        {displayed.length === 0 ? (
          <div className="do-empty">
            <h3>
              {tab === 'UPCOMING'
                ? 'No upcoming table reservations'
                : tab === 'COMPLETED'
                  ? 'No previous dining bookings'
                  : 'No cancelled reservations'}
            </h3>
            <p>Discover top nearby restaurants and book a table in seconds.</p>
            <Link to="/dineout" className="btn btn-primary">
              Explore Dineout
            </Link>
          </div>
        ) : (
          <div className="do-bk-list">
            {displayed.map((b) => (
              <article key={b.id} className="do-bk-card">
                <img src={b.restaurantImage} alt={b.restaurantName} className="do-bk-img" />
                <div className="do-bk-body">
                  <div className="do-bk-top">
                    <div>
                      <span className={`do-bk-status s-${b.status.toLowerCase()}`}>
                        {b.status}
                      </span>
                      <span className="do-bk-ref">{b.id}</span>
                    </div>
                  </div>
                  <h3>{b.restaurantName}</h3>
                  <p className="do-bk-loc">
                    <MapPin size={13} /> {b.locality}, {b.city}
                  </p>
                  <div className="do-bk-meta">
                    <span><Calendar size={14} /> {b.date}</span>
                    <span><Clock size={14} /> {b.slot}</span>
                    <span><Users size={14} /> {b.guests} {b.guests === 1 ? 'Guest' : 'Guests'}</span>
                  </div>
                  {b.offer && <span className="do-spot-offer">{b.offer}</span>}

                  <div className="do-bk-actions">
                    <Link to={`/dineout/${b.restaurantId}`} className="btn btn-secondary btn-sm">
                      {b.status === 'UPCOMING' ? 'View Restaurant' : 'Book Again'}
                    </Link>
                    {b.status === 'UPCOMING' && (
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => handleCancel(b.id, b.restaurantName)}
                      >
                        <XCircle size={14} /> Cancel Booking
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
