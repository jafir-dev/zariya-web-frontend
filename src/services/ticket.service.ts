import { apiService } from './api';
import { Ticket, CreateTicketDto, UpdateTicketDto, TicketStatus, TicketPriority } from '@/shared/types/ticket';

export interface TicketServiceResponse<T = any> {
  data: T;
  message: string;
  success: boolean;
}

export class TicketService {
  static async getTickets(params?: {
    status?: TicketStatus;
    priority?: TicketPriority;
    assignedTo?: string;
    createdBy?: string;
    page?: number;
    limit?: number;
  }): Promise<TicketServiceResponse<Ticket[]>> {
    return apiService.get('/tickets', { params });
  }

  static async getTicketById(id: string): Promise<TicketServiceResponse<Ticket>> {
    return apiService.get(`/tickets/${id}`);
  }

  static async createTicket(ticketData: CreateTicketDto): Promise<TicketServiceResponse<Ticket>> {
    return apiService.post('/tickets', ticketData);
  }

  static async updateTicket(id: string, updateData: UpdateTicketDto): Promise<TicketServiceResponse<Ticket>> {
    return apiService.put(`/tickets/${id}`, updateData);
  }

  static async deleteTicket(id: string): Promise<TicketServiceResponse<void>> {
    return apiService.delete(`/tickets/${id}`);
  }

  static async assignTicket(id: string, assigneeId: string): Promise<TicketServiceResponse<Ticket>> {
    return apiService.post(`/tickets/${id}/assign`, { assigneeId });
  }

  static async generateCompletionOtp(id: string): Promise<TicketServiceResponse<{ otp: string }>> {
    return apiService.post(`/tickets/${id}/completion-otp`);
  }

  static async verifyCompletionOtp(id: string, otp: string): Promise<TicketServiceResponse<void>> {
    return apiService.post(`/tickets/${id}/verify-otp`, { otp });
  }

  static async addVideoToTicket(id: string, videoFile: File): Promise<TicketServiceResponse<{ videoUrl: string }>> {
    const formData = new FormData();
    formData.append('video', videoFile);

    return apiService.post(`/tickets/${id}/videos`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  }

  static async getTicketVideos(id: string): Promise<TicketServiceResponse<Array<{ id: string; url: string; filename: string }>>> {
    return apiService.get(`/tickets/${id}/videos`);
  }

  static async updateTicketStatus(id: string, status: TicketStatus): Promise<TicketServiceResponse<Ticket>> {
    return apiService.patch(`/tickets/${id}/status`, { status });
  }

  static async addComment(id: string, comment: string): Promise<TicketServiceResponse<{ comment: any }>> {
    return apiService.post(`/tickets/${id}/comments`, { comment });
  }

  static async getTicketComments(id: string): Promise<TicketServiceResponse<Array<{ id: string; comment: string; author: any; createdAt: string }>>> {
    return apiService.get(`/tickets/${id}/comments`);
  }
}