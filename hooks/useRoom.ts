'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { socketClient } from '@/lib/socket';
import { detectDevice, generateId, getDeviceName } from '@/lib/utils';
import { MAX_ROOM_USERS } from '@/lib/constants';
import { Peer, Room, SignalMessage } from '@/types';

export function useRoom() {
  const currentRoom = useAppStore((s) => s.currentRoom);
  const peers = useAppStore((s) => s.peers);
  const setCurrentRoom = useAppStore((s) => s.setCurrentRoom);
  const setPeers = useAppStore((s) => s.setPeers);
  const addPeer = useAppStore((s) => s.addPeer);
  const removePeer = useAppStore((s) => s.removePeer);
  const addMessage = useAppStore((s) => s.addMessage);
  const connectedRef = useRef(false);

  useEffect(() => {
    if (connectedRef.current) return;
    connectedRef.current = true;
    socketClient.connect();

    socketClient.on<Peer>('peer-joined', (peer) => {
      addPeer(peer);
      const currentRoom = useAppStore.getState().currentRoom;
      if (currentRoom) {
        addMessage({
          id: generateId(),
          roomId: currentRoom.id,
          senderId: 'system',
          senderName: 'System',
          content: `${peer.deviceInfo.name || 'A peer'} joined the room`,
          type: 'system',
          timestamp: Date.now(),
        });
      }
    });

    socketClient.on<{ peerId: string }>('peer-left', (data) => {
      removePeer(data.peerId);
      const currentRoom = useAppStore.getState().currentRoom;
      const peer = useAppStore.getState().peers.find((p) => p.id === data.peerId);
      if (currentRoom) {
        addMessage({
          id: generateId(),
          roomId: currentRoom.id,
          senderId: 'system',
          senderName: 'System',
          content: `${peer?.deviceInfo.name || 'A peer'} left the room`,
          type: 'system',
          timestamp: Date.now(),
        });
      }
    });

    socketClient.on<{ roomId: string }>('room-closed', (data) => {
      if (useAppStore.getState().currentRoom?.id === data.roomId) {
        useAppStore.getState().reset();
      }
    });

    return () => {
      socketClient.disconnect();
      connectedRef.current = false;
    };
  }, [addPeer, removePeer, addMessage]);

  const createRoom = useCallback(
    async (name: string, maxUsers: number = MAX_ROOM_USERS): Promise<Room> => {
      const device = detectDevice();
      const roomId = generateId();
      const peerId = generateId();

      const peer: Peer = {
        id: peerId,
        roomId,
        deviceInfo: {
          id: peerId,
          name: getDeviceName(),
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
        name,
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

      socketClient.joinRoom(roomId, peer);
      setCurrentRoom(room);
      setPeers([peer]);

      return room;
    },
    [setCurrentRoom, setPeers]
  );

  const joinRoom = useCallback(
    async (roomId: string): Promise<Room> => {
      const device = detectDevice();
      const peerId = generateId();

      const peer: Peer = {
        id: peerId,
        roomId,
        deviceInfo: {
          id: peerId,
          name: getDeviceName(),
          type: device.type,
          os: device.os,
          browser: device.browser,
          icon: device.icon,
        },
        joinedAt: Date.now(),
        isOwner: false,
        isConnected: true,
      };

      socketClient.joinRoom(roomId, peer);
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
      useAppStore.getState().reset();
    }
  }, []);

  const sendSignal = useCallback((signal: unknown) => {
    socketClient.sendSignal(signal);
  }, []);

  return {
    currentRoom,
    peers,
    isConnected: socketClient.isConnected(),
    createRoom,
    joinRoom,
    leaveRoom,
    sendSignal,
  };
}

export default useRoom;
