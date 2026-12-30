import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CreditCard, Smartphone, Landmark, Lock } from 'lucide-react';
import BookingStepper from '../components/BookingStepper';
import LoadingSpinner from '../components/LoadingSpinner';
import { bookingApi, paymentApi } from '../api/services';
import { useNotification } from '../context/NotificationContext';
import { extractErrorMessage, formatCurrency, formatDateTime } from '../utils/formatters';

export default function PaymentPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { notify } = useNotification();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [method, setMethod] = useState('CREDIT_CARD');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolderName, setCardHolderName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [upiId, setUpiId] = useState('');
  const [bankName, setBankName] = useState('HDFC Bank');

  useEffect(() => {
    bookingApi
      .getById(bookingId)
      .then((data) => {
        if (data.status === 'CONFIRMED') {
          navigate(`/confirmation/${bookingId}`, { replace: true });
          return;
        }
        setBooking(data);
      })
      .catch((err) => {
        notify(extractErrorMessage(err, 'Unable to load booking'), 'error');
        navigate('/my-bookings');
      })
      .finally(() => setLoading(false));
  }, [bookingId, navigate, notify]);

  const handlePay = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await paymentApi.pay({
        bookingId: Number(bookingId),
        paymentMethod: method,
        cardNumber,
        cardHolderName,
        expiryDate,
        cvv,
        upiId,
        bankName,
      });
      notify('Payment successful! Booking confirmed.', 'success');
      navigate(`/confirmation/${bookingId}`, { replace: true });
    } catch (err) {
      notify(extractErrorMessage(err, 'Payment failed'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading payment checkout..." />;

  return (
    <div className="container" style={{ padding: '36px 20px', maxWidth: 960 }}>
      <BookingStepper currentStep={4} />

      <div className="results-layout" style={{ gridTemplateColumns: '1.3fr 1fr' }}>
        <div className="card card-body">
          <h2 style={{ color: 'var(--navy-900)', marginBottom: 6 }}>Complete Your Payment</h2>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.88rem', marginBottom: 20 }}>
            Simulated secure payment gateway • Booking PNR: <strong>{booking?.pnrNumber}</strong>
          </p>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 22 }}>
            {[
              { id: 'CREDIT_CARD', label: 'Credit Card', icon: CreditCard },
              { id: 'DEBIT_CARD', label: 'Debit Card', icon: CreditCard },
              { id: 'UPI', label: 'UPI', icon: Smartphone },
              { id: 'NET_BANKING', label: 'Net Banking', icon: Landmark },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`btn btn-sm ${method === item.id ? 'btn-navy' : 'btn-outline'}`}
                  onClick={() => setMethod(item.id)}
                >
                  <Icon size={15} /> {item.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handlePay} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {(method === 'CREDIT_CARD' || method === 'DEBIT_CARD') && (
              <>
                <div className="form-group">
                  <label className="form-label">Card Number</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="4111 1111 1111 1234"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Card Holder Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Name as on card"
                    value={cardHolderName}
                    onChange={(e) => setCardHolderName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Expiry (MM/YY)</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="12/28"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">CVV</label>
                    <input
                      type="password"
                      className="form-control"
                      placeholder="123"
                      maxLength={4}
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {method === 'UPI' && (
              <div className="form-group">
                <label className="form-label">UPI ID</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="yourname@upi"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  required
                />
              </div>
            )}

            {method === 'NET_BANKING' && (
              <div className="form-group">
                <label className="form-label">Select Bank</label>
                <select
                  className="form-control"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                >
                  <option value="HDFC Bank">HDFC Bank</option>
                  <option value="ICICI Bank">ICICI Bank</option>
                  <option value="State Bank of India">State Bank of India</option>
                  <option value="Axis Bank">Axis Bank</option>
                </select>
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              <Lock size={17} /> {submitting ? 'Processing Payment...' : `Pay ${formatCurrency(booking?.totalAmount)}`}
            </button>
          </form>
        </div>

        <aside className="card card-body">
          <h3 style={{ color: 'var(--navy-900)', marginBottom: 14 }}>Booking Summary</h3>
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>
              {booking?.flight?.origin} ({booking?.flight?.originCode}) → {booking?.flight?.destination} ({booking?.flight?.destinationCode})
            </div>
            <div style={{ fontSize: '0.84rem', color: 'var(--slate-500)', marginTop: 4 }}>
              {booking?.flight?.flightNumber} • {booking?.flight?.airlineName}
            </div>
            <div style={{ fontSize: '0.84rem', color: 'var(--slate-500)' }}>
              {formatDateTime(booking?.flight?.departureTime)}
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--slate-200)', paddingTop: 12, marginBottom: 14 }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--slate-500)', marginBottom: 8 }}>
              PASSENGERS & SEATS
            </div>
            {booking?.passengers?.map((p) => (
              <div
                key={p.id}
                style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: 6 }}
              >
                <span>{p.firstName} {p.lastName}</span>
                <span className="badge badge-sky">Seat {p.seatNumber}</span>
              </div>
            ))}
          </div>

          <div
            style={{
              borderTop: '1px solid var(--slate-200)',
              paddingTop: 14,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ fontWeight: 700 }}>Amount Payable</span>
            <span style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--navy-900)' }}>
              {formatCurrency(booking?.totalAmount)}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
