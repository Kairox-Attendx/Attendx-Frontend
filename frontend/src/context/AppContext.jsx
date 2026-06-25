import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../utils/api';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Initialize session
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('access_token');
      const savedUser = localStorage.getItem('user');
      
      if (token && savedUser) {
        setUser(JSON.parse(savedUser));
        try {
          // Validate token and get fresh user data
          const data = await api.getMe();
          setUser(data.user);
          localStorage.setItem('user', JSON.stringify(data.user));
          
          // Fetch initial notifications
          const notifs = await api.getNotifications();
          if (notifs) {
            setNotifications(notifs.notifications || []);
            setUnreadCount(notifs.unread_count || 0);
          }
        } catch (error) {
          console.error("Failed to restore session:", error);
          // Token invalid or expired
          if (error.message.includes('expired') || error.message.includes('unauthorized')) {
            logout();
          }
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    const data = await api.login(email, password);
    localStorage.setItem('access_token', data.access_token);
    if (data.refresh_token) {
      localStorage.setItem('refresh_token', data.refresh_token);
    }
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch (error) {
      console.error("Logout API failed, continuing client logout:", error);
    } finally {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      setUser(null);
      window.location.href = '/login';
    }
  };

  const value = {
    user,
    setUser,
    loading,
    login,
    logout,
    notifications,
    unreadCount,
    setUnreadCount
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
