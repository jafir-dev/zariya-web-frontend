import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { ChatScreen } from '../chat/ChatScreen';
import { ChatService } from '../../services/chat.service';
import { AuthService } from '../../services/auth.service';
import { useAuth } from '../../hooks/useAuth';

// Mock the hooks and services
jest.mock('../../hooks/useAuth');
jest.mock('../../services/chat.service');
jest.mock('../../services/auth.service');

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;
const mockChatService = ChatService as jest.MockedClass<typeof ChatService>;
const mockAuthService = AuthService as jest.MockedClass<typeof AuthService>;

// Mock WebSocket
class MockWebSocket {
  onmessage: ((event: MessageEvent) => void) | null = null;
  onopen: ((event: Event) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  onclose: ((event: CloseEvent) => void) | null = null;

  send = jest.fn();
  close = jest.fn();

  constructor(url: string) {
    setTimeout(() => {
      if (this.onopen) {
        this.onopen(new Event('open'));
      }
    }, 0);
  }
}

// Mock global WebSocket
Object.defineProperty(global, 'WebSocket', {
  value: MockWebSocket,
  writable: true,
});

describe('ChatScreen', () => {
  const mockUser = {
    id: 'user-123',
    firstName: 'John',
    lastName: 'Doe',
    role: 'TENANT',
    avatar: null,
  };

  const mockMessages = [
    {
      id: 'msg-1',
      ticketId: 'ticket-123',
      senderId: 'user-456',
      content: 'Hello there!',
      messageType: 'TEXT',
      isRead: false,
      createdAt: new Date().toISOString(),
      sender: {
        id: 'user-456',
        firstName: 'Jane',
        lastName: 'Smith',
        role: 'TECHNICIAN',
        avatar: null,
      },
      attachments: [],
    },
    {
      id: 'msg-2',
      ticketId: 'ticket-123',
      senderId: 'user-123',
      content: 'Hi Jane! How can I help you?',
      messageType: 'TEXT',
      isRead: true,
      createdAt: new Date().toISOString(),
      sender: {
        id: 'user-123',
        firstName: 'John',
        lastName: 'Doe',
        role: 'TENANT',
        avatar: null,
      },
      attachments: [],
    },
  ];

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();

    // Setup mock auth
    mockUseAuth.mockReturnValue({
      user: mockUser,
      isAuthenticated: true,
      login: jest.fn(),
      logout: jest.fn(),
    });

    // Setup mock chat service
    mockChatService.prototype.connect = jest.fn();
    mockChatService.prototype.disconnect = jest.fn();
    mockChatService.prototype.sendMessage = jest.fn();
    mockChatService.prototype.markMessageAsRead = jest.fn();
    mockChatService.prototype.getMessages = jest.fn();
    mockChatService.prototype.getUnreadCount = jest.fn();
    mockChatService.prototype.onMessage = jest.fn();
    mockChatService.prototype.onTyping = jest.fn();
    mockChatService.prototype.onMessagesRead = jest.fn();
    mockChatService.prototype.onUserConnected = jest.fn();
    mockChatService.prototype.onUserDisconnected = jest.fn();
    mockChatService.prototype.onUnreadCountUpdate = jest.fn();

    // Setup mock auth service
    mockAuthService.getInstance = jest.fn().mockReturnValue({
      getToken: jest.fn().mockReturnValue('mock-token'),
    });

    // Mock successful API calls
    mockChatService.prototype.getMessages.mockResolvedValue({
      messages: mockMessages,
      total: 2,
      page: 1,
      limit: 50,
    });

    mockChatService.prototype.getUnreadCount.mockResolvedValue(1);
  });

  afterEach(() => {
    // Clean up WebSocket mocks
    jest.restoreAllMocks();
  });

