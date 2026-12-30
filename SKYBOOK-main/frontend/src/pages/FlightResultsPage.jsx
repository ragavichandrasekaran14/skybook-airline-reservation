import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plane, SlidersHorizontal, RotateCcw } from 'lucide-react';
import FlightSearchBar from '../components/FlightSearchBar';
import LoadingSpinner from '../components/LoadingSpinner';
import { flightApi } from '../api/services';
import {
  formatCurrency,
  formatDate,
  formatDuration,
  formatTime,
  getCabinPrice,
} from '../utils/formatters';

export default function FlightResultsPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const origin = searchParams.get('origin') || '';
  const destination = searchParams.get('destination') || '';
  const date = searchParams.get('date') || '';
  const passengers = Number(searchParams.get('passengers') || 1);
  const cabinClass = searchParams.get('cabinClass') || 'ECONOMY';

  const [flights, setFlights] = useState([]);
  const [airlines, setAirlines] = useState([]);
  const [loading, setLoading] = useState(true);

  const [airlineFilter, setAirlineFilter] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [maxStops, setMaxStops] = useState('');
  const [departureSlot, setDepartureSlot] = useState('');
  const [sortBy, setSortBy] = useState('departure_asc');

  useEffect(() => {
    flightApi
      .getFilters()
      .then((meta) => setAirlines(meta.airlines || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { sortBy, passengers, cabinClass };
    if (origin) params.origin = origin;
    if (destination) params.destination = destination;
    if (date) params.date = date;
    if (airlineFilter) params.airline = airlineFilter;
    if (maxPrice) params.maxPrice = maxPrice;
    if (maxStops !== '') params.maxStops = Number(maxStops);
    if (departureSlot) params.departureSlot = departureSlot;

    flightApi
      .search(params)
      .then((data) => setFlights(data))
      .catch(() => setFlights([]))
      .finally(() => setLoading(false));
  }, [origin, destination, date, passengers, cabinClass, airlineFilter, maxPrice, maxStops, departureSlot, sortBy]);

  const resetFilters = () => {
    setAirlineFilter('');
    setMaxPrice('');
    setMaxStops('');
    setDepartureSlot('');
    setSortBy('departure_asc');
  };

  return (
    <div className="container" style={{ padding: '32px 20px' }}>
      <div style={{ marginBottom: 24 }}>
        <FlightSearchBar
          initialValues={{ origin, destination, date, passengers, cabinClass }}
        />
      </div>

      <div className="results-layout">
        <aside className="card card-body">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16,
            }}
          >
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--navy-900)' }}>
              <SlidersHorizontal size={17} /> Filters
            </h3>
            <button className="btn btn-outline btn-sm" onClick={resetFilters}>
              <RotateCcw size={13} /> Reset
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Sort By</label>
              <select
                className="form-control"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="departure_asc">Earliest Departure</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="duration_asc">Shortest Duration</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Airline</label>
              <select
                className="form-control"
                value={airlineFilter}
                onChange={(e) => setAirlineFilter(e.target.value)}
              >
                <option value="">All Airlines</option>
                {airlines.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Stops</label>
              <select
                className="form-control"
                value={maxStops}
                onChange={(e) => setMaxStops(e.target.value)}
              >
                <option value="">Any Stops</option>
                <option value="0">Non-stop Only</option>
                <option value="1">Up to 1 Stop</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Departure Time</label>
              <select
                className="form-control"
                value={departureSlot}
                onChange={(e) => setDepartureSlot(e.target.value)}
              >
                <option value="">Any Time</option>
                <option value="MORNING">Morning (05:00 - 12:00)</option>
                <option value="AFTERNOON">Afternoon (12:00 - 17:00)</option>
                <option value="EVENING">Evening (17:00 - 21:00)</option>
                <option value="NIGHT">Night (21:00 - 05:00)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Max Economy Base Fare (INR)</label>
              <input
                type="number"
                className="form-control"
                placeholder="e.g. 10000"
                min="0"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
          </div>
        </aside>

        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16,
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <h2 style={{ color: 'var(--navy-900)', fontSize: '1.3rem' }}>
              {loading ? 'Searching flights...' : `${flights.length} Flight${flights.length === 1 ? '' : 's'} Found`}
            </h2>
            <span className="badge badge-sky">
              {passengers} {passengers === 1 ? 'Passenger' : 'Passengers'} • {cabinClass}
            </span>
          </div>

          {loading ? (
            <LoadingSpinner message="Fetching matching flights..." />
          ) : flights.length === 0 ? (
            <div className="card card-body" style={{ textAlign: 'center', padding: 48 }}>
              <Plane size={36} color="#94a3b8" style={{ marginBottom: 12 }} />
              <h3 style={{ color: 'var(--navy-900)', marginBottom: 6 }}>No flights match your criteria</h3>
              <p style={{ color: 'var(--slate-500)', marginBottom: 16 }}>
                Try clearing filters, removing the date restriction, or searching another route.
              </p>
              <button className="btn btn-outline" onClick={resetFilters}>
                Clear All Filters
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {flights.map((flight) => {
                const cabinPrice = getCabinPrice(flight, cabinClass);
                return (
                  <div key={flight.id} className="flight-card">
                    <div>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                        <span className="badge badge-navy">{flight.flightNumber}</span>
                        <span className="badge badge-sky">
                          {flight.stops === 0 ? 'Non-stop' : `${flight.stops} Stop`}
                        </span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--navy-900)' }}>
                        {flight.airlineName}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--slate-500)' }}>
                        {flight.aircraftType} • {flight.availableSeats} seats open
                      </div>
                    </div>

                    <div className="route-timeline">
                      <div>
                        <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                          {formatTime(flight.departureTime)}
                        </div>
                        <div style={{ fontWeight: 700, color: 'var(--sky-600)' }}>{flight.originCode}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>
                          {flight.origin} • {formatDate(flight.departureTime)}
                        </div>
                      </div>

                      <div className="route-line">
                        <span>{formatDuration(flight.durationMinutes)}</span>
                        <div className="route-track">
                          <Plane size={15} color="#0ea5e9" style={{ background: '#fff', padding: '0 4px' }} />
                        </div>
                        <span>{flight.stops === 0 ? 'Direct' : `${flight.stops} Stop(s)`}</span>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                          {formatTime(flight.arrivalTime)}
                        </div>
                        <div style={{ fontWeight: 700, color: 'var(--sky-600)' }}>{flight.destinationCode}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>
                          {flight.destination} • {formatDate(flight.arrivalTime)}
                        </div>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.76rem', color: 'var(--slate-500)' }}>
                        {cabinClass} fare / seat
                      </div>
                      <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: 10 }}>
                        {formatCurrency(cabinPrice)}
                      </div>
                      <button
                        className="btn btn-primary"
                        style={{ width: '100%' }}
                        disabled={flight.availableSeats < passengers}
                        onClick={() =>
                          navigate(
                            `/book/${flight.id}/passengers?passengers=${passengers}&cabinClass=${cabinClass}`
                          )
                        }
                      >
                        Select Flight
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
