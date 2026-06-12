import { create } from 'zustand';
import { ThemeMode, TransferStatus, type AppSettings, type Peer, type Room, type ChatMessage, type Transfer } from '@/types';
import { I18N_DEFAULT_LOCALE, MAX_FILE_SIZE } from '@/lib/constants';
import type { Locale } from '@/lib/constants';

interface AppState {
  // Profile
  username: string;
  setUsername: (name: string) => void;
  myPeerId: string;
  setMyPeerId: (id: string) => void;

  // Theme
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;

  // Locale
  locale: Locale;
  setLocale: (locale: Locale) => void;

  // Settings
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => void;

  // Room
  currentRoom: Room | null;
  setCurrentRoom: (room: Room | null) => void;

  // Peers
  peers: Peer[];
  setPeers: (peers: Peer[]) => void;
  addPeer: (peer: Peer) => void;
  removePeer: (peerId: string) => void;
  updatePeer: (peerId: string, updates: Partial<Peer>) => void;

  // Transfers
  activeTransfers: string[];
  addActiveTransfer: (transferId: string) => void;
  removeActiveTransfer: (transferId: string) => void;

  // Transfer History
  transferHistory: Transfer[];
  addToHistory: (transfer: Transfer) => void;
  clearHistory: () => void;

  // Messages
  messages: ChatMessage[];
  setMessages: (messages: ChatMessage[]) => void;
  addMessage: (message: ChatMessage) => void;

  // UI State
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  modalOpen: string | null;
  setModalOpen: (modal: string | null) => void;

  // Notifications
  notifications: Array<{ id: string; message: string; type: 'success' | 'error' | 'info' }>;
  addNotification: (message: string, type: 'success' | 'error' | 'info') => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;

  // Reset
  reset: () => void;
}

const defaultSettings: AppSettings = {
  theme: ThemeMode.System,
  locale: I18N_DEFAULT_LOCALE as Locale,
  notifications: true,
  autoAccept: false,
  maxFileSize: MAX_FILE_SIZE,
  encryptionEnabled: true,
};

export const useAppStore = create<AppState>((set) => ({
  // Profile
  username: '',
  setUsername: (name) => set({ username: name }),
  myPeerId: '',
  setMyPeerId: (id) => set({ myPeerId: id }),

  // Theme
  theme: ThemeMode.System,
  setTheme: (theme) => set({ theme }),

  // Locale
  locale: I18N_DEFAULT_LOCALE as Locale,
  setLocale: (locale) => set({ locale }),

  // Settings
  settings: defaultSettings,
  updateSettings: (partial) =>
    set((state) => ({
      settings: { ...state.settings, ...partial },
    })),

  // Room
  currentRoom: null,
  setCurrentRoom: (room) => set({ currentRoom: room }),

  // Peers
  peers: [],
  setPeers: (peers) => set({ peers }),
  addPeer: (peer) =>
    set((state) => ({
      peers: [...state.peers.filter((p) => p.id !== peer.id), peer],
    })),
  removePeer: (peerId) =>
    set((state) => ({
      peers: state.peers.filter((p) => p.id !== peerId),
    })),
  updatePeer: (peerId, updates) =>
    set((state) => ({
      peers: state.peers.map((p) =>
        p.id === peerId ? { ...p, ...updates } : p
      ),
    })),

  // Transfers
  activeTransfers: [],
  addActiveTransfer: (transferId) =>
    set((state) => ({
      activeTransfers: [...state.activeTransfers, transferId],
    })),
  removeActiveTransfer: (transferId) =>
    set((state) => ({
      activeTransfers: state.activeTransfers.filter((id) => id !== transferId),
    })),

  // Transfer History
  transferHistory: [],
  addToHistory: (transfer) =>
    set((state) => ({
      transferHistory: [transfer, ...state.transferHistory],
    })),
  clearHistory: () => set({ transferHistory: [] }),

  // Messages
  messages: [],
  setMessages: (messages) => set({ messages }),
  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),

  // UI State
  sidebarOpen: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  modalOpen: null,
  setModalOpen: (modal) => set({ modalOpen: modal }),

  // Notifications
  notifications: [],
  addNotification: (message, type) =>
    set((state) => ({
      notifications: [
        ...state.notifications,
        { id: crypto.randomUUID(), message, type },
      ],
    })),
  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),
  clearNotifications: () => set({ notifications: [] }),

  // Reset
  reset: () =>
    set({
      username: '',
      myPeerId: '',
      theme: ThemeMode.System,
      locale: I18N_DEFAULT_LOCALE as Locale,
      settings: defaultSettings,
      currentRoom: null,
      peers: [],
      activeTransfers: [],
      transferHistory: [],
      messages: [],
      sidebarOpen: false,
      modalOpen: null,
      notifications: [],
    }),
}));
