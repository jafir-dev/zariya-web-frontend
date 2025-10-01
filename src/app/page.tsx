import { Metadata } from 'next';
import { LandingPage } from '@/components/landing/landing-page';

export const metadata: Metadata = {
  title: 'Zariya - Intelligent Facility Management Platform',
  description: 'Streamline your facility management with Zariya\'s intelligent platform. Handle maintenance requests, track tickets, and manage properties efficiently.',
  keywords: ['facility management', 'maintenance tracking', 'property management', 'tenant requests', 'facility software'],
  authors: [{ name: 'Zariya Team' }],
  creator: 'Zariya',
  publisher: 'Zariya',
  robots: 'index, follow',
  openGraph: {
    title: 'Zariya - Intelligent Facility Management Platform',
    description: 'Streamline your facility management with Zariya\'s intelligent platform. Handle maintenance requests, track tickets, and manage properties efficiently.',
    type: 'website',
    locale: 'en_US',
    url: 'https://zariya.com',
    siteName: 'Zariya',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Zariya - Intelligent Facility Management Platform',
    description: 'Streamline your facility management with Zariya\'s intelligent platform.',
    creator: '@zariya',
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
  },
};

export default function Home() {
  return <LandingPage />;
}
