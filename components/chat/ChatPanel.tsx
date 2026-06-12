'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Box, TextField, IconButton, Typography, InputAdornment } from '@mui/material';
import { Send, EmojiEmotions } from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import { SOCKET_URL } from '@/lib/constants';
import ChatMessageComponent from './ChatMessage';

interface ChatPanelProps {
  roomId: string;
}

const EMOJI_LIST = ['😀', '😂', '❤️', '👍', '🔥', '🎉', '😎', '🤔', '👍', '🚀', '📁', '✅'];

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

    const msg = {
      id: `msg-${Date.now()}-${Math.random()}`,
      roomId,
      senderId: myPeerId,
      senderName: username,
      content: text,
      type: 'text' as const,
      timestamp: Date.now(),
    };

    addMessage(msg);
    setInput('');

    try {
      const ws = new WebSocket(SOCKET_URL.replace('http', 'ws'));
      ws.onopen = () => {
        ws.send(JSON.stringify({ type: 'chat-message', roomId, message: text, username }));
        ws.close();
      };
    } catch {}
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
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <ChatMessageComponent
                message={msg}
                isOwn={msg.senderId === myPeerId}
              />
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </Box>

      <Box sx={{ position: 'relative' }}>
        <AnimatePresence>
          {showEmoji && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              style={{
                position: 'absolute',
                bottom: '100%',
                left: 8,
                right: 8,
                background: 'var(--md-surface-container-high)',
                borderRadius: 12,
                padding: '8px',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 4,
                zIndex: 10,
                boxShadow: 'var(--md-elevation-2)',
              }}
            >
              {EMOJI_LIST.map((emoji) => (
                <IconButton key={emoji} size="small" onClick={() => handleEmojiClick(emoji)}>
                  <span style={{ fontSize: 20 }}>{emoji}</span>
                </IconButton>
              ))}
            </motion.div>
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
