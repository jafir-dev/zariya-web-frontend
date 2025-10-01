/**
 * Pricing plan interfaces for Zariya facility management platform
 * Defines structure for Starter, Pro, and Enterprise pricing tiers
 */

export interface PricingFeature {
  id: string;
  name: string;
  description: string;
  included: boolean;
  limit?: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  tagline?: string;
  targetAudience: string;
  pricing: {
    monthly: number;
    annual: number;
    currency: string;
    billingPeriod: 'monthly' | 'annual';
    custom?: boolean;
  };
  features: PricingFeature[];
  limits: {
    units: string;
    technicians: number;
    supervisors: number;
    ticketsPerMonth: number;
    support?: string;
  };
  cta: {
    text: string;
    href: string;
    featured?: boolean;
  };
  popular?: boolean;
}

export interface PricingSectionProps {
  plans: PricingPlan[];
  billingPeriod: 'monthly' | 'annual';
  onBillingPeriodChange: (period: 'monthly' | 'annual') => void;
  onPlanSelect: (planId: string) => void;
}

export interface PricingCardProps {
  plan: PricingPlan;
  billingPeriod: 'monthly' | 'annual';
  featured?: boolean;
  onPlanSelect: (planId: string) => void;
}

export interface FeatureComparisonMatrixProps {
  plans: PricingPlan[];
  features: PricingFeature[];
}

// Billing period toggle component props
export interface BillingToggleProps {
  billingPeriod: 'monthly' | 'annual';
  onBillingPeriodChange: (period: 'monthly' | 'annual') => void;
}

// Analytics tracking types
export interface PricingAnalytics {
  planView: (planId: string, planName: string) => void;
  ctaClick: (planId: string, planName: string, billingPeriod: string) => void;
  billingPeriodToggle: (period: string) => void;
}