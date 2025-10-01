export interface Invoice {
  id: string;
  invoiceNumber: string;
  ticketId: string;
  quoteId: string;
  tenantId: string;
  supervisorId: string;
  amount: number;
  status: InvoiceStatus;
  dueDate: Date;
  generatedAt: Date;
  pdfUrl?: string;
  ticket?: Ticket;
  quote?: Quote;
  tenant?: User;
  supervisor?: User;
  receipts?: Receipt[];
}

export interface Receipt {
  id: string;
  receiptNumber: string;
  invoiceId: string;
  amount: number;
  paymentMethod: string;
  transactionId?: string;
  notes?: string;
  createdAt: Date;
  pdfUrl?: string;
  invoice?: Invoice;
}

export interface TenantPreference {
  id: string;
  tenantId: string;
  notificationCategory: NotificationCategory;
  enabledChannels: NotificationType[];
  isEnabled: boolean;
  emailFrequency: 'immediate' | 'daily' | 'weekly';
  languagePreference: string;
  timezone: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum InvoiceStatus {
  GENERATED = 'GENERATED',
  SENT = 'SENT',
  OVERDUE = 'OVERDUE',
  PAID = 'PAID',
  CANCELLED = 'CANCELLED'
}

export enum NotificationCategory {
  INVOICE_GENERATED = 'invoice_generated',
  INVOICE_OVERDUE = 'invoice_overdue',
  PAYMENT_RECEIVED = 'payment_received',
  TICKET_UPDATED = 'ticket_updated',
  MAINTENANCE_SCHEDULED = 'maintenance_scheduled'
}

export enum NotificationType {
  EMAIL = 'email',
  SMS = 'sms',
  PUSH = 'push',
  IN_APP = 'in_app'
}

export interface InvoiceFilters {
  status?: InvoiceStatus[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  amountRange?: {
    min: number;
    max: number;
  };
  search?: string;
}

export interface CreateReceiptRequest {
  paymentMethod: string;
  transactionId?: string;
  notes?: string;
}

export interface NotificationSummary {
  enabledCategories: NotificationCategory[];
  disabledCategories: NotificationCategory[];
  preferences: TenantPreference[];
}

export interface BulkNotificationResult {
  success: number;
  failed: number;
  errors: Array<{
    invoiceNumber: string;
    error: string;
  }>;
}

// Import types from other modules
import { Ticket } from '../shared/types';
import { Quote, QuoteStatus } from '../shared/types/quote';
import { User } from '../shared/types';