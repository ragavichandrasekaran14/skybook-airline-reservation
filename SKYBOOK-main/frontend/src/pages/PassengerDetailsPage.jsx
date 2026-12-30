import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, Users } from 'lucide-react';
import BookingStepper from '../components/BookingStepper';
import LoadingSpinner from '../components/LoadingSpinner';
import { flightApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { formatCurrency, formatDateTime, getCabinPrice } from '../utils/formatters';

export default function PassengerDetailsPage() {
  const { flightId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notify } = useNotification();

  const count = Math.max(1, Math.min(6, Number(searchParams.get('passengers') || 1)));
  const cabinClass = searchParams.get('cabinClass') || 'ECONOMY';

  const [flight, setFlight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [contactPhone, setContactPhone] = useState(user?.phone || '');
  const [passengers, setPassengers] = useState(() =>
    Array.from({ length: count }, (_, idx) => ({
      firstName: idx === 0 && user?.fullName ? user.fullName.split(' ')[0] : '',
      lastName:
        idx === 0 && user?.fullName && user.fullName.includes(' ')
          ? user.fullName.split(' ').slice(1).join(' ')
          : '',
      age: '',
      gender: 'MALE',
      idProofNumber: '',
    }))
  );

  useEffect(() => {
    flightApi
      .getById(flightId)
      .then((data) => setFlight(data))
      .catch(() => {
        notify('Flight not found', 'error');
        navigate('/flights');
      })
      .finally(() => setLoading(false));
  }, [flightId, navigate, notify]);

  const updatePassenger = (index, field, value) => {
    setPassengers((prev) =>
      prev.map((p, idx) => (idx === index ? { ...p, [field]: value } : p))
    );
  };

  const handleContinue = (e) => {
    e.preventDefault();
    if (!contactEmail.trim() || !contactPhone.trim()) {
      notify('Please provide contact email and phone number', 'error');
      return;
    }
    for (let i = 0; i < passengers.length; i++) {
      const p = passengers[i];
      if (!p.firstName.trim() || !p.lastName.trim() || !p.age || Number(p.age) < 1) {
        notify(`Please complete valid details for Passenger ${i + 1}`, 'error');
        return;
      }
    }

    const draft = {
      flightId: Number(flightId),
      cabinClass,
      contactEmail: contactEmail.trim(),
      contactPhone: contactPhone.trim(),
      passengers: passengers.map((p) => ({
        ...p,
        age: Number(p.age),
      })),
    };
    sessionStorage.setItem(`skybook_draft_${flightId}`, JSON.stringify(draft));
    navigate(`/book/${flightId}/seats?passengers=${count}&cabinClass=${cabinClass}`);
  };

  if (loading) return <LoadingSpinner message="Loading flight summary..." />;

  return (
    <div className="container" style={{ padding: '36px 20px', maxWidth: 960 }}>
      <BookingStepper currentStep={2} />

      <div className="card card-body" style={{ marginBottom: 24, background: 'var(--sky-50)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <span className="badge badge-navy" style={{ marginRight: 8 }}>{flight?.flightNumber}</span>
            <strong style={{ color: 'var(--navy-900)' }}>
              {flight?.origin} ({flight?.originCode}) → {flight?.destination} ({flight?.destinationCode})
            </strong>
            <div style={{ fontSize: '0.86rem', color: 'var(--slate-600)', marginTop: 4 }}>
              {flight?.airlineName} • {formatDateTime(flight?.departureTime)}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>{cabinClass} • {count} Passenger(s)</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy-900)' }}>
              From {formatCurrency(getCabinPrice(flight, cabinClass) * count)}
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleContinue} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="card card-body">
          <h3 style={{ color: 'var(--navy-900)', marginBottom: 14 }}>Contact Information</h3>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">E-Ticket Delivery Email</label>
              <input
                type="email"
                className="form-control"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Contact Mobile Number</label>
              <input
                type="tel"
                className="form-control"
                placeholder="e.g. 9876543210"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                required
              />
            </div>
          </div>
        </div>

        {passengers.map((p, index) => (
          <div key={index} className="card card-body">
            <h3 style={{ color: 'var(--navy-900)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Users size={18} color="#0ea5e9" /> Passenger {index + 1}
            </h3>
            <div className="form-grid-3">
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={p.firstName}
                  onChange={(e) => updatePassenger(index, 'firstName', e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={p.lastName}
                  onChange={(e) => updatePassenger(index, 'lastName', e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Age</label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  className="form-control"
                  value={p.age}
                  onChange={(e) => updatePassenger(index, 'age', e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Gender</label>
                <select
                  className="form-control"
                  value={p.gender}
                  onChange={(e) => updatePassenger(index, 'gender', e.target.value)}
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Government ID / Passport Number (Optional)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Passport or National ID"
                  value={p.idProofNumber}
                  onChange={(e) => updatePassenger(index, 'idProofNumber', e.target.value)}
                />
              </div>
            </div>
          </div>
        ))}

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>
            Back
          </button>
          <button type="submit" className="btn btn-primary btn-lg">
            Continue to Seat Selection <ArrowRight size={18} />
          </button>
        </div>
      </form>
    </div>
  );
}
