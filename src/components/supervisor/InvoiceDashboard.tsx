import React, { useState, useEffect } from 'react';
import {
  Invoice,
  InvoiceStatus,
  NotificationCategory,
  NotificationType
} from '../../types/invoice';
import { invoiceService } from '../../services/invoice.service';
import { Card } from '../ui/Card';
import Button from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Alert } from '../ui/Alert';
import { Modal } from '../ui/Modal';

interface InvoiceDashboardProps {
  supervisorId: string;
}

export const InvoiceDashboard: React.FC<InvoiceDashboardProps> = ({ supervisorId }) => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showBulkActionModal, setShowBulkActionModal] = useState(false);
  const [selectedAction, setSelectedAction] = useState<'notify' | 'overdue'>('notify');
  const [selectedInvoices, setSelectedInvoices] = useState<string[]>([]);
  const [stats, setStats] = useState({
    totalInvoices: 0,
    paidInvoices: 0,
    overdueInvoices: 0,
    pendingInvoices: 0,
    totalAmount: 0,
    collectedAmount: 0,
  });

  useEffect(() => {
    loadInvoices();
    calculateStats();
  }, [supervisorId]);

  const loadInvoices = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await invoiceService.getInvoicesByUser(supervisorId, 'SUPERVISOR');
      setInvoices(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    const totalInvoices = invoices.length;
    const paidInvoices = invoices.filter(inv => inv.status === InvoiceStatus.PAID).length;
    const overdueInvoices = invoices.filter(inv =>
      inv.status !== InvoiceStatus.PAID && invoiceService.isOverdue(inv.dueDate)
    ).length;
    const pendingInvoices = invoices.filter(inv =>
      inv.status === InvoiceStatus.SENT || inv.status === InvoiceStatus.OVERDUE
    ).length;
    const totalAmount = invoices.reduce((sum, inv) => sum + inv.amount, 0);
    const collectedAmount = invoices
      .filter(inv => inv.status === InvoiceStatus.PAID)
      .reduce((sum, inv) => sum + inv.amount, 0);

    setStats({
      totalInvoices,
      paidInvoices,
      overdueInvoices,
      pendingInvoices,
      totalAmount,
      collectedAmount,
    });
  };

  const handleBulkAction = async () => {
    if (selectedInvoices.length === 0) return;

    try {
      if (selectedAction === 'notify') {
        await invoiceService.sendBulkInvoiceNotifications(selectedInvoices);
      } else {
        await invoiceService.sendBulkOverdueNotifications(selectedInvoices);
      }

      setShowBulkActionModal(false);
      setSelectedInvoices([]);
      // Show success message
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to perform bulk action');
    }
  };

  const handleInvoiceSelect = (invoiceId: string) => {
    setSelectedInvoices(prev =>
      prev.includes(invoiceId)
        ? prev.filter(id => id !== invoiceId)
        : [...prev, invoiceId]
    );
  };

  const selectAllInvoices = () => {
    if (selectedInvoices.length === invoices.length) {
      setSelectedInvoices([]);
    } else {
      setSelectedInvoices(invoices.map(inv => inv.id));
    }
  };

  const getOverdueInvoices = () => {
    return invoices.filter(inv =>
      inv.status !== InvoiceStatus.PAID && invoiceService.isOverdue(inv.dueDate)
    );
  };

  const getStatusBadge = (invoice: Invoice) => {
    const isOverdue = invoiceService.isOverdue(invoice.dueDate);
    const statusColor = invoiceService.getStatusColor(invoice.status);

    if (isOverdue && invoice.status !== InvoiceStatus.PAID) {
      return <Badge variant="destructive">Overdue</Badge>;
    }

    return (
      <Badge variant={statusColor === 'red' ? 'destructive' : 'secondary'}>
        {invoiceService.getStatusText(invoice.status)}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Invoice Dashboard</h1>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setSelectedAction('notify');
              setShowBulkActionModal(true);
            }}
            disabled={invoices.length === 0}
          >
            Send Notifications
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setSelectedAction('overdue');
              setShowBulkActionModal(true);
            }}
            disabled={getOverdueInvoices().length === 0}
          >
            Send Overdue Notices
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="error" onDismiss={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">{stats.totalInvoices}</div>
            <div className="text-sm text-gray-600">Total Invoices</div>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">{stats.paidInvoices}</div>
            <div className="text-sm text-gray-600">Paid Invoices</div>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <div className="text-3xl font-bold text-red-600">{stats.overdueInvoices}</div>
            <div className="text-sm text-gray-600">Overdue Invoices</div>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600">{stats.pendingInvoices}</div>
            <div className="text-sm text-gray-600">Pending Payment</div>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">
              {invoiceService.formatCurrency(stats.totalAmount)}
            </div>
            <div className="text-sm text-gray-600">Total Billed</div>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">
              {invoiceService.formatCurrency(stats.collectedAmount)}
            </div>
            <div className="text-sm text-gray-600">Collected</div>
          </div>
        </Card>
      </div>

      {/* Bulk Actions */}
      <Card>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <input
              type="checkbox"
              checked={selectedInvoices.length === invoices.length && invoices.length > 0}
              onChange={selectAllInvoices}
              className="h-4 w-4"
            />
            <span className="text-sm font-medium">
              {selectedInvoices.length} of {invoices.length} selected
            </span>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedAction('notify');
                setShowBulkActionModal(true);
              }}
              disabled={selectedInvoices.length === 0}
            >
              Send Notifications
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedAction('overdue');
                setShowBulkActionModal(true);
              }}
              disabled={selectedInvoices.length === 0}
            >
              Send Overdue
            </Button>
          </div>
        </div>
      </Card>

      {/* Invoices List */}
      <div className="space-y-4">
        {invoices.length === 0 ? (
          <Card>
            <div className="text-center py-8">
              <p className="text-gray-500">No invoices found</p>
            </div>
          </Card>
        ) : (
          invoices.map((invoice) => (
            <Card key={invoice.id} className="hover:shadow-md transition-shadow">
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-center">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedInvoices.includes(invoice.id)}
                    onChange={() => handleInvoiceSelect(invoice.id)}
                    className="h-4 w-4 mr-3"
                  />
                  <div>
                    <h3 className="font-semibold">{invoice.invoiceNumber}</h3>
                    <p className="text-sm text-gray-600">{invoice.ticketId}</p>
                  </div>
                </div>
                <div>
                  <p className="font-semibold">{invoiceService.formatCurrency(invoice.amount)}</p>
                </div>
                <div>
                  {getStatusBadge(invoice)}
                </div>
                <div>
                  <p className="text-sm">
                    {invoiceService.formatDate(invoice.dueDate)}
                  </p>
                  {invoiceService.isOverdue(invoice.dueDate) && invoice.status !== InvoiceStatus.PAID && (
                    <p className="text-xs text-red-600">
                      {Math.abs(invoiceService.getDaysUntilDue(invoice.dueDate))} days overdue
                    </p>
                  )}
                </div>
                <div>
                  <p className="text-sm text-gray-600">{invoice.tenant?.firstName} {invoice.tenant?.lastName}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => invoiceService.getInvoicePdfUrl(invoice.id).then(url =>
                      invoiceService.downloadPdf(url, `${invoice.invoiceNumber}.pdf`)
                    )}
                  >
                    Download
                  </Button>
                  {invoice.receipts && invoice.receipts.length > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const receipt = invoice.receipts![0];
                        invoiceService.getReceiptPdfUrl(receipt.id).then(url =>
                          invoiceService.downloadPdf(url, `${receipt.receiptNumber}.pdf`)
                        );
                      }}
                    >
                      Receipt
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Bulk Action Modal */}
      {showBulkActionModal && (
        <Modal
          title={`${selectedAction === 'notify' ? 'Send Invoice Notifications' : 'Send Overdue Notices'}`}
          onClose={() => {
            setShowBulkActionModal(false);
            setSelectedInvoices([]);
          }}
        >
          <div className="space-y-4">
            <p>
              This will send {selectedAction === 'notify' ? 'invoice notifications' : 'overdue notices'}
              to {selectedInvoices.length} selected invoice(s).
            </p>

            <div className="max-h-60 overflow-y-auto space-y-2">
              {selectedInvoices.map(invoiceId => {
                const invoice = invoices.find(inv => inv.id === invoiceId);
                return (
                  <div key={invoiceId} className="flex justify-between items-center text-sm">
                    <span>{invoice?.invoiceNumber}</span>
                    <span>{invoiceService.formatCurrency(invoice?.amount || 0)}</span>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowBulkActionModal(false);
                  setSelectedInvoices([]);
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleBulkAction}>
                Send {selectedAction === 'notify' ? 'Notifications' : 'Overdue Notices'}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};