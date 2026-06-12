import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Transfer, TransferChunk, Room, AppSettings, ChatMessage } from '@/types';

interface SwiftDropDB extends DBSchema {
  transfers: {
    key: string;
    value: Transfer;
    indexes: { 'by-room': string; 'by-status': string };
  };
  chunks: {
    key: string;
    value: TransferChunk & { id: string };
    indexes: { 'by-transfer': string };
  };
  rooms: {
    key: string;
    value: Room;
  };
  settings: {
    key: string;
    value: AppSettings & { id: string };
  };
  'chat-history': {
    key: string;
    value: ChatMessage;
    indexes: { 'by-room': string; 'by-timestamp': number };
  };
}

const DB_NAME = 'swiftdrop';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<SwiftDropDB> | null = null;

async function getDB(): Promise<IDBPDatabase<SwiftDropDB>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<SwiftDropDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      const transferStore = db.createObjectStore('transfers', { keyPath: 'id' });
      transferStore.createIndex('by-room', 'roomId');
      transferStore.createIndex('by-status', 'status');

      const chunkStore = db.createObjectStore('chunks', { keyPath: 'id' });
      chunkStore.createIndex('by-transfer', 'transferId');

      db.createObjectStore('rooms', { keyPath: 'id' });

      db.createObjectStore('settings', { keyPath: 'id' });

      const chatStore = db.createObjectStore('chat-history', { keyPath: 'id' });
      chatStore.createIndex('by-room', 'roomId');
      chatStore.createIndex('by-timestamp', 'timestamp');
    },
  });

  return dbInstance;
}

// Transfers
export async function saveTransfer(transfer: Transfer): Promise<void> {
  const db = await getDB();
  await db.put('transfers', transfer);
}

export async function getTransfer(id: string): Promise<Transfer | undefined> {
  const db = await getDB();
  return db.get('transfers', id);
}

export async function getAllTransfers(): Promise<Transfer[]> {
  const db = await getDB();
  return db.getAll('transfers');
}

export async function getTransfersByRoom(roomId: string): Promise<Transfer[]> {
  const db = await getDB();
  return db.getAllFromIndex('transfers', 'by-room', roomId);
}

export async function getTransfersByStatus(status: string): Promise<Transfer[]> {
  const db = await getDB();
  return db.getAllFromIndex('transfers', 'by-status', status);
}

export async function deleteTransfer(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('transfers', id);
}

// Chunks
export async function saveChunk(chunk: TransferChunk): Promise<void> {
  const db = await getDB();
  await db.put('chunks', { ...chunk, id: `${chunk.transferId}-${chunk.chunkIndex}` });
}

export async function getChunk(
  transferId: string,
  chunkIndex: number
): Promise<TransferChunk | undefined> {
  const db = await getDB();
  const record = await db.get('chunks', `${transferId}-${chunkIndex}`);
  if (!record) return undefined;
  return {
    transferId: record.transferId,
    chunkIndex: record.chunkIndex,
    data: record.data,
    hash: record.hash,
    size: record.size,
  };
}

export async function getChunksByTransfer(transferId: string): Promise<TransferChunk[]> {
  const db = await getDB();
  const records = await db.getAllFromIndex('chunks', 'by-transfer', transferId);
  return records.map((r) => ({
    transferId: r.transferId,
    chunkIndex: r.chunkIndex,
    data: r.data,
    hash: r.hash,
    size: r.size,
  }));
}

export async function deleteChunksByTransfer(transferId: string): Promise<void> {
  const db = await getDB();
  const tx = db.transaction('chunks', 'readwrite');
  const index = tx.store.index('by-transfer');
  let cursor = await index.openCursor(IDBKeyRange.only(transferId));
  while (cursor) {
    await cursor.delete();
    cursor = await cursor.continue();
  }
  await tx.done;
}

// Rooms
export async function saveRoom(room: Room): Promise<void> {
  const db = await getDB();
  await db.put('rooms', room);
}

export async function getRoom(id: string): Promise<Room | undefined> {
  const db = await getDB();
  return db.get('rooms', id);
}

export async function getAllRooms(): Promise<Room[]> {
  const db = await getDB();
  return db.getAll('rooms');
}

export async function deleteRoom(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('rooms', id);
}

// Settings
export async function saveSettings(settings: AppSettings): Promise<void> {
  const db = await getDB();
  await db.put('settings', { ...settings, id: 'app-settings' });
}

export async function getSettings(): Promise<AppSettings | undefined> {
  const db = await getDB();
  const record = await db.get('settings', 'app-settings');
  if (!record) return undefined;
  const { id: _, ...rest } = record;
  return rest;
}

// Chat History
export async function saveChatMessage(message: ChatMessage): Promise<void> {
  const db = await getDB();
  await db.put('chat-history', message);
}

export async function getChatHistory(roomId: string): Promise<ChatMessage[]> {
  const db = await getDB();
  return db.getAllFromIndex('chat-history', 'by-room', roomId);
}

export async function deleteChatHistory(roomId: string): Promise<void> {
  const db = await getDB();
  const tx = db.transaction('chat-history', 'readwrite');
  const index = tx.store.index('by-room');
  let cursor = await index.openCursor(IDBKeyRange.only(roomId));
  while (cursor) {
    await cursor.delete();
    cursor = await cursor.continue();
  }
  await tx.done;
}

export async function clearAllData(): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(
    ['transfers', 'chunks', 'rooms', 'settings', 'chat-history'],
    'readwrite'
  );
  await Promise.all([
    tx.objectStore('transfers').clear(),
    tx.objectStore('chunks').clear(),
    tx.objectStore('rooms').clear(),
    tx.objectStore('settings').clear(),
    tx.objectStore('chat-history').clear(),
    tx.done,
  ]);
}
