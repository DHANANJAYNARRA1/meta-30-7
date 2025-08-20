import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001';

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
  login: (credentials: { email: string; password: string }) => 
    api.post('/api/auth/login', credentials),
  register: (userData: any) => 
    api.post('/api/auth/register', userData),
  updatePassword: (passwordData: { currentPassword: string; newPassword: string }) => 
    api.put('/api/users/update-password', passwordData),
  updateProfileImage: (formData: FormData) => 
    api.put('/api/users/update-profile-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),
};

// User APIs
export const userAPI = {
  getUsers: () => api.get('/api/users'),
  createAdmin: (formData: FormData) => 
    api.post('/api/users/create-admin', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),
  deleteUser: (id: string) => api.delete(`/api/users/${id}`),
  updateUserStatus: (id: string, status: string) => 
    api.put(`/api/users/${id}/status`, { status }),
  getWebsiteAnalytics: () => api.get('/api/users/analytics/website'),
};

// Message APIs
export const messageAPI = {
  sendMessage: (messageData: any) => api.post('/api/messages/send', messageData),
};

// Product Interest APIs
export const productAPI = {
  logProductInterest: (productData: any) => 
    api.post('/api/product-interest/log', productData),
  getUserProductInterests: (userId: string) => 
    api.get(`/api/product-interest/user/${userId}`),
  getAllProductInterests: () => api.get('/api/product-interest'),
  updateProductInterestStatus: (id: string, status: string) => 
    api.put(`/api/product-interest/${id}`, { status }),
  getProductInterestStats: () => api.get('/api/product-interest/stats'),
  // New API for product listing
  getProducts: (category?: string) => {
    const url = category ? `/api/products?category=${category}` : '/api/products';
    return api.get(url);
  },
  getProductById: (id: string) => api.get(`/api/products/${id}`),
};

// User Activity APIs
export const activityAPI = {
  logActivity: (activityData: any) => api.post('/api/activity/log', activityData),
  getUserActivity: (userId: string) => api.get(`/api/activity/user/${userId}`),
  getAllActivity: () => api.get('/api/activity'),
  getActivityStats: () => api.get('/api/activity/stats'),
};

// Dashboard APIs
export const dashboardAPI = {
  getKnowledgeInvestorStats: () => api.get('/api/knowledge-investor/stats'),
  getMentorStats: () => api.get('/api/mentor/stats'),
  getOrganizationStats: () => api.get('/api/organization/stats'),
  getFinanceInvestorStats: () => api.get('/api/finance-investor/stats'),
  getSuperAdminKnowledgeInvestorStats: () => 
    api.get('/api/super-admin/knowledge-investor/stats'),
  getSuperAdminFinanceInvestorStats: () => 
    api.get('/api/super-admin/finance-investor/stats'),
};

// Form submission API
export const formAPI = {
  submitContactForm: (formData: any) => api.post('/api/forms/contact', formData),
  submitFeedbackForm: (formData: any) => api.post('/api/forms/feedback', formData),
  submitApplicationForm: (formData: any) => api.post('/api/forms/application', formData),
};

// External APIs integration
export const externalAPI = {
  // Google Maps API
  getGeocode: (address: string) => 
    api.get(`/api/external/maps/geocode?address=${encodeURIComponent(address)}`),
  
  // Weather API
  getWeather: (lat: number, lng: number) => 
    api.get(`/api/external/weather?lat=${lat}&lng=${lng}`),
  
  // Stripe Payment API
  createPaymentIntent: (paymentData: any) => 
    api.post('/api/external/payment/create-intent', paymentData),
  confirmPayment: (paymentId: string, paymentData: any) => 
    api.post(`/api/external/payment/confirm/${paymentId}`, paymentData),
};

// Media APIs
export const mediaAPI = {
  uploadImage: (formData: FormData) => 
    api.post('/api/media/upload/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),
  uploadVideo: (formData: FormData) => 
    api.post('/api/media/upload/video', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),
  getMedia: (type?: string) => {
    const url = type ? `/api/media?type=${type}` : '/api/media';
    return api.get(url);
  },
  deleteMedia: (id: string) => api.delete(`/api/media/${id}`),
};

// Content APIs
export const contentAPI = {
  getBlogs: (page = 1, limit = 10) => 
    api.get(`/api/content/blogs?page=${page}&limit=${limit}`),
  getBlogById: (id: string) => api.get(`/api/content/blogs/${id}`),
  getComments: (contentId: string) => 
    api.get(`/api/content/comments?contentId=${contentId}`),
  addComment: (commentData: any) => api.post('/api/content/comments', commentData),
  deleteComment: (id: string) => api.delete(`/api/content/comments/${id}`),
};

export default api;