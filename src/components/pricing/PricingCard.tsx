/**
 * Pricing Card Component
 * Displays individual pricing plan with features and CTA
 */

'use client';

import React from 'react';
import { PricingCardProps } from './pricing.types';
import { calculateMonthlyPrice, getAnnualSavings } from './pricing.config';

const PricingCard: React.FC<PricingCardProps> = ({
  plan,
  billingPeriod,
  featured = false,
  onPlanSelect,
}) => {
  const handleCTAClick = () => {
    // Analytics tracking would go here
    onPlanSelect(plan.id);

    // Navigate to sign-up page
    if (plan.cta.href) {
      // Use Next.js router for navigation if available, otherwise fallback to window.location
      if (typeof window !== 'undefined' && window.location) {
        window.location.href = plan.cta.href;
      }
    }
  };

  const displayPrice = plan.pricing.custom
    ? 'Custom'
    : `$${calculateMonthlyPrice(plan, billingPeriod)}`;

  const billingText = plan.pricing.custom
    ? 'Contact for pricing'
    : `per ${billingPeriod === 'annual' ? 'month (billed annually)' : 'month'}`;

  const savings = getAnnualSavings(plan);

  return (
    <div
      className={`
        relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden transition-all duration-300 ease-in-out
        ${featured
          ? 'ring-2 ring-blue-500 dark:ring-blue-400 scale-105 shadow-xl'
          : 'border border-gray-200 dark:border-gray-700 hover:shadow-xl hover:-translate-y-1'
        }
      `}
      role="article"
      aria-labelledby={`plan-${plan.id}-name`}
    >
      {/* Popular Badge */}
      {plan.popular && (
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-2">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
            Most Popular
          </span>
        </div>
      )}

      <div className="p-8">
        {/* Plan Header */}
        <div className="text-center mb-8">
          <h3
            id={`plan-${plan.id}-name`}
            className="text-2xl font-bold text-gray-900 dark:text-white mb-2"
          >
            {plan.name}
          </h3>
          {plan.tagline && (
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
              {plan.tagline}
            </p>
          )}

          {/* Pricing */}
          <div className="mb-4">
            <div className="flex items-baseline justify-center">
              <span className="text-5xl font-extrabold text-gray-900 dark:text-white">
                {displayPrice}
              </span>
              {!plan.pricing.custom && (
                <span className="ml-2 text-xl font-medium text-gray-500 dark:text-gray-400">
                  /mo
                </span>
              )}
            </div>
            {billingPeriod === 'annual' && !plan.pricing.custom && savings > 0 && (
              <p className="text-sm text-green-600 dark:text-green-400 mt-2">
                Save {savings}% with annual billing
              </p>
            )}
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              {billingText}
            </p>
          </div>
        </div>

        {/* Target Audience */}
        <div className="text-center mb-6">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {plan.targetAudience}
          </p>
        </div>

        {/* CTA Button */}
        <div className="mb-8">
          <button
            onClick={handleCTAClick}
            className={`
              w-full py-3 px-6 rounded-lg font-semibold text-white transition-all duration-200 ease-in-out
              focus:outline-none focus:ring-2 focus:ring-offset-2
              ${featured || plan.cta.featured
                ? 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500 shadow-lg hover:shadow-xl'
                : 'bg-gray-900 hover:bg-gray-800 focus:ring-gray-500 dark:bg-white dark:hover:bg-gray-100 dark:text-gray-900'
              }
            `}
            aria-describedby={`plan-${plan.id}-features`}
          >
            {plan.cta.text}
          </button>
        </div>

        {/* Features List */}
        <div className="space-y-4">
          <h4 className="sr-only" id={`plan-${plan.id}-features`}>
            Features included in {plan.name} plan
          </h4>
          <ul data-testid={`plan-${plan.id}-features`} className="space-y-3">
            {plan.features.map((feature) => (
              <li key={feature.id} className="flex items-start">
                <div className="flex-shrink-0">
                  {feature.included ? (
                    <svg
                      className="h-6 w-6 text-green-500 dark:text-green-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="h-6 w-6 text-gray-400 dark:text-gray-500"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  )}
                </div>
                <div className="ml-3">
                  <p className={`
                    text-sm font-medium
                    ${feature.included
                      ? 'text-gray-900 dark:text-white'
                      : 'text-gray-500 dark:text-gray-400'
                    }
                  `}>
                    {feature.name}
                  </p>
                  {feature.description && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {feature.description}
                    </p>
                  )}
                  {feature.limit && feature.included && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {feature.limit}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Limits */}
        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
          <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
            <p>
              <strong>Units:</strong> {plan.limits.units}
            </p>
            {plan.limits.technicians !== -1 && (
              <p>
                <strong>Technicians:</strong> {plan.limits.technicians}
              </p>
            )}
            {plan.limits.supervisors !== -1 && (
              <p>
                <strong>Supervisors:</strong> {plan.limits.supervisors}
              </p>
            )}
            {plan.limits.ticketsPerMonth !== -1 && (
              <p>
                <strong>Tickets/month:</strong> {plan.limits.ticketsPerMonth}
              </p>
            )}
            {plan.limits.support && (
              <p>
                <strong>Support:</strong> {plan.limits.support}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingCard;