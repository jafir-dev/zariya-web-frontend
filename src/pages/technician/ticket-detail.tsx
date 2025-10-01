'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Alert, AlertDescription } from '@/components/ui/Alert';
import { Label } from '@/components/ui/Label';
import { Textarea } from '@/components/ui/Textarea';
import VideoPlayer from '@/components/ui/VideoPlayer';
import VideoThumbnailGrid from '@/components/ui/VideoThumbnailGrid';
import BeforeAfterMediaViewer from '@/components/ui/BeforeAfterMediaViewer';
import { useTechnicianTicket } from '@/hooks/useTechnicianTicket';
import { useUpdateTicketStatus } from '@/hooks/useUpdateTicketStatus';
import { useBeforeAfterMedia } from '@/hooks/useBeforeAfterMedia';
import { TechnicianTicket } from '@/types/technician';
import {
  PlayIcon,
  FileVideoIcon,
  ImageIcon,
  PaperclipIcon,
  DownloadIcon
} from 'lucide-react';

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'URGENT':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'HIGH':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'MEDIUM':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'LOW':
      return 'bg-green-100 text-green-800 border-green-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'COMPLETED':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'IN_PROGRESS':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'ASSIGNED':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export default function TechnicianTicketDetail() {
  const params = useParams();
  const router = useRouter();
  const ticketId = params.id as string;
  const [completionNotes, setCompletionNotes] = useState('');
  const [selectedMediaFile, setSelectedMediaFile] = useState<any>(null);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);

  const { ticket, loading, error, refetch } = useTechnicianTicket(ticketId);
  const { updateStatus, loading: updating, error: updateError } = useUpdateTicketStatus();
  const {
    beforeMedia,
    afterMedia,
    summary,
    loading: mediaLoading,
    error: mediaError
  } = useBeforeAfterMedia({ ticketId });

  const handleStatusUpdate = async (newStatus: string) => {
    try {
      await updateStatus(ticketId, {
        status: newStatus,
        completionNotes: newStatus === 'COMPLETED' ? completionNotes : undefined,
      });

      // Refresh ticket data
      await refetch();

      // Show success message
      alert(`Ticket status updated to ${newStatus.replace('_', ' ')}`);

      // Reset completion notes
      setCompletionNotes('');
    } catch (error) {
      console.error('Failed to update ticket status:', error);
    }
  };

  const handleMediaFileClick = (file: any) => {
    if (file.mimeType?.startsWith('video/')) {
      setSelectedMediaFile(file);
      setShowVideoPlayer(true);
    } else {
      // For images and other files, download them
      downloadFile(file);
    }
  };

  const getFileIcon = (file: any) => {
    if (file.mimeType?.startsWith('image/')) {
      return <ImageIcon className="w-5 h-5 text-blue-500" />;
    } else if (file.mimeType?.startsWith('video/')) {
      return <FileVideoIcon className="w-5 h-5 text-green-500" />;
    } else {
      return <PaperclipIcon className="w-5 h-5 text-gray-500" />;
    }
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

  const downloadFile = async (file: any) => {
    try {
      const response = await fetch(file.url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.originalFilename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading file:', error);
      alert('Failed to download file');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="container mx-auto p-6">
        <Alert className="mb-6" variant="destructive">
          <AlertDescription>
            {error || 'Ticket not found'}
          </AlertDescription>
        </Alert>
        <Button onClick={() => router.back()}>
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Ticket Details</h1>
          <p className="text-gray-600 mt-2">Ticket ID: {ticket.id}</p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={refetch} variant="outline">
            Refresh
          </Button>
          <Button onClick={() => router.back()} variant="outline">
            Back to Dashboard
          </Button>
        </div>
      </div>

      {updateError && (
        <Alert className="mb-6" variant="destructive">
          <AlertDescription>{updateError}</AlertDescription>
        </Alert>
      )}

      {mediaError && (
        <Alert className="mb-6" variant="destructive">
          <AlertDescription>Failed to load before/after media: {mediaError}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Ticket Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Ticket Header */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-xl mb-2">{ticket.title}</CardTitle>
                  <div className="flex items-center space-x-2">
                    <Badge className={getStatusColor(ticket.status)}>
                      {ticket.status.replace('_', ' ')}
                    </Badge>
                    <Badge className={getPriorityColor(ticket.priority)}>
                      {ticket.priority}
                    </Badge>
                    {ticket.category && (
                      <Badge variant="outline">
                        {ticket.category}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <Label className="text-gray-500">Created</Label>
                  <p>{new Date(ticket.createdAt).toLocaleString()}</p>
                </div>
                <div>
                  <Label className="text-gray-500">Last Updated</Label>
                  <p>{new Date(ticket.updatedAt).toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{ticket.description}</p>
            </CardContent>
          </Card>

          {/* Property Information */}
          <Card>
            <CardHeader>
              <CardTitle>Property Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <Label className="text-gray-500">Property Name</Label>
                  <p>{ticket.property.name}</p>
                </div>
                {ticket.property.unitNumber && (
                  <div>
                    <Label className="text-gray-500">Unit Number</Label>
                    <p>{ticket.property.unitNumber}</p>
                  </div>
                )}
                {ticket.property.floor && (
                  <div>
                    <Label className="text-gray-500">Floor</Label>
                    <p>{ticket.property.floor}</p>
                  </div>
                )}
                {ticket.property.area && (
                  <div>
                    <Label className="text-gray-500">Area</Label>
                    <p>{ticket.property.area}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* People Information */}
          <Card>
            <CardHeader>
              <CardTitle>People Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label className="text-gray-500">Created By</Label>
                  <p>{ticket.creator.name}</p>
                  <p className="text-sm text-gray-600">{ticket.creator.email}</p>
                </div>
                <div>
                  <Label className="text-gray-500">Supervisor</Label>
                  <p>{ticket.supervisor.name}</p>
                  <p className="text-sm text-gray-600">{ticket.supervisor.email}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Assignment Information */}
          {ticket.assignment && (
            <Card>
              <CardHeader>
                <CardTitle>Assignment Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <Label className="text-gray-500">Assigned At</Label>
                    <p>{new Date(ticket.assignment.assignedAt).toLocaleString()}</p>
                  </div>
                  <div>
                    <Label className="text-gray-500">Assignment Status</Label>
                    <Badge className={getStatusColor(ticket.assignment.status)}>
                      {ticket.assignment.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  {ticket.assignment.notes && (
                    <div>
                      <Label className="text-gray-500">Assignment Notes</Label>
                      <p>{ticket.assignment.notes}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Media Files */}
          {ticket.mediaFiles && ticket.mediaFiles.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Media Files ({ticket.mediaFiles.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {ticket.mediaFiles.map((file: any) => (
                    <div
                      key={file.id}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => handleMediaFileClick(file)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center">
                          {getFileIcon(file)}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-sm">{file.originalFilename}</div>
                          <div className="text-xs text-gray-500">
                            {formatFileSize(file.fileSize)} • {file.mimeType?.split('/')[0]?.toUpperCase() || 'FILE'}
                            {file.mimeType?.startsWith('video/') && file.metadata?.duration && (
                              <span> • {formatDuration(file.metadata.duration)}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {file.mimeType?.startsWith('video/') && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMediaFileClick(file);
                            }}
                          >
                            <PlayIcon className="w-4 h-4" />
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            downloadFile(file);
                          }}
                        >
                          <DownloadIcon className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Before & After Media Viewer */}
          <BeforeAfterMediaViewer
            ticketId={ticketId}
            beforeMedia={beforeMedia}
            afterMedia={afterMedia}
            showComparison={summary?.hasCompleteBeforeAfter}
            onMediaTap={(mediaFile) => {
              if (mediaFile.mimeType?.startsWith('video/')) {
                setSelectedMediaFile(mediaFile);
                setShowVideoPlayer(true);
              } else {
                // Handle image viewing or download
                downloadFile(mediaFile);
              }
            }}
          />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Update Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Status Update</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {ticket.status === 'COMPLETED' ? (
                <div className="text-center py-4">
                  <div className="text-green-600 mb-2">
                    <svg className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="font-medium">Ticket Completed</p>
                  <p className="text-sm text-gray-600">This ticket has been marked as completed.</p>
                </div>
              ) : (
                <>
                  {ticket.status === 'ASSIGNED' && (
                    <Button
                      className="w-full"
                      onClick={() => handleStatusUpdate('IN_PROGRESS')}
                      disabled={updating}
                    >
                      {updating ? 'Updating...' : 'Start Working'}
                    </Button>
                  )}

                  {ticket.status === 'IN_PROGRESS' && (
                    <>
                      <Button
                        className="w-full bg-green-600 hover:bg-green-700"
                        onClick={() => handleStatusUpdate('COMPLETED')}
                        disabled={updating}
                      >
                        {updating ? 'Updating...' : 'Mark as Completed'}
                      </Button>

                      <div className="space-y-2">
                        <Label htmlFor="completionNotes">Completion Notes (Optional)</Label>
                        <Textarea
                          id="completionNotes"
                          placeholder="Add any notes about the completion..."
                          value={completionNotes}
                          onChange={(e) => setCompletionNotes(e.target.value)}
                          rows={3}
                        />
                      </div>
                    </>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full" onClick={() => window.print()}>
                Print Ticket
              </Button>
              <Button variant="outline" className="w-full">
                Download PDF
              </Button>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm font-medium">Ticket Created</p>
                    <p className="text-xs text-gray-500">
                      {new Date(ticket.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                {ticket.assignment && (
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-purple-600 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium">Assigned to Technician</p>
                      <p className="text-xs text-gray-500">
                        {new Date(ticket.assignment.assignedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                )}
                {ticket.status === 'IN_PROGRESS' && (
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-orange-600 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium">In Progress</p>
                      <p className="text-xs text-gray-500">Work started</p>
                    </div>
                  </div>
                )}
                {ticket.status === 'COMPLETED' && (
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-green-600 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium">Completed</p>
                      <p className="text-xs text-gray-500">Work finished</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Video Player Dialog */}
      {selectedMediaFile && (
        <VideoPlayer
          mediaFile={selectedMediaFile}
          isOpen={showVideoPlayer}
          onClose={() => {
            setShowVideoPlayer(false);
            setSelectedMediaFile(null);
          }}
        />
      )}
    </div>
  );
}