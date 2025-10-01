/**
 * Pricing configuration for Zariya facility management platform
 * Contains all pricing plans, features, and related data
 */

import { PricingPlan, PricingFeature } from './pricing.types';

// Define all possible features across plans
export const ALL_FEATURES: PricingFeature[] = [
  {
    id: 'basic-ticketing',
    name: 'Basic Ticket Management',
    description: 'Create, assign, and track maintenance tickets',
    included: true,
  },
  {
    id: 'core-user-roles',
    name: 'Core User Roles',
    description: 'Tenant, Supervisor, Technician access',
    included: true,
  },
  {
    id: 'essential-reporting',
    name: 'Essential Reporting',
    description: 'Basic ticket status and completion reports',
    included: true,
  },
  {
    id: 'advanced-ticketing',
    name: 'Advanced Ticketing',
    description: 'Custom workflows, automated routing, priority management',
    included: false,
  },
  {
    id: 'media-support',
    name: 'Media Support',
    description: 'Photo and video attachments with optimization',
    included: false,
  },
  {
    id: 'quote-approvals',
    name: 'Quote Approvals',
    description: 'Digital quote creation and approval workflow',
    included: false,
  },
  {
    id: 'basic-analytics',
    name: 'Basic Analytics',
    description: 'Performance metrics and trend analysis',
    included: false,
  },
  {
    id: 'advanced-analytics',
    name: 'Advanced Analytics',
    description: 'Predictive insights and custom dashboards',
    included: false,
  },
  {
    id: 'api-access',
    name: 'API Access',
    description: 'RESTful API for custom integrations',
    included: false,
  },
  {
    id: 'custom-integrations',
    name: 'Custom Integrations',
    description: 'Tailored integrations with existing systems',
    included: false,
  },
  {
    id: 'priority-support',
    name: 'Priority Support',
    description: '24/7 priority customer support',
    included: false,
  },
  {
    id: 'dedicated-support',
    name: 'Dedicated Support',
    description: 'Personal account manager and dedicated support team',
    included: false,
  },
];

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'Perfect for small properties',
    targetAudience: 'Small properties (1-10 units)',
    pricing: {
      monthly: 59,
      annual: 49,
      currency: 'USD',
      billingPeriod: 'annual',
    },
    features: [
      { ...ALL_FEATURES[0], included: true }, // basic-ticketing
      { ...ALL_FEATURES[1], included: true }, // core-user-roles
      { ...ALL_FEATURES[2], included: true }, // essential-reporting
      { ...ALL_FEATURES[3], included: false }, // advanced-ticketing
      { ...ALL_FEATURES[4], included: false }, // media-support
      { ...ALL_FEATURES[5], included: false }, // quote-approvals
      { ...ALL_FEATURES[6], included: false }, // basic-analytics
      { ...ALL_FEATURES[7], included: false }, // advanced-analytics
      { ...ALL_FEATURES[8], included: false }, // api-access
      { ...ALL_FEATURES[9], included: false }, // custom-integrations
      { ...ALL_FEATURES[10], included: false }, // priority-support
      { ...ALL_FEATURES[11], included: false }, // dedicated-support
    ],
    limits: {
      units: '1-10 units',
      technicians: 3,
      supervisors: 1,
      ticketsPerMonth: 50,
      support: 'Email support',
    },
    cta: {
      text: 'Get Started',
      href: '/signup?plan=starter',
    },
  },
  {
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
      { ...ALL_FEATURES[0], included: true }, // basic-ticketing
      { ...ALL_FEATURES[1], included: true }, // core-user-roles
      { ...ALL_FEATURES[2], included: true }, // essential-reporting
      { ...ALL_FEATURES[3], included: true }, // advanced-ticketing
      { ...ALL_FEATURES[4], included: true }, // media-support
      { ...ALL_FEATURES[5], included: true }, // quote-approvals
      { ...ALL_FEATURES[6], included: true }, // basic-analytics
      { ...ALL_FEATURES[7], included: false }, // advanced-analytics
      { ...ALL_FEATURES[8], included: false }, // api-access
      { ...ALL_FEATURES[9], included: false }, // custom-integrations
      { ...ALL_FEATURES[10], included: true }, // priority-support
      { ...ALL_FEATURES[11], included: false }, // dedicated-support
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
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    tagline: 'Comprehensive solution for large operations',
    targetAudience: 'Large properties (100+ units) and FMCs',
    pricing: {
      currency: 'USD',
      billingPeriod: 'annual',
      custom: true,
    },
    features: [
      { ...ALL_FEATURES[0], included: true }, // basic-ticketing
      { ...ALL_FEATURES[1], included: true }, // core-user-roles
      { ...ALL_FEATURES[2], included: true }, // essential-reporting
      { ...ALL_FEATURES[3], included: true }, // advanced-ticketing
      { ...ALL_FEATURES[4], included: true }, // media-support
      { ...ALL_FEATURES[5], included: true }, // quote-approvals
      { ...ALL_FEATURES[6], included: true }, // basic-analytics
      { ...ALL_FEATURES[7], included: true }, // advanced-analytics
      { ...ALL_FEATURES[8], included: true }, // api-access
      { ...ALL_FEATURES[9], included: true }, // custom-integrations
      { ...ALL_FEATURES[10], included: true }, // priority-support
      { ...ALL_FEATURES[11], included: true }, // dedicated-support
    ],
    limits: {
      units: '100+ units',
      technicians: -1, // Unlimited
      supervisors: -1, // Unlimited
      ticketsPerMonth: -1, // Unlimited
      support: 'Dedicated support',
    },
    cta: {
      text: 'Contact Sales',
      href: '/contact?plan=enterprise',
      featured: true,
    },
  },
];

// Helper functions
export const getPlanById = (planId: string): PricingPlan | undefined => {
  return PRICING_PLANS.find(plan => plan.id === planId);
};

export const getFeaturesForComparison = (): PricingFeature[] => {
  return ALL_FEATURES;
};

export const calculateMonthlyPrice = (plan: PricingPlan, billingPeriod: 'monthly' | 'annual'): number => {
  if (plan.pricing.custom) {
    return 0; // Custom pricing
  }
  return billingPeriod === 'annual' ? plan.pricing.annual : plan.pricing.monthly;
};

export const getAnnualSavings = (plan: PricingPlan): number => {
  if (plan.pricing.custom) {
    return 0;
  }
  const monthlyTotal = plan.pricing.monthly * 12;
  const annualCost = plan.pricing.annual * 12;
  return Math.round(((monthlyTotal - annualCost) / monthlyTotal) * 100);
};