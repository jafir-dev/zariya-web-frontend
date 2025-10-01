import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { InvoiceManagement } from '../tenant/InvoiceManagement';
import { InvoiceService } from '../../services/invoice.service';
import { Invoice, InvoiceStatus } from '../../types/invoice';

// Mock the invoice service
jest.mock('../../services/invoice.service');

const mockInvoices: Invoice[] = [
  {
    id: 'invoice-1',
    invoiceNumber: 'INV-202510-0001',
    ticketId: 'ticket-1',
    quoteId: 'quote-1',
    tenantId: 'tenant-1',
    supervisorId: 'supervisor-1',
    amount: 150.00,
    status: InvoiceStatus.SENT,
    dueDate: new Date('2025-10-15'),
    generatedAt: new Date('2025-10-01'),
    pdfUrl: '/uploads/invoices/INV-202510-0001.pdf',
  },
  {
    id: 'invoice-2',
    invoiceNumber: 'INV-202510-0002',
    ticketId: 'ticket-2',
    quoteId: 'quote-2',
    tenantId: 'tenant-1',
    supervisorId: 'supervisor-1',
    amount: 200.00,
    status: InvoiceStatus.PAID,
    dueDate: new Date('2025-10-10'),
    generatedAt: new Date('2025-10-01'),
    pdfUrl: '/uploads/invoices/INV-202510-0002.pdf',
    receipts: [
      {
        id: 'receipt-1',
        receiptNumber: 'REC-202510-0001',
        invoiceId: 'invoice-2',
        amount: 200.00,
        paymentMethod: 'Credit Card',
        transactionId: 'txn_123456',
        createdAt: new Date('2025-10-05'),
        pdfUrl: '/uploads/receipts/REC-202510-0001.pdf',
      },
    ],
  },
];

