import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ChatMessageList } from '../chat/ChatMessageList';
import { ChatService } from '../../services/chat.service';

// Mock the chat service
jest.mock('../../services/chat.service');
const MockChatService = ChatService as jest.MockedClass<typeof ChatService>;

describe('ChatMessageList Integration', () => {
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
      content: 'Hi Jane! How are you?',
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

  const mockUser = {
    id: 'user-123',
    firstName: 'John',
    lastName: 'Doe',
    role: 'TENANT',
    email: 'john@example.com',
    avatar: null,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    // Setup mock chat service
    MockChatService.prototype.getMessages = jest.fn().mockResolvedValue({
      messages: mockMessages,
      total: 2,
      page: 1,
      limit: 50,
    });

    MockChatService.prototype.markMessageAsRead = jest.fn().mockResolvedValue(true);
  });

  it('renders message list correctly', async () => {
    render(<ChatMessageList ticketId="ticket-123" currentUser={mockUser} />);

    await waitFor(() => {
      expect(screen.getByText('Hello there!')).toBeInTheDocument();
      expect(screen.getByText('Hi Jane! How are you?')).toBeInTheDocument();
    });
  });

  it('displays sender information correctly', async () => {
    render(<ChatMessageList ticketId="ticket-123" currentUser={mockUser} />);

    await waitFor(() => {
      expect(screen.getByText('Jane Smith')).toBeInTheDocument();
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });
  });

  it('shows message timestamps', async () => {
    render(<ChatMessageList ticketId="ticket-123" currentUser={mockUser} />);

    await waitFor(() => {
      const timestamps = screen.getAllByText(/\d{1,2}:\d{2}\s*(AM|PM)/);
      expect(timestamps.length).toBeGreaterThan(0);
    });
  });

  it('differentiates between own and others messages', async () => {
    render(<ChatMessageList ticketId="ticket-123" currentUser={mockUser} />);

    await waitFor(() => {
      const messages = screen.getAllByRole('article');
      expect(messages.length).toBe(2);

      // Check that messages have appropriate styling classes
      expect(messages[0]).toHaveClass('message-other');
      expect(messages[1]).toHaveClass('message-own');
    });
  });

  it('shows read status indicators', async () => {
    render(<ChatMessageList ticketId="ticket-123" currentUser={mockUser} />);

    await waitFor(() => {
      // Should show read status for messages
      const readIndicators = screen.getAllByTestId('read-status');
      expect(readIndicators.length).toBeGreaterThan(0);
    });
  });

  it('handles empty message list', async () => {
    MockChatService.prototype.getMessages.mockResolvedValueOnce({
      messages: [],
      total: 0,
      page: 1,
      limit: 50,
    });

    render(<ChatMessageList ticketId="ticket-123" currentUser={mockUser} />);

    await waitFor(() => {
      expect(screen.getByText('No messages yet')).toBeInTheDocument();
    });
  });

  it('handles loading state', async () => {
    // Mock delayed response
    MockChatService.prototype.getMessages.mockImplementationOnce(
      () => new Promise(resolve =>
        setTimeout(() => resolve({
          messages: mockMessages,
          total: 2,
          page: 1,
          limit: 50,
        }), 100)
      )
    );

    render(<ChatMessageList ticketId="ticket-123" currentUser={mockUser} />);

    expect(screen.getByText(/loading/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });
  });

  it('handles error state', async () => {
    MockChatService.prototype.getMessages.mockRejectedValueOnce(
      new Error('Failed to fetch messages')
    );

    render(<ChatMessageList ticketId="ticket-123" currentUser={mockUser} />);

    await waitFor(() => {
      expect(screen.getByText(/failed to load messages/i)).toBeInTheDocument();
    });
  });

  it('supports message pagination', async () => {
    const scrollEvent = new Event('scroll');
    const mockContainer = document.createElement('div');
    mockContainer.scrollTop = 100;
    mockContainer.scrollHeight = 1000;
    mockContainer.clientHeight = 500;

    render(<ChatMessageList ticketId="ticket-123" currentUser={mockUser} />);

    // Mock scroll event for pagination
    const messagesContainer = screen.getByRole('log');

    // This would test infinite scroll functionality
    expect(messagesContainer).toBeInTheDocument();
  });

  it('marks messages as read when scrolled into view', async () => {
    render(<ChatMessageList ticketId="ticket-123" currentUser={mockUser} />);

    await waitFor(() => {
      // Simulate scroll event that would trigger read status
      const messagesContainer = screen.getByRole('log');
      fireEvent.scroll(messagesContainer, { target: { scrollTop: 100 } });
    });

    await waitFor(() => {
      expect(MockChatService.prototype.markMessageAsRead).toHaveBeenCalledWith('ticket-123');
    });
  });

  it('displays message attachments correctly', async () => {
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

    MockChatService.prototype.getMessages.mockResolvedValueOnce({
      messages: [messageWithAttachment],
      total: 1,
      page: 1,
      limit: 50,
    });

    render(<ChatMessageList ticketId="ticket-123" currentUser={mockUser} />);

    await waitFor(() => {
      expect(screen.getByText('test.pdf')).toBeInTheDocument();
      expect(screen.getByText('1 KB')).toBeInTheDocument();
    });
  });

  it('handles different message types', async () => {
    const systemMessage = {
      id: 'msg-3',
      ticketId: 'ticket-123',
      senderId: 'system',
      content: 'Jane joined the chat',
      messageType: 'SYSTEM',
      isRead: true,
      createdAt: new Date().toISOString(),
      sender: {
        id: 'system',
        firstName: 'System',
        lastName: 'Notification',
        role: 'SYSTEM',
        avatar: null,
      },
      attachments: [],
    };

    MockChatService.prototype.getMessages.mockResolvedValueOnce({
      messages: [systemMessage],
      total: 1,
      page: 1,
      limit: 50,
    });

    render(<ChatMessageList ticketId="ticket-123" currentUser={mockUser} />);

    await waitFor(() => {
      const systemMessageElement = screen.getByText('Jane joined the chat');
      expect(systemMessageElement).toHaveClass('message-system');
    });
  });

  it('updates message list in real-time', async () => {
    const { rerender } = render(
      <ChatMessageList ticketId="ticket-123" currentUser={mockUser} />
    );

    await waitFor(() => {
      expect(screen.getByText('Hello there!')).toBeInTheDocument();
    });

    // Simulate new message received
    const newMessage = {
      id: 'msg-3',
      ticketId: 'ticket-123',
      senderId: 'user-456',
      content: 'New message!',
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

    const updatedMessages = [...mockMessages, newMessage];
    MockChatService.prototype.getMessages.mockResolvedValueOnce({
      messages: updatedMessages,
      total: 3,
      page: 1,
      limit: 50,
    });

    rerender(<ChatMessageList ticketId="ticket-123" currentUser={mockUser} />);

    await waitFor(() => {
      expect(screen.getByText('New message!')).toBeInTheDocument();
    });
  });
});