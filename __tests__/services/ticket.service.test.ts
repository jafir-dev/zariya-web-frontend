import { TicketService } from '@/lib/services/ticket.service';
import { ApiClient } from '@/lib/utils/api-client';
import {
  Ticket,
  TicketStatus,
  TicketPriority,
  CreateTicketRequest,
  UpdateTicketRequest,
  GetTicketsQuery,
  TicketsResponse,
} from '@/types/ticket';

// Mock the ApiClient
jest.mock('@/lib/utils/api-client');
const mockedApiClient = ApiClient as jest.Mocked<typeof ApiClient>;

describe('TicketService', () => {
  const BASE_URL = process.env.NEXT_PUBLIC_TICKET_SERVICE_URL || 'http://localhost:3002';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getTickets', () => {
    it('should get tickets without query parameters', async () => {
      const mockResponse: TicketsResponse = {
        tickets: [],
        pagination: {
          page: 1,
          limit: 10,
          total: 0,
          pages: 0,
        },
      };

      mockedApiClient.request.mockResolvedValue({
        success: true,
        message: 'Success',
        data: mockResponse,
      });

      const result = await TicketService.getTickets();

      expect(mockedApiClient.request).toHaveBeenCalledWith(`${BASE_URL}/tickets`);
      expect(result).toEqual(mockResponse);
    });

    it('should get tickets with query parameters', async () => {
      const query: GetTicketsQuery = {
        page: 2,
        limit: 5,
        status: TicketStatus.NEW,
        priority: TicketPriority.HIGH,
        category: 'Plumbing',
        sortBy: 'createdAt',
        sortOrder: 'DESC',
      };

      const mockResponse: TicketsResponse = {
        tickets: [
          {
            id: 'ticket-1',
            title: 'Leaking Faucet',
            description: 'Kitchen sink faucet is leaking',
            status: TicketStatus.NEW,
            priority: TicketPriority.HIGH,
            category: 'Plumbing',
            location: {
              propertyId: 'property-1',
              propertyName: 'Test Property',
              unitNumber: '101',
            },
            creator: {
              id: 'user-1',
              email: 'tenant@example.com',
              fullName: 'John Doe',
              role: 'TENANT',
            },
            supervisor: {
              id: 'supervisor-1',
              email: 'supervisor@example.com',
              fullName: 'Jane Smith',
              role: 'SUPERVISOR',
            },
            mediaFiles: [],
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        pagination: {
          page: 2,
          limit: 5,
          total: 15,
          pages: 3,
        },
      };

      mockedApiClient.request.mockResolvedValue({
        success: true,
        message: 'Success',
        data: mockResponse,
      });

      const result = await TicketService.getTickets(query);

      expect(mockedApiClient.request).toHaveBeenCalledWith(
        `${BASE_URL}/tickets?page=2&limit=5&status=NEW&priority=HIGH&category=Plumbing&sortBy=createdAt&sortOrder=DESC`
      );
      expect(result).toEqual(mockResponse);
    });

    it('should handle empty values in query parameters', async () => {
      const query: GetTicketsQuery = {
        page: 1,
        limit: 10,
        status: undefined,
        priority: undefined,
        category: '',
        sortBy: 'createdAt',
        sortOrder: 'DESC',
      };

      const mockResponse: TicketsResponse = {
        tickets: [],
        pagination: {
          page: 1,
          limit: 10,
          total: 0,
          pages: 0,
        },
      };

      mockedApiClient.request.mockResolvedValue({
        success: true,
        message: 'Success',
        data: mockResponse,
      });

      const result = await TicketService.getTickets(query);

      expect(mockedApiClient.request).toHaveBeenCalledWith(
        `${BASE_URL}/tickets?page=1&limit=10&sortBy=createdAt&sortOrder=DESC`
      );
      expect(result).toEqual(mockResponse);
    });
  });

  describe('getTicket', () => {
    it('should get a single ticket by ID', async () => {
      const ticketId = 'ticket-1';
      const mockTicket: Ticket = {
        id: ticketId,
        title: 'Leaking Faucet',
        description: 'Kitchen sink faucet is leaking',
        status: TicketStatus.NEW,
        priority: TicketPriority.MEDIUM,
        category: 'Plumbing',
        location: {
          propertyId: 'property-1',
          propertyName: 'Test Property',
          unitNumber: '101',
        },
        creator: {
          id: 'user-1',
          email: 'tenant@example.com',
          fullName: 'John Doe',
          role: 'TENANT',
        },
        supervisor: {
          id: 'supervisor-1',
          email: 'supervisor@example.com',
          fullName: 'Jane Smith',
          role: 'SUPERVISOR',
        },
        mediaFiles: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockedApiClient.request.mockResolvedValue({
        success: true,
        message: 'Success',
        data: mockTicket,
      });

      const result = await TicketService.getTicket(ticketId);

      expect(mockedApiClient.request).toHaveBeenCalledWith(`${BASE_URL}/tickets/${ticketId}`);
      expect(result).toEqual(mockTicket);
    });
  });

  describe('createTicket', () => {
    it('should create a new ticket', async () => {
      const createTicketDto: CreateTicketRequest = {
        title: 'Leaking Faucet',
        description: 'Kitchen sink faucet is leaking',
        priority: TicketPriority.MEDIUM,
        category: 'Plumbing',
        location: {
          propertyId: 'property-1',
          propertyName: 'Test Property',
          unitNumber: '101',
        },
      };

      const mockTicket: Ticket = {
        id: 'ticket-1',
        ...createTicketDto,
        status: TicketStatus.NEW,
        creator: {
          id: 'user-1',
          email: 'tenant@example.com',
          fullName: 'John Doe',
          role: 'TENANT',
        },
        supervisor: {
          id: 'supervisor-1',
          email: 'supervisor@example.com',
          fullName: 'Jane Smith',
          role: 'SUPERVISOR',
        },
        mediaFiles: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockedApiClient.request.mockResolvedValue({
        success: true,
        message: 'Ticket created successfully',
        data: mockTicket,
      });

      const result = await TicketService.createTicket(createTicketDto);

      expect(mockedApiClient.request).toHaveBeenCalledWith(`${BASE_URL}/tickets`, {
        method: 'POST',
        body: JSON.stringify(createTicketDto),
      });
      expect(result).toEqual(mockTicket);
    });
  });

  describe('updateTicket', () => {
    it('should update a ticket', async () => {
      const ticketId = 'ticket-1';
      const updateTicketDto: UpdateTicketRequest = {
        title: 'Updated Title',
        status: TicketStatus.IN_PROGRESS,
      };

      const mockTicket: Ticket = {
        id: ticketId,
        title: 'Updated Title',
        description: 'Kitchen sink faucet is leaking',
        status: TicketStatus.IN_PROGRESS,
        priority: TicketPriority.MEDIUM,
        category: 'Plumbing',
        location: {
          propertyId: 'property-1',
          propertyName: 'Test Property',
          unitNumber: '101',
        },
        creator: {
          id: 'user-1',
          email: 'tenant@example.com',
          fullName: 'John Doe',
          role: 'TENANT',
        },
        supervisor: {
          id: 'supervisor-1',
          email: 'supervisor@example.com',
          fullName: 'Jane Smith',
          role: 'SUPERVISOR',
        },
        mediaFiles: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockedApiClient.request.mockResolvedValue({
        success: true,
        message: 'Ticket updated successfully',
        data: mockTicket,
      });

      const result = await TicketService.updateTicket(ticketId, updateTicketDto);

      expect(mockedApiClient.request).toHaveBeenCalledWith(`${BASE_URL}/tickets/${ticketId}`, {
        method: 'PUT',
        body: JSON.stringify(updateTicketDto),
      });
      expect(result).toEqual(mockTicket);
    });
  });

  describe('deleteTicket', () => {
    it('should delete a ticket', async () => {
      const ticketId = 'ticket-1';

      mockedApiClient.request.mockResolvedValue({
        success: true,
        message: 'Ticket deleted successfully',
        data: null,
      });

      const result = await TicketService.deleteTicket(ticketId);

      expect(mockedApiClient.request).toHaveBeenCalledWith(`${BASE_URL}/tickets/${ticketId}`, {
        method: 'DELETE',
      });
      expect(result).toBeUndefined();
    });
  });

  describe('assignTicket', () => {
    it('should assign a ticket to a user', async () => {
      const ticketId = 'ticket-1';
      const assigneeId = 'assignee-1';

      const mockTicket: Ticket = {
        id: ticketId,
        title: 'Leaking Faucet',
        description: 'Kitchen sink faucet is leaking',
        status: TicketStatus.ASSIGNED,
        priority: TicketPriority.MEDIUM,
        category: 'Plumbing',
        location: {
          propertyId: 'property-1',
          propertyName: 'Test Property',
          unitNumber: '101',
        },
        creator: {
          id: 'user-1',
          email: 'tenant@example.com',
          fullName: 'John Doe',
          role: 'TENANT',
        },
        assignee: {
          id: assigneeId,
          email: 'technician@example.com',
          fullName: 'Tech User',
          role: 'TECHNICIAN',
        },
        supervisor: {
          id: 'supervisor-1',
          email: 'supervisor@example.com',
          fullName: 'Jane Smith',
          role: 'SUPERVISOR',
        },
        mediaFiles: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockedApiClient.request.mockResolvedValue({
        success: true,
        message: 'Ticket assigned successfully',
        data: mockTicket,
      });

      const result = await TicketService.assignTicket(ticketId, assigneeId);

      expect(mockedApiClient.request).toHaveBeenCalledWith(`${BASE_URL}/tickets/${ticketId}/assign`, {
        method: 'PUT',
        body: JSON.stringify({ assigneeId }),
      });
      expect(result).toEqual(mockTicket);
    });
  });

  describe('generateCompletionOtp', () => {
    it('should generate completion OTP', async () => {
      const ticketId = 'ticket-1';
      const mockOtpResponse = { otp: '123456' };

      mockedApiClient.request.mockResolvedValue({
        success: true,
        message: 'Completion OTP generated successfully',
        data: mockOtpResponse,
      });

      const result = await TicketService.generateCompletionOtp(ticketId);

      expect(mockedApiClient.request).toHaveBeenCalledWith(`${BASE_URL}/tickets/${ticketId}/completion-otp`, {
        method: 'POST',
      });
      expect(result).toEqual(mockOtpResponse);
    });
  });

  describe('verifyCompletionOtp', () => {
    it('should verify completion OTP', async () => {
      const ticketId = 'ticket-1';
      const otp = '123456';
      const mockVerificationResponse = { isValid: true };

      mockedApiClient.request.mockResolvedValue({
        success: true,
        message: 'OTP verified successfully',
        data: mockVerificationResponse,
      });

      const result = await TicketService.verifyCompletionOtp(ticketId, otp);

      expect(mockedApiClient.request).toHaveBeenCalledWith(`${BASE_URL}/tickets/${ticketId}/verify-otp`, {
        method: 'POST',
        body: JSON.stringify({ otp }),
      });
      expect(result).toEqual(mockVerificationResponse);
    });
  });

  describe('completeTicket', () => {
    it('should complete ticket with OTP', async () => {
      const ticketId = 'ticket-1';
      const otp = '123456';

      const mockTicket: Ticket = {
        id: ticketId,
        title: 'Leaking Faucet',
        description: 'Kitchen sink faucet is leaking',
        status: TicketStatus.COMPLETED,
        priority: TicketPriority.MEDIUM,
        category: 'Plumbing',
        location: {
          propertyId: 'property-1',
          propertyName: 'Test Property',
          unitNumber: '101',
        },
        creator: {
          id: 'user-1',
          email: 'tenant@example.com',
          fullName: 'John Doe',
          role: 'TENANT',
        },
        supervisor: {
          id: 'supervisor-1',
          email: 'supervisor@example.com',
          fullName: 'Jane Smith',
          role: 'SUPERVISOR',
        },
        mediaFiles: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockedApiClient.request.mockResolvedValue({
        success: true,
        message: 'Ticket completed successfully',
        data: mockTicket,
      });

      const result = await TicketService.completeTicket(ticketId, otp);

      expect(mockedApiClient.request).toHaveBeenCalledWith(`${BASE_URL}/tickets/${ticketId}/complete`, {
        method: 'POST',
        body: JSON.stringify({ completionOtp: otp }),
      });
      expect(result).toEqual(mockTicket);
    });
  });

  describe('getTicketStats', () => {
    it('should get ticket statistics', async () => {
      const mockStats = {
        total: 10,
        new: 2,
        inProgress: 3,
        completed: 4,
        cancelled: 1,
      };

      mockedApiClient.request.mockResolvedValue({
        success: true,
        message: 'Ticket statistics retrieved successfully',
        data: mockStats,
      });

      const result = await TicketService.getTicketStats();

      expect(mockedApiClient.request).toHaveBeenCalledWith(`${BASE_URL}/tickets/stats`);
      expect(result).toEqual(mockStats);
    });
  });

  describe('API errors', () => {
    it('should handle API errors gracefully', async () => {
      const errorMessage = 'Network error';
      mockedApiClient.request.mockRejectedValue(new Error(errorMessage));

      await expect(TicketService.getTickets())
        .rejects.toThrow(errorMessage);
    });
  });
});