import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plane, Users, Ticket, IndianRupee } from 'lucide-react';
import AdminNav from '../components/AdminNav';
import LoadingSpinner from '../components/LoadingSpinner';
import { adminApi } from '../api/services';
import { useNotification } from '../context/NotificationContext';
import { extractErrorMessage, formatCurrency, formatDateTime } from '../utils/formatters';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { notify } = useNotification();

  useEffect(() => {
    adminApi
      .getDashboard()
      .then(setStats)
      .catch((err) => notify(extractErrorMessage(err, 'Failed to load dashboard'), 'error'))
      .finally(() => setLoading(false));
  }, [notify]);

  return (
    <div className="container" style={{ padding: '36px 20px' }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: '1.9rem', color: 'var(--navy-900)' }}>Admin Dashboard</h1>
        <p style={{ color: 'var(--slate-500)' }}>Real-time SKYBOOK operations overview from MySQL</p>
      </div>

      <AdminNav />

      {loading ? (
        <LoadingSpinner message="Loading analytics..." />
      ) : (
        <>
          <div className="stats-grid" style={{ marginBottom: 28 }}>
            <div className="stat-card">
              <div>
                <div style={{ fontSize: '0.82rem', color: 'var(--slate-500)', fontWeight: 600 }}>Confirmed Revenue</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                  {formatCurrency(stats?.totalRevenue)}
                </div>
              </div>
              <div className="stat-icon"><IndianRupee size={22} /></div>
            </div>

            <div className="stat-card">
              <div>
                <div style={{ fontSize: '0.82rem', color: 'var(--slate-500)', fontWeight: 600 }}>Total Bookings</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                  {stats?.totalBookings ?? 0}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--slate-500)' }}>
                  {stats?.confirmedBookings ?? 0} confirmed • {stats?.cancelledBookings ?? 0} cancelled
                </div>
              </div>
              <div className="stat-icon"><Ticket size={22} /></div>
            </div>

            <div className="stat-card">
              <div>
                <div style={{ fontSize: '0.82rem', color: 'var(--slate-500)', fontWeight: 600 }}>Total Flights</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                  {stats?.totalFlights ?? 0}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--slate-500)' }}>
                  {stats?.scheduledFlights ?? 0} scheduled
                </div>
              </div>
              <div className="stat-icon"><Plane size={22} /></div>
            </div>

            <div className="stat-card">
              <div>
                <div style={{ fontSize: '0.82rem', color: 'var(--slate-500)', fontWeight: 600 }}>Registered Users</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                  {stats?.totalUsers ?? 0}
                </div>
              </div>
              <div className="stat-icon"><Users size={22} /></div>
            </div>
          </div>

          <div className="card card-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ color: 'var(--navy-900)' }}>Recent Bookings</h3>
              <Link to="/admin/bookings" className="btn btn-outline btn-sm">
                View All Bookings
              </Link>
            </div>

            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>PNR</th>
                    <th>Passenger Account</th>
                    <th>Flight</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(stats?.recentBookings || []).map((b) => (
                    <tr key={b.id}>
                      <td><strong>{b.pnrNumber}</strong></td>
                      <td>
                        <div>{b.userName}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>{b.userEmail}</div>
                      </td>
                      <td>{b.flight.flightNumber} ({b.flight.originCode} → {b.flight.destinationCode})</td>
                      <td>{formatDateTime(b.bookingDate)}</td>
                      <td><strong>{formatCurrency(b.totalAmount)}</strong></td>
                      <td>
                        <span
                          className={`badge ${
                            b.status === 'CONFIRMED'
                              ? 'badge-success'
                              : b.status === 'CANCELLED'
                              ? 'badge-danger'
                              : 'badge-warning'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {(!stats?.recentBookings || stats.recentBookings.length === 0) && (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', color: 'var(--slate-500)' }}>
                        No bookings recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
