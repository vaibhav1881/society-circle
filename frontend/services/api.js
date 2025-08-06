import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Create axios instance
const api = axios.create({
  baseURL: 'http://localhost:5000/api', // Change this to your backend URL
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, clear storage and redirect to login
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
      // You can dispatch a logout action here if using Redux
    }
    return Promise.reject(error);
  }
);

// Authentication API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  signup: (userData) => api.post('/auth/signup', userData),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (profileData) => api.put('/auth/profile', profileData),
  updateFcmToken: (fcmToken) => api.put('/auth/fcm-token', { fcmToken }),
  changePassword: (currentPassword, newPassword) =>
    api.put('/auth/change-password', { currentPassword, newPassword }),
};

// Items API
export const itemsAPI = {
  getItems: (params) => api.get('/items', { params }),
  getItem: (id) => api.get(`/items/${id}`),
  createItem: (itemData) => api.post('/items', itemData),
  updateItem: (id, itemData) => api.put(`/items/${id}`, itemData),
  deleteItem: (id) => api.delete(`/items/${id}`),
  requestBorrow: (id, borrowData) => api.post(`/items/${id}/request`, borrowData),
  getMyItems: (params) => api.get('/items/my-items', { params }),
  getCategories: () => api.get('/items/categories'),
};

// Borrow Requests API
export const borrowRequestsAPI = {
  getBorrowRequests: (params) => api.get('/borrow-requests', { params }),
  getBorrowRequest: (id) => api.get(`/borrow-requests/${id}`),
  approveRequest: (id, data) => api.put(`/borrow-requests/${id}/approve`, data),
  rejectRequest: (id, data) => api.put(`/borrow-requests/${id}/reject`, data),
  markPickup: (id) => api.put(`/borrow-requests/${id}/pickup`),
  markReturn: (id) => api.put(`/borrow-requests/${id}/return`),
  cancelRequest: (id) => api.put(`/borrow-requests/${id}/cancel`),
  rateTransaction: (id, ratingData) => api.post(`/borrow-requests/${id}/rate`, ratingData),
};

// File upload helper
export const uploadFile = async (file, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);

  return api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress) {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(percentCompleted);
      }
    },
  });
};

export default api; 