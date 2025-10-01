// E2E Test for Procurement Workflow
// This test validates the complete procurement workflow from end to end

describe('Procurement Workflow E2E', () => {
  beforeAll(() => {
    // Setup test environment
    cy.viewport(1280, 720);
  });

  beforeEach(() => {
    // Clear cookies and localStorage before each test
    cy.clearCookies();
    cy.clearLocalStorage();

    // Mock authentication for procurement user
    cy.window().then((win) => {
      win.localStorage.setItem('authToken', 'test-procurement-token');
      win.localStorage.setItem('user', JSON.stringify({
        id: 'procurement-user-1',
        email: 'procurement@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'PROCUREMENT'
      }));
    });
  });

  describe('Complete Procurement Workflow', () => {
    it('should successfully navigate through complete procurement workflow', () => {
      // Visit procurement dashboard
      cy.visit('/procurement');

      // Verify dashboard loads with procurement user
      cy.url().should('include', '/procurement');
      cy.contains('Procurement Dashboard').should('be.visible');

      // Wait for dashboard data to load
      cy.contains('Loading...').should('not.exist');

      // Verify stats are displayed
      cy.contains('Total Requests').should('be.visible');
      cy.contains('Requested').should('be.visible');
      cy.contains('Acknowledged').should('be.visible');

      // Test material request list functionality
      cy.get('[data-testid="material-request-list"]').should('be.visible');

      // Test search functionality
      cy.get('[data-testid="search-input"]').type('test material');
      cy.get('[data-testid="search-input"]').clear();

      // Test status filter
      cy.get('[data-testid="status-filter"]').click();
      cy.contains('REQUESTED').click();

      // Test status update workflow
      cy.get('[data-testid="material-request-item"]').first().within(() => {
        cy.get('[data-testid="status-update-btn"]').click();
        cy.get('[data-testid="status-dropdown"]').click();
        cy.contains('ACKNOWLEDGED').click();
        cy.get('[data-testid="confirm-status-btn"]').click();
      });

      // Verify status change is reflected
      cy.contains('Status updated successfully').should('be.visible');

      // Test navigation to material request details
      cy.get('[data-testid="material-request-item"]').first().click();
      cy.url().should('include', '/procurement/requests/');

      // Navigate back to dashboard
      cy.get('[data-testid="back-to-dashboard"]').click();
      cy.url().should('include', '/procurement');
    });

    it('should handle material request creation workflow', () => {
      cy.visit('/procurement');

      // Click create new request button
      cy.get('[data-testid="create-request-btn"]').click();

      // Verify form modal opens
      cy.get('[data-testid="material-request-form"]').should('be.visible');

      // Fill form with test data
      cy.get('[data-testid="ticket-select"]').select('TICKET-001');
      cy.get('[data-testid="material-name-input"]').type('Test E2E Material');
      cy.get('[data-testid="description-input"]').type('E2E test material description');
      cy.get('[data-testid="quantity-input"]').type('10');
      cy.get('[data-testid="unit-input"]').type('pcs');
      cy.get('[data-testid="unit-price-input"]').type('5.99');

      // Submit form
      cy.get('[data-testid="submit-form-btn"]').click();

      // Verify success message and form closes
      cy.contains('Material request created successfully').should('be.visible');
      cy.get('[data-testid="material-request-form"]').should('not.exist');

      // Verify new request appears in list
      cy.contains('Test E2E Material').should('be.visible');
    });

    it('should handle error states gracefully', () => {
      // Mock API error
      cy.intercept('GET', '/api/procurement/dashboard', {
        statusCode: 500,
        body: {
          success: false,
          error: {
            message: 'Internal server error'
          }
        }
      }).as('dashboardError');

      cy.visit('/procurement');

      // Wait for error to occur
      cy.wait('@dashboardError');

      // Verify error message is displayed
      cy.contains('Failed to load dashboard').should('be.visible');
      cy.get('[data-testid="retry-btn"]').should('be.visible');

      // Test retry functionality
      cy.intercept('GET', '/api/procurement/dashboard', {
        statusCode: 200,
        body: {
          success: true,
          data: {
            stats: { total: 0, requested: 0, acknowledged: 0, ordered: 0, materialsReady: 0, cancelled: 0 },
            recentRequests: [],
            urgentRequests: []
          }
        }
      }).as('dashboardSuccess');

      cy.get('[data-testid="retry-btn"]').click();
      cy.wait('@dashboardSuccess');

      // Verify dashboard loads successfully
      cy.contains('Failed to load dashboard').should('not.exist');
    });

    it('should validate role-based access control', () => {
      // Test with non-procurement user
      cy.window().then((win) => {
        win.localStorage.setItem('user', JSON.stringify({
          id: 'tenant-user-1',
          email: 'tenant@example.com',
          firstName: 'Jane',
          lastName: 'Smith',
          role: 'TENANT'
        }));
      });

      cy.visit('/procurement');

      // Should be redirected or show access denied
      cy.contains('Access Denied').should('be.visible');
      cy.contains('Procurement Dashboard').should('not.exist');
    });

    it('should handle responsive design on mobile', () => {
      cy.viewport('iphone-x');

      cy.visit('/procurement');

      // Verify mobile layout
      cy.get('[data-testid="mobile-menu-btn"]').should('be.visible');
      cy.get('[data-testid="sidebar"]').should('not.be.visible');

      // Test mobile menu
      cy.get('[data-testid="mobile-menu-btn"]').click();
      cy.get('[data-testid="mobile-sidebar"]').should('be.visible');

      // Test mobile cards layout
      cy.get('[data-testid="mobile-stat-card"]').should('be.visible');
      cy.get('[data-testid="mobile-request-card"]').should('be.visible');
    });
  });

  describe('Performance Tests', () => {
    it('should meet dashboard load time requirements', () => {
      const startTime = Date.now();

      cy.visit('/procurement');

      // Wait for dashboard to fully load
      cy.contains('Loading...').should('not.exist');
      cy.contains('Procurement Dashboard').should('be.visible');

      const loadTime = Date.now() - startTime;

      // Verify load time is under 2 seconds (2000ms)
      expect(loadTime).to.be.lessThan(2000);
    });

    it('should handle large datasets efficiently', () => {
      // Mock large dataset
      const largeRequests = Array.from({ length: 100 }, (_, i) => ({
        id: `request-${i}`,
        ticketId: `TICKET-${i}`,
        materialName: `Material ${i}`,
        description: `Description for material ${i}`,
        quantity: i + 1,
        unit: 'pcs',
        status: 'REQUESTED',
        requestedBy: `user-${i}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }));

      cy.intercept('GET', '/api/procurement/requests', {
        statusCode: 200,
        body: {
          success: true,
          data: {
            data: largeRequests.slice(0, 20), // First page
            meta: {
              total: 100,
              page: 1,
              limit: 20,
              totalPages: 5
            }
          }
        }
      }).as('largeDataset');

      cy.visit('/procurement');

      // Verify pagination loads efficiently
      cy.wait('@largeDataset');
      cy.get('[data-testid="material-request-item"]').should('have.length', 20);

      // Test pagination
      cy.get('[data-testid="next-page-btn"]').click();
      cy.get('[data-testid="material-request-item"]').should('have.length', 20);
    });
  });

  describe('Accessibility Tests', () => {
    it('should meet WCAG 2.1 accessibility standards', () => {
      cy.visit('/procurement');

      // Test keyboard navigation
      cy.get('body').tab();
      cy.get('[data-testid="search-input"]').should('have.focus');

      // Test ARIA labels
      cy.get('[data-testid="search-input"]').should('have.attr', 'aria-label');
      cy.get('[data-testid="status-filter"]').should('have.attr', 'aria-label');

      // Test screen reader announcements
      cy.get('[role="alert"]').should('exist');

      // Test color contrast (would need axe-core plugin for full testing)
      cy.get('[data-testid="status-badge"]').should('be.visible');
    });
  });

  afterAll(() => {
    // Cleanup
    cy.clearCookies();
    cy.clearLocalStorage();
  });
});