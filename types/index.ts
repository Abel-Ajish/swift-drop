export interface DeviceInfo {
  id: string;
  name: string;
  type: 'desktop' | 'mobile' | 'tablet';
  os: string;
  browser: string;
  icon: string;
}

export interface RoomSettings {
  allowChat: boolean;
  allowWhiteboard: boolean;
  allowNotes: boolean;
  autoAcceptTransfers: boolean;
}

export interface Room {
  id: string;
  name: string;
  createdAt: number;
  ownerId: string;
  users: Peer[];
  maxUsers: number;
  mode: 'p2p' | 'broadcast';
  settings: RoomSettings;
}

export interface Peer {
  id: string;
  roomId: string;
  deviceInfo: DeviceInfo;
  joinedAt: number;
  isOwner: boolean;
  isConnected: boolean;
}

export interface FileInfo {
  id: string;
  name: string;
  size: number;
  type: string;
  hash: string;
  chunks: number;
}

export enum TransferStatus {
  Pending = 'pending',
  Negotiating = 'negotiating',
  Transferring = 'transferring',
  Verifying = 'verifying',
  Completed = 'completed',
  Failed = 'failed',
  Cancelled = 'cancelled',
  Paused = 'paused',
}

export enum ConnectionQuality {
  Excellent = 'excellent',
  Good = 'good',
  Fair = 'fair',
  Poor = 'poor',
}

export enum ThemeMode {
  Light = 'light',
  Dark = 'dark',
  System = 'system',
}

export interface Transfer {
  id: string;
  roomId: string;
  senderId: string;
  receiverId: string;
  files: FileInfo[];
  status: TransferStatus;
  progress: number;
  speed: number;
  startedAt: number;
  completedAt: number | null;
  totalSize: number;
  encrypted: boolean;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  content: string;
  type: 'text' | 'emoji' | 'system';
  timestamp: number;
}

export interface TransferChunk {
  transferId: string;
  chunkIndex: number;
  data: ArrayBuffer;
  hash: string;
  size: number;
}

export interface WhiteboardLine {
  id: string;
  points: { x: number; y: number }[];
  color: string;
  width: number;
  tool: string;
}

export interface WhiteboardTool {
  type: string;
  color: string;
  width: number;
}

export interface WhiteboardState {
  lines: WhiteboardLine[];
  tools: WhiteboardTool;
  undoStack: WhiteboardLine[];
  redoStack: WhiteboardLine[];
}

export interface SharedNote {
  id: string;
  content: string;
  lastEditedBy: string;
  lastEditedAt: number;
}

export interface AppSettings {
  theme: ThemeMode;
  locale: string;
  notifications: boolean;
  autoAccept: boolean;
  maxFileSize: number;
  encryptionEnabled: boolean;
}

export interface AnalyticsData {
  totalTransfers: number;
  totalBytesTransferred: number;
  averageSpeed: number;
  sessionDuration: number;
  filesTransferred: number;
  roomsCreated: number;
}

// WebRTC Signaling Messages
export interface SignalBase {
  type: string;
  roomId: string;
  senderId: string;
  timestamp: number;
}

export interface OfferSignal extends SignalBase {
  type: 'offer';
  targetId: string;
  sdp: RTCSessionDescriptionInit;
}

export interface AnswerSignal extends SignalBase {
  type: 'answer';
  targetId: string;
  sdp: RTCSessionDescriptionInit;
}

export interface IceCandidateSignal extends SignalBase {
  type: 'ice-candidate';
  targetId: string;
  candidate: RTCIceCandidateInit;
}

export interface JoinRoomSignal extends SignalBase {
  type: 'join-room';
}

export interface LeaveRoomSignal extends SignalBase {
  type: 'leave-room';
}

export interface PeerJoinedSignal extends SignalBase {
  type: 'peer-joined';
  peer: Peer;
}

export interface PeerLeftSignal extends SignalBase {
  type: 'peer-left';
  peerId: string;
}

export interface TransferRequestSignal extends SignalBase {
  type: 'transfer-request';
  transferId: string;
  files: FileInfo[];
  totalSize: number;
}

export interface TransferAcceptSignal extends SignalBase {
  type: 'transfer-accept';
  transferId: string;
}

export interface TransferRejectSignal extends SignalBase {
  type: 'transfer-reject';
  transferId: string;
  reason: string;
}

export interface TransferCancelSignal extends SignalBase {
  type: 'transfer-cancel';
  transferId: string;
}

export interface TransferChunkSignal extends SignalBase {
  type: 'transfer-chunk';
  transferId: string;
  chunkIndex: number;
  data: ArrayBuffer;
  hash: string;
  size: number;
}

export interface TransferCompleteSignal extends SignalBase {
  type: 'transfer-complete';
  transferId: string;
  fileHashes: string[];
}

export interface ChatSignal extends SignalBase {
  type: 'chat';
  message: ChatMessage;
}

export interface WhiteboardSyncSignal extends SignalBase {
  type: 'whiteboard-sync';
  state: WhiteboardState;
}

export interface NoteSyncSignal extends SignalBase {
  type: 'note-sync';
  note: SharedNote;
}

export type SignalMessage =
  | OfferSignal
  | AnswerSignal
  | IceCandidateSignal
  | JoinRoomSignal
  | LeaveRoomSignal
  | PeerJoinedSignal
  | PeerLeftSignal
  | TransferRequestSignal
  | TransferAcceptSignal
  | TransferRejectSignal
  | TransferCancelSignal
  | TransferChunkSignal
  | TransferCompleteSignal
  | ChatSignal
  | WhiteboardSyncSignal
  | NoteSyncSignal;
