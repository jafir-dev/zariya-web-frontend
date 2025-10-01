import { ApiClient } from '../utils/api-client';
import {
  Ticket,
  CreateTicketRequest,
  UpdateTicketRequest,
  GetTicketsQuery,
  TicketsResponse,
  ApiResponse,
} from '@/types/ticket';

export class TicketService {
  private static readonly BASE_URL = process.env.NEXT_PUBLIC_TICKET_SERVICE_URL || 'http://localhost:3002';

  static async createTicket(data: CreateTicketRequest): Promise<Ticket> {
    const response = await ApiClient.request<ApiResponse<Ticket>>(`${this.BASE_URL}/tickets`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  }

  static async getTickets(query?: GetTicketsQuery): Promise<TicketsResponse> {
    const params = new URLSearchParams();
    if (query) {
      Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value.toString());
        }
      });
    }

    const endpoint = `${this.BASE_URL}/tickets${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await ApiClient.request<ApiResponse<TicketsResponse>>(endpoint);
    return response.data;
  }

  static async getTicket(id: string): Promise<Ticket> {
    const response = await ApiClient.request<ApiResponse<Ticket>>(`${this.BASE_URL}/tickets/${id}`);
    return response.data;
  }

  static async updateTicket(id: string, data: UpdateTicketRequest): Promise<ApiResponse<Ticket>> {
    return ApiClient.request<ApiResponse<Ticket>>(`${this.BASE_URL}/tickets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  static async deleteTicket(id: string): Promise<ApiResponse<void>> {
    return ApiClient.request<ApiResponse<void>>(`${this.BASE_URL}/tickets/${id}`, {
      method: 'DELETE',
    });
  }

  static async assignTicket(id: string, assigneeId: string): Promise<ApiResponse<Ticket>> {
    return ApiClient.request<ApiResponse<Ticket>>(`${this.BASE_URL}/tickets/${id}/assign`, {
      method: 'PUT',
      body: JSON.stringify({ assigneeId }),
    });
  }

  static async generateCompletionOtp(id: string): Promise<ApiResponse<{ otp: string }>> {
    return ApiClient.request<ApiResponse<{ otp: string }>>(`${this.BASE_URL}/tickets/${id}/completion-otp`, {
      method: 'POST',
    });
  }

  static async verifyCompletionOtp(id: string, otp: string): Promise<{ isValid: boolean }> {
    const response = await ApiClient.request<ApiResponse<{ isValid: boolean }>>(`${this.BASE_URL}/tickets/${id}/verify-otp`, {
      method: 'POST',
      body: JSON.stringify({ otp }),
    });
    return response.data;
  }

  static async completeTicket(id: string, otp: string): Promise<Ticket> {
    const response = await ApiClient.request<ApiResponse<Ticket>>(`${this.BASE_URL}/tickets/${id}/complete`, {
      method: 'POST',
      body: JSON.stringify({ completionOtp: otp }),
    });
    return response.data;
  }

  static async cancelTicket(id: string, reason?: string): Promise<Ticket> {
    const response = await ApiClient.request<ApiResponse<Ticket>>(`${this.BASE_URL}/tickets/${id}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
    return response.data;
  }

  static async approveQuote(id: string): Promise<Ticket> {
    const response = await ApiClient.request<ApiResponse<Ticket>>(`${this.BASE_URL}/tickets/${id}/approve-quote`, {
      method: 'POST',
    });
    return response.data;
  }

  static async declineQuote(id: string, reason?: string): Promise<Ticket> {
    const response = await ApiClient.request<ApiResponse<Ticket>>(`${this.BASE_URL}/tickets/${id}/decline-quote`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
    return response.data;
  }

  static async getTicketStats(): Promise<{
    total: number;
    new: number;
    inProgress: number;
    completed: number;
    cancelled: number;
  }> {
    const response = await ApiClient.request<ApiResponse<{
      total: number;
      new: number;
      inProgress: number;
      completed: number;
      cancelled: number;
    }>>(`${this.BASE_URL}/tickets/stats`);
    return response.data;
  }
}