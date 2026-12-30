import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Ticket, ListOrdered } from 'lucide-react';
import BookingStepper from '../components/BookingStepper';
import LoadingSpinner from '../components/LoadingSpinner';
import { bookingApi } from '../api/services';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function BookingConfirmationPage() {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookingApi
      .getById(bookingId)
      .then(setBooking)
      .finally(() => setLoading(false));
  }, [bookingId]);

  if (loading) return <LoadingSpinner message="Loading your confirmation..." />;

  return (
    <div className="container" style={{ padding: '36px 20px', maxWidth: 820 }}>
      <BookingStepper currentStep={5} />

      <div className="card card-body" style={{ textAlign: 'center', padding: 36 }}>
        <CheckCircle2 size={54} color="#16a34a" style={{ margin: '0 auto 14px' }} />
        <h1 style={{ color: 'var(--navy-900)', fontSize: '1.9rem', marginBottom: 8 }}>
          Booking Confirmed!
        </h1>
        <p style={{ color: 'var(--slate-600)', marginBottom: 18 }}>
          Your flight reservation is confirmed and your e-ticket is ready.
        </p>

        <div
          style={{
            display: 'inline-block',
            padding: '10px 24px',
            background: 'var(--sky-50)',
            border: '2px dashed var(--sky-500)',
            borderRadius: 12,
            marginBottom: 24,
          }}
        >
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--slate-500)' }}>PNR NUMBER</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--navy-900)', letterSpacing: '0.1em' }}>
            {booking?.pnrNumber}
          </div>
        </div>

        <div
          style={{
            textAlign: 'left',
            background: 'var(--slate-50)',
            borderRadius: 12,
            padding: 20,
            border: '1px solid var(--slate-200)',
            marginBottom: 24,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
            <div>
              <div style={{ fontWeight: 800, color: 'var(--navy-900)', fontSize: '1.1rem' }}>
                {booking?.flight?.origin} ({booking?.flight?.originCode}) → {booking?.flight?.destination} ({booking?.flight?.destinationCode})
              </div>
              <div style={{ fontSize: '0.86rem', color: 'var(--slate-600)' }}>
                {booking?.flight?.airlineName} • {booking?.flight?.flightNumber} • {formatDateTime(booking?.flight?.departureTime)}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>Total Paid</div>
              <div style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--navy-900)' }}>
                {formatCurrency(booking?.totalAmount)}
              </div>
              {booking?.payment && (
                <div style={{ fontSize: '0.76rem', color: 'var(--slate-500)' }}>
                  TXN: {booking.payment.transactionId}
                </div>
              )}
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--slate-200)', paddingTop: 12 }}>
            {booking?.passengers?.map((p) => (
              <div
                key={p.id}
                style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: 6 }}
              >
                <span>{p.firstName} {p.lastName} ({p.gender}, {p.age} yrs)</span>
                <span className="badge badge-navy">Seat {p.seatNumber}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Link to={`/tickets/${booking?.id}`} className="btn btn-primary btn-lg">
            <Ticket size={18} /> View & Print E-Ticket
          </Link>
          <Link to="/my-bookings" className="btn btn-outline btn-lg">
            <ListOrdered size={18} /> Go to My Bookings
          </Link>
        </div>
      </div>
    </div>
  );
}
