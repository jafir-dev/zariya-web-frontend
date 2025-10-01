'use client';

import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Alert, AlertDescription } from '@/components/ui/Alert';
import { useTechnicianTickets } from '@/hooks/useTechnicianTickets';
import { TechnicianTicket } from '@/types/technician';

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'URGENT':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'HIGH':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'MEDIUM':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'LOW':
      return 'bg-green-100 text-green-800 border-green-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'COMPLETED':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'IN_PROGRESS':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'ASSIGNED':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export default function TechnicianDashboard() {
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    propertyId: '',
    page: 1,
    limit: 10,
  });

  const { tickets, pagination, loading, error, refetch } = useTechnicianTickets(filters);

  // Calculate statistics from tickets
  const calculateStats = () => {
    const stats = {
      assigned: tickets.filter(ticket => ticket.status === 'ASSIGNED').length,
      inProgress: tickets.filter(ticket => ticket.status === 'IN_PROGRESS').length,
      completed: tickets.filter(ticket => ticket.status === 'COMPLETED').length,
    };
    return stats;
  };

  const stats = calculateStats();

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1,
    }));
  };

  const handlePageChange = (page: number) => {
    setFilters(prev => ({
      ...prev,
      page,
    }));
  };

  if (loading && tickets.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className=\"container mx-auto p-6\">
      <div className=\"flex justify-between items-center mb-6\">
        <div>
          <h1 className=\"text-3xl font-bold text-gray-900\">Technician Dashboard</h1>
          <p className=\"text-gray-600 mt-2\">Manage your assigned tickets</p>
        </div>
        <Button onClick={refetch} variant=\"outline\">
          Refresh
        </Button>
      </div>

      {error && (
        <Alert className=\"mb-6\" variant=\"destructive\">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Filters */}
      <Card className=\"mb-6\">
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className=\"grid grid-cols-1 md:grid-cols-4 gap-4\">
            <div>
              <label className=\"block text-sm font-medium text-gray-700 mb-2\">
                Status
              </label>
              <select
                className=\"w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500\"
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <option value=\"\">All Statuses</option>
                <option value=\"ASSIGNED\">Assigned</option>
                <option value=\"IN_PROGRESS\">In Progress</option>
                <option value=\"COMPLETED\">Completed</option>
              </select>
            </div>
            <div>
              <label className=\"block text-sm font-medium text-gray-700 mb-2\">
                Priority
              </label>
              <select
                className=\"w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500\"
                value={filters.priority}
                onChange={(e) => handleFilterChange('priority', e.target.value)}
              >
                <option value=\"\">All Priorities</option>
                <option value=\"URGENT\">Urgent</option>
                <option value=\"HIGH\">High</option>
                <option value=\"MEDIUM\">Medium</option>
                <option value=\"LOW\">Low</option>
              </select>
            </div>
            <div>
              <label className=\"block text-sm font-medium text-gray-700 mb-2\">
                Property
              </label>
              <select
                className=\"w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500\"
                value={filters.propertyId}
                onChange={(e) => handleFilterChange('propertyId', e.target.value)}
              >
                <option value=\"\">All Properties</option>
                {/* Properties would be loaded dynamically */}
              </select>
            </div>
            <div>
              <label className=\"block text-sm font-medium text-gray-700 mb-2\">
                Per Page
              </label>
              <select
                className=\"w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500\"
                value={filters.limit}
                onChange={(e) => handleFilterChange('limit', e.target.value)}
              >
                <option value=\"10\">10</option>
                <option value=\"25\">25</option>
                <option value=\"50\">50</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className=\"grid grid-cols-1 md:grid-cols-4 gap-6 mb-6\">
        <Card>
          <CardHeader className=\"flex flex-row items-center justify-between space-y-0 pb-2\">
            <CardTitle className=\"text-sm font-medium\">Total Tickets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className=\"text-2xl font-bold\">{pagination.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className=\"flex flex-row items-center justify-between space-y-0 pb-2\">
            <CardTitle className=\"text-sm font-medium\">Assigned</CardTitle>
          </CardHeader>
          <CardContent>
            <div className=\"text-2xl font-bold\">{stats.assigned}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className=\"flex flex-row items-center justify-between space-y-0 pb-2\">
            <CardTitle className=\"text-sm font-medium\">In Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className=\"text-2xl font-bold\">{stats.inProgress}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className=\"flex flex-row items-center justify-between space-y-0 pb-2\">
            <CardTitle className=\"text-sm font-medium\">Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className=\"text-2xl font-bold\">{stats.completed}</div>
          </CardContent>
        </Card>
      </div>

      {/* Tickets List */}
      <Card>
        <CardHeader>
          <CardTitle>My Tickets</CardTitle>
          <CardDescription>
            Showing {tickets.length} of {pagination.total} tickets
          </CardDescription>
        </CardHeader>
        <CardContent>
          {tickets.length === 0 ? (
            <div className=\"text-center py-12\">
              <div className=\"text-gray-400 mb-4\">
                <svg className=\"mx-auto h-12 w-12\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\">
                  <path strokeLinecap=\"round\" strokeLinejoin=\"round\" strokeWidth={2} d=\"M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z\" />
                </svg>
              </div>
              <h3 className=\"text-lg font-medium text-gray-900 mb-1\">No tickets found</h3>
              <p className=\"text-gray-500\">Try adjusting your filters or check back later.</p>
            </div>
          ) : (
            <div className=\"space-y-4\">
              {tickets.map((ticket) => (
                <TicketCard key={ticket.id} ticket={ticket} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className=\"mt-6 flex items-center justify-between border-t border-gray-200 pt-6\">
              <div className=\"flex items-center text-sm text-gray-700\">
                Showing <span className=\"font-medium mx-1\">{(pagination.page - 1) * pagination.limit + 1}</span>
                to <span className=\"font-medium mx-1\">{Math.min(pagination.page * pagination.limit, pagination.total)}</span>
                of <span className=\"font-medium mx-1\">{pagination.total}</span> results
              </div>
              <div className=\"flex items-center space-x-2\">
                <Button
                  variant=\"outline\"
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                >
                  Previous
                </Button>
                <div className=\"flex items-center space-x-1\">
                  {Array.from({ length: Math.min(pagination.pages, 5) }, (_, i) => {
                    const page = i + 1;
                    return (
                      <Button
                        key={page}
                        variant={pagination.page === page ? \"default\" : \"outline\"}
                        size=\"sm\"
                        onClick={() => handlePageChange(page)}
                      >
                        {page}
                      </Button>
                    );
                  })}
                </div>
                <Button
                  variant=\"outline\"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.pages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function TicketCard({ ticket }: { ticket: TechnicianTicket }) {
  return (
    <Card className=\"hover:shadow-md transition-shadow cursor-pointer\" onClick={() => window.location.href = `/technician/tickets/${ticket.id}`}>
      <CardContent className=\"p-6\">
        <div className=\"flex items-start justify-between\">
          <div className=\"flex-1\">
            <div className=\"flex items-center space-x-2 mb-2\">
              <h3 className=\"text-lg font-medium text-gray-900\">{ticket.title}</h3>
              <Badge className={getStatusColor(ticket.status)}>
                {ticket.status.replace('_', ' ')}
              </Badge>
              <Badge className={getPriorityColor(ticket.priority)}>
                {ticket.priority}
              </Badge>
            </div>
            <p className=\"text-gray-600 mb-4 line-clamp-2\">{ticket.description}</p>
            <div className=\"flex items-center space-x-4 text-sm text-gray-500\">
              <div className=\"flex items-center space-x-1\">
                <svg className=\"h-4 w-4\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\">
                  <path strokeLinecap=\"round\" strokeLinejoin=\"round\" strokeWidth={2} d=\"M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z\" />
                  <path strokeLinecap=\"round\" strokeLinejoin=\"round\" strokeWidth={2} d=\"M15 11a3 3 0 11-6 0 3 3 0 016 0z\" />
                </svg>
                <span>{ticket.property.name}</span>
              </div>
              <div className=\"flex items-center space-x-1\">
                <svg className=\"h-4 w-4\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\">
                  <path strokeLinecap=\"round\" strokeLinejoin=\"round\" strokeWidth={2} d=\"M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z\" />
                </svg>
                <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
              </div>
              {ticket.mediaFilesCount > 0 && (
                <div className=\"flex items-center space-x-1\">
                  <svg className=\"h-4 w-4\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\">
                    <path strokeLinecap=\"round\" strokeLinejoin=\"round\" strokeWidth={2} d=\"M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13\" />
                  </svg>
                  <span>{ticket.mediaFilesCount} files</span>
                </div>
              )}
            </div>
          </div>
          <div className=\"ml-4\">
            <svg className=\"h-5 w-5 text-gray-400\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\">
              <path strokeLinecap=\"round\" strokeLinejoin=\"round\" strokeWidth={2} d=\"M9 5l7 7-7 7\" />
            </svg>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}