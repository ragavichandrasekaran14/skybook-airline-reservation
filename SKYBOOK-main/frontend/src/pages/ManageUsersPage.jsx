import { useEffect, useState } from 'react';
import AdminNav from '../components/AdminNav';
import LoadingSpinner from '../components/LoadingSpinner';
import { adminApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { extractErrorMessage, formatDate } from '../utils/formatters';

export default function ManageUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user: currentUser } = useAuth();
  const { notify } = useNotification();

  const loadUsers = () => {
    setLoading(true);
    adminApi
      .getUsers()
      .then(setUsers)
      .catch((err) => notify(extractErrorMessage(err, 'Failed to load users'), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const toggleActive = async (target) => {
    try {
      await adminApi.updateUser(target.id, { active: !target.active });
      notify(`User ${!target.active ? 'activated' : 'deactivated'}`, 'success');
      loadUsers();
    } catch (err) {
      notify(extractErrorMessage(err, 'Failed to update user status'), 'error');
    }
  };

  const toggleRole = async (target) => {
    const nextRole = target.role === 'ADMIN' ? 'USER' : 'ADMIN';
    try {
      await adminApi.updateUser(target.id, { role: nextRole });
      notify(`Role changed to ${nextRole}`, 'success');
      loadUsers();
    } catch (err) {
      notify(extractErrorMessage(err, 'Failed to update user role'), 'error');
    }
  };

  return (
    <div className="container" style={{ padding: '36px 20px' }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: '1.9rem', color: 'var(--navy-900)' }}>Manage Users</h1>
        <p style={{ color: 'var(--slate-500)' }}>View registered travelers, manage roles, and control access</p>
      </div>

      <AdminNav />

      {loading ? (
        <LoadingSpinner message="Loading users..." />
      ) : (
        <div className="card card-body">
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Joined</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <tr key={u.id}>
                      <td><strong>{u.fullName}</strong></td>
                      <td>{u.email}</td>
                      <td>{u.phone || '—'}</td>
                      <td>{formatDate(u.createdAt)}</td>
                      <td>
                        <span className={`badge ${u.role === 'ADMIN' ? 'badge-navy' : 'badge-sky'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${u.active ? 'badge-success' : 'badge-danger'}`}>
                          {u.active ? 'ACTIVE' : 'DISABLED'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            className="btn btn-outline btn-sm"
                            disabled={isSelf}
                            onClick={() => toggleRole(u)}
                          >
                            Make {u.role === 'ADMIN' ? 'USER' : 'ADMIN'}
                          </button>
                          <button
                            className={`btn btn-sm ${u.active ? 'btn-danger' : 'btn-primary'}`}
                            disabled={isSelf}
                            onClick={() => toggleActive(u)}
                          >
                            {u.active ? 'Disable' : 'Enable'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
