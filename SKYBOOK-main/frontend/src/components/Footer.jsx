import { Plane } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div
        className="container"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Plane size={18} color="#38bdf8" />
          <strong style={{ color: '#fff', letterSpacing: '0.04em' }}>SKYBOOK</strong>
          <span>— Airline Flight Reservation System</span>
        </div>
        <div style={{ display: 'flex', gap: 20 }}>
          <Link to="/search">Search Flights</Link>
          <Link to="/flights">Browse Routes</Link>
          <Link to="/my-bookings">Manage Booking</Link>
        </div>
      </div>
    </footer>
  );
}
