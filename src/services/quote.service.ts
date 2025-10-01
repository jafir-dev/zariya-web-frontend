import { ApiClient } from '@/lib/utils/api-client';
import { CreateQuoteRequest, Quote, QuoteResponse } from '@/types/quote';

export class QuoteService {
  private static readonly BASE_ENDPOINT = '/tickets';

  static async createQuote(ticketId: string, request: CreateQuoteRequest): Promise<Quote> {
    const response = await ApiClient.request<QuoteResponse>(
      `${this.BASE_ENDPOINT}/${ticketId}/quote`,
      {
        method: 'POST',
        body: JSON.stringify(request),
      }
    );

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to create quote');
  }

  static async getQuote(ticketId: string): Promise<Quote> {
    const response = await ApiClient.request<QuoteResponse>(
      `${this.BASE_ENDPOINT}/${ticketId}/quote`,
      {
        method: 'GET',
      }
    );

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to fetch quote');
  }
}