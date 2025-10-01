import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { DashboardService } from '@/shared/services/dashboard.service';
import OwnerDashboard from '@/pages/owner/page';

// Mock the dashboard service
jest.mock('@/shared/services/dashboard.service');
const mockedDashboardService = DashboardService as jest.Mocked<typeof DashboardService>;

// Mock the useAuth hook
jest.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: {
      id: 'user-002',
      email: 'owner@example.com',
      role: 'BUILDING_OWNER'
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
      restrictions: ['View only access to owned properties']
    })
  })
}));

describe('OwnerDashboard', () => {
  const mockPropertyData = {
    property: {
      id: 'prop-001',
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

  it('should render property selection cards', () => {
    render(<OwnerDashboard />);

    expect(screen.getByRole('heading', { name: /building owner dashboard/i })).toBeInTheDocument();
    expect(screen.getByText(/property performance and ticket management overview/i)).toBeInTheDocument();

    // Check property cards
    expect(screen.getByText('Sunset Plaza')).toBeInTheDocument();
    expect(screen.getByText('Riverside Towers')).toBeInTheDocument();
    expect(screen.getByText('Mountain View Complex')).toBeInTheDocument();
  });

  it('should select property when card is clicked', async () => {
    mockedDashboardService.getPropertyDashboard.mockResolvedValue(mockPropertyData);

    render(<OwnerDashboard />);

    // Click on first property
    const propertyCard = screen.getByText('Sunset Plaza').closest('div');
    fireEvent.click(propertyCard!);

    await waitFor(() => {
      expect(mockedDashboardService.getPropertyDashboard).toHaveBeenCalledWith('prop-001', {});
    });

    // Check if property is selected (ring effect)
    const selectedCard = screen.getByText('Sunset Plaza').closest('div');
    expect(selectedCard).toHaveClass('ring-2', 'ring-blue-500');
  });

  it('should render dashboard data for selected property', async () => {
    mockedDashboardService.getPropertyDashboard.mockResolvedValue(mockPropertyData);

    render(<OwnerDashboard />);

    // Select property
    const propertyCard = screen.getByText('Sunset Plaza').closest('div');
    fireEvent.click(propertyCard!);

    await waitFor(() => {
      expect(mockedDashboardService.getPropertyDashboard).toHaveBeenCalled();
    });

    // Check filters section
    expect(screen.getByText(/filters for sunset plaza/i)).toBeInTheDocument();

    // Check property metrics
    await waitFor(() => {
      expect(screen.getByText('Total Tickets')).toBeInTheDocument();
      expect(screen.getByText('30')).toBeInTheDocument(); // totalTickets
      expect(screen.getByText('5')).toBeInTheDocument(); // openTickets
      expect(screen.getByText('25')).toBeInTheDocument(); // completedTickets
      expect(screen.getByText('4.0')).toBeInTheDocument(); // avgSatisfactionScore
    });
  });

  it('should render recent activity for selected property', async () => {
    mockedDashboardService.getPropertyDashboard.mockResolvedValue(mockPropertyData);

    render(<OwnerDashboard />);

    // Select property
    const propertyCard = screen.getByText('Sunset Plaza').closest('div');
    fireEvent.click(propertyCard!);

    await waitFor(() => {
      expect(mockedDashboardService.getPropertyDashboard).toHaveBeenCalled();
    });

    // Check recent activity
    await waitFor(() => {
      expect(screen.getByText('Recent Activity')).toBeInTheDocument();
      expect(screen.getByText('Leaking Faucet in Apartment 201')).toBeInTheDocument();
      expect(screen.getByText('Broken Window in Lobby')).toBeInTheDocument();
      expect(screen.getByText('completed')).toBeInTheDocument();
      expect(screen.getByText('in_progress')).toBeInTheDocument();
    });
  });

  it('should show empty state when no property is selected', () => {
    render(<OwnerDashboard />);

    expect(screen.getByText('Select a Property')).toBeInTheDocument();
    expect(screen.getByText('Choose a property from the list above to view its dashboard')).toBeInTheDocument();
  });

  it('should apply date filters when form is submitted', async () => {
    mockedDashboardService.getPropertyDashboard.mockResolvedValue(mockPropertyData);

    render(<OwnerDashboard />);

    // Select property first
    const propertyCard = screen.getByText('Sunset Plaza').closest('div');
    fireEvent.click(propertyCard!);

    await waitFor(() => {
      expect(mockedDashboardService.getPropertyDashboard).toHaveBeenCalled();
    });

    // Fill in filter form
    const startDateInput = screen.getByLabelText(/start date/i);
    const endDateInput = screen.getByLabelText(/end date/i);
    const applyButton = screen.getByRole('button', { name: /apply filters/i });

    fireEvent.change(startDateInput, { target: { value: '2024-01-01' } });
    fireEvent.change(endDateInput, { target: { value: '2024-12-31' } });
    fireEvent.click(applyButton);

    await waitFor(() => {
      expect(mockedDashboardService.getPropertyDashboard).toHaveBeenCalledWith('prop-001', {
        startDate: '2024-01-01',
        endDate: '2024-12-31'
      });
    });
  });

  it('should refresh dashboard when refresh button is clicked', async () => {
    mockedDashboardService.getPropertyDashboard.mockResolvedValue(mockPropertyData);

    render(<OwnerDashboard />);

    // Select property
    const propertyCard = screen.getByText('Sunset Plaza').closest('div');
    fireEvent.click(propertyCard!);

    await waitFor(() => {
      expect(mockedDashboardService.getPropertyDashboard).toHaveBeenCalled();
    });

    // Click refresh button
    const refreshButton = screen.getByRole('button', { name: /refresh/i });
    fireEvent.click(refreshButton);

    await waitFor(() => {
      expect(mockedDashboardService.refreshPropertyDashboard).toHaveBeenCalledWith('prop-001');
    });
  });

  it('should handle API errors gracefully', async () => {
    mockedDashboardService.getPropertyDashboard.mockRejectedValue(new Error('API Error'));

    render(<OwnerDashboard />);

    // Select property
    const propertyCard = screen.getByText('Sunset Plaza').closest('div');
    fireEvent.click(propertyCard!);

    await waitFor(() => {
      expect(screen.getByText(/failed to fetch dashboard data/i)).toBeInTheDocument();
    });
  });

  it('should show loading state while fetching dashboard data', async () => {
    mockedDashboardService.getPropertyDashboard.mockImplementation(() => new Promise(() => {}));

    render(<OwnerDashboard />);

    // Select property
    const propertyCard = screen.getByText('Sunset Plaza').closest('div');
    fireEvent.click(propertyCard!);

    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
  });

  it('should handle empty recent activity', async () => {
    const emptyActivityData = {
      ...mockPropertyData,
      recentActivity: []
    };

    mockedDashboardService.getPropertyDashboard.mockResolvedValue(emptyActivityData);

    render(<OwnerDashboard />);

    // Select property
    const propertyCard = screen.getByText('Sunset Plaza').closest('div');
    fireEvent.click(propertyCard!);

    await waitFor(() => {
      expect(screen.getByText(/no recent activity found/i)).toBeInTheDocument();
    });
  });

  it('should show read-only badge', () => {
    render(<OwnerDashboard />);

    expect(screen.getByText(/read only/i)).toBeInTheDocument();
  });

  it('should switch between properties', async () => {
    mockedDashboardService.getPropertyDashboard.mockResolvedValue(mockPropertyData);

    render(<OwnerDashboard />);

    // Select first property
    const firstPropertyCard = screen.getByText('Sunset Plaza').closest('div');
    fireEvent.click(firstPropertyCard!);

    await waitFor(() => {
      expect(mockedDashboardService.getPropertyDashboard).toHaveBeenCalledWith('prop-001', {});
    });

    // Select second property
    const secondPropertyCard = screen.getByText('Riverside Towers').closest('div');
    fireEvent.click(secondPropertyCard!);

    await waitFor(() => {
      expect(mockedDashboardService.getPropertyDashboard).toHaveBeenCalledWith('prop-002', {});
    });

    // Check if second property is selected
    const selectedCard = screen.getByText('Riverside Towers').closest('div');
    expect(selectedCard).toHaveClass('ring-2', 'ring-blue-500');
  });
});