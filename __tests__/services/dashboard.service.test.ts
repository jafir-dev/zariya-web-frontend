import { DashboardService } from '@/shared/services/dashboard.service';
import { ApiClient } from '@/shared/utils/api-client';

// Mock the ApiClient
jest.mock('@/shared/utils/api-client');
const mockedApiClient = ApiClient as jest.MockedFunction<typeof ApiClient>;

describe('DashboardService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock environment variable
    process.env.NEXT_PUBLIC_TICKET_SERVICE_URL = 'http://localhost:3002';
  });

  describe('getFMCDashboard', () => {
    it('should call ApiClient with correct URL and method', async () => {
      const mockResponse = {
        success: true,
        data: {
          portfolio: {
            totalProperties: 5,
            totalTickets: 150,
            openTickets: 25,
            completedTickets: 125,
            avgSatisfactionScore: 4.2
          },
          properties: [
            {
              id: 'prop-1',
              name: 'Test Property',
              ticketCount: 30,
              openTickets: 5,
              satisfactionScore: 4.0
            }
          ]
        }
      };

      mockedApiClient.request.mockResolvedValue(mockResponse);

      const query = { fmcId: 'fmc-001', startDate: '2024-01-01', endDate: '2024-12-31' };
      const result = await DashboardService.getFMCDashboard(query);

      expect(mockedApiClient.request).toHaveBeenCalledWith(
        'http://localhost:3002/dashboard/fmc?fmcId=fmc-001&startDate=2024-01-01&endDate=2024-12-31',
        {
          method: 'GET'
        }
      );
      expect(result).toEqual(mockResponse.data);
    });

    it('should handle empty query parameters', async () => {
      const mockResponse = {
        success: true,
        data: {
          portfolio: {
            totalProperties: 0,
            totalTickets: 0,
            openTickets: 0,
            completedTickets: 0,
            avgSatisfactionScore: 0
          },
          properties: []
        }
      };

      mockedApiClient.request.mockResolvedValue(mockResponse);

      const result = await DashboardService.getFMCDashboard();

      expect(mockedApiClient.request).toHaveBeenCalledWith(
        'http://localhost:3002/dashboard/fmc',
        {
          method: 'GET'
        }
      );
      expect(result).toEqual(mockResponse.data);
    });

    it('should filter out undefined query parameters', async () => {
      const mockResponse = {
        success: true,
        data: {
          portfolio: {
            totalProperties: 3,
            totalTickets: 45,
            openTickets: 8,
            completedTickets: 37,
            avgSatisfactionScore: 4.5
          },
          properties: []
        }
      };

      mockedApiClient.request.mockResolvedValue(mockResponse);

      const query = { fmcId: 'fmc-002', startDate: undefined, endDate: '2024-12-31' };
      const result = await DashboardService.getFMCDashboard(query);

      expect(mockedApiClient.request).toHaveBeenCalledWith(
        'http://localhost:3002/dashboard/fmc?fmcId=fmc-002&endDate=2024-12-31',
        {
          method: 'GET'
        }
      );
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('getPropertyDashboard', () => {
    it('should call ApiClient with correct URL and property ID', async () => {
      const mockResponse = {
        success: true,
        data: {
          property: {
            id: 'prop-001',
            name: 'Test Property',
            address: '123 Test St'
          },
          overview: {
            totalTickets: 20,
            openTickets: 3,
            completedTickets: 17,
            avgSatisfactionScore: 4.3
          },
          recentActivity: [
            {
              id: 'ticket-001',
              title: 'Test Ticket',
              status: 'completed',
              updatedAt: '2024-01-15T10:30:00Z'
            }
          ]
        }
      };

      mockedApiClient.request.mockResolvedValue(mockResponse);

      const propertyId = 'prop-001';
      const query = { startDate: '2024-01-01' };
      const result = await DashboardService.getPropertyDashboard(propertyId, query);

      expect(mockedApiClient.request).toHaveBeenCalledWith(
        'http://localhost:3002/dashboard/properties/prop-001?startDate=2024-01-01',
        {
          method: 'GET'
        }
      );
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('refreshFMCDashboard', () => {
    it('should call ApiClient with POST method and correct URL', async () => {
      const mockResponse = {
        success: true,
        data: {
          message: 'Dashboard refreshed successfully',
          id: 'fmc-001'
        }
      };

      mockedApiClient.request.mockResolvedValue(mockResponse);

      const fmcId = 'fmc-001';
      const result = await DashboardService.refreshFMCDashboard(fmcId);

      expect(mockedApiClient.request).toHaveBeenCalledWith(
        'http://localhost:3002/dashboard/fmc/fmc-001/refresh',
        {
          method: 'POST'
        }
      );
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('refreshPropertyDashboard', () => {
    it('should call ApiClient with POST method and correct URL', async () => {
      const mockResponse = {
        success: true,
        data: {
          message: 'Property dashboard refreshed successfully',
          id: 'prop-001'
        }
      };

      mockedApiClient.request.mockResolvedValue(mockResponse);

      const propertyId = 'prop-001';
      const result = await DashboardService.refreshPropertyDashboard(propertyId);

      expect(mockedApiClient.request).toHaveBeenCalledWith(
        'http://localhost:3002/dashboard/properties/prop-001/refresh',
        {
          method: 'POST'
        }
      );
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('error handling', () => {
    it('should propagate errors from ApiClient', async () => {
      const error = new Error('Network error');
      mockedApiClient.request.mockRejectedValue(error);

      await expect(DashboardService.getFMCDashboard()).rejects.toThrow('Network error');
    });
  });
});