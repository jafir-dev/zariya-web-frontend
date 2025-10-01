import React from 'react';
import { InvoiceManagement } from '../../components/tenant/InvoiceManagement';
import { useAuth } from '../../hooks/useAuth';

const InvoicesPage: React.FC = () => {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <p>Please log in to view your invoices.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <InvoiceManagement tenantId={user.id} />
    </div>
  );
};

export default InvoicesPage;