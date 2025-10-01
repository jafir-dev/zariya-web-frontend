import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import {
  Ticket,
  TicketStatus,
  TicketPriority,
  MediaFile,
} from '@/types/ticket';
import { TicketService } from '@/lib/services/ticket.service';
import { AuthService } from '@/lib/services/auth.service';
import { VendorAssignmentDisplay } from '@/components/vendor/vendor-assignment-display';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { ErrorAlert } from '@/components/ui/error-alert';
import VideoPlayer from '@/components/ui/VideoPlayer';
import {
  ArrowLeftIcon,
  CalendarIcon,
  UserIcon,
  MapPinIcon,
  PaperclipIcon,
  CheckIcon,
  XIcon,
  MoreVerticalIcon,
  DownloadIcon,
  PlayIcon,
  FileVideoIcon,
  ImageIcon,
} from 'lucide-react';

const statusColors = {
  [TicketStatus.NEW]: 'bg-blue-100 text-blue-800',
  [TicketStatus.ASSIGNED]: 'bg-orange-100 text-orange-800',
  [TicketStatus.IN_PROGRESS]: 'bg-purple-100 text-purple-800',
  [TicketStatus.PENDING_QUOTE_APPROVAL]: 'bg-amber-100 text-amber-800',
  [TicketStatus.QUOTE_APPROVED]: 'bg-green-100 text-green-800',
  [TicketStatus.QUOTE_DECLINED]: 'bg-red-100 text-red-800',
  [TicketStatus.COMPLETED]: 'bg-teal-100 text-teal-800',
  [TicketStatus.CANCELLED]: 'bg-gray-100 text-gray-800',
};

const priorityColors = {
  [TicketPriority.LOW]: 'bg-blue-100 text-blue-800',
  [TicketPriority.MEDIUM]: 'bg-orange-100 text-orange-800',
  [TicketPriority.HIGH]: 'bg-red-100 text-red-800',
  [TicketPriority.URGENT]: 'bg-purple-100 text-purple-800',
};

const statusLabels = {
  [TicketStatus.NEW]: 'New',
  [TicketStatus.ASSIGNED]: 'Assigned',
  [TicketStatus.IN_PROGRESS]: 'In Progress',
  [TicketStatus.PENDING_QUOTE_APPROVAL]: 'Pending Quote',
  [TicketStatus.QUOTE_APPROVED]: 'Quote Approved',
  [TicketStatus.QUOTE_DECLINED]: 'Quote Declined',
  [TicketStatus.COMPLETED]: 'Completed',
  [TicketStatus.CANCELLED]: 'Cancelled',
};

const priorityLabels = {
  [TicketPriority.LOW]: 'Low',
  [TicketPriority.MEDIUM]: 'Medium',
  [TicketPriority.HIGH]: 'High',
  [TicketPriority.URGENT]: 'Urgent',
};

