/**
 * Pricing Configuration Tests
 * Tests pricing data structure, helper functions, and configuration integrity
 */

import {
  PRICING_PLANS,
  ALL_FEATURES,
  getPlanById,
  getFeaturesForComparison,
  calculateMonthlyPrice,
  getAnnualSavings,
} from '../pricing.config';
import { PricingPlan } from '../pricing.types';

describe('Pricing Configuration', () => {
  describe('PRICING_PLANS', () => {
    it('should have exactly three plans', () => {
      expect(PRICING_PLANS).toHaveLength(3);
    });

    it('should include starter, pro, and enterprise plans', () => {
      const planIds = PRICING_PLANS.map(plan => plan.id);
      expect(planIds).toContain('starter');
      expect(planIds).toContain('pro');
      expect(planIds).toContain('enterprise');
    });

    it('should have required structure for each plan', () => {
      PRICING_PLANS.forEach(plan => {
        expect(plan).toHaveProperty('id');
        expect(plan).toHaveProperty('name');
        expect(plan).toHaveProperty('targetAudience');
        expect(plan).toHaveProperty('pricing');
        expect(plan).toHaveProperty('features');
        expect(plan).toHaveProperty('limits');
        expect(plan).toHaveProperty('cta');

        expect(plan.features).toBeInstanceOf(Array);
        expect(plan.limits).toHaveProperty('units');
        expect(plan.limits).toHaveProperty('technicians');
        expect(plan.limits).toHaveProperty('supervisors');
        expect(plan.limits).toHaveProperty('ticketsPerMonth');
      });
    });

    it('should have correct pricing structure for non-custom plans', () => {
      const nonCustomPlans = PRICING_PLANS.filter(plan => !plan.pricing.custom);

      nonCustomPlans.forEach(plan => {
        expect(plan.pricing).toHaveProperty('monthly');
        expect(plan.pricing).toHaveProperty('annual');
        expect(plan.pricing).toHaveProperty('currency');
        expect(typeof plan.pricing.monthly).toBe('number');
        expect(typeof plan.pricing.annual).toBe('number');
        expect(plan.pricing.currency).toBe('USD');
      });
    });

    it('should have enterprise plan with custom pricing', () => {
      const enterprisePlan = PRICING_PLANS.find(plan => plan.id === 'enterprise');
      expect(enterprisePlan?.pricing.custom).toBe(true);
      expect(enterprisePlan?.cta.text).toBe('Contact Sales');
    });
  });

  describe('ALL_FEATURES', () => {
    it('should have all required features', () => {
      expect(ALL_FEATURES).toHaveLength(12);

      const featureIds = ALL_FEATURES.map(feature => feature.id);
      expect(featureIds).toContain('basic-ticketing');
      expect(featureIds).toContain('core-user-roles');
      expect(featureIds).toContain('essential-reporting');
      expect(featureIds).toContain('advanced-ticketing');
      expect(featureIds).toContain('media-support');
      expect(featureIds).toContain('quote-approvals');
      expect(featureIds).toContain('basic-analytics');
      expect(featureIds).toContain('advanced-analytics');
      expect(featureIds).toContain('api-access');
      expect(featureIds).toContain('custom-integrations');
      expect(featureIds).toContain('priority-support');
      expect(featureIds).toContain('dedicated-support');
    });

    it('should have proper feature structure', () => {
      ALL_FEATURES.forEach(feature => {
        expect(feature).toHaveProperty('id');
        expect(feature).toHaveProperty('name');
        expect(feature).toHaveProperty('description');
        expect(feature).toHaveProperty('included');
        expect(typeof feature.id).toBe('string');
        expect(typeof feature.name).toBe('string');
        expect(typeof feature.description).toBe('string');
        expect(typeof feature.included).toBe('boolean');
      });
    });
  });

  describe('Helper Functions', () => {
    describe('getPlanById', () => {
      it('should return correct plan for valid IDs', () => {
        const starterPlan = getPlanById('starter');
        const proPlan = getPlanById('pro');
        const enterprisePlan = getPlanById('enterprise');

        expect(starterPlan?.id).toBe('starter');
        expect(proPlan?.id).toBe('pro');
        expect(enterprisePlan?.id).toBe('enterprise');
      });

      it('should return undefined for invalid ID', () => {
        const invalidPlan = getPlanById('invalid-plan');
        expect(invalidPlan).toBeUndefined();
      });
    });

    describe('getFeaturesForComparison', () => {
      it('should return all features', () => {
        const features = getFeaturesForComparison();
        expect(features).toEqual(ALL_FEATURES);
      });
    });

    describe('calculateMonthlyPrice', () => {
      it('should return annual price for annual billing', () => {
        const starterPlan = getPlanById('starter') as PricingPlan;
        const price = calculateMonthlyPrice(starterPlan, 'annual');
        expect(price).toBe(49);
      });

      it('should return monthly price for monthly billing', () => {
        const starterPlan = getPlanById('starter') as PricingPlan;
        const price = calculateMonthlyPrice(starterPlan, 'monthly');
        expect(price).toBe(59);
      });

      it('should return 0 for custom pricing', () => {
        const enterprisePlan = getPlanById('enterprise') as PricingPlan;
        const price = calculateMonthlyPrice(enterprisePlan, 'annual');
        expect(price).toBe(0);
      });
    });

    describe('getAnnualSavings', () => {
      it('should calculate correct savings for starter plan', () => {
        const starterPlan = getPlanById('starter') as PricingPlan;
        const savings = getAnnualSavings(starterPlan);

        // Monthly: $59 * 12 = $708, Annual: $49 * 12 = $588
        // Savings: ((708 - 588) / 708) * 100 = 16.95% ≈ 17%
        expect(savings).toBe(17);
      });

      it('should calculate correct savings for pro plan', () => {
        const proPlan = getPlanById('pro') as PricingPlan;
        const savings = getAnnualSavings(proPlan);

        // Monthly: $179 * 12 = $2148, Annual: $149 * 12 = $1788
        // Savings: ((2148 - 1788) / 2148) * 100 = 16.75% ≈ 17%
        expect(savings).toBe(17);
      });

      it('should return 0 for custom pricing', () => {
        const enterprisePlan = getPlanById('enterprise') as PricingPlan;
        const savings = getAnnualSavings(enterprisePlan);
        expect(savings).toBe(0);
      });
    });
  });

  describe('Data Integrity', () => {
    it('should have consistent features across plans', () => {
      const allFeatureIds = ALL_FEATURES.map(f => f.id).sort();

      PRICING_PLANS.forEach(plan => {
        const planFeatureIds = plan.features.map(f => f.id).sort();
        expect(planFeatureIds).toEqual(allFeatureIds);
      });
    });

    it('should have reasonable pricing relationships', () => {
      const starterPlan = getPlanById('starter') as PricingPlan;
      const proPlan = getPlanById('pro') as PricingPlan;

      // Pro plan should be more expensive than starter
      expect(calculateMonthlyPrice(proPlan, 'annual')).toBeGreaterThan(
        calculateMonthlyPrice(starterPlan, 'annual')
      );

      // Annual pricing should be cheaper than monthly
      expect(starterPlan.pricing.annual).toBeLessThan(starterPlan.pricing.monthly);
      expect(proPlan.pricing.annual).toBeLessThan(proPlan.pricing.monthly);
    });

    it('should have proper limits for each plan', () => {
      const starterPlan = getPlanById('starter') as PricingPlan;
      const proPlan = getPlanById('pro') as PricingPlan;
      const enterprisePlan = getPlanById('enterprise') as PricingPlan;

      // Starter plan should have the lowest limits
      expect(starterPlan.limits.technicians).toBeLessThan(proPlan.limits.technicians);
      expect(starterPlan.limits.supervisors).toBeLessThan(proPlan.limits.supervisors);
      expect(starterPlan.limits.ticketsPerMonth).toBeLessThan(proPlan.limits.ticketsPerMonth);

      // Enterprise plan should have unlimited limits (-1)
      expect(enterprisePlan.limits.technicians).toBe(-1);
      expect(enterprisePlan.limits.supervisors).toBe(-1);
      expect(enterprisePlan.limits.ticketsPerMonth).toBe(-1);
    });
  });
});