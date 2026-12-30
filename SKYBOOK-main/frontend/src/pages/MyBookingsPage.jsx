import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Ticket, CreditCard, XCircle, Search, Plane } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import { bookingApi, cancellationApi } from '../api/services';
import { useNotification } from '../context/NotificationContext';
import { extractErrorMessage, formatCurrency, formatDateTime } from '../utils/formatters';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [pnrQuery, setPnrQuery] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const { notify } = useNotification();
  const navigate = useNavigate();

  const loadBookings = () => {
    setLoading(true);
    bookingApi
      .getMyBookings()
      .then(setBookings)
      .catch((err) => notify(extractErrorMessage(err, 'Failed to load bookings'), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const filtered = bookings.filter((b) => {
    const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
    const q = pnrQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      b.pnrNumber.toLowerCase().includes(q) ||
      b.flight.flightNumber.toLowerCase().includes(q) ||
      b.flight.originCode.toLowerCase().includes(q) ||
      b.flight.destinationCode.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    if (!cancelReason.trim()) {
      notify('Please provide a cancellation reason', 'error');
      return;
    }
    setCancelling(true);
    try {
      const res = await cancellationApi.cancel({
        bookingId: cancelTarget.id,
        reason: cancelReason.trim(),
      });
      notify(
        res.refundStatus === 'PROCESSED'
          ? `Booking cancelled. Refund of ${formatCurrency(res.refundAmount)} processed.`
          : 'Booking cancelled and seats released.',
        'success'
      );
      setCancelTarget(null);
      setCancelReason('');
      loadBookings();
    } catch (err) {
      notify(extractErrorMessage(err, 'Failed to cancel booking'), 'error');
    } finally {
      setCancelling(false);
    }
  };

  const badgeForStatus = (status) => {
    if (status === 'CONFIRMED') return 'badge-success';
    if (status === 'CANCELLED') return 'badge-danger';
    return 'badge-warning';
  };

  return (
    <div className="container" style={{ padding: '36px 20px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 14,
          marginBottom: 24,
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.9rem', color: 'var(--navy-900)' }}>My Bookings</h1>
          <p style={{ color: 'var(--slate-500)' }}>Track upcoming flights, e-tickets, and cancellations</p>
        </div>
        <Link to="/search" className="btn btn-primary">
          <Plane size={16} /> Book New Flight
        </Link>
      </div>

      <div
        className="card card-body"
        style={{
          marginBottom: 20,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {['ALL', 'CONFIRMED', 'PENDING_PAYMENT', 'CANCELLED'].map((st) => (
            <button
              key={st}
              className={`btn btn-sm ${statusFilter === st ? 'btn-navy' : 'btn-outline'}`}
              onClick={() => setStatusFilter(st)}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', minWidth: 240 }}>
          <Search
            size={16}
            color="#64748b"
            style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            className="form-control"
            style={{ paddingLeft: 34 }}
            placeholder="Search by PNR, flight, route..."
            value={pnrQuery}
            onChange={(e) => setPnrQuery(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading your booking history..." />
      ) : filtered.length === 0 ? (
        <div className="card card-body" style={{ textAlign: 'center', padding: 48 }}>
          <p style={{ color: 'var(--slate-500)', marginBottom: 16 }}>No bookings found.</p>
          <Link to="/flights" className="btn btn-primary">
            Browse Flights
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filtered.map((b) => (
            <div key={b.id} className="card card-body">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                  marginBottom: 14,
                  paddingBottom: 12,
                  borderBottom: '1px solid var(--slate-100)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span className="badge badge-navy">PNR: {b.pnrNumber}</span>
                  <span className={`badge ${badgeForStatus(b.status)}`}>{b.status.replace('_', ' ')}</span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--slate-500)' }}>
                    Booked {formatDateTime(b.bookingDate)}
                  </span>
                </div>
                <div style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--navy-900)' }}>
                  {formatCurrency(b.totalAmount)}
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 16,
                }}
              >
                <div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--navy-900)' }}>
                    {b.flight.origin} ({b.flight.originCode}) → {b.flight.destination} ({b.flight.destinationCode})
                  </div>
                  <div style={{ fontSize: '0.86rem', color: 'var(--slate-600)', marginTop: 4 }}>
                    {b.flight.airlineName} • {b.flight.flightNumber} • Departure: {formatDateTime(b.flight.departureTime)}
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                    {b.passengers.map((p) => (
                      <span key={p.id} className="badge badge-sky">
                        {p.firstName} {p.lastName} • Seat {p.seatNumber}
                      </span>
                    ))}
                  </div>
                  {b.cancellation && (
                    <div style={{ marginTop: 10, fontSize: '0.84rem', color: 'var(--danger-600)' }}>
                      Cancelled: {b.cancellation.reason} • Refund: {formatCurrency(b.cancellation.refundAmount)} (Fee:{' '}
                      {formatCurrency(b.cancellation.cancellationFee)})
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {b.status === 'PENDING_PAYMENT' && (
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => navigate(`/payment/${b.id}`)}
                    >
                      <CreditCard size={15} /> Complete Payment
                    </button>
                  )}
                  {b.status !== 'PENDING_PAYMENT' && (
                    <Link to={`/tickets/${b.id}`} className="btn btn-outline btn-sm">
                      <Ticket size={15} /> View E-Ticket
                    </Link>
                  )}
                  {b.status !== 'CANCELLED' && (
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => setCancelTarget(b)}
                    >
                      <XCircle size={15} /> Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {cancelTarget && (
        <div className="modal-backdrop">
          <div className="modal-card card-body">
            <h3 style={{ color: 'var(--navy-900)', marginBottom: 8 }}>
              Cancel Booking {cancelTarget.pnrNumber}
            </h3>
            <p style={{ color: 'var(--slate-600)', fontSize: '0.9rem', marginBottom: 16 }}>
              {cancelTarget.status === 'CONFIRMED'
                ? 'Cancelling a confirmed booking releases your seats immediately and initiates a refund (15% cancellation fee if >= 24h before departure, 30% within 24h).'
                : 'Cancelling this unpaid booking will immediately release the held seats.'}
            </p>
            <form onSubmit={handleCancelSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Reason for Cancellation</label>
                <textarea
                  rows="3"
                  className="form-control"
                  placeholder="e.g. Change in travel schedule"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setCancelTarget(null);
                    setCancelReason('');
                  }}
                >
                  Keep Booking
                </button>
                <button type="submit" className="btn btn-danger" disabled={cancelling}>
                  {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
