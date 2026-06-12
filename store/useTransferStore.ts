import { create } from 'zustand';
import { TransferStatus, type Transfer, type FileInfo } from '@/types';
import { generateId } from '@/lib/utils';
import { CHUNK_SIZE_DEFAULT } from '@/lib/constants';

interface TransferProgress {
  transferredBytes: number;
  totalBytes: number;
  startTime: number;
  lastUpdate: number;
  speed: number;
  averageSpeed: number;
}

interface TransferStoreState {
  transfers: Map<string, Transfer>;
  progress: Map<string, TransferProgress>;

  createTransfer: (
    roomId: string,
    senderId: string,
    receiverId: string,
    files: FileInfo[],
    totalSize: number,
    encrypted: boolean
  ) => Transfer;

  getTransfer: (id: string) => Transfer | undefined;

  updateTransferStatus: (id: string, status: TransferStatus) => void;

  updateTransferProgress: (id: string, transferredBytes: number) => void;

  completeTransfer: (id: string) => void;

  cancelTransfer: (id: string) => void;

  pauseTransfer: (id: string) => void;

  resumeTransfer: (id: string) => void;

  removeTransfer: (id: string) => void;

  getTransferProgress: (id: string) => TransferProgress | undefined;

  getTransferSpeed: (id: string) => number;

  getTransferETA: (id: string) => number | null;

  getActiveTransfers: () => Transfer[];

  getTransfersByRoom: (roomId: string) => Transfer[];

  getTransfersByStatus: (status: TransferStatus) => Transfer[];

  getCompletedTransfers: () => Transfer[];

  getTotalProgress: () => { totalTransferred: number; totalSize: number };

  reset: () => void;
}

function calculateSpeed(
  transferredBytes: number,
  startTime: number,
  lastUpdate: number,
  prevSpeed: number
): number {
  const elapsed = (lastUpdate - startTime) / 1000;
  if (elapsed <= 0) return 0;
  const currentSpeed = transferredBytes / elapsed;
  return prevSpeed > 0 ? prevSpeed * 0.7 + currentSpeed * 0.3 : currentSpeed;
}

