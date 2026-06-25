import React from 'react';
import { Construction } from 'lucide-react';

const ComingSoon = ({ title, description }) => (
  <div>
    <div className="page-header">
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
    <div className="card" style={{ maxWidth: '480px', textAlign: 'center', padding: '3rem' }}>
      <Construction size={48} color="var(--color-primary)" style={{ margin: '0 auto 1rem' }} />
      <h3 style={{ marginBottom: '0.5rem', color: 'var(--color-text)' }}>Coming Soon</h3>
      <p>This module is being connected to the backend API. It will be ready shortly.</p>
    </div>
  </div>
);

export const LeavesPage = () => (
  <ComingSoon
    title="Leave Management"
    description="Apply for leaves and track your leave balance."
  />
);

export const TasksPage = () => (
  <ComingSoon
    title="Tasks"
    description="View, create and manage your assigned tasks."
  />
);

export const ChatPage = () => (
  <ComingSoon
    title="Group Chat"
    description="Company-wide team communication channel."
  />
);

export const ProfilePage = () => (
  <ComingSoon
    title="My Profile"
    description="View and update your personal details and photo."
  />
);
