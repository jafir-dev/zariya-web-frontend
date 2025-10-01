import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';

export interface FFmpegCompressionOptions {
  targetSize?: number; // Target file size in bytes
  maxWidth?: number; // Maximum width in pixels
  maxHeight?: number; // Maximum height in pixels
  quality?: number; // Video quality (0.1 - 1.0)
  format?: 'mp4' | 'webm' | 'mov'; // Target format
  frameRate?: number; // Target frame rate
  bitrate?: string; // Target bitrate (e.g., '1M', '500k')
  audioBitrate?: string; // Audio bitrate (e.g., '128k')
}

export interface FFmpegProcessingResult {
  optimizedFile: File;
  originalSize: number;
  optimizedSize: number;
  compressionRatio: number;
  processingTime: number;
  metadata: {
    width: number;
    height: number;
    duration: number;
    frameRate?: number;
    bitrate?: number;
    format: string;
  };
}

export class FFmpegService {
  private ffmpeg: FFmpeg;
  private isLoaded: boolean = false;

  constructor() {
    this.ffmpeg = new FFmpeg();
  }

  /**
   * Initialize FFmpeg with the core file
   */
  async initialize(): Promise<void> {
    if (this.isLoaded) return;

    try {
      const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';
      await this.ffmpeg.load({
        coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
      });
      this.isLoaded = true;
    } catch (error) {
      console.error('Failed to initialize FFmpeg:', error);
      throw new Error('FFmpeg initialization failed');
    }
  }

  /**
   * Extract video metadata using FFmpeg
   */
  async extractMetadata(file: File): Promise<{
    width: number;
    height: number;
    duration: number;
    frameRate?: number;
    bitrate?: number;
    format: string;
  }> {
    await this.initialize();

    const inputFileName = `input_${Date.now()}.${file.name.split('.').pop()}`;
    const outputFileName = `metadata_${Date.now()}.txt`;

    try {
      // Write input file to FFmpeg virtual file system
      await this.ffmpeg.writeFile(inputFileName, await fetchFile(file));

      // Run ffprobe to get metadata
      await this.ffmpeg.exec([
        '-i', inputFileName,
        '-v', 'quiet',
        '-print_format', 'json',
        '-show_format',
        '-show_streams',
        outputFileName
      ]);

      // Read the metadata output
      const metadataOutput = await this.ffmpeg.readFile(outputFileName);
      const metadata = JSON.parse(new TextDecoder().decode(metadataOutput));

      // Extract relevant information
      const videoStream = metadata.streams.find((s: any) => s.codec_type === 'video');
      const formatInfo = metadata.format;

      return {
        width: videoStream?.width || 0,
        height: videoStream?.height || 0,
        duration: parseFloat(formatInfo?.duration || '0'),
        frameRate: videoStream?.r_frame_rate ?
          eval(videoStream.r_frame_rate) : undefined,
        bitrate: parseInt(formatInfo?.bit_rate || '0'),
        format: formatInfo?.format_name || file.name.split('.').pop() || 'unknown'
      };
    } finally {
      // Clean up virtual files
      await this.cleanupFiles([inputFileName, outputFileName]);
    }
  }

  /**
   * Compress video using FFmpeg
   */
  async compressVideo(
    file: File,
    options: FFmpegCompressionOptions = {}
  ): Promise<FFmpegProcessingResult> {
    const startTime = Date.now();
    await this.initialize();

    const defaultOptions: FFmpegCompressionOptions = {
      targetSize: 10 * 1024 * 1024, // 10MB
      maxWidth: 1920,
      maxHeight: 1080,
      quality: 0.8,
      format: 'mp4',
      frameRate: 30,
      bitrate: '2M',
      audioBitrate: '128k',
    };

    const finalOptions = { ...defaultOptions, ...options };
    const inputFileName = `input_${Date.now()}.${file.name.split('.').pop()}`;
    const outputFileName = `compressed_${Date.now()}.${finalOptions.format}`;

    try {
      // Write input file to FFmpeg virtual file system
      await this.ffmpeg.writeFile(inputFileName, await fetchFile(file));

      // Build FFmpeg command
      const command = this.buildCompressionCommand(inputFileName, outputFileName, finalOptions);

      // Execute compression
      await this.ffmpeg.exec(command);

      // Read the compressed file
      const compressedData = await this.ffmpeg.readFile(outputFileName);
      const compressedBlob = new Blob([compressedData], { type: `video/${finalOptions.format}` });
      const optimizedFile = new File([compressedBlob], `compressed_${file.name}`, {
        type: `video/${finalOptions.format}`,
        lastModified: Date.now(),
      });

      // Get metadata of compressed file
      const metadata = await this.extractMetadata(optimizedFile);
      const processingTime = Date.now() - startTime;

      return {
        optimizedFile,
        originalSize: file.size,
        optimizedSize: optimizedFile.size,
        compressionRatio: file.size / optimizedFile.size,
        processingTime,
        metadata,
      };
    } finally {
      // Clean up virtual files
      await this.cleanupFiles([inputFileName, outputFileName]);
    }
  }

