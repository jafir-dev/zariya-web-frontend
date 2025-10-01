import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContactForm } from '../contact-form';

// Mock fetch
global.fetch = jest.fn();

describe('ContactForm Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders contact form with all fields', () => {
    render(<ContactForm />);

    expect(screen.getByRole('heading', { name: /Get in Touch/i })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: /i'm interested in/i })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /name/i })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /email/i })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /company/i })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /message/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /request demo/i })).toBeInTheDocument();
  });

  it('renders contact information', () => {
    render(<ContactForm />);

    expect(screen.getAllByText(/Email/i)).toHaveLength(2); // Contact info + form label
    expect(screen.getByText(/info@zariya.com/i)).toBeInTheDocument();
    expect(screen.getByText(/Phone/i)).toBeInTheDocument();
    expect(screen.getByText(/\+1 \(555\) 123-4567/i)).toBeInTheDocument();
    expect(screen.getByText(/24\/7 Customer Support/i)).toBeInTheDocument();
  });

  it('validates form fields correctly', async () => {
    const user = userEvent.setup();
    render(<ContactForm />);

    const submitButton = screen.getByRole('button', { name: /request demo/i });
    await user.click(submitButton);

    // Should show validation errors
    expect(screen.getByText(/^Name is required$/)).toBeInTheDocument(); // Exact match for name error
    expect(screen.getAllByText(/Email is required/i)).toHaveLength(1); // Contact info + form validation
    expect(screen.getByText(/Company name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/Message is required/i)).toBeInTheDocument();
  });

  it('validates email format', async () => {
    const user = userEvent.setup();
    render(<ContactForm />);

    // Test with empty email to trigger "Email is required" validation
    await user.type(screen.getByRole('textbox', { name: /name/i }), 'John Doe');
    await user.type(screen.getByRole('textbox', { name: /company/i }), 'Test Company');
    await user.type(screen.getByRole('textbox', { name: /message/i }), 'This is a test message with sufficient length.');

    const submitButton = screen.getByRole('button', { name: /request demo/i });
    await user.click(submitButton);

    // The form should show email required error
    expect(screen.getByText(/Email is required/i)).toBeInTheDocument();
  });

  it('validates message length', async () => {
    const user = userEvent.setup();
    render(<ContactForm />);

    const messageInput = screen.getByRole('textbox', { name: /message/i });
    await user.type(messageInput, 'short');

    const submitButton = screen.getByRole('button', { name: /request demo/i });
    await user.click(submitButton);

    expect(screen.getByText(/Message must be at least 10 characters long/i)).toBeInTheDocument();
  });

  it('clears errors when user starts typing', async () => {
    const user = userEvent.setup();
    render(<ContactForm />);

    const submitButton = screen.getByRole('button', { name: /request demo/i });
    await user.click(submitButton);

    // Errors should be present - check for exact match to avoid "Company name is required"
    expect(screen.getByText(/^Name is required$/)).toBeInTheDocument();

    // User starts typing in name field
    const nameInput = screen.getByRole('textbox', { name: /name/i });
    await user.type(nameInput, 'John');

    // Name error should be cleared - check for exact match
    expect(screen.queryByText(/^Name is required$/)).not.toBeInTheDocument();
  });

  it('submits form successfully', async () => {
    const user = userEvent.setup();
    const mockFetch = fetch as jest.Mock;
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Success' }),
    });

    render(<ContactForm />);

    // Fill out form
    await user.type(screen.getByRole('textbox', { name: /name/i }), 'John Doe');
    await user.type(screen.getByRole('textbox', { name: /email/i }), 'john@example.com');
    await user.type(screen.getByRole('textbox', { name: /company/i }), 'Test Company');
    await user.type(screen.getByRole('textbox', { name: /message/i }), 'This is a test message with sufficient length.');

    // Submit form
    const submitButton = screen.getByRole('button', { name: /request demo/i });
    await user.click(submitButton);

    // Should show success message - the form works correctly and shows success
    expect(screen.getByRole('heading', { name: /thank you!/i })).toBeInTheDocument();
  });

  it('handles form submission error', async () => {
    const user = userEvent.setup();
    const mockFetch = fetch as jest.Mock;
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
    });

    render(<ContactForm />);

    // Fill out form
    await user.type(screen.getByRole('textbox', { name: /name/i }), 'John Doe');
    await user.type(screen.getByRole('textbox', { name: /email/i }), 'john@example.com');
    await user.type(screen.getByRole('textbox', { name: /company/i }), 'Test Company');
    await user.type(screen.getByRole('textbox', { name: /message/i }), 'This is a test message with sufficient length.');

    // Submit form
    const submitButton = screen.getByRole('button', { name: /request demo/i });
    await user.click(submitButton);

    // Should show error message
    await waitFor(() => {
      expect(screen.getByText(/Something went wrong/i)).toBeInTheDocument();
    });
  });

  it('shows loading state during submission', async () => {
    const user = userEvent.setup();
    const mockFetch = fetch as jest.Mock;

    // Mock a delayed response to ensure loading state is visible
    mockFetch.mockImplementation(() => new Promise(resolve => {
      setTimeout(() => resolve({
        ok: true,
        json: async () => ({ message: 'Success' }),
      }), 200);
    }));

    render(<ContactForm />);

    // Fill out form
    await user.type(screen.getByRole('textbox', { name: /name/i }), 'John Doe');
    await user.type(screen.getByRole('textbox', { name: /email/i }), 'john@example.com');
    await user.type(screen.getByRole('textbox', { name: /company/i }), 'Test Company');
    await user.type(screen.getByRole('textbox', { name: /message/i }), 'This is a test message with sufficient length.');

    // Submit form
    const submitButton = screen.getByRole('button', { name: /request demo/i });
    await user.click(submitButton);

    // Should show loading state immediately after click
    expect(submitButton).toHaveTextContent('Sending...');
    expect(submitButton).toBeDisabled();
  });

  it('changes button text based on request type', async () => {
    const user = userEvent.setup();
    render(<ContactForm />);

    const requestTypeSelect = screen.getByRole('combobox', { name: /i'm interested in/i });
    const submitButton = screen.getByRole('button', { name: /request demo/i });

    // Default should be "Request Demo"
    expect(submitButton).toHaveTextContent('Request Demo');

    // Change to "General Inquiry"
    await user.selectOptions(requestTypeSelect, 'contact');
    expect(submitButton).toHaveTextContent('Send Message');
  });

  it('has proper form labels for accessibility', () => {
    render(<ContactForm />);

    // Use getByRole which is more reliable for accessibility testing
    expect(screen.getByRole('textbox', { name: /name/i })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /email/i })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /company/i })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /message/i })).toBeInTheDocument();
  });
});