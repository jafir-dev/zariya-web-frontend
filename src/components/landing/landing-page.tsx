'use client';

import { useState, useEffect } from 'react';
import { HeroSection } from './hero-section';
import { FeaturesSection } from './features-section';
import { BenefitsSection } from './benefits-section';
import { ContactForm } from './contact-form';
import { Navigation } from './navigation';
import { Footer } from './footer';

export function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Keyboard navigation support
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Escape key closes mobile menu
      if (event.key === 'Escape' && isMenuOpen) {
        setIsMenuOpen(false);
      }

      // Tab key handling for accessibility
      if (event.key === 'Tab') {
        // Add focus styles for better keyboard navigation
        document.body.classList.add('keyboard-navigation');
      }
    };

    const handleMouseDown = () => {
      // Remove keyboard navigation styles when using mouse
      document.body.classList.remove('keyboard-navigation');
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, [isMenuOpen]);

  // Skip to main content link for accessibility
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .skip-link {
        position: absolute;
        top: -40px;
        left: 6px;
        background: #000;
        color: white;
        padding: 8px;
        text-decoration: none;
        z-index: 100;
        border-radius: 4px;
      }
      .skip-link:focus {
        top: 6px;
      }
      .keyboard-navigation *:focus {
        outline: 2px solid #3b82f6 !important;
        outline-offset: 2px !important;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Skip to main content link */}
      <a
        href="#main-content"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          const mainContent = document.getElementById('main-content');
          mainContent?.focus();
          mainContent?.scrollIntoView();
        }}
      >
        Skip to main content
      </a>

      <Navigation isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />
      <main id="main-content" tabIndex={-1} role="main">
        <HeroSection />
        <FeaturesSection />
        <BenefitsSection />
        <ContactForm />
      </main>
      <Footer />
    </div>
  );
}