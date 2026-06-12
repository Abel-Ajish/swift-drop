'use client';

import { useCallback, useRef, useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { socketClient } from '@/lib/socket';
import { generateId } from '@/lib/utils';
import { MAX_FILE_SIZE, SUPPORTED_FILE_TYPES } from '@/lib/constants';

interface ClipboardEntry {
  id: string;
  type: 'text' | 'image' | 'file';
  content: string;
  timestamp: number;
  senderId: string;
  senderName: string;
}

function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard) {
    return navigator.clipboard.writeText(text).then(() => true, () => false);
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  return Promise.resolve(ok);
}

export function useClipboard() {
  const currentRoom = useAppStore((s) => s.currentRoom);
  const [history, setHistory] = useState<ClipboardEntry[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const lastContentRef = useRef('');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const copyText = useCallback(
    async (text: string): Promise<boolean> => {
      const success = await copyToClipboard(text);
      if (success) {
        const entry: ClipboardEntry = {
          id: generateId(),
          type: 'text',
          content: text,
          timestamp: Date.now(),
          senderId: 'local',
          senderName: 'You',
        };
        setHistory((prev) => [entry, ...prev].slice(0, 50));
        if (currentRoom) {
          socketClient.emit('clipboard-sync', { roomId: currentRoom.id, entry });
        }
      }
      return success;
    },
    [currentRoom]
  );

  const pasteText = useCallback(async (): Promise<string | null> => {
    try {
      return await navigator.clipboard.readText();
    } catch {
      return null;
    }
  }, []);

  const copyImage = useCallback(
    async (blob: Blob): Promise<boolean> => {
      try {
        await navigator.clipboard.write([
          new ClipboardItem({ [blob.type]: blob }),
        ]);
        const entry: ClipboardEntry = {
          id: generateId(),
          type: 'image',
          content: URL.createObjectURL(blob),
          timestamp: Date.now(),
          senderId: 'local',
          senderName: 'You',
        };
        setHistory((prev) => [entry, ...prev].slice(0, 50));
        if (currentRoom) {
          socketClient.emit('clipboard-sync', { roomId: currentRoom.id, entry });
        }
        return true;
      } catch {
        return false;
      }
    },
    [currentRoom]
  );

  const startMonitoring = useCallback(() => {
    if (isMonitoring) return;
    setIsMonitoring(true);

    const check = async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (text && text !== lastContentRef.current) {
          lastContentRef.current = text;
          const entry: ClipboardEntry = {
            id: generateId(),
            type: 'text',
            content: text,
            timestamp: Date.now(),
            senderId: 'local',
            senderName: 'You',
          };
          setHistory((prev) => {
            if (prev.some((e) => e.content === text)) return prev;
            return [entry, ...prev].slice(0, 50);
          });
        }
      } catch {
        // clipboard access denied
      }
    };

    check();
    intervalRef.current = setInterval(check, 2000);
  }, [isMonitoring]);

  const stopMonitoring = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsMonitoring(false);
  }, []);

  const clearHistory = useCallback(() => setHistory([]), []);

  const removeEntry = useCallback((id: string) => {
    setHistory((prev) => prev.filter((e) => e.id !== id));
  }, []);

  return {
    history,
    isMonitoring,
    copyText,
    pasteText,
    copyImage,
    startMonitoring,
    stopMonitoring,
    clearHistory,
    removeEntry,
  };
}

export default useClipboard;
