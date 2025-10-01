'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { VendorList } from '@/components/vendor/vendor-info-card';
import { useAuth } from '@/shared/hooks/use-auth';
import { VendorService } from '@/shared/services/vendor.service';
import { VendorResponse, VendorBusinessType, VendorSpecialization } from '@/shared/types/ticket';
import { Search, Filter, Building, Star, MapPin } from 'lucide-react';

const businessTypes = Object.values(VendorBusinessType);
const specializations = Object.values(VendorSpecialization);

export default function VendorsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [vendors, setVendors] = useState<VendorResponse[]>([]);
  const [filteredVendors, setFilteredVendors] = useState<VendorResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBusinessType, setSelectedBusinessType] = useState<string>('all');
  const [selectedSpecialization, setSelectedSpecialization] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'rating' | 'jobs' | 'name'>('rating');

  useEffect(() => {
    loadVendors();
  }, []);

  useEffect(() => {
    filterAndSortVendors();
  }, [vendors, searchTerm, selectedBusinessType, selectedSpecialization, sortBy]);

  const loadVendors = async () => {
    try {
      setIsLoading(true);
      const vendorsData = await VendorService.getApprovedVendors();
      setVendors(vendorsData);
    } catch (error) {
      console.error('Error loading vendors:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterAndSortVendors = () => {
    let filtered = [...vendors];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(vendor =>
        vendor.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vendor.businessType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vendor.specializations.some(spec =>
          spec.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    // Filter by business type
    if (selectedBusinessType !== 'all') {
      filtered = filtered.filter(vendor => vendor.businessType === selectedBusinessType);
    }

    // Filter by specialization
    if (selectedSpecialization !== 'all') {
      filtered = filtered.filter(vendor =>
        vendor.specializations.includes(selectedSpecialization as VendorSpecialization)
      );
    }

    // Sort vendors
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return b.averageRating - a.averageRating;
        case 'jobs':
          return b.totalCompletedJobs - a.totalCompletedJobs;
        case 'name':
          return a.companyName.localeCompare(b.companyName);
        default:
          return 0;
      }
    });

    setFilteredVendors(filtered);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedBusinessType('all');
    setSelectedSpecialization('all');
    setSortBy('rating');
  };

  const getTopVendors = () => {
    return vendors
      .sort((a, b) => b.averageRating - a.averageRating)
      .slice(0, 3);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Vendors</h1>
              <p className="text-sm text-gray-600">Find and connect with trusted service providers</p>
            </div>
            {user && (
              <Button onClick={() => router.push('/vendor/register')}>
                Register as Vendor
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Featured Vendors */}
        {!searchTerm && selectedBusinessType === 'all' && selectedSpecialization === 'all' && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Top Rated Vendors</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {getTopVendors().map((vendor) => (
                <Card key={vendor.id} className="hover:shadow-lg transition-shadow cursor-pointer"
                      onClick={() => router.push(`/vendor/${vendor.id}`)}>
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                        <Building className="w-8 h-8 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{vendor.companyName}</h3>
                        <p className="text-sm text-gray-600">{vendor.businessType}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">{vendor.averageRating.toFixed(1)}</span>
                        <span className="text-sm text-gray-600">({vendor.totalCompletedJobs} jobs)</span>
                      </div>
                      <Badge variant={vendor.isAvailable ? 'default' : 'secondary'}>
                        {vendor.isAvailable ? 'Available' : 'Unavailable'}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-1 text-sm text-gray-600">
                      <MapPin className="h-4 w-4" />
                      <span>{vendor.serviceAreas[0] || 'Multiple areas'}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Filter className="h-5 w-5" />
              <span>Filters</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search vendors..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Business Type Filter */}
              <Select value={selectedBusinessType} onValueChange={setSelectedBusinessType}>
                <SelectTrigger>
                  <SelectValue placeholder="Business Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Business Types</SelectItem>
                  {businessTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type.replace('_', ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Specialization Filter */}
              <Select value={selectedSpecialization} onValueChange={setSelectedSpecialization}>
                <SelectTrigger>
                  <SelectValue placeholder="Specialization" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Specializations</SelectItem>
                  {specializations.map((spec) => (
                    <SelectItem key={spec} value={spec}>
                      {spec.replace('_', ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Sort */}
              <Select value={sortBy} onValueChange={(value) => setSortBy(value as any)}>
                <SelectTrigger>
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                  <SelectItem value="jobs">Most Jobs</SelectItem>
                  <SelectItem value="name">Name (A-Z)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Active Filters Display */}
            <div className="mt-4 flex flex-wrap gap-2">
              {searchTerm && (
                <Badge variant="secondary" className="flex items-center space-x-1">
                  <span>Search: {searchTerm}</span>
                  <button
                    onClick={() => setSearchTerm('')}
                    className="ml-1 hover:text-gray-600"
                  >
                    ×
                  </button>
                </Badge>
              )}
              {selectedBusinessType !== 'all' && (
                <Badge variant="secondary" className="flex items-center space-x-1">
                  <span>Type: {selectedBusinessType.replace('_', ' ')}</span>
                  <button
                    onClick={() => setSelectedBusinessType('all')}
                    className="ml-1 hover:text-gray-600"
                  >
                    ×
                  </button>
                </Badge>
              )}
              {selectedSpecialization !== 'all' && (
                <Badge variant="secondary" className="flex items-center space-x-1">
                  <span>Specialization: {selectedSpecialization.replace('_', ' ')}</span>
                  <button
                    onClick={() => setSelectedSpecialization('all')}
                    className="ml-1 hover:text-gray-600"
                  >
                    ×
                  </button>
                </Badge>
              )}
              {(searchTerm || selectedBusinessType !== 'all' || selectedSpecialization !== 'all') && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  Clear All
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="mb-4 flex justify-between items-center">
          <h2 className="text-lg font-semibold">
            {filteredVendors.length} Vendor{filteredVendors.length !== 1 ? 's' : ''} Found
          </h2>
        </div>

        {/* Vendor List */}
        <VendorList
          vendors={filteredVendors}
          onVendorSelect={(vendor) => router.push(`/vendor/${vendor.id}`)}
          loading={isLoading}
          emptyMessage={
            searchTerm || selectedBusinessType !== 'all' || selectedSpecialization !== 'all'
              ? 'No vendors match your filters. Try adjusting your search criteria.'
              : 'No vendors available at the moment.'
          }
        />
      </div>
    </div>
  );
}