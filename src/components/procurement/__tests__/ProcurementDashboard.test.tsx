import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import ProcurementDashboard from '../ProcurementDashboard';
import { procurementService } from '@/shared/services/procurement.service';

// Mock the procurement service
jest.mock('@/shared/services/procurement.service');
const mockedProcurementService = procurementService as jest.Mocked<typeof procurementService>;

// Mock axios
jest.mock('axios');
const mockedAxios = require('axios');

// Extend Jest expect
expect.extend(toHaveNoViolations);

const mockDashboardData = {
  stats: {
    total: 25,
    requested: 8,
    acknowledged: 5,
    ordered: 7,
    materialsReady: 4,
    cancelled: 1,
  },
  recentRequests: [
    {
      id: '1',
      ticketId: 'TICKET-001',
      materialName: 'Test Material',
      description: 'Test description',
      quantity: 10,
      unit: 'pcs',
      status: 'REQUESTED' as any,
      requestedBy: 'user1',
      requester: {
        id: 'user1',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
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
    },
  ],
  urgentRequests: [],
};

describe('ProcurementDashboard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedProcurementService.getDashboardData.mockResolvedValue(mockDashboardData);
  });

  it('renders dashboard with stats', async () => {
    const { container } = render(<ProcurementDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Procurement Dashboard')).toBeInTheDocument();
      expect(screen.getByText('25')).toBeInTheDocument(); // Total requests
      expect(screen.getByText('8')).toBeInTheDocument(); // Requested
    });

    // Check accessibility
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('displays loading state initially', () => {
    render(<ProcurementDashboard />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('displays error state when API fails', async () => {
    mockedProcurementService.getDashboardData.mockRejectedValue(new Error('API Error'));

    render(<ProcurementDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Failed to load dashboard')).toBeInTheDocument();
      expect(screen.getByText('Retry')).toBeInTheDocument();
    });
  });

  it('allows retrying after error', async () => {
    mockedProcurementService.getDashboardData.mockRejectedValueOnce(new Error('API Error'));
    mockedProcurementService.getDashboardData.mockResolvedValueOnce(mockDashboardData);

    render(<ProcurementDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Retry')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Retry'));

    await waitFor(() => {
      expect(mockedProcurementService.getDashboardData).toHaveBeenCalledTimes(2);
    });
  });

  it('filters requests by search term', async () => {
    render(<ProcurementDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Test Material')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('Search materials or tickets...');
    fireEvent.change(searchInput, { target: { value: 'nonexistent' } });

    expect(screen.queryByText('Test Material')).not.toBeInTheDocument();
  });

  it('filters requests by status', async () => {
    render(<ProcurementDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Test Material')).toBeInTheDocument();
    });

    const statusSelect = screen.getByText('All Statuses');
    fireEvent.click(statusSelect);
    fireEvent.click(screen.getByText('Ordered'));

    expect(screen.queryByText('Test Material')).not.toBeInTheDocument();
  });

  it('displays urgent requests alert when present', async () => {
    const urgentData = {
      ...mockDashboardData,
      urgentRequests: [
        {
          id: '2',
          ticketId: 'TICKET-002',
          materialName: 'Urgent Material',
          description: 'Urgent description',
          quantity: 5,
          unit: 'pcs',
          status: 'REQUESTED' as any,
          requestedBy: 'user2',
          requester: {
            id: 'user2',
            firstName: 'Jane',
            lastName: 'Smith',
            email: 'jane@example.com',
          },
          ticket: {
            id: 'TICKET-002',
            title: 'Urgent Ticket',
            description: 'Urgent ticket description',
            status: 'open' as any,
            priority: 'high' as any,
            category: 'emergency',
            requesterId: 'user2',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
          updatedAt: new Date(),
        },
      ],
    };

    mockedProcurementService.getDashboardData.mockResolvedValue(urgentData);

    render(<ProcurementDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Urgent Requests (1)')).toBeInTheDocument();
      expect(screen.getByText('Urgent Material')).toBeInTheDocument();
    });
  });

  it('handles empty state gracefully', async () => {
    const emptyData = {
      ...mockDashboardData,
      recentRequests: [],
      urgentRequests: [],
    };

    mockedProcurementService.getDashboardData.mockResolvedValue(emptyData);

    render(<ProcurementDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Recent Material Requests')).toBeInTheDocument();
      expect(screen.getByText('No material requests found')).toBeInTheDocument();
    });
  });
});