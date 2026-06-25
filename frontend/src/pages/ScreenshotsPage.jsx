import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useAppContext } from '../context/AppContext';
import { Image, Calendar, User, ChevronLeft, ChevronRight } from 'lucide-react';

export default function ScreenshotsPage() {
  const { user } = useAppContext();
  const [users, setUsers]           = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [date, setDate]             = useState(new Date().toISOString().split('T')[0]);
  const [screenshots, setScreenshots] = useState([]);
  const [summary, setSummary]       = useState({});
  const [loading, setLoading]       = useState(false);
  const [lightbox, setLightbox]     = useState(null);

  useEffect(() => {
    api.getUsers().then(res => {
      const u = res.users || [];
      setUsers(u);
      if (u.length > 0) setSelectedUser(u[0].id);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (date) {
      api.getScreenshotsSummary(date)
        .then(res => setSummary(res.counts || {}))
        .catch(() => {});
    }
  }, [date]);

  const fetchScreenshots = async () => {
    if (!selectedUser || !date) return;
    setLoading(true);
    try {
      const res = await api.getScreenshots(selectedUser, date);
      setScreenshots(res.screenshots || []);
    } catch (e) {
      setScreenshots([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScreenshots();
  }, [selectedUser, date]);

  const formatTime = (ts) => new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  return (
    <div>
      <div className="page-header">
        <h1>Screenshot Monitor</h1>
        <p>View employee activity screenshots for any date.</p>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <div className="input-group" style={{ flex: 1, minWidth: '200px' }}>
          <label>Employee</label>
          <select
            className="form-input"
            value={selectedUser}
            onChange={e => setSelectedUser(e.target.value)}
            style={{ background: 'rgba(0,0,0,0.25)', color: 'white' }}
          >
            {users.map(u => (
              <option key={u.id} value={u.id}>
                {u.name} {summary[u.id] ? `(${summary[u.id]} screenshots)` : ''}
              </option>
            ))}
          </select>
        </div>
        <div className="input-group" style={{ flex: 1, minWidth: '180px' }}>
          <label>Date</label>
          <input
            className="form-input"
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
          />
        </div>
        <button className="btn btn-primary" onClick={fetchScreenshots} disabled={loading}>
          <Image size={16} /> View Screenshots
        </button>
      </div>

      {/* Summary Badges */}
      {Object.keys(summary).length > 0 && (
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          {users.filter(u => summary[u.id]).map(u => (
            <div key={u.id} style={{
              background: selectedUser === u.id ? 'var(--color-primary)' : 'var(--glass-bg)',
              border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-md)',
              padding: '0.5rem 0.875rem',
              fontSize: '0.8rem',
              color: 'white',
              cursor: 'pointer',
            }} onClick={() => setSelectedUser(u.id)}>
              {u.name} · <strong>{summary[u.id]}</strong>
            </div>
          ))}
        </div>
      )}

      {/* Screenshots Grid */}
      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
          Loading screenshots...
        </div>
      ) : screenshots.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
          <Image size={40} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
          <p>No screenshots found for this employee on {date}.</p>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: '1rem', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
            Showing <strong style={{ color: 'var(--color-text)' }}>{screenshots.length}</strong> screenshots
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
            {screenshots.map((ss, idx) => (
              <div
                key={ss.id}
                style={{ cursor: 'pointer', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--glass-border)', background: 'var(--glass-bg)', transition: 'transform 0.2s' }}
                onClick={() => setLightbox(idx)}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.03)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
              >
                <img
                  src={ss.url}
                  alt={`screenshot ${idx + 1}`}
                  style={{ width: '100%', height: '130px', objectFit: 'cover', display: 'block' }}
                  onError={e => { e.target.style.display = 'none'; }}
                />
                <div style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                  🕐 {formatTime(ss.taken_at)}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Lightbox */}
      {lightbox !== null && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => setLightbox(null)}
        >
          <button onClick={e => { e.stopPropagation(); setLightbox(l => Math.max(0, l - 1)); }} style={{ position: 'absolute', left: '2rem', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', padding: '0.75rem', color: 'white', cursor: 'pointer' }}>
            <ChevronLeft size={24} />
          </button>
          <img
            src={screenshots[lightbox]?.url}
            alt="screenshot"
            style={{ maxWidth: '90vw', maxHeight: '85vh', borderRadius: 'var(--radius-lg)', objectFit: 'contain' }}
            onClick={e => e.stopPropagation()}
          />
          <button onClick={e => { e.stopPropagation(); setLightbox(l => Math.min(screenshots.length - 1, l + 1)); }} style={{ position: 'absolute', right: '2rem', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', padding: '0.75rem', color: 'white', cursor: 'pointer' }}>
            <ChevronRight size={24} />
          </button>
          <div style={{ position: 'absolute', bottom: '1.5rem', color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem' }}>
            {lightbox + 1} / {screenshots.length} · Click outside to close
          </div>
        </div>
      )}
    </div>
  );
}
