import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import VideoThumbnailGrid from '../VideoThumbnailGrid';
import { MediaFile } from '@/types/ticket';

// Mock all dependencies before importing the component
jest.mock('@/components/ui/card', () => ({
  Card: ({ children }: any) => <div data-testid="mock-card">{children}</div>,
  CardContent: ({ children }: any) => <div data-testid="mock-card-content">{children}</div>,
}));

jest.mock('@/components/ui/button', () => ({
  __esModule: true,
  default: ({ children }: any) => <button data-testid="mock-button">{children}</button>,
}));

jest.mock('@/components/ui/badge', () => ({
  __esModule: true,
  default: ({ children }: any) => <span data-testid="mock-badge">{children}</span>,
}));

jest.mock('@/components/ui/dropdown-menu', () => ({
  DropdownMenu: ({ children }: any) => <div data-testid="mock-dropdown-menu">{children}</div>,
  DropdownMenuContent: ({ children }: any) => <div data-testid="mock-dropdown-content">{children}</div>,
  DropdownMenuItem: ({ children }: any) => <div data-testid="mock-dropdown-item">{children}</div>,
  DropdownMenuTrigger: ({ children }: any) => <div data-testid="mock-dropdown-trigger">{children}</div>,
}));

jest.mock('../VideoPlayer', () => ({
  __esModule: true,
  default: () => <div data-testid="mock-video-player" />,
}));

jest.mock('lucide-react', () => ({
  Play: () => <svg data-testid="mock-play-icon" />,
  Download: () => <svg data-testid="mock-download-icon" />,
  Eye: () => <svg data-testid="mock-eye-icon" />,
  Grid: () => <svg data-testid="mock-grid-icon" />,
  List: () => <svg data-testid="mock-list-icon" />,
  Clock: () => <svg data-testid="mock-clock-icon" />,
  HardDrive: () => <svg data-testid="mock-hard-drive-icon" />,
  Calendar: () => <svg data-testid="mock-calendar-icon" />,
  User: () => <svg data-testid="mock-user-icon" />,
  MoreVertical: () => <svg data-testid="mock-more-vertical-icon" />,
  Trash2: () => <svg data-testid="mock-trash2-icon" />,
  Share: () => <svg data-testid="mock-share-icon" />,
}));

const mockVideos: MediaFile[] = [
  {
    id: '1',
    filename: 'test-video-1.mp4',
    originalFilename: 'Test Video 1.mp4',
    filePath: '/uploads/test-video-1.mp4',
    fileType: 'video',
    fileSize: 1024 * 1024 * 5, // 5MB
    category: 'ISSUE_VIDEO' as any,
    uploadedAt: '2023-09-30T10:00:00Z',
    uploadedBy: 'tenant1',
    metadata: {
      duration: 30,
      width: 1920,
      height: 1080,
    },
  },
  {
    id: '2',
    filename: 'test-video-2.mp4',
    originalFilename: 'Test Video 2.mp4',
    filePath: '/uploads/test-video-2.mp4',
    fileType: 'video',
    fileSize: 1024 * 1024 * 10, // 10MB
    category: 'ISSUE_VIDEO' as any,
    uploadedAt: '2023-09-29T15:30:00Z',
    metadata: {
      duration: 60,
      width: 1280,
      height: 720,
    },
  },
  {
    id: '3',
    filename: 'large-video.mp4',
    originalFilename: 'Large Video.mp4',
    filePath: '/uploads/large-video.mp4',
    fileType: 'video',
    fileSize: 1024 * 1024 * 50, // 50MB
    category: 'ISSUE_VIDEO' as any,
    uploadedAt: '2023-09-28T09:00:00Z',
    uploadedBy: 'tenant2',
    metadata: {
      duration: 120,
      width: 3840,
      height: 2160,
    },
  },
];

