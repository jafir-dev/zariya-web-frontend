import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/shared/types/user';

interface RoleAccessConfig {
  canEdit: boolean;
  canDelete: boolean;
  canCreate: boolean;
  canView: boolean;
  restrictions: string[];
}

export function useRoleAccess() {
  const { user } = useAuth();

  const getAccessForDashboard = (dashboardType: 'fmc' | 'property' | 'technician' | 'supervisor'): RoleAccessConfig => {
    if (!user) {
      return {
        canEdit: false,
        canDelete: false,
        canCreate: false,
        canView: false,
        restrictions: ['Not authenticated']
      };
    }

    switch (user.role) {
      case UserRole.FMC_HEAD:
        if (dashboardType === 'fmc') {
          return {
            canEdit: false, // Read-only access
            canDelete: false,
            canCreate: false,
            canView: true,
            restrictions: ['View only access to portfolio data']
          };
        }
        if (dashboardType === 'property') {
          return {
            canEdit: false,
            canDelete: false,
            canCreate: false,
            canView: true,
            restrictions: ['View only access to property data']
          };
        }
        break;

      case UserRole.BUILDING_OWNER:
        if (dashboardType === 'property') {
          return {
            canEdit: false,
            canDelete: false,
            canCreate: false,
            canView: true,
            restrictions: ['View only access to owned properties']
          };
        }
        break;

      case UserRole.SUPERVISOR:
        // Supervisors have more access, but still read-only on dashboard data
        if (dashboardType === 'technician' || dashboardType === 'supervisor') {
          return {
            canEdit: true, // Can assign and create quotes
            canDelete: false,
            canCreate: false,
            canView: true,
            restrictions: ['Can assign technicians and create quotes']
          };
        }
        break;

      case UserRole.TECHNICIAN:
        if (dashboardType === 'technician') {
          return {
            canEdit: true, // Can update ticket status
            canDelete: false,
            canCreate: false,
            canView: true,
            restrictions: ['Can update ticket status and add media']
          };
        }
        break;

      default:
        break;
    }

    return {
      canEdit: false,
      canDelete: false,
      canCreate: false,
      canView: false,
      restrictions: ['Insufficient permissions for this dashboard']
    };
  };

  const canViewDashboard = (dashboardType: 'fmc' | 'property' | 'technician' | 'supervisor'): boolean => {
    return getAccessForDashboard(dashboardType).canView;
  };

  const canEditDashboardData = (dashboardType: 'fmc' | 'property' | 'technician' | 'supervisor'): boolean => {
    return getAccessForDashboard(dashboardType).canEdit;
  };

  const getRestrictions = (dashboardType: 'fmc' | 'property' | 'technician' | 'supervisor'): string[] => {
    return getAccessForDashboard(dashboardType).restrictions;
  };

  return {
    getAccessForDashboard,
    canViewDashboard,
    canEditDashboardData,
    getRestrictions,
    user
  };
}