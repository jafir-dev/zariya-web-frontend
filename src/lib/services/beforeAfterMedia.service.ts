import { apiClient } from '../utils/api-client';

export interface MediaFile {
  id: string;
  originalFilename: string;
  fileSize: number;
  mimeType: string;
  category: string;
  cdnUrl?: string;
  storagePath?: string;
  metadata?: {
    width?: number;
    height?: number;
    duration?: number;
    thumbnail?: string;
    uploadTime?: string;
  };
  createdAt: string;
}

export interface BeforeAfterMediaSummary {
  beforeCount: number;
  afterCount: number;
  beforeFiles: MediaFile[];
  afterFiles: MediaFile[];
  hasCompleteBeforeAfter: boolean;
}

export class BeforeAfterMediaService {
  private readonly baseUrl = '/api/tickets';

  /**
   * Get before media files for a ticket
   */
  async getBeforeMedia(ticketId: string): Promise<{ files: MediaFile[]; total: number }> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/${ticketId}/media/before`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching before media:', error);
      throw error;
    }
  }

  /**
   * Get after media files for a ticket
   */
  async getAfterMedia(ticketId: string): Promise<{ files: MediaFile[]; total: number }> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/${ticketId}/media/after`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching after media:', error);
      throw error;
    }
  }

  /**
   * Get before/after media summary for a ticket
   */
  async getBeforeAfterSummary(ticketId: string): Promise<BeforeAfterMediaSummary> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/${ticketId}/media/before-after-summary`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching before/after summary:', error);
      throw error;
    }
  }

  /**
   * Upload before/after media files
   */
  async uploadBeforeAfterMedia(
    ticketId: string,
    formData: FormData
  ): Promise<{ success: boolean; data?: any; message: string }> {
    try {
      const response = await apiClient.post(`/files/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return {
        success: true,
        data: response.data.data,
        message: 'Media uploaded successfully',
      };
    } catch (error) {
      console.error('Error uploading before/after media:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to upload media',
      };
    }
  }

  /**
   * Upload before media using dedicated endpoint
   */
  async uploadBeforeMedia(
    ticketId: string,
    file: File,
    metadata?: any
  ): Promise<{ success: boolean; data?: MediaFile; message: string }> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', 'BEFORE_PHOTO');
      formData.append('ticketId', ticketId);
      if (metadata) {
        formData.append('metadata', JSON.stringify(metadata));
      }

      const response = await apiClient.post(
        `/files/ticket/${ticketId}/media/before`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      return {
        success: true,
        data: response.data.data,
        message: 'Before media uploaded successfully',
      };
    } catch (error) {
      console.error('Error uploading before media:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to upload before media',
      };
    }
  }

  /**
   * Upload after media using dedicated endpoint
   */
  async uploadAfterMedia(
    ticketId: string,
    file: File,
    metadata?: any
  ): Promise<{ success: boolean; data?: MediaFile; message: string }> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', 'AFTER_PHOTO');
      formData.append('ticketId', ticketId);
      if (metadata) {
        formData.append('metadata', JSON.stringify(metadata));
      }

      const response = await apiClient.post(
        `/files/ticket/${ticketId}/media/after`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      return {
        success: true,
        data: response.data.data,
        message: 'After media uploaded successfully',
      };
    } catch (error) {
      console.error('Error uploading after media:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to upload after media',
      };
    }
  }

  /**
   * Associate existing media files as before/after media
   */
  async associateBeforeAfterMedia(
    ticketId: string,
    mediaFileIds: string[],
    mediaType: 'before' | 'after'
  ): Promise<{ success: boolean; data?: any; message: string; errors?: string[] }> {
    try {
      const response = await apiClient.post(
        `${this.baseUrl}/${ticketId}/media/${mediaType}/associate`,
        {
          mediaFileIds,
        }
      );

      return {
        success: true,
        data: response.data.data,
        message: response.data.message || 'Media associated successfully',
      };
    } catch (error) {
      console.error(`Error associating ${mediaType} media:`, error);
      return {
        success: false,
        message: error.response?.data?.message || `Failed to associate ${mediaType} media`,
        errors: error.response?.data?.data?.errors || [],
      };
    }
  }

  /**
   * Update before/after media metadata
   */
  async updateMediaMetadata(
    ticketId: string,
    mediaFileId: string,
    metadata: any
  ): Promise<{ success: boolean; message: string; errors?: string[] }> {
    try {
      const response = await apiClient.put(
        `${this.baseUrl}/${ticketId}/media/${mediaFileId}/metadata`,
        {
          metadata,
        }
      );

      return {
        success: true,
        message: response.data.message || 'Metadata updated successfully',
      };
    } catch (error) {
      console.error('Error updating media metadata:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update metadata',
        errors: error.response?.data?.data?.errors || [],
      };
    }
  }

  /**
   * Get media file download URL
   */
  getMediaDownloadUrl(mediaFile: MediaFile): string {
    return `${apiClient.defaults.baseURL}/files/${mediaFile.id}/download`;
  }

  /**
   * Get media file view URL
   */
  getMediaViewUrl(mediaFile: MediaFile): string {
    return `${apiClient.defaults.baseURL}/files/${mediaFile.id}/view`;
  }

  /**
   * Validate before uploading before/after media
   */
  validateBeforeAfterUpload(
    files: FileList,
    mediaType: 'before' | 'after',
    existingBeforeCount: number = 0
  ): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Check if files are provided
    if (files.length === 0) {
      errors.push('Please select at least one file to upload');
      return { isValid: false, errors };
    }

    // For after media, check if before media exists
    if (mediaType === 'after' && existingBeforeCount === 0) {
      errors.push('Please upload before media first');
    }

    // Validate file types
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'video/mp4', 'video/mpeg', 'video/quicktime'];
    const invalidFiles = Array.from(files).filter(file => !allowedTypes.includes(file.type));

    if (invalidFiles.length > 0) {
      errors.push('Only JPEG, PNG, GIF images and MP4, MPEG, QuickTime videos are allowed');
    }

    // Validate file sizes
    const maxImageSize = 10 * 1024 * 1024; // 10MB
    const maxVideoSize = 50 * 1024 * 1024; // 50MB

    const oversizedFiles = Array.from(files).filter(file => {
      if (file.type.startsWith('image/')) {
        return file.size > maxImageSize;
      } else if (file.type.startsWith('video/')) {
        return file.size > maxVideoSize;
      }
      return false;
    });

    if (oversizedFiles.length > 0) {
      errors.push('Image files must be smaller than 10MB and video files smaller than 50MB');
    }

    // Check maximum number of files
    const maxFiles = 10;
    if (files.length > maxFiles) {
      errors.push(`Maximum ${maxFiles} files allowed per upload`);
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Format file size for display
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Format duration for display
   */
  formatDuration(seconds?: number): string {
    if (!seconds) return '';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  /**
   * Get media type display name
   */
  getMediaTypeName(category: string): string {
    return category.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  }

  /**
   * Check if media file is an image
   */
  isImage(mediaFile: MediaFile): boolean {
    return mediaFile.mimeType?.startsWith('image/') ?? false;
  }

  /**
   * Check if media file is a video
   */
  isVideo(mediaFile: MediaFile): boolean {
    return mediaFile.mimeType?.startsWith('video/') ?? false;
  }
}

// Export singleton instance
export const beforeAfterMediaService = new BeforeAfterMediaService();