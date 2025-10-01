'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { VendorService, VendorSpecialization } from '@/shared/services/vendor.service';
import { TicketService, AssignVendorRequest } from '@/shared/services/ticket.service';
import { VendorResponse, VendorSearchFilters } from '@/shared/types/vendor';
import { SupervisorTicketResponse } from '@/shared/types/ticket';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface VendorAssignmentDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  ticket: SupervisorTicketResponse | null;
  onAssignmentComplete?: () => void;
}

interface AssignmentForm {
  vendorId: string;
  quotedPrice?: number;
  expectedCompletionDate?: string;
  notes: string;
  assignmentType: 'TECHNICIAN' | 'VENDOR';
}

export function VendorAssignmentDialog({
  isOpen,
  onOpenChange,
  ticket,
  onAssignmentComplete,
}: VendorAssignmentDialogProps) {
  const [vendors, setVendors] = useState<VendorResponse[]>([]);
  const [filteredVendors, setFilteredVendors] = useState<VendorResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [assignmentForm, setAssignmentForm] = useState<AssignmentForm>({
    vendorId: '',
    quotedPrice: undefined,
    expectedCompletionDate: '',
    notes: '',
    assignmentType: 'VENDOR',
  });
  const [searchFilters, setSearchFilters] = useState<VendorSearchFilters>({
    specialization: undefined,
    serviceArea: undefined,
    minRating: undefined,
    maxHourlyRate: undefined,
    emergencyService: undefined,
    weekendService: undefined,
    businessType: undefined,
  });

  useEffect(() => {
    if (isOpen && ticket) {
      loadAvailableVendors();
    }
  }, [isOpen, ticket]);

  useEffect(() => {
    filterVendors();
  }, [vendors, searchFilters]);

  const loadAvailableVendors = async () => {
    if (!ticket) return;

    setLoading(true);
    try {
      // Try to infer specialization from ticket category or description
      const inferredSpecialization = inferSpecializationFromTicket(ticket);

      const response = await VendorService.getAvailableVendors(
        inferredSpecialization,
        ticket.propertyName, // Use property name as service area hint
        50, // Load more vendors for better filtering
        0
      );

      setVendors(response.vendors);
      setFilteredVendors(response.vendors);
    } catch (err: any) {
      console.error('Failed to load vendors:', err);
      setError(err.message || 'Failed to load available vendors');
    } finally {
      setLoading(false);
    }
  };

  const inferSpecializationFromTicket = (ticket: SupervisorTicketResponse): VendorSpecialization | undefined => {
    const category = ticket.category?.toLowerCase() || '';
    const description = ticket.description?.toLowerCase() || '';

    if (category.includes('plumb') || description.includes('plumb') || description.includes('leak') || description.includes('water')) {
      return VendorSpecialization.PLUMBING;
    }
    if (category.includes('electric') || description.includes('electric') || description.includes('power') || description.includes('light')) {
      return VendorSpecialization.ELECTRICAL;
    }
    if (category.includes('hvac') || description.includes('heat') || description.includes('cool') || description.includes('air')) {
      return VendorSpecialization.HVAC;
    }
    if (category.includes('carpent') || description.includes('wood') || description.includes('cabinet')) {
      return VendorSpecialization.CARPENTRY;
    }
    if (category.includes('paint') || description.includes('paint')) {
      return VendorSpecialization.PAINTING;
    }
    if (category.includes('clean') || description.includes('clean')) {
      return VendorSpecialization.CLEANING;
    }
    if (category.includes('pest') || description.includes('pest') || description.includes('insect')) {
      return VendorSpecialization.PEST_CONTROL;
    }
    if (category.includes('security') || description.includes('security') || description.includes('lock')) {
      return VendorSpecialization.SECURITY;
    }
    if (category.includes('appliance') || description.includes('appliance') || description.includes('repair')) {
      return VendorSpecialization.APPLIANCE_REPAIR;
    }
    if (category.includes('roof') || description.includes('roof')) {
      return VendorSpecialization.ROOFING;
    }
    if (category.includes('floor') || description.includes('floor')) {
      return VendorSpecialization.FLOORING;
    }
    if (category.includes('window') || description.includes('door')) {
      return VendorSpecialization.WINDOWS_DOORS;
    }

    return VendorSpecialization.GENERAL_MAINTENANCE;
  };

  const filterVendors = () => {
    let filtered = [...vendors];

    if (searchFilters.specialization) {
      filtered = filtered.filter(vendor =>
        vendor.specializations.includes(searchFilters.specialization!)
      );
    }

    if (searchFilters.minRating) {
      filtered = filtered.filter(vendor => vendor.averageRating >= searchFilters.minRating!);
    }

    if (searchFilters.maxHourlyRate) {
      filtered = filtered.filter(vendor =>
        !vendor.hourlyRate || vendor.hourlyRate <= searchFilters.maxHourlyRate!
      );
    }

    if (searchFilters.emergencyService) {
      filtered = filtered.filter(vendor => vendor.emergencyService);
    }

    if (searchFilters.weekendService) {
      filtered = filtered.filter(vendor => vendor.weekendService);
    }

    if (searchFilters.serviceArea) {
      filtered = filtered.filter(vendor =>
        vendor.serviceAreas.some(area =>
          area.toLowerCase().includes(searchFilters.serviceArea!.toLowerCase())
        )
      );
    }

    setFilteredVendors(filtered);
  };

  const handleAssignVendor = async () => {
    if (!ticket || !assignmentForm.vendorId) return;

    setLoading(true);
    try {
      const request: AssignVendorRequest = {
        vendorId: assignmentForm.vendorId,
        quotedPrice: assignmentForm.quotedPrice,
        expectedCompletionDate: assignmentForm.expectedCompletionDate || undefined,
        notes: assignmentForm.notes,
      };

      const response = await TicketService.assignVendor(ticket.id, request);

      if (response.success) {
        toast.success('Vendor assigned successfully!');
        onOpenChange(false);
        setAssignmentForm({
          vendorId: '',
          quotedPrice: undefined,
          expectedCompletionDate: '',
          notes: '',
          assignmentType: 'VENDOR',
        });
        onAssignmentComplete?.();
      } else {
        setError(response.message);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to assign vendor');
    } finally {
      setLoading(false);
    }
  };

  const getAvailabilityColor = (vendor: VendorResponse) => {
    if (!vendor.isAvailable) return 'destructive';
    if (vendor.currentJobs >= vendor.maxConcurrentJobs) return 'secondary';
    return 'default';
  };

  const getAvailabilityText = (vendor: VendorResponse) => {
    if (!vendor.isAvailable) return 'Unavailable';
    if (vendor.currentJobs >= vendor.maxConcurrentJobs) return 'At Capacity';
    return 'Available';
  };

  const selectedVendor = vendors.find(v => v.id === assignmentForm.vendorId);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Assign Vendor to Ticket</DialogTitle>
          <DialogDescription>
            Assign a vendor to ticket: {ticket?.title} at {ticket?.propertyName}
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Vendor Selection */}
          <div className="lg:col-span-2 space-y-4">
            <div>
              <h3 className="text-lg font-semibold mb-4">Available Vendors</h3>

              {/* Filters */}
              <Card className="mb-4">
                <CardHeader>
                  <CardTitle className="text-sm">Filter Vendors</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="minRating">Minimum Rating</Label>
                      <Select
                        value={searchFilters.minRating?.toString() || ''}
                        onValueChange={(value) =>
                          setSearchFilters({
                            ...searchFilters,
                            minRating: value ? parseFloat(value) : undefined
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Any rating" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">Any rating</SelectItem>
                          <SelectItem value="4.5">4.5+ Stars</SelectItem>
                          <SelectItem value="4.0">4.0+ Stars</SelectItem>
                          <SelectItem value="3.5">3.5+ Stars</SelectItem>
                          <SelectItem value="3.0">3.0+ Stars</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="maxHourlyRate">Max Hourly Rate</Label>
                      <Input
                        id="maxHourlyRate"
                        type="number"
                        placeholder="No limit"
                        value={searchFilters.maxHourlyRate || ''}
                        onChange={(e) =>
                          setSearchFilters({
                            ...searchFilters,
                            maxHourlyRate: e.target.value ? parseFloat(e.target.value) : undefined
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="emergencyService"
                        checked={searchFilters.emergencyService || false}
                        onChange={(e) =>
                          setSearchFilters({
                            ...searchFilters,
                            emergencyService: e.target.checked || undefined
                          })
                        }
                      />
                      <Label htmlFor="emergencyService" className="text-sm">Emergency Service</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="weekendService"
                        checked={searchFilters.weekendService || false}
                        onChange={(e) =>
                          setSearchFilters({
                            ...searchFilters,
                            weekendService: e.target.checked || undefined
                          })
                        }
                      />
                      <Label htmlFor="weekendService" className="text-sm">Weekend Service</Label>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="serviceArea">Service Area</Label>
                    <Input
                      id="serviceArea"
                      placeholder="Filter by service area..."
                      value={searchFilters.serviceArea || ''}
                      onChange={(e) =>
                        setSearchFilters({
                          ...searchFilters,
                          serviceArea: e.target.value || undefined
                        })
                      }
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Vendor List */}
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {loading ? (
                  <div className="text-center py-8">Loading vendors...</div>
                ) : filteredVendors.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No vendors match your criteria
                  </div>
                ) : (
                  filteredVendors.map((vendor) => (
                    <Card
                      key={vendor.id}
                      className={`cursor-pointer transition-colors ${
                        assignmentForm.vendorId === vendor.id ? 'ring-2 ring-blue-500' : 'hover:bg-gray-50'
                      }`}
                      onClick={() => setAssignmentForm({ ...assignmentForm, vendorId: vendor.id })}
                    >
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="font-semibold">{vendor.companyName}</h4>
                              <Badge variant={getAvailabilityColor(vendor)}>
                                {getAvailabilityText(vendor)}
                              </Badge>
                              <Badge variant="outline">
                                ⭐ {vendor.averageRating.toFixed(1)}
                              </Badge>
                            </div>

                            <div className="text-sm text-gray-600 mb-2">
                              {vendor.specializations.join(', ')}
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <span className="font-medium">Jobs:</span> {vendor.totalCompletedJobs} completed
                              </div>
                              <div>
                                <span className="font-medium">Capacity:</span> {vendor.currentJobs}/{vendor.maxConcurrentJobs}
                              </div>
                              {vendor.hourlyRate && (
                                <div>
                                  <span className="font-medium">Rate:</span> ${vendor.hourlyRate}/hr
                                </div>
                              )}
                              <div>
                                <span className="font-medium">Areas:</span> {vendor.serviceAreas.slice(0, 2).join(', ')}
                                {vendor.serviceAreas.length > 2 && ` +${vendor.serviceAreas.length - 2} more`}
                              </div>
                            </div>

                            {vendor.emergencyService && (
                              <Badge variant="outline" className="mt-2">
                                🚨 Emergency Service
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Assignment Details */}
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold mb-4">Assignment Details</h3>

              {selectedVendor && (
                <Card className="mb-4">
                  <CardHeader>
                    <CardTitle className="text-sm">Selected Vendor</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div><strong>Company:</strong> {selectedVendor.companyName}</div>
                    <div><strong>Rating:</strong> ⭐ {selectedVendor.averageRating.toFixed(1)} ({selectedVendor.totalCompletedJobs} jobs)</div>
                    <div><strong>Specializations:</strong> {selectedVendor.specializations.join(', ')}</div>
                    <div><strong>Current Load:</strong> {selectedVendor.currentJobs}/{selectedVendor.maxConcurrentJobs} jobs</div>
                    {selectedVendor.hourlyRate && (
                      <div><strong>Hourly Rate:</strong> ${selectedVendor.hourlyRate}/hr</div>
                    )}
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardContent className="space-y-4 pt-6">
                  <div>
                    <Label htmlFor="quotedPrice">Quoted Price (Optional)</Label>
                    <Input
                      id="quotedPrice"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="Enter quoted price"
                      value={assignmentForm.quotedPrice || ''}
                      onChange={(e) =>
                        setAssignmentForm({
                          ...assignmentForm,
                          quotedPrice: e.target.value ? parseFloat(e.target.value) : undefined
                        })
                      }
                    />
                  </div>

                  <div>
                    <Label htmlFor="expectedCompletionDate">Expected Completion Date</Label>
                    <Input
                      id="expectedCompletionDate"
                      type="date"
                      value={assignmentForm.expectedCompletionDate}
                      onChange={(e) =>
                        setAssignmentForm({
                          ...assignmentForm,
                          expectedCompletionDate: e.target.value
                        })
                      }
                      min={format(new Date(), 'yyyy-MM-dd')}
                    />
                  </div>

                  <div>
                    <Label htmlFor="notes">Assignment Notes</Label>
                    <Textarea
                      id="notes"
                      placeholder="Add any special instructions or notes for the vendor..."
                      value={assignmentForm.notes}
                      onChange={(e) =>
                        setAssignmentForm({
                          ...assignmentForm,
                          notes: e.target.value
                        })
                      }
                      rows={4}
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-4">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                      Cancel
                    </Button>
                    <Button
                      onClick={handleAssignVendor}
                      disabled={!assignmentForm.vendorId || loading}
                    >
                      {loading ? 'Assigning...' : 'Assign Vendor'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}