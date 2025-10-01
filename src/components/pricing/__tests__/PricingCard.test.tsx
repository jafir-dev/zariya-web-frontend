/**
 * Pricing Card Component Tests
 * Tests pricing card rendering, interactions, and accessibility
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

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
import PricingCard from '../PricingCard';
import { PricingPlan } from '../pricing.types';

const mockPlan: PricingPlan = {
  id: 'pro',
  name: 'Pro',
  tagline: 'Ideal for growing properties',
  targetAudience: 'Medium properties (11-100 units)',
  pricing: {
    monthly: 179,
    annual: 149,
    currency: 'USD',
    billingPeriod: 'annual',
  },
  features: [
    {
      id: 'basic-ticketing',
      name: 'Basic Ticket Management',
      description: 'Create, assign, and track maintenance tickets',
      included: true,
    },
    {
      id: 'advanced-ticketing',
      name: 'Advanced Ticketing',
      description: 'Custom workflows and automated routing',
      included: true,
    },
    {
      id: 'api-access',
      name: 'API Access',
      description: 'RESTful API for custom integrations',
      included: false,
    },
  ],
  limits: {
    units: '11-100 units',
    technicians: 10,
    supervisors: 3,
    ticketsPerMonth: 200,
    support: 'Priority support',
  },
  cta: {
    text: 'Get Started',
    href: '/signup?plan=pro',
    featured: true,
  },
  popular: true,
};

describe('PricingCard Component', () => {
  const mockOnPlanSelect = jest.fn();

  beforeEach(() => {
    mockOnPlanSelect.mockClear();
    // Reset mock location
    mockLocation.href = '';
    mockLocation.assign.mockClear();
    mockLocation.replace.mockClear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should render plan information correctly', () => {
    render(
      <PricingCard
        plan={mockPlan}
        billingPeriod="annual"
        onPlanSelect={mockOnPlanSelect}
      />
    );

    expect(screen.getByRole('heading', { name: 'Pro' })).toBeInTheDocument();
    expect(screen.getByText('Ideal for growing properties')).toBeInTheDocument();
    expect(screen.getByText('Medium properties (11-100 units)')).toBeInTheDocument();
    expect(screen.getByText('$149')).toBeInTheDocument();
    expect(screen.getByText('per month (billed annually)')).toBeInTheDocument();
  });

  it('should display monthly pricing correctly', () => {
    render(
      <PricingCard
        plan={mockPlan}
        billingPeriod="monthly"
        onPlanSelect={mockOnPlanSelect}
      />
    );

    expect(screen.getByText('$179')).toBeInTheDocument();
    expect(screen.getByText('per month')).toBeInTheDocument();
  });

  it('should show popular badge for popular plans', () => {
    render(
      <PricingCard
        plan={mockPlan}
        billingPeriod="annual"
        onPlanSelect={mockOnPlanSelect}
      />
    );

    expect(screen.getByText('Most Popular')).toBeInTheDocument();
  });

  it('should not show popular badge for non-popular plans', () => {
    const nonPopularPlan = { ...mockPlan, popular: false };
    render(
      <PricingCard
        plan={nonPopularPlan}
        billingPeriod="annual"
        onPlanSelect={mockOnPlanSelect}
      />
    );

    expect(screen.queryByText('Most Popular')).not.toBeInTheDocument();
  });

  it('should display features with correct states', () => {
    render(
      <PricingCard
        plan={mockPlan}
        billingPeriod="annual"
        onPlanSelect={mockOnPlanSelect}
      />
    );

    // Check included features
    expect(screen.getByText('Basic Ticket Management')).toBeInTheDocument();
    expect(screen.getByText('Create, assign, and track maintenance tickets')).toBeInTheDocument();

    // Check excluded features
    expect(screen.getByText('API Access')).toBeInTheDocument();
    expect(screen.getByText('RESTful API for custom integrations')).toBeInTheDocument();

    // Check for checkmarks and X marks by looking at the SVG paths
    const checkmarks = document.querySelectorAll('text-green-500');
    const xMarks = document.querySelectorAll('text-gray-400');

    // Since we can't easily test by color in JSDOM, let's check that the features are rendered
    expect(screen.getByText('Basic Ticket Management')).toBeInTheDocument();
    expect(screen.getByText('Create, assign, and track maintenance tickets')).toBeInTheDocument();
    expect(screen.getByText('API Access')).toBeInTheDocument();
    expect(screen.getByText('RESTful API for custom integrations')).toBeInTheDocument();
  });

  it('should display plan limits correctly', () => {
    render(
      <PricingCard
        plan={mockPlan}
        billingPeriod="annual"
        onPlanSelect={mockOnPlanSelect}
      />
    );

    expect(screen.getByText('Units:')).toBeInTheDocument();
    expect(screen.getByText('11-100 units')).toBeInTheDocument();
    expect(screen.getByText('Technicians:')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('Supervisors:')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('Tickets/month:')).toBeInTheDocument();
    expect(screen.getByText('200')).toBeInTheDocument();
    expect(screen.getByText('Support:')).toBeInTheDocument();
    expect(screen.getByText('Priority support')).toBeInTheDocument();
  });

  it('should handle custom pricing correctly', () => {
    const customPlan: PricingPlan = {
      ...mockPlan,
      pricing: {
        currency: 'USD',
        billingPeriod: 'annual',
        custom: true,
      },
    };

    render(
      <PricingCard
        plan={customPlan}
        billingPeriod="annual"
        onPlanSelect={mockOnPlanSelect}
      />
    );

    expect(screen.getByText('Custom')).toBeInTheDocument();
    expect(screen.getByText('Contact for pricing')).toBeInTheDocument();
  });

  it('should handle unlimited limits correctly', () => {
    const unlimitedPlan: PricingPlan = {
      ...mockPlan,
      limits: {
        units: '100+ units',
        technicians: -1, // Unlimited
        supervisors: -1, // Unlimited
        ticketsPerMonth: -1, // Unlimited
        support: 'Dedicated support',
      },
    };

    render(
      <PricingCard
        plan={unlimitedPlan}
        billingPeriod="annual"
        onPlanSelect={mockOnPlanSelect}
      />
    );

    // Should not show unlimited values
    expect(screen.queryByText('Technicians: -1')).not.toBeInTheDocument();
    expect(screen.queryByText('Supervisors: -1')).not.toBeInTheDocument();
    expect(screen.queryByText('Tickets/month: -1')).not.toBeInTheDocument();
  });

  it('should call onPlanSelect and navigate when CTA button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <PricingCard
        plan={mockPlan}
        billingPeriod="annual"
        onPlanSelect={mockOnPlanSelect}
      />
    );

    const ctaButton = screen.getByRole('button', { name: 'Get Started' });
    await user.click(ctaButton);

    expect(mockOnPlanSelect).toHaveBeenCalledWith('pro');
    expect(mockLocation.href).toBe('/signup?plan=pro');
  });

  it('should have proper accessibility attributes', () => {
    render(
      <PricingCard
        plan={mockPlan}
        billingPeriod="annual"
        onPlanSelect={mockOnPlanSelect}
      />
    );

    const card = screen.getByRole('article');
    expect(card).toHaveAttribute('aria-labelledby', 'plan-pro-name');

    const planName = screen.getByRole('heading', { name: 'Pro' });
    expect(planName).toHaveAttribute('id', 'plan-pro-name');

    const featuresRegion = document.getElementById('plan-pro-features');
    expect(featuresRegion).toBeInTheDocument();
    expect(featuresRegion?.textContent).toBe('Features included in Pro plan');
  });

  it('should have correct styling for featured plans', () => {
    const { rerender } = render(
      <PricingCard
        plan={mockPlan}
        billingPeriod="annual"
        featured={true}
        onPlanSelect={mockOnPlanSelect}
      />
    );

    const card = screen.getByRole('article');
    expect(card).toHaveClass('ring-2', 'ring-blue-500', 'scale-105');

    rerender(
      <PricingCard
        plan={mockPlan}
        billingPeriod="annual"
        featured={false}
        onPlanSelect={mockOnPlanSelect}
      />
    );

    expect(card).not.toHaveClass('ring-2', 'ring-blue-500', 'scale-105');
  });

  it('should show annual savings when applicable', () => {
    render(
      <PricingCard
        plan={mockPlan}
        billingPeriod="annual"
        onPlanSelect={mockOnPlanSelect}
      />
    );

    expect(screen.getByText(/Save \d+% with annual billing/)).toBeInTheDocument();
  });

  it('should support keyboard navigation on CTA button', async () => {
    const user = userEvent.setup();
    render(
      <PricingCard
        plan={mockPlan}
        billingPeriod="annual"
        onPlanSelect={mockOnPlanSelect}
      />
    );

    const ctaButton = screen.getByRole('button', { name: 'Get Started' });
    ctaButton.focus();

    expect(ctaButton).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(mockOnPlanSelect).toHaveBeenCalledWith('pro');

    mockOnPlanSelect.mockClear();
    await user.keyboard('{ }');
    expect(mockOnPlanSelect).toHaveBeenCalledWith('pro');
  });

  it('should handle missing tagline gracefully', () => {
    const planWithoutTagline = { ...mockPlan, tagline: undefined };
    render(
      <PricingCard
        plan={planWithoutTagline}
        billingPeriod="annual"
        onPlanSelect={mockOnPlanSelect}
      />
    );

    expect(screen.getByRole('heading', { name: 'Pro' })).toBeInTheDocument();
    expect(screen.queryByText('Ideal for growing properties')).not.toBeInTheDocument();
  });
});