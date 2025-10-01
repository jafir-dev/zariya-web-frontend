import { render, screen } from '@testing-library/react';
import { DashboardAccessGuard } from '@/components/dashboard/DashboardAccessGuard';
import { useRoleAccess } from '@/hooks/useRoleAccess';

// Mock the useRoleAccess hook
jest.mock('@/hooks/useRoleAccess');

describe('DashboardAccessGuard', () => {
  const mockUseRoleAccess = useRoleAccess as jest.MockedFunction<typeof useRoleAccess>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('when user has access', () => {
    beforeEach(() => {
      mockUseRoleAccess.mockReturnValue({
        canViewDashboard: () => true,
        getAccessForDashboard: () => ({
          canEdit: false,
          canDelete: false,
          canCreate: false,
          canView: true,
          restrictions: []
        }),
        canEditDashboardData: () => false,
        getRestrictions: () => []
      });
    });

    it('should render children when access is granted', () => {
      render(
        <DashboardAccessGuard dashboardType="fmc">
          <div data-testid="protected-content">Protected Content</div>
        </DashboardAccessGuard>
      );

      expect(screen.getByTestId('protected-content')).toBeInTheDocument();
      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('should not render access denied message', () => {
      render(
        <DashboardAccessGuard dashboardType="fmc">
          <div>Protected Content</div>
        </DashboardAccessGuard>
      );

      expect(screen.queryByText(/access denied/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/you don't have permission/i)).not.toBeInTheDocument();
    });
  });

  describe('when user does not have access', () => {
    beforeEach(() => {
      mockUseRoleAccess.mockReturnValue({
        canViewDashboard: () => false,
        getAccessForDashboard: () => ({
          canEdit: false,
          canDelete: false,
          canCreate: false,
          canView: false,
          restrictions: ['Insufficient permissions for this dashboard']
        }),
        canEditDashboardData: () => false,
        getRestrictions: () => ['Insufficient permissions for this dashboard']
      });
    });

    it('should render access denied message when access is denied', () => {
      render(
        <DashboardAccessGuard dashboardType="fmc">
          <div data-testid="protected-content">Protected Content</div>
        </DashboardAccessGuard>
      );

      expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
      expect(screen.getByText(/access denied/i)).toBeInTheDocument();
      expect(screen.getByText(/you don't have permission to view this dashboard/i)).toBeInTheDocument();
    });

    it('should display restrictions in access denied message', () => {
      render(
        <DashboardAccessGuard dashboardType="fmc">
          <div>Protected Content</div>
        </DashboardAccessGuard>
      );

      expect(screen.getByText(/restrictions:/i)).toBeInTheDocument();
      expect(screen.getByText(/insufficient permissions for this dashboard/i)).toBeInTheDocument();
    });

    it('should show go back button', () => {
      // Mock window.history.back
      const mockBack = jest.fn();
      Object.defineProperty(window, 'history', {
        value: { back: mockBack },
        writable: true
      });

      render(
        <DashboardAccessGuard dashboardType="fmc">
          <div>Protected Content</div>
        </DashboardAccessGuard>
      );

      const goBackButton = screen.getByRole('button', { name: /go back/i });
      expect(goBackButton).toBeInTheDocument();

      goBackButton.click();
      expect(mockBack).toHaveBeenCalled();
    });
  });

  describe('with custom fallback', () => {
    beforeEach(() => {
      mockUseRoleAccess.mockReturnValue({
        canViewDashboard: () => false,
        getAccessForDashboard: () => ({
          canEdit: false,
          canDelete: false,
          canCreate: false,
          canView: false,
          restrictions: ['No access']
        }),
        canEditDashboardData: () => false,
        getRestrictions: () => ['No access']
      });
    });

    it('should render custom fallback when provided', () => {
      render(
        <DashboardAccessGuard
          dashboardType="fmc"
          fallback={<div data-testid="custom-fallback">Custom Fallback</div>}
        >
          <div>Protected Content</div>
        </DashboardAccessGuard>
      );

      expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
      expect(screen.getByTestId('custom-fallback')).toBeInTheDocument();
      expect(screen.getByText('Custom Fallback')).toBeInTheDocument();
      expect(screen.queryByText(/access denied/i)).not.toBeInTheDocument();
    });
  });

  describe('different dashboard types', () => {
    it('should check access for FMC dashboard', () => {
      mockUseRoleAccess.mockReturnValue({
        canViewDashboard: (dashboardType) => dashboardType === 'fmc',
        getAccessForDashboard: () => ({
          canEdit: false,
          canDelete: false,
          canCreate: false,
          canView: true,
          restrictions: []
        }),
        canEditDashboardData: () => false,
        getRestrictions: () => []
      });

      render(
        <DashboardAccessGuard dashboardType="fmc">
          <div>FMC Dashboard</div>
        </DashboardAccessGuard>
      );

      expect(screen.getByText('FMC Dashboard')).toBeInTheDocument();
    });

    it('should check access for property dashboard', () => {
      mockUseRoleAccess.mockReturnValue({
        canViewDashboard: (dashboardType) => dashboardType === 'property',
        getAccessForDashboard: () => ({
          canEdit: false,
          canDelete: false,
          canCreate: false,
          canView: true,
          restrictions: []
        }),
        canEditDashboardData: () => false,
        getRestrictions: () => []
      });

      render(
        <DashboardAccessGuard dashboardType="property">
          <div>Property Dashboard</div>
        </DashboardAccessGuard>
      );

      expect(screen.getByText('Property Dashboard')).toBeInTheDocument();
    });

    it('should check access for technician dashboard', () => {
      mockUseRoleAccess.mockReturnValue({
        canViewDashboard: (dashboardType) => dashboardType === 'technician',
        getAccessForDashboard: () => ({
          canEdit: false,
          canDelete: false,
          canCreate: false,
          canView: true,
          restrictions: []
        }),
        canEditDashboardData: () => false,
        getRestrictions: () => []
      });

      render(
        <DashboardAccessGuard dashboardType="technician">
          <div>Technician Dashboard</div>
        </DashboardAccessGuard>
      );

      expect(screen.getByText('Technician Dashboard')).toBeInTheDocument();
    });

    it('should check access for supervisor dashboard', () => {
      mockUseRoleAccess.mockReturnValue({
        canViewDashboard: (dashboardType) => dashboardType === 'supervisor',
        getAccessForDashboard: () => ({
          canEdit: false,
          canDelete: false,
          canCreate: false,
          canView: true,
          restrictions: []
        }),
        canEditDashboardData: () => false,
        getRestrictions: () => []
      });

      render(
        <DashboardAccessGuard dashboardType="supervisor">
          <div>Supervisor Dashboard</div>
        </DashboardAccessGuard>
      );

      expect(screen.getByText('Supervisor Dashboard')).toBeInTheDocument();
    });
  });
});