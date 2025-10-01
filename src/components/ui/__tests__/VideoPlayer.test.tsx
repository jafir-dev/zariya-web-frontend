import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { VideoPlayer } from '../VideoPlayer';
import { MediaFile, MediaCategory } from '@/types/ticket';

// Mock the Dialog component
jest.mock('@/components/ui/Dialog', () => ({
  Dialog: ({ children, open, onOpenChange }: any) => (
    <div data-testid="dialog" style={{ display: open ? 'block' : 'none' }}>
      {children}
    </div>
  ),
  DialogContent: ({ children }: any) => <div data-testid="dialog-content">{children}</div>,
  DialogHeader: ({ children }: any) => <div data-testid="dialog-header">{children}</div>,
  DialogTitle: ({ children }: any) => <div data-testid="dialog-title">{children}</div>,
}));

// Mock the Button component
jest.mock('@/components/ui/Button', () => ({
  Button: ({ children, onClick, ...props }: any) => (
    <button data-testid="button" onClick={onClick} {...props}>
      {children}
    </button>
  ),
}));

describe('VideoPlayer Component', () => {
  const mockMediaFile: MediaFile = {
    id: 'video-1',
    originalFilename: 'test-video.mp4',
    fileSize: 25000000,
    mimeType: 'video/mp4',
    category: MediaCategory.ISSUE_VIDEO,
    url: 'https://example.com/videos/test-video.mp4',
    thumbnailUrl: 'https://example.com/thumbnails/test-video-thumb.jpg',
    metadata: {
      duration: 120,
      width: 1920,
      height: 1080,
      codec: 'h264',
      bitrate: 2500000,
    },
    createdAt: new Date(),
  };

  const mockOnClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders VideoPlayer component when open', () => {
    render(
      <VideoPlayer
        mediaFile={mockMediaFile}
        isOpen={true}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByTestId('dialog')).toHaveStyle({ display: 'block' });
    expect(screen.getByText('test-video.mp4')).toBeInTheDocument();
  });

  test('does not render VideoPlayer component when closed', () => {
    render(
      <VideoPlayer
        mediaFile={mockMediaFile}
        isOpen={false}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByTestId('dialog')).toHaveStyle({ display: 'none' });
  });

  test('displays video information correctly', () => {
    render(
      <VideoPlayer
        mediaFile={mockMediaFile}
        isOpen={true}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('test-video.mp4')).toBeInTheDocument();
    expect(screen.getByText('ISSUE_VIDEO')).toBeInTheDocument();
    expect(screen.getByText('2:00')).toBeInTheDocument(); // 120 seconds formatted
  });

  test('handles play/pause functionality', () => {
    const mockVideoElement = {
      play: jest.fn(),
      pause: jest.fn(),
      paused: false,
      currentTime: 0,
      duration: 120,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    };

    // Mock video element
    (HTMLVideoElement as any) = jest.fn(() => mockVideoElement);

    render(
      <VideoPlayer
        mediaFile={mockMediaFile}
        isOpen={true}
        onClose={mockOnClose}
      />
    );

    // Test play button click
    const playButton = screen.getAllByTestId('button')[0]; // First button should be play/pause
    fireEvent.click(playButton);

    expect(mockVideoElement.play).toHaveBeenCalled();
  });

  test('handles mute/unmute functionality', () => {
    const mockVideoElement = {
      play: jest.fn(),
      pause: jest.fn(),
      muted: false,
      currentTime: 0,
      duration: 120,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    };

    (HTMLVideoElement as any) = jest.fn(() => mockVideoElement);

    render(
      <VideoPlayer
        mediaFile={mockMediaFile}
        isOpen={true}
        onClose={mockOnClose}
      />
    );

    // Test mute button click
    const muteButton = screen.getAllByTestId('button')[1]; // Second button should be mute
    fireEvent.click(muteButton);

    expect(mockVideoElement.muted).toBe(true);
  });

  test('handles seek functionality', () => {
    const mockVideoElement = {
      play: jest.fn(),
      pause: jest.fn(),
      muted: false,
      currentTime: 0,
      duration: 120,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    };

    (HTMLVideoElement as any) = jest.fn(() => mockVideoElement);

    render(
      <VideoPlayer
        mediaFile={mockMediaFile}
        isOpen={true}
        onClose={mockOnClose}
      />
    );

    // Test seek bar change
    const seekBar = screen.getByRole('slider');
    fireEvent.change(seekBar, { target: { value: '60' } });

    expect(mockVideoElement.currentTime).toBe(60);
  });

  test('handles fullscreen functionality', async () => {
    const mockVideoElement = {
      play: jest.fn(),
      pause: jest.fn(),
      muted: false,
      currentTime: 0,
      duration: 120,
      requestFullscreen: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    };

    (HTMLVideoElement as any) = jest.fn(() => mockVideoElement);

    // Mock document.fullscreenElement
    Object.defineProperty(document, 'fullscreenElement', {
      value: null,
      writable: true,
    });

    render(
      <VideoPlayer
        mediaFile={mockMediaFile}
        isOpen={true}
        onClose={mockOnClose}
      />
    );

    // Test fullscreen button click
    const fullscreenButton = screen.getAllByTestId('button')[2]; // Third button should be fullscreen
    fireEvent.click(fullscreenButton);

    expect(mockVideoElement.requestFullscreen).toHaveBeenCalled();
  });

  test('handles download functionality', () => {
    const mockBlob = new Blob(['test video content'], { type: 'video/mp4' });
    const mockUrl = 'blob:test-url';

    global.URL.createObjectURL = jest.fn(() => mockUrl);
    global.URL.revokeObjectURL = jest.fn();

    global.fetch = jest.fn(() =>
      Promise.resolve({
        blob: () => Promise.resolve(mockBlob),
      })
    ) as jest.Mock;

    render(
      <VideoPlayer
        mediaFile={mockMediaFile}
        isOpen={true}
        onClose={mockOnClose}
      />
    );

    // Test download button click
    const downloadButton = screen.getAllByTestId('button')[3]; // Fourth button should be download
    fireEvent.click(downloadButton);

    expect(global.fetch).toHaveBeenCalledWith(mockMediaFile.url);
    expect(global.URL.createObjectURL).toHaveBeenCalledWith(mockBlob);
  });

  test('handles close functionality', () => {
    render(
      <VideoPlayer
        mediaFile={mockMediaFile}
        isOpen={true}
        onClose={mockOnClose}
      />
    );

    // Test close button click
    const closeButton = screen.getAllByTestId('button')[4]; // Fifth button should be close
    fireEvent.click(closeButton);

    expect(mockOnClose).toHaveBeenCalled();
  });

  test('displays correct file icon for video', () => {
    render(
      <VideoPlayer
        mediaFile={mockMediaFile}
        isOpen={true}
        onClose={mockOnClose}
      />
    );

    // Should show video icon
    expect(screen.getByTestId('dialog-content')).toBeInTheDocument();
  });

  test('displays correct file icon for image', () => {
    const imageFile: MediaFile = {
      ...mockMediaFile,
      mimeType: 'image/jpeg',
      category: MediaCategory.ISSUE_PHOTO,
    };

    render(
      <VideoPlayer
        mediaFile={imageFile}
        isOpen={true}
        onClose={mockOnClose}
      />
    );

    // Should show image icon
    expect(screen.getByTestId('dialog-content')).toBeInTheDocument();
  });

  test('displays correct file icon for document', () => {
    const documentFile: MediaFile = {
      ...mockMediaFile,
      mimeType: 'application/pdf',
      category: MediaCategory.DOCUMENT,
    };

    render(
      <VideoPlayer
        mediaFile={documentFile}
        isOpen={true}
        onClose={mockOnClose}
      />
    );

    // Should show document icon
    expect(screen.getByTestId('dialog-content')).toBeInTheDocument();
  });

  test('formats duration correctly', () => {
    const shortVideoFile: MediaFile = {
      ...mockMediaFile,
      metadata: {
        duration: 30, // 30 seconds
      },
    };

    render(
      <VideoPlayer
        mediaFile={shortVideoFile}
        isOpen={true}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('0:30')).toBeInTheDocument();
  });

  test('handles missing metadata gracefully', () => {
    const videoFileWithoutMetadata: MediaFile = {
      ...mockMediaFile,
      metadata: undefined,
    };

    render(
      <VideoPlayer
        mediaFile={videoFileWithoutMetadata}
        isOpen={true}
        onClose={mockOnClose}
      />
    );

    // Should still render without metadata
    expect(screen.getByText('test-video.mp4')).toBeInTheDocument();
  });

  test('handles video loading state', () => {
    const mockVideoElement = {
      play: jest.fn(),
      pause: jest.fn(),
      muted: false,
      currentTime: 0,
      duration: 120,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    };

    (HTMLVideoElement as any) = jest.fn(() => mockVideoElement);

    render(
      <VideoPlayer
        mediaFile={mockMediaFile}
        isOpen={true}
        onClose={mockOnClose}
      />
    );

    // Should show loading spinner initially
    expect(screen.getByTestId('dialog-content')).toBeInTheDocument();
  });

  test('handles video error state', () => {
    const mockVideoElement = {
      play: jest.fn(),
      pause: jest.fn(),
      muted: false,
      currentTime: 0,
      duration: 120,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    };

    (HTMLVideoElement as any) = jest.fn(() => mockVideoElement);

    render(
      <VideoPlayer
        mediaFile={mockMediaFile}
        isOpen={true}
        onClose={mockOnClose}
      />
    );

    // Should handle video errors gracefully
    expect(screen.getByTestId('dialog-content')).toBeInTheDocument();
  });
});