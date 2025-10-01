import { BeforeAfterMediaService, MediaFile, BeforeAfterMediaSummary } from '@/lib/services/beforeAfterMedia.service';
import axios from 'axios';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// Mock apiClient
jest.mock('@/lib/utils/api-client', () => ({
  apiClient: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
    defaults: {
      baseURL: 'http://localhost:3000/api',
    },
  },
}));

const { apiClient } = require('@/lib/utils/api-client');

describe('BeforeAfterMediaService', () => {
  let service: BeforeAfterMediaService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new BeforeAfterMediaService();
  });

  describe('getBeforeMedia', () => {
    const ticketId = 'ticket-123';
    const mockResponse = {
      data: {
        data: {
          files: [
            {
              id: 'file-1',
              originalFilename: 'before-image.jpg',
              fileSize: 1024000,
              mimeType: 'image/jpeg',
              category: 'BEFORE_PHOTO',
              cdnUrl: 'https://cdn.example.com/before-image.jpg',
              createdAt: '2024-01-15T10:30:00Z',
            },
          ],
          total: 1,
        },
      },
    };

    it('should successfully get before media files', async () => {
      (apiClient.get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await service.getBeforeMedia(ticketId);

      expect(result).toEqual({
        files: mockResponse.data.data.files,
        total: mockResponse.data.data.total,
      });
      expect(apiClient.get).toHaveBeenCalledWith(`/api/tickets/${ticketId}/media/before`);
    });

    it('should handle API errors gracefully', async () => {
      const error = new Error('Network error');
      (apiClient.get as jest.Mock).mockRejectedValue(error);

      await expect(service.getBeforeMedia(ticketId)).rejects.toThrow(error);
      expect(apiClient.get).toHaveBeenCalledWith(`/api/tickets/${ticketId}/media/before`);
    });
  });

  describe('getAfterMedia', () => {
    const ticketId = 'ticket-123';
    const mockResponse = {
      data: {
        data: {
          files: [
            {
              id: 'file-2',
              originalFilename: 'after-image.jpg',
              fileSize: 1024000,
              mimeType: 'image/jpeg',
              category: 'AFTER_PHOTO',
              cdnUrl: 'https://cdn.example.com/after-image.jpg',
              createdAt: '2024-01-15T11:30:00Z',
            },
          ],
          total: 1,
        },
      },
    };

    it('should successfully get after media files', async () => {
      (apiClient.get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await service.getAfterMedia(ticketId);

      expect(result).toEqual({
        files: mockResponse.data.data.files,
        total: mockResponse.data.data.total,
      });
      expect(apiClient.get).toHaveBeenCalledWith(`/api/tickets/${ticketId}/media/after`);
    });

    it('should handle API errors gracefully', async () => {
      const error = new Error('Network error');
      (apiClient.get as jest.Mock).mockRejectedValue(error);

      await expect(service.getAfterMedia(ticketId)).rejects.toThrow(error);
    });
  });

  describe('getBeforeAfterSummary', () => {
    const ticketId = 'ticket-123';
    const mockResponse = {
      data: {
        data: {
          beforeCount: 2,
          afterCount: 1,
          beforeFiles: [
            {
              id: 'file-1',
              originalFilename: 'before1.jpg',
              fileSize: 1024000,
              mimeType: 'image/jpeg',
              category: 'BEFORE_PHOTO',
              createdAt: '2024-01-15T10:30:00Z',
            },
            {
              id: 'file-2',
              originalFilename: 'before2.jpg',
              fileSize: 1024000,
              mimeType: 'image/jpeg',
              category: 'BEFORE_PHOTO',
              createdAt: '2024-01-15T10:31:00Z',
            },
          ],
          afterFiles: [
            {
              id: 'file-3',
              originalFilename: 'after.jpg',
              fileSize: 1024000,
              mimeType: 'image/jpeg',
              category: 'AFTER_PHOTO',
              createdAt: '2024-01-15T11:30:00Z',
            },
          ],
          hasCompleteBeforeAfter: true,
          storageStats: {
            totalSize: 3072000,
            beforeSize: 2048000,
            afterSize: 1024000,
            fileCount: 3,
          },
        },
      },
    };

    it('should successfully get before/after summary', async () => {
      (apiClient.get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await service.getBeforeAfterSummary(ticketId);

      expect(result).toEqual(mockResponse.data.data);
      expect(apiClient.get).toHaveBeenCalledWith(`/api/tickets/${ticketId}/media/before-after-summary`);
    });

    it('should handle API errors gracefully', async () => {
      const error = new Error('Network error');
      (apiClient.get as jest.Mock).mockRejectedValue(error);

      await expect(service.getBeforeAfterSummary(ticketId)).rejects.toThrow(error);
    });
  });

  describe('uploadBeforeMedia', () => {
    const ticketId = 'ticket-123';
    const file = new File(['test'], 'before-image.jpg', { type: 'image/jpeg' });
    const metadata = { description: 'Before work photo' };
    const mockResponse = {
      data: {
        success: true,
        data: {
          id: 'new-file-1',
          originalFilename: 'before-image.jpg',
          fileSize: 1024000,
          mimeType: 'image/jpeg',
          category: 'BEFORE_PHOTO',
          cdnUrl: 'https://cdn.example.com/before-image.jpg',
          createdAt: '2024-01-15T10:30:00Z',
        },
        message: 'Before media uploaded successfully',
      },
    };

    it('should successfully upload before media', async () => {
      (apiClient.post as jest.Mock).mockResolvedValue(mockResponse);

      const result = await service.uploadBeforeMedia(ticketId, file, metadata);

      expect(result).toEqual({
        success: true,
        data: mockResponse.data.data,
        message: 'Before media uploaded successfully',
      });
      expect(apiClient.post).toHaveBeenCalledWith(
        `/files/ticket/${ticketId}/media/before`,
        expect.any(FormData),
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
    });

    it('should handle upload errors gracefully', async () => {
      const error = {
        response: {
          data: {
            message: 'Upload failed',
          },
        },
      };
      (apiClient.post as jest.Mock).mockRejectedValue(error);

      const result = await service.uploadBeforeMedia(ticketId, file, metadata);

      expect(result).toEqual({
        success: false,
        message: 'Upload failed',
      });
    });
  });

  describe('uploadAfterMedia', () => {
    const ticketId = 'ticket-123';
    const file = new File(['test'], 'after-image.jpg', { type: 'image/jpeg' });
    const mockResponse = {
      data: {
        success: true,
        data: {
          id: 'new-file-2',
          originalFilename: 'after-image.jpg',
          fileSize: 1024000,
          mimeType: 'image/jpeg',
          category: 'AFTER_PHOTO',
          cdnUrl: 'https://cdn.example.com/after-image.jpg',
          createdAt: '2024-01-15T11:30:00Z',
        },
        message: 'After media uploaded successfully',
      },
    };

    it('should successfully upload after media', async () => {
      (apiClient.post as jest.Mock).mockResolvedValue(mockResponse);

      const result = await service.uploadAfterMedia(ticketId, file);

      expect(result).toEqual({
        success: true,
        data: mockResponse.data.data,
        message: 'After media uploaded successfully',
      });
      expect(apiClient.post).toHaveBeenCalledWith(
        `/files/ticket/${ticketId}/media/after`,
        expect.any(FormData),
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
    });
  });

  describe('associateBeforeAfterMedia', () => {
    const ticketId = 'ticket-123';
    const mediaFileIds = ['file-1', 'file-2'];
    const mockResponse = {
      data: {
        success: true,
        data: [
          {
            id: 'file-1',
            originalFilename: 'image1.jpg',
            category: 'BEFORE_PHOTO',
          },
          {
            id: 'file-2',
            originalFilename: 'image2.jpg',
            category: 'BEFORE_PHOTO',
          },
        ],
        message: 'Media associated successfully',
      },
    };

    it('should successfully associate before media', async () => {
      (apiClient.post as jest.Mock).mockResolvedValue(mockResponse);

      const result = await service.associateBeforeAfterMedia(ticketId, mediaFileIds, 'before');

      expect(result).toEqual({
        success: true,
        data: mockResponse.data.data,
        message: 'Media associated successfully',
      });
      expect(apiClient.post).toHaveBeenCalledWith(
        `/api/tickets/${ticketId}/media/before/associate`,
        {
          mediaFileIds,
        }
      );
    });

    it('should handle association errors gracefully', async () => {
      const error = {
        response: {
          data: {
            message: 'Association failed',
            data: {
              errors: ['File not found', 'Access denied'],
            },
          },
        },
      };
      (apiClient.post as jest.Mock).mockRejectedValue(error);

      const result = await service.associateBeforeAfterMedia(ticketId, mediaFileIds, 'before');

      expect(result).toEqual({
        success: false,
        message: 'Association failed',
        errors: ['File not found', 'Access denied'],
      });
    });
  });

  describe('updateMediaMetadata', () => {
    const ticketId = 'ticket-123';
    const mediaFileId = 'file-1';
    const metadata = { width: 1920, height: 1080, description: 'Updated description' };
    const mockResponse = {
      data: {
        success: true,
        data: {
          id: mediaFileId,
          metadata: {
            ...metadata,
            updatedAt: '2024-01-15T12:00:00Z',
            updatedBy: 'user-123',
          },
        },
        message: 'Metadata updated successfully',
      },
    };

    it('should successfully update media metadata', async () => {
      (apiClient.put as jest.Mock).mockResolvedValue(mockResponse);

      const result = await service.updateMediaMetadata(ticketId, mediaFileId, metadata);

      expect(result).toEqual({
        success: true,
        message: 'Metadata updated successfully',
      });
      expect(apiClient.put).toHaveBeenCalledWith(
        `/api/tickets/${ticketId}/media/${mediaFileId}/metadata`,
        {
          metadata,
        }
      );
    });

    it('should handle metadata update errors gracefully', async () => {
      const error = {
        response: {
          data: {
            message: 'Update failed',
            data: {
              errors: ['File not found'],
            },
          },
        },
      };
      (apiClient.put as jest.Mock).mockRejectedValue(error);

      const result = await service.updateMediaMetadata(ticketId, mediaFileId, metadata);

      expect(result).toEqual({
        success: false,
        message: 'Update failed',
        errors: ['File not found'],
      });
    });
  });

  describe('validateBeforeAfterUpload', () => {
    const createMockFileList = (files: Array<{ type: string; size: number }>) => {
      const fileList = {
        length: files.length,
        item: (index: number) => ({
          type: files[index]?.type || '',
          size: files[index]?.size || 0,
        }),
      } as unknown as FileList;
      return fileList;
    };

    it('should validate successful before media upload', () => {
      const files = createMockFileList([
        { type: 'image/jpeg', size: 1024000 }, // 1MB
        { type: 'image/png', size: 2048000 }, // 2MB
      ]);

      const result = service.validateBeforeAfterUpload(files, 'before');

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject empty file list', () => {
      const files = createMockFileList([]);

      const result = service.validateBeforeAfterUpload(files, 'before');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Please select at least one file to upload');
    });

    it('should reject after media when no before media exists', () => {
      const files = createMockFileList([
        { type: 'image/jpeg', size: 1024000 },
      ]);

      const result = service.validateBeforeAfterUpload(files, 'after', 0);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Please upload before media first');
    });

    it('should reject unsupported file types', () => {
      const files = createMockFileList([
        { type: 'image/jpeg', size: 1024000 },
        { type: 'text/plain', size: 1024 }, // Unsupported
      ]);

      const result = service.validateBeforeAfterUpload(files, 'before');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Only JPEG, PNG, GIF images and MP4, MPEG, QuickTime videos are allowed');
    });

    it('should reject oversized image files', () => {
      const files = createMockFileList([
        { type: 'image/jpeg', size: 15 * 1024 * 1024 }, // 15MB (over 10MB limit)
      ]);

      const result = service.validateBeforeAfterUpload(files, 'before');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Image files must be smaller than 10MB and video files smaller than 50MB');
    });

    it('should reject oversized video files', () => {
      const files = createMockFileList([
        { type: 'video/mp4', size: 60 * 1024 * 1024 }, // 60MB (over 50MB limit)
      ]);

      const result = service.validateBeforeAfterUpload(files, 'after', 1);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Image files must be smaller than 10MB and video files smaller than 50MB');
    });

    it('should reject too many files', () => {
      const files = Array(15).fill(null).map(() => ({ type: 'image/jpeg', size: 1024000 }));
      const fileList = createMockFileList(files);

      const result = service.validateBeforeAfterUpload(fileList, 'before');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Maximum 10 files allowed per upload');
    });
  });

  describe('utility methods', () => {
    it('should format file size correctly', () => {
      expect(service.formatFileSize(0)).toBe('0 Bytes');
      expect(service.formatFileSize(1024)).toBe('1.00 KB');
      expect(service.formatFileSize(1048576)).toBe('1.00 MB');
      expect(service.formatFileSize(1073741824)).toBe('1.00 GB');
    });

    it('should format duration correctly', () => {
      expect(service.formatDuration(0)).toBe('0:00');
      expect(service.formatDuration(30)).toBe('0:30');
      expect(service.formatDuration(90)).toBe('1:30');
      expect(service.formatDuration(3661)).toBe('61:01');
    });

    it('should get media type display name', () => {
      expect(service.getMediaTypeName('BEFORE_PHOTO')).toBe('Before Photo');
      expect(service.getMediaTypeName('AFTER_VIDEO')).toBe('After Video');
      expect(service.getMediaTypeName('ISSUE_PHOTO')).toBe('Issue Photo');
    });

    it('should check if media file is image', () => {
      const imageFile: MediaFile = {
        id: 'file-1',
        originalFilename: 'image.jpg',
        fileSize: 1024000,
        mimeType: 'image/jpeg',
        category: 'BEFORE_PHOTO',
        createdAt: '2024-01-15T10:30:00Z',
      };

      const videoFile: MediaFile = {
        id: 'file-2',
        originalFilename: 'video.mp4',
        fileSize: 1024000,
        mimeType: 'video/mp4',
        category: 'BEFORE_VIDEO',
        createdAt: '2024-01-15T10:30:00Z',
      };

      expect(service.isImage(imageFile)).toBe(true);
      expect(service.isImage(videoFile)).toBe(false);
    });

    it('should check if media file is video', () => {
      const imageFile: MediaFile = {
        id: 'file-1',
        originalFilename: 'image.jpg',
        fileSize: 1024000,
        mimeType: 'image/jpeg',
        category: 'BEFORE_PHOTO',
        createdAt: '2024-01-15T10:30:00Z',
      };

      const videoFile: MediaFile = {
        id: 'file-2',
        originalFilename: 'video.mp4',
        fileSize: 1024000,
        mimeType: 'video/mp4',
        category: 'BEFORE_VIDEO',
        createdAt: '2024-01-15T10:30:00Z',
      };

      expect(service.isVideo(imageFile)).toBe(false);
      expect(service.isVideo(videoFile)).toBe(true);
    });

    it('should get media download URL', () => {
      const mediaFile: MediaFile = {
        id: 'file-1',
        originalFilename: 'image.jpg',
        fileSize: 1024000,
        mimeType: 'image/jpeg',
        category: 'BEFORE_PHOTO',
        cdnUrl: 'https://cdn.example.com/image.jpg',
        createdAt: '2024-01-15T10:30:00Z',
      };

      const url = service.getMediaDownloadUrl(mediaFile);
      expect(url).toBe('http://localhost:3000/api/files/file-1/download');
    });

    it('should get media view URL', () => {
      const mediaFile: MediaFile = {
        id: 'file-1',
        originalFilename: 'image.jpg',
        fileSize: 1024000,
        mimeType: 'image/jpeg',
        category: 'BEFORE_PHOTO',
        storagePath: '/uploads/image.jpg',
        createdAt: '2024-01-15T10:30:00Z',
      };

      const url = service.getMediaViewUrl(mediaFile);
      expect(url).toBe('http://localhost:3000/api/files/file-1/view');
    });
  });
});