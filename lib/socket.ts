import { io, Socket } from 'socket.io-client';
import { SOCKET_URL } from './constants';

type EventCallback<T = unknown> = (data: T) => void;

class SocketClient {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<EventCallback>> = new Map();

  connect(): Socket {
    if (this.socket?.connected) {
      return this.socket;
    }

    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
    }

    this.socket = io(SOCKET_URL, {
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
      timeout: 20000,
      transports: ['websocket', 'polling'],
    });

    this.socket.on('connect', () => {
      console.log('[SwiftDrop] Socket connected:', this.socket?.id);
      this.emitToListeners('connected', { id: this.socket?.id });
    });

    this.socket.on('disconnect', (reason) => {
      console.log('[SwiftDrop] Socket disconnected:', reason);
      this.emitToListeners('disconnected', { reason });
    });

    this.socket.on('connect_error', (error) => {
      console.error('[SwiftDrop] Socket connection error:', error.message);
      this.emitToListeners('error', { message: error.message });
    });

    this.socket.on('error', (data: unknown) => {
      console.error('[SwiftDrop] Server error:', data);
      this.emitToListeners('server-error', data);
    });

    this.socket.on('room-created', (data: unknown) => {
      console.log('[SwiftDrop] Room created:', data);
      this.emitToListeners('room-created', data);
    });

    this.socket.on('room-joined', (data: unknown) => {
      console.log('[SwiftDrop] Room joined:', data);
      this.emitToListeners('room-joined', data);
    });

    this.socket.on('room-state', (data: unknown) => {
      console.log('[SwiftDrop] Room state:', data);
      this.emitToListeners('room-state', data);
    });

    this.socket.on('user-joined', (data: unknown) => {
      console.log('[SwiftDrop] User joined:', data);
      this.emitToListeners('user-joined', data);
    });

    this.socket.on('user-left', (data: unknown) => {
      console.log('[SwiftDrop] User left:', data);
      this.emitToListeners('user-left', data);
    });

    this.socket.on('room-closed', (data: unknown) => {
      console.log('[SwiftDrop] Room closed:', data);
      this.emitToListeners('room-closed', data);
    });

    this.socket.on('offer', (data: unknown) => {
      this.emitToListeners('offer', data);
    });

    this.socket.on('answer', (data: unknown) => {
      this.emitToListeners('answer', data);
    });

    this.socket.on('ice-candidate', (data: unknown) => {
      this.emitToListeners('ice-candidate', data);
    });

    this.socket.on('chat-message', (data: unknown) => {
      this.emitToListeners('chat-message', data);
    });

    this.socket.on('whiteboard-sync', (data: unknown) => {
      this.emitToListeners('whiteboard-sync', data);
    });

    this.socket.on('notes-sync', (data: unknown) => {
      this.emitToListeners('notes-sync', data);
    });

    this.socket.on('transfer-start', (data: unknown) => {
      this.emitToListeners('transfer-start', data);
    });

    this.socket.on('transfer-pause', (data: unknown) => {
      this.emitToListeners('transfer-pause', data);
    });

    this.socket.on('transfer-resume', (data: unknown) => {
      this.emitToListeners('transfer-resume', data);
    });

    this.socket.on('transfer-cancel', (data: unknown) => {
      this.emitToListeners('transfer-cancel', data);
    });

    this.socket.on('file-data', (data: unknown) => {
      this.emitToListeners('file-data', data);
    });

    this.socket.on('file-complete', (data: unknown) => {
      this.emitToListeners('file-complete', data);
    });

    this.socket.on('devices-discovered', (data: unknown) => {
      this.emitToListeners('devices-discovered', data);
    });

    this.socket.on('typing', (data: unknown) => {
      this.emitToListeners('typing', data);
    });

    return this.socket;
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
    this.listeners.clear();
  }

  private emitToListeners(event: string, data: unknown): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach((cb) => {
        try {
          cb(data);
        } catch (err) {
          console.error(`[SwiftDrop] Error in listener for '${event}':`, err);
        }
      });
    }
  }

  on<T = unknown>(event: string, callback: EventCallback<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback as EventCallback);

    return () => {
      this.listeners.get(event)?.delete(callback as EventCallback);
    };
  }

  emit(event: string, data?: unknown): void {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn(`[SwiftDrop] Cannot emit '${event}': socket not connected`);
    }
  }

  createRoom(roomId: string, username: string): void {
    this.emit('create-room', { roomId, username });
  }

  joinRoom(roomId: string, username: string): void {
    this.emit('join-room', { roomId, username });
  }

  leaveRoom(roomId: string): void {
    this.emit('leave-room', { roomId });
  }

  sendOffer(targetId: string, offer: RTCSessionDescriptionInit): void {
    this.emit('offer', { targetId, offer });
  }

  sendAnswer(targetId: string, answer: RTCSessionDescriptionInit): void {
    this.emit('answer', { targetId, answer });
  }

  sendIceCandidate(targetId: string, candidate: RTCIceCandidateInit): void {
    this.emit('ice-candidate', { targetId, candidate });
  }

  sendChatMessage(roomId: string, message: string, username: string): void {
    this.emit('chat-message', { roomId, message, username });
  }

  sendWhiteboardSync(roomId: string, data: unknown): void {
    this.emit('whiteboard-sync', { roomId, data });
  }

  sendNotesSync(roomId: string, notes: string): void {
    this.emit('notes-sync', { roomId, notes });
  }

  sendTransferStart(targetId: string, fileId: string, fileName: string, fileSize: number, chunkCount: number): void {
    this.emit('transfer-start', { targetId, fileId, fileName, fileSize, chunkCount });
  }

  sendTransferPause(targetId: string, fileId: string): void {
    this.emit('transfer-pause', { targetId, fileId });
  }

  sendTransferResume(targetId: string, fileId: string): void {
    this.emit('transfer-resume', { targetId, fileId });
  }

  sendTransferCancel(targetId: string, fileId: string): void {
    this.emit('transfer-cancel', { targetId, fileId });
  }

  sendFileData(targetId: string, fileId: string, chunkIndex: number, data: string, totalChunks: number, fileName: string, fileSize: number, fileType: string): void {
    this.emit('file-data', { targetId, fileId, chunkIndex, data, totalChunks, fileName, fileSize, fileType });
  }

  sendFileComplete(targetId: string, fileId: string, fileName: string, fileSize: number, fileType: string, totalChunks: number): void {
    this.emit('file-complete', { targetId, fileId, fileName, fileSize, fileType, totalChunks });
  }

  discoverDevices(roomId: string): void {
    this.emit('discover-devices', { roomId });
  }

  sendSignal(signal: unknown): void {
    this.emit('signal', signal);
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

  waitForConnection(timeoutMs: number = 10000): Promise<void> {
    if (this.socket?.connected) return Promise.resolve();

    return new Promise((resolve, reject) => {
      if (!this.socket) {
        reject(new Error('Socket not initialized'));
        return;
      }

      const timer = setTimeout(() => {
        reject(new Error('Connection timeout'));
      }, timeoutMs);

      const onConnect = () => {
        clearTimeout(timer);
        this.socket?.off('connect', onConnect);
        resolve();
      };

      this.socket.on('connect', onConnect);

      if (!this.socket.connected) {
        this.socket.connect();
      }
    });
  }
}

export const socketClient = new SocketClient();
