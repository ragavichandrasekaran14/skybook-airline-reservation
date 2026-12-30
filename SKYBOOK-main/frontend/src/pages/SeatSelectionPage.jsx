import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Armchair, ArrowRight } from 'lucide-react';
import BookingStepper from '../components/BookingStepper';
import LoadingSpinner from '../components/LoadingSpinner';
import { bookingApi, flightApi } from '../api/services';
import { useNotification } from '../context/NotificationContext';
import { extractErrorMessage, formatCurrency } from '../utils/formatters';

export default function SeatSelectionPage() {
  const { flightId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { notify } = useNotification();

  const [flight, setFlight] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedSeatIds, setSelectedSeatIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const draft = useMemo(() => {
    try {
      const raw = sessionStorage.getItem(`skybook_draft_${flightId}`);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, [flightId]);

  const passengerCount = draft?.passengers?.length || Number(searchParams.get('passengers') || 1);

  useEffect(() => {
    if (!draft) {
      notify('Please enter passenger details first', 'info');
      navigate(`/book/${flightId}/passengers?passengers=${passengerCount}`);
      return;
    }
    Promise.all([flightApi.getById(flightId), flightApi.getSeats(flightId)])
      .then(([flightData, seatData]) => {
        setFlight(flightData);
        setSeats(seatData);
      })
      .catch((err) => notify(extractErrorMessage(err, 'Unable to load seat map'), 'error'))
      .finally(() => setLoading(false));
  }, [draft, flightId, navigate, notify, passengerCount]);

  const rows = useMemo(() => {
    const grouped = new Map();
    for (const seat of seats) {
      const match = seat.seatNumber.match(/^(\d+)([A-F])$/);
      const rowKey = match ? Number(match[1]) : 0;
      if (!grouped.has(rowKey)) grouped.set(rowKey, []);
      grouped.get(rowKey).push(seat);
    }
    return Array.from(grouped.entries()).sort((a, b) => a[0] - b[0]);
  }, [seats]);

  const toggleSeat = (seat) => {
    if (seat.booked) return;
    setSelectedSeatIds((prev) => {
      if (prev.includes(seat.id)) {
        return prev.filter((id) => id !== seat.id);
      }
      if (prev.length >= passengerCount) {
        return [...prev.slice(1), seat.id];
      }
      return [...prev, seat.id];
    });
  };

  const selectedSeats = useMemo(
    () => selectedSeatIds.map((id) => seats.find((s) => s.id === id)).filter(Boolean),
    [selectedSeatIds, seats]
  );

  const totalPrice = selectedSeats.reduce((sum, s) => sum + Number(s.price), 0);

  const handleConfirmSeats = async () => {
    if (selectedSeatIds.length !== passengerCount) {
      notify(`Please select ${passengerCount} seat(s) to continue`, 'error');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        flightId: Number(flightId),
        cabinClass: draft.cabinClass || 'ECONOMY',
        contactEmail: draft.contactEmail,
        contactPhone: draft.contactPhone,
        passengers: draft.passengers.map((p, idx) => ({
          firstName: p.firstName,
          lastName: p.lastName,
          age: p.age,
          gender: p.gender,
          idProofNumber: p.idProofNumber,
          seatId: selectedSeatIds[idx],
        })),
      };
      const booking = await bookingApi.create(payload);
      sessionStorage.removeItem(`skybook_draft_${flightId}`);
      notify(`Seats reserved! PNR: ${booking.pnrNumber}`, 'success');
      navigate(`/payment/${booking.id}`);
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not reserve selected seats'), 'error');
      flightApi.getSeats(flightId).then(setSeats).catch(() => {});
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading cabin seat map..." />;

  return (
    <div className="container" style={{ padding: '36px 20px' }}>
      <BookingStepper currentStep={3} />

      <div className="results-layout" style={{ gridTemplateColumns: '1fr 340px' }}>
        <div className="card card-body">
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <h2 style={{ color: 'var(--navy-900)', marginBottom: 6 }}>
              Select {passengerCount} Seat{passengerCount > 1 ? 's' : ''} — {flight?.flightNumber}
            </h2>
            <p style={{ color: 'var(--slate-500)', fontSize: '0.88rem' }}>
              {flight?.originCode} → {flight?.destinationCode} • {flight?.aircraftType}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap', marginTop: 14, fontSize: '0.8rem' }}>
              <span><span className="badge" style={{ background: '#fffbeb', border: '1px solid #f59e0b', color: '#92400e' }}>First</span></span>
              <span><span className="badge" style={{ background: '#eff6ff', border: '1px solid #1e4273', color: '#0b1f3a' }}>Business</span></span>
              <span><span className="badge" style={{ background: '#f0f9ff', border: '1px solid #38bdf8', color: '#0b1f3a' }}>Economy</span></span>
              <span><span className="badge" style={{ background: '#0ea5e9', color: '#fff' }}>Selected</span></span>
              <span><span className="badge" style={{ background: '#e2e8f0', color: '#94a3b8' }}>Booked</span></span>
            </div>
          </div>

          <div className="cabin-fuselage">
            <div
              style={{
                textAlign: 'center',
                fontSize: '0.75rem',
                fontWeight: 700,
                color: 'var(--slate-400)',
                letterSpacing: '0.12em',
                marginBottom: 16,
              }}
            >
              ▲ COCKPIT / FRONT OF AIRCRAFT ▲
            </div>

            <div className="seat-row" style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--slate-400)', textAlign: 'center' }}>
              <span />
              <span>A</span>
              <span>B</span>
              <span>C</span>
              <span />
              <span>D</span>
              <span>E</span>
              <span>F</span>
            </div>

            {rows.map(([rowNum, rowSeats]) => {
              const byCol = Object.fromEntries(
                rowSeats.map((s) => [s.seatNumber.replace(/^\d+/, ''), s])
              );
              const renderSeat = (col) => {
                const seat = byCol[col];
                if (!seat) return <span key={col} />;
                const isSelected = selectedSeatIds.includes(seat.id);
                const cls = seat.seatClass.toLowerCase();
                return (
                  <button
                    key={seat.id}
                    type="button"
                    disabled={seat.booked}
                    className={`seat-btn ${cls} ${seat.booked ? 'booked' : ''} ${isSelected ? 'selected' : ''}`}
                    title={`${seat.seatNumber} • ${seat.seatClass} (${seat.seatType}) • ${formatCurrency(seat.price)}`}
                    onClick={() => toggleSeat(seat)}
                  >
                    <span>{seat.seatNumber}</span>
                  </button>
                );
              };

              return (
                <div key={rowNum} className="seat-row">
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--slate-400)' }}>
                    {rowNum}
                  </span>
                  {['A', 'B', 'C'].map(renderSeat)}
                  <span />
                  {['D', 'E', 'F'].map(renderSeat)}
                </div>
              );
            })}
          </div>
        </div>

        <aside className="card card-body" style={{ position: 'sticky', top: 90 }}>
          <h3 style={{ color: 'var(--navy-900)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Armchair size={18} color="#0ea5e9" /> Seat Assignment
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
            {draft?.passengers?.map((p, idx) => {
              const seat = selectedSeats[idx];
              return (
                <div
                  key={idx}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    background: 'var(--slate-50)',
                    border: '1px solid var(--slate-200)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                      {p.firstName} {p.lastName}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--slate-500)' }}>
                      {seat ? `${seat.seatClass} • ${seat.seatType}` : 'Click a seat on map'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className={`badge ${seat ? 'badge-sky' : 'badge-warning'}`}>
                      {seat ? seat.seatNumber : 'Unassigned'}
                    </span>
                    {seat && (
                      <div style={{ fontSize: '0.8rem', fontWeight: 700, marginTop: 4 }}>
                        {formatCurrency(seat.price)}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              borderTop: '1px solid var(--slate-200)',
              paddingTop: 14,
              marginBottom: 18,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ fontWeight: 600, color: 'var(--slate-600)' }}>Total Fare</span>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy-900)' }}>
              {formatCurrency(totalPrice)}
            </span>
          </div>

          <button
            className="btn btn-primary btn-lg"
            style={{ width: '100%' }}
            disabled={submitting || selectedSeatIds.length !== passengerCount}
            onClick={handleConfirmSeats}
          >
            {submitting ? 'Reserving Seats...' : 'Proceed to Payment'} <ArrowRight size={18} />
          </button>
        </aside>
      </div>
    </div>
  );
}
