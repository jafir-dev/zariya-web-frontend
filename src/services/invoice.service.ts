import {
  Invoice,
  Receipt,
  TenantPreference,
  InvoiceStatus,
  NotificationCategory,
  NotificationType,
  CreateReceiptRequest,
  InvoiceFilters,
  NotificationSummary,
  BulkNotificationResult
} from '../types/invoice';
import { ApiResponse, PaginatedResponse, PaginationParams } from '../shared/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export class InvoiceService {
  private getAuthHeaders(): Record<string, string> {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      return token ? { Authorization: `Bearer ${token}` } : {};
    }
    return {};
  }

  // Invoice CRUD Operations
  async getInvoices(params?: PaginationParams & InvoiceFilters): Promise<PaginatedResponse<Invoice>> {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params?.sortOrder) queryParams.append('sortOrder', params.sortOrder);

    if (params?.status?.length) {
      params.status.forEach(status => queryParams.append('status', status));
    }

    if (params?.dateRange) {
      queryParams.append('startDate', params.dateRange.start.toISOString());
      queryParams.append('endDate', params.dateRange.end.toISOString());
    }

    if (params?.amountRange) {
      queryParams.append('minAmount', params.amountRange.min.toString());
      queryParams.append('maxAmount', params.amountRange.max.toString());
    }

    if (params?.search) {
      queryParams.append('search', params.search);
    }

    const response = await fetch(`${API_BASE_URL}/invoices?${queryParams}`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch invoices: ${response.statusText}`);
    }

    return response.json();
  }

  async getInvoiceById(id: string): Promise<Invoice> {
    const response = await fetch(`${API_BASE_URL}/invoices/${id}`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch invoice: ${response.statusText}`);
    }

    return response.json();
  }

  async getInvoicesByUser(userId: string, role: string): Promise<Invoice[]> {
    const response = await fetch(`${API_BASE_URL}/invoices/user/${userId}?role=${role}`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch user invoices: ${response.statusText}`);
    }

    return response.json();
  }

  async getInvoicePdfUrl(id: string): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/invoices/${id}/pdf`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to get invoice PDF URL: ${response.statusText}`);
    }

    const data = await response.json();
    return data.url;
  }

  // Receipt Operations
  async createReceipt(invoiceId: string, request: CreateReceiptRequest): Promise<Receipt> {
    const response = await fetch(`${API_BASE_URL}/invoices/${invoiceId}/receipts`, {
      method: 'POST',
      headers: {
        ...this.getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`Failed to create receipt: ${response.statusText}`);
    }

    return response.json();
  }

  async getReceiptById(id: string): Promise<Receipt> {
    const response = await fetch(`${API_BASE_URL}/receipts/${id}`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch receipt: ${response.statusText}`);
    }

    return response.json();
  }

  async getReceiptPdfUrl(id: string): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/receipts/${id}/pdf`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to get receipt PDF URL: ${response.statusText}`);
    }

    const data = await response.json();
    return data.url;
  }

  async getReceiptsByInvoice(invoiceId: string): Promise<Receipt[]> {
    const response = await fetch(`${API_BASE_URL}/invoices/${invoiceId}/receipts`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch invoice receipts: ${response.statusText}`);
    }

    return response.json();
  }

  // Notification Preferences
  async getTenantPreferences(): Promise<TenantPreference[]> {
    const response = await fetch(`${API_BASE_URL}/tenant/preferences`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch tenant preferences: ${response.statusText}`);
    }

    return response.json();
  }

  async getNotificationSummary(): Promise<NotificationSummary> {
    const response = await fetch(`${API_BASE_URL}/tenant/preferences/summary`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch notification summary: ${response.statusText}`);
    }

    return response.json();
  }

  async updateNotificationPreference(
    category: NotificationCategory,
    updates: Partial<TenantPreference>
  ): Promise<TenantPreference> {
    const response = await fetch(`${API_BASE_URL}/tenant/preferences/category/${category}`, {
      method: 'PUT',
      headers: {
        ...this.getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      throw new Error(`Failed to update notification preference: ${response.statusText}`);
    }

    return response.json();
  }

  async enableNotificationCategory(category: NotificationCategory): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/tenant/preferences/category/${category}/enable`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to enable notification category: ${response.statusText}`);
    }
  }

  async disableNotificationCategory(category: NotificationCategory): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/tenant/preferences/category/${category}/disable`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to disable notification category: ${response.statusText}`);
    }
  }

  async createDefaultPreferences(): Promise<TenantPreference[]> {
    const response = await fetch(`${API_BASE_URL}/tenant/preferences/defaults`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to create default preferences: ${response.statusText}`);
    }

    return response.json();
  }

  async checkNotificationPermission(
    category: NotificationCategory,
    channel: NotificationType
  ): Promise<{ shouldSend: boolean }> {
    const response = await fetch(`${API_BASE_URL}/tenant/preferences/check/${category}/${channel}`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to check notification permission: ${response.statusText}`);
    }

    return response.json();
  }

  async getEnabledChannels(category: NotificationCategory): Promise<{ channels: NotificationType[] }> {
    const response = await fetch(`${API_BASE_URL}/tenant/preferences/channels/${category}`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to get enabled channels: ${response.statusText}`);
    }

    return response.json();
  }

  // Admin Operations
  async sendBulkInvoiceNotifications(invoiceIds: string[]): Promise<BulkNotificationResult> {
    const response = await fetch(`${API_BASE_URL}/invoices/bulk/notify`, {
      method: 'POST',
      headers: {
        ...this.getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ invoiceIds }),
    });

    if (!response.ok) {
      throw new Error(`Failed to send bulk notifications: ${response.statusText}`);
    }

    return response.json();
  }

  async sendBulkOverdueNotifications(invoiceIds: string[]): Promise<BulkNotificationResult> {
    const response = await fetch(`${API_BASE_URL}/invoices/bulk/overdue`, {
      method: 'POST',
      headers: {
        ...this.getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ invoiceIds }),
    });

    if (!response.ok) {
      throw new Error(`Failed to send bulk overdue notifications: ${response.statusText}`);
    }

    return response.json();
  }

  // Utility Methods
  async downloadPdf(url: string, filename: string): Promise<void> {
    const response = await fetch(url, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to download PDF: ${response.statusText}`);
    }

    const blob = await response.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  }

  formatDate(date: Date): string {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  }

  getStatusColor(status: InvoiceStatus): string {
    switch (status) {
      case InvoiceStatus.GENERATED:
        return 'blue';
      case InvoiceStatus.SENT:
        return 'green';
      case InvoiceStatus.OVERDUE:
        return 'red';
      case InvoiceStatus.PAID:
        return 'emerald';
      case InvoiceStatus.CANCELLED:
        return 'gray';
      default:
        return 'gray';
    }
  }

  getStatusText(status: InvoiceStatus): string {
    switch (status) {
      case InvoiceStatus.GENERATED:
        return 'Generated';
      case InvoiceStatus.SENT:
        return 'Sent';
      case InvoiceStatus.OVERDUE:
        return 'Overdue';
      case InvoiceStatus.PAID:
        return 'Paid';
      case InvoiceStatus.CANCELLED:
        return 'Cancelled';
      default:
        return status;
    }
  }

  isOverdue(dueDate: Date): boolean {
    return new Date() > dueDate;
  }

  getDaysUntilDue(dueDate: Date): number {
    const now = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
}

// Export singleton instance
export const invoiceService = new InvoiceService();