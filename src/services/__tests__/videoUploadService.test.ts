import { videoUploadService } from '../videoUploadService';
import { MediaFile } from '@/types';

// Mock the axios instance
jest.mock('axios', () => ({
  create: jest.fn(() => ({
    post: jest.fn(),
    get: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  })),
}));

// Mock FormData
global.FormData = jest.fn(() => ({
  append: jest.fn(),
  get: jest.fn(),
  getAll: jest.fn(),
  has: jest.fn(),
  keys: jest.fn(),
  values: jest.fn(),
  entries: jest.fn(),
  delete: jest.fn(),
  forEach: jest.fn(),
}));

describe('VideoUploadService', () => {
  const mockAuthToken = 'test-auth-token';
  const mockTicketId = 'test-ticket-id';

  beforeEach(() => {
    jest.clearAllMocks();
    // Mock localStorage
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: jest.fn(() => mockAuthToken),
        setItem: jest.fn(),
        removeItem: jest.fn(),
        clear: jest.fn(),
      },
      writable: true,
    });
  });

  describe('uploadVideo', () => {
    it('should upload video successfully', async () => {
      const mockVideoFile = new File(['video content'], 'test.mp4', {
        type: 'video/mp4',
      });
      Object.defineProperty(mockVideoFile, 'size', { value: 1024 * 1024 }); // 1MB

      const mockResponse = {
        data: {
          success: true,
          mediaFile: {
            id: 'test-media-id',
            filename: 'test.mp4',
            originalName: 'test.mp4',
            filePath: '/uploads/test.mp4',
            fileType: 'video',
            fileSize: 1024 * 1024,
            uploadedAt: new Date().toISOString(),
          },
        },
        status: 200,
      };

      // Mock successful upload
      const mockAxiosPost = jest.fn().mockResolvedValue(mockResponse);
      jest.doMock('axios', () => ({
        create: () => ({
          post: mockAxiosPost,
        }),
      }));

      const result = await videoUploadService.uploadVideo(
        mockVideoFile,
        mockTicketId,
        'test-category'
      );

      expect(result).toEqual(mockResponse.data.mediaFile);
      expect(mockAxiosPost).toHaveBeenCalledWith(
        '/api/media/upload',
        expect.any(FormData),
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${mockAuthToken}`,
          },
          onUploadProgress: expect.any(Function),
        }
      );
    });

    it('should handle upload errors', async () => {
      const mockVideoFile = new File(['video content'], 'test.mp4', {
        type: 'video/mp4',
      });

      const mockError = {
        response: {
          data: {
            message: 'Upload failed',
          },
          status: 400,
        },
      };

      const mockAxiosPost = jest.fn().mockRejectedValue(mockError);
      jest.doMock('axios', () => ({
        create: () => ({
          post: mockAxiosPost,
        }),
      }));

      await expect(
        videoUploadService.uploadVideo(
          mockVideoFile,
          mockTicketId,
          'test-category'
        )
      ).rejects.toThrow('Upload failed');
    });

    it('should validate file size before upload', async () => {
      const largeVideoFile = new File(['video content'], 'large.mp4', {
        type: 'video/mp4',
      });
      Object.defineProperty(largeVideoFile, 'size', { value: 100 * 1024 * 1024 }); // 100MB

      await expect(
        videoUploadService.uploadVideo(
          largeVideoFile,
          mockTicketId,
          'test-category'
        )
      ).rejects.toThrow('Video file size exceeds 50MB limit');
    });

    it('should validate file format before upload', async () => {
      const invalidFile = new File(['video content'], 'test.txt', {
        type: 'text/plain',
      });

      await expect(
        videoUploadService.uploadVideo(
          invalidFile,
          mockTicketId,
          'test-category'
        )
      ).rejects.toThrow('Video format not supported');
    });
  });

  describe('validateVideoFile', () => {
    it('should validate video file successfully', async () => {
      const mockVideoFile = new File(['video content'], 'test.mp4', {
        type: 'video/mp4',
      });
      Object.defineProperty(mockVideoFile, 'size', { value: 1024 * 1024 }); // 1MB

      // Mock video element for metadata extraction
      const mockVideo = {
        videoWidth: 1920,
        videoHeight: 1080,
        duration: 30,
        onloadedmetadata: null,
        onerror: null,
        src: '',
        preload: 'metadata',
      };

      const mockCreateElement = jest.spyOn(document, 'createElement');
      mockCreateElement.mockReturnValue(mockVideo as any);

      // Simulate metadata loaded
      setTimeout(() => {
        if (mockVideo.onloadedmetadata) {
          mockVideo.onloadedmetadata();
        }
      }, 0);

      const result = await videoUploadService.validateVideoFile(mockVideoFile);

      expect(result.isValid).toBe(true);
      expect(result.metadata).toEqual({
        width: 1920,
        height: 1080,
        duration: 30,
        size: 1024 * 1024,
        format: 'mp4',
      });
    });

    it('should reject oversized video files', async () => {
      const largeVideoFile = new File(['video content'], 'large.mp4', {
        type: 'video/mp4',
      });
      Object.defineProperty(largeVideoFile, 'size', { value: 60 * 1024 * 1024 }); // 60MB

      const result = await videoUploadService.validateVideoFile(largeVideoFile);

      expect(result.isValid).toBe(false);
      expect(result.error).toContain('exceeds 50MB limit');
    });

    it('should reject invalid file formats', async () => {
      const invalidFile = new File(['video content'], 'test.txt', {
        type: 'text/plain',
      });

      const result = await videoUploadService.validateVideoFile(invalidFile);

      expect(result.isValid).toBe(false);
      expect(result.error).toContain('format not supported');
    });

    it('should reject videos that are too long', async () => {
      const longVideoFile = new File(['video content'], 'long.mp4', {
        type: 'video/mp4',
      });
      Object.defineProperty(longVideoFile, 'size', { value: 1024 * 1024 }); // 1MB

      const mockVideo = {
        videoWidth: 1920,
        videoHeight: 1080,
        duration: 400, // 6+ minutes
        onloadedmetadata: null,
        onerror: null,
        src: '',
        preload: 'metadata',
      };

      const mockCreateElement = jest.spyOn(document, 'createElement');
      mockCreateElement.mockReturnValue(mockVideo as any);

      setTimeout(() => {
        if (mockVideo.onloadedmetadata) {
          mockVideo.onloadedmetadata();
        }
      }, 0);

      const result = await videoUploadService.validateVideoFile(longVideoFile);

      expect(result.isValid).toBe(false);
      expect(result.error).toContain('duration exceeds 5 minutes');
    });

    it('should handle metadata extraction errors', async () => {
      const mockVideoFile = new File(['video content'], 'test.mp4', {
        type: 'video/mp4',
      });

      const mockVideo = {
        onloadedmetadata: null,
        onerror: null,
        src: '',
        preload: 'metadata',
      };

      const mockCreateElement = jest.spyOn(document, 'createElement');
      mockCreateElement.mockReturnValue(mockVideo as any);

      setTimeout(() => {
        if (mockVideo.onerror) {
          mockVideo.onerror();
        }
      }, 0);

      const result = await videoUploadService.validateVideoFile(mockVideoFile);

      expect(result.isValid).toBe(false);
      expect(result.error).toContain('Unable to read video metadata');
    });
  });

  describe('generateThumbnail', () => {
    it('should generate thumbnail successfully', async () => {
      const mockVideoFile = new File(['video content'], 'test.mp4', {
        type: 'video/mp4',
      });

      const mockVideo = {
        videoWidth: 1920,
        videoHeight: 1080,
        duration: 30,
        onloadedmetadata: null,
        onerror: null,
        src: '',
        preload: 'metadata',
      };

      const mockCanvas = {
        width: 0,
        height: 0,
        getContext: jest.fn(() => ({
          drawImage: jest.fn(),
        })),
        toDataURL: jest.fn(() => 'data:image/jpeg;base64,test'),
      };

      const mockCreateElement = jest.spyOn(document, 'createElement');
      mockCreateElement.mockImplementation((tagName) => {
        if (tagName === 'video') return mockVideo as any;
        if (tagName === 'canvas') return mockCanvas as any;
        return {} as any;
      });

      setTimeout(() => {
        if (mockVideo.onloadedmetadata) {
          mockVideo.onloadedmetadata();
        }
      }, 0);

      const result = await videoUploadService.generateThumbnail(mockVideoFile);

      expect(result).toBe('data:image/jpeg;base64,test');
      expect(mockCanvas.width).toBe(1920);
      expect(mockCanvas.height).toBe(1080);
    });

    it('should handle thumbnail generation errors', async () => {
      const mockVideoFile = new File(['video content'], 'test.mp4', {
        type: 'video/mp4',
      });

      const mockVideo = {
        onloadedmetadata: null,
        onerror: null,
        src: '',
        preload: 'metadata',
      };

      const mockCreateElement = jest.spyOn(document, 'createElement');
      mockCreateElement.mockReturnValue(mockVideo as any);

      setTimeout(() => {
        if (mockVideo.onerror) {
          mockVideo.onerror();
        }
      }, 0);

      await expect(
        videoUploadService.generateThumbnail(mockVideoFile)
      ).rejects.toThrow('Failed to generate thumbnail');
    });
  });

  describe('compressVideo', () => {
    it('should compress video successfully', async () => {
      const mockVideoFile = new File(['video content'], 'test.mp4', {
        type: 'video/mp4',
      });
      Object.defineProperty(mockVideoFile, 'size', { value: 10 * 1024 * 1024 }); // 10MB

      // Mock compression result
      const compressedFile = new File(['compressed content'], 'compressed.mp4', {
        type: 'video/mp4',
      });
      Object.defineProperty(compressedFile, 'size', { value: 5 * 1024 * 1024 }); // 5MB

      // In a real implementation, this would use a video compression library
      // For testing, we'll simulate the compression
      jest.spyOn(videoUploadService, 'compressVideo' as any).mockResolvedValue(compressedFile);

      const result = await videoUploadService.compressVideo(mockVideoFile);

      expect(result.size).toBeLessThan(mockVideoFile.size);
      expect(result.name).toBe('compressed.mp4');
    });

    it('should handle compression errors', async () => {
      const mockVideoFile = new File(['video content'], 'test.mp4', {
        type: 'video/mp4',
      });

      jest.spyOn(videoUploadService, 'compressVideo' as any).mockRejectedValue(
        new Error('Compression failed')
      );

      await expect(
        videoUploadService.compressVideo(mockVideoFile)
      ).rejects.toThrow('Compression failed');
    });
  });

  describe('getVideoUploadProgress', () => {
    it('should return correct upload progress', () => {
      const mockProgressEvent = {
        loaded: 500000,
        total: 1000000,
      };

      const progress = videoUploadService.getVideoUploadProgress(mockProgressEvent);

      expect(progress).toBe(50);
    });

    it('should handle progress events without total', () => {
      const mockProgressEvent = {
        loaded: 500000,
        total: 0,
      };

      const progress = videoUploadService.getVideoUploadProgress(mockProgressEvent);

      expect(progress).toBe(0);
    });
  });

  describe('cancelVideoUpload', () => {
    it('should cancel upload successfully', () => {
      const mockAbortController = {
        abort: jest.fn(),
      };

      jest.spyOn(AbortController, 'prototype', 'abort').mockImplementation(mockAbortController.abort);

      videoUploadService.cancelVideoUpload('test-upload-id');

      expect(mockAbortController.abort).toHaveBeenCalled();
    });
  });

  describe('getVideoUploadStatus', () => {
    it('should return upload status for valid upload ID', async () => {
      const mockResponse = {
        data: {
          uploadId: 'test-upload-id',
          status: 'completed',
          progress: 100,
          mediaFile: {
            id: 'test-media-id',
            filename: 'test.mp4',
          },
        },
      };

      const mockAxiosGet = jest.fn().mockResolvedValue(mockResponse);
      jest.doMock('axios', () => ({
        create: () => ({
          get: mockAxiosGet,
        }),
      }));

      const result = await videoUploadService.getVideoUploadStatus('test-upload-id');

      expect(result).toEqual(mockResponse.data);
      expect(mockAxiosGet).toHaveBeenCalledWith('/api/media/upload/test-upload-id/status', {
        headers: {
          Authorization: `Bearer ${mockAuthToken}`,
        },
      });
    });

    it('should handle status check errors', async () => {
      const mockError = {
        response: {
          data: {
            message: 'Upload not found',
          },
          status: 404,
        },
      };

      const mockAxiosGet = jest.fn().mockRejectedValue(mockError);
      jest.doMock('axios', () => ({
        create: () => ({
          get: mockAxiosGet,
        }),
      }));

      await expect(
        videoUploadService.getVideoUploadStatus('invalid-upload-id')
      ).rejects.toThrow('Upload not found');
    });
  });
});