import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Plus, CalendarDays, Trash2, CheckCircle, XCircle, Clock, X } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const STATUS_BADGE = {
  pending:  'badge badge-warning',
  approved: 'badge badge-success',
  rejected: 'badge badge-danger',
};

export default function LeavesPage() {
  const { user } = useAppContext();
  const isAdmin = user?.role === 'admin' || user?.role === 'ceo';

  const [leaves, setLeaves]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showForm, setShowForm]   = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert]         = useState({ text: '', type: '' });

  const [form, setForm] = useState({
    type: 'Paid Leave',
    from_date: '',
    to_date: '',
    reason: '',
  });

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const res = await api.getLeaves();
      setLeaves(res.leaves || []);
    } catch (e) {
      setAlert({ text: e.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLeaves(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setAlert({ text: '', type: '' });
    try {
      await api.applyLeave(form);
      setAlert({ text: 'Leave applied successfully!', type: 'success' });
      setShowForm(false);
      setForm({ type: 'Paid Leave', from_date: '', to_date: '', reason: '' });
      fetchLeaves();
    } catch (err) {
      setAlert({ text: err.message, type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this leave request?')) return;
    try {
      await api.cancelLeave(id);
      fetchLeaves();
    } catch (e) {
      setAlert({ text: e.message, type: 'error' });
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.approveLeave(id);
      fetchLeaves();
    } catch (e) {
      setAlert({ text: e.message, type: 'error' });
    }
  };

  const handleReject = async (id) => {
    try {
      await api.rejectLeave(id);
      fetchLeaves();
    } catch (e) {
      setAlert({ text: e.message, type: 'error' });
    }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1>Leave Management</h1>
          <p>Apply for leave and track your requests.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> Apply Leave
        </button>
      </div>

      {alert.text && (
        <div className={`alert alert-${alert.type === 'success' ? 'success' : 'error'}`} style={{ marginBottom: '1.5rem' }}>
          {alert.text}
        </div>
      )}

      {/* Apply Leave Modal */}
      {showForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
          <div className="card" style={{ width: '100%', maxWidth: '480px', position: 'relative' }}>
            <button onClick={() => setShowForm(false)} style={{ position: 'absolute', top: '1rem', right: '1rem', color: 'var(--color-text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}>
              <X size={20} />
            </button>
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CalendarDays size={18} color="var(--color-primary)" /> Apply for Leave
            </h3>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="input-group">
                <label>Leave Type</label>
                <select className="form-input" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} required style={{ background: 'rgba(0,0,0,0.25)', color: 'white', borderColor: 'var(--glass-border)' }}>
                  <option value="Paid Leave">Paid Leave</option>
                  <option value="Sick Leave">Sick Leave</option>
                  <option value="Casual Leave">Casual Leave</option>
                  <option value="Unpaid Leave">Unpaid Leave</option>
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label>From Date</label>
                  <input className="form-input" type="date" min={new Date().toISOString().split('T')[0]} value={form.from_date} onChange={e => setForm({ ...form, from_date: e.target.value, to_date: '' })} required style={{ cursor: 'pointer' }} onClick={(e) => e.target.showPicker && e.target.showPicker()} />
                </div>
                <div className="input-group">
                  <label>To Date</label>
                  <input className="form-input" type="date" min={form.from_date || new Date().toISOString().split('T')[0]} value={form.to_date} onChange={e => setForm({ ...form, to_date: e.target.value })} required style={{ cursor: 'pointer' }} onClick={(e) => e.target.showPicker && e.target.showPicker()} />
                </div>
              </div>
              <div className="input-group">
                <label>Reason</label>
                <textarea className="form-input" rows={3} placeholder="Brief reason for leave..." value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} required style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit Request'}</button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Leaves Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading leaves...</div>
        ) : leaves.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            <CalendarDays size={40} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
            <p>No leave requests found. Click "Apply Leave" to create one.</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                {isAdmin && <th>Employee</th>}
                <th>Type</th>
                <th>From</th>
                <th>To</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {leaves.map(leave => (
                <tr key={leave.id}>
                  {isAdmin && <td>{leave.user?.name || '—'}</td>}
                  <td>{leave.type}</td>
                  <td>{leave.from_date}</td>
                  <td>{leave.to_date}</td>
                  <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{leave.reason}</td>
                  <td><span className={STATUS_BADGE[leave.status] || 'badge badge-info'}>{leave.status}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      {isAdmin && leave.status === 'pending' && (
                        <>
                          <button className="btn btn-success" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }} onClick={() => handleApprove(leave.id)}>
                            <CheckCircle size={14} /> Approve
                          </button>
                          <button className="btn btn-danger" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }} onClick={() => handleReject(leave.id)}>
                            <XCircle size={14} /> Reject
                          </button>
                        </>
                      )}
                      {!isAdmin && leave.status === 'pending' && (
                        <button className="btn btn-danger" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }} onClick={() => handleCancel(leave.id)}>
                          <Trash2 size={14} /> Cancel
                        </button>
                      )}
                      {leave.status !== 'pending' && <span style={{ color: 'var(--color-text-subtle)', fontSize: '0.8rem' }}>—</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
