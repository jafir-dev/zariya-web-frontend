import { renderHook, act } from '@testing-library/react';
import { useRoleAccess } from '@/hooks/useRoleAccess';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/shared/types/user';

// Mock the useAuth hook
jest.mock('@/hooks/useAuth');

describe('useRoleAccess', () => {
  const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('FMC Head access', () => {
    beforeEach(() => {
      mockUseAuth.mockReturnValue({
        user: {
          id: 'fmc-001',
          email: 'fmc@example.com',
          role: UserRole.FMC_HEAD
        }
      });
    });

    it('should grant view access to FMC dashboard', () => {
      const { result } = renderHook(() => useRoleAccess());

      expect(result.current.canViewDashboard('fmc')).toBe(true);
    });

    it('should grant view access to property dashboard', () => {
      const { result } = renderHook(() => useRoleAccess());

      expect(result.current.canViewDashboard('property')).toBe(true);
    });

    it('should deny edit access to FMC dashboard (read-only)', () => {
      const { result } = renderHook(() => useRoleAccess());

      expect(result.current.canEditDashboardData('fmc')).toBe(false);
    });

    it('should deny edit access to property dashboard (read-only)', () => {
      const { result } = renderHook(() => useRoleAccess());

      expect(result.current.canEditDashboardData('property')).toBe(false);
    });

    it('should return appropriate restrictions for FMC dashboard', () => {
      const { result } = renderHook(() => useRoleAccess());

      const restrictions = result.current.getRestrictions('fmc');
      expect(restrictions).toContain('View only access to portfolio data');
    });

    it('should return appropriate restrictions for property dashboard', () => {
      const { result } = renderHook(() => useRoleAccess());

      const restrictions = result.current.getRestrictions('property');
      expect(restrictions).toContain('View only access to property data');
    });

    it('should deny access to technician dashboard', () => {
      const { result } = renderHook(() => useRoleAccess());

      expect(result.current.canViewDashboard('technician')).toBe(false);
      expect(result.current.canEditDashboardData('technician')).toBe(false);
    });
  });

  describe('Building Owner access', () => {
    beforeEach(() => {
      mockUseAuth.mockReturnValue({
        user: {
          id: 'owner-001',
          email: 'owner@example.com',
          role: UserRole.BUILDING_OWNER
        }
      });
    });

    it('should grant view access to property dashboard', () => {
      const { result } = renderHook(() => useRoleAccess());

      expect(result.current.canViewDashboard('property')).toBe(true);
    });

    it('should deny edit access to property dashboard (read-only)', () => {
      const { result } = renderHook(() => useRoleAccess());

      expect(result.current.canEditDashboardData('property')).toBe(false);
    });

    it('should return appropriate restrictions for property dashboard', () => {
      const { result } = renderHook(() => useRoleAccess());

      const restrictions = result.current.getRestrictions('property');
      expect(restrictions).toContain('View only access to owned properties');
    });

    it('should deny access to FMC dashboard', () => {
      const { result } = renderHook(() => useRoleAccess());

      expect(result.current.canViewDashboard('fmc')).toBe(false);
      expect(result.current.canEditDashboardData('fmc')).toBe(false);
    });
  });

  describe('Supervisor access', () => {
    beforeEach(() => {
      mockUseAuth.mockReturnValue({
        user: {
          id: 'supervisor-001',
          email: 'supervisor@example.com',
          role: UserRole.SUPERVISOR
        }
      });
    });

    it('should grant view access to technician dashboard', () => {
      const { result } = renderHook(() => useRoleAccess());

      expect(result.current.canViewDashboard('technician')).toBe(true);
    });

    it('should grant edit access to technician dashboard (can assign and create quotes)', () => {
      const { result } = renderHook(() => useRoleAccess());

      expect(result.current.canEditDashboardData('technician')).toBe(true);
    });

    it('should return appropriate restrictions for technician dashboard', () => {
      const { result } = renderHook(() => useRoleAccess());

      const restrictions = result.current.getRestrictions('technician');
      expect(restrictions).toContain('Can assign technicians and create quotes');
    });

    it('should deny access to FMC dashboard', () => {
      const { result } = renderHook(() => useRoleAccess());

      expect(result.current.canViewDashboard('fmc')).toBe(false);
    });
  });

  describe('Technician access', () => {
    beforeEach(() => {
      mockUseAuth.mockReturnValue({
        user: {
          id: 'tech-001',
          email: 'tech@example.com',
          role: UserRole.TECHNICIAN
        }
      });
    });

    it('should grant view access to technician dashboard', () => {
      const { result } = renderHook(() => useRoleAccess());

      expect(result.current.canViewDashboard('technician')).toBe(true);
    });

    it('should grant edit access to technician dashboard (can update ticket status)', () => {
      const { result } = renderHook(() => useRoleAccess());

      expect(result.current.canEditDashboardData('technician')).toBe(true);
    });

    it('should return appropriate restrictions for technician dashboard', () => {
      const { result } = renderHook(() => useRoleAccess());

      const restrictions = result.current.getRestrictions('technician');
      expect(restrictions).toContain('Can update ticket status and add media');
    });
  });

  describe('Unauthenticated user', () => {
    beforeEach(() => {
      mockUseAuth.mockReturnValue({
        user: null
      });
    });

    it('should deny access to all dashboards', () => {
      const { result } = renderHook(() => useRoleAccess());

      expect(result.current.canViewDashboard('fmc')).toBe(false);
      expect(result.current.canViewDashboard('property')).toBe(false);
      expect(result.current.canViewDashboard('technician')).toBe(false);
      expect(result.current.canViewDashboard('supervisor')).toBe(false);

      expect(result.current.canEditDashboardData('fmc')).toBe(false);
      expect(result.current.canEditDashboardData('property')).toBe(false);
      expect(result.current.canEditDashboardData('technician')).toBe(false);
      expect(result.current.canEditDashboardData('supervisor')).toBe(false);
    });

    it('should return authentication restrictions', () => {
      const { result } = renderHook(() => useRoleAccess());

      const restrictions = result.current.getRestrictions('fmc');
      expect(restrictions).toContain('Not authenticated');
    });
  });

  describe('Access config structure', () => {
    beforeEach(() => {
      mockUseAuth.mockReturnValue({
        user: {
          id: 'fmc-001',
          email: 'fmc@example.com',
          role: UserRole.FMC_HEAD
        }
      });
    });

    it('should return properly structured access config', () => {
      const { result } = renderHook(() => useRoleAccess());

      const config = result.current.getAccessForDashboard('fmc');

      expect(config).toHaveProperty('canEdit', expect.any(Boolean));
      expect(config).toHaveProperty('canDelete', expect.any(Boolean));
      expect(config).toHaveProperty('canCreate', expect.any(Boolean));
      expect(config).toHaveProperty('canView', expect.any(Boolean));
      expect(config).toHaveProperty('restrictions', expect.any(Array));
    });
  });
});