describe('InvoiceManagement', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (InvoiceService.prototype as any).getInvoicesByUser = jest.fn().mockResolvedValue(mockInvoices);
    (InvoiceService.prototype as any).getInvoicePdfUrl = jest.fn().mockResolvedValue('/uploads/invoices/INV-202510-0001.pdf');
    (InvoiceService.prototype as any).downloadPdf = jest.fn().mockResolvedValue(undefined);
    (InvoiceService.prototype as any).createReceipt = jest.fn().mockResolvedValue({
      id: 'receipt-new',
      receiptNumber: 'REC-202510-0003',
      invoiceId: 'invoice-1',
      amount: 150.00,
      paymentMethod: 'Credit Card',
      transactionId: 'txn_789012',
      createdAt: new Date(),
    });
    (InvoiceService.prototype as any).getReceiptPdfUrl = jest.fn().mockResolvedValue('/uploads/receipts/REC-202510-0001.pdf');
    (InvoiceService.prototype as any).getTenantPreferences = jest.fn().mockResolvedValue([
      {
        id: 'pref-1',
        tenantId: 'tenant-1',
        notificationCategory: 'invoice_generated' as any,
        enabledChannels: ['email' as any],
        isEnabled: true,
        emailFrequency: 'immediate' as any,
        languagePreference: 'en',
        timezone: 'UTC',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  });

  it('renders invoice management component', async () => {
    render(<InvoiceManagement tenantId="tenant-1" />);

    await waitFor(() => {
      expect(screen.getByText('Invoice Management')).toBeInTheDocument();
      expect(screen.getByText('INV-202510-0001')).toBeInTheDocument();
      expect(screen.getByText('INV-202510-0002')).toBeInTheDocument();
    });
  });

  it('displays invoice information correctly', async () => {
    render(<InvoiceManagement tenantId="tenant-1" />);

    await waitFor(() => {
      expect(screen.getByText('Ticket: ticket-1')).toBeInTheDocument();
      expect(screen.getByText('$150.00')).toBeInTheDocument();
      expect(screen.getByText('$200.00')).toBeInTheDocument();
      expect(screen.getByText('Sent')).toBeInTheDocument();
      expect(screen.getByText('Paid')).toBeInTheDocument();
    });
  });

  it('handles invoice download', async () => {
    render(<InvoiceManagement tenantId="tenant-1" />);

    await waitFor(() => {
      const downloadButtons = screen.getAllByText('Download');
      fireEvent.click(downloadButtons[0]);
    });

    await waitFor(() => {
      expect(InvoiceService.prototype.getInvoicePdfUrl).toHaveBeenCalledWith('invoice-1');
      expect(InvoiceService.prototype.downloadPdf).toHaveBeenCalledWith(
        '/uploads/invoices/INV-202510-0001.pdf',
        'INV-202510-0001.pdf'
      );
    });
  });

  it('opens receipt modal for payable invoices', async () => {
    render(<InvoiceManagement tenantId="tenant-1" />);

    await waitFor(() => {
      const payButton = screen.getByText('Pay Now');
      fireEvent.click(payButton);
    });

    await waitFor(() => {
      expect(screen.getByText('Record Payment')).toBeInTheDocument();
      expect(screen.getByText('INV-202510-0001')).toBeInTheDocument();
      expect(screen.getByText('$150.00')).toBeInTheDocument();
    });
  });

  it('creates receipt successfully', async () => {
    render(<InvoiceManagement tenantId="tenant-1" />);

    // Open receipt modal
    await waitFor(() => {
      const payButton = screen.getByText('Pay Now');
      fireEvent.click(payButton);
    });

    // Fill form and submit
    await waitFor(() => {
      const paymentMethodSelect = screen.getByLabelText('Payment Method');
      fireEvent.change(paymentMethodSelect, { target: { value: 'Credit Card' } });

      const submitButton = screen.getByText('Record Payment');
      fireEvent.click(submitButton);
    });

    await waitFor(() => {
      expect(InvoiceService.prototype.createReceipt).toHaveBeenCalledWith('invoice-1', {
        paymentMethod: 'Credit Card',
        transactionId: '',
        notes: '',
      });
    });
  });

  it('filters invoices by status', async () => {
    render(<InvoiceManagement tenantId="tenant-1" />);

    await waitFor(() => {
      const generatedCheckbox = screen.getByLabelText('Generated');
      fireEvent.click(generatedCheckbox);
    });

    await waitFor(() => {
      expect(screen.getByText('INV-202510-0001')).toBeInTheDocument();
      expect(screen.getByText('INV-202510-0002')).toBeInTheDocument();
    });
  });

  it('searches invoices', async () => {
    render(<InvoiceManagement tenantId="tenant-1" />);

    await waitFor(() => {
      const searchInput = screen.getByPlaceholderText('Search by invoice number or ticket ID...');
      fireEvent.change(searchInput, { target: { value: 'INV-202510-0001' } });
    });

    await waitFor(() => {
      expect(screen.getByText('INV-202510-0001')).toBeInTheDocument();
    });
  });

  it('opens notification preferences modal', async () => {
    render(<InvoiceManagement tenantId="tenant-1" />);

    await waitFor(() => {
      const preferencesButton = screen.getByText('Notification Preferences');
      fireEvent.click(preferencesButton);
    });

    await waitFor(() => {
      expect(screen.getByText('Notification Preferences')).toBeInTheDocument();
      expect(screen.getByText('Invoice Generated')).toBeInTheDocument();
    });
  });

  it('displays receipt button for paid invoices', async () => {
    render(<InvoiceManagement tenantId="tenant-1" />);

    await waitFor(() => {
      const receiptButton = screen.getAllByText('Receipt')[1]; // Second invoice has receipt
      expect(receiptButton).toBeInTheDocument();
    });
  });

  it('shows loading state', () => {
    // Mock loading state
    (InvoiceService.prototype as any).getInvoicesByUser = jest.fn().mockImplementation(
      () => new Promise(() => {})
    );

    render(<InvoiceManagement tenantId="tenant-1" />);

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('shows error state', async () => {
    (InvoiceService.prototype as any).getInvoicesByUser = jest.fn().mockRejectedValue(
      new Error('Failed to load invoices')
    );

    render(<InvoiceManagement tenantId="tenant-1" />);

    await waitFor(() => {
      expect(screen.getByText('Failed to load invoices')).toBeInTheDocument();
    });
  });

  it('shows empty state when no invoices', async () => {
    (InvoiceService.prototype as any).getInvoicesByUser = jest.fn().mockResolvedValue([]);

    render(<InvoiceManagement tenantId="tenant-1" />);

    await waitFor(() => {
      expect(screen.getByText('No invoices found')).toBeInTheDocument();
    });
  });
});