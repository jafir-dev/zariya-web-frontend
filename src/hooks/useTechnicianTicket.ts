import { useState, useEffect } from 'react';
import { TechnicianTicket } from './useTechnicianTickets';

interface UseTechnicianTicketReturn {
  ticket: TechnicianTicket | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useTechnicianTicket(ticketId: string): UseTechnicianTicketReturn {
  const [ticket, setTicket] = useState<TechnicianTicket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTicket = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/tickets/${ticketId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch ticket');
      }

      const data = await response.json();

      if (data.success) {
        setTicket(data.data);
      } else {
        throw new Error(data.message || 'Failed to fetch ticket');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (ticketId) {
      fetchTicket();
    }
  }, [ticketId]);

  return {
    ticket,
    loading,
    error,
    refetch: fetchTicket,
  };
}