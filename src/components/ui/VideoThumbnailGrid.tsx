import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { VideoPlayer } from './VideoPlayer';
import { MediaFile } from '@/types/ticket';
import {
  Play,
  Download,
  Eye,
  Grid,
  List,
  Clock,
  HardDrive,
  Calendar,
  User,
  MoreVertical,
  Trash2,
  Share
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface VideoThumbnailGridProps {
  videos: MediaFile[];
  onVideoClick?: (video: MediaFile) => void;
  onVideoDownload?: (video: MediaFile) => void;
  onVideoDelete?: (videoId: string) => void;
  onVideoShare?: (video: MediaFile) => void;
  showControls?: boolean;
  maxVideos?: number;
  className?: string;
  compact?: boolean;
}

const VideoThumbnailGrid: React.FC<VideoThumbnailGridProps> = ({
  videos,
  onVideoClick,
  onVideoDownload,
  onVideoDelete,
  onVideoShare,
  showControls = true,
  maxVideos,
  className = '',
  compact = false,
}) => {
  const [selectedVideo, setSelectedVideo] = useState<MediaFile | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'date' | 'size' | 'name'>('date');

  const displayVideos = maxVideos ? videos.slice(0, maxVideos) : videos;

  // Sort videos based on selected criteria
  const sortedVideos = [...displayVideos].sort((a, b) => {
    switch (sortBy) {
      case 'date':
        return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
      case 'size':
        return b.fileSize - a.fileSize;
      case 'name':
        return a.originalFilename.localeCompare(b.originalFilename);
      default:
        return 0;
    }
  });

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (seconds?: number): string => {
    if (!seconds) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getVideoThumbnail = (video: MediaFile): string => {
    // Use thumbnail URL if available, otherwise fallback to video icon
    return video.thumbnailUrl || '/api/files/' + video.id + '/video/thumbnail';
  };

  const handleVideoClick = (video: MediaFile) => {
    if (onVideoClick) {
      onVideoClick(video);
    } else {
      setSelectedVideo(video);
    }
  };

  const handleDownload = async (video: MediaFile) => {
    if (onVideoDownload) {
      onVideoDownload(video);
      return;
    }

    try {
      const response = await fetch(`/api/files/${video.id}/download`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = video.originalFilename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading video:', error);
    }
  };

  const VideoCard: React.FC<{ video: MediaFile }> = ({ video }) => (
    <Card className={`group overflow-hidden transition-all hover:shadow-md cursor-pointer ${compact ? 'w-full' : ''}`}>
      <CardContent className="p-0">
        {/* Thumbnail Container */}
        <div
          className={`relative bg-gray-900 ${compact ? 'flex' : ''}`}
          onClick={() => handleVideoClick(video)}
        >
          {/* Thumbnail */}
          <div className={compact ? 'w-32 h-24' : 'aspect-video'}>
            <img
              src={getVideoThumbnail(video)}
              alt={video.originalFilename}
              className="w-full h-full object-cover"
              onError={(e) => {
                // Fallback to video icon if thumbnail fails to load
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                const fallback = document.createElement('div');
                fallback.className = 'w-full h-full flex items-center justify-center bg-gray-800';
                fallback.innerHTML = '<svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>';
                target.parentNode?.appendChild(fallback);
              }}
            />
          </div>

          {/* Play Button Overlay */}
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
            <div className="bg-white bg-opacity-90 rounded-full p-2 transform scale-90 group-hover:scale-100 transition-transform">
              <Play className="h-4 w-4 text-gray-900" />
            </div>
          </div>

          {/* Duration Badge */}
          {video.metadata?.duration && (
            <div className="absolute bottom-2 right-2">
              <Badge variant="secondary" className="bg-black bg-opacity-70 text-white text-xs">
                <Clock className="h-3 w-3 mr-1" />
                {formatDuration(video.metadata.duration)}
              </Badge>
            </div>
          )}

          {/* File Size Badge */}
          <div className="absolute bottom-2 left-2">
            <Badge variant="secondary" className="bg-black bg-opacity-70 text-white text-xs">
              <HardDrive className="h-3 w-3 mr-1" />
              {formatFileSize(video.fileSize)}
            </Badge>
          </div>
        </div>

        {/* Video Info */}
        <div className="p-3">
          <div className="space-y-2">
            {/* Filename */}
            <h4 className={`font-medium text-gray-900 truncate ${compact ? 'text-sm' : ''}`}>
              {video.originalFilename}
            </h4>

            {/* Metadata */}
            {!compact && (
              <div className="space-y-1">
                <div className="flex items-center text-xs text-gray-500">
                  <Calendar className="h-3 w-3 mr-1" />
                  {new Date(video.uploadedAt).toLocaleDateString()}
                </div>
                {video.uploadedBy && (
                  <div className="flex items-center text-xs text-gray-500">
                    <User className="h-3 w-3 mr-1" />
                    {video.uploadedBy}
                  </div>
                )}
                {video.metadata?.width && video.metadata?.height && (
                  <div className="text-xs text-gray-500">
                    {video.metadata.width}×{video.metadata.height}px
                  </div>
                )}
              </div>
            )}

            {/* Actions */}
            {showControls && (
              <div className="flex items-center justify-between pt-2">
                <div className="flex space-x-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleVideoClick(video);
                    }}
                  >
                    <Eye className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownload(video);
                    }}
                  >
                    <Download className="h-3 w-3" />
                  </Button>
                </div>

                {(onVideoDelete || onVideoShare) && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MoreVertical className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {onVideoShare && (
                        <DropdownMenuItem onClick={() => onVideoShare(video)}>
                          <Share className="h-4 w-4 mr-2" />
                          Share
                        </DropdownMenuItem>
                      )}
                      {onVideoDelete && (
                        <DropdownMenuItem
                          onClick={() => onVideoDelete(video.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const VideoListItem: React.FC<{ video: MediaFile }> = ({ video }) => (
    <Card className="hover:shadow-md transition-all cursor-pointer">
      <CardContent className="p-0">
        <div className="flex items-center">
          {/* Thumbnail */}
          <div
            className="w-32 h-24 bg-gray-900 relative flex-shrink-0"
            onClick={() => handleVideoClick(video)}
          >
            <img
              src={getVideoThumbnail(video)}
              alt={video.originalFilename}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-30 transition-all flex items-center justify-center">
              <div className="bg-white bg-opacity-90 rounded-full p-2">
                <Play className="h-4 w-4 text-gray-900" />
              </div>
            </div>
          </div>

          {/* Video Info */}
          <div className="flex-1 p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-gray-900 truncate">
                  {video.originalFilename}
                </h4>
                <div className="flex items-center space-x-2">
                  <Badge variant="secondary" className="text-xs">
                    <Clock className="h-3 w-3 mr-1" />
                    {formatDuration(video.metadata?.duration)}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    <HardDrive className="h-3 w-3 mr-1" />
                    {formatFileSize(video.fileSize)}
                  </Badge>
                </div>
              </div>

              <div className="flex items-center space-x-4 text-xs text-gray-500">
                <div className="flex items-center">
                  <Calendar className="h-3 w-3 mr-1" />
                  {new Date(video.uploadedAt).toLocaleDateString()}
                </div>
                {video.metadata?.width && video.metadata?.height && (
                  <div>
                    {video.metadata.width}×{video.metadata.height}px
                  </div>
                )}
                {video.uploadedBy && (
                  <div className="flex items-center">
                    <User className="h-3 w-3 mr-1" />
                    {video.uploadedBy}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          {showControls && (
            <div className="p-4 flex items-center space-x-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleVideoClick(video)}
              >
                <Eye className="h-4 w-4 mr-2" />
                Play
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleDownload(video)}
              >
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Videos {videos.length > 0 && `(${videos.length})`}
          </h3>
          {maxVideos && videos.length > maxVideos && (
            <p className="text-sm text-gray-500">
              Showing {maxVideos} of {videos.length} videos
            </p>
          )}
        </div>

        {!compact && videos.length > 0 && (
          <div className="flex items-center space-x-2">
            {/* Sort Controls */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="text-sm border border-gray-300 rounded px-2 py-1"
            >
              <option value="date">Sort by Date</option>
              <option value="size">Sort by Size</option>
              <option value="name">Sort by Name</option>
            </select>

            {/* View Mode Toggle */}
            <div className="flex border border-gray-300 rounded">
              <Button
                size="sm"
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                onClick={() => setViewMode('grid')}
                className="rounded-r-none"
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                onClick={() => setViewMode('list')}
                className="rounded-l-none"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Video Grid/List */}
      {videos.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="space-y-2">
              <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                <Play className="h-6 w-6 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">No videos found</h3>
              <p className="text-gray-500">
                No video files have been uploaded yet.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
              : 'space-y-3'
          }
        >
          {sortedVideos.map((video) =>
            viewMode === 'grid' ? (
              <VideoCard key={video.id} video={video} />
            ) : (
              <VideoListItem key={video.id} video={video} />
            )
          )}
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
    </div>
  );
};

export default VideoThumbnailGrid;