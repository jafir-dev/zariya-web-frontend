// Simple authentication context and utilities
export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

// In a real application, this would handle JWT tokens, refresh tokens, etc.
export const getAuthToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('auth_token');
  }
  return null;
};

export const setAuthToken = (token: string): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('auth_token', token);
  }
};

export const removeAuthToken = (): void => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('auth_token');
  }
};

export const getCurrentUser = (): AuthUser | null => {
  if (typeof window !== 'undefined') {
    const userStr = localStorage.getItem('current_user');
    return userStr ? JSON.parse(userStr) : null;
  }
  return null;
};

export const setCurrentUser = (user: AuthUser): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('current_user', JSON.stringify(user));
  }
};

// Set up axios interceptors for authentication
export const setupAuthInterceptors = () => {
  const token = getAuthToken();
  if (token) {
    // Set up authentication for all API services
    const { procurementService } = require('@/shared/services/procurement.service');
    procurementService.setupAuth(token);
  }
};