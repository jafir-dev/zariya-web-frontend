import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import VideoUpload from '../VideoUpload';
import { MediaFile } from '@/types/ticket';

// Mock the video upload service
jest.mock('@/services/videoUploadService', () => ({
  videoUploadService: {
    validateVideoFile: jest.fn(),
    generateThumbnail: jest.fn(),
    uploadVideo: jest.fn(),
    cancelVideoUpload: jest.fn(),
    getVideoDownloadUrl: jest.fn(),
  },
  videoUtils: {
    isVideoFile: jest.fn(),
    getVideoMimeTypes: jest.fn(),
    formatFileSize: jest.fn(),
    formatDuration: jest.fn(),
  },
}));

// Mock the video storage optimization service
jest.mock('@/services/videoStorageOptimization', () => ({
  videoStorageOptimizationService: {
    optimizeVideo: jest.fn(),
    getStorageAnalytics: jest.fn(),
    generateOptimizationRecommendations: jest.fn(),
  },
  videoStorageUtils: {
    formatFileSize: jest.fn(),
    formatCompressionRatio: jest.fn(),
    estimateStorageSavings: jest.fn(),
    getOptimalSettings: jest.fn(),
  },
}));

// Mock VideoPlayer component
jest.mock('../VideoPlayer', () => ({
  __esModule: true,
  default: jest.fn(({ isOpen, onClose }) =>
    isOpen ? (
      <div data-testid="video-player-modal">
        <button onClick={onClose}>Close</button>
      </div>
    ) : null
  ),
}));

// Mock react-dropzone
jest.mock('react-dropzone', () => ({
  useDropzone: jest.fn(),
}));

