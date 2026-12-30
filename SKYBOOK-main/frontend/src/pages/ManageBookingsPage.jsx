import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Ticket, XCircle } from 'lucide-react';
import AdminNav from '../components/AdminNav';
import LoadingSpinner from '../components/LoadingSpinner';
import { adminApi, cancellationApi } from '../api/services';
import { useNotification } from '../context/NotificationContext';
import { extractErrorMessage, formatCurrency, formatDateTime } from '../utils/formatters';

export default function ManageBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const { notify } = useNotification();

  const loadBookings = () => {
    setLoading(true);
    adminApi
      .getBookings()
      .then(setBookings)
      .catch((err) => notify(extractErrorMessage(err, 'Failed to load bookings'), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleAdminCancel = async (b) => {
    const reason = window.prompt(`Enter cancellation reason for PNR ${b.pnrNumber}:`, 'Cancelled by Administrator');
    if (!reason) return;
    try {
      await cancellationApi.cancel({ bookingId: b.id, reason });
      notify(`Booking ${b.pnrNumber} cancelled and seats released`, 'success');
      loadBookings();
    } catch (err) {
      notify(extractErrorMessage(err, 'Failed to cancel booking'), 'error');
    }
  };

  const filtered = bookings.filter((b) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      b.pnrNumber.toLowerCase().includes(q) ||
      b.userName.toLowerCase().includes(q) ||
      b.userEmail.toLowerCase().includes(q) ||
      b.flight.flightNumber.toLowerCase().includes(q)
    );
  });

  return (
    <div className="container" style={{ padding: '36px 20px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 14,
          marginBottom: 20,
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.9rem', color: 'var(--navy-900)' }}>Manage Bookings</h1>
          <p style={{ color: 'var(--slate-500)' }}>Monitor all passenger reservations, PNRs, and refunds</p>
        </div>

        <div style={{ position: 'relative', minWidth: 260 }}>
          <Search
            size={16}
            color="#64748b"
            style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            className="form-control"
            style={{ paddingLeft: 34 }}
            placeholder="Search PNR, passenger, flight..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <AdminNav />

      {loading ? (
        <LoadingSpinner message="Loading all bookings..." />
      ) : (
        <div className="card card-body">
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>PNR</th>
                  <th>Customer</th>
                  <th>Flight</th>
                  <th>Passengers</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <strong>{b.pnrNumber}</strong>
                      <div style={{ fontSize: '0.76rem', color: 'var(--slate-500)' }}>
                        {formatDateTime(b.bookingDate)}
                      </div>
                    </td>
                    <td>
                      <div>{b.userName}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--slate-500)' }}>{b.userEmail}</div>
                    </td>
                    <td>
                      <strong>{b.flight.flightNumber}</strong>
                      <div style={{ fontSize: '0.76rem', color: 'var(--slate-500)' }}>
                        {b.flight.originCode} → {b.flight.destinationCode}
                      </div>
                    </td>
                    <td>
                      {b.passengers.map((p) => `${p.firstName} (${p.seatNumber})`).join(', ')}
                    </td>
                    <td><strong>{formatCurrency(b.totalAmount)}</strong></td>
                    <td>
                      <span
                        className={`badge ${
                          b.status === 'CONFIRMED'
                            ? 'badge-success'
                            : b.status === 'CANCELLED'
                            ? 'badge-danger'
                            : 'badge-warning'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        {b.status !== 'PENDING_PAYMENT' && (
                          <Link to={`/tickets/${b.id}`} className="btn btn-outline btn-sm">
                            <Ticket size={14} />
                          </Link>
                        )}
                        {b.status !== 'CANCELLED' && (
                          <button className="btn btn-danger btn-sm" onClick={() => handleAdminCancel(b)}>
                            <XCircle size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
