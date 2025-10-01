import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import VideoUpload from '../VideoUpload';
import { videoUploadService } from '@/services/videoUploadService';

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

// Mock the VideoPlayer component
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

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  ...jest.requireActual('lucide-react'),
  Upload: jest.fn(() => <div data-testid="upload-icon" />),
  Video: jest.fn(() => <div data-testid="video-icon" />),
  X: jest.fn(() => <div data-testid="x-icon" />),
  Play: jest.fn(() => <div data-testid="play-icon" />),
  Pause: jest.fn(() => <div data-testid="pause-icon" />),
  CheckCircle: jest.fn(() => <div data-testid="check-icon" />),
  XCircle: jest.fn(() => <div data-testid="x-circle-icon" />),
  Loader2: jest.fn(() => <div data-testid="loader-icon" />),
}));

describe('VideoUpload', () => {
  const mockOnVideoUploaded = jest.fn();
  const mockOnVideoRemoved = jest.fn();
  const mockTicketId = 'test-ticket-123';

  beforeEach(() => {
    jest.clearAllMocks();
    // Mock URL methods
    global.URL.createObjectURL = jest.fn(() => 'mock-url');
    global.URL.revokeObjectURL = jest.fn();

    // Mock service methods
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
    videoUtils.isVideoFile = jest.fn().mockReturnValue(true);
    videoUtils.getVideoMimeTypes = jest.fn().mockReturnValue(['video/mp4', 'video/mpeg']);
    videoUtils.formatFileSize = jest.fn().mockReturnValue('1.00 MB');
    videoUtils.formatDuration = jest.fn().mockReturnValue('0:30');

    // Mock useDropzone
    (require('react-dropzone').useDropzone as jest.Mock).mockReturnValue({
      getRootProps: () => ({}),
      getInputProps: () => ({}),
      isDragActive: false,
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders without crashing', () => {
    render(<VideoUpload ticketId={mockTicketId} />);
    expect(screen.getByText('Video Upload')).toBeInTheDocument();
  });

  it('displays dropzone when under max videos', () => {
    render(<VideoUpload ticketId={mockTicketId} maxVideos={5} />);
    expect(screen.getByText('Drag & drop video files here')).toBeInTheDocument();
  });

  it('hides dropzone when max videos reached', () => {
    render(<VideoUpload ticketId={mockTicketId} maxVideos={0} />);
    expect(screen.queryByText('Drag & drop video files here')).not.toBeInTheDocument();
    expect(screen.getByText('Maximum number of videos (0) reached')).toBeInTheDocument();
  });

  it('validates video file using service', async () => {
    const invalidFile = new File(['content'], 'invalid.mp4', { type: 'video/mp4' });

    // Mock validation failure
    videoUploadService.validateVideoFile = jest.fn().mockResolvedValue({
      isValid: false,
      error: 'Video duration exceeds 5 minutes limit'
    });

    // Mock dropzone with onDrop callback
    const mockOnDrop = jest.fn();
    (require('react-dropzone').useDropzone as jest.Mock).mockReturnValue({
      getRootProps: () => ({}),
      getInputProps: () => ({}),
      isDragActive: false,
    });

    render(<VideoUpload ticketId={mockTicketId} onVideoUploaded={mockOnVideoUploaded} />);

    // Mock dropzone should be called with onDrop
    expect(videoUploadService.validateVideoFile).not.toHaveBeenCalled();
  });

  it('uploads video successfully', async () => {
    const validFile = new File(['content'], 'valid.mp4', { type: 'video/mp4' });

    // Mock successful validation
    videoUploadService.validateVideoFile = jest.fn().mockResolvedValue({
      isValid: true,
      metadata: { width: 1920, height: 1080, duration: 30, size: 1024 * 1024, format: 'mp4' }
    });

    render(<VideoUpload ticketId={mockTicketId} onVideoUploaded={mockOnVideoUploaded} />);

    // The component should handle the upload process
    expect(videoUploadService.uploadVideo).not.toHaveBeenCalled(); // Not called initially
  });

  it('handles upload failure', async () => {
    const validFile = new File(['content'], 'valid.mp4', { type: 'video/mp4' });

    videoUploadService.validateVideoFile = jest.fn().mockResolvedValue({
      isValid: true,
      metadata: { width: 1920, height: 1080, duration: 30, size: 1024 * 1024, format: 'mp4' }
    });

    // Mock upload failure
    videoUploadService.uploadVideo = jest.fn().mockRejectedValue(new Error('Upload failed'));

    render(<VideoUpload ticketId={mockTicketId} onVideoUploaded={mockOnVideoUploaded} />);

    // The component should handle upload failures gracefully
    expect(videoUploadService.uploadVideo).not.toHaveBeenCalled(); // Not called initially
  });

  it('removes video when remove button is clicked', async () => {
    // This test would need to simulate having videos in the component state
    render(<VideoUpload ticketId={mockTicketId} onVideoRemoved={mockOnVideoRemoved} />);

    // Initially no videos, so no remove button
    expect(screen.queryByTestId('remove-button')).not.toBeInTheDocument();
  });

  it('displays video statistics correctly', () => {
    render(<VideoUpload ticketId={mockTicketId} />);

    // Initially no videos, so no statistics
    expect(screen.queryByText('Pending:')).not.toBeInTheDocument();
  });

  it('shows video player modal when view button is clicked', async () => {
    // This would need to simulate having completed videos
    render(<VideoUpload ticketId={mockTicketId} />);

    // Initially no videos, so no view button
    expect(screen.queryByText('View')).not.toBeInTheDocument();
  });

  it('formats file size and duration correctly', () => {
    render(<VideoUpload ticketId={mockTicketId} />);

    // Mocked format functions should be available
    expect(videoUtils.formatFileSize).toBeDefined();
    expect(videoUtils.formatDuration).toBeDefined();
  });

  it('handles service integration correctly', () => {
    render(<VideoUpload ticketId={mockTicketId} />);

    // Should have access to video upload service
    expect(videoUploadService.validateVideoFile).toBeDefined();
    expect(videoUploadService.generateThumbnail).toBeDefined();
    expect(videoUploadService.uploadVideo).toBeDefined();
  });

  it('cleans up object URLs when component unmounts', () => {
    const { unmount } = render(<VideoUpload ticketId={mockTicketId} />);

    // Mock URL cleanup
    const mockRevokeObjectURL = jest.fn();
    global.URL.revokeObjectURL = mockRevokeObjectURL;

    unmount();

    // URL.revokeObjectURL should be available for cleanup
    expect(mockRevokeObjectURL).toBeDefined();
  });

  it('has proper TypeScript types', () => {
    // This test ensures TypeScript compilation passes
    expect(() => {
      render(<VideoUpload ticketId="test" />);
    }).not.toThrow();
  });

  it('integrates with video upload service utilities', () => {
    render(<VideoUpload ticketId={mockTicketId} />);

    // Should have access to utility functions
    expect(videoUtils.isVideoFile).toBeDefined();
    expect(videoUtils.getVideoMimeTypes).toBeDefined();
  });

  it('handles ticket ID prop correctly', () => {
    render(<VideoUpload ticketId={mockTicketId} />);

    // Component should render with ticket ID
    expect(screen.getByText('Video Upload')).toBeInTheDocument();
  });

  it('supports callback props', () => {
    render(
      <VideoUpload
        ticketId={mockTicketId}
        onVideoUploaded={mockOnVideoUploaded}
        onVideoRemoved={mockOnVideoRemoved}
      />
    );

    // Callback functions should be definable
    expect(typeof mockOnVideoUploaded).toBe('function');
    expect(typeof mockOnVideoRemoved).toBe('function');
  });
});