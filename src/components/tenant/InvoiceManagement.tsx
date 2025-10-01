import React, { useState, useEffect } from 'react';
import {
  Invoice,
  InvoiceStatus,
  NotificationCategory,
  NotificationType,
  CreateReceiptRequest
} from '../../types/invoice';
import { invoiceService } from '../../services/invoice.service';
import { Card } from '../ui/Card';
import Button from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Alert } from '../ui/Alert';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';
import { MultiSelect } from '../ui/MultiSelect';

interface InvoiceManagementProps {
  tenantId: string;
}

export const InvoiceManagement: React.FC<InvoiceManagementProps> = ({ tenantId }) => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [showPreferencesModal, setShowPreferencesModal] = useState(false);
  const [filters, setFilters] = useState({
    status: [] as InvoiceStatus[],
    search: '',
  });
  const [receiptForm, setReceiptForm] = useState<CreateReceiptRequest>({
    paymentMethod: '',
    transactionId: '',
    notes: '',
  });

  // Load invoices
  useEffect(() => {
    loadInvoices();
  }, [filters, tenantId]);

  const loadInvoices = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await invoiceService.getInvoicesByUser(tenantId, 'TENANT');
      let filteredInvoices = response;

      // Apply status filters
      if (filters.status.length > 0) {
        filteredInvoices = filteredInvoices.filter(invoice =>
          filters.status.includes(invoice.status)
        );
      }

      // Apply search filter
      if (filters.search) {
        filteredInvoices = filteredInvoices.filter(invoice =>
          invoice.invoiceNumber.toLowerCase().includes(filters.search.toLowerCase()) ||
          invoice.ticketId.toLowerCase().includes(filters.search.toLowerCase())
        );
      }

      setInvoices(filteredInvoices);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadInvoice = async (invoice: Invoice) => {
    try {
      const pdfUrl = await invoiceService.getInvoicePdfUrl(invoice.id);
      await invoiceService.downloadPdf(pdfUrl, `${invoice.invoiceNumber}.pdf`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download invoice');
    }
  };

  const handleCreateReceipt = async () => {
    if (!selectedInvoice) return;

    try {
      await invoiceService.createReceipt(selectedInvoice.id, receiptForm);
      setShowReceiptModal(false);
      setReceiptForm({ paymentMethod: '', transactionId: '', notes: '' });
      setSelectedInvoice(null);
      await loadInvoices(); // Refresh invoices
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create receipt');
    }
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

  const getDaysUntilDue = (dueDate: Date) => {
    const days = invoiceService.getDaysUntilDue(dueDate);
    if (days < 0) {
      return <span className="text-red-600">{Math.abs(days)} days overdue</span>;
    } else if (days === 0) {
      return <span className="text-orange-600">Due today</span>;
    } else if (days <= 3) {
      return <span className="text-orange-600">{days} days remaining</span>;
    } else {
      return <span className="text-green-600">{days} days remaining</span>;
    }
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
        <h1 className="text-2xl font-bold">Invoice Management</h1>
        <Button onClick={() => setShowPreferencesModal(true)}>
          Notification Preferences
        </Button>
      </div>

      {error && (
        <Alert variant="error" onDismiss={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="search">Search</Label>
            <Input
              id="search"
              placeholder="Search by invoice number or ticket ID..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="status">Status Filter</Label>
            <MultiSelect
              options={[
                { value: InvoiceStatus.GENERATED, label: 'Generated' },
                { value: InvoiceStatus.SENT, label: 'Sent' },
                { value: InvoiceStatus.OVERDUE, label: 'Overdue' },
                { value: InvoiceStatus.PAID, label: 'Paid' },
                { value: InvoiceStatus.CANCELLED, label: 'Cancelled' },
              ]}
              value={filters.status}
              onChange={(values) => setFilters({ ...filters, status: values as InvoiceStatus[] })}
            />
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
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                <div>
                  <h3 className="font-semibold">{invoice.invoiceNumber}</h3>
                  <p className="text-sm text-gray-600">Ticket: {invoice.ticketId}</p>
                </div>
                <div>
                  <p className="font-semibold">{invoiceService.formatCurrency(invoice.amount)}</p>
                  <p className="text-sm text-gray-600">
                    Due: {invoiceService.formatDate(invoice.dueDate)}
                  </p>
                </div>
                <div>
                  {getStatusBadge(invoice)}
                  <p className="text-sm mt-1">
                    {getDaysUntilDue(invoice.dueDate)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownloadInvoice(invoice)}
                  >
                    Download
                  </Button>
                  {invoice.status === InvoiceStatus.SENT || invoice.status === InvoiceStatus.OVERDUE ? (
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => {
                        setSelectedInvoice(invoice);
                        setShowReceiptModal(true);
                      }}
                    >
                      Pay Now
                    </Button>
                  )}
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

      {/* Receipt Modal */}
      {showReceiptModal && selectedInvoice && (
        <Modal
          title="Record Payment"
          onClose={() => {
            setShowReceiptModal(false);
            setSelectedInvoice(null);
            setReceiptForm({ paymentMethod: '', transactionId: '', notes: '' });
          }}
        >
          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <p><strong>Invoice:</strong> {selectedInvoice.invoiceNumber}</p>
              <p><strong>Amount:</strong> {invoiceService.formatCurrency(selectedInvoice.amount)}</p>
              <p><strong>Due Date:</strong> {invoiceService.formatDate(selectedInvoice.dueDate)}</p>
            </div>

            <div>
              <Label htmlFor="paymentMethod">Payment Method</Label>
              <Select
                id="paymentMethod"
                value={receiptForm.paymentMethod}
                onChange={(value) => setReceiptForm({ ...receiptForm, paymentMethod: value })}
              >
                <option value="">Select payment method</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Debit Card">Debit Card</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cash">Cash</option>
                <option value="Check">Check</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="transactionId">Transaction ID (Optional)</Label>
              <Input
                id="transactionId"
                placeholder="Enter transaction ID..."
                value={receiptForm.transactionId}
                onChange={(e) => setReceiptForm({ ...receiptForm, transactionId: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Input
                id="notes"
                placeholder="Any additional notes..."
                value={receiptForm.notes}
                onChange={(e) => setReceiptForm({ ...receiptForm, notes: e.target.value })}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setShowReceiptModal(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateReceipt}
                disabled={!receiptForm.paymentMethod}
              >
                Record Payment
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Notification Preferences Modal */}
      {showPreferencesModal && (
        <NotificationPreferencesModal
          tenantId={tenantId}
          onClose={() => setShowPreferencesModal(false)}
          onUpdate={() => {
            // Preferences updated, you might want to show a success message
          }}
        />
      )}
    </div>
  );
};

// Notification Preferences Component
interface NotificationPreferencesModalProps {
  tenantId: string;
  onClose: () => void;
  onUpdate: () => void;
}

const NotificationPreferencesModal: React.FC<NotificationPreferencesModalProps> = ({
  tenantId,
  onClose,
  onUpdate,
}) => {
  const [preferences, setPreferences] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPreferences();
  }, [tenantId]);

  const loadPreferences = async () => {
    try {
      const prefs = await invoiceService.getTenantPreferences();
      setPreferences(prefs);
    } catch (err) {
      console.error('Failed to load preferences:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePreferenceChange = async (
    category: NotificationCategory,
    field: string,
    value: any
  ) => {
    try {
      await invoiceService.updateNotificationPreference(category, { [field]: value });
      await loadPreferences(); // Refresh preferences
      onUpdate();
    } catch (err) {
      console.error('Failed to update preference:', err);
    }
  };

  const getCategoryName = (category: NotificationCategory): string => {
    switch (category) {
      case NotificationCategory.INVOICE_GENERATED:
        return 'Invoice Generated';
      case NotificationCategory.INVOICE_OVERDUE:
        return 'Overdue Invoices';
      case NotificationCategory.PAYMENT_RECEIVED:
        return 'Payment Receipts';
      default:
        return category;
    }
  };

  if (loading) {
    return (
      <Modal title="Notification Preferences" onClose={onClose}>
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title="Notification Preferences" onClose={onClose}>
      <div className="space-y-6">
        <p className="text-sm text-gray-600">
          Configure how you receive notifications for different events.
        </p>

        {preferences.map((pref) => (
          <Card key={pref.id}>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{getCategoryName(pref.notificationCategory)}</h3>
                <input
                  type="checkbox"
                  checked={pref.isEnabled}
                  onChange={(e) => handlePreferenceChange(
                    pref.notificationCategory,
                    'isEnabled',
                    e.target.checked
                  )}
                  className="h-4 w-4"
                />
              </div>

              {pref.isEnabled && (
                <div>
                  <Label>Notification Channels</Label>
                  <div className="space-y-2 mt-2">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={pref.enabledChannels.includes(NotificationType.EMAIL)}
                        onChange={(e) => {
                          const channels = e.target.checked
                            ? [...pref.enabledChannels, NotificationType.EMAIL]
                            : pref.enabledChannels.filter(c => c !== NotificationType.EMAIL);
                          handlePreferenceChange(pref.notificationCategory, 'enabledChannels', channels);
                        }}
                        className="h-4 w-4 mr-2"
                      />
                      Email
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={pref.enabledChannels.includes(NotificationType.SMS)}
                        onChange={(e) => {
                          const channels = e.target.checked
                            ? [...pref.enabledChannels, NotificationType.SMS]
                            : pref.enabledChannels.filter(c => c !== NotificationType.SMS);
                          handlePreferenceChange(pref.notificationCategory, 'enabledChannels', channels);
                        }}
                        className="h-4 w-4 mr-2"
                      />
                      SMS
                    </label>
                  </div>
                </div>
              )}
            </div>
          </Card>
        ))}

        <div className="flex justify-end">
          <Button onClick={onClose}>Done</Button>
        </div>
      </div>
    </Modal>
  );
};