'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Box, TextField, IconButton, Typography, InputAdornment } from '@mui/material';
import { Send, EmojiEmotions } from '@mui/icons-material';
import { AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import { socketClient } from '@/lib/socket';
import { generateId } from '@/lib/utils';
import ChatMessageComponent from './ChatMessage';

interface ChatPanelProps {
  roomId: string;
}

const EMOJI_LIST = ['😀', '😂', '❤️', '👍', '🔥', '🎉', '😎', '🤔', '🚀', '📁', '✅', '👋'];

export default function ChatPanel({ roomId }: ChatPanelProps) {
  const [input, setInput] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messages = useAppStore((s) => s.messages);
  const addMessage = useAppStore((s) => s.addMessage);
  const username = useAppStore((s) => s.username);
  const myPeerId = useAppStore((s) => s.myPeerId);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages.length, scrollToBottom]);

  const handleSend = () => {
    const text = input.trim();
    if (!text) return;

    socketClient.sendChatMessage(roomId, text, username || 'Anonymous');
    setInput('');
  };

  const handleEmojiClick = (emoji: string) => {
    setInput((prev) => prev + emoji);
    setShowEmoji(false);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
        }}
      >
        {messages.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="body2" color="text.secondary">
              No messages yet. Start the conversation!
            </Typography>
          </Box>
        )}

        <AnimatePresence>
          {messages.map((msg) => (
            <ChatMessageComponent
              key={msg.id}
              message={msg}
              isOwn={msg.senderId === myPeerId}
            />
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </Box>

      <Box sx={{ position: 'relative' }}>
        <AnimatePresence>
          {showEmoji && (
            <Box
              sx={{
                position: 'absolute',
                bottom: '100%',
                left: 8,
                right: 8,
                bgcolor: 'background.paper',
                borderRadius: 2,
                p: 1,
                display: 'flex',
                flexWrap: 'wrap',
                gap: 0.5,
                zIndex: 10,
                boxShadow: 3,
                border: 1,
                borderColor: 'divider',
              }}
            >
              {EMOJI_LIST.map((emoji) => (
                <IconButton key={emoji} size="small" onClick={() => handleEmojiClick(emoji)}>
                  <span style={{ fontSize: 20 }}>{emoji}</span>
                </IconButton>
              ))}
            </Box>
          )}
        </AnimatePresence>

        <Box
          component="form"
          onSubmit={(e: React.FormEvent) => {
            e.preventDefault();
            handleSend();
          }}
          sx={{ p: 1, borderTop: 1, borderColor: 'divider' }}
        >
          <TextField
            fullWidth
            size="small"
            placeholder="Type a message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setShowEmoji(!showEmoji)}>
                      <EmojiEmotions />
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
        </Box>
      </Box>
    </Box>
  );
}
