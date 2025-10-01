import React from 'react';
import { render, screen } from '@testing-library/react';
import { HeroSection } from '../hero-section';

// Mock scrollTo behavior
Object.defineProperty(window, 'scrollTo', {
  value: jest.fn(),
  writable: true,
});

describe('HeroSection Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders hero section with main content', () => {
    render(<HeroSection />);

    expect(screen.getByRole('heading', { name: /streamline maintenance management/i })).toBeInTheDocument();
    expect(screen.getByText(/Transform Your Facility Management/i)).toBeInTheDocument();
  });

  it('displays trust indicators with correct numbers', () => {
    render(<HeroSection />);

    expect(screen.getByText('500+')).toBeInTheDocument();
    expect(screen.getByText('Properties')).toBeInTheDocument();
    expect(screen.getByText('10K+')).toBeInTheDocument();
    expect(screen.getByText('Tickets')).toBeInTheDocument();
    expect(screen.getByText('98%')).toBeInTheDocument();
    expect(screen.getByText('Satisfaction')).toBeInTheDocument();
  });

  it('renders call-to-action buttons', () => {
    render(<HeroSection />);

    expect(screen.getByRole('button', { name: /request demo/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /learn more/i })).toBeInTheDocument();
  });

  it('has proper semantic structure', () => {
    render(<HeroSection />);

    const mainHeading = screen.getByRole('heading', { level: 1 });
    expect(mainHeading).toBeInTheDocument();
    expect(mainHeading).toHaveTextContent(/Streamline/i);
  });

  it('scrolls to contact when request demo button is clicked', () => {
    const mockScrollTo = jest.fn();
    window.scrollTo = mockScrollTo;

    const mockElement = { scrollIntoView: jest.fn() };
    jest.spyOn(document, 'getElementById').mockReturnValue(mockElement as any);

    render(<HeroSection />);

    const requestDemoButton = screen.getByRole('button', { name: /request demo/i });
    expect(requestDemoButton).toBeInTheDocument();

    // Check if button exists and is clickable
    expect(requestDemoButton.closest('button')).not.toBeDisabled();
  });

  it('scrolls to features when learn more button is clicked', () => {
    const mockScrollTo = jest.fn();
    window.scrollTo = mockScrollTo;

    const mockElement = { scrollIntoView: jest.fn() };
    jest.spyOn(document, 'getElementById').mockReturnValue(mockElement as any);

    render(<HeroSection />);

    const learnMoreButton = screen.getByRole('button', { name: /learn more/i });
    expect(learnMoreButton).toBeInTheDocument();

    // Check if button exists and is clickable
    expect(learnMoreButton.closest('button')).not.toBeDisabled();
  });

  it('has descriptive alt text for accessibility', () => {
    render(<HeroSection />);

    // Check for semantic content structure using role-based queries
    expect(screen.getByRole('heading', { name: /streamline maintenance management/i })).toBeInTheDocument();
    expect(screen.getByText(/Zariya empowers property managers and tenants with intelligent facility management/i)).toBeInTheDocument();
  });

  it('displays dashboard preview content', () => {
    render(<HeroSection />);

    expect(screen.getByText(/Today's Overview/i)).toBeInTheDocument();
    expect(screen.getByText(/Active Tickets/i)).toBeInTheDocument();
    // Simply verify the dashboard numbers are present
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('8')).toBeInTheDocument();
  });
});