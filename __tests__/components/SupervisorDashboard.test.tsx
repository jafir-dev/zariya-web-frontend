import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SupervisorDashboard from '@/pages/supervisor';
import * as apiService from '@/services/api';

// Mock the API service
jest.mock('@/services/api');
const mockApiService = apiService as jest.Mocked<typeof apiService>;

// Mock the router
jest.mock('next/router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    pathname: '/supervisor',
  }),
}));

describe('SupervisorDashboard', () => {
  const mockTickets = [
    {
      id: 'ticket-1',
      title: 'Leaking Pipe in Room 101',
      description: 'Water leak from ceiling pipe',
      status: 'OPEN',
      priority: 'HIGH',
      propertyId: 'property-1',
      propertyName: 'Building A',
      category: 'PLUMBING',
      location: 'Room 101',
      createdAt: '2023-12-01T10:00:00Z',
      updatedAt: '2023-12-01T10:00:00Z',
      reportedBy: 'tenant-1',
      currentAssignment: {
        id: 'assignment-1',
        technicianId: 'tech-1',
        technicianName: 'John Doe',
        status: 'PENDING',
        createdAt: '2023-12-01T10:30:00Z',
      },
    },
    {
      id: 'ticket-2',
      title: 'Broken Air Conditioning',
      description: 'AC unit not working in conference room',
      status: 'IN_PROGRESS',
      priority: 'MEDIUM',
      propertyId: 'property-1',
      propertyName: 'Building A',
      category: 'HVAC',
      location: 'Conference Room',
      createdAt: '2023-12-01T09:00:00Z',
      updatedAt: '2023-12-01T11:00:00Z',
      reportedBy: 'tenant-2',
      currentAssignment: {
        id: 'assignment-2',
        technicianId: 'tech-2',
        technicianName: 'Jane Smith',
        status: 'ACCEPTED',
        createdAt: '2023-12-01T10:00:00Z',
      },
    },
  ];

  const mockTechnicians = [
    {
      id: 'tech-1',
      username: 'johndoe',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      role: 'TECHNICIAN',
      isActive: true,
      currentAssignmentCount: 2,
      completedAssignments: 15,
      averageResponseTime: 25,
    },
    {
      id: 'tech-2',
      username: 'janesmith',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane@example.com',
      role: 'TECHNICIAN',
      isActive: true,
      currentAssignmentCount: 1,
      completedAssignments: 12,
      averageResponseTime: 30,
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock API responses
    mockApiService.getSupervisorTickets.mockResolvedValue({
      tickets: mockTickets,
      total: 2,
      page: 1,
      limit: 20,
      totalPages: 1,
    });

    mockApiService.getAvailableTechnicians.mockResolvedValue({
      technicians: mockTechnicians,
      total: 2,
    });

    mockApiService.assignTechnician.mockResolvedValue({
      id: 'new-assignment',
      ticketId: 'ticket-1',
      technicianId: 'tech-1',
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    });
  });

  it('renders supervisor dashboard with tickets', async () => {
    render(<SupervisorDashboard />);

    // Check if loading state is shown initially
    expect(screen.getByText('Loading tickets...')).toBeInTheDocument();

    // Wait for data to load
    await waitFor(() => {
      expect(screen.queryByText('Loading tickets...')).not.toBeInTheDocument();
    });

    // Check if tickets are displayed
    expect(screen.getByText('Leaking Pipe in Room 101')).toBeInTheDocument();
    expect(screen.getByText('Broken Air Conditioning')).toBeInTheDocument();
  });

  it('displays available technicians', async () => {
    render(<SupervisorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    });

    // Check technician details
    expect(screen.getByText('2 active')).toBeInTheDocument();
    expect(screen.getByText('15 completed')).toBeInTheDocument();
  });

  it('opens assignment dialog when assign button is clicked', async () => {
    render(<SupervisorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Leaking Pipe in Room 101')).toBeInTheDocument();
    });

    // Click assign button
    const assignButton = screen.getAllByText('Assign')[0];
    await userEvent.click(assignButton);

    // Check if dialog opens
    expect(screen.getByText('Assign Technician')).toBeInTheDocument();
    expect(screen.getByText('Select a technician to assign this ticket')).toBeInTheDocument();
  });

  it('displays technician selection in assignment dialog', async () => {
    render(<SupervisorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Leaking Pipe in Room 101')).toBeInTheDocument();
    });

    // Open assignment dialog
    const assignButton = screen.getAllByText('Assign')[0];
    await userEvent.click(assignButton);

    // Check technician options
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(screen.getByText('2 active assignments')).toBeInTheDocument();
    expect(screen.getByText('1 active assignment')).toBeInTheDocument();
  });

  it('allows selecting a technician', async () => {
    render(<SupervisorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Leaking Pipe in Room 101')).toBeInTheDocument();
    });

    // Open assignment dialog
    const assignButton = screen.getAllByText('Assign')[0];
    await userEvent.click(assignButton);

    // Select technician
    const technicianRadio = screen.getByLabelText('John Doe');
    await userEvent.click(technicianRadio);

    // Check if radio is selected
    expect(technicianRadio).toBeChecked();
  });

  it('allows entering assignment notes', async () => {
    render(<SupervisorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Leaking Pipe in Room 101')).toBeInTheDocument();
    });

    // Open assignment dialog
    const assignButton = screen.getAllByText('Assign')[0];
    await userEvent.click(assignButton);

    // Enter notes
    const notesTextarea = screen.getByLabelText('Assignment Notes');
    await userEvent.type(notesTextarea, 'Please fix this urgently');

    expect(notesTextarea).toHaveValue('Please fix this urgently');
  });

  it('allows setting estimated duration', async () => {
    render(<SupervisorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Leaking Pipe in Room 101')).toBeInTheDocument();
    });

    // Open assignment dialog
    const assignButton = screen.getAllByText('Assign')[0];
    await userEvent.click(assignButton);

    // Set estimated duration
    const durationInput = screen.getByLabelText('Estimated Duration (minutes)');
    await userEvent.clear(durationInput);
    await userEvent.type(durationInput, '120');

    expect(durationInput).toHaveValue(120);
  });

  it('confirms assignment when confirm button is clicked', async () => {
    render(<SupervisorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Leaking Pipe in Room 101')).toBeInTheDocument();
    });

    // Open assignment dialog
    const assignButton = screen.getAllByText('Assign')[0];
    await userEvent.click(assignButton);

    // Select technician and enter details
    const technicianRadio = screen.getByLabelText('John Doe');
    await userEvent.click(technicianRadio);

    const notesTextarea = screen.getByLabelText('Assignment Notes');
    await userEvent.type(notesTextarea, 'Please fix this urgently');

    const durationInput = screen.getByLabelText('Estimated Duration (minutes)');
    await userEvent.clear(durationInput);
    await userEvent.type(durationInput, '120');

    // Click confirm
    const confirmButton = screen.getByText('Confirm Assignment');
    await userEvent.click(confirmButton);

    // Check if API was called
    expect(mockApiService.assignTechnician).toHaveBeenCalledWith('ticket-1', {
      technicianId: 'tech-1',
      notes: 'Please fix this urgently',
      estimatedDuration: 120,
    });

    // Check if dialog closes
    await waitFor(() => {
      expect(screen.queryByText('Assign Technician')).not.toBeInTheDocument();
    });
  });

  it('displays loading state during assignment', async () => {
    // Mock API call to be slow
    mockApiService.assignTechnician.mockImplementationOnce(() =>
      new Promise(resolve => setTimeout(resolve, 1000))
    );

    render(<SupervisorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Leaking Pipe in Room 101')).toBeInTheDocument();
    });

    // Open assignment dialog
    const assignButton = screen.getAllByText('Assign')[0];
    await userEvent.click(assignButton);

    // Select technician and enter details
    const technicianRadio = screen.getByLabelText('John Doe');
    await userEvent.click(technicianRadio);

    // Click confirm
    const confirmButton = screen.getByText('Confirm Assignment');
    await userEvent.click(confirmButton);

    // Check loading state
    expect(screen.getByText('Assigning...')).toBeInTheDocument();

    // Wait for completion
    await waitFor(() => {
      expect(screen.queryByText('Assigning...')).not.toBeInTheDocument();
    });
  });

  it('handles assignment errors gracefully', async () => {
    // Mock API call to fail
    mockApiService.assignTechnician.mockRejectedValueOnce(new Error('Assignment failed'));

    render(<SupervisorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Leaking Pipe in Room 101')).toBeInTheDocument();
    });

    // Open assignment dialog
    const assignButton = screen.getAllByText('Assign')[0];
    await userEvent.click(assignButton);

    // Select technician and click confirm
    const technicianRadio = screen.getByLabelText('John Doe');
    await userEvent.click(technicianRadio);

    const confirmButton = screen.getByText('Confirm Assignment');
    await userEvent.click(confirmButton);

    // Check error message
    await waitFor(() => {
      expect(screen.getByText('Failed to assign technician. Please try again.')).toBeInTheDocument();
    });
  });

  it('closes assignment dialog when cancel is clicked', async () => {
    render(<SupervisorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Leaking Pipe in Room 101')).toBeInTheDocument();
    });

    // Open assignment dialog
    const assignButton = screen.getAllByText('Assign')[0];
    await userEvent.click(assignButton);

    // Click cancel
    const cancelButton = screen.getByText('Cancel');
    await userEvent.click(cancelButton);

    // Check if dialog closes
    expect(screen.queryByText('Assign Technician')).not.toBeInTheDocument();
  });

  it('filters tickets by status', async () => {
    render(<SupervisorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Leaking Pipe in Room 101')).toBeInTheDocument();
    });

    // Filter by OPEN status
    const statusFilter = screen.getByLabelText('Filter by Status');
    await userEvent.selectOptions(statusFilter, 'OPEN');

    // Should re-fetch tickets with filter
    await waitFor(() => {
      expect(mockApiService.getSupervisorTickets).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'OPEN' })
      );
    });
  });

  it('filters tickets by property', async () => {
    render(<SupervisorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Leaking Pipe in Room 101')).toBeInTheDocument();
    });

    // Filter by property
    const propertyFilter = screen.getByLabelText('Filter by Property');
    await userEvent.selectOptions(propertyFilter, 'property-1');

    // Should re-fetch tickets with filter
    await waitFor(() => {
      expect(mockApiService.getSupervisorTickets).toHaveBeenCalledWith(
        expect.objectContaining({ propertyId: 'property-1' })
      );
    });
  });

  it('handles pagination', async () => {
    // Mock multiple pages
    mockApiService.getSupervisorTickets.mockResolvedValue({
      tickets: mockTickets,
      total: 50,
      page: 1,
      limit: 10,
      totalPages: 5,
    });

    render(<SupervisorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Page 1 of 5')).toBeInTheDocument();
    });

    // Click next page
    const nextPageButton = screen.getByText('Next');
    await userEvent.click(nextPageButton);

    // Should re-fetch tickets with page 2
    await waitFor(() => {
      expect(mockApiService.getSupervisorTickets).toHaveBeenCalledWith(
        expect.objectContaining({ page: 2 })
      );
    });
  });

  it('displays error message when API fails', async () => {
    mockApiService.getSupervisorTickets.mockRejectedValueOnce(new Error('Failed to fetch tickets'));

    render(<SupervisorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Failed to load tickets. Please try again.')).toBeInTheDocument();
    });
  });

  it('displays empty state when no tickets', async () => {
    mockApiService.getSupervisorTickets.mockResolvedValueOnce({
      tickets: [],
      total: 0,
      page: 1,
      limit: 20,
      totalPages: 0,
    });

    render(<SupervisorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('No tickets found')).toBeInTheDocument();
      expect(screen.getByText('Create a new ticket to get started')).toBeInTheDocument();
    });
  });

  it('displays technician availability status', async () => {
    render(<SupervisorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    // Check availability indicators
    expect(screen.getByText('Available')).toBeInTheDocument();
  });

  it('displays ticket priority indicators', async () => {
    render(<SupervisorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Leaking Pipe in Room 101')).toBeInTheDocument();
    });

    // Check priority badges
    expect(screen.getByText('HIGH')).toBeInTheDocument();
    expect(screen.getByText('MEDIUM')).toBeInTheDocument();
  });

  it('displays ticket status indicators', async () => {
    render(<SupervisorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Leaking Pipe in Room 101')).toBeInTheDocument();
    });

    // Check status badges
    expect(screen.getByText('OPEN')).toBeInTheDocument();
    expect(screen.getByText('IN_PROGRESS')).toBeInTheDocument();
  });
});