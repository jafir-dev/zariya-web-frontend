'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { VendorResponse } from '@/shared/types/ticket';
import { Star, MapPin, Phone, Clock } from 'lucide-react';
import { format } from 'date-fns';

interface VendorInfoCardProps {
  vendor: VendorResponse;
  size?: 'sm' | 'md' | 'lg';
  showRating?: boolean;
  showContact?: boolean;
  showSpecializations?: boolean;
  onClick?: () => void;
  className?: string;
}

export function VendorInfoCard({
  vendor,
  size = 'md',
  showRating = true,
  showContact = true,
  showSpecializations = true,
  onClick,
  className = '',
}: VendorInfoCardProps) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('')
      .substring(0, 2);
  };

  const sizeClasses = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  };

  const avatarSize = {
    sm: 'h-8 w-8',
    md: 'h-12 w-12',
    lg: 'h-16 w-16',
  };

  const textSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  const getAvailabilityColor = () => {
    if (!vendor.isAvailable) return 'destructive';
    if (vendor.currentJobs >= vendor.maxConcurrentJobs) return 'secondary';
    return 'default';
  };

  const getAvailabilityText = () => {
    if (!vendor.isAvailable) return 'Unavailable';
    if (vendor.currentJobs >= vendor.maxConcurrentJobs) return 'At Capacity';
    return 'Available';
  };

  const getServiceLoadColor = () => {
    const loadRatio = vendor.currentJobs / vendor.maxConcurrentJobs;
    if (loadRatio >= 0.9) return 'destructive';
    if (loadRatio >= 0.7) return 'secondary';
    return 'default';
  };

  return (
    <Card
      className={`cursor-pointer transition-all hover:shadow-md ${sizeClasses[size]} ${className}`}
      onClick={onClick}
    >
      <CardContent className="p-0">
        <div className="flex items-start space-x-3">
          {/* Avatar */}
          <Avatar className={avatarSize[size]}>
            <AvatarFallback className="bg-blue-100 text-blue-600">
              {getInitials(vendor.companyName)}
            </AvatarFallback>
          </Avatar>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-start justify-between mb-2">
              <div className="min-w-0 flex-1">
                <h3 className={`font-semibold ${textSizes[size]} truncate`}>
                  {vendor.companyName}
                </h3>
                <p className={`text-gray-600 ${size === 'sm' ? 'text-xs' : 'text-sm'} truncate`}>
                  {vendor.businessType}
                </p>
              </div>

              {/* Status Badges */}
              <div className="flex flex-col gap-1 ml-2">
                <Badge variant={getAvailabilityColor()} className={`text-xs ${size === 'sm' ? 'px-1 py-0' : ''}`}>
                  {getAvailabilityText()}
                </Badge>
                <Badge variant={getServiceLoadColor()} className={`text-xs ${size === 'sm' ? 'px-1 py-0' : ''}`}>
                  {vendor.currentJobs}/{vendor.maxConcurrentJobs}
                </Badge>
              </div>
            </div>

            {/* Rating */}
            {showRating && (
              <div className="flex items-center space-x-2 mb-2">
                <div className="flex items-center space-x-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className={`font-medium ${size === 'sm' ? 'text-sm' : 'text-base'}`}>
                    {vendor.averageRating.toFixed(1)}
                  </span>
                </div>
                <span className={`text-gray-500 ${size === 'sm' ? 'text-xs' : 'text-sm'}`}>
                  ({vendor.totalCompletedJobs} jobs)
                </span>
              </div>
            )}

            {/* Specializations */}
            {showSpecializations && vendor.specializations.length > 0 && (
              <div className="mb-2">
                <div className="flex flex-wrap gap-1">
                  {vendor.specializations.slice(0, size === 'sm' ? 2 : size === 'md' ? 3 : 4).map((spec, index) => (
                    <Badge key={index} variant="outline" className={`text-xs ${size === 'sm' ? 'px-1 py-0' : ''}`}>
                      {spec.replace('_', ' ')}
                    </Badge>
                  ))}
                  {vendor.specializations.length > (size === 'sm' ? 2 : size === 'md' ? 3 : 4) && (
                    <Badge variant="outline" className={`text-xs ${size === 'sm' ? 'px-1 py-0' : ''}`}>
                      +{vendor.specializations.length - (size === 'sm' ? 2 : size === 'md' ? 3 : 4)}
                    </Badge>
                  )}
                </div>
              </div>
            )}

            {/* Additional Info */}
            <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
              {vendor.hourlyRate && (
                <div className="flex items-center space-x-1">
                  <span className="font-medium">${vendor.hourlyRate}/hr</span>
                </div>
              )}

              {vendor.emergencyService && (
                <div className="flex items-center space-x-1">
                  <span className="font-medium">🚨 Emergency</span>
                </div>
              )}

              {vendor.weekendService && (
                <div className="flex items-center space-x-1">
                  <span className="font-medium">📅 Weekend</span>
                </div>
              )}

              <div className="flex items-center space-x-1">
                <MapPin className="h-3 w-3" />
                <span>{vendor.serviceAreas[0] || 'Service area not specified'}</span>
              </div>
            </div>

            {/* Contact Info */}
            {showContact && size !== 'sm' && (
              <div className="mt-2 pt-2 border-t border-gray-100">
                <div className="flex items-center space-x-4 text-xs text-gray-500">
                  <div className="flex items-center space-x-1">
                    <Phone className="h-3 w-3" />
                    <span>Contact via platform</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="h-3 w-3" />
                    <span>Usually responds quickly</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Vendor List Component
interface VendorListProps {
  vendors: VendorResponse[];
  onVendorSelect?: (vendor: VendorResponse) => void;
  loading?: boolean;
  emptyMessage?: string;
}

export function VendorList({ vendors, onVendorSelect, loading = false, emptyMessage = 'No vendors found' }: VendorListProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, index) => (
          <Card key={index} className="animate-pulse">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (vendors.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="text-gray-500">{emptyMessage}</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {vendors.map((vendor) => (
        <VendorInfoCard
          key={vendor.id}
          vendor={vendor}
          size="md"
          onClick={() => onVendorSelect?.(vendor)}
        />
      ))}
    </div>
  );
}