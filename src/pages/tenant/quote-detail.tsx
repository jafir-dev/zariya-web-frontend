'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert, AlertDescription } from '@/components/ui/Alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/Dialog';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Layout } from '@/components/ui/Layout';
import {
  Quote,
  QuoteStatus,
  ApproveQuoteRequest,
  DeclineQuoteRequest,
  QuoteDecisionResponse
} from '@/shared/types/quote';
import { TicketStatus } from '@/shared/types/ticket';

interface QuoteDetailPageProps {
  params: { ticketId: string };
}

export default function QuoteDetailPage({ params }: QuoteDetailPageProps) {
  const router = useRouter();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [showDeclineDialog, setShowDeclineDialog] = useState(false);
  const [declineReason, setDeclineReason] = useState('');

  useEffect(() => {
    fetchQuote();
  }, [params.ticketId]);

  const fetchQuote = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/tickets/${params.ticketId}/quote`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch quote');
      }

      const data = await response.json();
      setQuote(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!quote) return;

    try {
      setActionLoading(true);
      const request: ApproveQuoteRequest = { quoteId: quote.id };

      const response = await fetch(`/api/tickets/${params.ticketId}/quote/approve`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error('Failed to approve quote');
      }

      const result: QuoteDecisionResponse = await response.json();

      // Refresh quote data
      await fetchQuote();

      // Show success message
      alert('Quote approved successfully!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDecline = async () => {
    if (!quote) return;

    try {
      setActionLoading(true);
      const request: DeclineQuoteRequest = {
        quoteId: quote.id,
        reason: declineReason
      };

      const response = await fetch(`/api/tickets/${params.ticketId}/quote/decline`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error('Failed to decline quote');
      }

      const result: QuoteDecisionResponse = await response.json();

      // Refresh quote data
      await fetchQuote();

      // Reset dialog state
      setShowDeclineDialog(false);
      setDeclineReason('');

      // Show success message
      alert('Quote declined successfully!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status: QuoteStatus) => {
    switch (status) {
      case QuoteStatus.PENDING:
        return 'bg-yellow-100 text-yellow-800';
      case QuoteStatus.APPROVED:
        return 'bg-green-100 text-green-800';
      case QuoteStatus.DECLINED:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const isExpiringSoon = (expirationDate: string) => {
    const now = new Date();
    const expiration = new Date(expirationDate);
    const difference = expiration.getTime() - now.getTime();
    const daysUntilExpiration = Math.ceil(difference / (1000 * 3600 * 24));
    return daysUntilExpiration <= 2 && daysUntilExpiration > 0;
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner />
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <Alert className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </Layout>
    );
  }

  if (!quote) {
    return (
      <Layout>
        <Alert className="mb-4">
          <AlertDescription>Quote not found</AlertDescription>
        </Alert>
      </Layout>
    );
  }

  const canApproveDecline = quote.status === QuoteStatus.PENDING;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={() => router.back()}
          >
            ← Back to Tickets
          </Button>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Quote Details</span>
              <Badge className={getStatusColor(quote.status)}>
                {quote.status}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-2">Cost Breakdown</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Labor Cost:</span>
                    <span className="font-medium">{formatCurrency(quote.laborCost)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Material Cost:</span>
                    <span className="font-medium">{formatCurrency(quote.materialCost)}</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between font-semibold text-lg">
                    <span>Total Cost:</span>
                    <span>{formatCurrency(quote.totalCost)}</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Quote Information</h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-gray-600">Quote ID:</span>
                    <span className="ml-2 font-mono">{quote.id}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Ticket ID:</span>
                    <span className="ml-2 font-mono">{quote.ticketId}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Created:</span>
                    <span className="ml-2">
                      {new Date(quote.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {quote.expiresAt && (
                    <div>
                      <span className="text-gray-600">Expires:</span>
                      <span
                        className={`ml-2 ${
                          isExpiringSoon(quote.expiresAt)
                            ? 'text-orange-600 font-semibold'
                            : ''
                        }`}
                      >
                        {new Date(quote.expiresAt).toLocaleDateString()}
                      </span>
                      {isExpiringSoon(quote.expiresAt) && (
                        <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                          Expiring Soon
                        </span>
                      )}
                    </div>
                  )}
                  {quote.approvedAt && (
                    <div>
                      <span className="text-gray-600">Decision Date:</span>
                      <span className="ml-2">
                        {new Date(quote.approvedAt).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="font-semibold mb-2">Description</h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="whitespace-pre-wrap">{quote.description}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {canApproveDecline && (
          <Card>
            <CardHeader>
              <CardTitle>Quote Decision</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <Button
                  onClick={handleApprove}
                  disabled={actionLoading}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {actionLoading ? <LoadingSpinner size="sm" /> : 'Approve Quote'}
                </Button>

                <Dialog open={showDeclineDialog} onOpenChange={setShowDeclineDialog}>
                  <DialogTrigger asChild>
                    <Button
                      variant="destructive"
                      disabled={actionLoading}
                    >
                      Decline Quote
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Decline Quote</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <p>Please provide a reason for declining this quote:</p>
                      <textarea
                        value={declineReason}
                        onChange={(e) => setDeclineReason(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg resize-none"
                        rows={4}
                        placeholder="Enter reason for declining..."
                      />
                      <div className="flex gap-2 justify-end">
                        <Button
                          variant="outline"
                          onClick={() => {
                            setShowDeclineDialog(false);
                            setDeclineReason('');
                          }}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={handleDecline}
                          disabled={actionLoading || !declineReason.trim()}
                        >
                          {actionLoading ? <LoadingSpinner size="sm" /> : 'Confirm Decline'}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        )}

        {!canApproveDecline && (
          <Card>
            <CardHeader>
              <CardTitle>Quote Status</CardTitle>
            </CardHeader>
            <CardContent>
              <Alert>
                <AlertDescription>
                  This quote has already been {quote.status.toLowerCase()} and cannot be modified.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}