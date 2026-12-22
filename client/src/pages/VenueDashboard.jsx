import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../api/axios';

const VenueDashboard = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [venue, setVenue] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slotForm, setSlotForm] = useState({
    pitchName: '',
    date: new Date().toISOString().slice(0, 10),
    startHour: 16,
    endHour: 22,
    slotDurationHours: 2,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const vRes = await api.get('/venues/mine');
        const myVenue = vRes.data.venues?.[0] || null;
        if (myVenue) {
          setVenue(myVenue);
          setSlotForm(prev => ({ ...prev, pitchName: myVenue.pitches?.[0]?.name || 'Main Pitch' }));
          const [bRes, sRes] = await Promise.all([
            api.get(`/venues/${myVenue._id}/history`),
            api.get(`/venues/${myVenue._id}/slots`),
          ]);
          setBookings(bRes.data.bookings || []);
          setSlots(sRes.data.slots || []);
          socket?.emit('join_venue_room', myVenue._id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user?._id, socket]);

  const venueId = venue?._id;
  useEffect(() => {
    if (!socket || !venueId) return;
    socket.on('booking_received', (slot) => setBookings(prev => [slot, ...prev]));
    socket.on('booking_cancelled', (slot) => setBookings(prev => prev.filter(b => b._id !== slot._id)));
    return () => { socket.off('booking_received'); socket.off('booking_cancelled'); };
  }, [socket, venueId]);

  const toggleBookingMode = async () => {
    if (!venue) return;
    const nextMode = venue.bookingMode === 'REQUEST' ? 'INSTANT' : 'REQUEST';
    try {
      const res = await api.patch(`/venues/${venue._id}`, { bookingMode: nextMode });
      setVenue(res.data.venue);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update booking mode');
    }
  };

  const handleGenerateSlots = async (e) => {
    e.preventDefault();
    if (!venue) return;
    setSaving(true);
    try {
      const res = await api.post(`/venues/${venue._id}/slots`, slotForm);
      setSlots(prev => [...prev, ...(res.data.slots || [])]);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to generate slots');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSlot = async (slot) => {
    if (!venue || slot.status === 'BOOKED') return;
    const nextStatus = slot.status === 'AVAILABLE' ? 'MAINTENANCE' : 'AVAILABLE';
    try {
      const res = await api.patch(`/venues/${venue._id}/slots/${slot._id}`, { status: nextStatus });
      setSlots(prev => prev.map(s => s._id === slot._id ? res.data.slot : s));
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update slot');
    }
  };

  if (loading) return <div className="page container"><div className="skeleton skeleton-card mt-6" /></div>;
  if (!venue) {
    return (
      <div className="page container">
        <div className="empty-state">
          <h3>No venue linked to your account</h3>
          <p className="mb-4">Apply to register your venue first.</p>
          <Link to="/venues/apply" className="btn btn-primary">Apply as Venue</Link>
        </div>
      </div>
    );
  }

  const isVerified = venue.verificationStatus === 'VERIFIED';
  const statusBadgeClass =
    venue.verificationStatus === 'VERIFIED'
      ? 'badge-open'
      : venue.verificationStatus === 'REJECTED'
      ? 'badge-cancelled'
      : 'badge-pending';

  return (
    <div className="page" id="venue-dashboard-page">
      <div className="container">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1>📊 Venue Dashboard</h1>
            <p className="text-secondary">{venue.name}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`badge ${statusBadgeClass}`}>
              {isVerified ? 'Verified ✓' : venue.verificationStatus}
            </span>
            <button className="btn btn-outline btn-sm" onClick={toggleBookingMode}>
              Switch to {venue.bookingMode === 'REQUEST' ? 'Instant Book' : 'Request to Book'}
            </button>
          </div>
        </div>

        <div className="grid grid-3 gap-4 mb-8">
          <div className="card card-body text-center">
            <span className="text-mono" style={{ fontSize: 32, fontWeight: 700 }}>{venue.pitches?.length || 0}</span>
            <p className="text-muted">Pitches</p>
          </div>
          <div className="card card-body text-center">
            <span className="text-mono" style={{ fontSize: 32, fontWeight: 700, color: 'var(--accent-secondary)' }}>{bookings.length}</span>
            <p className="text-muted">Bookings / Blocked</p>
          </div>
          <div className="card card-body text-center">
            <span className="text-mono" style={{ fontSize: 32, fontWeight: 700, color: 'var(--accent-amber)' }}>{venue.bookingMode || 'INSTANT'}</span>
            <p className="text-muted">Booking Mode</p>
          </div>
        </div>

        <div className="card card-body mb-8">
          <h2 className="mb-4">Generate Time Slots</h2>
          <form className="grid grid-auto gap-3 items-end" onSubmit={handleGenerateSlots}>
            <div className="input-group">
              <label className="input-label">Pitch</label>
              {venue.pitches?.length > 0 ? (
                <select className="select" value={slotForm.pitchName} onChange={e => setSlotForm({ ...slotForm, pitchName: e.target.value })}>
                  {venue.pitches.map((p, i) => <option key={i} value={p.name}>{p.name}</option>)}
                </select>
              ) : (
                <input className="input" value={slotForm.pitchName} onChange={e => setSlotForm({ ...slotForm, pitchName: e.target.value })} placeholder="Pitch Name" required />
              )}
            </div>
            <div className="input-group">
              <label className="input-label">Date</label>
              <input type="date" className="input" value={slotForm.date} onChange={e => setSlotForm({ ...slotForm, date: e.target.value })} required />
            </div>
            <div className="input-group">
              <label className="input-label">Start Hour</label>
              <input type="number" className="input" min="0" max="22" value={slotForm.startHour} onChange={e => setSlotForm({ ...slotForm, startHour: Number(e.target.value) })} />
            </div>
            <div className="input-group">
              <label className="input-label">End Hour</label>
              <input type="number" className="input" min="1" max="24" value={slotForm.endHour} onChange={e => setSlotForm({ ...slotForm, endHour: Number(e.target.value) })} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Adding...' : '+ Generate Slots'}
            </button>
          </form>
        </div>

        <h2 className="mb-4">Time Slots ({slots.length})</h2>
        {slots.length === 0 ? <p className="text-muted mb-8">No time slots created yet.</p> : (
          <div className="flex flex-col gap-2 mb-8">
            {slots.slice(0, 20).map(s => (
              <div key={s._id} className="card card-body flex justify-between items-center" style={{ padding: 'var(--space-3) var(--space-4)' }}>
                <div>
                  <span className="font-semibold">{s.pitchName}</span>
                  <p className="text-sm text-muted">
                    {new Date(s.startTime).toLocaleString()} — {new Date(s.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge badge-${s.status === 'AVAILABLE' ? 'open' : s.status === 'BOOKED' ? 'completed' : 'pending'}`}>
                    {s.status}
                  </span>
                  {s.status !== 'BOOKED' && (
                    <button className="btn btn-outline btn-sm" onClick={() => handleToggleSlot(s)}>
                      {s.status === 'AVAILABLE' ? 'Mark Maintenance' : 'Make Available'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <h2 className="mb-4">Recent Bookings</h2>
        {bookings.length === 0 ? <p className="text-muted">No bookings yet.</p> : (
          <div className="flex flex-col gap-2">
            {bookings.map(b => (
              <div key={b._id} className="card card-body flex justify-between items-center" style={{ padding: 'var(--space-3) var(--space-4)' }}>
                <div>
                  <span className="font-semibold">{b.pitchName}</span>
                  <p className="text-sm text-muted">
                    {new Date(b.startTime).toLocaleString()} — {new Date(b.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  {b.bookedByUserId?.name && (
                    <p className="text-xs text-secondary">Organizer: {b.bookedByUserId.name} {b.bookedByUserId.whatsappNumber ? `(${b.bookedByUserId.whatsappNumber})` : ''}</p>
                  )}
                </div>
                <span className={`badge badge-${b.status.toLowerCase()}`}>{b.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default VenueDashboard;


