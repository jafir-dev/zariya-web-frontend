import axios from 'axios';
import { ApiClient } from '@/lib/utils/api-client';

// Create axios instance
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Export the api service object that the tests expect
export const apiService = {
  get: async <T>(endpoint: string) => {
    const response = await api.get(endpoint);
    return response.data;
  },
  post: async <T>(endpoint: string, data?: any) => {
    const response = await api.post(endpoint, data);
    return response.data;
  },
  put: async <T>(endpoint: string, data?: any) => {
    const response = await api.put(endpoint, data);
    return response.data;
  },
  delete: async <T>(endpoint: string) => {
    const response = await api.delete(endpoint);
    return response.data;
  },
  patch: async <T>(endpoint: string, data?: any) => {
    const response = await api.patch(endpoint, data);
    return response.data;
  },
};

export default api;