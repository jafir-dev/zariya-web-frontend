'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { VendorInfoCard } from '@/components/vendor/vendor-info-card';
import { useAuth } from '@/shared/hooks/use-auth';
import { VendorService } from '@/shared/services/vendor.service';
import { TicketService } from '@/shared/services/ticket.service';
import { VendorResponse, VendorAssignmentResponse } from '@/shared/types/ticket';
import { Star, MapPin, Phone, Mail, Building, Calendar, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

export default function VendorProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [vendor, setVendor] = useState<VendorResponse | null>(null);
  const [assignments, setAssignments] = useState<VendorAssignmentResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');

  const vendorId = params.id as string;

  useEffect(() => {
    if (vendorId) {
      loadVendorData();
    }
  }, [vendorId]);

  const loadVendorData = async () => {
    try {
      setIsLoading(true);

      // Load vendor profile
      const vendorData = await VendorService.getVendorById(vendorId);
      setVendor(vendorData);

      // Load vendor assignments (only for authenticated users)
      if (user) {
        const assignmentData = await TicketService.getVendorAssignments(vendorId);
        setAssignments(assignmentData);
      }
    } catch (error) {
      console.error('Error loading vendor data:', error);
      router.push('/vendors');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="p-8 text-center">
            <h2 className="text-xl font-semibold mb-4">Vendor Not Found</h2>
            <p className="mb-6">The vendor you're looking for doesn't exist.</p>
            <Button onClick={() => router.push('/vendors')}>
              Back to Vendors
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('')
      .substring(0, 2);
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={() => router.back()}
              >
                ← Back
              </Button>
              <h1 className="text-xl font-semibold">Vendor Profile</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Vendor Overview Card */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-start space-x-6">
              {/* Avatar */}
              <Avatar className="h-20 w-20">
                <AvatarFallback className="bg-blue-100 text-blue-600 text-xl">
                  {getInitials(vendor.companyName)}
                </AvatarFallback>
              </Avatar>

              {/* Vendor Info */}
              <div className="flex-1">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{vendor.companyName}</h2>
                    <p className="text-lg text-gray-600">{vendor.businessType}</p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Badge variant={getAvailabilityColor()} className="text-sm px-3 py-1">
                      {getAvailabilityText()}
                    </Badge>
                    <Badge variant="outline" className="text-sm px-3 py-1">
                      {vendor.currentJobs}/{vendor.maxConcurrentJobs} Jobs
                    </Badge>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-center space-x-1 mb-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-lg font-semibold">{vendor.averageRating.toFixed(1)}</span>
                    </div>
                    <p className="text-xs text-gray-600">Average Rating</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="text-lg font-semibold mb-1">{vendor.totalCompletedJobs}</div>
                    <p className="text-xs text-gray-600">Jobs Completed</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="text-lg font-semibold mb-1">{vendor.yearsInBusiness}+</div>
                    <p className="text-xs text-gray-600">Years in Business</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="text-lg font-semibold mb-1">{vendor.employeeCount}</div>
                    <p className="text-xs text-gray-600">Employees</p>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="flex flex-wrap gap-2">
                  {vendor.hourlyRate && (
                    <Badge variant="secondary" className="text-sm">
                      ${vendor.hourlyRate}/hr
                    </Badge>
                  )}
                  {vendor.emergencyService && (
                    <Badge variant="destructive" className="text-sm">
                      🚨 Emergency Service
                    </Badge>
                  )}
                  {vendor.weekendService && (
                    <Badge variant="outline" className="text-sm">
                      📅 Weekend Service
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Information Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="services">Services</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            {user && <TabsTrigger value="assignments">Recent Work</TabsTrigger>}
          </TabsList>

          <TabsContent value="profile" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Business Information */}
              <Card>
                <CardHeader>
                  <CardTitle>Business Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <Building className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="font-medium">{vendor.companyName}</p>
                      <p className="text-sm text-gray-600">{vendor.businessType}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <MapPin className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="font-medium">Service Areas</p>
                      <p className="text-sm text-gray-600">
                        {vendor.serviceAreas.join(', ')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Calendar className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="font-medium">Established</p>
                      <p className="text-sm text-gray-600">
                        {new Date().getFullYear() - vendor.yearsInBusiness}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Clock className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="font-medium">Response Time</p>
                      <p className="text-sm text-gray-600">Usually responds quickly</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Contact Information */}
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                  <CardDescription>
                    Contact this vendor through our secure platform
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <Phone className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="font-medium">Phone</p>
                      <p className="text-sm text-gray-600">Available through platform</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Mail className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="font-medium">Email</p>
                      <p className="text-sm text-gray-600">Messages through platform</p>
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <p className="text-sm text-gray-600 mb-3">
                      All communications are handled through our secure platform to ensure quality and accountability.
                    </p>
                    <Button className="w-full">
                      Contact Vendor
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="services" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Services & Specializations</CardTitle>
                <CardDescription>
                  Areas of expertise and services offered
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {vendor.specializations.map((spec, index) => (
                    <Badge key={index} variant="secondary" className="text-sm px-3 py-1">
                      {spec.replace('_', ' ')}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reviews" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Customer Reviews</CardTitle>
                <CardDescription>
                  Feedback from previous customers
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <Star className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <p className="mb-2">No reviews yet</p>
                  <p className="text-sm">This vendor hasn't received any reviews yet.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {user && (
            <TabsContent value="assignments" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Work</CardTitle>
                  <CardDescription>
                    Recent assignments and completed jobs
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {assignments.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <CheckCircle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                      <p className="mb-2">No recent work</p>
                      <p className="text-sm">This vendor hasn't completed any assignments recently.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {assignments.slice(0, 5).map((assignment) => (
                        <div key={assignment.id} className="border rounded-lg p-4">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h4 className="font-medium">Assignment #{assignment.id.slice(-8)}</h4>
                              <p className="text-sm text-gray-600">
                                {format(new Date(assignment.assignedAt), 'MMM dd, yyyy')}
                              </p>
                            </div>
                            <Badge variant={assignment.status === 'COMPLETED' ? 'default' : 'secondary'}>
                              {assignment.status.replace('_', ' ')}
                            </Badge>
                          </div>
                          {assignment.completionNotes && (
                            <p className="text-sm text-gray-700 mt-2">{assignment.completionNotes}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
}