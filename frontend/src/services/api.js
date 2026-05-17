import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
};

// User API
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (userData) => api.put('/users/profile', userData),
  changePassword: (passwordData) => api.put('/users/password', passwordData),
  deleteAccount: (passwordData) => api.delete('/users/account', { data: passwordData }),
  getStats: () => api.get('/users/stats'),
};

// Income API
export const incomeAPI = {
  getAll: (params) => api.get('/income', { params }),
  getById: (id) => api.get(`/income/${id}`),
  create: (incomeData) => api.post('/income', incomeData),
  update: (id, incomeData) => api.put(`/income/${id}`, incomeData),
  delete: (id) => api.delete(`/income/${id}`),
  getCategories: () => api.get('/income/categories/list'),
  getSummaryByCategory: (params) => api.get('/income/summary/category', { params }),
};

// Expense API
export const expenseAPI = {
  getAll: (params) => api.get('/expenses', { params }),
  getById: (id) => api.get(`/expenses/${id}`),
  create: (expenseData) => api.post('/expenses', expenseData),
  update: (id, expenseData) => api.put(`/expenses/${id}`, expenseData),
  delete: (id) => api.delete(`/expenses/${id}`),
  getCategories: () => api.get('/expenses/categories/list'),
  getSummaryByCategory: (params) => api.get('/expenses/summary/category', { params }),
  getMonthlyExpenses: (year) => api.get(`/expenses/summary/monthly/${year}`),
};

// Reports API
export const reportAPI = {
  getSummary: (params) => api.get('/reports/summary', { params }),
  getMonthlyReport: (year, month) => api.get(`/reports/monthly/${year}/${month}`),
  getYearlyReport: (year) => api.get(`/reports/yearly/${year}`),
  getCategoryReport: (params) => api.get('/reports/category', { params }),
  getBalanceTrend: (params) => api.get('/reports/balance-trend', { params }),
};

// Chat API
export const chatAPI = {
  sendMessage: (message) => api.post('/chat', { message }),
};

export default api;