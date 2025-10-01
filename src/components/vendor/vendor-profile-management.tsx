'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { VendorService, VendorSpecialization, VendorBusinessType, VendorApprovalStatus } from '@/shared/services/vendor.service';
import { VendorProfile, VendorUpdateRequest } from '@/shared/types/vendor';
import { toast } from 'sonner';

interface VendorProfileFormData {
  companyName: string;
  businessType: VendorBusinessType;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  phoneNumber: string;
  website?: string;
  description: string;
  specializations: VendorSpecialization[];
  serviceAreas: string[];
  maxConcurrentJobs: number;
  hourlyRate?: number;
  emergencyService: boolean;
  weekendService: boolean;
  paymentTerms: string;
  isAvailable: boolean;
}

interface VendorProfileManagementProps {
  userId: string;
  onProfileUpdate?: () => void;
}

export function VendorProfileManagement({ userId, onProfileUpdate }: VendorProfileManagementProps) {
  const [vendorProfile, setVendorProfile] = useState<VendorProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedSpecializations, setSelectedSpecializations] = useState<VendorSpecialization[]>([]);
  const [serviceAreas, setServiceAreas] = useState<string[]>(['']);
  const [newServiceArea, setNewServiceArea] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    reset,
    watch,
  } = useForm<VendorProfileFormData>();

  const watchAvailability = watch('isAvailable');

  const specializationOptions = [
    { value: VendorSpecialization.PLUMBING, label: 'Plumbing' },
    { value: VendorSpecialization.ELECTRICAL, label: 'Electrical' },
    { value: VendorSpecialization.HVAC, label: 'HVAC' },
    { value: VendorSpecialization.CARPENTRY, label: 'Carpentry' },
    { value: VendorSpecialization.PAINTING, label: 'Painting' },
    { value: VendorSpecialization.LANDSCAPING, label: 'Landscaping' },
    { value: VendorSpecialization.CLEANING, label: 'Cleaning' },
    { value: VendorSpecialization.PEST_CONTROL, label: 'Pest Control' },
    { value: VendorSpecialization.SECURITY, label: 'Security' },
    { value: VendorSpecialization.GENERAL_MAINTENANCE, label: 'General Maintenance' },
    { value: VendorSpecialization.APPLIANCE_REPAIR, label: 'Appliance Repair' },
    { value: VendorSpecialization.ROOFING, label: 'Roofing' },
    { value: VendorSpecialization.FLOORING, label: 'Flooring' },
    { value: VendorSpecialization.WINDOWS_DOORS, label: 'Windows & Doors' },
    { value: VendorSpecialization.OTHER, label: 'Other' },
  ];

  useEffect(() => {
    loadVendorProfile();
  }, [userId]);

  const loadVendorProfile = async () => {
    try {
      setIsLoading(true);
      const profile = await VendorService.getVendorProfile(userId);
      setVendorProfile(profile);

      // Populate form data
      reset({
        companyName: profile.companyName,
        businessType: profile.businessType,
        address: profile.address,
        city: profile.city,
        state: profile.state,
        country: profile.country,
        postalCode: profile.postalCode,
        phoneNumber: profile.phoneNumber,
        website: profile.website || '',
        description: profile.description,
        specializations: profile.specializations,
        serviceAreas: profile.serviceAreas,
        maxConcurrentJobs: profile.maxConcurrentJobs,
        hourlyRate: profile.hourlyRate,
        emergencyService: profile.emergencyService,
        weekendService: profile.weekendService,
        paymentTerms: profile.paymentTerms,
        isAvailable: profile.isAvailable,
      });

      setSelectedSpecializations(profile.specializations);
      setServiceAreas(profile.serviceAreas);
    } catch (error: any) {
      console.error('Error loading vendor profile:', error);
      toast.error(error.message || 'Failed to load vendor profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpecializationToggle = (specialization: VendorSpecialization) => {
    const updatedSpecializations = selectedSpecializations.includes(specialization)
      ? selectedSpecializations.filter(s => s !== specialization)
      : [...selectedSpecializations, specialization];

    setSelectedSpecializations(updatedSpecializations);
    setValue('specializations', updatedSpecializations);
  };

  const handleAddServiceArea = () => {
    if (newServiceArea.trim() && !serviceAreas.includes(newServiceArea.trim())) {
      const updatedAreas = [...serviceAreas.filter(area => area.trim() !== ''), newServiceArea.trim()];
      setServiceAreas(updatedAreas);
      setValue('serviceAreas', updatedAreas);
      setNewServiceArea('');
    }
  };

  const handleRemoveServiceArea = (areaToRemove: string) => {
    const updatedAreas = serviceAreas.filter(area => area !== areaToRemove);
    setServiceAreas(updatedAreas);
    setValue('serviceAreas', updatedAreas);
  };

  const onSubmit = async (data: VendorProfileFormData) => {
    setIsSubmitting(true);

    try {
      const updateData: VendorUpdateRequest = {
        profile: {
          ...data,
          yearsInBusiness: vendorProfile?.yearsInBusiness || 1,
          employeeCount: vendorProfile?.employeeCount || 1,
        },
      };

      const updatedProfile = await VendorService.updateVendorProfile(userId, updateData);
      setVendorProfile(updatedProfile);
      toast.success('Vendor profile updated successfully!');
      onProfileUpdate?.();
    } catch (error: any) {
      console.error('Profile update error:', error);
      toast.error(error.message || 'Failed to update vendor profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateAvailability = async (isAvailable: boolean) => {
    try {
      await VendorService.updateVendorAvailability(userId, {
        isAvailable,
        maxConcurrentJobs: vendorProfile?.maxConcurrentJobs || 5,
      });

      setVendorProfile(prev => prev ? { ...prev, isAvailable } : null);
      setValue('isAvailable', isAvailable);
      toast.success(`Availability updated to ${isAvailable ? 'Available' : 'Unavailable'}`);
    } catch (error: any) {
      console.error('Availability update error:', error);
      toast.error(error.message || 'Failed to update availability');
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <div>Loading vendor profile...</div>
        </CardContent>
      </Card>
    );
  }

  if (!vendorProfile) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <div>No vendor profile found. Please register as a vendor first.</div>
        </CardContent>
      </Card>
    );
  }

  const isApproved = vendorProfile.approvalStatus === VendorApprovalStatus.APPROVED;
  const isPending = vendorProfile.approvalStatus === VendorApprovalStatus.PENDING;

  return (
    <div className="space-y-6">
      {/* Status Card */}
      <Card>
        <CardHeader>
          <CardTitle>Vendor Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <Badge variant={isApproved ? 'default' : isPending ? 'secondary' : 'destructive'}>
                {vendorProfile.approvalStatus}
              </Badge>
              {isPending && (
                <p className="text-sm text-gray-600 mt-2">
                  Your application is under review. You'll receive an email once approved.
                </p>
              )}
              {!isApproved && !isPending && vendorProfile.rejectionReason && (
                <Alert className="mt-2">
                  <AlertDescription>
                    <strong>Rejection Reason:</strong> {vendorProfile.rejectionReason}
                  </AlertDescription>
                </Alert>
              )}
            </div>
            <div className="text-right">
              <div className="flex items-center space-x-2">
                <span className="text-sm">Current Status:</span>
                <Badge variant={watchAvailability ? 'default' : 'secondary'}>
                  {watchAvailability ? 'Available' : 'Unavailable'}
                </Badge>
              </div>
              <div className="mt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => updateAvailability(!watchAvailability)}
                  disabled={!isApproved}
                >
                  Mark as {watchAvailability ? 'Unavailable' : 'Available'}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile Form */}
      <Card>
        <CardHeader>
          <CardTitle>Vendor Profile Management</CardTitle>
          <CardDescription>
            Update your vendor profile information
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basic">Basic Info</TabsTrigger>
                <TabsTrigger value="services">Services</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="companyName">Company Name</Label>
                    <Input
                      id="companyName"
                      {...register('companyName', { required: 'Company name is required' })}
                      disabled={!isApproved}
                    />
                    {errors.companyName && (
                      <p className="text-sm text-red-500">{errors.companyName.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="phoneNumber">Phone Number</Label>
                    <Input
                      id="phoneNumber"
                      {...register('phoneNumber', { required: 'Phone number is required' })}
                    />
                    {errors.phoneNumber && (
                      <p className="text-sm text-red-500">{errors.phoneNumber.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="website">Website</Label>
                    <Input
                      id="website"
                      type="url"
                      {...register('website')}
                    />
                  </div>

                  <div>
                    <Label htmlFor="paymentTerms">Payment Terms</Label>
                    <Input
                      id="paymentTerms"
                      {...register('paymentTerms', { required: 'Payment terms are required' })}
                    />
                    {errors.paymentTerms && (
                      <p className="text-sm text-red-500">{errors.paymentTerms.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      {...register('city', { required: 'City is required' })}
                    />
                    {errors.city && (
                      <p className="text-sm text-red-500">{errors.city.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      {...register('state', { required: 'State is required' })}
                    />
                    {errors.state && (
                      <p className="text-sm text-red-500">{errors.state.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="postalCode">Postal Code</Label>
                    <Input
                      id="postalCode"
                      {...register('postalCode', { required: 'Postal code is required' })}
                    />
                    {errors.postalCode && (
                      <p className="text-sm text-red-500">{errors.postalCode.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    {...register('address', { required: 'Address is required' })}
                  />
                  {errors.address && (
                    <p className="text-sm text-red-500">{errors.address.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="description">Business Description</Label>
                  <Textarea
                    id="description"
                    {...register('description', { required: 'Business description is required' })}
                  />
                  {errors.description && (
                    <p className="text-sm text-red-500">{errors.description.message}</p>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="services" className="space-y-4">
                <div>
                  <Label>Specializations</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                    {specializationOptions.map((option) => (
                      <div key={option.value} className="flex items-center space-x-2">
                        <Checkbox
                          id={option.value}
                          checked={selectedSpecializations.includes(option.value)}
                          onCheckedChange={() => handleSpecializationToggle(option.value)}
                        />
                        <Label htmlFor={option.value} className="text-sm">
                          {option.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                  {selectedSpecializations.length === 0 && (
                    <p className="text-sm text-red-500">At least one specialization is required</p>
                  )}
                </div>

                <div>
                  <Label>Service Areas</Label>
                  <div className="space-y-2 mt-2">
                    <div className="flex gap-2">
                      <Input
                        value={newServiceArea}
                        onChange={(e) => setNewServiceArea(e.target.value)}
                        placeholder="Add service area"
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddServiceArea())}
                      />
                      <Button type="button" onClick={handleAddServiceArea}>
                        Add
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {serviceAreas.filter(area => area.trim() !== '').map((area) => (
                        <Badge key={area} variant="secondary" className="cursor-pointer">
                          {area}
                          <button
                            type="button"
                            onClick={() => handleRemoveServiceArea(area)}
                            className="ml-2 text-xs"
                          >
                            ×
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="maxConcurrentJobs">Maximum Concurrent Jobs</Label>
                    <Input
                      id="maxConcurrentJobs"
                      type="number"
                      min="1"
                      max="100"
                      {...register('maxConcurrentJobs', {
                        required: 'Maximum concurrent jobs is required',
                        min: { value: 1, message: 'Must be at least 1' },
                        max: { value: 100, message: 'Cannot exceed 100' }
                      })}
                    />
                    {errors.maxConcurrentJobs && (
                      <p className="text-sm text-red-500">{errors.maxConcurrentJobs.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="hourlyRate">Hourly Rate (Optional)</Label>
                    <Input
                      id="hourlyRate"
                      type="number"
                      min="0"
                      step="0.01"
                      {...register('hourlyRate')}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="settings" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="emergencyService"
                      {...register('emergencyService')}
                    />
                    <Label htmlFor="emergencyService">Emergency Service Available</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="weekendService"
                      {...register('weekendService')}
                    />
                    <Label htmlFor="weekendService">Weekend Service Available</Label>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label>Performance Metrics</Label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
                      <div className="text-center">
                        <div className="text-2xl font-bold">{vendorProfile.averageRating.toFixed(1)}</div>
                        <div className="text-sm text-gray-600">Average Rating</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold">{vendorProfile.totalCompletedJobs}</div>
                        <div className="text-sm text-gray-600">Jobs Completed</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold">{vendorProfile.currentJobs}</div>
                        <div className="text-sm text-gray-600">Current Jobs</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold">{vendorProfile.maxConcurrentJobs}</div>
                        <div className="text-sm text-gray-600">Max Capacity</div>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex justify-end space-x-4">
              <Button type="button" variant="outline" onClick={loadVendorProfile}>
                Reset Changes
              </Button>
              <Button type="submit" disabled={isSubmitting || !isApproved}>
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}