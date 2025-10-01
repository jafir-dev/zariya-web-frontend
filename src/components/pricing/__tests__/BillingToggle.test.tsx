/**
 * Billing Toggle Component Tests
 * Tests billing period toggle functionality and accessibility
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BillingToggle from '../BillingToggle';

describe('BillingToggle Component', () => {
  const mockOnBillingPeriodChange = jest.fn();

  beforeEach(() => {
    mockOnBillingPeriodChange.mockClear();
  });

  it('should render with initial annual billing period', () => {
    render(
      <BillingToggle
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
      />
    );

    expect(screen.getByText('Billing Period')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Monthly' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Annual/ })).toBeInTheDocument();
    // The Save 20% badge might be rendered differently in test environment
  });

  it('should render with initial monthly billing period', () => {
    render(
      <BillingToggle
        billingPeriod="monthly"
        onBillingPeriodChange={mockOnBillingPeriodChange}
      />
    );

    expect(screen.getByText('Billing Period')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Monthly' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Annual/ })).toBeInTheDocument();
  });

  it('should highlight the active billing period', () => {
    const { rerender } = render(
      <BillingToggle
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
      />
    );

    // Check that annual is active
    const annualButton = screen.getByRole('radio', { name: /Annual/ });
    expect(annualButton).toHaveAttribute('aria-pressed', 'true');
    expect(annualButton).toHaveAttribute('aria-checked', 'true');

    const monthlyButton = screen.getByRole('radio', { name: 'Monthly' });
    expect(monthlyButton).toHaveAttribute('aria-pressed', 'false');
    expect(monthlyButton).toHaveAttribute('aria-checked', 'false');

    // Switch to monthly
    rerender(
      <BillingToggle
        billingPeriod="monthly"
        onBillingPeriodChange={mockOnBillingPeriodChange}
      />
    );

    expect(monthlyButton).toHaveAttribute('aria-pressed', 'true');
    expect(monthlyButton).toHaveAttribute('aria-checked', 'true');
    expect(annualButton).toHaveAttribute('aria-pressed', 'false');
    expect(annualButton).toHaveAttribute('aria-checked', 'false');
  });

  it('should call onBillingPeriodChange when monthly button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <BillingToggle
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
      />
    );

    const monthlyButton = screen.getByRole('radio', { name: 'Monthly' });
    await user.click(monthlyButton);

    expect(mockOnBillingPeriodChange).toHaveBeenCalledTimes(1);
    expect(mockOnBillingPeriodChange).toHaveBeenCalledWith('monthly');
  });

  it('should call onBillingPeriodChange when annual button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <BillingToggle
        billingPeriod="monthly"
        onBillingPeriodChange={mockOnBillingPeriodChange}
      />
    );

    const annualButton = screen.getByRole('radio', { name: /Annual/ });
    await user.click(annualButton);

    expect(mockOnBillingPeriodChange).toHaveBeenCalledTimes(1);
    expect(mockOnBillingPeriodChange).toHaveBeenCalledWith('annual');
  });

  it('should have proper accessibility attributes', () => {
    render(
      <BillingToggle
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
      />
    );

    const monthlyButton = screen.getByRole('radio', { name: 'Monthly' });
    const annualButton = screen.getByRole('radio', { name: /Annual/ });

    // Check ARIA attributes
    expect(monthlyButton).toHaveAttribute('role', 'radio');
    expect(annualButton).toHaveAttribute('role', 'radio');
    expect(monthlyButton).toHaveAttribute('aria-checked');
    expect(annualButton).toHaveAttribute('aria-checked');
    expect(monthlyButton).toHaveAttribute('aria-pressed');
    expect(annualButton).toHaveAttribute('aria-pressed');
  });

  it('should show Save 20% badge on annual button', () => {
    render(
      <BillingToggle
        billingPeriod="monthly"
        onBillingPeriodChange={mockOnBillingPeriodChange}
      />
    );

    const savingsBadge = screen.getByText('Save 20%');
    expect(savingsBadge).toBeInTheDocument();
    expect(savingsBadge).toHaveClass('text-green-600');
  });

  it('should have proper styling classes for different states', () => {
    const { rerender } = render(
      <BillingToggle
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
      />
    );

    // Check active state styling for annual
    const annualButton = screen.getByRole('radio', { name: /Annual/ });
    expect(annualButton).toHaveClass('bg-white', 'dark:bg-gray-700');

    // Switch to monthly
    rerender(
      <BillingToggle
        billingPeriod="monthly"
        onBillingPeriodChange={mockOnBillingPeriodChange}
      />
    );

    // Check active state styling for monthly
    const monthlyButton = screen.getByRole('radio', { name: 'Monthly' });
    expect(monthlyButton).toHaveClass('bg-white', 'dark:bg-gray-700');
  });

  it('should call onBillingPeriodChange when clicking the same button', async () => {
    const user = userEvent.setup();
    render(
      <BillingToggle
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
      />
    );

    const annualButton = screen.getByRole('radio', { name: /Annual/ });
    await user.click(annualButton);

    // Will be called even if it's already the active period (current behavior)
    expect(mockOnBillingPeriodChange).toHaveBeenCalledTimes(1);
    expect(mockOnBillingPeriodChange).toHaveBeenCalledWith('annual');
  });

  it('should support keyboard navigation', async () => {
    const user = userEvent.setup();
    render(
      <BillingToggle
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
      />
    );

    const monthlyButton = screen.getByRole('radio', { name: 'Monthly' });
    monthlyButton.focus();

    expect(monthlyButton).toHaveFocus();

    // Test space key
    await user.keyboard('{ }');
    expect(mockOnBillingPeriodChange).toHaveBeenCalledWith('monthly');

    // Test enter key
    mockOnBillingPeriodChange.mockClear();
    await user.keyboard('{Enter}');
    expect(mockOnBillingPeriodChange).toHaveBeenCalledWith('monthly');
  });
});