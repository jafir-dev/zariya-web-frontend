import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import MaterialRequestForm from '../MaterialRequestForm';
import { procurementService } from '@/shared/services/procurement.service';

// Mock the procurement service
jest.mock('@/shared/services/procurement.service');
const mockedProcurementService = procurementService as jest.Mocked<typeof procurementService>;

// Mock Dialog component
jest.mock('@/components/ui/dialog', () => ({
  Dialog: ({ children, open, onOpenChange }: any) => (
    <div data-testid="dialog" style={{ display: open ? 'block' : 'none' }}>
      {children}
    </div>
  ),
  DialogTrigger: ({ children }: any) => children,
  DialogContent: ({ children }: any) => <div data-testid="dialog-content">{children}</div>,
  DialogHeader: ({ children }: any) => <div>{children}</div>,
  DialogTitle: ({ children }: any) => <h2>{children}</h2>,
}));

// Mock UI components
jest.mock('@/components/ui/button', () => ({
  Button: ({ children, onClick, disabled }: any) => (
    <button onClick={onClick} disabled={disabled}>
      {children}
    </button>
  ),
}));

jest.mock('@/components/ui/input', () => ({
  Input: ({ value, onChange, required, type, min, step }: any) => (
    <input
      value={value}
      onChange={onChange}
      required={required}
      type={type}
      min={min}
      step={step}
      data-testid="input"
    />
  ),
}));

jest.mock('@/components/ui/textarea', () => ({
  Textarea: ({ value, onChange, required, rows }: any) => (
    <textarea
      value={value}
      onChange={onChange}
      required={required}
      rows={rows}
      data-testid="textarea"
    />
  ),
}));

jest.mock('@/components/ui/select', () => ({
  Select: ({ children, value, onValueChange }: any) => (
    <div data-testid="select" data-value={value}>
      {React.cloneElement(children, { onValueChange })}
    </div>
  ),
  SelectTrigger: ({ children }: any) => <div>{children}</div>,
  SelectValue: () => <span>Select Value</span>,
  SelectContent: ({ children }: any) => <div>{children}</div>,
  SelectItem: ({ children, value, onValueChange }: any) => (
    <div onClick={() => onValueChange(value)} data-value={value}>
      {children}
    </div>
  ),
}));

jest.mock('@/components/ui/label', () => ({
  Label: ({ children, htmlFor }: any) => <label htmlFor={htmlFor}>{children}</label>,
}));

expect.extend(toHaveNoViolations);