export const useTransferStore = create<TransferStoreState>((set, get) => ({
  transfers: new Map<string, Transfer>(),
  progress: new Map<string, TransferProgress>(),

  createTransfer: (
    roomId,
    senderId,
    receiverId,
    files,
    totalSize,
    encrypted
  ) => {
    const id = generateId();
    const transfer: Transfer = {
      id,
      roomId,
      senderId,
      receiverId,
      files,
      status: TransferStatus.Pending,
      progress: 0,
      speed: 0,
      startedAt: Date.now(),
      completedAt: null,
      totalSize,
      encrypted,
    };

    const transferProgress: TransferProgress = {
      transferredBytes: 0,
      totalBytes: totalSize,
      startTime: Date.now(),
      lastUpdate: Date.now(),
      speed: 0,
      averageSpeed: 0,
    };

    set((state) => {
      const newTransfers = new Map(state.transfers);
      newTransfers.set(id, transfer);
      const newProgress = new Map(state.progress);
      newProgress.set(id, transferProgress);
      return { transfers: newTransfers, progress: newProgress };
    });

    return transfer;
  },

  getTransfer: (id) => {
    return get().transfers.get(id);
  },

  updateTransferStatus: (id, status) => {
    set((state) => {
      const transfer = state.transfers.get(id);
      if (!transfer) return state;

      const updatedTransfer = { ...transfer, status };
      const newTransfers = new Map(state.transfers);
      newTransfers.set(id, updatedTransfer);

      return { transfers: newTransfers };
    });
  },

  updateTransferProgress: (id, transferredBytes) => {
    set((state) => {
      const transfer = state.transfers.get(id);
      const transferProgress = state.progress.get(id);
      if (!transfer || !transferProgress) return state;

      const now = Date.now();
      const newSpeed = calculateSpeed(
        transferredBytes,
        transferProgress.startTime,
        now,
        transferProgress.speed
      );

      const elapsed = (now - transferProgress.startTime) / 1000;
      const averageSpeed = elapsed > 0 ? transferredBytes / elapsed : 0;

      const progressPercent =
        transferProgress.totalBytes > 0
          ? (transferredBytes / transferProgress.totalBytes) * 100
          : 0;

      const updatedTransfer = {
        ...transfer,
        progress: progressPercent,
        speed: newSpeed,
      };

      const updatedProgress: TransferProgress = {
        ...transferProgress,
        transferredBytes,
        lastUpdate: now,
        speed: newSpeed,
        averageSpeed,
      };

      const newTransfers = new Map(state.transfers);
      newTransfers.set(id, updatedTransfer);
      const newProgress = new Map(state.progress);
      newProgress.set(id, updatedProgress);

      return { transfers: newTransfers, progress: newProgress };
    });
  },

  completeTransfer: (id) => {
    set((state) => {
      const transfer = state.transfers.get(id);
      if (!transfer) return state;

      const updatedTransfer: Transfer = {
        ...transfer,
        status: TransferStatus.Completed,
        progress: 100,
        speed: 0,
        completedAt: Date.now(),
      };

      const newTransfers = new Map(state.transfers);
      newTransfers.set(id, updatedTransfer);

      const newProgress = new Map(state.progress);
      const p = newProgress.get(id);
      if (p) {
        newProgress.set(id, { ...p, speed: 0 });
      }

      return { transfers: newTransfers, progress: newProgress };
    });
  },

  cancelTransfer: (id) => {
    set((state) => {
      const transfer = state.transfers.get(id);
      if (!transfer) return state;

      const updatedTransfer: Transfer = {
        ...transfer,
        status: TransferStatus.Cancelled,
        speed: 0,
      };

      const newTransfers = new Map(state.transfers);
      newTransfers.set(id, updatedTransfer);

      return { transfers: newTransfers };
    });
  },

  pauseTransfer: (id) => {
    set((state) => {
      const transfer = state.transfers.get(id);
      if (!transfer) return state;

      const updatedTransfer: Transfer = {
        ...transfer,
        status: TransferStatus.Paused,
        speed: 0,
      };

      const newTransfers = new Map(state.transfers);
      newTransfers.set(id, updatedTransfer);

      return { transfers: newTransfers };
    });
  },

  resumeTransfer: (id) => {
    set((state) => {
      const transfer = state.transfers.get(id);
      if (!transfer) return state;

      const updatedTransfer: Transfer = {
        ...transfer,
        status: TransferStatus.Transferring,
      };

      const newTransfers = new Map(state.transfers);
      newTransfers.set(id, updatedTransfer);

      return { transfers: newTransfers };
    });
  },

  removeTransfer: (id) => {
    set((state) => {
      const newTransfers = new Map(state.transfers);
      newTransfers.delete(id);
      const newProgress = new Map(state.progress);
      newProgress.delete(id);
      return { transfers: newTransfers, progress: newProgress };
    });
  },

  getTransferProgress: (id) => {
    return get().progress.get(id);
  },

  getTransferSpeed: (id) => {
    const p = get().progress.get(id);
    return p?.speed ?? 0;
  },

  getTransferETA: (id) => {
    const transfer = get().transfers.get(id);
    const p = get().progress.get(id);
    if (!transfer || !p || p.speed <= 0) return null;

    const remainingBytes = p.totalBytes - p.transferredBytes;
    return remainingBytes / p.speed;
  },

  getActiveTransfers: () => {
    const transfers = get().transfers;
    return Array.from(transfers.values()).filter(
      (t) =>
        t.status === TransferStatus.Transferring ||
        t.status === TransferStatus.Pending ||
        t.status === TransferStatus.Negotiating
    );
  },

  getTransfersByRoom: (roomId) => {
    const transfers = get().transfers;
    return Array.from(transfers.values()).filter((t) => t.roomId === roomId);
  },

  getTransfersByStatus: (status) => {
    const transfers = get().transfers;
    return Array.from(transfers.values()).filter((t) => t.status === status);
  },

  getCompletedTransfers: () => {
    const transfers = get().transfers;
    return Array.from(transfers.values()).filter(
      (t) => t.status === TransferStatus.Completed
    );
  },

  getTotalProgress: () => {
    const transfers = get().transfers;
    let totalTransferred = 0;
    let totalSize = 0;

    transfers.forEach((transfer) => {
      totalSize += transfer.totalSize;
      totalTransferred += (transfer.progress / 100) * transfer.totalSize;
    });

    return { totalTransferred, totalSize };
  },

  reset: () => {
    set({ transfers: new Map(), progress: new Map() });
  },
}));
