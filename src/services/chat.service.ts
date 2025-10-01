import { io, Socket } from 'socket.io-client';
import { Subject } from 'rxjs';
import { apiClient } from '../lib/utils/api-client';
import {
  ChatMessage,
  SendMessageRequest,
  GetMessagesResponse,
  ChatTypingIndicator,
} from '../types/chat';

export class ChatService {
  private socket: Socket | null = null;
  private messageStream = new Subject<ChatMessage>();
  private typingStream = new Subject<ChatTypingIndicator>();
  private unreadCountStream = new Subject<number>();

  messageStream$ = this.messageStream.asObservable();
  typingStream$ = this.typingStream.asObservable();
  unreadCountStream$ = this.unreadCountStream.asObservable();

  constructor() {
    this.initializeSocket();
  }

  private initializeSocket() {
    this.socket = io(process.env.NEXT_PUBLIC_CHAT_URL || 'http://localhost:3001', {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });

    this.socket.on('connect', () => {
      console.log('Connected to chat server');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from chat server');
    });

    this.socket.on('message', (message: ChatMessage) => {
      this.messageStream.next(message);
    });

    this.socket.on('typing', (typing: ChatTypingIndicator) => {
      this.typingStream.next(typing);
    });

    this.socket.on('unreadCount', (count: number) => {
      this.unreadCountStream.next(count);
    });
  }

  async connectToChat(ticketId: string): Promise<void> {
    if (this.socket) {
      this.socket.emit('joinRoom', { ticketId });
    }
  }

  async disconnectFromChat(ticketId: string): Promise<void> {
    if (this.socket) {
      this.socket.emit('leaveRoom', { ticketId });
    }
  }

  async getMessages(ticketId: string, page = 1, limit = 50): Promise<GetMessagesResponse> {
    const response = await apiClient.get(`/chat/messages/${ticketId}`, {
      params: { page, limit },
    });
    return response.data;
  }

  async sendMessage(ticketId: string, request: SendMessageRequest): Promise<ChatMessage> {
    const response = await apiClient.post(`/chat/messages/${ticketId}`, request);
    return response.data;
  }

  async markMessageAsRead(ticketId: string, messageId: string): Promise<void> {
    await apiClient.patch(`/chat/messages/${ticketId}/${messageId}/read`);
  }

  async getUnreadCount(ticketId: string): Promise<number> {
    const response = await apiClient.get(`/chat/unread/${ticketId}`);
    return response.data.count;
  }

  sendTypingIndicator(ticketId: string, isTyping: boolean): void {
    if (this.socket) {
      this.socket.emit('typing', { ticketId, isTyping });
    }
  }

  dispose(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.messageStream.complete();
    this.typingStream.complete();
    this.unreadCountStream.complete();
  }
}

// Singleton instance
export const chatService = new ChatService();