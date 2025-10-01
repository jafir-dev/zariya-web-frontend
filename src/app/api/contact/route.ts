import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { writeFile, readFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

// Enhanced rate limiting with file persistence (more production-ready than in-memory Map)
const RATE_LIMIT_CONFIG = {
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 5, // max 5 requests per minute per IP
  persistenceFile: 'rate-limit-store.json',
  cleanupInterval: 5 * 60 * 1000, // 5 minutes
};

function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');
  const clientIP = request.ip;

  // More robust IP extraction with validation
  if (forwarded) {
    const ips = forwarded.split(',').map(ip => ip.trim());
    for (const ip of ips) {
      if (isValidIP(ip)) return ip;
    }
  }

  if (realIP && isValidIP(realIP)) {
    return realIP;
  }

  if (clientIP && isValidIP(clientIP)) {
    return clientIP;
  }

  return 'unknown';
}

function isValidIP(ip: string): boolean {
  // Basic IP validation - in production use more robust validation
  const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
  const ipv6Regex = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;
  return ipv4Regex.test(ip) || ipv6Regex.test(ip);
}

// Enhanced rate limiting store with file persistence
interface RateLimitRecord {
  count: number;
  resetTime: number;
  lastAccessed: number;
}

interface RateLimitStore {
  [ip: string]: RateLimitRecord;
}

