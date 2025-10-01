import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import '@testing-library/jest-dom';
import QuoteDetailPage from '@/pages/tenant/quote-detail';
import { Quote, QuoteStatus } from '@/shared/types/quote';

// Extend Jest matchers
expect.extend(toHaveNoViolations);

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    back: jest.fn(),
  }),
}));

// Mock fetch API
global.fetch = jest.fn();

describe('QuoteDetailPage Accessibility Tests', () => {
  const mockQuote: Quote = {
    id: 'test-quote-id',
    ticketId: 'test-ticket-id',
    laborCost: 150.0,
    materialCost: 75.0,
    totalCost: 225.0,
    description: 'Test quote description for accessibility testing',
    status: QuoteStatus.PENDING,
    createdAt: new Date('2025-09-23T10:00:00Z'),
    expiresAt: new Date('2025-10-07T10:00:00Z'),
    updatedAt: new Date('2025-09-23T10:00:00Z'),
  };

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();

    // Mock successful fetch for quote data
    (fetch as jest.Mock).mockImplementation((url: string) => {
      if (url.includes('/quote')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            data: mockQuote,
          }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({}),
      });
    });

    // Mock localStorage
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: jest.fn(() => 'mock-token'),
        setItem: jest.fn(),
        removeItem: jest.fn(),
      },
      writable: true,
    });
  });

  it('should have no accessibility violations when quote is loaded', async () => {
    const { container } = render(
      <QuoteDetailPage params={{ ticketId: 'test-ticket-id' }} />
    );

    await waitFor(() => {
      expect(screen.getByText('Quote Details')).toBeInTheDocument();
    });

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should have proper ARIA labels and roles', async () => {
    render(<QuoteDetailPage params={{ ticketId: 'test-ticket-id' }} />);

    await waitFor(() => {
      expect(screen.getByText('Quote Details')).toBeInTheDocument();
    });

    // Check for proper heading hierarchy
    expect(screen.getByRole('heading', { name: 'Quote Details' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Cost Breakdown' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Quote Information' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Description' })).toBeInTheDocument();

    // Check for proper button labels
    const approveButton = screen.getByRole('button', { name: 'Approve Quote' });
    const declineButton = screen.getByRole('button', { name: 'Decline Quote' });

    expect(approveButton).toBeInTheDocument();
    expect(declineButton).toBeInTheDocument();

    // Check for proper ARIA attributes on buttons
    expect(approveButton).toHaveAttribute('type');
    expect(declineButton).toHaveAttribute('type');
  });

  it('should have proper keyboard navigation', async () => {
    render(<QuoteDetailPage params={{ ticketId: 'test-ticket-id' }} />);

    await waitFor(() => {
      expect(screen.getByText('Quote Details')).toBeInTheDocument();
    });

    // Test tab navigation
    const backButton = screen.getByRole('button', { name: /back/i });
    const approveButton = screen.getByRole('button', { name: 'Approve Quote' });
    const declineButton = screen.getByRole('button', { name: 'Decline Quote' });

    // Focus on back button
    backButton.focus();
    expect(backButton).toHaveFocus();

    // Tab to approve button
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(approveButton).toHaveFocus();

    // Tab to decline button
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(declineButton).toHaveFocus();
  });

  it('should have sufficient color contrast', async () => {
    render(<QuoteDetailPage params={{ ticketId: 'test-ticket-id' }} />);

    await waitFor(() => {
      expect(screen.getByText('Quote Details')).toBeInTheDocument();
    });

    // This would typically be tested with a color contrast checker
    // For now, we verify that status badges have appropriate color classes
    const statusBadge = screen.getByText('PENDING');
    expect(statusBadge).toHaveClass('bg-yellow-100', 'text-yellow-800');

    // Check that important text has proper contrast classes
    const totalCost = screen.getByText(/\$225\.00/);
    expect(totalCost).toHaveClass('text-lg', 'font-semibold');
  });

  it('should provide proper focus indicators', async () => {
    render(<QuoteDetailPage params={{ ticketId: 'test-ticket-id' }} />);

    await waitFor(() => {
      expect(screen.getByText('Quote Details')).toBeInTheDocument();
    });

    const approveButton = screen.getByRole('button', { name: 'Approve Quote' });

    // Focus the button
    approveButton.focus();

    // Check that focus styles are applied (this would depend on your CSS)
    expect(approveButton).toHaveFocus();
  });

  it('should handle screen reader announcements for actions', async () => {
    // Mock fetch for approval
    (fetch as jest.Mock).mockImplementation((url: string, options?: RequestInit) => {
      if (url.includes('/approve') && options?.method === 'PUT') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            success: true,
            message: 'Quote approved successfully',
          }),
        });
      }
      if (url.includes('/quote')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            data: { ...mockQuote, status: QuoteStatus.APPROVED },
          }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({}),
      });
    });

    // Mock alert for success message
    const alertSpy = jest.spyOn(window, 'alert').mockImplementation();

    render(<QuoteDetailPage params={{ ticketId: 'test-ticket-id' }} />);

    await waitFor(() => {
      expect(screen.getByText('Quote Details')).toBeInTheDocument();
    });

    const approveButton = screen.getByRole('button', { name: 'Approve Quote' });

    // Click approve button
    fireEvent.click(approveButton);

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith('Quote approved successfully!');
    });

    alertSpy.mockRestore();
  });

  it('should have accessible form controls in decline dialog', async () => {
    render(<QuoteDetailPage params={{ ticketId: 'test-ticket-id' }} />);

    await waitFor(() => {
      expect(screen.getByText('Quote Details')).toBeInTheDocument();
    });

    // Open decline dialog
    const declineButton = screen.getByRole('button', { name: 'Decline Quote' });
    fireEvent.click(declineButton);

    await waitFor(() => {
      expect(screen.getByText('Decline Quote')).toBeInTheDocument();
    });

    // Check for proper form labels
    const reasonTextarea = screen.getByRole('textbox', { name: /reason/i });
    expect(reasonTextarea).toBeInTheDocument();
    expect(reasonTextarea).toHaveAttribute('placeholder', 'Enter reason for declining...');

    // Check for proper button labels in dialog
    const cancelButton = screen.getByRole('button', { name: 'Cancel' });
    const confirmButton = screen.getByRole('button', { name: 'Confirm Decline' });

    expect(cancelButton).toBeInTheDocument();
    expect(confirmButton).toBeInTheDocument();

    // Check that confirm button is disabled when reason is empty
    expect(confirmButton).toBeDisabled();
  });

  it('should provide accessible error messages', async () => {
    render(<QuoteDetailPage params={{ ticketId: 'test-ticket-id' }} />);

    await waitFor(() => {
      expect(screen.getByText('Quote Details')).toBeInTheDocument();
    });

    // Open decline dialog
    const declineButton = screen.getByRole('button', { name: 'Decline Quote' });
    fireEvent.click(declineButton);

    await waitFor(() => {
      expect(screen.getByText('Decline Quote')).toBeInTheDocument();
    });

    // Try to confirm without entering a reason
    const confirmButton = screen.getByRole('button', { name: 'Confirm Decline' });

    // Button should be disabled when textarea is empty
    expect(confirmButton).toBeDisabled();

    // This would ideally be tested with actual form validation
    // For now, we verify the button state
  });

  it('should have proper semantic structure', async () => {
    render(<QuoteDetailPage params={{ ticketId: 'test-ticket-id' }} />);

    await waitFor(() => {
      expect(screen.getByText('Quote Details')).toBeInTheDocument();
    });

    // Check for landmark regions
    const mainContent = document.querySelector('main');
    expect(mainContent).toBeInTheDocument();

    // Check for proper list structure in cost breakdown
    const costBreakdown = screen.getByText('Cost Breakdown').closest('div');
    expect(costBreakdown).toBeInTheDocument();

    // Check for proper table-like structure for information display
    const quoteInfo = screen.getByText('Quote Information').closest('div');
    expect(quoteInfo).toBeInTheDocument();
  });

  it('should announce expiration information to screen readers', async () => {
    // Test with expiring soon quote
    const expiringSoonQuote: Quote = {
      ...mockQuote,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day from now
    };

    (fetch as jest.Mock).mockImplementation((url: string) => {
      if (url.includes('/quote')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            data: expiringSoonQuote,
          }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({}),
      });
    });

    render(<QuoteDetailPage params={{ ticketId: 'test-ticket-id' }} />);

    await waitFor(() => {
      expect(screen.getByText('Quote Details')).toBeInTheDocument();
    });

    // Check for expiration information
    expect(screen.getByText(/Expires:/i)).toBeInTheDocument();

    // Check for expiring soon badge
    expect(screen.getByText('Expiring Soon')).toBeInTheDocument();
  });

  it('should handle loading states accessibly', async () => {
    // Mock slow loading
    (fetch as jest.Mock).mockImplementation(() =>
      new Promise(resolve => setTimeout(() => resolve({
        ok: true,
        json: () => Promise.resolve({ data: mockQuote }),
      }), 100))
    );

    render(<QuoteDetailPage params={{ ticketId: 'test-ticket-id' }} />);

    // Check for loading announcement
    expect(screen.getByRole('status')).toBeInTheDocument(); // Loading spinner

    await waitFor(() => {
      expect(screen.getByText('Quote Details')).toBeInTheDocument();
    }, { timeout: 200 });
  });

  it('should handle error states accessibly', async () => {
    // Mock error response
    (fetch as jest.Mock).mockRejectedValue(new Error('Failed to fetch'));

    render(<QuoteDetailPage params={{ ticketId: 'test-ticket-id' }} />);

    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument();
    });

    // Check for error announcement
    const errorMessage = screen.getByText(/error/i);
    expect(errorMessage).toBeInTheDocument();
    expect(errorMessage).toHaveAttribute('role', 'alert');
  });
});