describe('MaterialRequestForm', () => {
  const mockOnSuccess = jest.fn();
  const mockTicket = {
    id: 'TICKET-001',
    title: 'Test Ticket',
    description: 'Test ticket description',
    status: 'open' as any,
    priority: 'medium' as any,
    category: 'maintenance',
    requesterId: 'user1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockedProcurementService.createMaterialRequest.mockResolvedValue({
      id: '1',
      ...mockTicket,
    });
  });

  it('renders form dialog trigger', () => {
    const { container } = render(<MaterialRequestForm ticket={mockTicket} onSuccess={mockOnSuccess} />);

    expect(screen.getByText('New Material Request')).toBeInTheDocument();

    // Check accessibility
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('opens dialog when trigger is clicked', () => {
    render(<MaterialRequestForm ticket={mockTicket} onSuccess={mockOnSuccess} />);

    // Dialog should be closed initially
    expect(screen.getByTestId('dialog')).toHaveStyle({ display: 'none' });

    // Click trigger to open dialog
    fireEvent.click(screen.getByText('New Material Request'));

    // Dialog should now be open
    expect(screen.getByTestId('dialog')).toHaveStyle({ display: 'block' });
  });

  it('submits form with valid data', async () => {
    render(<MaterialRequestForm ticket={mockTicket} onSuccess={mockOnSuccess} />);

    // Open dialog
    fireEvent.click(screen.getByText('New Material Request'));

    // Fill form fields
    fireEvent.change(screen.getAllByTestId('input')[0], {
      target: { value: 'Test Material' },
    });

    fireEvent.change(screen.getAllByTestId('input')[1], {
      target: { value: 'Test Supplier' },
    });

    fireEvent.change(screen.getAllByTestId('input')[2], {
      target: { value: '10' },
    });

    fireEvent.change(screen.getAllByTestId('input')[3], {
      target: { value: '5.99' },
    });

    fireEvent.change(screen.getByTestId('textarea'), {
      target: { value: 'Test description' },
    });

    // Submit form
    fireEvent.click(screen.getByText('Create Request'));

    await waitFor(() => {
      expect(mockedProcurementService.createMaterialRequest).toHaveBeenCalledWith({
        ticketId: mockTicket.id,
        materialName: 'Test Material',
        description: 'Test description',
        quantity: 10,
        unit: 'pcs',
        unitPrice: 5.99,
        supplier: 'Test Supplier',
        estimatedDeliveryDate: undefined,
        notes: '',
      });
    });
  });

  it('validates required fields', async () => {
    render(<MaterialRequestForm ticket={mockTicket} onSuccess={mockOnSuccess} />);

    // Open dialog
    fireEvent.click(screen.getByText('New Material Request'));

    // Try to submit without filling required fields
    fireEvent.click(screen.getByText('Create Request'));

    // Should not call service if validation fails
    expect(mockedProcurementService.createMaterialRequest).not.toHaveBeenCalled();
  });

  it('resets form after successful submission', async () => {
    render(<MaterialRequestForm ticket={mockTicket} onSuccess={mockOnSuccess} />);

    // Open dialog
    fireEvent.click(screen.getByText('New Material Request'));

    // Fill form
    fireEvent.change(screen.getAllByTestId('input')[0], {
      target: { value: 'Test Material' },
    });

    fireEvent.change(screen.getByTestId('textarea'), {
      target: { value: 'Test description' },
    });

    // Submit form
    fireEvent.click(screen.getByText('Create Request'));

    await waitFor(() => {
      expect(mockOnSuccess).toHaveBeenCalled();
    });

    // Dialog should be closed after successful submission
    expect(screen.getByTestId('dialog')).toHaveStyle({ display: 'none' });
  });

  it('handles API errors gracefully', async () => {
    mockedProcurementService.createMaterialRequest.mockRejectedValue(new Error('API Error'));

    render(<MaterialRequestForm ticket={mockTicket} onSuccess={mockOnSuccess} />);

    // Open dialog
    fireEvent.click(screen.getByText('New Material Request'));

    // Fill form
    fireEvent.change(screen.getAllByTestId('input')[0], {
      target: { value: 'Test Material' },
    });

    fireEvent.change(screen.getByTestId('textarea'), {
      target: { value: 'Test description' },
    });

    // Submit form
    fireEvent.click(screen.getByText('Create Request'));

    await waitFor(() => {
      expect(mockedProcurementService.createMaterialRequest).toHaveBeenCalled();
      expect(mockOnSuccess).not.toHaveBeenCalled();
    });
  });

  it('allows cancellation without submission', () => {
    render(<MaterialRequestForm ticket={mockTicket} onSuccess={mockOnSuccess} />);

    // Open dialog
    fireEvent.click(screen.getByText('New Material Request'));

    // Fill form
    fireEvent.change(screen.getAllByTestId('input')[0], {
      target: { value: 'Test Material' },
    });

    // Cancel
    fireEvent.click(screen.getByText('Cancel'));

    // Dialog should be closed
    expect(screen.getByTestId('dialog')).toHaveStyle({ display: 'none' });

    // Service should not be called
    expect(mockedProcurementService.createMaterialRequest).not.toHaveBeenCalled();
  });

  it('disables submit button during submission', async () => {
    // Mock a slow response
    mockedProcurementService.createMaterialRequest.mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 100))
    );

    render(<MaterialRequestForm ticket={mockTicket} onSuccess={mockOnSuccess} />);

    // Open dialog
    fireEvent.click(screen.getByText('New Material Request'));

    // Fill required fields
    fireEvent.change(screen.getAllByTestId('input')[0], {
      target: { value: 'Test Material' },
    });

    fireEvent.change(screen.getByTestId('textarea'), {
      target: { value: 'Test description' },
    });

    // Submit form
    fireEvent.click(screen.getByText('Create Request'));

    // Button should be disabled during submission
    expect(screen.getByText('Creating...')).toBeDisabled();
  });
});