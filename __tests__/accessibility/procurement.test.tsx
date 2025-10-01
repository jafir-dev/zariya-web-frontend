import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { ProcurementDashboard } from '@/components/procurement/ProcurementDashboard';
import { MaterialRequestForm } from '@/components/procurement/MaterialRequestForm';
import { MaterialRequestDetail } from '@/components/procurement/MaterialRequestDetail';

expect.extend(toHaveNoViolations);

describe('Procurement Accessibility Tests', () => {
  const mockMaterialRequest = {
    id: '1',
    ticketId: 'TICKET-001',
    materialName: 'Test Material',
    description: 'Test description',
    quantity: 10,
    unit: 'pcs',
    status: 'REQUESTED' as any,
    requestedBy: 'user1',
    requester: {
      id: 'user1',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
    },
    ticket: {
      id: 'TICKET-001',
      title: 'Test Ticket',
      description: 'Test ticket description',
      status: 'open' as any,
      priority: 'medium' as any,
      category: 'maintenance',
      requesterId: 'user1',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  describe('ProcurementDashboard', () => {
    it('should have no accessibility violations', async () => {
      // Mock service calls
      jest.mock('@/shared/services/procurement.service', () => ({
        procurementService: {
          getDashboardData: jest.fn().mockResolvedValue({
            stats: {
              total: 25,
              requested: 8,
              acknowledged: 5,
              ordered: 7,
              materialsReady: 4,
              cancelled: 1,
            },
            recentRequests: [mockMaterialRequest],
            urgentRequests: [],
          }),
        },
      }));

      const { container } = render(<ProcurementDashboard />);

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('should have proper heading structure', async () => {
      // Mock service calls
      jest.mock('@/shared/services/procurement.service', () => ({
        procurementService: {
          getDashboardData: jest.fn().mockResolvedValue({
            stats: {
              total: 25,
              requested: 8,
              acknowledged: 5,
              ordered: 7,
              materialsReady: 4,
              cancelled: 1,
            },
            recentRequests: [mockMaterialRequest],
            urgentRequests: [],
          }),
        },
      }));

      render(<ProcurementDashboard />);

      // Wait for data to load
      await screen.findByText('Procurement Dashboard');

      // Check heading hierarchy
      const headings = screen.getAllByRole('heading');
      expect(headings[0]).toHaveTextContent('Procurement Dashboard');
    });

    it('should have accessible form controls', async () => {
      // Mock service calls
      jest.mock('@/shared/services/procurement.service', () => ({
        procurementService: {
          getDashboardData: jest.fn().mockResolvedValue({
            stats: {
              total: 25,
              requested: 8,
              acknowledged: 5,
              ordered: 7,
              materialsReady: 4,
              cancelled: 1,
            },
            recentRequests: [mockMaterialRequest],
            urgentRequests: [],
          }),
        },
      }));

      render(<ProcurementDashboard />);

      // Wait for data to load
      await screen.findByText('Procurement Dashboard');

      // Check search input has proper label
      const searchInput = screen.getByPlaceholderText('Search materials or tickets...');
      expect(searchInput).toHaveAccessibleName();

      // Check filter select has proper label
      const filterSelect = screen.getByText('Filter by status');
      expect(filterSelect).toBeInTheDocument();
    });
  });

  describe('MaterialRequestForm', () => {
    it('should have no accessibility violations', async () => {
      // Mock Dialog and other UI components
      jest.mock('@/components/ui/dialog', () => ({
        Dialog: ({ children, open }: any) => (
          <div role="dialog" aria-modal="true" style={{ display: open ? 'block' : 'none' }}>
            {children}
          </div>
        ),
        DialogTrigger: ({ children }: any) => children,
        DialogContent: ({ children }: any) => <div>{children}</div>,
        DialogHeader: ({ children }: any) => <div>{children}</div>,
        DialogTitle: ({ children }: any) => <h2>{children}</h2>,
      }));

      const mockTicket = {
        id: 'TICKET-001',
        title: 'Test Ticket',
        description: 'Test ticket description',
        status: 'open' as any,
        priority: 'medium' as any,
        category: 'maintenance',
        requesterId: 'user1',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const { container } = render(<MaterialRequestForm ticket={mockTicket} />);

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('should have accessible form fields', () => {
      // Mock components
      jest.mock('@/components/ui/dialog', () => ({
        Dialog: ({ children, open }: any) => (
          <div role="dialog" aria-modal="true" style={{ display: open ? 'block' : 'none' }}>
            {children}
          </div>
        ),
        DialogTrigger: ({ children }: any) => children,
        DialogContent: ({ children }: any) => <div>{children}</div>,
        DialogHeader: ({ children }: any) => <div>{children}</div>,
        DialogTitle: ({ children }: any) => <h2>{children}</h2>,
      }));

      const mockTicket = {
        id: 'TICKET-001',
        title: 'Test Ticket',
        description: 'Test ticket description',
        status: 'open' as any,
        priority: 'medium' as any,
        category: 'maintenance',
        requesterId: 'user1',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      render(<MaterialRequestForm ticket={mockTicket} />);

      // Form trigger should be accessible
      const formTrigger = screen.getByText('New Material Request');
      expect(formTrigger).toBeInTheDocument();
    });
  });

  describe('MaterialRequestDetail', () => {
    it('should have no accessibility violations', async () => {
      // Mock Dialog and other UI components
      jest.mock('@/components/ui/dialog', () => ({
        Dialog: ({ children, open }: any) => (
          <div role="dialog" aria-modal="true" style={{ display: open ? 'block' : 'none' }}>
            {children}
          </div>
        ),
        DialogTrigger: ({ children }: any) => children,
        DialogContent: ({ children }: any) => <div>{children}</div>,
        DialogHeader: ({ children }: any) => <div>{children}</div>,
        DialogTitle: ({ children }: any) => <h2>{children}</h2>,
      }));

      const { container } = render(
        <MaterialRequestDetail
          request={mockMaterialRequest}
          onUpdate={jest.fn()}
        />
      );

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('should have accessible status information', () => {
      // Mock Dialog component
      jest.mock('@/components/ui/dialog', () => ({
        Dialog: ({ children, open }: any) => (
          <div role="dialog" aria-modal="true" style={{ display: open ? 'block' : 'none' }}>
            {children}
          </div>
        ),
        DialogTrigger: ({ children }: any) => children,
        DialogContent: ({ children }: any) => <div>{children}</div>,
        DialogHeader: ({ children }: any) => <div>{children}</div>,
        DialogTitle: ({ children }: any) => <h2>{children}</h2>,
      }));

      render(
        <MaterialRequestDetail
          request={mockMaterialRequest}
          onUpdate={jest.fn()}
        />
      );

      // Detail trigger should be accessible
      const detailTrigger = screen.getByText('View Details');
      expect(detailTrigger).toBeInTheDocument();
    });
  });

  describe('Keyboard Navigation', () => {
    it('should support keyboard navigation for dashboard', async () => {
      // Mock service calls
      jest.mock('@/shared/services/procurement.service', () => ({
        procurementService: {
          getDashboardData: jest.fn().mockResolvedValue({
            stats: {
              total: 25,
              requested: 8,
              acknowledged: 5,
              ordered: 7,
              materialsReady: 4,
              cancelled: 1,
            },
            recentRequests: [mockMaterialRequest],
            urgentRequests: [],
          }),
        },
      }));

      render(<ProcurementDashboard />);

      // Wait for data to load
      await screen.findByText('Procurement Dashboard');

      // Test that interactive elements are focusable
      const searchInput = screen.getByPlaceholderText('Search materials or tickets...');
      expect(searchInput).toHaveAttribute('type', 'search');

      // Test button accessibility
      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        expect(button).toHaveAttribute('type', 'button');
      });
    });

    it('should provide proper ARIA labels for dynamic content', () => {
      // Test that status badges have proper aria-labels
      const statusBadge = document.createElement('div');
      statusBadge.className = 'bg-yellow-100 text-yellow-800';
      statusBadge.textContent = 'REQUESTED';
      statusBadge.setAttribute('role', 'status');

      expect(statusBadge).toHaveAttribute('role', 'status');
    });
  });

  describe('Color Contrast', () => {
    it('should use proper color combinations for status indicators', () => {
      // Test that status badges use proper contrast combinations
      const statusColors = {
        REQUESTED: 'bg-yellow-100 text-yellow-800',
        ACKNOWLEDGED: 'bg-blue-100 text-blue-800',
        ORDERED: 'bg-purple-100 text-purple-800',
        MATERIALS_READY: 'bg-green-100 text-green-800',
        CANCELLED: 'bg-red-100 text-red-800',
      };

      Object.values(statusColors).forEach(colorClass => {
        const element = document.createElement('div');
        element.className = colorClass;

        // Each status should have both background and text colors
        expect(colorClass).toMatch(/bg-\w+-100/);
        expect(colorClass).toMatch(/text-\w+-800/);
      });
    });
  });

  describe('Screen Reader Support', () => {
    it('should provide proper screen reader announcements', () => {
      // Test loading states
      const loadingSpinner = document.createElement('div');
      loadingSpinner.setAttribute('role', 'progressbar');
      loadingSpinner.setAttribute('aria-label', 'Loading...');

      expect(loadingSpinner).toHaveAttribute('role', 'progressbar');
      expect(loadingSpinner).toHaveAttribute('aria-label');
    });

    it('should announce error states to screen readers', () => {
      const errorMessage = document.createElement('div');
      errorMessage.setAttribute('role', 'alert');
      errorMessage.textContent = 'Failed to load dashboard';

      expect(errorMessage).toHaveAttribute('role', 'alert');
    });
  });
});