async function loadRateLimitStore(): Promise<RateLimitStore> {
  try {
    const dataDir = join(process.cwd(), 'tmp');
    const storeFile = join(dataDir, RATE_LIMIT_CONFIG.persistenceFile);

    if (!existsSync(storeFile)) {
      return {};
    }

    const data = await readFile(storeFile, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.warn('Failed to load rate limit store:', error);
    return {};
  }
}

async function saveRateLimitStore(store: RateLimitStore): Promise<void> {
  try {
    const dataDir = join(process.cwd(), 'tmp');
    const storeFile = join(dataDir, RATE_LIMIT_CONFIG.persistenceFile);

    // Ensure tmp directory exists
    if (!existsSync(dataDir)) {
      await mkdir(dataDir, { recursive: true });
    }

    await writeFile(storeFile, JSON.stringify(store, null, 2));
  } catch (error) {
    console.warn('Failed to save rate limit store:', error);
  }
}

function cleanupExpiredEntries(store: RateLimitStore): RateLimitStore {
  const now = Date.now();
  const cleanedStore: RateLimitStore = {};

  for (const [ip, record] of Object.entries(store)) {
    if (now <= record.resetTime) {
      cleanedStore[ip] = record;
    }
  }

  return cleanedStore;
}

async function isRateLimited(ip: string): Promise<boolean> {
  const now = Date.now();
  let store = await loadRateLimitStore();

  // Clean up expired entries
  store = cleanupExpiredEntries(store);

  const record = store[ip];

  if (!record) {
    // New IP - create record
    store[ip] = {
      count: 1,
      resetTime: now + RATE_LIMIT_CONFIG.windowMs,
      lastAccessed: now,
    };
    await saveRateLimitStore(store);
    return false;
  }

  // Update last accessed time
  record.lastAccessed = now;

  // Check if rate limit exceeded
  if (record.count >= RATE_LIMIT_CONFIG.maxRequests) {
    await saveRateLimitStore(store);
    return true;
  }

  // Increment count
  record.count++;
  await saveRateLimitStore(store);
  return false;
}

// Simple CSRF token validation (in production, use more secure implementation)
function validateCSRFToken(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');
  const host = request.headers.get('host');

  // Allow requests from same origin
  if (origin && new URL(origin).host === host) {
    return true;
  }

  // Allow requests from same host in referer
  if (referer && new URL(referer).host === host) {
    return true;
  }

  // For now, allow localhost during development
  if (host?.includes('localhost') || host?.includes('127.0.0.1')) {
    return true;
  }

  return false;
}

// Input validation and sanitization
function validateAndSanitizeData(data: any): { isValid: boolean; sanitizedData?: any; errors?: string[] } {
  const errors: string[] = [];

  // Validate name
  if (!data.name || typeof data.name !== 'string' || data.name.trim().length < 2) {
    errors.push('Valid name is required');
  } else if (data.name.trim().length > 100) {
    errors.push('Name must be less than 100 characters');
  }

  // Enhanced email validation
  if (!data.email || typeof data.email !== 'string') {
    errors.push('Valid email is required');
  } else {
    const email = data.email.trim();
    if (email.length > 255) {
      errors.push('Email must be less than 255 characters');
    } else if (!isValidEmail(email)) {
      errors.push('Valid email is required');
    }
  }

  // Validate company
  if (!data.company || typeof data.company !== 'string' || data.company.trim().length < 2) {
    errors.push('Valid company name is required');
  } else if (data.company.trim().length > 100) {
    errors.push('Company name must be less than 100 characters');
  }

  // Validate message
  if (!data.message || typeof data.message !== 'string') {
    errors.push('Message is required');
  } else {
    const message = data.message.trim();
    if (message.length < 10) {
      errors.push('Message must be at least 10 characters long');
    } else if (message.length > 2000) {
      errors.push('Message must be less than 2000 characters');
    }
  }

  if (errors.length > 0) {
    return { isValid: false, errors };
  }

  // Sanitize data with XSS prevention
  const sanitizedData = {
    name: sanitizeHtml(data.name.trim()),
    email: data.email.trim().toLowerCase(),
    company: sanitizeHtml(data.company.trim()),
    message: sanitizeHtml(data.message.trim()),
    requestType: data.requestType === 'demo' ? 'demo' : 'contact',
    timestamp: new Date().toISOString(),
    userAgent: sanitizeHtml(headers().get('user-agent') || 'unknown'),
    ip: getClientIP(new NextRequest('https://placeholder', { method: 'POST' })),
  };

  return { isValid: true, sanitizedData };
}

// Enhanced email validation
function isValidEmail(email: string): boolean {
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  return emailRegex.test(email) && email.includes('.') && email.split('.')[1].length >= 2;
}

// Basic HTML sanitization to prevent XSS
function sanitizeHtml(str: string): string {
  return str
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim();
}

// Send notification to notification service
async function sendToNotificationService(data: any): Promise<boolean> {
  try {
    // This would integrate with the existing notification service
    // For now, we'll simulate the integration

    console.log('Lead capture data:', {
      type: data.requestType,
      name: data.name,
      email: data.email,
      company: data.company,
      message: data.message.substring(0, 100) + '...',
      timestamp: data.timestamp,
      ip: data.ip,
    });

    // In production, this would make an API call to the notification service
    // const notificationResponse = await fetch(`${process.env.NOTIFICATION_SERVICE_URL}/api/leads`, {
    //   method: 'POST',
    //   headers: {
    //     'Content-Type': 'application/json',
    //     'Authorization': `Bearer ${process.env.NOTIFICATION_SERVICE_API_KEY}`,
    //   },
    //   body: JSON.stringify({
    //     type: 'lead_capture',
    //     data: data,
    //     recipients: ['sales@zariya.com', 'info@zariya.com'],
    //   }),
    // });

    // return notificationResponse.ok;

    return true; // Simulate success for now
  } catch (error) {
    console.error('Failed to send to notification service:', error);
    return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting check (now async with file persistence)
    const clientIP = getClientIP(request);
    if (await isRateLimited(clientIP)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    // CSRF protection
    if (!validateCSRFToken(request)) {
      return NextResponse.json(
        { error: 'Invalid request origin' },
        { status: 403 }
      );
    }

    const body = await request.json();

    // Validate and sanitize input
    const validation = validateAndSanitizeData(body);
    if (!validation.isValid) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.errors },
        { status: 400 }
      );
    }

    const sanitizedData = validation.sanitizedData!;

    // Send to notification service
    const notificationSent = await sendToNotificationService(sanitizedData);
    if (!notificationSent) {
      return NextResponse.json(
        { error: 'Failed to process your request. Please try again.' },
        { status: 500 }
      );
    }

    // Success response
    return NextResponse.json({
      message: 'Thank you for your inquiry! We will contact you within 24 hours.',
      id: `lead_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    });

  } catch (error) {
    console.error('Contact form submission error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}