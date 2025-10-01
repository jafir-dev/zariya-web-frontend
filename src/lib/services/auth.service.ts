import { ApiClient } from '../utils/api-client';
import { User, AuthResponse, LoginRequest, RegisterRequest } from '@/types/user';

export class AuthService {
  static async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await ApiClient.request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    // Store tokens
    if (response.success) {
      localStorage.setItem('auth_token', response.data.accessToken);
      localStorage.setItem('refresh_token', response.data.refreshToken);
    }

    return response.data;
  }

  static async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await ApiClient.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    // Store tokens
    if (response.success) {
      localStorage.setItem('auth_token', response.data.accessToken);
      localStorage.setItem('refresh_token', response.data.refreshToken);
    }

    return response.data;
  }

  static async logout(): Promise<void> {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
    // Note: In a real app, you might want to invalidate the token on the server
  }

  static async getCurrentUser(): Promise<User | null> {
    try {
      return await ApiClient.request<User>('/auth/profile');
    } catch {
      return null;
    }
  }

  static isAuthenticated(): boolean {
    return !!localStorage.getItem('auth_token');
  }

  static getAuthToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  static async updateProfile(data: Partial<User>): Promise<User> {
    return ApiClient.request<User>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }
}