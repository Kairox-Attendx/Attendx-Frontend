import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useAppContext } from '../context/AppContext';
import { Plus, CheckSquare, Trash2, Check, Clock, AlertTriangle, ChevronRight, X } from 'lucide-react';

const PRIORITY_BADGE = {
  High:   'badge badge-danger',
  Medium: 'badge badge-warning',
  Low:    'badge badge-success',
};

const STATUS_BADGE = {
  pending:    'badge badge-warning',
  completed:  'badge badge-success',
  overdue:    'badge badge-danger',
};

export default function TasksPage() {
  const { user } = useAppContext();
  const isAdmin = user?.role === 'admin' || user?.role === 'ceo';

  const [tasks, setTasks]         = useState([]);
  const [users, setUsers]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showForm, setShowForm]   = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert]         = useState({ text: '', type: '' });

  const [form, setForm] = useState({
    title: '', description: '', deadline: '',
    priority: 'Medium', assigned_to: '',
  });

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await api.getTasks();
      setTasks(res.tasks || []);
    } catch (e) {
      setAlert({ text: e.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    if (isAdmin) {
      api.getUsers().then(res => setUsers(res.users || [])).catch(() => {});
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setAlert({ text: '', type: '' });
    try {
      const payload = { ...form };
      if (!isAdmin) delete payload.assigned_to;
      await api.createTask(payload);
      setAlert({ text: 'Task created successfully!', type: 'success' });
      setShowForm(false);
      setForm({ title: '', description: '', deadline: '', priority: 'Medium', assigned_to: '' });
      fetchTasks();
    } catch (err) {
      setAlert({ text: err.message, type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleComplete = async (id) => {
    try {
      await api.completeTask(id);
      fetchTasks();
    } catch (e) {
      setAlert({ text: e.message, type: 'error' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.deleteTask(id);
      fetchTasks();
    } catch (e) {
      setAlert({ text: e.message, type: 'error' });
    }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1>Tasks</h1>
          <p>Manage and track all your assigned tasks.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> New Task
        </button>
      </div>

      {alert.text && (
        <div className={`alert alert-${alert.type === 'success' ? 'success' : 'error'}`} style={{ marginBottom: '1.5rem' }}>
          {alert.text}
        </div>
      )}

      {/* Create Task Modal */}
      {showForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
          <div className="card" style={{ width: '100%', maxWidth: '500px', position: 'relative' }}>
            <button onClick={() => setShowForm(false)} style={{ position: 'absolute', top: '1rem', right: '1rem', color: 'var(--color-text-muted)' }}>
              <X size={20} />
            </button>
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckSquare size={18} color="var(--color-primary)" /> Create New Task
            </h3>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="input-group">
                <label>Title</label>
                <input className="form-input" type="text" placeholder="Task title..." value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="input-group">
                <label>Description</label>
                <textarea className="form-input" rows={3} placeholder="Task description..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label>Deadline</label>
                  <input className="form-input" type="date" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} required />
                </div>
                <div className="input-group">
                  <label>Priority</label>
                  <select className="form-input" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} style={{ background: 'rgba(0,0,0,0.25)', color: 'white' }}>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>
              {isAdmin && (
                <div className="input-group">
                  <label>Assign To</label>
                  <select className="form-input" value={form.assigned_to} onChange={e => setForm({ ...form, assigned_to: e.target.value })} style={{ background: 'rgba(0,0,0,0.25)', color: 'white' }}>
                    <option value="">— Select Employee —</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                </div>
              )}
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Creating...' : 'Create Task'}</button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tasks List */}
      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>Loading tasks...</div>
      ) : tasks.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
          <CheckSquare size={40} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
          <p>No tasks yet. Create one to get started!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {tasks.map(task => (
            <div key={task.id} className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 600, color: task.status === 'completed' ? 'var(--color-text-muted)' : 'var(--color-text)', textDecoration: task.status === 'completed' ? 'line-through' : 'none' }}>
                    {task.title}
                  </span>
                  <span className={PRIORITY_BADGE[task.priority] || 'badge badge-info'}>{task.priority}</span>
                  <span className={STATUS_BADGE[task.status] || 'badge badge-info'}>{task.status}</span>
                </div>
                {task.description && <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '0.35rem' }}>{task.description}</p>}
                <div style={{ fontSize: '0.78rem', color: 'var(--color-text-subtle)', display: 'flex', gap: '1rem' }}>
                  {task.deadline && <span>📅 Due: {task.deadline}</span>}
                  {task.assigned_user && <span>👤 {task.assigned_user.name}</span>}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                {task.status !== 'completed' && (
                  <button className="btn btn-success" style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }} onClick={() => handleComplete(task.id)}>
                    <Check size={14} /> Done
                  </button>
                )}
                <button className="btn btn-danger" style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }} onClick={() => handleDelete(task.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
