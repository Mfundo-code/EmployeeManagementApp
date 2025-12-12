import axios from 'axios';

const API_BASE_URL = 'http://localhost:5062/api';

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to attach token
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

// Add response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  login: (email, password) => 
    api.post('/auth/login', { email, password }),
  
  getUserInfo: (userId) => 
    api.get(`/auth/user/${userId}`),
  
  checkAdminExists: () => 
    api.get('/auth/check-admin'),
};

// Employees API calls
export const employeeAPI = {
  createEmployee: (employeeData) => 
    api.post('/employees', employeeData),
  
  getAllEmployees: () => 
    api.get('/employees'),
  
  getEmployee: (id) => 
    api.get(`/employees/${id}`),
  
  getMyProfile: () => 
    api.get('/employees/profile'),
  
  updateEmployee: (id, updateData) => 
    api.put(`/employees/${id}`, updateData),
  
  deleteEmployee: (id) => 
    api.delete(`/employees/${id}`),
  
  deactivateEmployee: (id) => 
    api.patch(`/employees/${id}/deactivate`),
  
  getMyEmployees: () => 
    api.get('/employees/manager'),
};

export default api;