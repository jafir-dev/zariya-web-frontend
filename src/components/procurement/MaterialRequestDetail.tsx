'use client';

import { useState } from 'react';
import { procurementService } from '@/shared/services/procurement.service';
import {
  MaterialRequest,
  MaterialRequestStatus,
  UpdateMaterialRequestStatusDto
} from '@/shared/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Clock,
  TrendingUp,
  Package,
  CheckCircle,
  XCircle,
  Edit,
  Calendar,
  DollarSign,
  User,
  FileText
} from 'lucide-react';
import { format } from 'date-fns';

interface MaterialRequestDetailProps {
  request: MaterialRequest;
  onUpdate?: () => void;
}

const statusColors = {
  [MaterialRequestStatus.REQUESTED]: 'bg-yellow-100 text-yellow-800',
  [MaterialRequestStatus.ACKNOWLEDGED]: 'bg-blue-100 text-blue-800',
  [MaterialRequestStatus.ORDERED]: 'bg-purple-100 text-purple-800',
  [MaterialRequestStatus.MATERIALS_READY]: 'bg-green-100 text-green-800',
  [MaterialRequestStatus.CANCELLED]: 'bg-red-100 text-red-800',
};

const statusIcons = {
  [MaterialRequestStatus.REQUESTED]: Clock,
  [MaterialRequestStatus.ACKNOWLEDGED]: TrendingUp,
  [MaterialRequestStatus.ORDERED]: Package,
  [MaterialRequestStatus.MATERIALS_READY]: CheckCircle,
  [MaterialRequestStatus.CANCELLED]: XCircle,
};

export default function MaterialRequestDetail({ request, onUpdate }: MaterialRequestDetailProps) {
  const [open, setOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusUpdate, setStatusUpdate] = useState<UpdateMaterialRequestStatusDto>({
    status: request.status,
    notes: '',
  });

  const StatusIcon = statusIcons[request.status];

  const handleStatusUpdate = async () => {
    try {
      setLoading(true);
      await procurementService.updateMaterialRequestStatus(request.id, statusUpdate);
      setIsEditing(false);
      setOpen(false);
      onUpdate?.();
    } catch (error) {
      console.error('Failed to update status:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          View Details
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <StatusIcon className="h-5 w-5" />
            Material Request Details
            <Badge className={statusColors[request.status]}>
              {request.status.replace('_', ' ')}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="h-5 w-5" />
                Material Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Material Name</p>
                  <p className="font-medium">{request.materialName}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Quantity</p>
                  <p className="font-medium">{request.quantity} {request.unit}</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground">Description</p>
                <p className="mt-1">{request.description}</p>
              </div>

              {request.totalCost && (
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{formatCurrency(request.totalCost)}</span>
                  <span className="text-sm text-muted-foreground">
                    ({formatCurrency(request.unitPrice!)} per {request.unit})
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Status & Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Status & Timeline
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Current Status</p>
                  <div className="flex items-center gap-2 mt-1">
                    <StatusIcon className="h-4 w-4" />
                    <span className="font-medium">{request.status.replace('_', ' ')}</span>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Update Status
                </Button>
              </div>

              {isEditing && (
                <div className="border rounded-lg p-4 space-y-3">
                  <div>
                    <label className="text-sm font-medium">New Status</label>
                    <Select
                      value={statusUpdate.status}
                      onValueChange={(value) => setStatusUpdate(prev => ({ ...prev, status: value as MaterialRequestStatus }))}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={MaterialRequestStatus.REQUESTED}>Requested</SelectItem>
                        <SelectItem value={MaterialRequestStatus.ACKNOWLEDGED}>Acknowledged</SelectItem>
                        <SelectItem value={MaterialRequestStatus.ORDERED}>Ordered</SelectItem>
                        <SelectItem value={MaterialRequestStatus.MATERIALS_READY}>Materials Ready</SelectItem>
                        <SelectItem value={MaterialRequestStatus.CANCELLED}>Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Notes</label>
                    <Textarea
                      placeholder="Add notes about this status update..."
                      value={statusUpdate.notes}
                      onChange={(e) => setStatusUpdate(prev => ({ ...prev, notes: e.target.value }))}
                      className="mt-1"
                      rows={3}
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={handleStatusUpdate}
                      disabled={loading}
                    >
                      {loading ? 'Updating...' : 'Update Status'}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setIsEditing(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="font-medium text-muted-foreground">Created</p>
                  <p>{format(new Date(request.createdAt), 'MMM d, yyyy HH:mm')}</p>
                </div>
                <div>
                  <p className="font-medium text-muted-foreground">Last Updated</p>
                  <p>{format(new Date(request.updatedAt), 'MMM d, yyyy HH:mm')}</p>
                </div>
              </div>

              {request.estimatedDeliveryDate && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    Estimated Delivery: {format(new Date(request.estimatedDeliveryDate), 'MMM d, yyyy')}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* People & Notes */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="h-5 w-5" />
                People & Notes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Requested By</p>
                <p className="font-medium">
                  {request.requester.firstName} {request.requester.lastName}
                  {request.requester.email && (
                    <span className="text-sm text-muted-foreground ml-2">
                      ({request.requester.email})
                    </span>
                  )}
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground">Ticket</p>
                <p className="font-medium">#{request.ticketId}</p>
                <p className="text-sm text-muted-foreground">{request.ticket.title}</p>
              </div>

              {request.supplier && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Supplier</p>
                  <p className="font-medium">{request.supplier}</p>
                </div>
              )}

              {request.notes && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Notes
                  </p>
                  <div className="mt-1 p-3 bg-muted rounded-md text-sm whitespace-pre-wrap">
                    {request.notes}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}