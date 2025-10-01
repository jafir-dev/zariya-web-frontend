import {
  getAuthToken,
  setAuthToken,
  removeAuthToken,
  getCurrentUser,
  setCurrentUser,
  setupAuthInterceptors
} from '../auth';

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
});

describe('Auth Utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Token Management', () => {
    it('gets auth token from localStorage', () => {
      const token = 'test-token';
      mockLocalStorage.getItem.mockReturnValue(token);

      const result = getAuthToken();

      expect(mockLocalStorage.getItem).toHaveBeenCalledWith('auth_token');
      expect(result).toBe(token);
    });

    it('returns null when no token is stored', () => {
      mockLocalStorage.getItem.mockReturnValue(null);

      const result = getAuthToken();

      expect(result).toBeNull();
    });

    it('sets auth token in localStorage', () => {
      const token = 'new-token';
      setAuthToken(token);

      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('auth_token', token);
    });

    it('removes auth token from localStorage', () => {
      removeAuthToken();

      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('auth_token');
    });
  });

  describe('User Management', () => {
    const mockUser = {
      id: 'user1',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      role: 'PROCUREMENT',
    };

    it('gets current user from localStorage', () => {
      const userString = JSON.stringify(mockUser);
      mockLocalStorage.getItem.mockReturnValue(userString);

      const result = getCurrentUser();

      expect(mockLocalStorage.getItem).toHaveBeenCalledWith('current_user');
      expect(result).toEqual(mockUser);
    });

    it('returns null when no user is stored', () => {
      mockLocalStorage.getItem.mockReturnValue(null);

      const result = getCurrentUser();

      expect(result).toBeNull();
    });

    it('sets current user in localStorage', () => {
      setCurrentUser(mockUser);

      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('current_user', JSON.stringify(mockUser));
    });
  });

  describe('Setup Auth Interceptors', () => {
    it('sets up auth interceptors when token exists', () => {
      const token = 'test-token';
      mockLocalStorage.getItem.mockReturnValue(token);

      // Mock the require statement
      const mockProcurementService = {
        setupAuth: jest.fn(),
      };

      jest.doMock('@/shared/services/procurement.service', () => ({
        procurementService: mockProcurementService,
      }));

      setupAuthInterceptors();

      expect(mockProcurementService.setupAuth).toHaveBeenCalledWith(token);
    });

    it('does not set up interceptors when no token exists', () => {
      mockLocalStorage.getItem.mockReturnValue(null);

      const mockProcurementService = {
        setupAuth: jest.fn(),
      };

      jest.doMock('@/shared/services/procurement.service', () => ({
        procurementService: mockProcurementService,
      }));

      setupAuthInterceptors();

      expect(mockProcurementService.setupAuth).not.toHaveBeenCalled();
    });
  });

  describe('SSR Safety', () => {
    it('handles server-side rendering gracefully', () => {
      // Mock window as undefined (server-side)
      const originalWindow = global.window;
      delete (global as any).window;

      expect(getAuthToken()).toBeNull();
      expect(getCurrentUser()).toBeNull();

      // These should not throw errors
      setAuthToken('test-token');
      setCurrentUser({ id: 'test', email: 'test@test.com', firstName: 'Test', lastName: 'User', role: 'USER' });
      removeAuthToken();

      // Restore window
      global.window = originalWindow;
    });
  });
});