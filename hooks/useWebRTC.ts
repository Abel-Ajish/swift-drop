'use client';

import { useCallback, useRef, useEffect, useState } from 'react';
import { PeerConnectionManager, type DataChannelMessage } from '@/lib/webrtc';
import { useAppStore } from '@/store/useAppStore';
import { socketClient } from '@/lib/socket';
import type {
  OfferSignal,
  AnswerSignal,
  IceCandidateSignal,
  TransferRequestSignal,
  TransferAcceptSignal,
  TransferCancelSignal,
  TransferChunkSignal,
  TransferCompleteSignal,
} from '@/types';

interface PeerManagerEntry {
  manager: PeerConnectionManager;
  peerId: string;
}

export function useWebRTC() {
  const [connectionStates, setConnectionStates] = useState<Map<string, RTCPeerConnectionState>>(new Map());
  const [openChannels, setOpenChannels] = useState<number>(0);
  const peerManagersRef = useRef<Map<string, PeerManagerEntry>>(new Map());

  const currentRoom = useAppStore((s) => s.currentRoom);
  const addNotification = useAppStore((s) => s.addNotification);

  const createManager = useCallback(
    (peerId: string): PeerConnectionManager => {
      const existing = peerManagersRef.current.get(peerId);
      if (existing) return existing.manager;

      const manager = new PeerConnectionManager(peerId, {
        onConnectionStateChange: (state) => {
          setConnectionStates((prev) => {
            const next = new Map(prev);
            next.set(peerId, state);
            return next;
          });

          if (state === 'failed') {
            addNotification(`Connection to peer failed`, 'error');
          }
        },
        onDataChannelOpen: () => {
          const count = Array.from(peerManagersRef.current.values())
            .reduce((acc, e) => acc + e.manager.getOpenChannelCount(), 0);
          setOpenChannels(count);
        },
        onDataChannelClose: () => {
          const count = Array.from(peerManagersRef.current.values())
            .reduce((acc, e) => acc + e.manager.getOpenChannelCount(), 0);
          setOpenChannels(count);
        },
        onDataChannelMessage: (message: DataChannelMessage) => {
          window.dispatchEvent(
            new CustomEvent('webrtc:message', { detail: { peerId, message } })
          );
        },
      });

      manager.setSignalingSender((msg) => socketClient.sendSignal(msg as any));
      peerManagersRef.current.set(peerId, { manager, peerId });
      return manager;
    },
    [addNotification]
  );

  const connectToPeer = useCallback(
    async (peerId: string): Promise<void> => {
      const manager = createManager(peerId);
      const room = useAppStore.getState().currentRoom;
      if (!room) return;

      const offer = await manager.createOffer();
      const signal: OfferSignal = {
        type: 'offer',
        roomId: room.id,
        senderId: peerId,
        targetId: peerId,
        sdp: offer,
        timestamp: Date.now(),
      };
      socketClient.sendSignal(signal);
    },
    [createManager]
  );

  const handleOffer = useCallback(
    async (signal: OfferSignal): Promise<void> => {
      const manager = createManager(signal.senderId);
      const answer = await manager.handleOffer(signal.sdp);
      const room = useAppStore.getState().currentRoom;
      if (!room) return;

      const answerSignal: AnswerSignal = {
        type: 'answer',
        roomId: room.id,
        senderId: signal.targetId,
        targetId: signal.senderId,
        sdp: answer,
        timestamp: Date.now(),
      };
      socketClient.sendSignal(answerSignal);
    },
    [createManager]
  );

  const handleAnswer = useCallback(
    async (signal: AnswerSignal): Promise<void> => {
      const entry = peerManagersRef.current.get(signal.senderId);
      if (entry) {
        await entry.manager.handleAnswer(signal.sdp);
      }
    },
    []
  );

  const handleIceCandidate = useCallback(
    async (signal: IceCandidateSignal): Promise<void> => {
      const entry = peerManagersRef.current.get(signal.senderId);
      if (entry) {
        await entry.manager.addIceCandidate(signal.candidate);
      }
    },
    []
  );

  const sendToPeer = useCallback(
    (peerId: string, data: string | ArrayBuffer): void => {
      const entry = peerManagersRef.current.get(peerId);
      if (!entry) return;

      if (typeof data === 'string') {
        const activeChannels = (entry.manager as any).dataChannels as RTCDataChannel[];
        const open = activeChannels?.filter((c: RTCDataChannel) => c.readyState === 'open');
        if (open && open.length > 0) {
          open[0].send(data);
        }
      }
    },
    []
  );

  const sendChunk = useCallback(
    async (peerId: string, transferId: string, chunkIndex: number, data: ArrayBuffer, hash: string): Promise<void> => {
      const entry = peerManagersRef.current.get(peerId);
      if (!entry) throw new Error('No connection to peer');
      await entry.manager.sendChunk(transferId, chunkIndex, data, hash);
    },
    []
  );

  const sendControl = useCallback(
    (peerId: string, action: string, transferId: string, extra?: Record<string, unknown>): void => {
      const entry = peerManagersRef.current.get(peerId);
      if (entry) {
        entry.manager.sendControlMessage(action, transferId, extra);
      }
    },
    []
  );

  const disconnectFromPeer = useCallback((peerId: string) => {
    const entry = peerManagersRef.current.get(peerId);
    if (entry) {
      entry.manager.close();
      peerManagersRef.current.delete(peerId);
      setConnectionStates((prev) => {
        const next = new Map(prev);
        next.delete(peerId);
        return next;
      });
    }
  }, []);

  const disconnectAll = useCallback(() => {
    peerManagersRef.current.forEach((entry) => entry.manager.close());
    peerManagersRef.current.clear();
    setConnectionStates(new Map());
    setOpenChannels(0);
  }, []);

  useEffect(() => {
    if (!currentRoom) return;

    const unsub = socketClient.on<any>('signal', async (signal: any) => {
      switch (signal.type) {
        case 'offer':
          await handleOffer(signal);
          break;
        case 'answer':
          await handleAnswer(signal);
          break;
        case 'ice-candidate':
          await handleIceCandidate(signal);
          break;
        case 'transfer-request':
          window.dispatchEvent(new CustomEvent('webrtc:transfer-request', { detail: signal }));
          break;
        case 'transfer-accept':
          window.dispatchEvent(new CustomEvent('webrtc:transfer-accept', { detail: signal }));
          break;
        case 'transfer-cancel':
          window.dispatchEvent(new CustomEvent('webrtc:transfer-cancel', { detail: signal }));
          break;
        case 'transfer-chunk':
          window.dispatchEvent(new CustomEvent('webrtc:transfer-chunk', { detail: signal }));
          break;
        case 'transfer-complete':
          window.dispatchEvent(new CustomEvent('webrtc:transfer-complete', { detail: signal }));
          break;
        case 'peer-left':
          disconnectFromPeer(signal.peerId);
          break;
      }
    });

    return () => {
      unsub();
      disconnectAll();
    };
  }, [currentRoom, handleOffer, handleAnswer, handleIceCandidate, disconnectFromPeer, disconnectAll]);

  return {
    connectionStates,
    openChannels,
    connectToPeer,
    handleOffer,
    handleAnswer,
    handleIceCandidate,
    sendToPeer,
    sendChunk,
    sendControl,
    disconnectFromPeer,
    disconnectAll,
    isConnected: (peerId: string) => {
      const state = connectionStates.get(peerId);
      return state === 'connected';
    },
    getManager: (peerId: string) => peerManagersRef.current.get(peerId)?.manager ?? null,
  };
}

export default useWebRTC;
