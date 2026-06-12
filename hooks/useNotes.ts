'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { socketClient } from '@/lib/socket';

interface NoteState {
  content: string;
  lastEditedBy: string;
  lastEditedAt: number;
}

const STORAGE_KEY = 'swiftdrop_notes';

export function useNotes(roomId: string) {
  const [note, setNote] = useState<NoteState>({ content: '', lastEditedBy: '', lastEditedAt: 0 });
  const [lastEditedBy, setLastEditedBy] = useState<string>('');

  useEffect(() => {
    const stored = localStorage.getItem(`${STORAGE_KEY}_${roomId}`);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as NoteState;
        setNote(parsed);
        setLastEditedBy(parsed.lastEditedBy);
      } catch {
        // ignore
      }
    }
  }, [roomId]);

  useEffect(() => {
    const unsub = socketClient.on<{ fromId: string; notes: string }>('notes-sync', (data) => {
      const updated: NoteState = {
        content: data.notes,
        lastEditedBy: data.fromId,
        lastEditedAt: Date.now(),
      };
      setNote(updated);
      setLastEditedBy(data.fromId);
      localStorage.setItem(`${STORAGE_KEY}_${roomId}`, JSON.stringify(updated));
    });

    return unsub;
  }, [roomId]);

  const updateContent = useCallback(
    (content: string) => {
      const myId = useAppStore.getState().myPeerId || socketClient.getSocketId() || 'local';
      const updated: NoteState = {
        content,
        lastEditedBy: myId,
        lastEditedAt: Date.now(),
      };

      setNote(updated);
      setLastEditedBy(myId);
      localStorage.setItem(`${STORAGE_KEY}_${roomId}`, JSON.stringify(updated));
      socketClient.sendNotesSync(roomId, content);
    },
    [roomId]
  );

  const clearNote = useCallback(() => {
    const myId = useAppStore.getState().myPeerId || socketClient.getSocketId() || 'local';
    const updated: NoteState = { content: '', lastEditedBy: myId, lastEditedAt: Date.now() };
    setNote(updated);
    localStorage.setItem(`${STORAGE_KEY}_${roomId}`, JSON.stringify(updated));
    socketClient.sendNotesSync(roomId, '');
  }, [roomId]);

  return {
    content: note.content,
    lastEditedBy,
    updateContent,
    clearNote,
  };
}

export default useNotes;
