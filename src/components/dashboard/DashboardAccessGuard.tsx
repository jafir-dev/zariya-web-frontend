import { useRoleAccess } from '@/hooks/useRoleAccess';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Lock, Shield } from 'lucide-react';

interface DashboardAccessGuardProps {
  dashboardType: 'fmc' | 'property' | 'technician' | 'supervisor';
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function DashboardAccessGuard({
  dashboardType,
  children,
  fallback
}: DashboardAccessGuardProps) {
  const { canViewDashboard, getRestrictions } = useRoleAccess();

  if (!canViewDashboard(dashboardType)) {
    if (fallback) {
      return <>{fallback}</>;
    }

    const restrictions = getRestrictions(dashboardType);

    return (
      <div className="container mx-auto p-6">
        <Alert className="max-w-2xl mx-auto">
          <div className="flex items-center gap-2 mb-2">
            <Lock className="h-4 w-4" />
            <Shield className="h-4 w-4" />
            <strong className="text-sm">Access Denied</strong>
          </div>
          <AlertDescription className="space-y-2">
            <p>You don't have permission to view this dashboard.</p>
            <div className="bg-gray-50 p-3 rounded-md">
              <p className="text-sm font-medium text-gray-700 mb-1">Restrictions:</p>
              <ul className="text-sm text-gray-600 list-disc list-inside">
                {restrictions.map((restriction, index) => (
                  <li key={index}>{restriction}</li>
                ))}
              </ul>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.history.back()}
              className="mt-3"
            >
              Go Back
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return <>{children}</>;
}

interface ReadOnlySectionProps {
  children: React.ReactNode;
  message?: string;
}

export function ReadOnlySection({ children, message }: ReadOnlySectionProps) {
  return (
    <div className="relative group">
      {children}
      <div className="absolute inset-0 bg-gray-50 bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-200 rounded-md pointer-events-none flex items-center justify-center">
        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <div className="bg-white px-3 py-2 rounded-lg shadow-lg border border-gray-200">
            <p className="text-sm text-gray-600 flex items-center gap-2">
              <Lock className="h-4 w-4" />
              {message || 'This section is read-only'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}