'use client';

import { useState, useEffect } from 'react';
import { DashboardService } from '@/shared/services/dashboard.service';
import {
  PropertyDashboardResponse,
  DashboardQueryDto
} from '@/shared/types/dashboard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { DashboardAccessGuard, ReadOnlySection } from '@/components/dashboard/DashboardAccessGuard';
import { ReadOnlyBadge } from '@/components/ui/ReadOnlyBadge';
import { format } from 'date-fns';
import {
  Building2,
  Ticket,
  TrendingUp,
  CheckCircle,
  Clock,
  RefreshCw,
  BarChart3,
  MapPin,
  User,
  Calendar,
  Star
} from 'lucide-react';

interface Property {
  id: string;
  name: string;
  address?: string;
}

export default function OwnerDashboard() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [dashboardData, setDashboardData] = useState<PropertyDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [filters, setFilters] = useState<DashboardQueryDto>({
    startDate: '',
    endDate: '',
  });

  // Mock properties data - in real implementation, this would come from an API
  useEffect(() => {
    // Simulate loading properties
    const mockProperties: Property[] = [
      {
        id: 'prop-001',
        name: 'Sunset Plaza',
        address: '123 Main St, Downtown'
      },
      {
        id: 'prop-002',
        name: 'Riverside Towers',
        address: '456 River Ave, Riverside'
      },
      {
        id: 'prop-003',
        name: 'Mountain View Complex',
        address: '789 Mountain Rd, Hillside'
      }
    ];
    setProperties(mockProperties);

    // Auto-select first property
    if (mockProperties.length > 0) {
      setSelectedProperty(mockProperties[0]);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    if (selectedProperty) {
      fetchDashboardData();
    }
  }, [selectedProperty, filters]);

  const fetchDashboardData = async () => {
    if (!selectedProperty) return;

    try {
      setLoading(true);
      setError(null);
      const response = await DashboardService.getPropertyDashboard(selectedProperty.id, filters);
      setDashboardData(response);
    } catch (err) {
      setError('Failed to fetch dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    if (!selectedProperty) return;

    try {
      setRefreshing(true);
      await DashboardService.refreshPropertyDashboard(selectedProperty.id);
      await fetchDashboardData();
    } catch (err) {
      setError('Failed to refresh dashboard data.');
    } finally {
      setRefreshing(false);
    }
  };

  const getSatisfactionColor = (score: number) => {
    if (score >= 4.5) return 'bg-green-100 text-green-800 border-green-200';
    if (score >= 3.5) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'open':
      case 'new':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'in_progress':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'completed':
      case 'resolved':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <DashboardAccessGuard dashboardType="property">
      <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Building Owner Dashboard</h1>
            <p className="text-gray-600 mt-2">Property performance and ticket management overview</p>
          </div>
          <ReadOnlyBadge />
        </div>
        <div className="flex gap-2">
          <Button
            onClick={fetchDashboardData}
            disabled={loading}
            variant="outline"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {error && (
        <Alert>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Property Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Property</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {properties.map((property) => (
              <Card
                key={property.id}
                className={`cursor-pointer hover:shadow-md transition-shadow ${
                  selectedProperty?.id === property.id ? 'ring-2 ring-blue-500' : ''
                }`}
                onClick={() => setSelectedProperty(property)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">{property.name}</h3>
                    <Building2 className="h-5 w-5 text-gray-400" />
                  </div>
                  {property.address && (
                    <p className="text-sm text-gray-600">{property.address}</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      {selectedProperty && (
        <Card>
          <CardHeader>
            <CardTitle>Filters for {selectedProperty.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="endDate">End Date</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                />
              </div>
              <div className="flex items-end">
                <Button onClick={fetchDashboardData} disabled={loading}>
                  Apply Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dashboard Content */}
      {selectedProperty && dashboardData && (
        <>
          {/* Property Overview Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Tickets</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {dashboardData.overview.totalTickets}
                    </p>
                  </div>
                  <Ticket className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Open Tickets</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {dashboardData.overview.openTickets}
                    </p>
                  </div>
                  <Clock className="h-8 w-8 text-orange-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Completed</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {dashboardData.overview.completedTickets}
                    </p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Avg Satisfaction</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {dashboardData.overview.avgSatisfactionScore.toFixed(1)}
                    </p>
                  </div>
                  <Star className="h-8 w-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                </div>
              ) : (
                <div className="space-y-4">
                  {dashboardData.recentActivity.map((activity) => (
                    <div key={activity.id} className="border rounded-lg p-4 hover:bg-gray-50">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold">{activity.title}</h3>
                            <Badge className={getStatusColor(activity.status)}>
                              {activity.status.replace('_', ' ')}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {format(new Date(activity.updatedAt), 'MMM dd, yyyy')}
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {format(new Date(activity.updatedAt), 'HH:mm')}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {dashboardData.recentActivity.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      No recent activity found for the selected period.
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Property Performance Chart Placeholder */}
          <Card>
            <CardHeader>
              <CardTitle>Property Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Performance charts will be available in future updates</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Empty State */}
      {!selectedProperty && (
        <Card>
          <CardContent className="p-12 text-center">
            <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Property</h3>
            <p className="text-gray-600">Choose a property from the list above to view its dashboard.</p>
          </CardContent>
        </Card>
      )}
      </div>
    </DashboardAccessGuard>
  );
}