import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, Plane } from 'lucide-react';
import { authApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { extractErrorMessage } from '../utils/formatters';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { loginSuccess } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      notify('Please enter both email and password', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await authApi.login({ email: email.trim(), password });
      loginSuccess(res);
      notify(`Welcome back, ${res.user.fullName}!`, 'success');
      navigate(res.user.role === 'ADMIN' && redirectTo === '/' ? '/admin' : redirectTo, {
        replace: true,
      });
    } catch (err) {
      notify(extractErrorMessage(err, 'Invalid email or password'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 460, padding: '52px 20px' }}>
      <div className="card">
        <div className="card-body">
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div
              className="brand-icon"
              style={{ margin: '0 auto 12px', width: 46, height: 46 }}
            >
              <Plane size={22} />
            </div>
            <h1 style={{ fontSize: '1.6rem', color: 'var(--navy-900)' }}>Sign In to SKYBOOK</h1>
            <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>
              Access your trips, e-tickets, and seat bookings
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              <LogIn size={18} /> {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.9rem', color: 'var(--slate-600)' }}>
            New to SKYBOOK?{' '}
            <Link to="/register" style={{ color: 'var(--sky-600)', fontWeight: 700 }}>
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
