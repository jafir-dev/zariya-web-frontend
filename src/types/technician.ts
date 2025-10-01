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