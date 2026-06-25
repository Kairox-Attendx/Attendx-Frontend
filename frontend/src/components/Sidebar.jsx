import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { 
  LayoutDashboard, MapPin, CalendarDays,
  CheckSquare, MessageSquare, User, LogOut, Monitor
} from 'lucide-react';

export default function Sidebar() {
  const { user, logout, unreadCount } = useAppContext();
  const navigate = useNavigate();

  const isAdmin = user?.role === 'admin' || user?.role === 'ceo';

  const navItems = [
    { name: 'Dashboard',   path: '/',              icon: <LayoutDashboard size={18} /> },
    { name: 'Attendance',  path: '/attendance',    icon: <MapPin size={18} /> },
    { name: 'Leaves',      path: '/leaves',        icon: <CalendarDays size={18} /> },
    { name: 'Tasks',       path: '/tasks',         icon: <CheckSquare size={18} /> },
    { name: 'Chat',        path: '/chat',          icon: <MessageSquare size={18} /> },
    { name: 'Profile',     path: '/profile',       icon: <User size={18} /> },
    ...(isAdmin ? [{ name: 'Screenshots', path: '/screenshots', icon: <Monitor size={18} /> }] : []),
  ];

  return (
    <div className="sidebar">
      {/* Brand */}
      <div className="sidebar-brand">
        <h2 className="gradient-text-animate" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem', fontWeight: 700 }}>
          <MapPin size={20} /> Kairox
        </h2>
        <p style={{ color: 'var(--color-text-subtle)', fontSize: '0.75rem', marginTop: '0.25rem' }}>Attendance Portal</p>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            {item.icon}
            <span>{item.name}</span>
            {item.name === 'Chat' && unreadCount > 0 && (
              <span className="badge badge-danger" style={{ marginLeft: 'auto', padding: '0.1rem 0.45rem' }}>
                {unreadCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User Footer */}
      <div className="sidebar-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
          <div style={{
            width: '38px', height: '38px', borderRadius: '50%', flexShrink: 0,
            background: 'linear-gradient(135deg, var(--color-primary), #818cf8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: '0.9rem', color: 'white'
          }}>
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--color-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.name || 'User'}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'capitalize' }}>
              {user?.role || 'employee'}
            </div>
          </div>
        </div>
        <button
          onClick={logout}
          className="btn btn-danger"
          style={{ width: '100%', fontSize: '0.85rem', padding: '0.6rem 1rem' }}
        >
          <LogOut size={16} /> Logout
        </button>
      </div>
    </div>
  );
}
