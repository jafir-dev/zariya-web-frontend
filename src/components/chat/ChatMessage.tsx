import React from 'react';
import { ChatMessage as ChatMessageType } from '../../types/chat';
import { formatDistanceToNow } from 'date-fns';
import Card from '../ui/Card';
import Avatar from '../ui/Avatar';

interface ChatMessageProps {
  message: ChatMessageType;
  isOwnMessage: boolean;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, isOwnMessage }) => {
  const formatTime = (date: Date) => {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const renderAttachment = (attachment: any) => {
    const mediaFile = attachment.mediaFile;

    if (mediaFile.mimeType.startsWith('image/')) {
      return (
        <div className="mt-2">
          <img
            src={mediaFile.storagePath}
            alt={mediaFile.filename}
            className="max-w-xs rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => window.open(mediaFile.storagePath, '_blank')}
          />
        </div>
      );
    }

    if (mediaFile.mimeType.startsWith('video/')) {
      return (
        <div className="mt-2 relative">
          <video
            src={mediaFile.storagePath}
            className="max-w-xs rounded-lg"
            controls
            preload="metadata"
          />
          {mediaFile.metadata?.thumbnail && (
            <img
              src={mediaFile.metadata.thumbnail}
              alt="Video thumbnail"
              className="absolute inset-0 w-full h-full object-cover rounded-lg opacity-0 hover:opacity-100 transition-opacity"
            />
          )}
        </div>
      );
    }

    return (
      <div className="mt-2 p-2 bg-gray-100 rounded-lg">
        <div className="flex items-center space-x-2">
          <div className="text-gray-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {mediaFile.filename}
            </p>
            <p className="text-xs text-gray-500">
              {formatFileSize(mediaFile.fileSize)}
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`flex ${isOwnMessage ? 'flex-row-reverse' : 'flex-row'} items-end space-x-2 max-w-[70%]`}>
        {!isOwnMessage && (
          <Avatar className="w-8 h-8" src={message.sender.avatar} alt={message.sender.firstName}>
            {message.sender.firstName[0]}{message.sender.lastName[0]}
          </Avatar>
        )}

        <div className="flex flex-col">
          {!isOwnMessage && (
            <p className="text-xs text-gray-600 mb-1">
              {message.sender.firstName} {message.sender.lastName}
            </p>
          )}

          <Card className={`${isOwnMessage ? 'bg-blue-500 text-white' : 'bg-gray-100'}`}>
            <Card.Content className="p-3">
              {message.content && (
                <p className={`text-sm ${isOwnMessage ? 'text-white' : 'text-gray-900'}`}>
                  {message.content}
                </p>
              )}

              {message.attachments.map((attachment) => (
                <div key={attachment.id}>
                  {renderAttachment(attachment)}
                </div>
              ))}

              <div className={`flex items-center mt-2 ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
                <span className={`text-xs ${isOwnMessage ? 'text-blue-100' : 'text-gray-500'}`}>
                  {formatTime(message.createdAt)}
                </span>
                {isOwnMessage && !message.isRead && (
                  <span className="ml-2 text-xs text-blue-100">
                    ✓✓
                  </span>
                )}
              </div>
            </Card.Content>
          </Card>
        </div>

        {isOwnMessage && (
          <Avatar className="w-8 h-8" src={message.sender.avatar} alt={message.sender.firstName}>
            {message.sender.firstName[0]}{message.sender.lastName[0]}
          </Avatar>
        )}
      </div>
    </div>
  );
};