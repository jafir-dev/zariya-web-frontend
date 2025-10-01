import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { chatService } from '../../services/chat.service';
import { ChatMessage, SendMessageRequest, ChatState } from '../../types/chat';
import { ChatMessage as ChatMessageComponent } from './ChatMessage';
import { ChatInput } from './ChatInput';
import LoadingSpinner from '../ui/LoadingSpinner';

interface ChatScreenProps {
  ticketId: string;
  ticketTitle: string;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({ ticketId, ticketTitle }) => {
  const { user } = useAuth();
  const [state, setState] = useState<ChatState>({
    messages: [],
    isLoading: true,
    error: null,
    hasReachedMax: false,
    unreadCount: 0,
    ticketId,
    typingUserId: null,
    typingUserName: null,
  });

  const [page, setPage] = useState(1);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const loadMessages = async () => {
      try {
        setState(prev => ({ ...prev, isLoading: true, error: null }));

        await chatService.connectToChat(ticketId);

        const response = await chatService.getMessages(ticketId, page);
        const unreadCount = await chatService.getUnreadCount(ticketId);

        setState(prev => ({
          ...prev,
          messages: response.messages,
          hasReachedMax: response.messages.length < response.limit,
          unreadCount,
          isLoading: false,
        }));

        scrollToBottom();
      } catch (error) {
        setState(prev => ({
          ...prev,
          error: error instanceof Error ? error.message : 'Failed to load messages',
          isLoading: false,
        }));
      }
    };

    loadMessages();

    return () => {
      chatService.disconnectFromChat(ticketId);
    };
  }, [ticketId, page, scrollToBottom]);

  useEffect(() => {
    const messageSubscription = chatService.messageStream$.subscribe((message) => {
      setState(prev => {
        // Check if message already exists to avoid duplicates
        if (prev.messages.some(m => m.id === message.id)) {
          return prev;
        }

        const newMessages = [message, ...prev.messages];

        // Auto-mark as read if message is not from current user
        if (message.senderId !== user?.id) {
          setTimeout(() => {
            chatService.markMessageAsRead(ticketId, message.id);
          }, 100);
        }

        return {
          ...prev,
          messages: newMessages,
        };
      });

      setTimeout(scrollToBottom, 100);
    });

    const typingSubscription = chatService.typingStream$.subscribe((typing) => {
      setState(prev => ({
        ...prev,
        typingUserId: typing.isTyping ? typing.userId : null,
        typingUserName: typing.isTyping ? typing.userId : null, // TODO: Get user name from service
      }));
    });

    const unreadCountSubscription = chatService.unreadCountStream$.subscribe((count) => {
      setState(prev => ({
        ...prev,
        unreadCount: count,
      }));
    });

    return () => {
      messageSubscription.unsubscribe();
      typingSubscription.unsubscribe();
      unreadCountSubscription.unsubscribe();
    };
  }, [ticketId, user?.id, scrollToBottom]);

  const handleSendMessage = useCallback(async (request: SendMessageRequest) => {
    try {
      await chatService.sendMessage(ticketId, request);
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to send message',
      }));
    }
  }, [ticketId]);

  const handleTyping = useCallback((isTyping: boolean) => {
    chatService.sendTypingIndicator(ticketId, isTyping);
  }, [ticketId]);

  const handleLoadMore = useCallback(() => {
    if (!state.isLoading && !state.hasReachedMax) {
      setPage(prev => prev + 1);
    }
  }, [state.isLoading, state.hasReachedMax]);

  const isOwnMessage = (message: ChatMessage) => {
    return message.senderId === user?.id;
  };

  if (state.isLoading && state.messages.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{ticketTitle}</h2>
            {state.typingUserName && (
              <p className="text-sm text-gray-500">{state.typingUserName} is typing...</p>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {state.unreadCount > 0 && (
              <span className="bg-red-500 text-white text-xs font-medium px-2 py-1 rounded-full">
                {state.unreadCount}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto bg-gray-50">
        <div className="max-w-4xl mx-auto p-4">
          {state.error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800">{state.error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-2 text-red-600 hover:text-red-800 text-sm"
              >
                Retry
              </button>
            </div>
          )}

          {!state.hasReachedMax && (
            <div className="text-center mb-4">
              <button
                onClick={handleLoadMore}
                disabled={state.isLoading}
                className="text-blue-600 hover:text-blue-800 text-sm disabled:opacity-50"
              >
                {state.isLoading ? 'Loading...' : 'Load more messages'}
              </button>
            </div>
          )}

          {state.messages.length === 0 && !state.isLoading ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No messages yet. Start the conversation!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {state.messages.map((message) => (
                <ChatMessageComponent
                  key={message.id}
                  message={message}
                  isOwnMessage={isOwnMessage(message)}
                />
              ))}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <ChatInput
        onSendMessage={handleSendMessage}
        onTyping={handleTyping}
        isLoading={state.isLoading}
      />
    </div>
  );
};