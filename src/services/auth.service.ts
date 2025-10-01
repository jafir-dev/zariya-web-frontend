import { apiService } from './api';
import { User } from '@/shared/types/user';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  role: 'TENANT' | 'SUPERVISOR' | 'TECHNICIAN';
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  message: string;
  success: boolean;
}

export class AuthService {
  static async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await apiService.post('/auth/login', credentials);
    return response;
  }

  static async register(data: RegisterData): Promise<AuthResponse> {
    const response = await apiService.post('/auth/register', data);
    return response;
  }

  static async logout(): Promise<void> {
    await apiService.post('/auth/logout');
    // Clear local storage
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  }

  static async refreshToken(): Promise<{ accessToken: string; refreshToken: string }> {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await apiService.post('/auth/refresh', { refreshToken });
    return response;
  }

  static async forgotPassword(email: string): Promise<{ message: string; success: boolean }> {
    return apiService.post('/auth/forgot-password', { email });
  }

  static async resetPassword(token: string, newPassword: string): Promise<{ message: string; success: boolean }> {
    return apiService.post('/auth/reset-password', { token, newPassword });
  }

  static async changePassword(currentPassword: string, newPassword: string): Promise<{ message: string; success: boolean }> {
    return apiService.post('/auth/change-password', { currentPassword, newPassword });
  }

  static async getProfile(): Promise<{ user: User; success: boolean }> {
    return apiService.get('/auth/profile');
  }

  static async updateProfile(data: Partial<User>): Promise<{ user: User; success: boolean; message: string }> {
    return apiService.put('/auth/profile', data);
  }

  // Utility methods
  static isAuthenticated(): boolean {
    return !!localStorage.getItem('auth_token');
  }

  static getCurrentUser(): User | null {
    const userString = localStorage.getItem('user');
    return userString ? JSON.parse(userString) : null;
  }

  static getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  static setTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem('auth_token', accessToken);
    localStorage.setItem('refresh_token', refreshToken);
  }

  static clearTokens(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  }
}