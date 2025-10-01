import { ApiClient } from '../utils/api-client';
import { MediaFile, MediaCategory } from '@/types/ticket';

export class FileService {
  private static readonly BASE_URL = process.env.NEXT_PUBLIC_FILE_SERVICE_URL || 'http://localhost:3003';

  static async uploadFile(
    file: File,
    category: MediaCategory = MediaCategory.ISSUE_PHOTO,
    ticketId?: string,
    metadata?: Record<string, any>
  ): Promise<ApiResponse<{ file: MediaFile }>> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);
    if (ticketId) formData.append('ticketId', ticketId);
    if (metadata) formData.append('metadata', JSON.stringify(metadata));

    const response = await fetch(`${this.BASE_URL}/files/upload`, {
      method: 'POST',
      body: formData,
      headers: ApiClient.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  static async uploadMultipleFiles(
    files: File[],
    category: MediaCategory = MediaCategory.ISSUE_PHOTO,
    ticketId?: string,
    metadata?: Record<string, any>
  ): Promise<ApiResponse<{ files: MediaFile[]; summary: any }>> {
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    formData.append('category', category);
    if (ticketId) formData.append('ticketId', ticketId);
    if (metadata) formData.append('metadata', JSON.stringify(metadata));

    const response = await fetch(`${this.BASE_URL}/files/upload-multiple`, {
      method: 'POST',
      body: formData,
      headers: ApiClient.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  static async getFile(id: string): Promise<ApiResponse<{ file: MediaFile }>> {
    return ApiClient.request<ApiResponse<{ file: MediaFile }>>(`${this.BASE_URL}/files/${id}`);
  }

  static async getFilesByTicket(ticketId: string): Promise<ApiResponse<{ files: MediaFile[]; total: number }>> {
    return ApiClient.request<ApiResponse<{ files: MediaFile[]; total: number }>>(`${this.BASE_URL}/files/ticket/${ticketId}`);
  }

  static async deleteFile(id: string): Promise<ApiResponse<void>> {
    return ApiClient.request<ApiResponse<void>>(`${this.BASE_URL}/files/${id}`, {
      method: 'DELETE',
    });
  }

  static async downloadFile(id: string): Promise<Blob> {
    const response = await fetch(`${this.BASE_URL}/files/${id}/download`, {
      headers: ApiClient.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.blob();
  }

  static getFileUrl(id: string): string {
    return `${this.BASE_URL}/files/${id}/view`;
  }

  static validateFile(file: File): { isValid: boolean; error?: string } {
    // Check file size (10MB max)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return { isValid: false, error: 'File size must be less than 10MB' };
    }

    // Check file type
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'video/mp4',
      'video/quicktime',
      'application/pdf',
    ];

    if (!allowedTypes.includes(file.type)) {
      return { isValid: false, error: 'File type not supported. Please upload JPEG, PNG, MP4, MOV, or PDF files.' };
    }

    return { isValid: true };
  }
}