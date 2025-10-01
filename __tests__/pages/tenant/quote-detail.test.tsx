import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import QuoteDetailPage from '@/pages/tenant/quote-detail';
import { QuoteStatus } from '@/shared/types/quote';

// Mock the dependencies
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

jest.mock('@/components/ui/Card', () => ({
  Card: ({ children }: { children: React.ReactNode }) => <div data-testid="card">{children}</div>,
  CardContent: ({ children }: { children: React.ReactNode }) => <div data-testid="card-content">{children}</div>,
  CardHeader: ({ children }: { children: React.ReactNode }) => <div data-testid="card-header">{children}</div>,
  CardTitle: ({ children }: { children: React.ReactNode }) => <h2 data-testid="card-title">{children}</h2>,
}));

jest.mock('@/components/ui/Button', () => ({
  Button: ({ children, onClick, disabled, ...props }: any) => (
    <button onClick={onClick} disabled={disabled} {...props}>
      {children}
    </button>
  ),
}));

jest.mock('@/components/ui/Badge', () => ({
  Badge: ({ children }: { children: React.ReactNode }) => (
    <span data-testid="badge">{children}</span>
  ),
}));

jest.mock('@/components/ui/Alert', () => ({
  Alert: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="alert">{children}</div>
  ),
  AlertDescription: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="alert-description">{children}</div>
  ),
}));

jest.mock('@/components/ui/Dialog', () => ({
  Dialog: ({ children, open, onOpenChange }: any) => (
    <div data-testid="dialog" data-open={open}>
      {children}
    </div>
  ),
  DialogContent: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dialog-content">{children}</div>,
  ),
  DialogHeader: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dialog-header">{children}</div>,
  ),
  DialogTitle: ({ children }: { children: React.ReactNode }) => (
    <h3 data-testid="dialog-title">{children}</h3>,
  ),
  DialogTrigger: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dialog-trigger">{children}</div>,
  ),
}));

jest.mock('@/components/ui/LoadingSpinner', () => ({
  LoadingSpinner: ({ size }: { size?: string }) => (
    <div data-testid="loading-spinner" data-size={size}>
      Loading...
    </div>
  ),
}));

jest.mock('@/components/ui/Layout', () => ({
  Layout: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="layout">{children}</div>
  ),
}));

// Mock fetch API
global.fetch = jest.fn();

