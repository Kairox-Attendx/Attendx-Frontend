const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Internal wrapper for all API requests
async function fetchApi(endpoint, options = {}) {
  const token = localStorage.getItem('access_token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMessage = 'An error occurred';
    try {
      const errorData = await response.json();
      errorMessage = errorData.message || errorData.error || (typeof errorData === 'string' ? errorData : JSON.stringify(errorData)) || errorMessage;
    } catch (e) {
      // Not JSON
    }
    
    // Auto-logout on token expiration
    if (response.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    throw new Error(errorMessage);
  }

  return response.json();
}

export const api = {
  // 1. Attendance
  checkIn: (lat, lng, photo_url) => fetchApi('/attendance/checkin', { method: 'POST', body: JSON.stringify({ lat, lng, photo_url }) }),
  checkOut: (lat, lng, photo_url) => fetchApi('/attendance/checkout', { method: 'POST', body: JSON.stringify({ lat, lng, photo_url }) }),
  startBreak: () => fetchApi('/attendance/break/start', { method: 'POST' }),
  endBreak: () => fetchApi('/attendance/break/end', { method: 'POST' }),
  getTodayAttendance: () => fetchApi('/attendance/today'),
  getAttendanceSummary: (month, userId) => {
    let url = `/attendance/summary?month=${month}`;
    if (userId) url += `&user_id=${userId}`;
    return fetchApi(url);
  },
  getAttendanceHistory: (month, page = 1) => fetchApi(`/attendance/history?month=${month}&page=${page}&limit=31`),
  getAllAttendance: () => fetchApi('/attendance/all'),

  // 2. Authentication
  login: (email, password) => fetchApi('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () => fetchApi('/auth/logout', { method: 'POST' }),
  getMe: () => fetchApi('/auth/me'),
  forgotPassword: (email) => fetchApi('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (new_password) => fetchApi('/auth/reset-password', { method: 'PATCH', body: JSON.stringify({ new_password }) }),
  confirmReset: (access_token, new_password) => fetchApi('/auth/confirm-reset', { method: 'POST', body: JSON.stringify({ access_token, new_password }) }),

  // 3. Chat
  getMessages: (page = 1) => fetchApi(`/chat/messages?page=${page}&limit=50`),
  sendMessage: (text) => fetchApi('/chat/messages', { method: 'POST', body: JSON.stringify({ text }) }),
  deleteMessage: (id) => fetchApi(`/chat/messages/${id}`, { method: 'DELETE' }),

  // 4. Dashboard
  getDashboardMe: (month) => fetchApi(`/dashboard/me?month=${month}`),
  getDashboardOverview: (month) => fetchApi(`/dashboard/overview?month=${month}`),

  // 5. ImageKit
  getImageKitAuth: () => fetchApi('/imagekit/auth'),

  // 6. Leaves
  applyLeave: (data) => fetchApi('/leaves', { method: 'POST', body: JSON.stringify(data) }),
  getLeaves: (status) => fetchApi(`/leaves${status ? `?status=${status}` : ''}`),
  approveLeave: (id) => fetchApi(`/leaves/${id}/approve`, { method: 'PATCH' }),
  rejectLeave: (id) => fetchApi(`/leaves/${id}/reject`, { method: 'PATCH' }),
  cancelLeave: (id) => fetchApi(`/leaves/${id}`, { method: 'DELETE' }),

  // 7. Notifications
  getNotifications: () => fetchApi('/notifications'),
  markAllNotificationsRead: () => fetchApi('/notifications/read-all', { method: 'PATCH' }),
  markNotificationRead: (id) => fetchApi(`/notifications/${id}/read`, { method: 'PATCH' }),

  // 8. Tasks
  createTask: (data) => fetchApi('/tasks', { method: 'POST', body: JSON.stringify(data) }),
  getTasks: () => fetchApi('/tasks'),
  updateTask: (id, data) => fetchApi(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteTask: (id) => fetchApi(`/tasks/${id}`, { method: 'DELETE' }),
  completeTask: (id) => fetchApi(`/tasks/${id}/complete`, { method: 'PATCH' }),
  requestTaskExtension: (id, data) => fetchApi(`/tasks/${id}/extend`, { method: 'POST', body: JSON.stringify(data) }),
  approveTaskExtension: (id, ext_status) => fetchApi(`/tasks/${id}/extension-approval`, { method: 'PATCH', body: JSON.stringify({ ext_status }) }),

  // 9. Screenshots
  saveScreenshot: (url, taken_at) => fetchApi('/screenshots', { method: 'POST', body: JSON.stringify({ url, taken_at }) }),
  getScreenshots: (user_id, date) => fetchApi(`/screenshots?user_id=${user_id}&date=${date}`),
  getScreenshotsSummary: (date) => fetchApi(`/screenshots/summary?date=${date}`),

  // 10. Users
  getUsers: () => fetchApi('/users'),
  createUser: (data) => fetchApi('/users', { method: 'POST', body: JSON.stringify(data) }),
  updateUser: (id, data) => fetchApi(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  getUserById: (id) => fetchApi(`/users/${id}`),
};
