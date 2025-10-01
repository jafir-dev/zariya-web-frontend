import React, { useState, useRef, useEffect } from 'react';
import { VideoPlayer } from './VideoPlayer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Download,
  Trash2,
  FileVideo,
  Clock,
  Ruler,
  HardDrive
} from 'lucide-react';

interface VideoMetadata {
  width?: number;
  height?: number;
  duration?: number;
  size: number;
  format: string;
  frameRate?: number;
  bitrate?: number;
}

interface VideoPreviewProps {
  videoFile: File;
  videoUrl: string;
  thumbnailUrl?: string;
  metadata?: VideoMetadata;
  onRemove?: () => void;
  onDownload?: () => void;
  showControls?: boolean;
  autoPlay?: boolean;
  className?: string;
  compact?: boolean;
}

export const VideoPreview: React.FC<VideoPreviewProps> = ({
  videoFile,
  videoUrl,
  thumbnailUrl,
  metadata,
  onRemove,
  onDownload,
  showControls = true,
  autoPlay = false,
  className = '',
  compact = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => setCurrentTime(video.currentTime);
    const handleLoadedMetadata = () => {
      setDuration(video.duration);
      setVolume(video.volume);
    };
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleVolumeChange = () => {
      setIsMuted(video.muted);
      setVolume(video.volume);
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('volumechange', handleVolumeChange);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('volumechange', handleVolumeChange);
    };
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play();
    } else {
      video.pause();
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = !video.muted;
  };

  const handleVolumeChange = (newVolume: number) => {
    const video = videoRef.current;
    if (!video) return;

    video.volume = newVolume;
    setVolume(newVolume);
  };

  const handleProgress = (progress: number) => {
    const video = videoRef.current;
    if (!video || !duration) return;

    video.currentTime = (progress / 100) * duration;
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const formatResolution = (width?: number, height?: number): string => {
    if (!width || !height) return 'Unknown';
    return `${width}×${height}`;
  };

  if (compact) {
    return (
      <Card className={`w-full ${className}`}>
        <CardContent className="p-3">
          <div className="flex items-center space-x-3">
            {/* Thumbnail */}
            <div className="flex-shrink-0 relative">
              {thumbnailUrl ? (
                <img
                  src={thumbnailUrl}
                  alt={videoFile.name}
                  className="w-16 h-16 object-cover rounded-md cursor-pointer"
                  onClick={() => setShowVideoPlayer(true)}
                />
              ) : (
                <div className="w-16 h-16 bg-gray-200 rounded-md flex items-center justify-center cursor-pointer"
                     onClick={() => setShowVideoPlayer(true)}>
                  <FileVideo className="h-6 w-6 text-gray-400" />
                </div>
              )}
              <div className="absolute inset-0 bg-black bg-opacity-30 rounded-md flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer"
                   onClick={() => setShowVideoPlayer(true)}>
                <Play className="h-4 w-4 text-white" />
              </div>
            </div>

            {/* Video Info */}
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-gray-900 truncate">
                {videoFile.name}
              </h4>
              <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                <span>{formatFileSize(videoFile.size)}</span>
                {metadata?.duration && (
                  <>
                    <span>•</span>
                    <span className="flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      {formatDuration(metadata.duration)}
                    </span>
                  </>
                )}
                {metadata?.width && metadata?.height && (
                  <>
                    <span>•</span>
                    <span className="flex items-center">
                      <Ruler className="h-3 w-3 mr-1" />
                      {formatResolution(metadata.width, metadata.height)}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex-shrink-0 flex space-x-1">
              {onDownload && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={onDownload}
                  className="h-8 w-8 p-0"
                >
                  <Download className="h-4 w-4" />
                </Button>
              )}
              {onRemove && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={onRemove}
                  className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>

          {/* Hidden video element */}
          <video
            ref={videoRef}
            src={videoUrl}
            className="hidden"
            preload="metadata"
          />

          {/* Video Player Modal */}
          {showVideoPlayer && (
            <VideoPlayer
              mediaFile={{
                id: '',
                filename: videoFile.name,
                originalName: videoFile.name,
                filePath: videoUrl,
                fileType: 'video',
                fileSize: videoFile.size,
                uploadedAt: new Date().toISOString(),
              }}
              isOpen={showVideoPlayer}
              onClose={() => setShowVideoPlayer(false)}
            />
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`w-full ${className}`}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center justify-between">
          <span className="flex items-center">
            <FileVideo className="h-5 w-5 mr-2" />
            Video Preview
          </span>
          <div className="flex items-center space-x-2">
            {onDownload && (
              <Button
                size="sm"
                variant="outline"
                onClick={onDownload}
              >
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            )}
            {onRemove && (
              <Button
                size="sm"
                variant="destructive"
                onClick={onRemove}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Remove
              </Button>
            )}
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Video Thumbnail/Player */}
        <div className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden">
          <video
            ref={videoRef}
            src={videoUrl}
            poster={thumbnailUrl}
            className="w-full h-full object-contain"
            controls={false}
            preload="metadata"
            onClick={togglePlay}
          />

          {/* Play/Pause Overlay */}
          {showControls && (
            <div
              className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center cursor-pointer opacity-0 hover:opacity-100 transition-opacity"
              onClick={togglePlay}
            >
              <div className="bg-white bg-opacity-90 rounded-full p-4">
                {isPlaying ? (
                  <Pause className="h-8 w-8 text-gray-900" />
                ) : (
                  <Play className="h-8 w-8 text-gray-900" />
                )}
              </div>
            </div>
          )}

          {/* Full Screen Button */}
          {showControls && (
            <Button
              size="sm"
              variant="ghost"
              className="absolute top-2 right-2 h-8 w-8 p-0 bg-black bg-opacity-50 text-white hover:bg-opacity-70"
              onClick={() => setShowVideoPlayer(true)}
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Video Controls */}
        {showControls && (
          <div className="space-y-3">
            {/* Progress Bar */}
            {duration > 0 && (
              <div className="space-y-2">
                <Progress
                  value={duration > 0 ? (currentTime / duration) * 100 : 0}
                  className="w-full h-2 cursor-pointer"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const percentage = (x / rect.width) * 100;
                    handleProgress(percentage);
                  }}
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>{formatDuration(currentTime)}</span>
                  <span>{formatDuration(duration)}</span>
                </div>
              </div>
            )}

            {/* Control Buttons */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={togglePlay}
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={toggleMute}
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </Button>

                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={volume}
                  onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                  className="w-20"
                />
              </div>

              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowVideoPlayer(true)}
              >
                <Maximize2 className="h-4 w-4 mr-2" />
                Full Screen
              </Button>
            </div>
          </div>
        )}

        {/* Video Metadata */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="flex items-center space-x-2">
            <HardDrive className="h-4 w-4 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">File Size</p>
              <p className="text-sm font-medium">{formatFileSize(videoFile.size)}</p>
            </div>
          </div>

          {metadata?.duration && (
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-gray-400" />
              <div>
                <p className="text-xs text-gray-500">Duration</p>
                <p className="text-sm font-medium">{formatDuration(metadata.duration)}</p>
              </div>
            </div>
          )}

          {metadata?.width && metadata?.height && (
            <div className="flex items-center space-x-2">
              <Ruler className="h-4 w-4 text-gray-400" />
              <div>
                <p className="text-xs text-gray-500">Resolution</p>
                <p className="text-sm font-medium">{formatResolution(metadata.width, metadata.height)}</p>
              </div>
            </div>
          )}

          <div className="flex items-center space-x-2">
            <FileVideo className="h-4 w-4 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Format</p>
              <p className="text-sm font-medium uppercase">{metadata?.format || 'Unknown'}</p>
            </div>
          </div>
        </div>

        {/* Additional Technical Details */}
        {metadata && (
          <div className="space-y-2">
            <h5 className="text-sm font-medium text-gray-700">Technical Details</h5>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
              {metadata.bitrate && (
                <div>
                  <span className="text-gray-500">Bitrate: </span>
                  <span className="font-medium">{(metadata.bitrate / 1000).toFixed(1)} Mbps</span>
                </div>
              )}
              {metadata.frameRate && (
                <div>
                  <span className="text-gray-500">Frame Rate: </span>
                  <span className="font-medium">{metadata.frameRate} fps</span>
                </div>
              )}
              <div>
                <span className="text-gray-500">Created: </span>
                <span className="font-medium">{new Date(videoFile.lastModified).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        )}

        {/* Video Player Modal */}
        {showVideoPlayer && (
          <VideoPlayer
            mediaFile={{
              id: '',
              filename: videoFile.name,
              originalName: videoFile.name,
              filePath: videoUrl,
              fileType: 'video',
              fileSize: videoFile.size,
              uploadedAt: new Date().toISOString(),
            }}
            isOpen={showVideoPlayer}
            onClose={() => setShowVideoPlayer(false)}
          />
        )}
      </CardContent>
    </Card>
  );
};