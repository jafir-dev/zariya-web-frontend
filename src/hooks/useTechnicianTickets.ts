import { useState, useEffect } from 'react';

export interface TechnicianTicket {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  category?: string;
  creator: {
    id: string;
    name: string;
    email: string;
  };
  property: {
    id: string;
    name: string;
    unitNumber?: string;
    floor?: string;
    area?: string;
  };
  supervisor: {
    id: string;
    name: string;
    email: string;
  };
  assignment?: {
    id: string;
    assignedAt: string;
    status: string;
    notes?: string;
  };
  mediaFilesCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

interface UseTechnicianTicketsReturn {
  tickets: TechnicianTicket[];
  pagination: PaginationInfo;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useTechnicianTickets(filters: {
  status?: string;
  priority?: string;
  propertyId?: string;
  page: number;
  limit: number;
}): UseTechnicianTicketsReturn {
  const [tickets, setTickets] = useState<TechnicianTicket[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError(null);

      // Build query parameters
      const params = new URLSearchParams({
        page: filters.page.toString(),
        limit: filters.limit.toString(),
      });

      if (filters.status) params.append('status', filters.status);
      if (filters.priority) params.append('priority', filters.priority);
      if (filters.propertyId) params.append('propertyId', filters.propertyId);

      const response = await fetch(`/api/tickets/technician?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch tickets');
      }

      const data = await response.json();

      if (data.success) {
        setTickets(data.data.tickets);
        setPagination(data.data.pagination);
      } else {
        throw new Error(data.message || 'Failed to fetch tickets');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [filters]);

  return {
    tickets,
    pagination,
    loading,
    error,
    refetch: fetchTickets,
  };
}