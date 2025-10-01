import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import {
  Ticket,
  TicketStatus,
  TicketPriority,
  GetTicketsQuery,
  TicketsResponse,
} from '@/types/ticket';
import { TicketService } from '@/lib/services/ticket.service';
import { AuthService } from '@/lib/services/auth.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { ErrorAlert } from '@/components/ui/error-alert';
import {
  SearchIcon,
  FilterIcon,
  PlusIcon,
  RefreshIcon,
  CalendarIcon,
  UserIcon,
  MapPinIcon,
} from 'lucide-react';

const statusColors = {
  [TicketStatus.NEW]: 'bg-blue-100 text-blue-800',
  [TicketStatus.ASSIGNED]: 'bg-orange-100 text-orange-800',
  [TicketStatus.IN_PROGRESS]: 'bg-purple-100 text-purple-800',
  [TicketStatus.PENDING_QUOTE_APPROVAL]: 'bg-amber-100 text-amber-800',
  [TicketStatus.QUOTE_APPROVED]: 'bg-green-100 text-green-800',
  [TicketStatus.QUOTE_DECLINED]: 'bg-red-100 text-red-800',
  [TicketStatus.COMPLETED]: 'bg-teal-100 text-teal-800',
  [TicketStatus.CANCELLED]: 'bg-gray-100 text-gray-800',
};

const priorityColors = {
  [TicketPriority.LOW]: 'bg-blue-100 text-blue-800',
  [TicketPriority.MEDIUM]: 'bg-orange-100 text-orange-800',
  [TicketPriority.HIGH]: 'bg-red-100 text-red-800',
  [TicketPriority.URGENT]: 'bg-purple-100 text-purple-800',
};

const statusLabels = {
  [TicketStatus.NEW]: 'New',
  [TicketStatus.ASSIGNED]: 'Assigned',
  [TicketStatus.IN_PROGRESS]: 'In Progress',
  [TicketStatus.PENDING_QUOTE_APPROVAL]: 'Pending Quote',
  [TicketStatus.QUOTE_APPROVED]: 'Quote Approved',
  [TicketStatus.QUOTE_DECLINED]: 'Quote Declined',
  [TicketStatus.COMPLETED]: 'Completed',
  [TicketStatus.CANCELLED]: 'Cancelled',
};

const priorityLabels = {
  [TicketPriority.LOW]: 'Low',
  [TicketPriority.MEDIUM]: 'Medium',
  [TicketPriority.HIGH]: 'High',
  [TicketPriority.URGENT]: 'Urgent',
};

