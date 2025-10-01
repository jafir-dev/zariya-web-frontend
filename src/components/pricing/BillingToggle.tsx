/**
 * Billing Toggle Component
 * Allows users to switch between monthly and annual billing periods
 */

'use client';

import React from 'react';
import { BillingToggleProps } from './pricing.types';

const BillingToggle: React.FC<BillingToggleProps> = ({
  billingPeriod,
  onBillingPeriodChange,
}) => {
  return (
    <div className="flex flex-col items-center space-y-2">
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
        Billing Period
      </span>
      <div className="relative inline-flex items-center rounded-lg bg-gray-100 dark:bg-gray-800 p-1">
        <button
          type="button"
          onClick={() => onBillingPeriodChange('monthly')}
          className={`
            relative px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ease-in-out
            ${billingPeriod === 'monthly'
              ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }
          `}
          aria-pressed={billingPeriod === 'monthly'}
          role="radio"
          aria-checked={billingPeriod === 'monthly'}
        >
          Monthly
          {billingPeriod === 'monthly' && (
            <span className="absolute inset-0 rounded-md bg-white dark:bg-gray-700 shadow-sm pointer-events-none" />
          )}
        </button>
        <button
          type="button"
          onClick={() => onBillingPeriodChange('annual')}
          className={`
            relative px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ease-in-out
            ${billingPeriod === 'annual'
              ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }
          `}
          aria-pressed={billingPeriod === 'annual'}
          role="radio"
          aria-checked={billingPeriod === 'annual'}
        >
          Annual
          <span className="absolute top-0 right-0 -mr-1 -mt-1 px-1.5 py-0.5 text-xs font-semibold text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900 rounded-full">
            Save 20%
          </span>
          {billingPeriod === 'annual' && (
            <span className="absolute inset-0 rounded-md bg-white dark:bg-gray-700 shadow-sm pointer-events-none" />
          )}
        </button>
      </div>
    </div>
  );
};

export default BillingToggle;