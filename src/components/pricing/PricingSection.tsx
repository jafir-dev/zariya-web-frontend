/**
 * Pricing Section Component
 * Main pricing display section with billing toggle and pricing cards
 */

'use client';

import React, { useState } from 'react';
import { PricingSectionProps } from './pricing.types';
import BillingToggle from './BillingToggle';
import PricingCard from './PricingCard';

const PricingSection: React.FC<PricingSectionProps> = ({
  plans,
  billingPeriod: initialBillingPeriod = 'annual',
  onBillingPeriodChange,
  onPlanSelect,
}) => {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annual'>(initialBillingPeriod);

  const handleBillingPeriodChange = (period: 'monthly' | 'annual') => {
    setBillingPeriod(period);
    onBillingPeriodChange(period);
  };

  const handlePlanSelect = (planId: string) => {
    onPlanSelect(planId);
  };

  return (
    <section className="bg-gray-50 dark:bg-gray-900 py-16 sm:py-24" aria-labelledby="pricing-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2
            id="pricing-heading"
            className="text-4xl font-extrabold text-gray-900 dark:text-white sm:text-5xl"
          >
            Simple, Transparent Pricing
          </h2>
          <p className="mt-4 text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            Choose the perfect plan for your property. All plans include our core features
            with no hidden fees or setup charges.
          </p>
        </div>

        {/* Billing Toggle */}
        <div className="mb-12">
          <BillingToggle
            billingPeriod={billingPeriod}
            onBillingPeriodChange={handleBillingPeriodChange}
          />
        </div>

        {/* Pricing Cards */}
        <div data-testid="pricing-grid" className="grid gap-8 lg:grid-cols-3 xl:gap-x-8">
          {plans.map((plan) => (
            <PricingCard
              key={plan.id}
              plan={plan}
              billingPeriod={billingPeriod}
              featured={plan.popular}
              onPlanSelect={handlePlanSelect}
            />
          ))}
        </div>

        {/* Additional Information */}
        <div className="mt-16 text-center">
          <div className="max-w-3xl mx-auto">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Frequently Asked Questions
            </h3>
            <div className="grid gap-6 md:grid-cols-2 text-left">
              <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  Can I change plans later?
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Yes, you can upgrade or downgrade your plan at any time. Changes take effect
                  at the next billing cycle.
                </p>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  Is there a free trial?
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  We offer a 14-day free trial for all paid plans. No credit card required to start.
                </p>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  What payment methods do you accept?
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  We accept all major credit cards, PayPal, and bank transfers for Enterprise plans.
                </p>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  Do you offer custom solutions?
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Yes! Our Enterprise plan can be customized to meet your specific requirements.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Trust Signals */}
        <div className="mt-16 border-t border-gray-200 dark:border-gray-700 pt-16">
          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-8">
              Trusted by property managers worldwide
            </h3>
            <div className="flex flex-wrap justify-center items-center gap-8 opacity-60">
              {/* Placeholder for customer logos - in real implementation, these would be actual customer logos */}
              <div className="text-sm text-gray-600 dark:text-gray-400">500+ Properties</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">50,000+ Tickets Managed</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">99.9% Uptime</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">24/7 Support</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;