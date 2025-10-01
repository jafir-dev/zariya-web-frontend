'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import VideoPlayer from './VideoPlayer';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './Card';
import { Button } from './Button';
import { Badge } from './Badge';
import { Alert, AlertDescription } from './Alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './Dialog';
import {
  PhotoIcon,
  VideoCameraIcon,
  ArrowsPointingOutIcon,
  ArrowsPointingInIcon,
  DownloadIcon,
  EyeIcon,
} from '@lucide-react';

interface MediaFile {
  id: string;
  originalFilename: string;
  mimeType: string;
  fileSize: number;
  category: string;
  cdnUrl?: string;
  storagePath?: string;
  metadata?: {
    width?: number;
    height?: number;
    duration?: number;
    thumbnail?: string;
    uploadTime?: string;
  };
  createdAt: string;
}

interface BeforeAfterMediaViewerProps {
  ticketId: string;
  beforeMedia: MediaFile[];
  afterMedia: MediaFile[];
  showComparison?: boolean;
  onMediaTap?: (mediaFile: MediaFile) => void;
  className?: string;
}

const MediaItem: React.FC<{
  mediaFile: MediaFile;
  onClick: (mediaFile: MediaFile) => void;
  onDownload: (mediaFile: MediaFile) => void;
}> = ({ mediaFile, onClick, onDownload }) => {
  const [imageError, setImageError] = useState(false);
  const [loading, setLoading] = useState(true);

  const isVideo = mediaFile.mimeType?.startsWith('video/');
  const isImage = mediaFile.mimeType?.startsWith('image/');
  const mediaUrl = mediaFile.cdnUrl || mediaFile.storagePath;

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDownload(mediaFile);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (duration?: number) => {
    if (!duration) return '';
    const minutes = Math.floor(duration / 60);
    const seconds = Math.floor(duration % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative group cursor-pointer" onClick={() => onClick(mediaFile)}>
      <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
        {isVideo ? (
          <div className="relative w-full h-full">
            <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
              <VideoCameraIcon className="w-12 h-12 text-gray-400" />
            </div>
            <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="bg-white rounded-full p-2">
                <EyeIcon className="w-6 h-6 text-gray-800" />
              </div>
            </div>
            {mediaFile.metadata?.duration && (
              <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">
                {formatDuration(mediaFile.metadata.duration)}
              </div>
            )}
          </div>
        ) : isImage && mediaUrl && !imageError ? (
          <>
            <Image
              src={mediaUrl}
              alt={mediaFile.originalFilename}
              fill
              className="object-cover"
              onLoad={() => setLoading(false)}
              onError={() => setImageError(true)}
            />
            {loading && (
              <div className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center">
                <PhotoIcon className="w-8 h-8 text-gray-400" />
              </div>
            )}
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-opacity flex items-center justify-center">
              <EyeIcon className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full">
            <PhotoIcon className="w-12 h-12 text-gray-400" />
          </div>
        )}
      </div>

      <div className="mt-2">
        <p className="text-sm font-medium text-gray-900 truncate" title={mediaFile.originalFilename}>
          {mediaFile.originalFilename}
        </p>
        <div className="flex items-center justify-between mt-1">
          <Badge variant="outline" className="text-xs">
            {mediaFile.category?.replace('_', ' ')}
          </Badge>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDownload}
            className="p-1 h-auto"
          >
            <DownloadIcon className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-xs text-gray-500 mt-1">
          {formatFileSize(mediaFile.fileSize)} • {mediaFile.mimeType?.split('/')[0]?.toUpperCase()}
        </p>
      </div>
    </div>
  );
};