describe('QuoteDetailPage', () => {
  const mockPush = jest.fn();
  const mockBack = jest.fn();

  beforeEach(() => {
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
      back: mockBack,
    });

    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  const mockQuote = {
    id: 'quote-123',
    ticketId: 'ticket-123',
    laborCost: 100,
    materialCost: 50,
    totalCost: 150,
    description: 'Test quote description',
    status: QuoteStatus.PENDING,
    createdAt: new Date('2023-01-01'),
    updatedAt: new Date('2023-01-01'),
  };

  const mockProps = {
    params: {
      ticketId: 'ticket-123',
    },
  };

  describe('Initial Loading State', () => {
    it('should show loading spinner initially', () => {
      render(<QuoteDetailPage {...mockProps} />);

      expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
      expect(screen.getByTestId('layout')).toBeInTheDocument();
    });
  });

  describe('Successful Quote Loading', () => {
    beforeEach(() => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          message: 'Quote retrieved successfully',
          data: mockQuote,
        }),
      });
    });

    it('should display quote details after loading', async () => {
      render(<QuoteDetailPage {...mockProps} />);

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
      });

      // Check for quote details
      expect(screen.getByText('Quote Details')).toBeInTheDocument();
      expect(screen.getByText('Cost Breakdown')).toBeInTheDocument();
      expect(screen.getByText('Quote Information')).toBeInTheDocument();
      expect(screen.getByText('Description')).toBeInTheDocument();
    });

    it('should display correct cost breakdown', async () => {
      render(<QuoteDetailPage {...mockProps} />);

      await waitFor(() => {
        expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
      });

      expect(screen.getByText('$100.00')).toBeInTheDocument(); // Labor cost
      expect(screen.getByText('$50.00')).toBeInTheDocument(); // Material cost
      expect(screen.getByText('$150.00')).toBeInTheDocument(); // Total cost
    });

    it('should display quote information correctly', async () => {
      render(<QuoteDetailPage {...mockProps} />);

      await waitFor(() => {
        expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
      });

      expect(screen.getByText('quote-123')).toBeInTheDocument(); // Quote ID
      expect(screen.getByText('ticket-123')).toBeInTheDocument(); // Ticket ID
      expect(screen.getByText('1/1/2023')).toBeInTheDocument(); // Created date
    });

    it('should display quote description', async () => {
      render(<QuoteDetailPage {...mockProps} />);

      await waitFor(() => {
        expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
      });

      expect(screen.getByText('Test quote description')).toBeInTheDocument();
    });
  });

  describe('Quote Status Display', () => {
    it('should show PENDING status with correct styling', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          message: 'Quote retrieved successfully',
          data: { ...mockQuote, status: QuoteStatus.PENDING },
        }),
      });

      render(<QuoteDetailPage {...mockProps} />);

      await waitFor(() => {
        expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
      });

      const badge = screen.getByTestId('badge');
      expect(badge).toHaveTextContent('PENDING');
    });

    it('should show APPROVED status with correct styling', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          message: 'Quote retrieved successfully',
          data: { ...mockQuote, status: QuoteStatus.APPROVED },
        }),
      });

      render(<QuoteDetailPage {...mockProps} />);

      await waitFor(() => {
        expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
      });

      const badge = screen.getByTestId('badge');
      expect(badge).toHaveTextContent('APPROVED');
    });

    it('should show DECLINED status with correct styling', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          message: 'Quote retrieved successfully',
          data: { ...mockQuote, status: QuoteStatus.DECLINED },
        }),
      });

      render(<QuoteDetailPage {...mockProps} />);

      await waitFor(() => {
        expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
      });

      const badge = screen.getByTestId('badge');
      expect(badge).toHaveTextContent('DECLINED');
    });
  });

  describe('Quote Decision Actions', () => {
    beforeEach(() => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          message: 'Quote retrieved successfully',
          data: { ...mockQuote, status: QuoteStatus.PENDING },
        }),
      });
    });

    it('should show approve and decline buttons for PENDING quotes', async () => {
      render(<QuoteDetailPage {...mockProps} />);

      await waitFor(() => {
        expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
      });

      expect(screen.getByText('Approve Quote')).toBeInTheDocument();
      expect(screen.getByText('Decline Quote')).toBeInTheDocument();
    });

    it('should not show decision buttons for non-PENDING quotes', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          message: 'Quote retrieved successfully',
          data: { ...mockQuote, status: QuoteStatus.APPROVED },
        }),
      });

      render(<QuoteDetailPage {...mockProps} />);

      await waitFor(() => {
        expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
      });

      expect(screen.queryByText('Approve Quote')).not.toBeInTheDocument();
      expect(screen.queryByText('Decline Quote')).not.toBeInTheDocument();
    });

    it('should handle approve quote action', async () => {
      (fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({
            success: true,
            message: 'Quote retrieved successfully',
            data: { ...mockQuote, status: QuoteStatus.PENDING },
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({
            success: true,
            message: 'Quote approved successfully',
            data: {
              success: true,
              ticketId: 'ticket-123',
              newStatus: 'QUOTE_APPROVED',
              quoteStatus: QuoteStatus.APPROVED,
              updatedAt: new Date(),
              notificationsSent: ['email', 'push_notification'],
            },
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({
            success: true,
            message: 'Quote retrieved successfully',
            data: { ...mockQuote, status: QuoteStatus.APPROVED },
          }),
        });

      // Mock window.alert
      window.alert = jest.fn();

      render(<QuoteDetailPage {...mockProps} />);

      await waitFor(() => {
        expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
      });

      const approveButton = screen.getByText('Approve Quote');
      fireEvent.click(approveButton);

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledWith(
          '/api/tickets/ticket-123/quote/approve',
          expect.objectContaining({
            method: 'PUT',
            headers: expect.objectContaining({
              'Content-Type': 'application/json',
              'Authorization': 'Bearer null',
            }),
            body: JSON.stringify({ quoteId: 'quote-123' }),
          })
        );
      });

      expect(window.alert).toHaveBeenCalledWith('Quote approved successfully!');
    });

    it('should handle decline quote action', async () => {
      (fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({
            success: true,
            message: 'Quote retrieved successfully',
            data: { ...mockQuote, status: QuoteStatus.PENDING },
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({
            success: true,
            message: 'Quote declined successfully',
            data: {
              success: true,
              ticketId: 'ticket-123',
              newStatus: 'QUOTE_DECLINED',
              quoteStatus: QuoteStatus.DECLINED,
              updatedAt: new Date(),
              notificationsSent: ['email', 'push_notification'],
            },
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({
            success: true,
            message: 'Quote retrieved successfully',
            data: { ...mockQuote, status: QuoteStatus.DECLINED },
          }),
        });

      // Mock window.alert
      window.alert = jest.fn();

      render(<QuoteDetailPage {...mockProps} />);

      await waitFor(() => {
        expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
      });

      const declineButton = screen.getByText('Decline Quote');
      fireEvent.click(declineButton);

      // Dialog should open
      await waitFor(() => {
        expect(screen.getByTestId('dialog')).toHaveAttribute('data-open', 'true');
      });

      // Fill in decline reason
      const textarea = screen.getByPlaceholderText('Enter reason for declining...');
      fireEvent.change(textarea, { target: { value: 'Too expensive' } });

      // Click confirm decline button
      const confirmButton = screen.getByText('Confirm Decline');
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledWith(
          '/api/tickets/ticket-123/quote/decline',
          expect.objectContaining({
            method: 'PUT',
            headers: expect.objectContaining({
              'Content-Type': 'application/json',
              'Authorization': 'Bearer null',
            }),
            body: JSON.stringify({
              quoteId: 'quote-123',
              reason: 'Too expensive'
            }),
          })
        );
      });

      expect(window.alert).toHaveBeenCalledWith('Quote declined successfully!');
    });
  });

  describe('Error Handling', () => {
    it('should display error message when quote fetch fails', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve({
          message: 'Failed to fetch quote',
        }),
      });

      render(<QuoteDetailPage {...mockProps} />);

      await waitFor(() => {
        expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
      });

      expect(screen.getByTestId('alert')).toBeInTheDocument();
      expect(screen.getByTestId('alert-description')).toHaveTextContent('Failed to fetch quote');
    });

    it('should display error message when quote not found', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          message: 'Quote retrieved successfully',
          data: null,
        }),
      });

      render(<QuoteDetailPage {...mockProps} />);

      await waitFor(() => {
        expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
      });

      expect(screen.getByText('Quote Not Found')).toBeInTheDocument();
    });
  });

  describe('Navigation', () => {
    beforeEach(() => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          message: 'Quote retrieved successfully',
          data: mockQuote,
        }),
      });
    });

    it('should navigate back when back button is clicked', async () => {
      render(<QuoteDetailPage {...mockProps} />);

      await waitFor(() => {
        expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
      });

      const backButton = screen.getByText('← Back to Tickets');
      fireEvent.click(backButton);

      expect(mockBack).toHaveBeenCalled();
    });
  });
});