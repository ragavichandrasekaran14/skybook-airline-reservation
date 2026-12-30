import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Printer, Plane, ArrowLeft } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import { ticketApi } from '../api/services';
import { useNotification } from '../context/NotificationContext';
import {
  extractErrorMessage,
  formatCurrency,
  formatDate,
  formatDuration,
  formatTime,
} from '../utils/formatters';

export default function TicketDetailsPage() {
  const { bookingId } = useParams();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const { notify } = useNotification();

  useEffect(() => {
    ticketApi
      .getByBookingId(bookingId)
      .then(setTicket)
      .catch((err) => notify(extractErrorMessage(err, 'Unable to load e-ticket'), 'error'))
      .finally(() => setLoading(false));
  }, [bookingId, notify]);

  if (loading) return <LoadingSpinner message="Generating E-Ticket..." />;
  if (!ticket) {
    return (
      <div className="container" style={{ padding: '40px 20px', textAlign: 'center' }}>
        <p style={{ marginBottom: 16 }}>E-Ticket is not available for this booking yet.</p>
        <Link to="/my-bookings" className="btn btn-outline">
          Back to My Bookings
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '36px 20px', maxWidth: 880 }}>
      <div
        className="no-print"
        style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}
      >
        <Link to="/my-bookings" className="btn btn-outline">
          <ArrowLeft size={16} /> Back to My Bookings
        </Link>
        <button className="btn btn-primary" onClick={() => window.print()}>
          <Printer size={16} /> Print / Save E-Ticket PDF
        </button>
      </div>

      <div className="ticket-pass">
        <div className="ticket-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', color: '#38bdf8', fontWeight: 700 }}>
              <Plane size={16} /> SKYBOOK ELECTRONIC BOARDING PASS
            </div>
            <h1 style={{ fontSize: '1.6rem', marginTop: 4 }}>{ticket.airlineName} • {ticket.flightNumber}</h1>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>PNR / RECORD LOCATOR</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '0.1em', color: '#38bdf8' }}>
              {ticket.pnrNumber}
            </div>
            <div style={{ fontSize: '0.78rem', opacity: 0.85 }}>Ticket: {ticket.ticketNumber}</div>
          </div>
        </div>

        <div className="card-body">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr auto 1fr',
              gap: 20,
              alignItems: 'center',
              paddingBottom: 24,
              borderBottom: '2px dashed var(--slate-200)',
              marginBottom: 24,
            }}
          >
            <div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--navy-900)' }}>{ticket.originCode}</div>
              <div style={{ fontWeight: 600 }}>{ticket.origin}</div>
              <div style={{ fontSize: '0.9rem', color: 'var(--slate-600)', marginTop: 4 }}>
                {formatDate(ticket.departureTime)} • <strong>{formatTime(ticket.departureTime)}</strong>
              </div>
            </div>

            <div style={{ textAlign: 'center', color: 'var(--sky-600)' }}>
              <Plane size={26} />
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--slate-500)', marginTop: 4 }}>
                {formatDuration(ticket.durationMinutes)}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--slate-400)' }}>
                {ticket.stops === 0 ? 'Non-stop' : `${ticket.stops} Stop(s)`}
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--navy-900)' }}>{ticket.destinationCode}</div>
              <div style={{ fontWeight: 600 }}>{ticket.destination}</div>
              <div style={{ fontSize: '0.9rem', color: 'var(--slate-600)', marginTop: 4 }}>
                {formatDate(ticket.arrivalTime)} • <strong>{formatTime(ticket.arrivalTime)}</strong>
              </div>
            </div>
          </div>

          <h3 style={{ color: 'var(--navy-900)', marginBottom: 12 }}>Passenger Manifest</h3>
          <div className="table-wrapper" style={{ marginBottom: 24 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Passenger Name</th>
                  <th>Age / Gender</th>
                  <th>ID Proof</th>
                  <th>Cabin</th>
                  <th>Seat Number</th>
                </tr>
              </thead>
              <tbody>
                {ticket.passengers.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 700 }}>{p.firstName} {p.lastName}</td>
                    <td>{p.age} yrs • {p.gender}</td>
                    <td>{p.idProofNumber || '—'}</td>
                    <td>{ticket.cabinClass}</td>
                    <td><span className="badge badge-navy">{p.seatNumber}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 16,
              background: 'var(--slate-50)',
              padding: 16,
              borderRadius: 10,
              border: '1px solid var(--slate-200)',
              fontSize: '0.86rem',
            }}
          >
            <div>
              <div style={{ color: 'var(--slate-500)' }}>Booking Status</div>
              <strong style={{ color: ticket.bookingStatus === 'CONFIRMED' ? '#16a34a' : '#dc2626' }}>
                {ticket.bookingStatus}
              </strong>
            </div>
            <div>
              <div style={{ color: 'var(--slate-500)' }}>Transaction ID</div>
              <strong>{ticket.transactionId || 'N/A'}</strong>
            </div>
            <div>
              <div style={{ color: 'var(--slate-500)' }}>Payment Method</div>
              <strong>{ticket.paymentMethod || 'N/A'} ({ticket.paymentStatus || 'N/A'})</strong>
            </div>
            <div>
              <div style={{ color: 'var(--slate-500)' }}>Total Paid</div>
              <strong>{formatCurrency(ticket.totalAmount)}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