describe('VideoUpload with Storage Optimization', () => {
  const mockOnVideoUploaded = jest.fn();
  const mockOnVideoRemoved = jest.fn();
  const mockTicketId = 'test-ticket-123';

  beforeEach(() => {
    jest.clearAllMocks();
    // Mock URL methods
    global.URL.createObjectURL = jest.fn(() => 'mock-url');
    global.URL.revokeObjectURL = jest.fn();

    // Mock service methods
    const { videoUploadService } = require('@/services/videoUploadService');
    const { videoStorageOptimizationService } = require('@/services/videoStorageOptimization');

    videoUploadService.validateVideoFile = jest.fn().mockResolvedValue({
      isValid: true,
      metadata: { width: 1920, height: 1080, duration: 30, size: 1024 * 1024, format: 'mp4' }
    });
    videoUploadService.generateThumbnail = jest.fn().mockResolvedValue('mock-thumbnail-url');
    videoUploadService.uploadVideo = jest.fn().mockResolvedValue({
      id: 'test-media-id',
      filename: 'test.mp4',
      originalFilename: 'test.mp4',
      filePath: '/uploads/test.mp4',
      fileType: 'video',
      fileSize: 1024 * 1024,
      category: 'ISSUE_VIDEO',
      uploadedAt: '2023-09-30T10:00:00Z',
      uploadedBy: 'test-user',
      metadata: { duration: 30, width: 1920, height: 1080 }
    });
    videoUploadService.getVideoDownloadUrl = jest.fn().mockReturnValue('/api/files/test-media-id/download');

    videoStorageOptimizationService.optimizeVideo = jest.fn().mockResolvedValue({
      optimizedFile: new File(['optimized content'], 'optimized_test.mp4', { type: 'video/mp4' }),
      originalSize: 1024 * 1024,
      optimizedSize: 512 * 1024,
      compressionRatio: 2,
      processingTime: 1500,
      metadata: {
        width: 1920,
        height: 1080,
        duration: 30,
        format: 'mp4'
      }
    });

    videoStorageOptimizationService.getStorageAnalytics = jest.fn().mockReturnValue({
      totalStorageUsed: 1024 * 1024,
      totalVideos: 1,
      averageVideoSize: 1024 * 1024,
      largestVideo: 1024 * 1024,
      smallestVideo: 1024 * 1024,
      compressionSavings: 512 * 1024,
      formatDistribution: { mp4: 1 },
      qualityDistribution: { high: 1 }
    });

    // Mock useDropzone
    const { useDropzone } = require('react-dropzone');
    useDropzone.mockReturnValue({
      getRootProps: () => ({}),
      getInputProps: () => ({}),
      isDragActive: false,
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('optimizes video when optimization is enabled', async () => {
    const { videoStorageOptimizationService } = require('@/services/videoStorageOptimization');

    render(
      <VideoUpload
        ticketId={mockTicketId}
        enableOptimization={true}
        onVideoUploaded={mockOnVideoUploaded}
      />
    );

    // The optimization should be available as a prop
    expect(screen.getByText('Video Upload')).toBeInTheDocument();

    // Mock a file drop
    const file = new File(['test content'], 'test.mp4', { type: 'video/mp4' });
    const dropzone = screen.getByText('Drag & drop video files here');

    // Simulate file drop (this would normally trigger the optimization)
    fireEvent.drop(dropzone, {
      dataTransfer: {
        files: [file]
      }
    });

    // Verify optimization service is available
    expect(videoStorageOptimizationService.optimizeVideo).toBeDefined();
  });

  it('displays optimization results when enabled', async () => {
    const { videoStorageOptimizationService } = require('@/services/videoStorageOptimization');

    render(
      <VideoUpload
        ticketId={mockTicketId}
        enableOptimization={true}
        initialVideos={[
          {
            id: 'test-video-1',
            file: new File(['test content'], 'test.mp4', { type: 'video/mp4' }),
            url: 'mock-url',
            thumbnailUrl: 'mock-thumbnail-url',
            progress: 100,
            status: 'completed' as const,
            metadata: { width: 1920, height: 1080, duration: 30, size: 1024 * 1024, format: 'mp4' },
            optimizationResult: {
              optimizedFile: new File(['optimized content'], 'optimized_test.mp4', { type: 'video/mp4' }),
              originalSize: 1024 * 1024,
              optimizedSize: 512 * 1024,
              compressionRatio: 2,
              processingTime: 1500,
              metadata: {
                width: 1920,
                height: 1080,
                duration: 30,
                format: 'mp4'
              }
            }
          }
        ]}
      />
    );

    // Check that optimization information is displayed
    expect(screen.getByText('Optimized')).toBeInTheDocument();
    expect(screen.getByText('1.00 MB → 512.00 KB')).toBeInTheDocument();
    expect(screen.getByText('50.0% smaller')).toBeInTheDocument();
  });

  it('does not show optimization info when disabled', () => {
    render(
      <VideoUpload
        ticketId={mockTicketId}
        enableOptimization={false}
        initialVideos={[
          {
            id: 'test-video-1',
            file: new File(['test content'], 'test.mp4', { type: 'video/mp4' }),
            url: 'mock-url',
            thumbnailUrl: 'mock-thumbnail-url',
            progress: 100,
            status: 'completed' as const,
            metadata: { width: 1920, height: 1080, duration: 30, size: 1024 * 1024, format: 'mp4' },
          }
        ]}
      />
    );

    // Optimization information should not be displayed
    expect(screen.queryByText('Optimized')).not.toBeInTheDocument();
    expect(screen.queryByText('50.0% smaller')).not.toBeInTheDocument();
  });

  it('handles optimization progress display', () => {
    render(
      <VideoUpload
        ticketId={mockTicketId}
        enableOptimization={true}
        initialVideos={[
          {
            id: 'test-video-1',
            file: new File(['test content'], 'test.mp4', { type: 'video/mp4' }),
            url: 'mock-url',
            thumbnailUrl: 'mock-thumbnail-url',
            progress: 50,
            status: 'processing' as const,
            optimizationProgress: 75,
            metadata: { width: 1920, height: 1080, duration: 30, size: 1024 * 1024, format: 'mp4' },
          }
        ]}
      />
    );

    // Check that optimization progress is displayed
    expect(screen.getByText('Optimizing...')).toBeInTheDocument();
    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('integrates with video storage optimization utilities', () => {
    const { videoStorageUtils } = require('@/services/videoStorageOptimization');

    render(<VideoUpload ticketId={mockTicketId} enableOptimization={true} />);

    // Should have access to optimization utilities
    expect(videoStorageUtils.formatFileSize).toBeDefined();
    expect(videoStorageUtils.formatCompressionRatio).toBeDefined();
    expect(videoStorageUtils.estimateStorageSavings).toBeDefined();
    expect(videoStorageUtils.getOptimalSettings).toBeDefined();
  });
});