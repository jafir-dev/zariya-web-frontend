import '@testing-library/jest-dom';
import { configure } from '@testing-library/react';
import { axe } from 'jest-axe';

// Configure testing-library
configure({
  testIdAttribute: 'data-testid',
  throwSuggestions: true,
});

// Global test setup for accessibility
beforeEach(() => {
  // Mock window.matchMedia for responsive design tests
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(), // Deprecated
      removeListener: jest.fn(), // Deprecated
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });

  // Mock ResizeObserver
  global.ResizeObserver = jest.fn().mockImplementation(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
  }));

  // Mock IntersectionObserver
  global.IntersectionObserver = jest.fn().mockImplementation(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
  }));

  // Set up accessibility testing utilities
  jest.spyOn(console, 'warn').mockImplementation((message) => {
    if (message.includes('accessibility')) {
      // Log accessibility warnings during tests
      console.warn('Accessibility Warning:', message);
    }
  });
});

// Custom matchers for accessibility
expect.extend({
  toBeAccessible(received) {
    if (typeof received !== 'string') {
      return {
        message: () => 'Expected a string for accessibility validation',
        pass: false,
      };
    }

    // Basic accessibility checks
    const violations: string[] = [];

    // Check for missing alt text
    if (received.includes('<img') && !received.includes('alt=')) {
      violations.push('Image missing alt text');
    }

    // Check for missing labels
    if (received.includes('<input') && !received.includes('id=') && !received.includes('aria-label=')) {
      violations.push('Input missing label or aria-label');
    }

    // Check for proper heading structure
    const headingMatches = received.match(/<h[1-6][^>]*>/g);
    if (headingMatches) {
      const levels = headingMatches.map(h => parseInt(h.match(/<h([1-6])/)?.[1] || '0'));
      for (let i = 1; i < levels.length; i++) {
        if (levels[i] - levels[i - 1] > 1) {
          violations.push(`Heading level skip from h${levels[i - 1]} to h${levels[i]}`);
        }
      }
    }

    if (violations.length === 0) {
      return {
        message: () => 'Expected content to be accessible',
        pass: true,
      };
    } else {
      return {
        message: () => `Accessibility violations found:\n${violations.join('\n')}`,
        pass: false,
      };
    }
  },
});

// Global test utilities
global.a11y = {
  // Check for color contrast
  checkContrast: (foreground: string, background: string): boolean => {
    // Simple contrast ratio calculation
    const getLuminance = (hex: string): number => {
      const rgb = parseInt(hex.slice(1), 16);
      const r = (rgb >> 16) & 255;
      const g = (rgb >> 8) & 255;
      const b = rgb & 255;
      const [lr, lg, lb] = [r, g, b].map(c => {
        c = c / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
    };

    const l1 = getLuminance(foreground);
    const l2 = getLuminance(background);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  },

  // Check keyboard navigation
  testKeyboardNavigation: (element: HTMLElement): boolean => {
    const interactiveElements = element.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    let currentFocus = document.activeElement;
    let navigableElements = 0;

    interactiveElements.forEach((el) => {
      if (el instanceof HTMLElement) {
        el.focus();
        if (document.activeElement === el) {
          navigableElements++;
        }
      }
    });

    return navigableElements > 0;
  },

  // Check screen reader compatibility
  testScreenReaderCompatibility: (element: HTMLElement): string[] => {
    const issues: string[] = [];

    // Check for missing alt text
    const images = element.querySelectorAll('img:not([alt])');
    if (images.length > 0) {
      issues.push(`${images.length} images missing alt text`);
    }

    // Check for missing labels
    const inputs = element.querySelectorAll('input:not([id]):not([aria-label])');
    if (inputs.length > 0) {
      issues.push(`${inputs.length} inputs missing labels`);
    }

    // Check for proper heading structure
    const headings = element.querySelectorAll('h1, h2, h3, h4, h5, h6');
    let prevLevel = 0;
    headings.forEach((heading) => {
      const level = parseInt(heading.tagName.charAt(1));
      if (prevLevel > 0 && level > prevLevel + 1) {
        issues.push(`Heading level skip from h${prevLevel} to h${level}`);
      }
      prevLevel = level;
    });

    return issues;
  },
};

// Test helpers
global.a11yHelpers = {
  // Create mock quote with accessibility considerations
  createMockQuote: (overrides = {}) => ({
    id: 'test-quote-id',
    ticketId: 'test-ticket-id',
    laborCost: 150.0,
    materialCost: 75.0,
    totalCost: 225.0,
    description: 'Test quote description for accessibility testing',
    status: 'PENDING' as const,
    createdAt: new Date('2025-09-23T10:00:00Z'),
    expiresAt: new Date('2025-10-07T10:00:00Z'),
    updatedAt: new Date('2025-09-23T10:00:00Z'),
    ...overrides,
  }),

  // Simulate screen reader
  simulateScreenReader: () => {
    let announcedText: string[] = [];

    return {
      announce: (text: string) => {
        announcedText.push(text);
      },
      getAnnouncements: () => announcedText,
      clearAnnouncements: () => {
        announcedText = [];
      },
    };
  },

  // Simulate keyboard navigation
  simulateKeyboardNavigation: (element: HTMLElement) => {
    const sequence: { element: string; action: string }[] = [];

    return {
      tab: () => {
        sequence.push({ element: document.activeElement?.tagName || 'unknown', action: 'tab' });
      },
      enter: () => {
        sequence.push({ element: document.activeElement?.tagName || 'unknown', action: 'enter' });
      },
      space: () => {
        sequence.push({ element: document.activeElement?.tagName || 'unknown', action: 'space' });
      },
      arrowDown: () => {
        sequence.push({ element: document.activeElement?.tagName || 'unknown', action: 'arrowDown' });
      },
      getSequence: () => sequence,
      clearSequence: () => {
        sequence.length = 0;
      },
    };
  },
};

// Global cleanup
afterEach(() => {
  // Clean up any global modifications
  if (global.ResizeObserver) {
    delete global.ResizeObserver;
  }
  if (global.IntersectionObserver) {
    delete global.IntersectionObserver;
  }
});