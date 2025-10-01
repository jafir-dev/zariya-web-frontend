'use client';

import { useEffect, useState } from 'react';
import { procurementService } from '@/shared/services/procurement.service';
import {
  ProcurementDashboard,
  MaterialRequest,
  MaterialRequestStatus,
  MaterialRequestStats
} from '@/shared/types';
import {
  Package,
  AlertTriangle,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Plus,
  Search,
  Filter
} from 'lucide-react';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import MaterialRequestForm from './MaterialRequestForm';
import MaterialRequestDetail from './MaterialRequestDetail';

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

export default function ProcurementDashboard() {
  const [dashboard, setDashboard] = useState<ProcurementDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const data = await procurementService.getDashboardData();
      setDashboard(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestCreated = () => {
    loadDashboard();
  };

  const handleRequestUpdated = () => {
    loadDashboard();
  };

  const filteredRequests = dashboard?.recentRequests.filter(request => {
    const matchesSearch = request.materialName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.ticket.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const StatCard = ({ title, value, icon: Icon, trend }: {
    title: string;
    value: string | number;
    icon: any;
    trend?: string;
  }) => (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            {trend && <p className="text-xs text-muted-foreground">{trend}</p>}
          </div>
          <Icon className="h-8 w-8 text-muted-foreground" />
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <Button onClick={loadDashboard}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Procurement Dashboard</h1>
          <p className="text-muted-foreground">
            Manage material requests and procurement workflows
          </p>
        </div>
        <MaterialRequestForm onSuccess={handleRequestCreated} />
      </div>

      {/* Stats Overview */}
      {dashboard?.stats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <StatCard
            title="Total Requests"
            value={dashboard.stats.total}
            icon={Package}
            trend="All time"
          />
          <StatCard
            title="Requested"
            value={dashboard.stats.requested}
            icon={Clock}
            trend="Awaiting action"
          />
          <StatCard
            title="In Progress"
            value={dashboard.stats.acknowledged + dashboard.stats.ordered}
            icon={TrendingUp}
            trend="Active requests"
          />
          <StatCard
            title="Ready"
            value={dashboard.stats.materialsReady}
            icon={CheckCircle}
            trend="Available for pickup"
          />
          <StatCard
            title="Urgent"
            value={dashboard.urgentRequests.length}
            icon={AlertTriangle}
            trend="Over 2 days old"
          />
        </div>
      )}

      {/* Urgent Requests Alert */}
      {dashboard?.urgentRequests && dashboard.urgentRequests.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader className="pb-3">
            <CardTitle className="text-red-800 flex items-center">
              <AlertTriangle className="mr-2 h-5 w-5" />
              Urgent Requests ({dashboard.urgentRequests.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {dashboard.urgentRequests.slice(0, 3).map((request) => (
                <div key={request.id} className="flex items-center justify-between p-2 bg-white rounded">
                  <div>
                    <p className="font-medium">{request.materialName}</p>
                    <p className="text-sm text-muted-foreground">
                      Ticket #{request.ticketId} • {request.quantity} {request.unit}
                    </p>
                  </div>
                  <Badge variant="destructive">{request.status}</Badge>
                </div>
              ))}
              {dashboard.urgentRequests.length > 3 && (
                <p className="text-sm text-red-700">
                  +{dashboard.urgentRequests.length - 3} more urgent requests
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search materials or tickets..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value={MaterialRequestStatus.REQUESTED}>Requested</SelectItem>
                <SelectItem value={MaterialRequestStatus.ACKNOWLEDGED}>Acknowledged</SelectItem>
                <SelectItem value={MaterialRequestStatus.ORDERED}>Ordered</SelectItem>
                <SelectItem value={MaterialRequestStatus.MATERIALS_READY}>Ready</SelectItem>
                <SelectItem value={MaterialRequestStatus.CANCELLED}>Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Recent Requests */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Material Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredRequests.map((request) => {
              const StatusIcon = statusIcons[request.status];
              return (
                <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <StatusIcon className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <h3 className="font-medium">{request.materialName}</h3>
                        <p className="text-sm text-muted-foreground">
                          {request.description}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground">
                      <span>Ticket #{request.ticketId}</span>
                      <span>•</span>
                      <span>{request.quantity} {request.unit}</span>
                      {request.totalCost && (
                        <>
                          <span>•</span>
                          <span>${request.totalCost.toFixed(2)}</span>
                        </>
                      )}
                      <span>•</span>
                      <span>By {request.requester.firstName} {request.requester.lastName}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={statusColors[request.status]}>
                      {request.status.replace('_', ' ')}
                    </Badge>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        {format(new Date(request.createdAt), 'MMM d, HH:mm')}
                      </span>
                      <MaterialRequestDetail
                        request={request}
                        onUpdate={handleRequestUpdated}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}