import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import FlightSearchBar from '../components/FlightSearchBar';
import { flightApi } from '../api/services';

export default function FlightSearchPage() {
  const [routes, setRoutes] = useState({ origins: [], destinations: [], airlines: [] });
  const navigate = useNavigate();

  useEffect(() => {
    flightApi
      .getFilters()
      .then((data) => setRoutes(data))
      .catch(() => {});
  }, []);

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: '2rem', color: 'var(--navy-900)', marginBottom: 8 }}>
          Search Flights
        </h1>
        <p style={{ color: 'var(--slate-500)' }}>
          Find domestic and international flights by route, date, passenger count, and cabin class.
        </p>
      </div>

      <FlightSearchBar />

      <div className="form-grid-2" style={{ marginTop: 36 }}>
        <div className="card card-body">
          <h3 style={{ color: 'var(--navy-900)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <MapPin size={18} color="#0ea5e9" /> Active Departure Airports
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {(routes.origins || []).map((o) => (
              <button
                key={o.code}
                className="btn btn-outline btn-sm"
                onClick={() => navigate(`/flights?origin=${encodeURIComponent(o.code)}`)}
              >
                {o.city} ({o.code}) <ArrowRight size={14} />
              </button>
            ))}
          </div>
        </div>

        <div className="card card-body">
          <h3 style={{ color: 'var(--navy-900)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <MapPin size={18} color="#0ea5e9" /> Active Arrival Airports
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {(routes.destinations || []).map((d) => (
              <button
                key={d.code}
                className="btn btn-outline btn-sm"
                onClick={() => navigate(`/flights?destination=${encodeURIComponent(d.code)}`)}
              >
                {d.city} ({d.code}) <ArrowRight size={14} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