const TicketDetailsPage = () => {
  const router = useRouter();
  const { id } = router.query;
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [completionOtp, setCompletionOtp] = useState('');
  const [showOtpDialog, setShowOtpDialog] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [selectedMediaFile, setSelectedMediaFile] = useState<MediaFile | null>(null);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);

  useEffect(() => {
    if (!AuthService.isAuthenticated()) {
      router.push('/login');
      return;
    }

    if (id && typeof id === 'string') {
      loadTicket();
    }
  }, [id]);

  const loadTicket = async () => {
    try {
      setLoading(true);
      setError(null);
      const ticketData = await TicketService.getTicket(id as string);
      setTicket(ticketData);
    } catch (err) {
      console.error('Error loading ticket:', err);
      setError('Failed to load ticket. Please try again.');
      toast.error('Failed to load ticket');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteTicket = async () => {
    if (!completionOtp) {
      toast.error('Please enter the completion OTP');
      return;
    }

    try {
      const updatedTicket = await TicketService.completeTicket(id as string, completionOtp);
      setTicket(updatedTicket);
      setShowOtpDialog(false);
      setCompletionOtp('');
      toast.success('Ticket marked as completed');
    } catch (err) {
      console.error('Error completing ticket:', err);
      toast.error('Failed to complete ticket. Please check the OTP and try again.');
    }
  };

  const handleCancelTicket = async () => {
    if (!cancelReason.trim()) {
      toast.error('Please provide a reason for cancellation');
      return;
    }

    try {
      const updatedTicket = await TicketService.cancelTicket(id as string, cancelReason);
      setTicket(updatedTicket);
      setShowCancelDialog(false);
      setCancelReason('');
      toast.success('Ticket cancelled successfully');
    } catch (err) {
      console.error('Error cancelling ticket:', err);
      toast.error('Failed to cancel ticket. Please try again.');
    }
  };

  const handleApproveQuote = async () => {
    try {
      const updatedTicket = await TicketService.approveQuote(id as string);
      setTicket(updatedTicket);
      toast.success('Quote approved successfully');
    } catch (err) {
      console.error('Error approving quote:', err);
      toast.error('Failed to approve quote. Please try again.');
    }
  };

  const handleDeclineQuote = async () => {
    const reason = prompt('Please provide a reason for declining the quote:');
    if (!reason) return;

    try {
      const updatedTicket = await TicketService.declineQuote(id as string, reason);
      setTicket(updatedTicket);
      toast.success('Quote declined successfully');
    } catch (err) {
      console.error('Error declining quote:', err);
      toast.error('Failed to decline quote. Please try again.');
    }
  };

  const downloadFile = async (file: MediaFile) => {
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
    } catch (err) {
      console.error('Error downloading file:', err);
      toast.error('Failed to download file');
    }
  };

  const handleMediaFileClick = (file: MediaFile) => {
    if (file.mimeType.startsWith('video/')) {
      setSelectedMediaFile(file);
      setShowVideoPlayer(true);
    } else {
      // For images and other files, download them
      downloadFile(file);
    }
  };

  const getFileIcon = (file: MediaFile) => {
    if (file.mimeType.startsWith('image/')) {
      return <ImageIcon className="w-5 h-5 text-blue-500" />;
    } else if (file.mimeType.startsWith('video/')) {
      return <FileVideoIcon className="w-5 h-5 text-green-500" />;
    } else {
      return <PaperclipIcon className="w-5 h-5 text-gray-500" />;
    }
  };

  const formatDuration = (duration?: number) => {
    if (!duration) return '';
    const minutes = Math.floor(duration / 60);
    const seconds = Math.floor(duration % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const canCompleteTicket = ticket?.status === TicketStatus.IN_PROGRESS;
  const canCancelTicket = ![TicketStatus.COMPLETED, TicketStatus.CANCELLED].includes(ticket?.status!);
  const canApproveQuote = ticket?.status === TicketStatus.PENDING_QUOTE_APPROVAL;

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <ErrorAlert
          title="Error Loading Ticket"
          message={error}
          onRetry={loadTicket}
        />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="text-center py-12">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Ticket not found</h3>
            <p className="text-gray-600 mb-4">The ticket you're looking for doesn't exist.</p>
            <Link href="/tickets">
              <Button>
                <ArrowLeftIcon className="w-4 h-4 mr-2" />
                Back to Tickets
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link href="/tickets">
          <Button variant="outline">
            <ArrowLeftIcon className="w-4 h-4 mr-2" />
            Back to Tickets
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Ticket Header */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-2xl mb-2">{ticket.title}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge className={statusColors[ticket.status]}>
                      {statusLabels[ticket.status]}
                    </Badge>
                    <Badge className={priorityColors[ticket.priority]}>
                      {priorityLabels[ticket.priority]}
                    </Badge>
                    {ticket.category && (
                      <Badge variant="outline">
                        {ticket.category}
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  {canCompleteTicket && (
                    <Button onClick={() => setShowOtpDialog(true)}>
                      <CheckIcon className="w-4 h-4 mr-2" />
                      Complete
                    </Button>
                  )}
                  {canCancelTicket && (
                    <Button variant="outline" onClick={() => setShowCancelDialog(true)}>
                      <XIcon className="w-4 h-4 mr-2" />
                      Cancel
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 whitespace-pre-wrap">{ticket.description}</p>
            </CardContent>
          </Card>

          {/* Location Information */}
          <Card>
            <CardHeader>
              <CardTitle>Location</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <MapPinIcon className="w-4 h-4 text-gray-500" />
                  <span className="font-medium">{ticket.location.propertyName}</span>
                </div>
                {ticket.location.unitNumber && (
                  <div className="ml-6 text-gray-600">Unit: {ticket.location.unitNumber}</div>
                )}
                {ticket.location.floor && (
                  <div className="ml-6 text-gray-600">Floor: {ticket.location.floor}</div>
                )}
                {ticket.location.area && (
                  <div className="ml-6 text-gray-600">Area: {ticket.location.area}</div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Media Files */}
          {ticket.mediaFiles && ticket.mediaFiles.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Attached Files</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {ticket.mediaFiles.map((file) => (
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
                            {formatFileSize(file.fileSize)} • {file.mimeType.split('/')[0].toUpperCase()}
                            {file.mimeType.startsWith('video/') && file.metadata?.duration && (
                              <span> • {formatDuration(file.metadata.duration)}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {file.mimeType.startsWith('video/') && (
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
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Ticket Details */}
          <Card>
            <CardHeader>
              <CardTitle>Ticket Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="text-sm text-gray-500">Created</div>
                <div className="flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-gray-400" />
                  <span>{formatDate(ticket.createdAt)}</span>
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Last Updated</div>
                <div className="flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-gray-400" />
                  <span>{formatDate(ticket.updatedAt)}</span>
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Created By</div>
                <div className="flex items-center gap-2">
                  <UserIcon className="w-4 h-4 text-gray-400" />
                  <span>{ticket.creator.fullName}</span>
                </div>
              </div>
              {ticket.assignee && (
                <div>
                  <div className="text-sm text-gray-500">Assigned To</div>
                  <div className="flex items-center gap-2">
                    <UserIcon className="w-4 h-4 text-gray-400" />
                    <span>{ticket.assignee.fullName}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Vendor Assignment */}
          {(ticket.vendorAssignment || ticket.status === TicketStatus.ASSIGNED) && (
            <VendorAssignmentDisplay
              vendorAssignment={ticket.vendorAssignment}
              showContact={true}
              showActions={true}
              onContactVendor={() => {
                // Implement contact vendor functionality
                toast.info('Contact vendor functionality coming soon');
              }}
              onViewProfile={() => {
                if (ticket.vendorAssignment?.vendorId) {
                  router.push(`/vendor/${ticket.vendorAssignment.vendorId}`);
                }
              }}
            />
          )}

          {/* Quote Actions */}
          {canApproveQuote && (
            <Card>
              <CardHeader>
                <CardTitle>Quote Approval</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-gray-600">
                  A quote has been provided for this ticket. Please review and approve or decline.
                </p>
                <div className="flex gap-2">
                  <Button onClick={handleApproveQuote} className="flex-1">
                    <CheckIcon className="w-4 h-4 mr-2" />
                    Approve Quote
                  </Button>
                  <Button variant="outline" onClick={handleDeclineQuote} className="flex-1">
                    <XIcon className="w-4 h-4 mr-2" />
                    Decline Quote
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Completion OTP Dialog */}
      <Dialog open={showOtpDialog} onOpenChange={setShowOtpDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Complete Ticket</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Enter the completion OTP provided by the technician to mark this ticket as completed.
            </p>
            <input
              type="text"
              placeholder="Enter OTP"
              value={completionOtp}
              onChange={(e) => setCompletionOtp(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              maxLength={6}
            />
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowOtpDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleCompleteTicket}>
                Complete Ticket
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Cancel Ticket Dialog */}
      <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Ticket</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Please provide a reason for cancelling this ticket.
            </p>
            <textarea
              placeholder="Reason for cancellation..."
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
            />
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowCancelDialog(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleCancelTicket}>
                Cancel Ticket
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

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
};

export default TicketDetailsPage;