const TicketsPage = () => {
  const router = useRouter();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<TicketStatus | ''>('');
  const [selectedPriority, setSelectedPriority] = useState<TicketPriority | ''>('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTickets, setTotalTickets] = useState(0);
  const [limit] = useState(10);

  useEffect(() => {
    if (!AuthService.isAuthenticated()) {
      router.push('/login');
      return;
    }
    loadTickets();
  }, [page, selectedStatus, selectedPriority, selectedCategory]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setPage(1);
      loadTickets();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  const loadTickets = async () => {
    try {
      setLoading(true);
      setError(null);

      const query: GetTicketsQuery = {
        page,
        limit,
        sortBy: 'createdAt',
        sortOrder: 'DESC',
      };

      if (selectedStatus) query.status = selectedStatus;
      if (selectedPriority) query.priority = selectedPriority;
      if (selectedCategory) query.category = selectedCategory;
      if (searchQuery) {
        // This would be implemented on the backend
        // For now, we'll filter client-side
      }

      const response = await TicketService.getTickets(query);

      let filteredTickets = response.tickets;
      if (searchQuery) {
        filteredTickets = response.tickets.filter(ticket =>
          ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ticket.description.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }

      setTickets(filteredTickets);
      setTotalPages(Math.ceil(response.pagination.total / limit));
      setTotalTickets(response.pagination.total);
    } catch (err) {
      console.error('Error loading tickets:', err);
      setError('Failed to load tickets. Please try again.');
      toast.error('Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadTickets();
  };

  const handleClearFilters = () => {
    setSelectedStatus('');
    setSelectedPriority('');
    setSelectedCategory('');
    setSearchQuery('');
    setPage(1);
  };

  const handleStatusChange = (value: string) => {
    setSelectedStatus(value as TicketStatus | '');
    setPage(1);
  };

  const handlePriorityChange = (value: string) => {
    setSelectedPriority(value as TicketPriority | '');
    setPage(1);
  };

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
    setPage(1);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const hasActiveFilters = selectedStatus || selectedPriority || selectedCategory || searchQuery;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Tickets</h1>
          <p className="text-gray-600 mt-2">
            {totalTickets} ticket{totalTickets !== 1 ? 's' : ''}
          </p>
        </div>
        <Link href="/tickets/create">
          <Button>
            <PlusIcon className="w-4 h-4 mr-2" />
            Create Ticket
          </Button>
        </Link>
      </div>

      {/* Search and Filters */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <form onSubmit={handleSearch} className="flex gap-4 mb-4">
            <div className="flex-1 relative">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search tickets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button type="submit">Search</Button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Select value={selectedStatus} onValueChange={handleStatusChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Statuses</SelectItem>
                {Object.values(TicketStatus).map((status) => (
                  <SelectItem key={status} value={status}>
                    {statusLabels[status]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedPriority} onValueChange={handlePriorityChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Priorities</SelectItem>
                {Object.values(TicketPriority).map((priority) => (
                  <SelectItem key={priority} value={priority}>
                    {priorityLabels[priority]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedCategory} onValueChange={handleCategoryChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Categories</SelectItem>
                <SelectItem value="Plumbing">Plumbing</SelectItem>
                <SelectItem value="Electrical">Electrical</SelectItem>
                <SelectItem value="HVAC">HVAC</SelectItem>
                <SelectItem value="General">General</SelectItem>
                <SelectItem value="Security">Security</SelectItem>
                <SelectItem value="Pest Control">Pest Control</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {hasActiveFilters && (
            <div className="mt-4 flex items-center gap-2">
              <span className="text-sm text-gray-600">Active filters:</span>
              {selectedStatus && (
                <Badge variant="secondary" className="cursor-pointer" onClick={() => setSelectedStatus('')}>
                  Status: {statusLabels[selectedStatus]} ×
                </Badge>
              )}
              {selectedPriority && (
                <Badge variant="secondary" className="cursor-pointer" onClick={() => setSelectedPriority('')}>
                  Priority: {priorityLabels[selectedPriority]} ×
                </Badge>
              )}
              {selectedCategory && (
                <Badge variant="secondary" className="cursor-pointer" onClick={() => setSelectedCategory('')}>
                  Category: {selectedCategory} ×
                </Badge>
              )}
              {searchQuery && (
                <Badge variant="secondary" className="cursor-pointer" onClick={() => setSearchQuery('')}>
                  Search: {searchQuery} ×
                </Badge>
              )}
              <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                Clear all filters
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Loading State */}
      {loading && tickets.length === 0 && (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      )}

      {/* Error State */}
      {error && (
        <ErrorAlert
          title="Error Loading Tickets"
          message={error}
          onRetry={loadTickets}
        />
      )}

      {/* Empty State */}
      {!loading && !error && tickets.length === 0 && (
        <Card className="py-12">
          <CardContent className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <CalendarIcon className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {hasActiveFilters ? 'No tickets match your filters' : 'No tickets found'}
            </h3>
            <p className="text-gray-600 mb-6">
              {hasActiveFilters
                ? 'Try adjusting your filters or search terms.'
                : 'Create your first ticket to get started.'}
            </p>
            {!hasActiveFilters && (
              <Link href="/tickets/create">
                <Button>
                  <PlusIcon className="w-4 h-4 mr-2" />
                  Create Ticket
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tickets List */}
      {!loading && !error && tickets.length > 0 && (
        <div className="space-y-4">
          {tickets.map((ticket) => (
            <Card key={ticket.id} className="hover:shadow-md transition-shadow cursor-pointer">
              <Link href={`/tickets/${ticket.id}`}>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {ticket.title}
                      </h3>
                      <p className="text-gray-600 line-clamp-2 mb-3">
                        {ticket.description}
                      </p>

                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <MapPinIcon className="w-4 h-4" />
                          <span>{ticket.location.propertyName}</span>
                          {ticket.location.unitNumber && (
                            <span> • Unit {ticket.location.unitNumber}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <CalendarIcon className="w-4 h-4" />
                          <span>{formatDate(ticket.createdAt)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <UserIcon className="w-4 h-4" />
                          <span>{ticket.creator.fullName}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 ml-4">
                      <Badge className={statusColors[ticket.status]}>
                        {statusLabels[ticket.status]}
                      </Badge>
                      <Badge className={priorityColors[ticket.priority]}>
                        {priorityLabels[ticket.priority]}
                      </Badge>
                    </div>
                  </div>

                  {ticket.mediaFiles && ticket.mediaFiles.length > 0 && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <span>📎 {ticket.mediaFiles.length} file(s)</span>
                    </div>
                  )}
                </CardContent>
              </Link>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && tickets.length > 0 && totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-8">
          <Button
            variant="outline"
            onClick={() => setPage(page - 1)}
            disabled={page <= 1}
          >
            Previous
          </Button>
          <span className="text-sm text-gray-600">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setPage(page + 1)}
            disabled={page >= totalPages}
          >
            Next
          </Button>
        </div>
      )}

      {/* Refresh Button */}
      <div className="fixed bottom-8 right-8">
        <Button
          variant="outline"
          size="sm"
          onClick={loadTickets}
          disabled={loading}
          className="shadow-lg"
        >
          <RefreshIcon className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>
    </div>
  );
};

export default TicketsPage;