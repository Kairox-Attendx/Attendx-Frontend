import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { api } from '../utils/api';
import { User, Mail, Phone, Briefcase, Shield, Camera, Save, Key } from 'lucide-react';

export default function ProfilePage() {
  const { user, setUser } = useAppContext();
  const [form, setForm] = useState({ name: '', phone: '', designation: '' });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const [pwForm, setPwForm] = useState({ new_password: '', confirm_password: '' });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMessage, setPwMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        designation: user.designation || '',
      });
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ text: '', type: '' });
    try {
      const res = await api.updateUser(user.id, form);
      // Refresh user in context and localStorage so sidebar updates live
      const updatedUser = { ...user, ...form };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setMessage({ text: 'Profile updated successfully!', type: 'success' });
    } catch (err) {
      setMessage({ text: err.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.confirm_password) {
      setPwMessage({ text: 'Passwords do not match.', type: 'error' });
      return;
    }
    if (pwForm.new_password.length < 6) {
      setPwMessage({ text: 'Password must be at least 6 characters.', type: 'error' });
      return;
    }
    setPwSaving(true);
    setPwMessage({ text: '', type: '' });
    try {
      await api.resetPassword(pwForm.new_password);
      setPwMessage({ text: 'Password changed successfully!', type: 'success' });
      setPwForm({ new_password: '', confirm_password: '' });
    } catch (err) {
      setPwMessage({ text: err.message, type: 'error' });
    } finally {
      setPwSaving(false);
    }
  };

  const infoRows = [
    { icon: <Mail size={16} />, label: 'Email', value: user?.email },
    { icon: <Shield size={16} />, label: 'Role', value: user?.role, capitalize: true },
    { icon: <Briefcase size={16} />, label: 'Designation', value: user?.designation || '—' },
    { icon: <Phone size={16} />, label: 'Phone', value: user?.phone || '—' },
  ];

  return (
    <div>
      <div className="page-header">
        <h1>My Profile</h1>
        <p>View and manage your personal account details.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '1.5rem', alignItems: 'start' }}>

        {/* Left — Avatar & Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card" style={{ textAlign: 'center' }}>
            {/* Avatar */}
            <div style={{ position: 'relative', display: 'inline-block', marginBottom: '1.25rem' }}>
              <div style={{
                width: '90px', height: '90px', borderRadius: '50%', margin: '0 auto',
                background: 'linear-gradient(135deg, var(--color-primary), #818cf8)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '2.25rem', fontWeight: 700, color: 'white',
                border: '3px solid var(--glass-border)',
              }}>
                {user?.profile_photo_url
                  ? <img src={user.profile_photo_url} alt="profile" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                  : user?.name?.charAt(0)?.toUpperCase() || 'U'
                }
              </div>
              <button title="Change photo" style={{
                position: 'absolute', bottom: 0, right: 0,
                width: '28px', height: '28px', borderRadius: '50%',
                background: 'var(--color-primary)', border: '2px solid var(--color-bg)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer',
              }}>
                <Camera size={14} color="white" />
              </button>
            </div>

            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.25rem' }}>{user?.name}</h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', textTransform: 'capitalize' }}>{user?.role}</p>

            {/* Info Rows */}
            <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', textAlign: 'left' }}>
              {infoRows.map((row) => (
                <div key={row.label} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0', borderBottom: '1px solid var(--glass-border)' }}>
                  <span style={{ color: 'var(--color-text-subtle)', flexShrink: 0 }}>{row.icon}</span>
                  <span style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', minWidth: '80px' }}>{row.label}</span>
                  <span style={{ color: 'var(--color-text)', fontSize: '0.875rem', fontWeight: 500, textTransform: row.capitalize ? 'capitalize' : 'none' }}>
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right — Edit Forms */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

          {/* Edit Profile */}
          <div className="card">
            <h3 style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <User size={18} color="var(--color-primary)" /> Edit Profile
            </h3>

            {message.text && (
              <div className={`alert alert-${message.type === 'success' ? 'success' : 'error'}`} style={{ marginBottom: '1rem' }}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Read-only fields from context */}
              <div className="input-group">
                <label>Full Name</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="Your full name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="input-group">
                <label>Email Address</label>
                <input
                  className="form-input"
                  type="email"
                  value={user?.email || ''}
                  readOnly
                  style={{ opacity: 0.6, cursor: 'not-allowed' }}
                />
              </div>
              <div className="input-group">
                <label>Role</label>
                <input
                  className="form-input"
                  type="text"
                  value={user?.role || ''}
                  readOnly
                  style={{ opacity: 0.6, cursor: 'not-allowed', textTransform: 'capitalize' }}
                />
              </div>
              <div className="input-group">
                <label>Phone Number</label>
                <input
                  className="form-input"
                  type="tel"
                  placeholder="e.g. +91 98765 43210"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className="input-group">
                <label>Designation</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="e.g. Frontend Developer"
                  value={form.designation}
                  onChange={(e) => setForm({ ...form, designation: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={saving} style={{ alignSelf: 'flex-start' }}>
                <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>

          {/* Change Password */}
          <div className="card">
            <h3 style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Key size={18} color="var(--color-warning)" /> Change Password
            </h3>

            {pwMessage.text && (
              <div className={`alert alert-${pwMessage.type === 'success' ? 'success' : 'error'}`} style={{ marginBottom: '1rem' }}>
                {pwMessage.text}
              </div>
            )}

            <form onSubmit={handlePasswordChange} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="input-group">
                <label>New Password</label>
                <input
                  className="form-input"
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={pwForm.new_password}
                  onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
                />
              </div>
              <div className="input-group">
                <label>Confirm New Password</label>
                <input
                  className="form-input"
                  type="password"
                  placeholder="Re-enter new password"
                  value={pwForm.confirm_password}
                  onChange={(e) => setPwForm({ ...pwForm, confirm_password: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-warning" disabled={pwSaving} style={{ alignSelf: 'flex-start' }}>
                <Key size={16} /> {pwSaving ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}
