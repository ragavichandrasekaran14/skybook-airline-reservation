import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { flightApi } from '../api/services';

export default function FlightSearchBar({ initialValues = {} }) {
  const navigate = useNavigate();
  const [origin, setOrigin] = useState(initialValues.origin || '');
  const [destination, setDestination] = useState(initialValues.destination || '');
  const [date, setDate] = useState(initialValues.date || '');
  const [passengers, setPassengers] = useState(initialValues.passengers || 1);
  const [cabinClass, setCabinClass] = useState(initialValues.cabinClass || 'ECONOMY');
  const [routesMeta, setRoutesMeta] = useState({ origins: [], destinations: [] });

  useEffect(() => {
    flightApi
      .getFilters()
      .then((data) => setRoutesMeta({ origins: data.origins || [], destinations: data.destinations || [] }))
      .catch(() => {});
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (origin.trim()) params.set('origin', origin.trim());
    if (destination.trim()) params.set('destination', destination.trim());
    if (date) params.set('date', date);
    params.set('passengers', String(passengers || 1));
    params.set('cabinClass', cabinClass);
    navigate(`/flights?${params.toString()}`);
  };

  return (
    <form className="search-panel" onSubmit={handleSubmit}>
      <div className="search-grid">
        <div className="form-group">
          <label className="form-label">From (City / Airport)</label>
          <input
            type="text"
            className="form-control"
            list="skybook-origins"
            placeholder="e.g. DEL or New Delhi"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
          />
          <datalist id="skybook-origins">
            {routesMeta.origins.map((o) => (
              <option key={o.code} value={o.code}>
                {o.city} ({o.code})
              </option>
            ))}
          </datalist>
        </div>

        <div className="form-group">
          <label className="form-label">To (City / Airport)</label>
          <input
            type="text"
            className="form-control"
            list="skybook-destinations"
            placeholder="e.g. BOM or Mumbai"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />
          <datalist id="skybook-destinations">
            {routesMeta.destinations.map((d) => (
              <option key={d.code} value={d.code}>
                {d.city} ({d.code})
              </option>
            ))}
          </datalist>
        </div>

        <div className="form-group">
          <label className="form-label">Departure Date</label>
          <input
            type="date"
            className="form-control"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Passengers</label>
          <select
            className="form-control"
            value={passengers}
            onChange={(e) => setPassengers(Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'Passenger' : 'Passengers'}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Cabin Class</label>
          <select
            className="form-control"
            value={cabinClass}
            onChange={(e) => setCabinClass(e.target.value)}
          >
            <option value="ECONOMY">Economy</option>
            <option value="BUSINESS">Business</option>
            <option value="FIRST">First Class</option>
          </select>
        </div>

        <button type="submit" className="btn btn-primary btn-lg">
          <Search size={18} /> Search
        </button>
      </div>
    </form>
  );
}
