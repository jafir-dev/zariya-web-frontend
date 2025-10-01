/**
 * Pricing Section Component Tests
 * Tests pricing section rendering, interactions, and integration
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PricingSection from '../PricingSection';
import { PRICING_PLANS } from '../pricing.config';

// Mock window.location.href for testing
const mockLocation = {
  href: '',
  assign: jest.fn(),
  replace: jest.fn(),
};

Object.defineProperty(window, 'location', {
  value: mockLocation,
  writable: true,
});

describe('PricingSection Component', () => {
  const mockOnBillingPeriodChange = jest.fn();
  const mockOnPlanSelect = jest.fn();

  beforeEach(() => {
    mockOnBillingPeriodChange.mockClear();
    mockOnPlanSelect.mockClear();
    // Reset mock location
    mockLocation.href = '';
    mockLocation.assign.mockClear();
    mockLocation.replace.mockClear();
  });

  it('should render section header correctly', () => {
    render(
      <PricingSection
        plans={PRICING_PLANS}
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
        onPlanSelect={mockOnPlanSelect}
      />
    );

    expect(
      screen.getByRole('heading', { name: 'Simple, Transparent Pricing' })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Choose the perfect plan for your property/)
    ).toBeInTheDocument();
  });

  it('should render all pricing plans', () => {
    render(
      <PricingSection
        plans={PRICING_PLANS}
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
        onPlanSelect={mockOnPlanSelect}
      />
    );

    expect(screen.getByRole('heading', { name: 'Starter' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Pro' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Enterprise' })).toBeInTheDocument();
  });

  it('should render billing toggle', () => {
    render(
      <PricingSection
        plans={PRICING_PLANS}
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
        onPlanSelect={mockOnPlanSelect}
      />
    );

    expect(screen.getByText('Billing Period')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Monthly' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Annual/ })).toBeInTheDocument();
  });

  it('should call onBillingPeriodChange when billing period is changed', async () => {
    const user = userEvent.setup();
    render(
      <PricingSection
        plans={PRICING_PLANS}
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
        onPlanSelect={mockOnPlanSelect}
      />
    );

    const monthlyButton = screen.getByRole('radio', { name: 'Monthly' });
    await user.click(monthlyButton);

    expect(mockOnBillingPeriodChange).toHaveBeenCalledWith('monthly');
  });

  it('should call onPlanSelect when a plan CTA is clicked', async () => {
    const user = userEvent.setup();
    render(
      <PricingSection
        plans={PRICING_PLANS}
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
        onPlanSelect={mockOnPlanSelect}
      />
    );

    // Find and click the "Get Started" button for Pro plan (second plan)
    const ctaButtons = screen.getAllByRole('button', { name: 'Get Started' });
    expect(ctaButtons).toHaveLength(2);
    await user.click(ctaButtons[1]); // Pro plan is the second one

    expect(mockOnPlanSelect).toHaveBeenCalledWith('pro');
  });

  it('should render FAQ section', () => {
    render(
      <PricingSection
        plans={PRICING_PLANS}
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
        onPlanSelect={mockOnPlanSelect}
      />
    );

    expect(screen.getByText('Frequently Asked Questions')).toBeInTheDocument();
    expect(screen.getByText('Can I change plans later?')).toBeInTheDocument();
    expect(screen.getByText('Is there a free trial?')).toBeInTheDocument();
    expect(screen.getByText('What payment methods do you accept?')).toBeInTheDocument();
    expect(screen.getByText('Do you offer custom solutions?')).toBeInTheDocument();
  });

  it('should render trust signals section', () => {
    render(
      <PricingSection
        plans={PRICING_PLANS}
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
        onPlanSelect={mockOnPlanSelect}
      />
    );

    expect(screen.getByText('Trusted by property managers worldwide')).toBeInTheDocument();
    expect(screen.getByText('500+ Properties')).toBeInTheDocument();
    expect(screen.getByText('50,000+ Tickets Managed')).toBeInTheDocument();
    expect(screen.getByText('99.9% Uptime')).toBeInTheDocument();
    expect(screen.getByText('24/7 Support')).toBeInTheDocument();
  });

  it('should have proper accessibility structure', () => {
    render(
      <PricingSection
        plans={PRICING_PLANS}
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
        onPlanSelect={mockOnPlanSelect}
      />
    );

    const mainHeading = screen.getByRole('heading', { name: 'Simple, Transparent Pricing' });
    expect(mainHeading).toHaveAttribute('id', 'pricing-heading');

    const section = screen.getByRole('region');
    expect(section).toHaveAttribute('aria-labelledby', 'pricing-heading');
  });

  it('should handle empty plans array gracefully', () => {
    render(
      <PricingSection
        plans={[]}
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
        onPlanSelect={mockOnPlanSelect}
      />
    );

    expect(screen.getByRole('heading', { name: 'Simple, Transparent Pricing' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Starter' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Pro' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Enterprise' })).not.toBeInTheDocument();
  });

  it('should handle different initial billing periods', () => {
    render(
      <PricingSection
        plans={PRICING_PLANS}
        billingPeriod="monthly"
        onBillingPeriodChange={mockOnBillingPeriodChange}
        onPlanSelect={mockOnPlanSelect}
      />
    );

    // Should show monthly pricing by default
    expect(screen.getByText('$59')).toBeInTheDocument(); // Starter monthly
    expect(screen.getByText('$179')).toBeInTheDocument(); // Pro monthly
  });

  it('should display correct pricing based on billing period', async () => {
    const user = userEvent.setup();
    render(
      <PricingSection
        plans={PRICING_PLANS}
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
        onPlanSelect={mockOnPlanSelect}
      />
    );

    // Annual pricing
    expect(screen.getByText('$49')).toBeInTheDocument(); // Starter annual
    expect(screen.getByText('$149')).toBeInTheDocument(); // Pro annual

    // Switch to monthly by clicking the monthly button
    const monthlyButton = screen.getByRole('radio', { name: 'Monthly' });
    await user.click(monthlyButton);

    // Monthly pricing should now be displayed
    expect(screen.getByText('$59')).toBeInTheDocument(); // Starter monthly
    expect(screen.getByText('$179')).toBeInTheDocument(); // Pro monthly
  });

  it('should render custom pricing for enterprise plan', () => {
    render(
      <PricingSection
        plans={PRICING_PLANS}
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
        onPlanSelect={mockOnPlanSelect}
      />
    );

    expect(screen.getByText('Custom')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Contact Sales' })).toBeInTheDocument();
  });

  it('should support keyboard navigation', async () => {
    const user = userEvent.setup();
    render(
      <PricingSection
        plans={PRICING_PLANS}
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
        onPlanSelect={mockOnPlanSelect}
      />
    );

    // Tab through billing toggle
    await user.tab();
    expect(screen.getByRole('radio', { name: 'Monthly' })).toHaveFocus();

    await user.tab();
    expect(screen.getByRole('radio', { name: /Annual/ })).toHaveFocus();

    // Continue tabbing to CTA buttons
    await user.tab();
    // Should focus on first CTA button
    const firstCTA = screen.getAllByRole('button', { name: 'Get Started' })[0];
    expect(firstCTA).toHaveFocus();
  });

  it('should have responsive grid layout', () => {
    render(
      <PricingSection
        plans={PRICING_PLANS}
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
        onPlanSelect={mockOnPlanSelect}
      />
    );

    const gridContainer = screen.getByTestId('pricing-grid') ||
      document.querySelector('.grid.gap-8.lg\\:grid-cols-3');

    expect(gridContainer).toBeInTheDocument();
    expect(gridContainer).toHaveClass('lg:grid-cols-3');
  });

  it('should display FAQ answers correctly', () => {
    render(
      <PricingSection
        plans={PRICING_PLANS}
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
        onPlanSelect={mockOnPlanSelect}
      />
    );

    expect(
      screen.getByText(/Yes, you can upgrade or downgrade your plan at any time/)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/We offer a 14-day free trial for all paid plans/)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/We accept all major credit cards, PayPal/)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Yes! Our Enterprise plan can be customized/)
    ).toBeInTheDocument();
  });

  it('should handle Enterprise plan contact correctly', async () => {
    const user = userEvent.setup();
    render(
      <PricingSection
        plans={PRICING_PLANS}
        billingPeriod="annual"
        onBillingPeriodChange={mockOnBillingPeriodChange}
        onPlanSelect={mockOnPlanSelect}
      />
    );

    const contactButton = screen.getByRole('button', { name: 'Contact Sales' });
    await user.click(contactButton);

    expect(mockOnPlanSelect).toHaveBeenCalledWith('enterprise');
  });
});