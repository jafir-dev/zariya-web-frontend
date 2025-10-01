import { useState } from 'react';

interface UpdateTicketStatusRequest {
  status: string;
  completionNotes?: string;
}

interface UseUpdateTicketStatusReturn {
  updateStatus: (ticketId: string, request: UpdateTicketStatusRequest) => Promise<void>;
  loading: boolean;
  error: string | null;
}

export function useUpdateTicketStatus(): UseUpdateTicketStatusReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateStatus = async (ticketId: string, request: UpdateTicketStatusRequest) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/tickets/${ticketId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error('Failed to update ticket status');
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to update ticket status');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    updateStatus,
    loading,
    error,
  };
}