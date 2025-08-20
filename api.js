import axios from 'axios';

// Ensure we have a fallback if environment variables aren't loaded
const API_BASE_URL = 'http://localhost:5001';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth token
api.interceptors.request.use(
  (config) => {
    // Get token from userInfo in localStorage
    const userInfo = localStorage.getItem('userInfo');
    const token = userInfo ? JSON.parse(userInfo).token : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for handling errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized errors
    if (error.response && error.response.status === 401) {
      // Clear local storage and redirect to login
      localStorage.removeItem('userInfo');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  login: (credentials) => 
    api.post('/api/auth/login', credentials),
  register: (userData) => 
    api.post('/api/auth/register', userData),
  updatePassword: (passwordData) => 
    api.put('/api/users/update-password', passwordData),
  updateProfileImage: (formData) => 
    api.put('/api/users/update-profile-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),
  superAdminLogin: (credentials) => 
    api.post('/api/auth/super-admin-login', credentials),
};

// User APIs
export const userAPI = {
  getProfile: () => 
    api.get('/api/users/profile'),
  updateProfile: (userData) => 
    api.put('/api/users/profile', userData),
  getAllUsers: (params) => 
    api.get('/api/users', { params }),
  getUserById: (id) => 
    api.get(`/api/users/${id}`),
  updateUser: (id, userData) => 
    api.put(`/api/users/${id}`, userData),
  deleteUser: (id) => 
    api.delete(`/api/users/${id}`),
  createAdmin: (adminData) => 
    api.post('/api/users/create-admin', adminData),
  getUserStats: () => 
    api.get('/api/users/stats'),
};

// Message APIs
export const messageAPI = {
  getMessages: (params) => 
    api.get('/api/messages', { params }),
  sendMessage: (messageData) => 
    api.post('/api/messages', messageData),
  getMessageById: (id) => 
    api.get(`/api/messages/${id}`),
  deleteMessage: (id) => 
    api.delete(`/api/messages/${id}`),
};

// Product APIs
export const productAPI = {
  getAllProducts: (params) => 
    api.get('/api/products', { params }),
  getProductById: (id) => 
    api.get(`/api/products/${id}`),
  createProduct: (productData) => 
    api.post('/api/products', productData),
  updateProduct: (id, productData) => 
    api.put(`/api/products/${id}`, productData),
  deleteProduct: (id) => 
    api.delete(`/api/products/${id}`),
  registerInterest: (interestData) => 
    api.post('/api/product-interests', interestData),
};

// Activity APIs
export const activityAPI = {
  getUserActivity: (params) => 
    api.get('/api/activity', { params }),
  logActivity: (activityData) => 
    api.post('/api/activity', activityData),
};

// Dashboard APIs
export const dashboardAPI = {
  getStats: () => 
    api.get('/api/dashboard/stats'),
  getRecentActivity: () => 
    api.get('/api/dashboard/recent-activity'),
  getPerformanceMetrics: (params) => 
    api.get('/api/dashboard/performance', { params }),
};

// Form APIs
export const formAPI = {
  submitForm: (formData) => 
    api.post('/api/forms/submit', formData),
  getFormSubmissions: (params) => 
    api.get('/api/forms/submissions', { params }),
};

// External APIs
export const externalAPI = {
  getWeatherData: (location) => 
    api.get(`/api/external/weather?location=${location}`),
  getMarketData: (symbol) => 
    api.get(`/api/external/market?symbol=${symbol}`),
};

// Media APIs
export const mediaAPI = {
  uploadMedia: (formData) => 
    api.post('/api/media/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),
  getMediaList: (params) => 
    api.get('/api/media', { params }),
  deleteMedia: (id) => 
    api.delete(`/api/media/${id}`),
};

// Content APIs
export const contentAPI = {
  getBlogs: (params) => 
    api.get('/api/content/blogs', { params }),
  getBlogById: (id) => 
    api.get(`/api/content/blogs/${id}`),
  createBlog: (blogData) => 
    api.post('/api/content/blogs', blogData),
  updateBlog: (id, blogData) => 
    api.put(`/api/content/blogs/${id}`, blogData),
  deleteBlog: (id) => 
    api.delete(`/api/content/blogs/${id}`),
};