export const SOCKET_URL = 'https://swift-drop-oj2x.onrender.com';

export const STUN_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
];

export const TURN_SERVERS: RTCIceServer[] = [];

export const MAX_ROOM_USERS = 20;

export const MAX_FILE_SIZE = 53687091200; // 50GB

export const CHUNK_SIZE_DEFAULT = 262144; // 256KB
export const CHUNK_SIZE_MIN = 65536; // 64KB
export const CHUNK_SIZE_MAX = 4194304; // 4MB

export const DATA_CHANNEL_COUNT = 4;

export const ROOM_EXPIRY_MS = 86400000; // 24 hours

export const ROOM_ID_LENGTH = 8;

export const ENCRYPTION_ALGORITHM = 'AES-GCM';
export const ENCRYPTION_KEY_LENGTH = 256;

export const MAX_RETRY_COUNT = 3;

export const SUPPORTED_FILE_TYPES = [
  'image/*',
  'video/*',
  'audio/*',
  'application/pdf',
  'application/zip',
  'application/x-rar-compressed',
  'application/x-7z-compressed',
  'text/plain',
  'text/csv',
  'application/json',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
] as const;

export const I18N_DEFAULT_LOCALE = 'en';

export const APP_NAME = 'SwiftDrop';

export const AVAILABLE_LOCALES = ['en', 'ar', 'hi'] as const;

export type Locale = (typeof AVAILABLE_LOCALES)[number];
