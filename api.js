// API utilities - JavaScript version for compatibility
const API_BASE_URL = window.location.hostname === 'localhost' 
  ? 'http://localhost:5001' 
  : window.location.origin;

// Get auth token helper
const getAuthToken = () => {
  const userInfo = localStorage.getItem('userInfo');
  return userInfo ? JSON.parse(userInfo).token : null;
};

// Basic API helper functions
export const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = getAuthToken();
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
};

// User API functions
export const userAPI = {
  deleteUser: async (userId) => {
    return await apiRequest(`/api/users/${userId}`, {
      method: 'DELETE'
    });
  },
  
  getUsers: async () => {
    return await apiRequest('/api/users');
  },
  
  updateUser: async (userId, userData) => {
    return await apiRequest(`/api/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData)
    });
  }
};

export default {
  apiRequest,
  userAPI,
  API_BASE_URL
};