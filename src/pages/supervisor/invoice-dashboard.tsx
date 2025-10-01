import React from 'react';
import { InvoiceDashboard } from '../../components/supervisor/InvoiceDashboard';
import { useAuth } from '../../hooks/useAuth';

const SupervisorInvoiceDashboardPage: React.FC = () => {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <p>Please log in to access the supervisor dashboard.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <InvoiceDashboard supervisorId={user.id} />
    </div>
  );
};

export default SupervisorInvoiceDashboardPage;