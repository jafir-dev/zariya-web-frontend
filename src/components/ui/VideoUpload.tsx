import React, { useState, useCallback, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { VideoPlayer } from './VideoPlayer';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Video,
  X,
  Upload,
  Play,
  Pause,
  CheckCircle,
  XCircle,
  Loader2,
  AlertCircle,
  RotateCcw,
  Trash2,
  Download,
  Eye,
  Zap
} from 'lucide-react';
import { MediaFile } from '@/types/ticket';
import { videoUploadService, videoUtils } from '@/services/videoUploadService';
import { videoStorageOptimizationService, videoStorageUtils } from '@/services/videoStorageOptimization';

interface VideoFile {
  id: string;
  file: File;
  url: string;
  thumbnailUrl?: string;
  progress: number;
  status: 'pending' | 'optimizing' | 'uploading' | 'processing' | 'completed' | 'failed';
  error?: string;
  metadata?: {
    width?: number;
    height?: number;
    duration?: number;
    size: number;
    format: string;
  };
  mediaFile?: MediaFile;
  uploadId?: string;
  optimizationProgress?: number;
  originalSize?: number;
  optimizedSize?: number;
  optimizationResult?: any;
}

interface VideoUploadProps {
  ticketId: string;
  onVideoUploaded?: (mediaFile: MediaFile) => void;
  onVideoRemoved?: (mediaFileId: string) => void;
  maxVideos?: number;
  showControls?: boolean;
  className?: string;
  initialVideos?: MediaFile[];
  enableOptimization?: boolean;
  optimizationOptions?: {
    targetSize?: number;
    maxWidth?: number;
    maxHeight?: number;
    quality?: number;
  };
}

// Constants are now managed by videoUploadService

