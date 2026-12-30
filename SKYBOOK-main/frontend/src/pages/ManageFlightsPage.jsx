import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import AdminNav from '../components/AdminNav';
import LoadingSpinner from '../components/LoadingSpinner';
import { adminApi } from '../api/services';
import { useNotification } from '../context/NotificationContext';
import { extractErrorMessage, formatCurrency, formatDateTime } from '../utils/formatters';

const EMPTY_FORM = {
  flightNumber: '',
  airlineName: '',
  origin: '',
  originCode: '',
  destination: '',
  destinationCode: '',
  departureTime: '',
  arrivalTime: '',
  basePrice: '',
  businessPrice: '',
  firstClassPrice: '',
  totalSeats: 48,
  aircraftType: 'Airbus A320neo',
  stops: 0,
  status: 'SCHEDULED',
};

export default function ManageFlightsPage() {
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const { notify } = useNotification();

  const loadFlights = () => {
    setLoading(true);
    adminApi
      .getFlights()
      .then(setFlights)
      .catch((err) => notify(extractErrorMessage(err, 'Failed to load flights'), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadFlights();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (flight) => {
    setEditingId(flight.id);
    setForm({
      flightNumber: flight.flightNumber,
      airlineName: flight.airlineName,
      origin: flight.origin,
      originCode: flight.originCode,
      destination: flight.destination,
      destinationCode: flight.destinationCode,
      departureTime: flight.departureTime ? flight.departureTime.slice(0, 16) : '',
      arrivalTime: flight.arrivalTime ? flight.arrivalTime.slice(0, 16) : '',
      basePrice: flight.basePrice,
      businessPrice: flight.businessPrice,
      firstClassPrice: flight.firstClassPrice,
      totalSeats: flight.totalSeats,
      aircraftType: flight.aircraftType || '',
      stops: flight.stops ?? 0,
      status: flight.status || 'SCHEDULED',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        basePrice: Number(form.basePrice),
        businessPrice: form.businessPrice ? Number(form.businessPrice) : null,
        firstClassPrice: form.firstClassPrice ? Number(form.firstClassPrice) : null,
        totalSeats: Number(form.totalSeats),
        stops: Number(form.stops),
      };
      if (editingId) {
        await adminApi.updateFlight(editingId, payload);
        notify('Flight updated successfully', 'success');
      } else {
        await adminApi.createFlight(payload);
        notify('Flight created and seat map generated', 'success');
      }
      setModalOpen(false);
      loadFlights();
    } catch (err) {
      notify(extractErrorMessage(err, 'Failed to save flight'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (flight) => {
    if (!window.confirm(`Delete flight ${flight.flightNumber}?`)) return;
    try {
      await adminApi.deleteFlight(flight.id);
      notify('Flight deleted', 'success');
      loadFlights();
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not delete flight'), 'error');
    }
  };

  return (
    <div className="container" style={{ padding: '36px 20px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 20,
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.9rem', color: 'var(--navy-900)' }}>Manage Flights</h1>
          <p style={{ color: 'var(--slate-500)' }}>Create, update, and schedule flights with automated seat maps</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={17} /> Add New Flight
        </button>
      </div>

      <AdminNav />

      {loading ? (
        <LoadingSpinner message="Loading flights..." />
      ) : (
        <div className="card card-body">
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Flight</th>
                  <th>Route</th>
                  <th>Departure</th>
                  <th>Economy / Business / First</th>
                  <th>Seats</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {flights.map((f) => (
                  <tr key={f.id}>
                    <td>
                      <strong>{f.flightNumber}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>{f.airlineName}</div>
                    </td>
                    <td>
                      <strong>{f.originCode} → {f.destinationCode}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>
                        {f.origin} to {f.destination}
                      </div>
                    </td>
                    <td>{formatDateTime(f.departureTime)}</td>
                    <td>
                      {formatCurrency(f.basePrice)} / {formatCurrency(f.businessPrice)} /{' '}
                      {formatCurrency(f.firstClassPrice)}
                    </td>
                    <td>
                      {f.availableSeats} / {f.totalSeats}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          f.status === 'SCHEDULED'
                            ? 'badge-success'
                            : f.status === 'CANCELLED'
                            ? 'badge-danger'
                            : 'badge-warning'
                        }`}
                      >
                        {f.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(f)}>
                          <Pencil size={14} />
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(f)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card card-body">
            <h3 style={{ color: 'var(--navy-900)', marginBottom: 16 }}>
              {editingId ? 'Edit Flight' : 'Add New Flight'}
            </h3>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Flight Number</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="SB-707"
                    value={form.flightNumber}
                    onChange={(e) => setForm({ ...form, flightNumber: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Airline Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="SkyBook Airlines"
                    value={form.airlineName}
                    onChange={(e) => setForm({ ...form, airlineName: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Origin City</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.origin}
                    onChange={(e) => setForm({ ...form, origin: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Origin Airport Code</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="DEL"
                    value={form.originCode}
                    onChange={(e) => setForm({ ...form, originCode: e.target.value.toUpperCase() })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Destination City</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.destination}
                    onChange={(e) => setForm({ ...form, destination: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Destination Airport Code</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="BOM"
                    value={form.destinationCode}
                    onChange={(e) => setForm({ ...form, destinationCode: e.target.value.toUpperCase() })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Departure Date & Time</label>
                  <input
                    type="datetime-local"
                    className="form-control"
                    value={form.departureTime}
                    onChange={(e) => setForm({ ...form, departureTime: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Arrival Date & Time</label>
                  <input
                    type="datetime-local"
                    className="form-control"
                    value={form.arrivalTime}
                    onChange={(e) => setForm({ ...form, arrivalTime: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Economy Base Price (INR)</label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    className="form-control"
                    value={form.basePrice}
                    onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Total Seats (6 - 300)</label>
                  <input
                    type="number"
                    min="6"
                    max="300"
                    className="form-control"
                    value={form.totalSeats}
                    onChange={(e) => setForm({ ...form, totalSeats: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Business Price (Optional)</label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    className="form-control"
                    placeholder="Auto 2.1x if blank"
                    value={form.businessPrice}
                    onChange={(e) => setForm({ ...form, businessPrice: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">First Class Price (Optional)</label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    className="form-control"
                    placeholder="Auto 3.25x if blank"
                    value={form.firstClassPrice}
                    onChange={(e) => setForm({ ...form, firstClassPrice: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Aircraft Type</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.aircraftType}
                    onChange={(e) => setForm({ ...form, aircraftType: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Stops</label>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    className="form-control"
                    value={form.stops}
                    onChange={(e) => setForm({ ...form, stops: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Flight Status</label>
                <select
                  className="form-control"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="SCHEDULED">SCHEDULED</option>
                  <option value="DELAYED">DELAYED</option>
                  <option value="CANCELLED">CANCELLED</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Update Flight' : 'Create Flight'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
