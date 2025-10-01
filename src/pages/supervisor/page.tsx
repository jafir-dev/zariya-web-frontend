'use client';

import { useState, useEffect } from 'react';
import {
  TicketService,
  SupervisorTicketListResponse,
  TechnicianListResponse,
  AssignTechnicianRequest,
  TicketStatus,
  TicketPriority,
} from '@/shared/services/ticket.service';
import {
  SupervisorTicketResponse,
  TechnicianResponse,
} from '@/shared/types/ticket';
import { QuoteForm } from '@/components/supervisor/quote-form';
import { Quote } from '@/types/quote';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { format } from 'date-fns';

export default function SupervisorDashboard() {
  const [tickets, setTickets] = useState<SupervisorTicketResponse[]>([]);
  const [technicians, setTechnicians] = useState<TechnicianResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<SupervisorTicketResponse | null>(null);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [isQuoteDialogOpen, setIsQuoteDialogOpen] = useState(false);
  const [assignmentForm, setAssignmentForm] = useState({
    technicianId: '',
    notes: '',
  });
  const [filters, setFilters] = useState({
    status: TicketStatus.NEW,
    propertyId: '',
    page: 1,
    limit: 10,
  });
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  useEffect(() => {
    fetchTickets();
  }, [filters]);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await TicketService.getSupervisorTickets(
        filters.status,
        filters.propertyId || undefined,
        filters.page,
        filters.limit
      );

      if (response.success) {
        setTickets(response.data.tickets);
        setPagination({
          total: response.data.total,
          page: response.data.page,
          limit: response.data.limit,
          totalPages: response.data.totalPages,
        });
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Failed to fetch tickets. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchTechnicians = async (propertyId: string) => {
    try {
      const response = await TicketService.getAvailableTechnicians(propertyId);
      if (response.success) {
        setTechnicians(response.data.technicians);
      }
    } catch (err) {
      console.error('Failed to fetch technicians:', err);
    }
  };

  const handleAssignTechnician = async () => {
    if (!selectedTicket || !assignmentForm.technicianId) return;

    try {
      const request: AssignTechnicianRequest = {
        technicianId: assignmentForm.technicianId,
        notes: assignmentForm.notes,
      };

      const response = await TicketService.assignTechnician(selectedTicket.id, request);

      if (response.success) {
        setIsAssignDialogOpen(false);
        setAssignmentForm({ technicianId: '', notes: '' });
        setSelectedTicket(null);
        fetchTickets(); // Refresh the list
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Failed to assign technician. Please try again.');
    }
  };

  const openAssignDialog = (ticket: SupervisorTicketResponse) => {
    setSelectedTicket(ticket);
    setAssignmentForm({ technicianId: '', notes: '' });
    fetchTechnicians(ticket.propertyId);
    setIsAssignDialogOpen(true);
  };

  const openQuoteDialog = (ticket: SupervisorTicketResponse) => {
    setSelectedTicket(ticket);
    setIsQuoteDialogOpen(true);
  };

  const handleQuoteCreated = (quote: Quote) => {
    setIsQuoteDialogOpen(false);
    setSelectedTicket(null);
    fetchTickets(); // Refresh the list
  };

  const getPriorityColor = (priority: TicketPriority) => {
    switch (priority) {
      case TicketPriority.URGENT:
        return 'bg-red-100 text-red-800 border-red-200';
      case TicketPriority.HIGH:
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case TicketPriority.MEDIUM:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case TicketPriority.LOW:
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: TicketStatus) => {
    switch (status) {
      case TicketStatus.NEW:
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case TicketStatus.ASSIGNED:
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case TicketStatus.IN_PROGRESS:
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case TicketStatus.PENDING_QUOTE_APPROVAL:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case TicketStatus.QUOTE_APPROVED:
        return 'bg-green-100 text-green-800 border-green-200';
      case TicketStatus.QUOTE_DECLINED:
        return 'bg-red-100 text-red-800 border-red-200';
      case TicketStatus.COMPLETED:
        return 'bg-green-100 text-green-800 border-green-200';
      case TicketStatus.CANCELLED:
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getAvailabilityColor = (availability: string) => {
    switch (availability) {
      case 'AVAILABLE':
        return 'bg-green-100 text-green-800';
      case 'BUSY':
        return 'bg-yellow-100 text-yellow-800';
      case 'OFFLINE':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Supervisor Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage and assign tickets to technicians</p>
        </div>
      </div>

      {error && (
        <Alert>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="status">Status</Label>
              <Select
                value={filters.status}
                onValueChange={(value) => setFilters({ ...filters, status: value as TicketStatus })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(TicketStatus).map((status) => (
                    <SelectItem key={status} value={status}>
                      {status.replace('_', ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="propertyId">Property ID</Label>
              <Input
                id="propertyId"
                placeholder="Enter property ID"
                value={filters.propertyId}
                onChange={(e) => setFilters({ ...filters, propertyId: e.target.value })}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={fetchTickets} disabled={loading}>
                Apply Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tickets List */}
      <Card>
        <CardHeader>
          <CardTitle>
            Tickets ({pagination.total} total)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
          ) : (
            <div className="space-y-4">
              {tickets.map((ticket) => (
                <div key={ticket.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-lg">{ticket.title}</h3>
                        <Badge className={getPriorityColor(ticket.priority)}>
                          {ticket.priority}
                        </Badge>
                        <Badge className={getStatusColor(ticket.status)}>
                          {ticket.status.replace('_', ' ')}
                        </Badge>
                      </div>

                      <p className="text-gray-600 mb-2">{ticket.description}</p>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 text-sm text-gray-500">
                        <div>
                          <span className="font-medium">Property:</span> {ticket.propertyName}
                        </div>
                        {ticket.unitNumber && (
                          <div>
                            <span className="font-medium">Unit:</span> {ticket.unitNumber}
                          </div>
                        )}
                        {ticket.floor && (
                          <div>
                            <span className="font-medium">Floor:</span> {ticket.floor}
                          </div>
                        )}
                        <div>
                          <span className="font-medium">Created:</span> {format(new Date(ticket.createdAt), 'MMM dd, yyyy HH:mm')}
                        </div>
                      </div>

                      {ticket.currentAssignment && (
                        <div className="mt-2 p-2 bg-purple-50 rounded border border-purple-200">
                          <div className="text-sm">
                            <span className="font-medium">Assigned to:</span> {ticket.currentAssignment.technicianName}
                            <span className="ml-2 px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">
                              {ticket.currentAssignment.status}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="ml-4 space-x-2">
                      {ticket.status === TicketStatus.NEW && (
                        <Button
                          onClick={() => openAssignDialog(ticket)}
                          size="sm"
                        >
                          Assign Technician
                        </Button>
                      )}
                      {(ticket.status === TicketStatus.ASSIGNED || ticket.status === TicketStatus.IN_PROGRESS) && (
                        <Button
                          onClick={() => openQuoteDialog(ticket)}
                          size="sm"
                          variant="outline"
                        >
                          Create Quote
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {tickets.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No tickets found matching your filters.
                </div>
              )}
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <Button
                variant="outline"
                onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
                disabled={filters.page <= 1}
              >
                Previous
              </Button>
              <span className="flex items-center px-4">
                Page {filters.page} of {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
                disabled={filters.page >= pagination.totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assign Technician Dialog */}
      <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Technician</DialogTitle>
            <DialogDescription>
              Assign a technician to ticket: {selectedTicket?.title}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="technician">Select Technician</Label>
              <Select
                value={assignmentForm.technicianId}
                onValueChange={(value) => setAssignmentForm({ ...assignmentForm, technicianId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a technician" />
                </SelectTrigger>
                <SelectContent>
                  {technicians.map((technician) => (
                    <SelectItem key={technician.id} value={technician.id}>
                      <div className="flex items-center justify-between w-full">
                        <span>{technician.firstName} {technician.lastName}</span>
                        <div className="flex items-center gap-2">
                          <Badge className={getAvailabilityColor(technician.availability)}>
                            {technician.availability}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            ({technician.activeAssignments} active)
                          </span>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="notes">Assignment Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Add any special instructions or notes for the technician..."
                value={assignmentForm.notes}
                onChange={(e) => setAssignmentForm({ ...assignmentForm, notes: e.target.value })}
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsAssignDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleAssignTechnician}
                disabled={!assignmentForm.technicianId}
              >
                Assign Technician
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Quote Dialog */}
      <Dialog open={isQuoteDialogOpen} onOpenChange={setIsQuoteDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Create Quote</DialogTitle>
            <DialogDescription>
              Create a quote for ticket: {selectedTicket?.title}
            </DialogDescription>
          </DialogHeader>

          {selectedTicket && (
            <QuoteForm
              ticketId={selectedTicket.id}
              ticketTitle={selectedTicket.title}
              onQuoteCreated={handleQuoteCreated}
              onCancel={() => setIsQuoteDialogOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}