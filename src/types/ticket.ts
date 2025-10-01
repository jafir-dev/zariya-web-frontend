export enum TicketStatus {
  NEW = 'NEW',
  ASSIGNED = 'ASSIGNED',
  IN_PROGRESS = 'IN_PROGRESS',
  PENDING_QUOTE_APPROVAL = 'PENDING_QUOTE_APPROVAL',
  QUOTE_APPROVED = 'QUOTE_APPROVED',
  QUOTE_DECLINED = 'QUOTE_DECLINED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum TicketPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export enum MediaCategory {
  ISSUE_PHOTO = 'ISSUE_PHOTO',
  ISSUE_VIDEO = 'ISSUE_VIDEO',
  BEFORE_PHOTO = 'BEFORE_PHOTO',
  AFTER_PHOTO = 'AFTER_PHOTO',
  BEFORE_VIDEO = 'BEFORE_VIDEO',
  AFTER_VIDEO = 'AFTER_VIDEO',
  DOCUMENT = 'DOCUMENT',
}

export interface TicketLocation {
  propertyId: string;
  propertyName: string;
  unitNumber?: string;
  floor?: string;
  area?: string;
}

export interface MediaFile {
  id: string;
  originalFilename: string;
  fileSize: number;
  mimeType: string;
  category: MediaCategory;
  url: string;
  thumbnailUrl?: string;
  metadata?: {
    width?: number;
    height?: number;
    duration?: number;
    compression?: string;
  };
  createdAt: Date;
  expiresAt?: Date;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  category?: string;
  location: TicketLocation;
  creator: User;
  assignee?: User;
  supervisor: User;
  mediaFiles: MediaFile[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTicketRequest {
  title: string;
  description: string;
  priority?: TicketPriority;
  category?: string;
  location: TicketLocation;
}

export interface UpdateTicketRequest {
  title?: string;
  description?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  category?: string;
  assigneeId?: string;
  completionOtp?: string;
}

export interface GetTicketsQuery {
  status?: TicketStatus;
  priority?: TicketPriority;
  category?: string;
  propertyId?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface TicketsResponse {
  tickets: Ticket[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}