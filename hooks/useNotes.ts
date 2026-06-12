'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { socketClient } from '@/lib/socket';
import { generateId } from '@/lib/utils';
import type { SharedNote } from '@/types';

const STORAGE_KEY = 'swiftdrop_notes';

export function useNotes() {
  const currentRoom = useAppStore((s) => s.currentRoom);
  const [note, setNote] = useState<SharedNote | null>(null);
  const [lastEditedBy, setLastEditedBy] = useState<string>('');
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    if (!currentRoom) {
      setNote(null);
      return;
    }

    try {
      const stored = localStorage.getItem(`${STORAGE_KEY}_${currentRoom.id}`);
      if (stored) {
        const parsed = JSON.parse(stored) as SharedNote;
        setNote(parsed);
        setLastEditedBy(parsed.lastEditedBy);
      } else {
        const initial: SharedNote = {
          id: currentRoom.id,
          content: '',
          lastEditedBy: '',
          lastEditedAt: Date.now(),
        };
        setNote(initial);
        localStorage.setItem(`${STORAGE_KEY}_${currentRoom.id}`, JSON.stringify(initial));
      }
    } catch {
      const initial: SharedNote = {
        id: currentRoom.id,
        content: '',
        lastEditedBy: '',
        lastEditedAt: Date.now(),
      };
      setNote(initial);
    }

    const unsub = socketClient.on<SharedNote>('note-sync', (syncedNote) => {
      if (syncedNote.id === currentRoom.id) {
        setNote(syncedNote);
        setLastEditedBy(syncedNote.lastEditedBy);
        localStorage.setItem(`${STORAGE_KEY}_${currentRoom.id}`, JSON.stringify(syncedNote));
      }
    });

    return unsub;
  }, [currentRoom]);

  const updateContent = useCallback(
    (content: string) => {
      const room = useAppStore.getState().currentRoom;
      if (!room || !note) return;

      const updated: SharedNote = {
        ...note,
        content,
        lastEditedBy: room.ownerId,
        lastEditedAt: Date.now(),
      };

      setNote(updated);
      setLastEditedBy(room.ownerId);
      localStorage.setItem(`${STORAGE_KEY}_${room.id}`, JSON.stringify(updated));
      socketClient.sendNotesSync(room.id, updated.content);
    },
    [note]
  );

  const clearNote = useCallback(() => {
    const room = useAppStore.getState().currentRoom;
    if (!room || !note) return;

    const updated: SharedNote = {
      ...note,
      content: '',
      lastEditedBy: room.ownerId,
      lastEditedAt: Date.now(),
    };

    setNote(updated);
    localStorage.setItem(`${STORAGE_KEY}_${room.id}`, JSON.stringify(updated));
    socketClient.sendNotesSync(room.id, updated.content);
  }, [note]);

  const exportNote = useCallback(
    (format: 'text' | 'markdown' = 'text'): string | null => {
      if (!note) return null;
      if (format === 'markdown') {
        return `# Shared Note\n\n${note.content}\n\n---\n*Last edited: ${new Date(note.lastEditedAt).toISOString()}*`;
      }
      return note.content;
    },
    [note]
  );

  return {
    note,
    content: note?.content || '',
    lastEditedBy,
    isSyncing,
    updateContent,
    clearNote,
    exportNote,
  };
}

export default useNotes;