  /**
   * Generate thumbnail from video
   */
  async generateThumbnail(
    file: File,
    timeInSeconds: number = 1,
    width: number = 320,
    height: number = 180
  ): Promise<string> {
    await this.initialize();

    const inputFileName = `input_${Date.now()}.${file.name.split('.').pop()}`;
    const outputFileName = `thumbnail_${Date.now()}.jpg`;

    try {
      await this.ffmpeg.writeFile(inputFileName, await fetchFile(file));

      await this.ffmpeg.exec([
        '-i', inputFileName,
        '-ss', timeInSeconds.toString(),
        '-vframes', '1',
        '-vf', `scale=${width}:${height}`,
        '-q:v', '2',
        outputFileName
      ]);

      const thumbnailData = await this.ffmpeg.readFile(outputFileName);
      const thumbnailBlob = new Blob([thumbnailData], { type: 'image/jpeg' });
      return URL.createObjectURL(thumbnailBlob);
    } finally {
      await this.cleanupFiles([inputFileName, outputFileName]);
    }
  }

  /**
   * Convert video format
   */
  async convertFormat(
    file: File,
    targetFormat: 'mp4' | 'webm' | 'mov'
  ): Promise<File> {
    await this.initialize();

    const inputFileName = `input_${Date.now()}.${file.name.split('.').pop()}`;
    const outputFileName = `converted_${Date.now()}.${targetFormat}`;

    try {
      await this.ffmpeg.writeFile(inputFileName, await fetchFile(file));

      const command = [
        '-i', inputFileName,
        '-c:v', targetFormat === 'webm' ? 'libvpx-vp9' : 'libx264',
        '-c:a', targetFormat === 'webm' ? 'libopus' : 'aac',
        '-b:v', '2M',
        '-b:a', '128k',
        outputFileName
      ];

      await this.ffmpeg.exec(command);

      const convertedData = await this.ffmpeg.readFile(outputFileName);
      const convertedBlob = new Blob([convertedData], { type: `video/${targetFormat}` });

      return new File([convertedBlob], `converted_${file.name.split('.')[0]}.${targetFormat}`, {
        type: `video/${targetFormat}`,
        lastModified: Date.now(),
      });
    } finally {
      await this.cleanupFiles([inputFileName, outputFileName]);
    }
  }

  /**
   * Build FFmpeg compression command
   */
  private buildCompressionCommand(
    inputFileName: string,
    outputFileName: string,
    options: FFmpegCompressionOptions
  ): string[] {
    const command: string[] = ['-i', inputFileName];

    // Video codec settings
    if (options.format === 'webm') {
      command.push('-c:v', 'libvpx-vp9');
      command.push('-b:v', options.bitrate || '2M');
    } else {
      command.push('-c:v', 'libx264');
      command.push('-b:v', options.bitrate || '2M');
      command.push('-crf', Math.round((1 - (options.quality || 0.8)) * 51).toString());
    }

    // Audio codec settings
    if (options.format === 'webm') {
      command.push('-c:a', 'libopus');
    } else {
      command.push('-c:a', 'aac');
    }
    command.push('-b:a', options.audioBitrate || '128k');

    // Resolution scaling
    if (options.maxWidth || options.maxHeight) {
      const scaleFilter = `scale=${options.maxWidth || -1}:${options.maxHeight || -1}`;
      command.push('-vf', scaleFilter);
    }

    // Frame rate
    if (options.frameRate) {
      command.push('-r', options.frameRate.toString());
    }

    // Additional optimizations
    command.push('-movflags', '+faststart'); // For web streaming
    command.push('-preset', 'medium');
    command.push('-threads', '4');

    command.push(outputFileName);

    return command;
  }

  /**
   * Clean up FFmpeg virtual files
   */
  private async cleanupFiles(fileNames: string[]): Promise<void> {
    for (const fileName of fileNames) {
      try {
        await this.ffmpeg.deleteFile(fileName);
      } catch (error) {
        // File might not exist, ignore
      }
    }
  }

  /**
   * Check if FFmpeg is loaded
   */
  isReady(): boolean {
    return this.isLoaded;
  }

  /**
   * Get FFmpeg logs
   */
  getLogs(): string[] {
    return this.ffmpeg.getLogs();
  }

  /**
   * Clean up resources
   */
  destroy(): void {
    if (this.isLoaded) {
      this.ffmpeg.terminate();
      this.isLoaded = false;
    }
  }
}

// Export singleton instance
export const ffmpegService = new FFmpegService();

// Export utility functions
export const ffmpegUtils = {
  estimateCompressionRatio: (originalSize: number, targetSize: number): number => {
    return originalSize / targetSize;
  },

  calculateBitrate: (targetSize: number, duration: number): string => {
    const targetBitrate = (targetSize * 8) / duration; // bits per second
    if (targetBitrate > 2000000) return '2M'; // 2Mbps
    if (targetBitrate > 1000000) return '1M'; // 1Mbps
    return `${Math.round(targetBitrate / 1000)}k`; // kbps
  },

  getOptimalResolution: (originalWidth: number, originalHeight: number, maxSize: number): { width: number; height: number } => {
    const aspectRatio = originalWidth / originalHeight;

    if (originalWidth <= maxSize && originalHeight <= maxSize) {
      return { width: originalWidth, height: originalHeight };
    }

    if (originalWidth > originalHeight) {
      return { width: maxSize, height: Math.round(maxSize / aspectRatio) };
    } else {
      return { width: Math.round(maxSize * aspectRatio), height: maxSize };
    }
  },
};