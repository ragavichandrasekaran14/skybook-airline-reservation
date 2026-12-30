import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Plane, User, LogOut, Menu, X, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-icon">
            <Plane size={20} />
          </span>
          <span>SKYBOOK</span>
        </Link>

        <button
          className="mobile-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" end className="nav-link" onClick={() => setMenuOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/search" className="nav-link" onClick={() => setMenuOpen(false)}>
            Search Flights
          </NavLink>
          <NavLink to="/flights" className="nav-link" onClick={() => setMenuOpen(false)}>
            All Flights
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/my-bookings" className="nav-link" onClick={() => setMenuOpen(false)}>
                My Bookings
              </NavLink>
              <NavLink to="/profile" className="nav-link" onClick={() => setMenuOpen(false)}>
                My Profile
              </NavLink>
            </>
          )}
          {isAdmin && (
            <NavLink to="/admin" className="nav-link" onClick={() => setMenuOpen(false)}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <ShieldCheck size={15} /> Admin
              </span>
            </NavLink>
          )}
        </nav>

        <div className={`nav-actions ${menuOpen ? 'open' : ''}`}>
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="nav-user-pill" onClick={() => setMenuOpen(false)}>
                <User size={15} />
                <span>{user?.fullName?.split(' ')[0]}</span>
                {isAdmin && <span className="badge badge-sky">ADMIN</span>}
              </Link>
              <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
                <LogOut size={15} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline-light btn-sm" onClick={() => setMenuOpen(false)}>
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
