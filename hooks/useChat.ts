'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { socketClient } from '@/lib/socket';
import { saveChatMessage, getChatHistory, deleteChatHistory } from '@/lib/db';
import { generateId } from '@/lib/utils';
import { ChatMessage } from '@/types';

interface TypingUser {
  peerId: string;
  nickname: string;
  timeout: ReturnType<typeof setTimeout>;
}

export function useChat() {
  const currentRoom = useAppStore((s) => s.currentRoom);
  const messages = useAppStore((s) => s.messages);
  const addMessage = useAppStore((s) => s.addMessage);
  const setMessages = useAppStore((s) => s.setMessages);
  const [typingUsers, setTypingUsers] = useState<Map<string, TypingUser>>(new Map());
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!currentRoom) return;

    getChatHistory(currentRoom.id).then((history) => {
      setMessages(history);
    });

    const unsubChat = socketClient.on<ChatMessage>('chat', (message) => {
      if (message.roomId === currentRoom.id) {
        addMessage(message);
        saveChatMessage(message);
        clearTypingIndicator(message.senderId);
      }
    });

    const unsubTyping = socketClient.on<{ peerId: string; nickname: string }>(
      'typing',
      (data) => {
        if (data.peerId === currentRoom.ownerId) return;
        setTypingUsers((prev) => {
          const next = new Map(prev);
          const existing = next.get(data.peerId);
          if (existing?.timeout) clearTimeout(existing.timeout);

          const timeout = setTimeout(() => {
            setTypingUsers((curr) => {
              const updated = new Map(curr);
              updated.delete(data.peerId);
              return updated;
            });
          }, 3000);

          next.set(data.peerId, { peerId: data.peerId, nickname: data.nickname, timeout });
          return next;
        });
      }
    );

    return () => {
      unsubChat();
      unsubTyping();
      setTypingUsers(new Map());
    };
  }, [currentRoom, addMessage, setMessages]);

  const sendMessage = useCallback(
    (content: string): boolean => {
      const room = useAppStore.getState().currentRoom;
      if (!room || !content.trim()) return false;

      const message: ChatMessage = {
        id: generateId(),
        roomId: room.id,
        senderId: room.ownerId,
        senderName: room.users.find((u) => u.isOwner)?.deviceInfo.name || 'You',
        content: content.trim(),
        type: 'text',
        timestamp: Date.now(),
      };

      addMessage(message);
      socketClient.sendChatMessage(room.id, content, room.users.find((u) => u.isOwner)?.deviceInfo.name || 'You');
      saveChatMessage(message);
      return true;
    },
    [addMessage]
  );

  const handleTyping = useCallback(() => {
    const room = useAppStore.getState().currentRoom;
    if (!room) return;

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    socketClient.emit('typing', {
      roomId: room.id,
      peerId: room.ownerId,
      nickname: room.users.find((u) => u.isOwner)?.deviceInfo.name || 'You',
    });

    typingTimeoutRef.current = setTimeout(() => {}, 1000);
  }, []);

  const clearTypingIndicator = useCallback((peerId: string) => {
    setTypingUsers((prev) => {
      const next = new Map(prev);
      const user = next.get(peerId);
      if (user?.timeout) clearTimeout(user.timeout);
      next.delete(peerId);
      return next;
    });
  }, []);

  const deleteMessage = useCallback(
    (messageId: string) => {
      setMessages(useAppStore.getState().messages.filter((m) => m.id !== messageId));
    },
    [setMessages]
  );

  const clearChat = useCallback(() => {
    const room = useAppStore.getState().currentRoom;
    if (room) {
      deleteChatHistory(room.id);
    }
    setMessages([]);
  }, [setMessages]);

  const searchMessages = useCallback(
    (query: string): ChatMessage[] => {
      const lower = query.toLowerCase();
      return messages.filter(
        (m) =>
          m.content.toLowerCase().includes(lower) ||
          m.senderName.toLowerCase().includes(lower)
      );
    },
    [messages]
  );

  const getMessagesByPeer = useCallback(
    (peerId: string): ChatMessage[] => {
      return messages.filter((m) => m.senderId === peerId);
    },
    [messages]
  );

  return {
    messages,
    typingUsers: Array.from(typingUsers.values()),
    sendMessage,
    handleTyping,
    deleteMessage,
    clearChat,
    searchMessages,
    getMessagesByPeer,
    messageCount: messages.length,
  };
}

export default useChat;
