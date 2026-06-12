import { ROOM_ID_LENGTH, CHUNK_SIZE_DEFAULT, CHUNK_SIZE_MIN, CHUNK_SIZE_MAX } from './constants';

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';

  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const index = Math.min(i, units.length - 1);
  const size = bytes / Math.pow(k, index);

  return `${size.toFixed(index === 0 ? 0 : 2)} ${units[index]}`;
}

export function formatSpeed(bytesPerSecond: number): string {
  if (bytesPerSecond === 0) return '0 B/s';
  return `${formatFileSize(bytesPerSecond)}/s`;
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)}s`;
  if (seconds < 3600) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return `${mins}m ${secs}s`;
  }
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${mins}m`;
}

export function generateRoomId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  const randomValues = crypto.getRandomValues(new Uint8Array(ROOM_ID_LENGTH));
  for (let i = 0; i < ROOM_ID_LENGTH; i++) {
    result += chars[randomValues[i] % chars.length];
  }
  return result;
}

export function generateId(): string {
  return crypto.randomUUID();
}

export function calculateChunkCount(fileSize: number, chunkSize?: number): number {
  const size = chunkSize ?? CHUNK_SIZE_DEFAULT;
  return Math.ceil(fileSize / size);
}

export function calculateOptimalChunkSize(fileSize: number): number {
  if (fileSize < 1024 * 1024) return CHUNK_SIZE_MIN; // < 1MB
  if (fileSize < 100 * 1024 * 1024) return CHUNK_SIZE_DEFAULT; // < 100MB
  return CHUNK_SIZE_MAX; // >= 100MB
}

export interface DeviceDetection {
  type: 'desktop' | 'mobile' | 'tablet';
  os: string;
  browser: string;
  icon: string;
}

export function detectDevice(): DeviceDetection {
  if (typeof navigator === 'undefined') {
    return { type: 'desktop', os: 'unknown', browser: 'unknown', icon: 'desktop_windows' };
  }

  const ua = navigator.userAgent;
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const isTablet = /iPad|Android(?!.*Mobile)/i.test(ua);

  let type: 'desktop' | 'mobile' | 'tablet' = 'desktop';
  let os = 'unknown';
  let browser = 'unknown';
  let icon = 'desktop_windows';

  if (isTablet) {
    type = 'tablet';
    icon = 'tablet_mac';
  } else if (isMobile) {
    type = 'mobile';
    icon = 'smartphone';
  }

  if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Mac OS/i.test(ua)) os = 'macOS';
  else if (/Linux/i.test(ua)) os = 'Linux';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';

  if (/Chrome/i.test(ua) && !/Edge|Edg/i.test(ua)) browser = 'Chrome';
  else if (/Safari/i.test(ua) && !/Chrome|Edge|Edg/i.test(ua)) browser = 'Safari';
  else if (/Firefox/i.test(ua)) browser = 'Firefox';
  else if (/Edge|Edg/i.test(ua)) browser = 'Edge';
  else if (/Opera|OPR/i.test(ua)) browser = 'Opera';

  return { type, os, browser, icon };
}

export function getDeviceName(): string {
  const detection = detectDevice();
  return `${detection.browser} on ${detection.os}`;
}

export function truncateFileName(name: string, maxLength: number = 30): string {
  if (name.length <= maxLength) return name;
  const ext = name.lastIndexOf('.');
  if (ext === -1) return name.slice(0, maxLength - 3) + '...';
  const extension = name.slice(ext);
  const baseName = name.slice(0, ext);
  const availableLength = maxLength - extension.length - 3;
  return baseName.slice(0, availableLength) + '...' + extension;
}

export function getFileExtension(filename: string): string {
  const dot = filename.lastIndexOf('.');
  return dot === -1 ? '' : filename.slice(dot + 1).toLowerCase();
}

export function isImageFile(filename: string): boolean {
  const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico'];
  return imageExtensions.includes(getFileExtension(filename));
}

export function isVideoFile(filename: string): boolean {
  const videoExtensions = ['mp4', 'webm', 'ogg', 'mov', 'avi', 'mkv'];
  return videoExtensions.includes(getFileExtension(filename));
}

export function isAudioFile(filename: string): boolean {
  const audioExtensions = ['mp3', 'wav', 'ogg', 'flac', 'aac', 'm4a'];
  return audioExtensions.includes(getFileExtension(filename));
}

export function debounce<T extends (...args: unknown[]) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function throttle<T extends (...args: unknown[]) => void>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

export function classNames(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard) {
    return navigator.clipboard.writeText(text).then(
      () => true,
      () => false
    );
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  const success = document.execCommand('copy');
  document.body.removeChild(textarea);
  return Promise.resolve(success);
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
