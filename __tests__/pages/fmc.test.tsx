import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { DashboardService } from '@/shared/services/dashboard.service';
import FMCDashboard from '@/pages/fmc/page';

// Mock the dashboard service
jest.mock('@/shared/services/dashboard.service');
const mockedDashboardService = DashboardService as jest.Mocked<typeof DashboardService>;

// Mock the useAuth hook
jest.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: {
      id: 'user-001',
      email: 'fmc@example.com',
      role: 'FMC_HEAD'
    }
  })
}));

// Mock the useRoleAccess hook
jest.mock('@/hooks/useRoleAccess', () => ({
  useRoleAccess: () => ({
    canViewDashboard: () => true,
    getAccessForDashboard: () => ({
      canEdit: false,
      canDelete: false,
      canCreate: false,
      canView: true,
      restrictions: ['View only access to portfolio data']
    })
  })
}));

describe('FMCDashboard', () => {
  const mockDashboardData = {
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
        name: 'Sunset Plaza',
        ticketCount: 30,
        openTickets: 5,
        satisfactionScore: 4.0
      },
      {
        id: 'prop-2',
        name: 'Riverside Towers',
        ticketCount: 45,
        openTickets: 8,
        satisfactionScore: 4.3
      }
    ]
  };

  const mockPropertyData = {
    property: {
      id: 'prop-1',
      name: 'Sunset Plaza',
      address: '123 Main St, Downtown'
    },
    overview: {
      totalTickets: 30,
      openTickets: 5,
      completedTickets: 25,
      avgSatisfactionScore: 4.0
    },
    recentActivity: [
      {
        id: 'ticket-001',
        title: 'Leaking Faucet in Apartment 201',
        status: 'completed',
        updatedAt: '2024-01-15T10:30:00Z'
      },
      {
        id: 'ticket-002',
        title: 'Broken Window in Lobby',
        status: 'in_progress',
        updatedAt: '2024-01-14T14:45:00Z'
      }
    ]
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render loading state initially', () => {
    mockedDashboardService.getFMCDashboard.mockImplementation(() => new Promise(() => {}));

    render(<FMCDashboard />);

    expect(screen.getByRole('heading', { name: /fmc head dashboard/i })).toBeInTheDocument();
    expect(screen.getByText(/portfolio overview and property management insights/i)).toBeInTheDocument();
    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
  });

  it('should render dashboard data after successful load', async () => {
    mockedDashboardService.getFMCDashboard.mockResolvedValue(mockDashboardData);

    render(<FMCDashboard />);

    await waitFor(() => {
      expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
    });

    // Check portfolio metrics
    expect(screen.getByText('Total Properties')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument(); // totalProperties
    expect(screen.getByText('150')).toBeInTheDocument(); // totalTickets
    expect(screen.getByText('25')).toBeInTheDocument(); // openTickets
    expect(screen.getByText('125')).toBeInTheDocument(); // completedTickets
    expect(screen.getByText('4.2')).toBeInTheDocument(); // avgSatisfactionScore

    // Check property cards
    expect(screen.getByText('Sunset Plaza')).toBeInTheDocument();
    expect(screen.getByText('Riverside Towers')).toBeInTheDocument();
    expect(screen.getByText('30')).toBeInTheDocument(); // Sunset Plaza ticket count
    expect(screen.getByText('45')).toBeInTheDocument(); // Riverside Towers ticket count
  });

  it('should handle empty dashboard data', async () => {
    mockedDashboardService.getFMCDashboard.mockResolvedValue(null);

    render(<FMCDashboard />);

    await waitFor(() => {
      expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
    });

    expect(screen.getByText(/no dashboard data available/i)).toBeInTheDocument();
    expect(screen.getByText(/please check your filters and try again/i)).toBeInTheDocument();
  });

  it('should handle API errors', async () => {
    mockedDashboardService.getFMCDashboard.mockRejectedValue(new Error('API Error'));

    render(<FMCDashboard />);

    await waitFor(() => {
      expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
    });

    expect(screen.getByText(/failed to fetch dashboard data/i)).toBeInTheDocument();
  });

  it('should apply filters when form is submitted', async () => {
    mockedDashboardService.getFMCDashboard.mockResolvedValue(mockDashboardData);

    render(<FMCDashboard />);

    await waitFor(() => {
      expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
    });

    // Fill in filter form
    const fmcIdInput = screen.getByLabelText(/fmc id/i);
    const startDateInput = screen.getByLabelText(/start date/i);
    const applyButton = screen.getByRole('button', { name: /apply filters/i });

    fireEvent.change(fmcIdInput, { target: { value: 'fmc-001' } });
    fireEvent.change(startDateInput, { target: { value: '2024-01-01' } });
    fireEvent.click(applyButton);

    await waitFor(() => {
      expect(mockedDashboardService.getFMCDashboard).toHaveBeenCalledWith({
        fmcId: 'fmc-001',
        startDate: '2024-01-01',
        endDate: ''
      });
    });
  });

  it('should open property detail modal when property card is clicked', async () => {
    mockedDashboardService.getFMCDashboard.mockResolvedValue(mockDashboardData);
    mockedDashboardService.getPropertyDashboard.mockResolvedValue(mockPropertyData);

    render(<FMCDashboard />);

    await waitFor(() => {
      expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
    });

    // Click on property card
    const propertyCard = screen.getByText('Sunset Plaza').closest('div');
    fireEvent.click(propertyCard!);

    await waitFor(() => {
      expect(mockedDashboardService.getPropertyDashboard).toHaveBeenCalledWith('prop-1', {});
    });

    // Wait for property details to load
    await waitFor(() => {
      expect(screen.getByText('Sunset Plaza')).toBeInTheDocument();
      expect(screen.getByText('123 Main St, Downtown')).toBeInTheDocument();
    });

    // Check property overview metrics
    expect(screen.getByText('30')).toBeInTheDocument(); // Total tickets
    expect(screen.getByText('5')).toBeInTheDocument(); // Open tickets
    expect(screen.getByText('25')).toBeInTheDocument(); // Completed tickets
    expect(screen.getByText('4.0')).toBeInTheDocument(); // Avg satisfaction

    // Check recent activity
    expect(screen.getByText('Leaking Faucet in Apartment 201')).toBeInTheDocument();
    expect(screen.getByText('Broken Window in Lobby')).toBeInTheDocument();
  });

  it('should close property detail modal when close button is clicked', async () => {
    mockedDashboardService.getFMCDashboard.mockResolvedValue(mockDashboardData);
    mockedDashboardService.getPropertyDashboard.mockResolvedValue(mockPropertyData);

    render(<FMCDashboard />);

    await waitFor(() => {
      expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
    });

    // Open property modal
    const propertyCard = screen.getByText('Sunset Plaza').closest('div');
    fireEvent.click(propertyCard!);

    await waitFor(() => {
      expect(screen.getByText('123 Main St, Downtown')).toBeInTheDocument();
    });

    // Close modal
    const closeButton = screen.getByRole('button', { name: /×/i });
    fireEvent.click(closeButton);

    await waitFor(() => {
      expect(screen.queryByText('123 Main St, Downtown')).not.toBeInTheDocument();
    });
  });

  it('should refresh dashboard when refresh button is clicked', async () => {
    mockedDashboardService.getFMCDashboard.mockResolvedValue(mockDashboardData);

    render(<FMCDashboard />);

    await waitFor(() => {
      expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
    });

    // Set FMC ID for refresh
    const fmcIdInput = screen.getByLabelText(/fmc id/i);
    fireEvent.change(fmcIdInput, { target: { value: 'fmc-001' } });

    // Click refresh button
    const refreshButton = screen.getByRole('button', { name: /refresh/i });
    fireEvent.click(refreshButton);

    await waitFor(() => {
      expect(mockedDashboardService.refreshFMCDashboard).toHaveBeenCalledWith('fmc-001');
    });
  });

  it('should show read-only badge', async () => {
    mockedDashboardService.getFMCDashboard.mockResolvedValue(mockDashboardData);

    render(<FMCDashboard />);

    await waitFor(() => {
      expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
    });

    expect(screen.getByText(/read only/i)).toBeInTheDocument();
  });
});