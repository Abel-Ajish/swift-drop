'use client';

import { Box, Typography, Avatar } from '@mui/material';
import type { ChatMessage } from '@/types';

interface ChatMessageProps {
  message: ChatMessage;
  isOwn: boolean;
}

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function ChatMessageComponent({ message, isOwn }: ChatMessageProps) {
  if (message.type === 'system') {
    return (
      <Box sx={{ textAlign: 'center', py: 1 }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
          {message.content}
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: isOwn ? 'row-reverse' : 'row',
        alignItems: 'flex-end',
        gap: 1,
        mb: 0.5,
      }}
    >
      {!isOwn && (
        <Avatar
          sx={{
            width: 28,
            height: 28,
            fontSize: 12,
            bgcolor: 'secondary.main',
          }}
        >
          {message.senderName.charAt(0).toUpperCase()}
        </Avatar>
      )}
      <Box
        sx={{
          maxWidth: '75%',
        }}
      >
        {!isOwn && (
          <Typography variant="caption" color="text.secondary" sx={{ ml: 1, display: 'block' }}>
            {message.senderName}
          </Typography>
        )}
        <Box
          sx={{
            p: 1.5,
            borderRadius: isOwn ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
            bgcolor: isOwn ? 'primary.main' : 'action.hover',
            color: isOwn ? 'primary.contrastText' : 'text.primary',
          }}
        >
          <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
            {message.content}
          </Typography>
        </Box>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', textAlign: isOwn ? 'right' : 'left', mt: 0.25, mx: 1 }}
        >
          {formatTime(message.timestamp)}
        </Typography>
      </Box>
    </Box>
  );
}
