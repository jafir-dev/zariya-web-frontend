'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { VendorAssignmentResponse, VendorAssignmentStatus } from '@/shared/types/ticket';
import { format } from 'date-fns';
import { Star, MapPin, Phone, Mail, Building } from 'lucide-react';

interface VendorAssignmentDisplayProps {
  vendorAssignment?: VendorAssignmentResponse;
  showContact?: boolean;
  showActions?: boolean;
  onContactVendor?: () => void;
  onViewProfile?: () => void;
}

export function VendorAssignmentDisplay({
  vendorAssignment,
  showContact = true,
  showActions = true,
  onContactVendor,
  onViewProfile,
}: VendorAssignmentDisplayProps) {
  if (!vendorAssignment) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Assignment Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <Building className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p>No vendor assigned yet</p>
            <p className="text-sm">A supervisor will assign a vendor to this ticket soon.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getStatusColor = (status: VendorAssignmentStatus) => {
    switch (status) {
      case VendorAssignmentStatus.PENDING:
        return 'secondary';
      case VendorAssignmentStatus.ACCEPTED:
      case VendorAssignmentStatus.IN_PROGRESS:
        return 'default';
      case VendorAssignmentStatus.COMPLETED:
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
        return 'Pending Acceptance';
      case VendorAssignmentStatus.ACCEPTED:
        return 'Accepted';
      case VendorAssignmentStatus.IN_PROGRESS:
        return 'In Progress';
      case VendorAssignmentStatus.COMPLETED:
        return 'Completed';
      case VendorAssignmentStatus.DECLINED:
        return 'Declined';
      default:
        return status.replace('_', ' ');
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('')
      .substring(0, 2);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg">Vendor Assignment</CardTitle>
            <p className="text-sm text-gray-600 mt-1">
              Assigned on {format(new Date(vendorAssignment.assignedAt), 'MMM dd, yyyy at HH:mm')}
            </p>
          </div>
          <Badge variant={getStatusColor(vendorAssignment.status)}>
            {getStatusText(vendorAssignment.status)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Vendor Information */}
        <div className="flex items-start space-x-4">
          <Avatar className="h-12 w-12">
            <AvatarFallback className="bg-blue-100 text-blue-600">
              {getInitials(vendorAssignment.vendorName)}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1">
            <h3 className="font-semibold text-lg">{vendorAssignment.companyName}</h3>
            <p className="text-sm text-gray-600">{vendorAssignment.vendorName}</p>

            <div className="flex items-center space-x-4 mt-2">
              <div className="flex items-center space-x-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-medium">
                  {typeof vendorAssignment.vendorRating === 'number' ? vendorAssignment.vendorRating.toFixed(1) : 'N/A'}
                </span>
              </div>

              {vendorAssignment.specializations && vendorAssignment.specializations.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {vendorAssignment.specializations.slice(0, 2).map((spec, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {spec.replace('_', ' ')}
                    </Badge>
                  ))}
                  {vendorAssignment.specializations.length > 2 && (
                    <Badge variant="outline" className="text-xs">
                      +{vendorAssignment.specializations.length - 2}
                    </Badge>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Assignment Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
          <div>
            <h4 className="font-medium text-sm text-gray-900 mb-2">Assignment Details</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <Badge variant={getStatusColor(vendorAssignment.status)} className="text-xs">
                  {getStatusText(vendorAssignment.status)}
                </Badge>
              </div>

              {vendorAssignment.expectedCompletionDate && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Expected Completion:</span>
                  <span className="font-medium">
                    {format(new Date(vendorAssignment.expectedCompletionDate), 'MMM dd, yyyy')}
                  </span>
                </div>
              )}

              {vendorAssignment.quotedPrice && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Quoted Price:</span>
                  <span className="font-medium text-green-600">
                    ${vendorAssignment.quotedPrice}
                  </span>
                </div>
              )}
            </div>
          </div>

          {showContact && (
            <div>
              <h4 className="font-medium text-sm text-gray-900 mb-2">Contact Information</h4>
              <div className="space-y-1 text-sm">
                <div className="flex items-center space-x-2">
                  <Building className="h-4 w-4 text-gray-400" />
                  <span>{vendorAssignment.companyName}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="h-4 w-4 text-gray-400" />
                  <span>Vendor contact available</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Mail className="h-4 w-4 text-gray-400" />
                  <span>Messages through platform</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Notes */}
        {vendorAssignment.notes && (
          <div className="pt-4 border-t">
            <h4 className="font-medium text-sm text-gray-900 mb-2">Assignment Notes</h4>
            <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
              {vendorAssignment.notes}
            </p>
          </div>
        )}

        {/* Completion Information */}
        {vendorAssignment.status === VendorAssignmentStatus.COMPLETED && vendorAssignment.completedAt && (
          <div className="pt-4 border-t">
            <h4 className="font-medium text-sm text-gray-900 mb-2">Completion Details</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Completed On:</span>
                <span className="font-medium">
                  {format(new Date(vendorAssignment.completedAt), 'MMM dd, yyyy at HH:mm')}
                </span>
              </div>
              {vendorAssignment.completionNotes && (
                <div>
                  <span className="text-gray-600">Completion Notes:</span>
                  <p className="text-sm text-gray-700 mt-1 bg-green-50 p-3 rounded-md">
                    {vendorAssignment.completionNotes}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        {showActions && (
          <div className="flex justify-end space-x-2 pt-4 border-t">
            {onViewProfile && (
              <Button variant="outline" size="sm" onClick={onViewProfile}>
                View Vendor Profile
              </Button>
            )}
            {onContactVendor && vendorAssignment.status !== VendorAssignmentStatus.COMPLETED && (
              <Button size="sm" onClick={onContactVendor}>
                Contact Vendor
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}