const VideoUpload: React.FC<VideoUploadProps> = ({
  ticketId,
  onVideoUploaded,
  onVideoRemoved,
  maxVideos = 5,
  showControls = true,
  className = '',
  initialVideos = [],
  enableOptimization = false,
  optimizationOptions,
}) => {
  const [videos, setVideos] = useState<VideoFile[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<MediaFile | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const uploadQueue = useRef<VideoFile[]>([]);
  const isProcessingQueue = useRef(false);

  // Process upload queue
  const processUploadQueue = useCallback(async () => {
    if (isProcessingQueue.current || uploadQueue.current.length === 0) return;

    isProcessingQueue.current = true;
    setIsProcessing(true);

    while (uploadQueue.current.length > 0) {
      const videoItem = uploadQueue.current[0];

      try {
        let fileToUpload = videoItem.file;

        // Optimize video if enabled
        if (enableOptimization) {
          // Update status to optimizing
          setVideos(prev => prev.map(v =>
            v.id === videoItem.id
              ? { ...v, status: 'optimizing' as const, progress: 0, originalSize: v.file.size }
              : v
          ));

          try {
            const optimizationResult = await videoStorageOptimizationService.optimizeVideo(
              videoItem.file,
              optimizationOptions
            );

            fileToUpload = optimizationResult.optimizedFile;

            // Update with optimization results
            setVideos(prev => prev.map(v =>
              v.id === videoItem.id
                ? {
                    ...v,
                    file: fileToUpload,
                    optimizedSize: fileToUpload.size,
                    optimizationProgress: 100,
                    optimizationResult,
                  }
                : v
            ));
          } catch (optimizationError) {
            console.warn('Video optimization failed, uploading original:', optimizationError);
            // Continue with original file if optimization fails
          }
        }

        // Update status to uploading
        setVideos(prev => prev.map(v =>
          v.id === videoItem.id
            ? { ...v, status: 'uploading' as const, progress: 0 }
            : v
        ));

        // Upload video using the service
        const mediaFile = await videoUploadService.uploadVideo(
          fileToUpload,
          ticketId,
          'ISSUE_VIDEO',
          (progress) => {
            setVideos(prev => prev.map(v =>
              v.id === videoItem.id
                ? { ...v, progress: progress.progress }
                : v
            ));
          }
        );

        // Update status to completed
        setVideos(prev => prev.map(v =>
          v.id === videoItem.id
            ? {
                ...v,
                status: 'completed' as const,
                progress: 100,
                mediaFile
              }
            : v
        ));

        // Notify parent component
        onVideoUploaded?.(mediaFile);

      } catch (error) {
        // Update status to failed
        setVideos(prev => prev.map(v =>
          v.id === videoItem.id
            ? {
                ...v,
                status: 'failed' as const,
                error: error instanceof Error ? error.message : 'Upload failed'
              }
            : v
        ));
      }

      // Remove from queue
      uploadQueue.current.shift();
    }

    isProcessingQueue.current = false;
    setIsProcessing(false);
  }, [ticketId, onVideoUploaded]);

  // Generate video thumbnail
  const generateThumbnail = useCallback(async (file: File): Promise<string> => {
    return videoUploadService.generateThumbnail(file);
  }, []);

  // Handle video drop
  const onDrop = useCallback(async (acceptedFiles: File[], rejectedFiles: FileRejection[]) => {
    // Handle rejected files
    rejectedFiles.forEach(({ file, errors }) => {
      errors.forEach(error => {
        if (error.code === 'file-too-large') {
          alert(`File "${file.name}" is too large. Maximum size is 50MB`);
        } else if (error.code === 'file-invalid-type') {
          alert(`File "${file.name}" is not a supported video format`);
        }
      });
    });

    // Process accepted files
    const videoFiles = acceptedFiles.filter(file => videoUtils.isVideoFile(file));

    if (videoFiles.length === 0) return;

    // Check max videos limit
    const currentVideoCount = videos.length + videoFiles.length;
    if (currentVideoCount > maxVideos) {
      alert(`You can only upload up to ${maxVideos} videos`);
      return;
    }

    // Validate and process each video file
    for (const file of videoFiles) {
      try {
        // Validate video file
        const validation = await videoUploadService.validateVideoFile(file);
        if (!validation.isValid) {
          alert(`Video "${file.name}" is invalid: ${validation.error}`);
          continue;
        }

        // Generate thumbnail
        const thumbnailUrl = await generateThumbnail(file);

        // Create video item
        const videoFile: VideoFile = {
          id: `video_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          file,
          url: URL.createObjectURL(file),
          thumbnailUrl,
          progress: 0,
          status: 'pending',
          metadata: validation.metadata,
        };

        // Add to videos and queue
        setVideos(prev => [...prev, videoFile]);
        uploadQueue.current.push(videoFile);

      } catch (error) {
        console.error('Error processing video:', error);
        alert(`Error processing video "${file.name}": ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    // Start processing queue
    processUploadQueue();
  }, [videos.length, maxVideos, generateThumbnail, processUploadQueue]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'video/*': videoUtils.getVideoMimeTypes(),
    },
    maxSize: 50 * 1024 * 1024, // 50MB
    maxFiles: maxVideos - videos.length,
    disabled: isProcessing || videos.length >= maxVideos,
  });

  // Remove video
  const removeVideo = useCallback((videoId: string) => {
    const video = videos.find(v => v.id === videoId);

    if (video?.uploadId) {
      // Cancel upload if in progress
      videoUploadService.cancelVideoUpload(video.uploadId);
    }

    if (video?.mediaFile) {
      // Notify parent component
      onVideoRemoved?.(video.mediaFile.id);
    }

    // Clean up object URLs
    URL.revokeObjectURL(video!.url);
    if (video?.thumbnailUrl) {
      URL.revokeObjectURL(video.thumbnailUrl);
    }

    setVideos(prev => prev.filter(v => v.id !== videoId));
  }, [videos, onVideoRemoved]);

  // Retry upload
  const retryUpload = useCallback((videoId: string) => {
    const video = videos.find(v => v.id === videoId);
    if (!video) return;

    // Reset status and add to queue
    setVideos(prev => prev.map(v =>
      v.id === videoId
        ? { ...v, status: 'pending' as const, progress: 0, error: undefined }
        : v
    ));

    uploadQueue.current.push(video);
    processUploadQueue();
  }, [videos, processUploadQueue]);

  const pendingCount = videos.filter(v => v.status === 'pending').length;
  const optimizingCount = videos.filter(v => v.status === 'optimizing').length;
  const uploadingCount = videos.filter(v => v.status === 'uploading').length;
  const processingCount = videos.filter(v => v.status === 'processing').length;
  const completedCount = videos.filter(v => v.status === 'completed').length;
  const failedCount = videos.filter(v => v.status === 'failed').length;

  // Get status icon
  const getStatusIcon = (status: VideoFile['status']) => {
    switch (status) {
      case 'optimizing':
        return <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />;
      case 'uploading':
        return <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />;
      case 'processing':
        return <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Video className="w-4 h-4 text-gray-500" />;
    }
  };

  // Get status color
  const getStatusColor = (status: VideoFile['status']) => {
    switch (status) {
      case 'optimizing':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'uploading':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'processing':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'failed':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Format file size
  const formatFileSize = (bytes: number) => {
    return videoUtils.formatFileSize(bytes);
  };

  // Format duration
  const formatDuration = (seconds?: number) => {
    return seconds ? videoUtils.formatDuration(seconds) : '0:00';
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Upload Zone */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Video Upload</span>
            <Badge variant="outline">
              {videos.length}/{maxVideos} videos
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {videos.length < maxVideos ? (
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                isDragActive
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 hover:border-gray-400'
              } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <input {...getInputProps()} />
              <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              {isDragActive ? (
                <p className="text-lg text-blue-600">Drop the video files here...</p>
              ) : (
                <div>
                  <p className="text-lg text-gray-900 mb-2">
                    Drag & drop video files here, or click to select files
                  </p>
                  <p className="text-sm text-gray-600">
                    Supported formats: MP4, MOV, AVI, MKV, WebM (Max 50MB per file, 5 minutes duration)
                  </p>
                </div>
              )}
            </div>
          ) : (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Maximum number of videos ({maxVideos}) reached. Remove existing videos to upload new ones.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Upload Statistics */}
      {(pendingCount > 0 || uploadingCount > 0 || processingCount > 0 || completedCount > 0 || failedCount > 0) && (
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">
            Pending: {pendingCount}
          </Badge>
          <Badge variant="default">
            Uploading: {uploadingCount}
          </Badge>
          {processingCount > 0 && (
            <Badge variant="outline" className="text-yellow-600">
              Processing: {processingCount}
            </Badge>
          )}
          <Badge variant="outline" className="text-green-600">
            Completed: {completedCount}
          </Badge>
          {failedCount > 0 && (
            <Badge variant="destructive">
              Failed: {failedCount}
            </Badge>
          )}
        </div>
      )}

      {/* Video List */}
      {videos.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Uploaded Videos</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {videos.map((video) => (
              <Card key={video.id} className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    {/* Video Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-16 h-12 bg-gray-900 rounded flex items-center justify-center">
                          {video.thumbnailUrl ? (
                            <img
                              src={video.thumbnailUrl}
                              alt={video.file.name}
                              className="w-full h-full object-cover rounded"
                            />
                          ) : (
                            <Video className="w-6 h-6 text-gray-400" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-gray-900 truncate">
                            {video.file.name}
                          </h4>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge className={getStatusColor(video.status)}>
                              {getStatusIcon(video.status)}
                              <span className="ml-1">
                                {video.status.charAt(0).toUpperCase() + video.status.slice(1)}
                              </span>
                            </Badge>
                            <span className="text-xs text-gray-500">
                              {formatFileSize(video.file.size)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {showControls && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeVideo(video.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>

                    {/* Progress Bar */}
                    {(video.status === 'uploading' || video.status === 'processing') && (
                      <div className="space-y-1">
                        <Progress value={video.progress} className="h-2" />
                        <p className="text-xs text-gray-500">
                          {video.status === 'uploading' ? 'Uploading...' : 'Processing...'} {video.progress}%
                        </p>
                      </div>
                    )}

                    {/* Error Message */}
                    {video.status === 'failed' && video.error && (
                      <Alert variant="destructive">
                        <AlertDescription className="text-sm">
                          {video.error}
                        </AlertDescription>
                      </Alert>
                    )}

                    {/* Video Metadata */}
                    {video.metadata && (
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        {video.metadata.duration && (
                          <span>{formatDuration(video.metadata.duration)}</span>
                        )}
                        {video.metadata.width && video.metadata.height && (
                          <span>{video.metadata.width}×{video.metadata.height}</span>
                        )}
                      </div>
                    )}

                    {/* Optimization Information */}
                    {enableOptimization && video.optimizationResult && (
                      <div className="flex items-center justify-between p-2 bg-green-50 rounded-lg border border-green-200">
                        <div className="flex items-center space-x-2">
                          <Zap className="w-4 h-4 text-green-600" />
                          <span className="text-xs font-medium text-green-800">
                            Optimized
                          </span>
                          <span className="text-xs text-green-600">
                            {formatFileSize(video.optimizationResult.originalSize)} → {formatFileSize(video.optimizationResult.optimizedSize)}
                          </span>
                          <Badge variant="outline" className="text-green-700 border-green-300">
                            {((1 - 1/video.optimizationResult.compressionRatio) * 100).toFixed(1)}% smaller
                          </Badge>
                        </div>
                        <span className="text-xs text-green-600">
                          {video.optimizationResult.processingTime}ms
                        </span>
                      </div>
                    )}

                    {/* Optimization Progress */}
                    {enableOptimization && video.status === 'processing' && video.optimizationProgress !== undefined && (
                      <div className="flex items-center space-x-2 p-2 bg-blue-50 rounded-lg border border-blue-200">
                        <Zap className="w-4 h-4 text-blue-600 animate-pulse" />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-medium text-blue-800">Optimizing...</span>
                            <span className="text-xs text-blue-600">{video.optimizationProgress}%</span>
                          </div>
                          <Progress value={video.optimizationProgress} className="h-1" />
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    {showControls && (
                      <div className="flex items-center space-x-2">
                        {video.status === 'completed' && video.mediaFile && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedVideo(video.mediaFile)}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                const url = videoUploadService.getVideoDownloadUrl(video.mediaFile!.id);
                                window.open(url, '_blank');
                              }}
                            >
                              <Download className="w-4 h-4 mr-1" />
                              Download
                            </Button>
                          </>
                        )}

                        {video.status === 'failed' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => retryUpload(video.id)}
                          >
                            <RotateCcw className="w-4 h-4 mr-1" />
                            Retry
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Video Player Modal */}
      {selectedVideo && (
        <VideoPlayer
          mediaFile={selectedVideo}
          isOpen={!!selectedVideo}
          onClose={() => setSelectedVideo(null)}
        />
      )}

      {/* Hidden video player for playback */}
      <video ref={videoRef} className="hidden" controls />
    </div>
  );
};

export default VideoUpload;