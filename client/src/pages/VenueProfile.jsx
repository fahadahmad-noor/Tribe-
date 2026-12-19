import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import MapEmbed from '../components/ui/MapEmbed';

const VenueProfile = () => {
  const { id } = useParams();
  const [venue, setVenue] = useState(null);
  const [slots, setSlots] = useState([]);
  const [bookingId, setBookingId] = useState('');
  const [bookedMsg, setBookedMsg] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/venues/${id}`),
      api.get(`/venues/${id}/slots`, { params: { status: 'AVAILABLE' } }),
    ])
      .then(([vRes, sRes]) => {
        setVenue(vRes.data.venue);
        setSlots(sRes.data.slots || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handleBookSlot = async (slotId) => {
    setBookingId(slotId);
    setBookedMsg('');
    try {
      await api.post(`/venues/${id}/slots/${slotId}/book`);
      setSlots(prev => prev.filter(s => s._id !== slotId));
      setBookedMsg('Slot booked successfully!');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to book slot');
    } finally {
      setBookingId('');
    }
  };

  if (loading) return <div className="page container"><div className="skeleton skeleton-card mt-6" /></div>;
  if (!venue) return <div className="page container"><h2>Venue not found</h2></div>;

  return (
    <div className="page" id="venue-profile-page">
      <div className="container" style={{maxWidth:800}}>
        <div className="card card-body mb-6">
          <h1>{venue.name}</h1>
          <p className="text-secondary mt-1">📍 {venue.location?.address}</p>
          {venue.location?.coordinates && venue.location.coordinates[0] !== 0 && (
            <MapEmbed coordinates={venue.location.coordinates} address={venue.location.address} />
          )}
          {venue.description && <p className="mt-3">{venue.description}</p>}
          <div className="flex flex-wrap gap-2 mt-4">
            {venue.sportsSupported?.map(s => <span key={s} className="badge badge-sport">{s}</span>)}
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            {venue.amenities?.map(a => <span key={a} className="badge badge-completed">{a}</span>)}
          </div>
        </div>

        <h2 className="mb-4">Pitches ({venue.pitches?.length})</h2>
        <div className="grid grid-auto gap-4 mb-6">
          {venue.pitches?.filter(p=>p.isActive).map((p,i) => (
            <div key={i} className="card card-body">
              <h3>{p.name}</h3>
              <div className="flex flex-wrap gap-1 mt-2">{p.sports?.map(s=><span key={s} className="badge badge-sport">{s}</span>)}</div>
              {p.hourlyRate > 0 && <p className="text-sm text-muted mt-2">From {p.hourlyRate} / hour</p>}
            </div>
          ))}
        </div>

        <h2 className="mb-4">Available Time Slots ({slots.length})</h2>
        {bookedMsg && <p className="text-sm mb-3" style={{ color: 'var(--accent-secondary)', fontWeight: 600 }}>{bookedMsg}</p>}
        {slots.length === 0 ? (
          <div className="card card-body mb-6 text-muted">No upcoming slots available right now.</div>
        ) : (
          <div className="flex flex-col gap-2 mb-6">
            {slots.slice(0, 12).map(s => (
              <div key={s._id} className="card card-body flex items-center justify-between gap-3" style={{ padding: 'var(--space-3) var(--space-4)' }}>
                <div>
                  <span className="font-semibold">{s.pitchName}</span>
                  <span className="text-sm text-secondary ml-3">
                    {new Date(s.startTime).toLocaleDateString()} · {new Date(s.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} – {new Date(s.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                {venue.verificationStatus === 'VERIFIED' && (
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={bookingId === s._id}
                    onClick={() => handleBookSlot(s._id)}
                  >
                    {bookingId === s._id ? 'Booking...' : venue.bookingMode === 'REQUEST' ? 'Request Slot' : 'Book Slot'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="card card-body">
          <h3>Contact</h3>
          {venue.contactPhone && <p className="text-secondary mt-2">📱 {venue.contactPhone}</p>}
          {venue.contactEmail && <p className="text-secondary">✉️ {venue.contactEmail}</p>}
        </div>
      </div>
    </div>
  );
};

export default VenueProfile;


