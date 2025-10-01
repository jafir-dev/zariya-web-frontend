'use client';

import { useState, useEffect } from 'react';
import { DashboardService } from '@/shared/services/dashboard.service';
import {
  FMCDashboardResponse,
  PropertyDashboardResponse,
  FMCQueryDto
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
  MapPin
} from 'lucide-react';

export default function FMCDashboard() {
  const [dashboardData, setDashboardData] = useState<FMCDashboardResponse | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<PropertyDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [filters, setFilters] = useState<FMCQueryDto>({
    startDate: '',
    endDate: '',
    fmcId: '',
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await DashboardService.getFMCDashboard(filters);
      setDashboardData(response);
    } catch (err) {
      setError('Failed to fetch dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    if (!filters.fmcId) return;

    try {
      setRefreshing(true);
      await DashboardService.refreshFMCDashboard(filters.fmcId);
      await fetchDashboardData();
    } catch (err) {
      setError('Failed to refresh dashboard data.');
    } finally {
      setRefreshing(false);
    }
  };

  const handlePropertyClick = async (propertyId: string) => {
    try {
      const response = await DashboardService.getPropertyDashboard(propertyId, filters);
      setSelectedProperty(response);
    } catch (err) {
      setError('Failed to fetch property details.');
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
    <DashboardAccessGuard dashboardType="fmc">
      <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">FMC Head Dashboard</h1>
            <p className="text-gray-600 mt-2">Portfolio overview and property management insights</p>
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

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="fmcId">FMC ID</Label>
              <Input
                id="fmcId"
                placeholder="Enter FMC ID"
                value={filters.fmcId}
                onChange={(e) => setFilters({ ...filters, fmcId: e.target.value })}
              />
            </div>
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

      {/* Loading State */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
        </div>
      ) : dashboardData ? (
        <>
          {/* Portfolio Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Properties</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {dashboardData.portfolio.totalProperties}
                    </p>
                  </div>
                  <Building2 className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Tickets</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {dashboardData.portfolio.totalTickets}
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
                      {dashboardData.portfolio.openTickets}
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
                      {dashboardData.portfolio.completedTickets}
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
                      {dashboardData.portfolio.avgSatisfactionScore.toFixed(1)}
                    </p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Properties Grid */}
          <Card>
            <CardHeader>
              <CardTitle>Properties Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {dashboardData.properties.map((property) => (
                  <Card
                    key={property.id}
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => handlePropertyClick(property.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-lg">{property.name}</h3>
                        <MapPin className="h-5 w-5 text-gray-400" />
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Total Tickets</span>
                          <span className="font-medium">{property.ticketCount}</span>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Open Tickets</span>
                          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                            {property.openTickets}
                          </Badge>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Satisfaction</span>
                          <Badge className={getSatisfactionColor(property.satisfactionScore)}>
                            {property.satisfactionScore.toFixed(1)}/5.0
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No dashboard data available</h3>
            <p className="text-gray-600">Please check your filters and try again.</p>
          </CardContent>
        </Card>
      )}

      {/* Property Detail Modal */}
      {selectedProperty && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{selectedProperty.property.name}</CardTitle>
                  {selectedProperty.property.address && (
                    <p className="text-gray-600 mt-1">{selectedProperty.property.address}</p>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedProperty(null)}
                >
                  ×
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-900">Overview</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Tickets</span>
                      <span className="font-medium">{selectedProperty.overview.totalTickets}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Open Tickets</span>
                      <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                        {selectedProperty.overview.openTickets}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Completed</span>
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        {selectedProperty.overview.completedTickets}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Avg Satisfaction</span>
                      <Badge className={getSatisfactionColor(selectedProperty.overview.avgSatisfactionScore)}>
                        {selectedProperty.overview.avgSatisfactionScore.toFixed(1)}/5.0
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Recent Activity</h4>
                <div className="space-y-3">
                  {selectedProperty.recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <h5 className="font-medium text-gray-900">{activity.title}</h5>
                        <p className="text-sm text-gray-600">
                          {format(new Date(activity.updatedAt), 'MMM dd, yyyy HH:mm')}
                        </p>
                      </div>
                      <Badge className={getStatusColor(activity.status)}>
                        {activity.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      </div>
    </DashboardAccessGuard>
  );
}