import { VendorResponse, VendorProfile, VendorBusinessType, VendorSpecialization, VendorAssignmentResponse } from '@/shared/types/ticket';

export class VendorService {
  private static readonly BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

  static async getVendorProfile(userId: string): Promise<VendorProfile> {
    const response = await fetch(`${this.BASE_URL}/api/vendors/profile/${userId}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch vendor profile');
    }

    return response.json();
  }

  static async getApprovedVendors(): Promise<VendorResponse[]> {
    const response = await fetch(`${this.BASE_URL}/api/vendors/approved`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch approved vendors');
    }

    return response.json();
  }

  static async getVendorById(vendorId: string): Promise<VendorResponse> {
    const response = await fetch(`${this.BASE_URL}/api/vendors/${vendorId}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch vendor');
    }

    return response.json();
  }

  static async registerVendor(vendorData: {
    userId: string;
    companyName: string;
    businessType: VendorBusinessType;
    specializations: VendorSpecialization[];
    serviceAreas: string[];
    hourlyRate?: number;
    maxConcurrentJobs: number;
    emergencyService: boolean;
    weekendService: boolean;
    yearsInBusiness: number;
    employeeCount: number;
    description?: string;
    website?: string;
    phone?: string;
    email?: string;
  }): Promise<VendorProfile> {
    const response = await fetch(`${this.BASE_URL}/api/vendors/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify(vendorData),
    });

    if (!response.ok) {
      throw new Error('Failed to register vendor');
    }

    return response.json();
  }

  static async updateVendorProfile(userId: string, vendorData: Partial<VendorProfile>): Promise<VendorProfile> {
    const response = await fetch(`${this.BASE_URL}/api/vendors/profile/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify(vendorData),
    });

    if (!response.ok) {
      throw new Error('Failed to update vendor profile');
    }

    return response.json();
  }

  static async updateVendorAvailability(userId: string, availability: {
    isAvailable: boolean;
    maxConcurrentJobs: number;
  }): Promise<VendorProfile> {
    const response = await fetch(`${this.BASE_URL}/api/vendors/availability/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify(availability),
    });

    if (!response.ok) {
      throw new Error('Failed to update vendor availability');
    }

    return response.json();
  }

  static async getVendorAssignments(vendorId: string): Promise<VendorAssignmentResponse[]> {
    const response = await fetch(`${this.BASE_URL}/api/vendors/${vendorId}/assignments`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch vendor assignments');
    }

    return response.json();
  }

  static async acceptAssignment(assignmentId: string, vendorId: string): Promise<VendorAssignmentResponse> {
    const response = await fetch(`${this.BASE_URL}/api/vendors/assignments/${assignmentId}/accept`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({ vendorId }),
    });

    if (!response.ok) {
      throw new Error('Failed to accept assignment');
    }

    return response.json();
  }

  static async declineAssignment(assignmentId: string, vendorId: string, reason?: string): Promise<VendorAssignmentResponse> {
    const response = await fetch(`${this.BASE_URL}/api/vendors/assignments/${assignmentId}/decline`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({ vendorId, reason }),
    });

    if (!response.ok) {
      throw new Error('Failed to decline assignment');
    }

    return response.json();
  }

  static async completeAssignment(assignmentId: string, vendorId: string, completionNotes?: string): Promise<VendorAssignmentResponse> {
    const response = await fetch(`${this.BASE_URL}/api/vendors/assignments/${assignmentId}/complete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({ vendorId, completionNotes }),
    });

    if (!response.ok) {
      throw new Error('Failed to complete assignment');
    }

    return response.json();
  }
}