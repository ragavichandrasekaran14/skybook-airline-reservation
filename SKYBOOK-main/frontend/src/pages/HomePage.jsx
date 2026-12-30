import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plane, ShieldCheck, Armchair, FileCheck2, ArrowRight, Clock } from 'lucide-react';
import FlightSearchBar from '../components/FlightSearchBar';
import LoadingSpinner from '../components/LoadingSpinner';
import { flightApi } from '../api/services';
import { formatCurrency, formatDate, formatDuration, formatTime } from '../utils/formatters';

export default function HomePage() {
  const [featuredFlights, setFeaturedFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    flightApi
      .search({ sortBy: 'departure_asc' })
      .then((data) => setFeaturedFlights(data.slice(0, 6)))
      .catch(() => setFeaturedFlights([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="hero">
        <div className="container">
          <div className="hero-badge">
            <Plane size={15} /> Next-Generation Airline Reservations
          </div>
          <h1>Fly Smarter with SKYBOOK</h1>
          <p>
            Search real-time schedules, choose your exact cabin seat on an interactive seat map,
            complete instant payments, and download verified e-tickets with PNR tracking.
          </p>
          <FlightSearchBar />
        </div>
      </section>

      <section className="container" style={{ marginTop: 48 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 20,
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.6rem', color: 'var(--navy-900)' }}>Upcoming Available Flights</h2>
            <p style={{ color: 'var(--slate-500)', fontSize: '0.94rem' }}>
              Live schedules loaded directly from our MySQL flight inventory
            </p>
          </div>
          <Link to="/flights" className="btn btn-outline">
            Explore All Flights <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading live flights..." />
        ) : featuredFlights.length === 0 ? (
          <div className="card card-body" style={{ textAlign: 'center', color: 'var(--slate-500)' }}>
            No flights scheduled right now. Sign in as Admin to add flights.
          </div>
        ) : (
          <div className="form-grid-3">
            {featuredFlights.map((flight) => (
              <div key={flight.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                <div className="card-body" style={{ flex: 1 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 14,
                    }}
                  >
                    <span className="badge badge-navy">{flight.flightNumber}</span>
                    <span className="badge badge-sky">{flight.airlineName}</span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 14,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                        {flight.originCode}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--slate-500)' }}>{flight.origin}</div>
                    </div>
                    <div style={{ textAlign: 'center', color: 'var(--sky-600)' }}>
                      <Plane size={18} />
                      <div style={{ fontSize: '0.75rem', color: 'var(--slate-500)' }}>
                        {formatDuration(flight.durationMinutes)}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                        {flight.destinationCode}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--slate-500)' }}>{flight.destination}</div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.84rem',
                      color: 'var(--slate-600)',
                      padding: '10px 0',
                      borderTop: '1px solid var(--slate-100)',
                      borderBottom: '1px solid var(--slate-100)',
                      marginBottom: 14,
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Clock size={14} /> {formatDate(flight.departureTime)} • {formatTime(flight.departureTime)}
                    </span>
                    <span>{flight.availableSeats} seats left</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--slate-500)' }}>Starting from</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                        {formatCurrency(flight.basePrice)}
                      </div>
                    </div>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        navigate(`/book/${flight.id}/passengers?passengers=1&cabinClass=ECONOMY`)
                      }
                      disabled={flight.availableSeats < 1}
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="container" style={{ marginTop: 56 }}>
        <div className="form-grid-3">
          <div className="card card-body">
            <Armchair size={28} color="#0ea5e9" style={{ marginBottom: 12 }} />
            <h3 style={{ color: 'var(--navy-900)', marginBottom: 6 }}>Interactive Seat Selection</h3>
            <p style={{ color: 'var(--slate-600)', fontSize: '0.92rem' }}>
              Pick Window, Middle, or Aisle seats across First, Business, and Economy cabins with
              transactional double-booking protection.
            </p>
          </div>
          <div className="card card-body">
            <FileCheck2 size={28} color="#0ea5e9" style={{ marginBottom: 12 }} />
            <h3 style={{ color: 'var(--navy-900)', marginBottom: 6 }}>Instant PNR & E-Tickets</h3>
            <p style={{ color: 'var(--slate-600)', fontSize: '0.92rem' }}>
              Every reservation generates a unique PNR number and printable airline boarding pass
              immediately after payment confirmation.
            </p>
          </div>
          <div className="card card-body">
            <ShieldCheck size={28} color="#0ea5e9" style={{ marginBottom: 12 }} />
            <h3 style={{ color: 'var(--navy-900)', marginBottom: 6 }}>Flexible Cancellations</h3>
            <p style={{ color: 'var(--slate-600)', fontSize: '0.92rem' }}>
              Cancel trips directly from My Bookings with transparent fee calculation, automated refund
              tracking, and instant seat release.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