  it('renders chat screen with messages', async () => {
    await act(async () => {
      render(<ChatScreen ticketId="ticket-123" />);
    });

    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(screen.getByText('Hello there!')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Hi Jane! How can I help you?')).toBeInTheDocument();
  });

  it('loads messages on mount', async () => {
    await act(async () => {
      render(<ChatScreen ticketId="ticket-123" />);
    });

    expect(mockChatService.prototype.getMessages).toHaveBeenCalledWith('ticket-123');
  });

  it('connects to WebSocket on mount', async () => {
    await act(async () => {
      render(<ChatScreen ticketId="ticket-123" />);
    });

    expect(mockChatService.prototype.connect).toHaveBeenCalledWith('ticket-123');
  });

  it('disconnects from WebSocket on unmount', async () => {
    const { unmount } = await act(async () => {
      return render(<ChatScreen ticketId="ticket-123" />);
    });

    unmount();

    expect(mockChatService.prototype.disconnect).toHaveBeenCalled();
  });

  it('sends message when form is submitted', async () => {
    await act(async () => {
      render(<ChatScreen ticketId="ticket-123" />);
    });

    const input = screen.getByPlaceholderText('Type a message...');
    const sendButton = screen.getByRole('button', { name: /send/i });

    fireEvent.change(input, { target: { value: 'Hello world!' } });
    fireEvent.click(sendButton);

    expect(mockChatService.prototype.sendMessage).toHaveBeenCalledWith({
      content: 'Hello world!',
      messageType: 'TEXT',
      attachments: [],
    });

    expect(input).toHaveValue(''); // Input should be cleared
  });

  it('handles message attachments', async () => {
    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' });

    await act(async () => {
      render(<ChatScreen ticketId="ticket-123" />);
    });

    const input = screen.getByPlaceholderText('Type a message...');
    const fileInput = screen.getByLabelText(/attach file/i);

    // Mock file selection
    Object.defineProperty(fileInput, 'files', {
      value: [file],
      writable: false,
    });

    fireEvent.change(input, { target: { value: 'Check this file!' } });
    fireEvent.change(fileInput);

    const sendButton = screen.getByRole('button', { name: /send/i });
    fireEvent.click(sendButton);

    expect(mockChatService.prototype.sendMessage).toHaveBeenCalledWith({
      content: 'Check this file!',
      messageType: 'TEXT',
      attachments: [file],
    });
  });

  it('shows typing indicator when user is typing', async () => {
    await act(async () => {
      render(<ChatScreen ticketId="ticket-123" />);
    });

    // Simulate typing from another user
    const typingCallback = mockChatService.prototype.onTyping.mock.calls[0][0];

    act(() => {
      typingCallback({
        userId: 'user-456',
        isTyping: true,
        firstName: 'Jane',
        lastName: 'Smith',
      });
    });

    expect(screen.getByText('Jane is typing...')).toBeInTheDocument();
  });

  it('hides typing indicator when user stops typing', async () => {
    await act(async () => {
      render(<ChatScreen ticketId="ticket-123" />);
    });

    // Simulate typing start
    const typingCallback = mockChatService.prototype.onTyping.mock.calls[0][0];

    act(() => {
      typingCallback({
        userId: 'user-456',
        isTyping: true,
        firstName: 'Jane',
        lastName: 'Smith',
      });
    });

    expect(screen.getByText('Jane is typing...')).toBeInTheDocument();

    // Simulate typing stop
    act(() => {
      typingCallback({
        userId: 'user-456',
        isTyping: false,
        firstName: 'Jane',
        lastName: 'Smith',
      });
    });

    expect(screen.queryByText('Jane is typing...')).not.toBeInTheDocument();
  });

  it('displays new messages received via WebSocket', async () => {
    await act(async () => {
      render(<ChatScreen ticketId="ticket-123" />);
    });

    const newMessage = {
      id: 'msg-3',
      ticketId: 'ticket-123',
      senderId: 'user-456',
      content: 'New message via WebSocket!',
      messageType: 'TEXT',
      isRead: false,
      createdAt: new Date().toISOString(),
      sender: {
        id: 'user-456',
        firstName: 'Jane',
        lastName: 'Smith',
        role: 'TECHNICIAN',
        avatar: null,
      },
      attachments: [],
    };

    // Simulate new message received
    const messageCallback = mockChatService.prototype.onMessage.mock.calls[0][0];

    act(() => {
      messageCallback(newMessage);
    });

    expect(screen.getByText('New message via WebSocket!')).toBeInTheDocument();
  });

  it('marks messages as read when scrolled to bottom', async () => {
    await act(async () => {
      render(<ChatScreen ticketId="ticket-123" />);
    });

    // Simulate scrolling to bottom
    const messagesContainer = screen.getByRole('log');
    Object.defineProperty(messagesContainer, 'scrollHeight', { value: 1000 });
    Object.defineProperty(messagesContainer, 'clientHeight', { value: 500 });
    Object.defineProperty(messagesContainer, 'scrollTop', { value: 500 }); // At bottom

    fireEvent.scroll(messagesContainer);

    expect(mockChatService.prototype.markMessageAsRead).toHaveBeenCalledWith('ticket-123');
  });

  it('shows loading state while fetching messages', async () => {
    // Mock delayed response
    mockChatService.prototype.getMessages.mockImplementation(
      () => new Promise((resolve) =>
        setTimeout(() => resolve({
          messages: mockMessages,
          total: 2,
          page: 1,
          limit: 50,
        }), 100)
      )
    );

    await act(async () => {
      render(<ChatScreen ticketId="ticket-123" />);
    });

    expect(screen.getByText(/loading messages/i)).toBeInTheDocument();

    // Wait for loading to complete
    await waitFor(() => {
      expect(screen.queryByText(/loading messages/i)).not.toBeInTheDocument();
    });
  });

  it('shows error state when message fetching fails', async () => {
    mockChatService.prototype.getMessages.mockRejectedValue(new Error('Failed to fetch messages'));

    await act(async () => {
      render(<ChatScreen ticketId="ticket-123" />);
    });

    await waitFor(() => {
      expect(screen.getByText(/failed to load messages/i)).toBeInTheDocument();
    });
  });

  it('displays user connection status', async () => {
    await act(async () => {
      render(<ChatScreen ticketId="ticket-123" />);
    });

    // Simulate user connected
    const userConnectedCallback = mockChatService.prototype.onUserConnected.mock.calls[0][0];

    act(() => {
      userConnectedCallback({
        id: 'user-456',
        firstName: 'Jane',
        lastName: 'Smith',
        role: 'TECHNICIAN',
        avatar: null,
        isOnline: true,
      });
    });

    expect(screen.getByText('Jane is online')).toBeInTheDocument();

    // Simulate user disconnected
    const userDisconnectedCallback = mockChatService.prototype.onUserDisconnected.mock.calls[0][0];

    act(() => {
      userDisconnectedCallback({
        userId: 'user-456',
      });
    });

    expect(screen.getByText('Jane is offline')).toBeInTheDocument();
  });

  it('updates unread count when received', async () => {
    await act(async () => {
      render(<ChatScreen ticketId="ticket-123" />);
    });

    // Simulate unread count update
    const unreadCountCallback = mockChatService.prototype.onUnreadCountUpdate.mock.calls[0][0];

    act(() => {
      unreadCountCallback({
        ticketId: 'ticket-123',
        count: 3,
      });
    });

    expect(screen.getByText('3')).toBeInTheDocument(); // Unread count badge
  });

  it('handles WebSocket reconnection', async () => {
    await act(async () => {
      render(<ChatScreen ticketId="ticket-123" />);
    });

    // Simulate WebSocket disconnection
    const wsInstance = (global.WebSocket as jest.Mock).mock.instances[0];

    act(() => {
      if (wsInstance.onclose) {
        wsInstance.onclose(new CloseEvent('close'));
      }
    });

    // Should attempt to reconnect
    expect(mockChatService.prototype.connect).toHaveBeenCalledTimes(2);
  });

  it('sends typing indicators while typing', async () => {
    jest.useFakeTimers();

    await act(async () => {
      render(<ChatScreen ticketId="ticket-123" />);
    });

    const input = screen.getByPlaceholderText('Type a message...');

    // Start typing
    fireEvent.change(input, { target: { value: 'H' } });

    // Advance timer to trigger typing indicator
    act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(mockChatService.prototype.sendTypingIndicator).toHaveBeenCalledWith(true);

    // Continue typing
    fireEvent.change(input, { target: { value: 'Hello' } });

    // Stop typing
    act(() => {
      jest.advanceTimersByTime(2000);
    });

    expect(mockChatService.prototype.sendTypingIndicator).toHaveBeenCalledWith(false);

    jest.useRealTimers();
  });

  it('handles file upload errors gracefully', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    await act(async () => {
      render(<ChatScreen ticketId="ticket-123" />);
    });

    const fileInput = screen.getByLabelText(/attach file/i);

    // Simulate file upload error
    const file = new File([''], 'test.pdf', { type: 'application/pdf' });

    act(() => {
      Object.defineProperty(fileInput, 'files', {
        value: [file],
        writable: false,
      });
      fireEvent.change(fileInput);
    });

    // Should not throw error, just log it
    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it('displays attachment previews', async () => {
    const messageWithAttachment = {
      ...mockMessages[0],
      attachments: [
        {
          id: 'att-1',
          mediaFile: {
            id: 'file-1',
            filename: 'test.pdf',
            size: 1024,
            mimetype: 'application/pdf',
            url: '/api/files/file-1',
          },
        },
      ],
    };

    mockChatService.prototype.getMessages.mockResolvedValue({
      messages: [messageWithAttachment],
      total: 1,
      page: 1,
      limit: 50,
    });

    await act(async () => {
      render(<ChatScreen ticketId="ticket-123" />);
    });

    expect(screen.getByText('test.pdf')).toBeInTheDocument();
    expect(screen.getByText('1 KB')).toBeInTheDocument();
  });

  it('handles empty message list', async () => {
    mockChatService.prototype.getMessages.mockResolvedValue({
      messages: [],
      total: 0,
      page: 1,
      limit: 50,
    });

    await act(async () => {
      render(<ChatScreen ticketId="ticket-123" />);
    });

    expect(screen.getByText(/no messages yet/i)).toBeInTheDocument();
  });

  it('handles pagination when scrolling up', async () => {
    const moreMessages = [
      ...mockMessages,
      {
        id: 'msg-0',
        ticketId: 'ticket-123',
        senderId: 'user-789',
        content: 'Older message',
        messageType: 'TEXT',
        isRead: true,
        createdAt: new Date(Date.now() - 86400000).toISOString(), // Yesterday
        sender: {
          id: 'user-789',
          firstName: 'Bob',
          lastName: 'Johnson',
          role: 'SUPERVISOR',
          avatar: null,
        },
        attachments: [],
      },
    ];

    // First call returns current messages, second call returns more
    mockChatService.prototype.getMessages
      .mockResolvedValueOnce({
        messages: mockMessages,
        total: 3,
        page: 1,
        limit: 2,
      })
      .mockResolvedValueOnce({
        messages: moreMessages,
        total: 3,
        page: 2,
        limit: 2,
      });

    await act(async () => {
      render(<ChatScreen ticketId="ticket-123" />);
    });

    // Simulate scrolling to top to load more messages
    const messagesContainer = screen.getByRole('log');
    Object.defineProperty(messagesContainer, 'scrollHeight', { value: 1000 });
    Object.defineProperty(messagesContainer, 'clientHeight', { value: 500 });
    Object.defineProperty(messagesContainer, 'scrollTop', { value: 0 }); // At top

    fireEvent.scroll(messagesContainer);

    expect(mockChatService.prototype.getMessages).toHaveBeenCalledWith('ticket-123', { page: 2, limit: 2 });
  });
});