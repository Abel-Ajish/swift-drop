'use client';

import { useCallback, useRef, useEffect, useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { socketClient } from '@/lib/socket';
import { generateKey, encryptData, decryptData, hashFile } from '@/lib/crypto';
import {
  saveTransfer,
  getTransfer,
  getAllTransfers,
  saveChunk,
  getChunksByTransfer,
  deleteChunksByTransfer,
  deleteTransfer,
} from '@/lib/db';
import { CHUNK_SIZE_DEFAULT, CHUNK_SIZE_MAX } from '@/lib/constants';
import {
  Transfer,
  TransferStatus,
  type FileInfo,
  type TransferChunk,
} from '@/types';
import { formatFileSize, formatSpeed, formatDuration, calculateOptimalChunkSize, generateId } from '@/lib/utils';

export function useFileTransfer() {
  const currentRoom = useAppStore((s) => s.currentRoom);
  const peers = useAppStore((s) => s.peers);
  const addNotification = useAppStore((s) => s.addNotification);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [activeTransferIds, setActiveTransferIds] = useState<Set<string>>(new Set());
  const [progressMap, setProgressMap] = useState<Map<string, number>>(new Map());
  const [speedMap, setSpeedMap] = useState<Map<string, number>>(new Map());
  const abortControllersRef = useRef<Map<string, AbortController>>(new Map());
  const speedTrackingRef = useRef<Map<string, { bytes: number; lastTime: number }>>(new Map());

  useEffect(() => {
    const loadTransfers = async () => {
      try {
        const stored = await getAllTransfers();
        setTransfers(stored);
      } catch {
        // ignore
      }
    };
    loadTransfers();
  }, []);

  const calculateSpeed = useCallback((transferId: string, bytesTransferred: number) => {
    const now = Date.now();
    const tracking = speedTrackingRef.current.get(transferId);
    if (!tracking) {
      speedTrackingRef.current.set(transferId, { bytes: bytesTransferred, lastTime: now });
      return;
    }

    const elapsed = (now - tracking.lastTime) / 1000;
    if (elapsed >= 0.5) {
      const speed = (tracking.bytes + bytesTransferred) / elapsed;
      setSpeedMap((prev) => new Map(prev).set(transferId, speed));
      speedTrackingRef.current.set(transferId, { bytes: 0, lastTime: now });
    } else {
      tracking.bytes += bytesTransferred;
    }
  }, []);

  const sendFiles = useCallback(
    async (files: File[], receiverId: string): Promise<Transfer> => {
      const room = useAppStore.getState().currentRoom;
      if (!room) throw new Error('No room joined');

      const fileInfos: FileInfo[] = await Promise.all(
        files.map(async (file) => ({
          id: generateId(),
          name: file.name,
          size: file.size,
          type: file.type,
          hash: await hashFile(await file.arrayBuffer()),
          chunks: Math.ceil(file.size / calculateOptimalChunkSize(file.size)),
        }))
      );

      const totalSize = fileInfos.reduce((sum, f) => sum + f.size, 0);

      const transfer: Transfer = {
        id: generateId(),
        roomId: room.id,
        senderId: room.ownerId,
        receiverId,
        files: fileInfos,
        status: TransferStatus.Pending,
        progress: 0,
        speed: 0,
        startedAt: Date.now(),
        completedAt: null,
        totalSize,
        encrypted: useAppStore.getState().settings.encryptionEnabled,
      };

      await saveTransfer(transfer);
      setTransfers((prev) => [...prev, transfer]);

      for (const peer of useAppStore.getState().peers) {
        socketClient.sendTransferStart(peer.id, transfer.id, fileInfos[0]?.name || 'files', totalSize, fileInfos[0]?.chunks || 1);
      }

      return transfer;
    },
    []
  );

  const acceptTransfer = useCallback(async (transferId: string) => {
    const room = useAppStore.getState().currentRoom;
    if (!room) return;

    const transfer = await getTransfer(transferId);
    if (!transfer) return;

    const updated: Transfer = { ...transfer, status: TransferStatus.Transferring };
    await saveTransfer(updated);
    setTransfers((prev) => prev.map((t) => (t.id === transferId ? updated : t)));
    setActiveTransferIds((prev) => new Set(prev).add(transferId));

    socketClient.sendTransferResume(transfer.senderId, transferId);
  }, []);

  const startSendingChunks = useCallback(
    async (transferId: string, files: File[], peerId: string) => {
      const room = useAppStore.getState().currentRoom;
      if (!room) return;

      const abortController = new AbortController();
      abortControllersRef.current.set(transferId, abortController);

      let encryptionKey: CryptoKey | null = null;
      const transfer = await getTransfer(transferId);
      if (!transfer) return;

      if (transfer.encrypted) {
        encryptionKey = await generateKey();
      }

      let totalBytesSent = 0;
      const startTime = Date.now();

      for (const file of files) {
        const chunkSize = calculateOptimalChunkSize(file.size);
        let offset = 0;
        let chunkIndex = 0;

        while (offset < file.size) {
          if (abortController.signal.aborted) return;

          const chunk = file.slice(offset, offset + chunkSize);
          const arrayBuffer = await chunk.arrayBuffer();
          const chunkHash = await hashFile(arrayBuffer);

          let dataToSend = arrayBuffer;
          if (encryptionKey) {
            dataToSend = await encryptData(encryptionKey, arrayBuffer);
          }

          await saveChunk({
            transferId,
            chunkIndex,
            data: dataToSend,
            hash: chunkHash,
            size: dataToSend.byteLength,
          });

          await useWebRTCSendChunk(peerId, transferId, chunkIndex, dataToSend, chunkHash);

          totalBytesSent += arrayBuffer.byteLength;
          const progress = (totalBytesSent / transfer.totalSize) * 100;
          const speed = totalBytesSent / ((Date.now() - startTime) / 1000 || 1);

          setProgressMap((prev) => new Map(prev).set(transferId, progress));
          setSpeedMap((prev) => new Map(prev).set(transferId, speed));

          const updated: Transfer = {
            ...transfer,
            status: TransferStatus.Transferring,
            progress,
            speed,
          };
          await saveTransfer(updated);
          setTransfers((prev) => prev.map((t) => (t.id === transferId ? updated : t)));

          offset += chunkSize;
          chunkIndex++;
        }
      }

      const final: Transfer = {
        ...(await getTransfer(transferId))!,
        status: TransferStatus.Completed,
        progress: 100,
        speed: 0,
        completedAt: Date.now(),
      };
      await saveTransfer(final);
      setTransfers((prev) => prev.map((t) => (t.id === transferId ? final : t)));
      setActiveTransferIds((prev) => {
        const next = new Set(prev);
        next.delete(transferId);
        return next;
      });

      socketClient.sendTransferCancel(peerId, transferId);
      await deleteChunksByTransfer(transferId);
    },
    []
  );

  const cancelTransfer = useCallback(
    async (transferId: string) => {
      const room = useAppStore.getState().currentRoom;
      const controller = abortControllersRef.current.get(transferId);
      if (controller) controller.abort();

      if (room) {
        socketClient.sendTransferCancel(room.id, transferId);
      }

      const transfer = await getTransfer(transferId);
      if (transfer) {
        const updated: Transfer = { ...transfer, status: TransferStatus.Cancelled, completedAt: Date.now() };
        await saveTransfer(updated);
        setTransfers((prev) => prev.map((t) => (t.id === transferId ? updated : t)));
        await deleteChunksByTransfer(transferId);
      }

      setActiveTransferIds((prev) => {
        const next = new Set(prev);
        next.delete(transferId);
        return next;
      });
      setProgressMap((prev) => {
        const next = new Map(prev);
        next.delete(transferId);
        return next;
      });
    },
    []
  );

  const clearHistory = useCallback(async () => {
    const all = await getAllTransfers();
    for (const t of all) {
      await deleteTransfer(t.id);
    }
    setTransfers([]);
  }, []);

  const deleteTransferById = useCallback(async (transferId: string) => {
    await deleteTransfer(transferId);
    await deleteChunksByTransfer(transferId);
    setTransfers((prev) => prev.filter((t) => t.id !== transferId));
  }, []);

  const getActiveTransfers = useCallback(() => {
    return transfers.filter((t) =>
      t.status === TransferStatus.Transferring || t.status === TransferStatus.Pending
    );
  }, [transfers]);

  const getCompletedTransfers = useCallback(() => {
    return transfers.filter((t) => t.status === TransferStatus.Completed);
  }, [transfers]);

  const totalBytesTransferred = useCallback(() => {
    return transfers
      .filter((t) => t.status === TransferStatus.Completed)
      .reduce((sum, t) => sum + t.totalSize, 0);
  }, [transfers]);

  useEffect(() => {
    const handleAccept = async (e: Event) => {
      const detail = (e as CustomEvent).detail;
      const transfer = await getTransfer(detail.transferId);
      if (transfer && transfer.senderId !== useAppStore.getState().currentRoom?.ownerId) {
        await acceptTransfer(detail.transferId);
      }
    };

    const handleChunk = async (e: Event) => {
      const detail = (e as CustomEvent).detail;
      const transfer = await getTransfer(detail.transferId);
      if (!transfer) return;

      let encryptionKey: CryptoKey | null = null;
      if (transfer.encrypted) {
        encryptionKey = await generateKey();
      }

      let chunkData = detail.data;
      if (encryptionKey) {
        chunkData = await decryptData(encryptionKey, chunkData);
      }

      await saveChunk({
        transferId: detail.transferId,
        chunkIndex: detail.chunkIndex,
        data: chunkData,
        hash: detail.hash,
        size: detail.size,
      });

      calculateSpeed(detail.transferId, detail.size);
    };

    const handleComplete = async (e: Event) => {
      const detail = (e as CustomEvent).detail;
      const transfer = await getTransfer(detail.transferId);
      if (transfer) {
        const updated: Transfer = {
          ...transfer,
          status: TransferStatus.Completed,
          progress: 100,
          speed: 0,
          completedAt: Date.now(),
        };
        await saveTransfer(updated);
        setTransfers((prev) => prev.map((t) => (t.id === detail.transferId ? updated : t)));
        addNotification('Transfer completed', 'success');
      }
    };

    window.addEventListener('webrtc:transfer-accept', handleAccept);
    window.addEventListener('webrtc:transfer-chunk', handleChunk);
    window.addEventListener('webrtc:transfer-complete', handleComplete);

    return () => {
      window.removeEventListener('webrtc:transfer-accept', handleAccept);
      window.removeEventListener('webrtc:transfer-chunk', handleChunk);
      window.removeEventListener('webrtc:transfer-complete', handleComplete);
    };
  }, [acceptTransfer, calculateSpeed, addNotification]);

  return {
    transfers,
    activeTransferIds,
    progressMap,
    speedMap,
    sendFiles,
    acceptTransfer,
    cancelTransfer,
    clearHistory,
    deleteTransferById,
    getActiveTransfers,
    getCompletedTransfers,
    totalBytesTransferred,
    formatFileSize,
    formatSpeed,
    formatDuration,
  };
}

async function useWebRTCSendChunk(
  peerId: string,
  transferId: string,
  chunkIndex: number,
  data: ArrayBuffer,
  hash: string
): Promise<void> {
  window.dispatchEvent(
    new CustomEvent('webrtc:send-chunk', {
      detail: { peerId, transferId, chunkIndex, data, hash },
    })
  );
  return new Promise((resolve) => setTimeout(resolve, 0));
}

export default useFileTransfer;
