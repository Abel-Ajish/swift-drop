'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { socketClient } from '@/lib/socket';
import { detectDevice, generateId, getDeviceName } from '@/lib/utils';
import { MAX_ROOM_USERS } from '@/lib/constants';
import type { Peer, Room, ChatMessage } from '@/types';

export function useRoom() {
  const currentRoom = useAppStore((s) => s.currentRoom);
  const peers = useAppStore((s) => s.peers);
  const setCurrentRoom = useAppStore((s) => s.setCurrentRoom);
  const setPeers = useAppStore((s) => s.setPeers);
  const addPeer = useAppStore((s) => s.addPeer);
  const removePeer = useAppStore((s) => s.removePeer);
  const addMessage = useAppStore((s) => s.addMessage);
  const username = useAppStore((s) => s.username);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const connectedRef = useRef(false);

  useEffect(() => {
    if (connectedRef.current) return;
    connectedRef.current = true;

    const socket = socketClient.connect();

    socket.on('connect', () => {
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    const unsubRoomCreated = socketClient.on<{ roomId: string }>('room-created', (data) => {
      console.log('[SwiftDrop] Room created on server:', data.roomId);
    });

    const unsubRoomJoined = socketClient.on<{ roomId: string }>('room-joined', (data) => {
      console.log('[SwiftDrop] Joined room on server:', data.roomId);
    });

    const unsubRoomState = socketClient.on<{ roomId: string; users: Array<{ id: string; username: string }> }>('room-state', (data) => {
      const mySocketId = socketClient.getSocketId();
      if (mySocketId) {
        useAppStore.getState().setMyPeerId(mySocketId);
      }
      const device = detectDevice();

      const peerList: Peer[] = data.users.map((u) => ({
        id: u.id,
        roomId: data.roomId,
        deviceInfo: {
          id: u.id,
          name: u.username || 'Unknown',
          type: device.type,
          os: device.os,
          browser: device.browser,
          icon: device.icon,
        },
        joinedAt: Date.now(),
        isOwner: u.id === mySocketId,
        isConnected: true,
      }));

      setPeers(peerList);
    });

    const unsubUserJoined = socketClient.on<{ userId: string; username: string }>('user-joined', (data) => {
      console.log('[SwiftDrop] User joined:', data);
      const mySocketId = socketClient.getSocketId();
      if (data.userId === mySocketId) return;

      const device = detectDevice();
      const newPeer: Peer = {
        id: data.userId,
        roomId: useAppStore.getState().currentRoom?.id || '',
        deviceInfo: {
          id: data.userId,
          name: data.username || 'Unknown',
          type: device.type,
          os: device.os,
          browser: device.browser,
          icon: device.icon,
        },
        joinedAt: Date.now(),
        isOwner: false,
        isConnected: true,
      };

      addPeer(newPeer);

      const room = useAppStore.getState().currentRoom;
      if (room) {
        addMessage({
          id: generateId(),
          roomId: room.id,
          senderId: 'system',
          senderName: 'System',
          content: `${data.username || 'A peer'} joined the room`,
          type: 'system',
          timestamp: Date.now(),
        });
      }
    });

    const unsubUserLeft = socketClient.on<{ userId: string; username: string }>('user-left', (data) => {
      console.log('[SwiftDrop] User left:', data);
      removePeer(data.userId);

      const room = useAppStore.getState().currentRoom;
      if (room) {
        addMessage({
          id: generateId(),
          roomId: room.id,
          senderId: 'system',
          senderName: 'System',
          content: `${data.username || 'A peer'} left the room`,
          type: 'system',
          timestamp: Date.now(),
        });
      }
    });

    const unsubRoomClosed = socketClient.on<{ roomId: string; reason: string }>('room-closed', (data) => {
      console.log('[SwiftDrop] Room closed:', data);
      if (useAppStore.getState().currentRoom?.id === data.roomId) {
        useAppStore.getState().reset();
      }
    });

    const unsubServerError = socketClient.on<{ message: string }>('server-error', (data) => {
      console.error('[SwiftDrop] Server error:', data.message);
      setError(data.message);
    });

    const unsubChat = socketClient.on<{ fromId: string; username: string; message: string; timestamp: number }>('chat-message', (data) => {
      const room = useAppStore.getState().currentRoom;
      if (room) {
        const msg: ChatMessage = {
          id: generateId(),
          roomId: room.id,
          senderId: data.fromId,
          senderName: data.username,
          content: data.message,
          type: 'text',
          timestamp: data.timestamp,
        };
        addMessage(msg);
      }
    });

    const unsubOffer = socketClient.on<{ fromId: string; offer: RTCSessionDescriptionInit }>('offer', (data) => {
      window.dispatchEvent(new CustomEvent('webrtc:offer', { detail: data }));
    });

    const unsubAnswer = socketClient.on<{ fromId: string; answer: RTCSessionDescriptionInit }>('answer', (data) => {
      window.dispatchEvent(new CustomEvent('webrtc:answer', { detail: data }));
    });

    const unsubIce = socketClient.on<{ fromId: string; candidate: RTCIceCandidateInit }>('ice-candidate', (data) => {
      window.dispatchEvent(new CustomEvent('webrtc:ice-candidate', { detail: data }));
    });

    const unsubWhiteboard = socketClient.on<{ fromId: string; data: unknown }>('whiteboard-sync', (data) => {
      window.dispatchEvent(new CustomEvent('whiteboard:sync', { detail: data }));
    });

    const unsubNotes = socketClient.on<{ fromId: string; notes: string }>('notes-sync', (data) => {
      window.dispatchEvent(new CustomEvent('notes:sync', { detail: data }));
    });

    const fileChunks = new Map<string, { chunks: string[]; fileName: string; fileSize: number; fileType: string; totalChunks: number }>();

    const unsubFileData = socketClient.on<{ fromId: string; fileId: string; chunkIndex: number; data: string; totalChunks: number; fileName: string; fileSize: number; fileType: string }>('file-data', (data) => {
      const key = data.fileId;
      if (!fileChunks.has(key)) {
        fileChunks.set(key, { chunks: [], fileName: data.fileName, fileSize: data.fileSize, fileType: data.fileType, totalChunks: data.totalChunks });
      }
      const entry = fileChunks.get(key)!;
      entry.chunks[data.chunkIndex] = data.data;
    });

    const unsubFileComplete = socketClient.on<{ fromId: string; fileId: string; fileName: string; fileSize: number; fileType: string; totalChunks: number }>('file-complete', (data) => {
      const entry = fileChunks.get(data.fileId);
      if (!entry) return;

      const validChunks = entry.chunks.filter(Boolean);
      const byteArrays = validChunks.map((dataUrl) => {
        const base64 = dataUrl.split(',')[1];
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        return bytes;
      });

      const blob = new Blob(byteArrays, { type: data.fileType || 'application/octet-stream' });
      const url = URL.createObjectURL(blob);

      window.dispatchEvent(new CustomEvent('file:received', {
        detail: { fileId: data.fileId, fileName: data.fileName, fileSize: data.fileSize, fileType: data.fileType, url, fromId: data.fromId },
      }));

      fileChunks.delete(data.fileId);
    });

    return () => {
      unsubRoomCreated();
      unsubRoomJoined();
      unsubRoomState();
      unsubUserJoined();
      unsubUserLeft();
      unsubRoomClosed();
      unsubServerError();
      unsubChat();
      unsubOffer();
      unsubAnswer();
      unsubIce();
      unsubWhiteboard();
      unsubNotes();
      unsubFileData();
      unsubFileComplete();
      socketClient.disconnect();
      connectedRef.current = false;
    };
  }, [addPeer, removePeer, addMessage, setPeers]);

  const createRoom = useCallback(
    async (roomName: string, maxUsers: number = MAX_ROOM_USERS): Promise<Room> => {
      const myUsername = useAppStore.getState().username || 'Anonymous';
      const roomId = generateId();

      socketClient.createRoom(roomId, myUsername);

      const peerId = socketClient.getSocketId() || generateId();
      const device = detectDevice();

      const peer: Peer = {
        id: peerId,
        roomId,
        deviceInfo: {
          id: peerId,
          name: myUsername,
          type: device.type,
          os: device.os,
          browser: device.browser,
          icon: device.icon,
        },
        joinedAt: Date.now(),
        isOwner: true,
        isConnected: true,
      };

      const room: Room = {
        id: roomId,
        name: roomName,
        createdAt: Date.now(),
        ownerId: peerId,
        users: [peer],
        maxUsers,
        mode: 'p2p',
        settings: {
          allowChat: true,
          allowWhiteboard: true,
          allowNotes: true,
          autoAcceptTransfers: false,
        },
      };

      setCurrentRoom(room);
      setPeers([peer]);

      return room;
    },
    [setCurrentRoom, setPeers]
  );

  const joinRoom = useCallback(
    async (roomId: string): Promise<Room> => {
      const myUsername = useAppStore.getState().username || 'Anonymous';
      socketClient.joinRoom(roomId, myUsername);

      const peerId = socketClient.getSocketId() || generateId();
      const device = detectDevice();

      const peer: Peer = {
        id: peerId,
        roomId,
        deviceInfo: {
          id: peerId,
          name: myUsername,
          type: device.type,
          os: device.os,
          browser: device.browser,
          icon: device.icon,
        },
        joinedAt: Date.now(),
        isOwner: false,
        isConnected: true,
      };

      addPeer(peer);

      const room: Room = {
        id: roomId,
        name: `Room ${roomId}`,
        createdAt: Date.now(),
        ownerId: '',
        users: [peer],
        maxUsers: MAX_ROOM_USERS,
        mode: 'p2p',
        settings: {
          allowChat: true,
          allowWhiteboard: true,
          allowNotes: true,
          autoAcceptTransfers: false,
        },
      };

      setCurrentRoom(room);
      return room;
    },
    [setCurrentRoom, addPeer]
  );

  const leaveRoom = useCallback(() => {
    const room = useAppStore.getState().currentRoom;
    if (room) {
      socketClient.leaveRoom(room.id);
      setCurrentRoom(null);
      setPeers([]);
    }
  }, [setCurrentRoom, setPeers]);

  return {
    currentRoom,
    peers,
    username,
    isConnected,
    error,
    createRoom,
    joinRoom,
    leaveRoom,
  };
}

export default useRoom;
