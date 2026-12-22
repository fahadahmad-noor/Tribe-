import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Tournaments = () => {
  const { user } = useAuth();
  const [tournaments, setTournaments] = useState([]);
  const [myCaptainSquads, setMyCaptainSquads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [tRes, sRes] = await Promise.all([
          api.get('/tournaments'),
          api.get('/users/me/squads'),
        ]);
        setTournaments(tRes.data.tournaments || []);
        setMyCaptainSquads(
          (sRes.data.squads || []).filter(s => (s.captainId?._id || s.captainId) === user?._id)
        );
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?._id]);

  const handleRegister = async (tournamentId, squadId) => {
    setRegistering(`${tournamentId}:${squadId}`);
    try {
      const res = await api.post(`/tournaments/${tournamentId}/register`, { squadId });
      setTournaments(prev =>
        prev.map(t => (t._id === tournamentId ? res.data.tournament : t))
      );
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to register squad');
    } finally {
      setRegistering('');
    }
  };

  return (
    <div className="page" id="tournaments-page">
      <div className="container">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1>🏆 Tournaments</h1>
            <p className="text-secondary">Browse upcoming local tournaments and register your squad.</p>
          </div>
          <Link to="/squads/create" className="btn btn-outline">Create Squad</Link>
        </div>

        {loading ? (
          <div className="grid grid-auto gap-4">
            {[1, 2, 3].map(i => <div key={i} className="skeleton skeleton-card" />)}
          </div>
        ) : tournaments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🏆</div>
            <h3>No tournaments yet</h3>
            <p>Check back soon for organized brackets and knockout cups.</p>
          </div>
        ) : (
          <div className="grid grid-auto gap-4">
            {tournaments.map(t => {
              const registeredIds = (t.registeredSquads || []).map(s => s._id || s);
              const eligibleSquads = myCaptainSquads.filter(
                s => s.sport === t.sport && !registeredIds.includes(s._id)
              );
              return (
                <div key={t._id} className="card card-body flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <span className="badge badge-sport">{t.sport}</span>
                      <span className={`badge ${t.status === 'CLOSED' ? 'badge-cancelled' : 'badge-open'}`}>
                        {t.status}
                      </span>
                    </div>
                    <h3 className="mb-1">{t.name}</h3>
                    {t.description && <p className="text-sm text-secondary mb-2">{t.description}</p>}
                    <p className="text-sm text-muted">
                      📅 {new Date(t.startDate).toLocaleDateString()} · {t.format} · {t.matchFormat}-a-side
                    </p>
                    <p className="text-sm text-mono mt-1">
                      Teams: {registeredIds.length} / {t.maxTeams}
                    </p>
                  </div>

                  {t.status !== 'CLOSED' && eligibleSquads.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {eligibleSquads.map(s => (
                        <button
                          key={s._id}
                          className="btn btn-primary btn-sm"
                          disabled={registering === `${t._id}:${s._id}`}
                          onClick={() => handleRegister(t._id, s._id)}
                        >
                          {registering === `${t._id}:${s._id}` ? 'Registering...' : `Register ${s.name}`}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Tournaments;
