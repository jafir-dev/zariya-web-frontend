import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Navigation } from '../navigation';

// Mock scrollTo behavior
Object.defineProperty(window, 'scrollTo', {
  value: jest.fn(),
  writable: true,
});

describe('Navigation Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders navigation with logo and desktop links', () => {
    render(<Navigation isMenuOpen={false} setIsMenuOpen={jest.fn()} />);

    expect(screen.getByRole('heading', { name: 'Zariya' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Features' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Benefits' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Contact' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Request Demo' })).toBeInTheDocument();
  });

  it('shows mobile menu button on mobile screens', () => {
    render(<Navigation isMenuOpen={false} setIsMenuOpen={jest.fn()} />);

    const menuButton = screen.getByRole('button', { name: /toggle navigation menu/i });
    expect(menuButton).toBeInTheDocument();
  });

  it('opens mobile menu when menu button is clicked', () => {
    const mockSetIsMenuOpen = jest.fn();
    render(<Navigation isMenuOpen={false} setIsMenuOpen={mockSetIsMenuOpen} />);

    const menuButton = screen.getByRole('button', { name: /toggle navigation menu/i });
    fireEvent.click(menuButton);

    expect(mockSetIsMenuOpen).toHaveBeenCalledWith(true);
  });

  it('closes mobile menu when close button is clicked', () => {
    const mockSetIsMenuOpen = jest.fn();
    render(<Navigation isMenuOpen={true} setIsMenuOpen={mockSetIsMenuOpen} />);

    const closeButton = screen.getByRole('button', { name: /toggle navigation menu/i });
    fireEvent.click(closeButton);

    expect(mockSetIsMenuOpen).toHaveBeenCalledWith(false);
  });

  it('displays mobile menu items when menu is open', () => {
    render(<Navigation isMenuOpen={true} setIsMenuOpen={jest.fn()} />);

    expect(screen.getAllByRole('button', { name: /features/i })).toHaveLength(2); // Desktop + Mobile
    expect(screen.getAllByRole('button', { name: /benefits/i })).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: /contact/i })).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: /request demo/i })).toHaveLength(2);
  });

  it('scrolls to section when navigation link is clicked', () => {
    const mockScrollTo = jest.fn();
    window.scrollTo = mockScrollTo;

    // Mock getElementById
    const mockElement = { scrollIntoView: jest.fn() };
    jest.spyOn(document, 'getElementById').mockReturnValue(mockElement as any);

    const mockSetIsMenuOpen = jest.fn();
    render(<Navigation isMenuOpen={false} setIsMenuOpen={mockSetIsMenuOpen} />);

    // Use getAllByRole and get the first instance (desktop navigation)
    const featuresLinks = screen.getAllByRole('button', { name: /features/i });
    fireEvent.click(featuresLinks[0]);

    expect(document.getElementById).toHaveBeenCalledWith('features');
    expect(mockElement.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth' });
    expect(mockSetIsMenuOpen).toHaveBeenCalledWith(false);
  });

  it('has proper ARIA attributes for accessibility', () => {
    render(<Navigation isMenuOpen={false} setIsMenuOpen={jest.fn()} />);

    const menuButton = screen.getByRole('button', { name: /toggle navigation menu/i });
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    expect(menuButton).toHaveAttribute('aria-controls', 'mobile-menu');
  });

  it('updates aria-expanded when menu state changes', () => {
    const { rerender } = render(
      <Navigation isMenuOpen={false} setIsMenuOpen={jest.fn()} />
    );

    const menuButton = screen.getByRole('button', { name: /toggle navigation menu/i });
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');

    rerender(<Navigation isMenuOpen={true} setIsMenuOpen={jest.fn()} />);
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
  });
});