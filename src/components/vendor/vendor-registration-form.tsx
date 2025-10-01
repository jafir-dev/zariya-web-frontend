'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { VendorService, VendorSpecialization, VendorBusinessType } from '@/shared/services/vendor.service';
import { VendorRegistrationRequest } from '@/shared/types/vendor';
import { toast } from 'sonner';

interface VendorRegistrationFormData {
  companyName: string;
  businessType: VendorBusinessType;
  registrationNumber: string;
  taxId: string;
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
  yearsInBusiness: number;
  employeeCount: number;
  licenseNumber?: string;
  licenseExpiry?: string;
  insuranceProvider?: string;
  insurancePolicyNumber?: string;
  insuranceExpiry?: string;
  maxConcurrentJobs: number;
  hourlyRate?: number;
  emergencyService: boolean;
  weekendService: boolean;
  paymentTerms: string;
}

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

const businessTypeOptions = [
  { value: VendorBusinessType.SOLE_PROPRIETORSHIP, label: 'Sole Proprietorship' },
  { value: VendorBusinessType.PARTNERSHIP, label: 'Partnership' },
  { value: VendorBusinessType.CORPORATION, label: 'Corporation' },
  { value: VendorBusinessType.LLC, label: 'LLC' },
  { value: VendorBusinessType.NON_PROFIT, label: 'Non-Profit' },
];

interface VendorRegistrationFormProps {
  userId: string;
  onSuccess?: () => void;
}

