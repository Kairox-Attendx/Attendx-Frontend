import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Clock, TrendingUp, CheckSquare, CalendarDays } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAppContext();

  const stats = [
    { label: "Today's Status", value: 'Not Checked In', sub: 'Tap Attendance to begin', icon: <Clock size={20} color="#6366f1" /> },
    { label: 'Monthly Hours',  value: '0 hrs',           sub: 'Target: 180 hrs',         icon: <TrendingUp size={20} color="#10b981" /> },
    { label: 'Pending Tasks',  value: '0',                sub: 'No pending tasks',        icon: <CheckSquare size={20} color="#f59e0b" /> },
    { label: 'Leave Balance',  value: '0 days',           sub: 'Paid leaves remaining',   icon: <CalendarDays size={20} color="#ec4899" /> },
  ];

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome back, <strong style={{ color: 'var(--color-text)' }}>{user?.name}</strong>! Here's your overview for today.</p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        {stats.map((s) => (
          <div key={s.label} className="stat-card fade-in-up">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="stat-label">{s.label}</span>
              {s.icon}
            </div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Quick Info */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
        <div className="card">
          <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Recent Activity</h3>
          <p style={{ color: 'var(--color-text-subtle)', fontStyle: 'italic' }}>No activity recorded yet today.</p>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Announcements</h3>
          <p style={{ color: 'var(--color-text-subtle)', fontStyle: 'italic' }}>No announcements at this time.</p>
        </div>
      </div>
    </div>
  );
}