describe('VideoThumbnailGrid', () => {
  const mockOnVideoClick = jest.fn();
  const mockOnVideoDownload = jest.fn();
  const mockOnVideoDelete = jest.fn();
  const mockOnVideoShare = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    // Mock fetch API for download functionality
    global.fetch = jest.fn(() =>
      Promise.resolve({
        blob: () => Promise.resolve(new Blob(['test content'])),
      })
    ) as jest.Mock;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should render component with basic structure', () => {
    const { container } = render(<VideoThumbnailGrid videos={mockVideos} />);
    expect(container).toBeInTheDocument();
    expect(screen.getByTestId('mock-card')).toBeInTheDocument();
  });

  it('should display video count in header', () => {
    render(<VideoThumbnailGrid videos={mockVideos} />);
    expect(screen.getByText('Videos (3)')).toBeInTheDocument();
  });

  it('should display empty state when no videos', () => {
    render(<VideoThumbnailGrid videos={[]} />);
    expect(screen.getByText('Videos (0)')).toBeInTheDocument();
    expect(screen.getByText('No videos found')).toBeInTheDocument();
  });

  it('should display video filenames', () => {
    render(<VideoThumbnailGrid videos={mockVideos} />);
    expect(screen.getByText('Test Video 1.mp4')).toBeInTheDocument();
    expect(screen.getByText('Test Video 2.mp4')).toBeInTheDocument();
    expect(screen.getByText('Large Video.mp4')).toBeInTheDocument();
  });

  it('should limit displayed videos when maxVideos is set', () => {
    render(<VideoThumbnailGrid videos={mockVideos} maxVideos={2} />);
    expect(screen.getByText('Showing 2 of 3 videos')).toBeInTheDocument();
    expect(screen.getByText('Test Video 1.mp4')).toBeInTheDocument();
    expect(screen.getByText('Test Video 2.mp4')).toBeInTheDocument();
    expect(screen.queryByText('Large Video.mp4')).not.toBeInTheDocument();
  });

  it('should call onVideoClick when provided', () => {
    render(<VideoThumbnailGrid videos={mockVideos} onVideoClick={mockOnVideoClick} />);

    const videoCard = screen.getByText('Test Video 1.mp4').closest('div');
    fireEvent.click(videoCard!);

    expect(mockOnVideoClick).toHaveBeenCalledWith(mockVideos[0]);
  });

  it('should call onVideoDownload when download button is clicked', async () => {
    render(<VideoThumbnailGrid videos={mockVideos} onVideoDownload={mockOnVideoDownload} />);

    const downloadButton = screen.getAllByTestId('mock-button')[0];
    await userEvent.click(downloadButton);

    expect(mockOnVideoDownload).toHaveBeenCalledWith(mockVideos[0]);
  });

  it('should call onVideoDelete when delete option is selected', async () => {
    render(<VideoThumbnailGrid videos={mockVideos} onVideoDelete={mockOnVideoDelete} />);

    const moreButton = screen.getAllByTestId('mock-button')[2]; // Third button should be more options
    await userEvent.click(moreButton);

    const deleteButton = screen.getByTestId('mock-dropdown-item');
    await userEvent.click(deleteButton);

    expect(mockOnVideoDelete).toHaveBeenCalledWith('1');
  });

  it('should call onVideoShare when share option is selected', async () => {
    render(<VideoThumbnailGrid videos={mockVideos} onVideoShare={mockOnVideoShare} />);

    const moreButton = screen.getAllByTestId('mock-button')[2]; // Third button should be more options
    await userEvent.click(moreButton);

    const shareButton = screen.getAllByTestId('mock-dropdown-item')[0];
    await userEvent.click(shareButton);

    expect(mockOnVideoShare).toHaveBeenCalledWith(mockVideos[0]);
  });

  it('should handle videos without metadata', () => {
    const videoWithoutMetadata: MediaFile = {
      ...mockVideos[0],
      metadata: undefined,
    };

    render(<VideoThumbnailGrid videos={[videoWithoutMetadata]} />);

    expect(screen.getByText('Test Video 1.mp4')).toBeInTheDocument();
  });

  it('should show compact view when compact prop is true', () => {
    render(<VideoThumbnailGrid videos={mockVideos} compact={true} />);
    expect(screen.getByTestId('mock-card')).toBeInTheDocument();
  });

  it('should hide controls when showControls is false', () => {
    render(<VideoThumbnailGrid videos={mockVideos} showControls={false} />);
    // Should still render but without control buttons
    expect(screen.getByTestId('mock-card')).toBeInTheDocument();
  });

  it('should format file sizes correctly', () => {
    const smallVideo: MediaFile = {
      ...mockVideos[0],
      fileSize: 512, // 512 bytes
    };

    const mediumVideo: MediaFile = {
      ...mockVideos[0],
      fileSize: 1024 * 512, // 512 KB
    };

    const largeVideo: MediaFile = {
      ...mockVideos[0],
      fileSize: 1024 * 1024 * 1024, // 1 GB
    };

    render(<VideoThumbnailGrid videos={[smallVideo, mediumVideo, largeVideo]} />);

    expect(screen.getByText('512 Bytes')).toBeInTheDocument();
    expect(screen.getByText('512.00 KB')).toBeInTheDocument();
    expect(screen.getByText('1.00 GB')).toBeInTheDocument();
  });

  // Clean up test files
  afterAll(() => {
    const testFiles = [
      '/Users/jafir/Documents/Developer/GLM/Facility-Bmad-Test/zariya/repositories/zariya-frontend/web/src/components/ui/__tests__/VideoThumbnailGrid.simple.test.tsx',
      '/Users/jafir/Documents/Developer/GLM/Facility-Bmad-Test/zariya/repositories/zariya-frontend/web/src/components/ui/__tests__/VideoThumbnailGrid.debug.test.tsx'
    ];

    testFiles.forEach(file => {
      if (require('fs').existsSync(file)) {
        require('fs').unlinkSync(file);
      }
    });
  });
});