import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { formatCurrency } from '@/lib/utils';
import { CreateQuoteRequest, Quote } from '@/types/quote';
import { QuoteService } from '@/services/quote.service';

const quoteFormSchema = z.object({
  laborCost: z
    .number()
    .min(0, 'Labor cost must be at least $0')
    .max(999999.99, 'Labor cost cannot exceed $999,999.99'),
  materialCost: z
    .number()
    .min(0, 'Material cost must be at least $0')
    .max(999999.99, 'Material cost cannot exceed $999,999.99'),
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters')
    .max(2000, 'Description cannot exceed 2000 characters'),
});

type QuoteFormValues = z.infer<typeof quoteFormSchema>;

interface QuoteFormProps {
  ticketId: string;
  ticketTitle: string;
  onQuoteCreated: (quote: Quote) => void;
  onCancel?: () => void;
}

export function QuoteForm({ ticketId, ticketTitle, onQuoteCreated, onCancel }: QuoteFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [totalCost, setTotalCost] = useState(0);

  const form = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues: {
      laborCost: 0,
      materialCost: 0,
      description: '',
    },
  });

  const laborCost = form.watch('laborCost');
  const materialCost = form.watch('materialCost');

  useEffect(() => {
    setTotalCost(laborCost + materialCost);
  }, [laborCost, materialCost]);

  const onSubmit = async (values: QuoteFormValues) => {
    setIsLoading(true);
    try {
      const quoteRequest: CreateQuoteRequest = {
        laborCost: values.laborCost,
        materialCost: values.materialCost,
        description: values.description,
      };

      // Call API to create quote
      const newQuote = await QuoteService.createQuote(ticketId, quoteRequest);

      onQuoteCreated(newQuote);
      form.reset();
    } catch (error) {
      console.error('Failed to create quote:', error);
      // You could add error state handling here to show user-friendly error messages
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-xl">
          Create Quote for: {ticketTitle}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="laborCost"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Labor Cost</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        max="999999.99"
                        placeholder="0.00"
                        {...field}
                        onChange={(e) => {
                          field.onChange(parseFloat(e.target.value) || 0);
                        }}
                      />
                    </FormControl>
                    <FormDescription>
                      Cost for labor and services
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="materialCost"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Material Cost</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        max="999999.99"
                        placeholder="0.00"
                        {...field}
                        onChange={(e) => {
                          field.onChange(parseFloat(e.target.value) || 0);
                        }}
                      />
                    </FormControl>
                    <FormDescription>
                      Cost for materials and parts
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Card className="bg-muted/50">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Total Cost:</span>
                  <Badge variant="secondary" className="text-lg">
                    {formatCurrency(totalCost)}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe the work to be performed, materials included, timeline, etc..."
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Provide detailed information about the work and materials
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-3 pt-4">
              {onCancel && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCancel}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
              )}
              <Button type="submit" disabled={isLoading} className="flex-1">
                {isLoading ? 'Creating Quote...' : 'Create Quote'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}