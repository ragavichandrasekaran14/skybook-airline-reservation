import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Plane, Users, Ticket } from 'lucide-react';

export default function AdminNav() {
  const linkStyle = ({ isActive }) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '10px 16px',
    borderRadius: 8,
    fontWeight: 600,
    fontSize: '0.9rem',
    background: isActive ? '#0b1f3a' : '#ffffff',
    color: isActive ? '#ffffff' : '#334155',
    border: '1px solid #cbd5e1',
  });

  return (
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 24 }}>
      <NavLink to="/admin" end style={linkStyle}>
        <LayoutDashboard size={16} /> Dashboard
      </NavLink>
      <NavLink to="/admin/flights" style={linkStyle}>
        <Plane size={16} /> Manage Flights
      </NavLink>
      <NavLink to="/admin/users" style={linkStyle}>
        <Users size={16} /> Manage Users
      </NavLink>
      <NavLink to="/admin/bookings" style={linkStyle}>
        <Ticket size={16} /> Manage Bookings
      </NavLink>
    </div>
  );
}
