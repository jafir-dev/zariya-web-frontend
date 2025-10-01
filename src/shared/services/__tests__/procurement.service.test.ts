import axios from 'axios';
import { procurementService } from '../procurement.service';
import {
  MaterialRequest,
  CreateMaterialRequestDto,
  UpdateMaterialRequestStatusDto,
  MaterialRequestQueryDto,
  MaterialRequestStats,
  ProcurementAnalytics,
  ProcurementDashboard
} from '@/shared/types';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('ProcurementService', () => {
  const mockMaterialRequest: MaterialRequest = {
    id: '1',
    ticketId: 'TICKET-001',
    materialName: 'Test Material',
    description: 'Test description',
    quantity: 10,
    unit: 'pcs',
    unitPrice: 5.99,
    totalCost: 59.90,
    supplier: 'Test Supplier',
    estimatedDeliveryDate: new Date('2024-01-01'),
    status: 'REQUESTED' as any,
    requestedBy: 'user1',
    requester: {
      id: 'user1',
      email: 'john@example.com',
      firstName: 'John',
      lastName: 'Doe',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    ticket: {
      id: 'TICKET-001',
      title: 'Test Ticket',
      description: 'Test ticket description',
      status: 'open' as any,
      priority: 'medium' as any,
      category: 'maintenance',
      requesterId: 'user1',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockCreateDto: CreateMaterialRequestDto = {
    ticketId: 'TICKET-001',
    materialName: 'Test Material',
    description: 'Test description',
    quantity: 10,
    unit: 'pcs',
    unitPrice: 5.99,
    supplier: 'Test Supplier',
    estimatedDeliveryDate: new Date('2024-01-01'),
    notes: 'Test notes',
  };

  const mockUpdateDto: UpdateMaterialRequestStatusDto = {
    status: 'ACKNOWLEDGED' as any,
    notes: 'Status update notes',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockedAxios.create.mockReturnThis();
  });

  describe('getMaterialRequests', () => {
    it('fetches material requests with query parameters', async () => {
      const mockQuery: MaterialRequestQueryDto = {
        page: 1,
        limit: 20,
        status: 'REQUESTED' as any,
      };

      const mockResponse = {
        data: {
          success: true,
          data: {
            data: [mockMaterialRequest],
            meta: {
              total: 1,
              page: 1,
              limit: 20,
              totalPages: 1,
            },
          },
        },
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await procurementService.getMaterialRequests(mockQuery);

      expect(mockedAxios.get).toHaveBeenCalledWith('/requests', {
        params: mockQuery,
      });
      expect(result).toEqual(mockResponse.data.data);
    });

    it('handles empty query parameters', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: {
            data: [],
            meta: {
              total: 0,
              page: 1,
              limit: 20,
              totalPages: 0,
            },
          },
        },
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await procurementService.getMaterialRequests();

      expect(mockedAxios.get).toHaveBeenCalledWith('/requests', {
        params: {},
      });
      expect(result).toEqual(mockResponse.data.data);
    });
  });

  describe('getMaterialRequestById', () => {
    it('fetches material request by ID', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: mockMaterialRequest,
        },
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await procurementService.getMaterialRequestById('1');

      expect(mockedAxios.get).toHaveBeenCalledWith('/requests/1');
      expect(result).toEqual(mockMaterialRequest);
    });
  });

  describe('createMaterialRequest', () => {
    it('creates new material request', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: mockMaterialRequest,
        },
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await procurementService.createMaterialRequest(mockCreateDto);

      expect(mockedAxios.post).toHaveBeenCalledWith('/requests', mockCreateDto);
      expect(result).toEqual(mockMaterialRequest);
    });
  });

  describe('updateMaterialRequestStatus', () => {
    it('updates material request status', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: { ...mockMaterialRequest, status: 'ACKNOWLEDGED' },
        },
      };

      mockedAxios.put.mockResolvedValue(mockResponse);

      const result = await procurementService.updateMaterialRequestStatus('1', mockUpdateDto);

      expect(mockedAxios.put).toHaveBeenCalledWith('/requests/1/status', mockUpdateDto);
      expect(result.status).toBe('ACKNOWLEDGED');
    });
  });

  describe('deleteMaterialRequest', () => {
    it('deletes material request', async () => {
      mockedAxios.delete.mockResolvedValue({});

      await procurementService.deleteMaterialRequest('1');

      expect(mockedAxios.delete).toHaveBeenCalledWith('/requests/1');
    });
  });

  describe('getMaterialRequestsByTicketId', () => {
    it('fetches material requests for specific ticket', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: [mockMaterialRequest],
        },
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await procurementService.getMaterialRequestsByTicketId('TICKET-001');

      expect(mockedAxios.get).toHaveBeenCalledWith('/tickets/TICKET-001/requests');
      expect(result).toEqual([mockMaterialRequest]);
    });
  });

  describe('getMaterialRequestStats', () => {
    it('fetches material request statistics', async () => {
      const mockStats: MaterialRequestStats = {
        total: 25,
        requested: 8,
        acknowledged: 5,
        ordered: 7,
        materialsReady: 4,
        cancelled: 1,
      };

      const mockResponse = {
        data: {
          success: true,
          data: mockStats,
        },
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await procurementService.getMaterialRequestStats();

      expect(mockedAxios.get).toHaveBeenCalledWith('/requests/stats');
      expect(result).toEqual(mockStats);
    });
  });

  describe('getDashboardData', () => {
    it('fetches procurement dashboard data', async () => {
      const mockDashboard: ProcurementDashboard = {
        stats: {
          total: 25,
          requested: 8,
          acknowledged: 5,
          ordered: 7,
          materialsReady: 4,
          cancelled: 1,
        },
        recentRequests: [mockMaterialRequest],
        urgentRequests: [],
      };

      const mockResponse = {
        data: {
          success: true,
          data: mockDashboard,
        },
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await procurementService.getDashboardData();

      expect(mockedAxios.get).toHaveBeenCalledWith('/dashboard');
      expect(result).toEqual(mockDashboard);
    });
  });

  describe('getAnalytics', () => {
    it('fetches procurement analytics', async () => {
      const mockAnalytics: ProcurementAnalytics = {
        avgProcessingTime: 24.5,
        topMaterials: [
          { materialName: 'Test Material', requestCount: 10 },
        ],
        monthlyTrend: [
          { month: '2024-01', count: 15 },
        ],
      };

      const mockResponse = {
        data: {
          success: true,
          data: mockAnalytics,
        },
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await procurementService.getAnalytics();

      expect(mockedAxios.get).toHaveBeenCalledWith('/analytics');
      expect(result).toEqual(mockAnalytics);
    });
  });

  describe('setupAuth', () => {
    it('sets up authentication interceptor', () => {
      const token = 'test-token';
      procurementService.setupAuth(token);

      expect(mockedAxios.interceptors.request.use).toHaveBeenCalledWith(
        expect.any(Function)
      );

      // Test the interceptor function
      const interceptor = mockedAxios.interceptors.request.use.mock.calls[0][0];
      const config = { headers: {} };
      const result = interceptor(config);

      expect(result.headers.Authorization).toBe(`Bearer ${token}`);
    });
  });

  describe('error handling', () => {
    it('handles API errors gracefully', async () => {
      const errorMessage = 'Network Error';
      mockedAxios.get.mockRejectedValue(new Error(errorMessage));

      await expect(procurementService.getMaterialRequests()).rejects.toThrow(errorMessage);
    });

    it('handles 404 errors', async () => {
      const errorResponse = {
        response: {
          status: 404,
          data: {
            success: false,
            error: {
              code: 'NOT_FOUND',
              message: 'Material request not found',
            },
          },
        },
      };

      mockedAxios.get.mockRejectedValue(errorResponse);

      await expect(procurementService.getMaterialRequestById('nonexistent')).rejects.toThrow();
    });

    it('handles validation errors', async () => {
      const errorResponse = {
        response: {
          status: 400,
          data: {
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Invalid input data',
            },
          },
        },
      };

      mockedAxios.post.mockRejectedValue(errorResponse);

      await expect(procurementService.createMaterialRequest(mockCreateDto)).rejects.toThrow();
    });
  });
});