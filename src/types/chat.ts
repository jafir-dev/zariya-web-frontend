export enum MessageType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  DOCUMENT = 'DOCUMENT',
  SYSTEM = 'SYSTEM',
}

export interface ChatUser {
  id: string;
  firstName: string;
  lastName: string;
  role: string;
  avatar?: string;
}

export interface MediaFile {
  id: string;
  filename: string;
  storagePath: string;
  mimeType: string;
  fileSize: number;
  category: string;
  metadata?: Record<string, any>;
}

export interface MessageAttachment {
  id: string;
  mediaFile: MediaFile;
}

export interface ChatMessage {
  id: string;
  ticketId: string;
  senderId: string;
  content: string;
  messageType: MessageType;
  attachments: MessageAttachment[];
  isRead: boolean;
  createdAt: Date;
  sender: ChatUser;
}

export interface SendMessageRequest {
  content: string;
  messageType: MessageType;
  attachments?: string[];
}

export interface GetMessagesResponse {
  messages: ChatMessage[];
  total: number;
  page: number;
  limit: number;
}

export interface ChatTypingIndicator {
  userId: string;
  isTyping: boolean;
}

export interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  hasReachedMax: boolean;
  unreadCount: number;
  ticketId: string;
  typingUserId: string | null;
  typingUserName: string | null;
}