const MediaDialog: React.FC<{
  mediaFile: MediaFile;
  isOpen: boolean;
  onClose: () => void;
  onDownload: (mediaFile: MediaFile) => void;
}> = ({ mediaFile, isOpen, onClose, onDownload }) => {
  const isVideo = mediaFile.mimeType?.startsWith('video/');
  const isImage = mediaFile.mimeType?.startsWith('image/');
  const mediaUrl = mediaFile.cdnUrl || mediaFile.storagePath;

  const handleDownload = () => {
    onDownload(mediaFile);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>{mediaFile.originalFilename}</DialogTitle>
          <DialogDescription>
            {mediaFile.category?.replace('_', ' ')} • {formatFileSize(mediaFile.fileSize)} • {mediaFile.mimeType}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-auto">
          {isVideo ? (
            <VideoPlayer
              mediaFile={mediaFile}
              isOpen={isOpen}
              onClose={onClose}
            />
          ) : isImage && mediaUrl ? (
            <div className="relative">
              <Image
                src={mediaUrl}
                alt={mediaFile.originalFilename}
                width={800}
                height={600}
                className="max-w-full max-h-[60vh] object-contain mx-auto"
              />
              {mediaFile.metadata?.width && mediaFile.metadata?.height && (
                <div className="absolute bottom-4 left-4 bg-black bg-opacity-75 text-white text-sm px-3 py-1 rounded">
                  {mediaFile.metadata.width} × {mediaFile.metadata.height}px
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 bg-gray-100 rounded-lg">
              <div className="text-center">
                <PhotoIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Cannot preview this file</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-between items-center pt-4 border-t">
          <div className="text-sm text-gray-500">
            Uploaded: {new Date(mediaFile.createdAt).toLocaleString()}
          </div>
          <Button onClick={handleDownload}>
            <DownloadIcon className="w-4 h-4 mr-2" />
            Download
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default function BeforeAfterMediaViewer({
  ticketId,
  beforeMedia,
  afterMedia,
  showComparison = false,
  onMediaTap,
  className = '',
}: BeforeAfterMediaViewerProps) {
  const [viewMode, setViewMode] = useState<'separate' | 'comparison'>('separate');
  const [selectedMedia, setSelectedMedia] = useState<MediaFile | null>(null);
  const [isMediaDialogOpen, setIsMediaDialogOpen] = useState(false);

  useEffect(() => {
    setViewMode(showComparison ? 'comparison' : 'separate');
  }, [showComparison]);

  const handleMediaClick = (mediaFile: MediaFile) => {
    if (onMediaTap) {
      onMediaTap(mediaFile);
    } else {
      setSelectedMedia(mediaFile);
      setIsMediaDialogOpen(true);
    }
  };

  const handleMediaDownload = async (mediaFile: MediaFile) => {
    try {
      const mediaUrl = mediaFile.cdnUrl || mediaFile.storagePath;
      if (!mediaUrl) return;

      const response = await fetch(mediaUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = mediaFile.originalFilename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading file:', error);
      alert('Failed to download file');
    }
  };

  const toggleViewMode = () => {
    setViewMode(viewMode === 'separate' ? 'comparison' : 'separate');
  };

  const hasBeforeMedia = beforeMedia.length > 0;
  const hasAfterMedia = afterMedia.length > 0;
  const canCompare = hasBeforeMedia && hasAfterMedia;

  if (!hasBeforeMedia && !hasAfterMedia) {
    return (
      <Card className={className}>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <PhotoIcon className="w-16 h-16 text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Before/After Media</h3>
          <p className="text-gray-500 text-center">
            No before or after media has been uploaded for this ticket yet.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <PhotoIcon className="w-5 h-5" />
                Before & After Media
              </CardTitle>
              <CardDescription>
                {hasBeforeMedia && `${beforeMedia.length} before photo${beforeMedia.length > 1 ? 's' : ''}`}
                {hasBeforeMedia && hasAfterMedia && ' • '}
                {hasAfterMedia && `${afterMedia.length} after photo${afterMedia.length > 1 ? 's' : ''}`}
              </CardDescription>
            </div>

            {canCompare && (
              <Button
                variant="outline"
                size="sm"
                onClick={toggleViewMode}
                className="flex items-center gap-2"
              >
                {viewMode === 'comparison' ? (
                  <>
                    <ArrowsPointingInIcon className="w-4 h-4" />
                    Separate View
                  </>
                ) : (
                  <>
                    <ArrowsPointingOutIcon className="w-4 h-4" />
                    Compare Side by Side
                  </>
                )}
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent>
          {viewMode === 'comparison' && canCompare ? (
            <div className="space-y-4">
              {/* Header */}
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    Before Work
                  </Badge>
                </div>
                <div className="text-center">
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    After Work
                  </Badge>
                </div>
              </div>

              {/* Comparison Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  {beforeMedia.map((mediaFile, index) => (
                    <div key={mediaFile.id} className="h-64">
                      <MediaItem
                        mediaFile={mediaFile}
                        onClick={handleMediaClick}
                        onDownload={handleMediaDownload}
                      />
                    </div>
                  ))}
                </div>
                <div className="space-y-4">
                  {afterMedia.map((mediaFile, index) => (
                    <div key={mediaFile.id} className="h-64">
                      <MediaItem
                        mediaFile={mediaFile}
                        onClick={handleMediaClick}
                        onDownload={handleMediaDownload}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Before Media Section */}
              {hasBeforeMedia && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                      Before Work ({beforeMedia.length})
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {beforeMedia.map((mediaFile) => (
                      <div key={mediaFile.id} className="h-48">
                        <MediaItem
                          mediaFile={mediaFile}
                          onClick={handleMediaClick}
                          onDownload={handleMediaDownload}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* After Media Section */}
              {hasAfterMedia && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                      After Work ({afterMedia.length})
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {afterMedia.map((mediaFile) => (
                      <div key={mediaFile.id} className="h-48">
                        <MediaItem
                          mediaFile={mediaFile}
                          onClick={handleMediaClick}
                          onDownload={handleMediaDownload}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Media Dialog */}
      {selectedMedia && (
        <MediaDialog
          mediaFile={selectedMedia}
          isOpen={isMediaDialogOpen}
          onClose={() => setIsMediaDialogOpen(false)}
          onDownload={handleMediaDownload}
        />
      )}
    </div>
  );
}