export function VendorRegistrationForm({ userId, onSuccess }: VendorRegistrationFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedSpecializations, setSelectedSpecializations] = useState<VendorSpecialization[]>([]);
  const [serviceAreas, setServiceAreas] = useState<string[]>(['']);
  const [newServiceArea, setNewServiceArea] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<VendorRegistrationFormData>({
    defaultValues: {
      specializations: [],
      serviceAreas: [],
      emergencyService: false,
      weekendService: false,
      maxConcurrentJobs: 5,
      yearsInBusiness: 1,
      employeeCount: 1,
    },
  });

  const watchEmergencyService = watch('emergencyService');
  const watchWeekendService = watch('weekendService');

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

  const onSubmit = async (data: VendorRegistrationFormData) => {
    setIsSubmitting(true);

    try {
      const registrationData: VendorRegistrationRequest = {
        profile: {
          userId,
          companyName: data.companyName,
          businessType: data.businessType,
          registrationNumber: data.registrationNumber,
          taxId: data.taxId,
          address: data.address,
          city: data.city,
          state: data.state,
          country: data.country,
          postalCode: data.postalCode,
          phoneNumber: data.phoneNumber,
          website: data.website,
          description: data.description,
          specializations: data.specializations,
          serviceAreas: data.serviceAreas,
          yearsInBusiness: data.yearsInBusiness,
          employeeCount: data.employeeCount,
          licenseNumber: data.licenseNumber,
          licenseExpiry: data.licenseExpiry ? new Date(data.licenseExpiry) : undefined,
          insuranceProvider: data.insuranceProvider,
          insurancePolicyNumber: data.insurancePolicyNumber,
          insuranceExpiry: data.insuranceExpiry ? new Date(data.insuranceExpiry) : undefined,
          approvalStatus: 'PENDING' as any,
          maxConcurrentJobs: data.maxConcurrentJobs,
          currentJobs: 0,
          averageRating: 0,
          totalCompletedJobs: 0,
          isAvailable: true,
          hourlyRate: data.hourlyRate,
          emergencyService: data.emergencyService,
          weekendService: data.weekendService,
          paymentTerms: data.paymentTerms,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        documents: [], // Document upload would be handled separately
      };

      await VendorService.registerVendor(userId, registrationData);

      toast.success('Vendor registration submitted successfully! Your application is under review.');
      reset();
      setSelectedSpecializations([]);
      setServiceAreas(['']);
      onSuccess?.();
    } catch (error: any) {
      console.error('Vendor registration error:', error);
      toast.error(error.message || 'Failed to submit vendor registration');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Vendor Registration</CardTitle>
        <CardDescription>
          Register your business as a vendor to receive maintenance and service requests
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Company Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Company Information</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="companyName">Company Name *</Label>
                <Input
                  id="companyName"
                  {...register('companyName', { required: 'Company name is required' })}
                />
                {errors.companyName && (
                  <p className="text-sm text-red-500">{errors.companyName.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="businessType">Business Type *</Label>
                <Select onValueChange={(value) => setValue('businessType', value as VendorBusinessType)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select business type" />
                  </SelectTrigger>
                  <SelectContent>
                    {businessTypeOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.businessType && (
                  <p className="text-sm text-red-500">{errors.businessType.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="registrationNumber">Registration Number *</Label>
                <Input
                  id="registrationNumber"
                  {...register('registrationNumber', { required: 'Registration number is required' })}
                />
                {errors.registrationNumber && (
                  <p className="text-sm text-red-500">{errors.registrationNumber.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="taxId">Tax ID *</Label>
                <Input
                  id="taxId"
                  {...register('taxId', { required: 'Tax ID is required' })}
                />
                {errors.taxId && (
                  <p className="text-sm text-red-500">{errors.taxId.message}</p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="description">Business Description *</Label>
              <Textarea
                id="description"
                {...register('description', { required: 'Business description is required' })}
                placeholder="Describe your business and the services you offer"
              />
              {errors.description && (
                <p className="text-sm text-red-500">{errors.description.message}</p>
              )}
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Contact Information</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phoneNumber">Phone Number *</Label>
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
                  placeholder="https://your-company.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  {...register('city', { required: 'City is required' })}
                />
                {errors.city && (
                  <p className="text-sm text-red-500">{errors.city.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="state">State *</Label>
                <Input
                  id="state"
                  {...register('state', { required: 'State is required' })}
                />
                {errors.state && (
                  <p className="text-sm text-red-500">{errors.state.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="postalCode">Postal Code *</Label>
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
              <Label htmlFor="address">Address *</Label>
              <Textarea
                id="address"
                {...register('address', { required: 'Address is required' })}
              />
              {errors.address && (
                <p className="text-sm text-red-500">{errors.address.message}</p>
              )}
            </div>
          </div>

          {/* Service Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Service Information</h3>

            <div>
              <Label>Specializations *</Label>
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
              <Label>Service Areas *</Label>
              <div className="space-y-2 mt-2">
                <div className="flex gap-2">
                  <Input
                    value={newServiceArea}
                    onChange={(e) => setNewServiceArea(e.target.value)}
                    placeholder="Add service area (e.g., Downtown, Midtown, etc.)"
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
              {serviceAreas.filter(area => area.trim() !== '').length === 0 && (
                <p className="text-sm text-red-500">At least one service area is required</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="yearsInBusiness">Years in Business *</Label>
                <Input
                  id="yearsInBusiness"
                  type="number"
                  min="0"
                  {...register('yearsInBusiness', {
                    required: 'Years in business is required',
                    min: { value: 0, message: 'Must be a positive number' }
                  })}
                />
                {errors.yearsInBusiness && (
                  <p className="text-sm text-red-500">{errors.yearsInBusiness.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="employeeCount">Number of Employees *</Label>
                <Input
                  id="employeeCount"
                  type="number"
                  min="1"
                  {...register('employeeCount', {
                    required: 'Number of employees is required',
                    min: { value: 1, message: 'Must be at least 1' }
                  })}
                />
                {errors.employeeCount && (
                  <p className="text-sm text-red-500">{errors.employeeCount.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="maxConcurrentJobs">Maximum Concurrent Jobs *</Label>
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
            </div>
          </div>

          {/* Licensing and Insurance */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Licensing and Insurance</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="licenseNumber">License Number</Label>
                <Input
                  id="licenseNumber"
                  {...register('licenseNumber')}
                />
              </div>

              <div>
                <Label htmlFor="licenseExpiry">License Expiry Date</Label>
                <Input
                  id="licenseExpiry"
                  type="date"
                  {...register('licenseExpiry')}
                />
              </div>

              <div>
                <Label htmlFor="insuranceProvider">Insurance Provider</Label>
                <Input
                  id="insuranceProvider"
                  {...register('insuranceProvider')}
                />
              </div>

              <div>
                <Label htmlFor="insurancePolicyNumber">Policy Number</Label>
                <Input
                  id="insurancePolicyNumber"
                  {...register('insurancePolicyNumber')}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="insuranceExpiry">Insurance Expiry Date</Label>
              <Input
                id="insuranceExpiry"
                type="date"
                {...register('insuranceExpiry')}
              />
            </div>
          </div>

          {/* Service Options */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Service Options</h3>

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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

              <div>
                <Label htmlFor="paymentTerms">Payment Terms *</Label>
                <Input
                  id="paymentTerms"
                  {...register('paymentTerms', { required: 'Payment terms are required' })}
                  placeholder="e.g., Net 30, Payment on completion, etc."
                />
                {errors.paymentTerms && (
                  <p className="text-sm text-red-500">{errors.paymentTerms.message}</p>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <Button type="button" variant="outline" onClick={() => reset()}>
              Reset Form
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit Registration'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}