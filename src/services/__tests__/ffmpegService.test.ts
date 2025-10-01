const { ffmpegService, ffmpegUtils } = require('../ffmpegService');

// Mock FFmpeg dependencies
jest.mock('@ffmpeg/ffmpeg', () => ({
  FFmpeg: jest.fn().mockImplementation(() => ({
    load: jest.fn().mockResolvedValue(undefined),
    exec: jest.fn().mockResolvedValue(0),
    writeFile: jest.fn().mockResolvedValue(undefined),
    readFile: jest.fn().mockResolvedValue(new Uint8Array([1, 2, 3])),
    deleteFile: jest.fn().mockResolvedValue(undefined),
    terminate: jest.fn(),
    getLogs: jest.fn().mockReturnValue([]),
  })),
}));

jest.mock('@ffmpeg/util', () => ({
  fetchFile: jest.fn().mockResolvedValue(new Uint8Array([1, 2, 3])),
  toBlobURL: jest.fn().mockResolvedValue('mock-url'),
}));

describe('FFmpegService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Initialization', () => {
    it('should initialize FFmpeg successfully', async () => {
      await expect(ffmpegService.initialize()).resolves.not.toThrow();
      expect(ffmpegService.isReady()).toBe(true);
    });
  });

  describe('extractMetadata', () => {
    it('should extract video metadata successfully', async () => {
      await ffmpegService.initialize();

      const mockFile = new File(['test content'], 'test.mp4', { type: 'video/mp4' });

      // Mock the metadata output
      const mockMetadataOutput = JSON.stringify({
        format: {
          duration: '30.0',
          bit_rate: '2000000',
          format_name: 'mp4',
        },
        streams: [
          {
            codec_type: 'video',
            width: 1920,
            height: 1080,
            r_frame_rate: '30/1',
          },
        ],
      });

      const { readFile } = require('@ffmpeg/util');
      readFile.mockResolvedValue(new TextEncoder().encode(mockMetadataOutput));

      const metadata = await ffmpegService.extractMetadata(mockFile);

      expect(metadata).toEqual({
        width: 1920,
        height: 1080,
        duration: 30,
        frameRate: 30,
        bitrate: 2000000,
        format: 'mp4',
      });
    });
  });

  describe('compressVideo', () => {
    it('should compress video successfully', async () => {
      await ffmpegService.initialize();

      const mockFile = new File(['test content'], 'test.mp4', { type: 'video/mp4' });

      // Mock successful compression
      const { readFile } = require('@ffmpeg/util');
      readFile.mockResolvedValue(new Uint8Array([1, 2, 3, 4, 5])); // Compressed data

      const result = await ffmpegService.compressVideo(mockFile, {
        maxWidth: 1280,
        maxHeight: 720,
        quality: 0.8,
      });

      expect(result.originalSize).toBe(mockFile.size);
      expect(result.optimizedFile).toBeInstanceOf(File);
      expect(result.compressionRatio).toBeGreaterThan(0);
      expect(result.processingTime).toBeGreaterThan(0);
    });
  });

  describe('generateThumbnail', () => {
    it('should generate thumbnail successfully', async () => {
      await ffmpegService.initialize();

      const mockFile = new File(['test content'], 'test.mp4', { type: 'video/mp4' });

      // Mock thumbnail generation
      const { readFile } = require('@ffmpeg/util');
      readFile.mockResolvedValue(new Uint8Array([1, 2, 3])); // Thumbnail data

      const thumbnailUrl = await ffmpegService.generateThumbnail(mockFile);

      expect(thumbnailUrl).toBe('mock-url');
    });
  });

  describe('ffmpegUtils', () => {
    it('should calculate compression ratio correctly', () => {
      const ratio = ffmpegUtils.estimateCompressionRatio(1000000, 500000);
      expect(ratio).toBe(2);
    });

    it('should calculate bitrate correctly', () => {
      const bitrate = ffmpegUtils.calculateBitrate(1000000, 30); // 1MB, 30 seconds
      expect(bitrate).toBe('267k');
    });

    it('should get optimal resolution correctly', () => {
      const resolution = ffmpegUtils.getOptimalResolution(3840, 2160, 1920);
      expect(resolution.width).toBe(1920);
      expect(resolution.height).toBe(1080);
    });
  });
});