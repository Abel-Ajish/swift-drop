import { io, Socket } from 'socket.io-client';
import { SOCKET_URL } from './constants';
import type { SignalingMessage } from './webrtc';

type EventCallback<T = unknown> = (data: T) => void;

class SocketClient {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<EventCallback>> = new Map();

  connect(): Socket {
    if (this.socket?.connected) {
      return this.socket;
    }

    this.socket = io(SOCKET_URL, {
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
      timeout: 20000,
    });

    this.socket.on('connect', () => {
      this.emitToListeners('connected', { id: this.socket?.id });
    });

    this.socket.on('disconnect', (reason) => {
      this.emitToListeners('disconnected', { reason });
    });

    this.socket.on('connect_error', (error) => {
      this.emitToListeners('error', { message: error.message });
    });

    return this.socket;
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.listeners.clear();
  }

  private emitToListeners(event: string, data: unknown): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach((cb) => cb(data));
    }
  }

  on<T = unknown>(event: string, callback: EventCallback<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback as EventCallback);

    if (this.socket) {
      this.socket.on(event, (data: unknown) => callback(data as T));
    }

    return () => {
      this.listeners.get(event)?.delete(callback as EventCallback);
      this.socket?.off(event);
    };
  }

  emit(event: string, data?: unknown): void {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    }
  }

  sendSignal(signal: unknown): void {
    this.emit('signal', signal);
  }

  joinRoom(roomId: string, peer: unknown): void {
    this.emit('join-room', { roomId, peer });
  }

  leaveRoom(roomId: string): void {
    this.emit('leave-room', { roomId });
  }

  sendTransferRequest(
    roomId: string,
    transferId: string,
    files: unknown[],
    totalSize: number
  ): void {
    this.emit('transfer-request', { roomId, transferId, files, totalSize });
  }

  sendTransferAccept(roomId: string, transferId: string): void {
    this.emit('transfer-accept', { roomId, transferId });
  }

  sendTransferReject(roomId: string, transferId: string, reason: string): void {
    this.emit('transfer-reject', { roomId, transferId, reason });
  }

  sendTransferCancel(roomId: string, transferId: string): void {
    this.emit('transfer-cancel', { roomId, transferId });
  }

  sendTransferComplete(roomId: string, transferId: string, fileHashes: string[]): void {
    this.emit('transfer-complete', { roomId, transferId, fileHashes });
  }

  sendChat(roomId: string, message: unknown): void {
    this.emit('chat', { roomId, message });
  }

  sendWhiteboardSync(roomId: string, state: unknown): void {
    this.emit('whiteboard-sync', { roomId, state });
  }

  sendNoteSync(roomId: string, note: unknown): void {
    this.emit('note-sync', { roomId, note });
  }

  getSocket(): Socket | null {
    return this.socket;
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  getSocketId(): string | undefined {
    return this.socket?.id;
  }
}

export const socketClient = new SocketClient();
