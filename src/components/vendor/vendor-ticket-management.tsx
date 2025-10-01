'use client';

import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { VendorService } from '@/shared/services/vendor.service';
import { TicketService } from '@/shared/services/ticket.service';
import { VendorAssignment, VendorAssignmentStatus } from '@/shared/types/vendor';
import { TicketStatus } from '@/shared/types/ticket';
import { format } from 'date-fns';
import { toast } from 'sonner';

interface VendorTicketManagementProps {
  userId: string;
}

interface TicketDetail {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: string;
  location: {
    propertyName: string;
    unitNumber?: string;
    floor?: string;
    area?: string;
  };
  createdAt: Date;
  updatedAt: Date;
  assignment: VendorAssignment;
  messages: Array<{
    id: string;
    message: string;
    sender: string;
    timestamp: Date;
  }>;
}

export function VendorTicketManagement({ userId }: VendorTicketManagementProps) {
  const [assignments, setAssignments] = useState<VendorAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<TicketDetail | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [isCompletionDialogOpen, setIsCompletionDialogOpen] = useState(false);
  const [completionNotes, setCompletionNotes] = useState('');
  const [activeTab, setActiveTab] = useState('assigned');
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    loadAssignments();
  }, [userId]);

  const loadAssignments = async () => {
    try {
      setLoading(true);
      const response = await VendorService.getVendorAssignments(userId);
      setAssignments(response.assignments);
    } catch (err: any) {
      console.error('Failed to load assignments:', err);
      setError(err.message || 'Failed to load assignments');
    } finally {
      setLoading(false);
    }
  };

  const getFilteredAssignments = () => {
    switch (activeTab) {
      case 'assigned':
        return assignments.filter(a => a.status === VendorAssignmentStatus.PENDING || a.status === 'VENDOR_ASSIGNED');
      case 'inProgress':
        return assignments.filter(a => a.status === VendorAssignmentStatus.IN_PROGRESS || a.status === 'VENDOR_IN_PROGRESS');
      case 'completed':
        return assignments.filter(a => a.status === VendorAssignmentStatus.COMPLETED || a.status === 'VENDOR_COMPLETED');
      default:
        return assignments;
    }
  };

  const acceptAssignment = async (assignmentId: string) => {
    try {
      await VendorService.acceptVendorAssignment(assignmentId);
      toast.success('Assignment accepted successfully!');
      loadAssignments();
    } catch (err: any) {
      toast.error(err.message || 'Failed to accept assignment');
    }
  };

  const completeAssignment = async () => {
    if (!selectedTicket || !completionNotes.trim()) {
      toast.error('Please provide completion notes');
      return;
    }

    try {
      await VendorService.completeVendorAssignment(selectedTicket.assignment.id, completionNotes);
      toast.success('Assignment completed successfully!');
      setIsCompletionDialogOpen(false);
      setCompletionNotes('');
      setSelectedTicket(null);
      loadAssignments();
    } catch (err: any) {
      toast.error(err.message || 'Failed to complete assignment');
    }
  };

  const openTicketDetails = async (assignment: VendorAssignment) => {
    try {
      // In a real implementation, this would fetch detailed ticket information
      const ticketDetail: TicketDetail = {
        id: assignment.ticketId,
        title: `Ticket #${assignment.ticketId}`,
        description: 'Sample ticket description - would be fetched from API',
        status: TicketStatus.ASSIGNED,
        priority: 'MEDIUM',
        location: {
          propertyName: 'Sample Property',
          unitNumber: '101',
        },
        createdAt: assignment.createdAt,
        updatedAt: assignment.updatedAt,
        assignment,
        messages: [
          {
            id: '1',
            message: 'Please complete this maintenance task as soon as possible.',
            sender: 'Property Manager',
            timestamp: new Date(),
          },
        ],
      };

      setSelectedTicket(ticketDetail);
      setIsDetailDialogOpen(true);
    } catch (err: any) {
      toast.error('Failed to load ticket details');
    }
  };

  const getStatusColor = (status: VendorAssignmentStatus) => {
    switch (status) {
      case VendorAssignmentStatus.PENDING:
      case 'VENDOR_ASSIGNED':
        return 'secondary';
      case VendorAssignmentStatus.IN_PROGRESS:
      case 'VENDOR_IN_PROGRESS':
        return 'default';
      case VendorAssignmentStatus.COMPLETED:
      case 'VENDOR_COMPLETED':
        return 'default';
      case VendorAssignmentStatus.DECLINED:
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const getStatusText = (status: VendorAssignmentStatus) => {
    switch (status) {
      case VendorAssignmentStatus.PENDING:
        return 'Pending';
      case 'VENDOR_ASSIGNED':
        return 'Assigned';
      case VendorAssignmentStatus.IN_PROGRESS:
      case 'VENDOR_IN_PROGRESS':
        return 'In Progress';
      case VendorAssignmentStatus.COMPLETED:
      case 'VENDOR_COMPLETED':
        return 'Completed';
      case VendorAssignmentStatus.DECLINED:
        return 'Declined';
      default:
        return status;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'urgent':
        return 'destructive';
      case 'high':
        return 'destructive';
      case 'medium':
        return 'default';
      case 'low':
        return 'secondary';
      default:
        return 'secondary';
    }
  };

  const filteredAssignments = getFilteredAssignments();

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <div>Loading assignments...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              {assignments.filter(a => a.status === VendorAssignmentStatus.PENDING || a.status === 'VENDOR_ASSIGNED').length}
            </div>
            <p className="text-xs text-muted-foreground">Assigned</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              {assignments.filter(a => a.status === VendorAssignmentStatus.IN_PROGRESS || a.status === 'VENDOR_IN_PROGRESS').length}
            </div>
            <p className="text-xs text-muted-foreground">In Progress</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              {assignments.filter(a => a.status === VendorAssignmentStatus.COMPLETED || a.status === 'VENDOR_COMPLETED').length}
            </div>
            <p className="text-xs text-muted-foreground">Completed</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              {assignments.length}
            </div>
            <p className="text-xs text-muted-foreground">Total Jobs</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader>
          <CardTitle>My Assignments</CardTitle>
          <CardDescription>
            Manage your assigned maintenance and service requests
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="assigned">
                Assigned ({assignments.filter(a => a.status === VendorAssignmentStatus.PENDING || a.status === 'VENDOR_ASSIGNED').length})
              </TabsTrigger>
              <TabsTrigger value="inProgress">
                In Progress ({assignments.filter(a => a.status === VendorAssignmentStatus.IN_PROGRESS || a.status === 'VENDOR_IN_PROGRESS').length})
              </TabsTrigger>
              <TabsTrigger value="completed">
                Completed ({assignments.filter(a => a.status === VendorAssignmentStatus.COMPLETED || a.status === 'VENDOR_COMPLETED').length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="mt-4">
              {filteredAssignments.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No assignments found in this category
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredAssignments.map((assignment) => (
                    <Card key={assignment.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="font-semibold">Ticket #{assignment.ticketId}</h4>
                              <Badge variant={getStatusColor(assignment.status)}>
                                {getStatusText(assignment.status)}
                              </Badge>
                              <Badge variant={getPriorityColor('MEDIUM')}>
                                Medium Priority
                              </Badge>
                            </div>

                            <div className="text-sm text-gray-600 mb-2">
                              Assigned on {format(new Date(assignment.createdAt), 'MMM dd, yyyy')}
                            </div>

                            {assignment.expectedCompletionDate && (
                              <div className="text-sm text-gray-600 mb-2">
                                Expected completion: {format(new Date(assignment.expectedCompletionDate), 'MMM dd, yyyy')}
                              </div>
                            )}

                            {assignment.quotedPrice && (
                              <div className="text-sm font-medium text-green-600 mb-2">
                                Quoted Price: ${assignment.quotedPrice}
                              </div>
                            )}

                            {assignment.notes && (
                              <div className="text-sm text-gray-700 mb-3">
                                <strong>Notes:</strong> {assignment.notes}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-col gap-2 ml-4">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openTicketDetails(assignment)}
                            >
                              View Details
                            </Button>

                            {(assignment.status === VendorAssignmentStatus.PENDING || assignment.status === 'VENDOR_ASSIGNED') && (
                              <Button
                                size="sm"
                                onClick={() => acceptAssignment(assignment.id)}
                              >
                                Accept
                              </Button>
                            )}

                            {(assignment.status === VendorAssignmentStatus.IN_PROGRESS || assignment.status === 'VENDOR_IN_PROGRESS') && (
                              <Button
                                size="sm"
                                onClick={() => {
                                  setSelectedTicket({
                                    id: assignment.ticketId,
                                    title: `Ticket #${assignment.ticketId}`,
                                    description: 'Sample description',
                                    status: TicketStatus.IN_PROGRESS,
                                    priority: 'MEDIUM',
                                    location: { propertyName: 'Sample Property' },
                                    createdAt: assignment.createdAt,
                                    updatedAt: assignment.updatedAt,
                                    assignment,
                                    messages: [],
                                  });
                                  setIsCompletionDialogOpen(true);
                                }}
                              >
                                Mark Complete
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Ticket Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Ticket Details</DialogTitle>
            <DialogDescription>
              View detailed information about this maintenance request
            </DialogDescription>
          </DialogHeader>

          {selectedTicket && (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Ticket ID</Label>
                  <div className="mt-1">{selectedTicket.id}</div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Status</Label>
                  <div className="mt-1">
                    <Badge variant={getStatusColor(selectedTicket.assignment.status)}>
                      {getStatusText(selectedTicket.assignment.status)}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Priority</Label>
                  <div className="mt-1">
                    <Badge variant={getPriorityColor(selectedTicket.priority)}>
                      {selectedTicket.priority}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Assigned Date</Label>
                  <div className="mt-1">{format(new Date(selectedTicket.assignment.createdAt), 'MMM dd, yyyy')}</div>
                </div>
              </div>

              {/* Location */}
              <div>
                <Label className="text-sm font-medium">Location</Label>
                <div className="mt-1">
                  {selectedTicket.location.propertyName}
                  {selectedTicket.location.unitNumber && `, Unit ${selectedTicket.location.unitNumber}`}
                  {selectedTicket.location.floor && `, Floor ${selectedTicket.location.floor}`}
                </div>
              </div>

              {/* Description */}
              <div>
                <Label className="text-sm font-medium">Description</Label>
                <div className="mt-1">{selectedTicket.description}</div>
              </div>

              {/* Assignment Details */}
              <div>
                <Label className="text-sm font-medium">Assignment Details</Label>
                <div className="mt-2 space-y-1 text-sm">
                  {selectedTicket.assignment.quotedPrice && (
                    <div><strong>Quoted Price:</strong> ${selectedTicket.assignment.quotedPrice}</div>
                  )}
                  {selectedTicket.assignment.expectedCompletionDate && (
                    <div><strong>Expected Completion:</strong> {format(new Date(selectedTicket.assignment.expectedCompletionDate), 'MMM dd, yyyy')}</div>
                  )}
                  {selectedTicket.assignment.notes && (
                    <div><strong>Notes:</strong> {selectedTicket.assignment.notes}</div>
                  )}
                </div>
              </div>

              {/* Messages */}
              <div>
                <Label className="text-sm font-medium">Communication</Label>
                <div className="mt-2 space-y-2 max-h-48 overflow-y-auto">
                  {selectedTicket.messages.map((message) => (
                    <div key={message.id} className="border rounded p-3">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-medium">{message.sender}</span>
                        <span className="text-xs text-gray-500">
                          {format(new Date(message.timestamp), 'MMM dd, HH:mm')}
                        </span>
                      </div>
                      <div className="text-sm">{message.message}</div>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex gap-2">
                  <Input
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && e.preventDefault()}
                  />
                  <Button>Send</Button>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsDetailDialogOpen(false)}>
                  Close
                </Button>
                {(selectedTicket.assignment.status === VendorAssignmentStatus.PENDING || selectedTicket.assignment.status === 'VENDOR_ASSIGNED') && (
                  <Button onClick={() => acceptAssignment(selectedTicket.assignment.id)}>
                    Accept Assignment
                  </Button>
                )}
                {(selectedTicket.assignment.status === VendorAssignmentStatus.IN_PROGRESS || selectedTicket.assignment.status === 'VENDOR_IN_PROGRESS') && (
                  <Button onClick={() => {
                    setIsDetailDialogOpen(false);
                    setIsCompletionDialogOpen(true);
                  }}>
                    Mark Complete
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Completion Dialog */}
      <Dialog open={isCompletionDialogOpen} onOpenChange={setIsCompletionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Complete Assignment</DialogTitle>
            <DialogDescription>
              Provide completion notes for this assignment
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="completionNotes">Completion Notes *</Label>
              <Textarea
                id="completionNotes"
                placeholder="Describe what work was completed, any issues encountered, etc."
                value={completionNotes}
                onChange={(e) => setCompletionNotes(e.target.value)}
                rows={4}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsCompletionDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={completeAssignment} disabled={!completionNotes.trim()}>
                Complete Assignment
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}