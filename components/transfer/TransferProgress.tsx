'use client';

import { Box, Typography, IconButton, Tooltip } from '@mui/material';
import { Pause, PlayArrow, Cancel, CheckCircle, Error as ErrorIcon } from '@mui/icons-material';
import { motion } from 'framer-motion';
import AnimatedProgress from '@/components/ui/AnimatedProgress';
import FileIcon from '@/components/ui/FileIcon';
import type { Transfer, TransferStatus } from '@/types';
import { TransferStatus as TS } from '@/types';

interface TransferProgressProps {
  transfer: Transfer;
  onPause?: () => void;
  onResume?: () => void;
  onCancel?: () => void;
}

function formatSpeed(bytesPerSecond: number): string {
  if (bytesPerSecond < 1024) return `${bytesPerSecond.toFixed(0)} B/s`;
  if (bytesPerSecond < 1048576) return `${(bytesPerSecond / 1024).toFixed(1)} KB/s`;
  if (bytesPerSecond < 1073741824) return `${(bytesPerSecond / 1048576).toFixed(1)} MB/s`;
  return `${(bytesPerSecond / 1073741824).toFixed(2)} GB/s`;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} MB`;
  return `${(bytes / 1073741824).toFixed(2)} GB`;
}

function formatETA(bytesRemaining: number, speed: number): string {
  if (speed <= 0) return '—';
  const seconds = Math.ceil(bytesRemaining / speed);
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
}

const statusConfig: Record<TransferStatus, { color: string; label: string }> = {
  [TS.Pending]: { color: '#9e9e9e', label: 'Pending' },
  [TS.Negotiating]: { color: '#2196f3', label: 'Negotiating' },
  [TS.Transferring]: { color: '#0061a4', label: 'Transferring' },
  [TS.Verifying]: { color: '#ff9800', label: 'Verifying' },
  [TS.Completed]: { color: '#4caf50', label: 'Completed' },
  [TS.Failed]: { color: '#f44336', label: 'Failed' },
  [TS.Cancelled]: { color: '#9e9e9e', label: 'Cancelled' },
  [TS.Paused]: { color: '#ff9800', label: 'Paused' },
};

export default function TransferProgress({ transfer, onPause, onResume, onCancel }: TransferProgressProps) {
  const { color, label } = statusConfig[transfer.status];
  const bytesTransferred = (transfer.progress / 100) * transfer.totalSize;
  const bytesRemaining = transfer.totalSize - bytesTransferred;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
    >
      <Box
        sx={{
          p: 2,
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
          '&:hover': { borderColor: 'primary.main' },
          transition: 'border-color 0.2s',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
          <FileIcon mimeType={transfer.files[0]?.type || 'application/octet-stream'} size={36} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" fontWeight={600} noWrap>
              {transfer.files.map((f) => f.name).join(', ')}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {formatSize(bytesTransferred)} / {formatSize(transfer.totalSize)}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            {transfer.status === TS.Transferring && onPause && (
              <Tooltip title="Pause">
                <IconButton size="small" onClick={onPause}>
                  <Pause fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            {transfer.status === TS.Paused && onResume && (
              <Tooltip title="Resume">
                <IconButton size="small" onClick={onResume}>
                  <PlayArrow fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            {(transfer.status === TS.Transferring || transfer.status === TS.Paused) && onCancel && (
              <Tooltip title="Cancel">
                <IconButton size="small" onClick={onCancel} color="error">
                  <Cancel fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            {transfer.status === TS.Completed && (
              <CheckCircle sx={{ fontSize: 20, color: 'success.main' }} />
            )}
            {transfer.status === TS.Failed && (
              <ErrorIcon sx={{ fontSize: 20, color: 'error.main' }} />
            )}
          </Box>
        </Box>

        <AnimatedProgress
          value={transfer.progress}
          color={color}
          height={6}
          sx={{ mb: 0.5 }}
        />

        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="caption" sx={{ color }}>
            {label}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {transfer.speed > 0 && `${formatSpeed(transfer.speed)} · `}
            {transfer.status === TS.Transferring && `${formatETA(bytesRemaining, transfer.speed)} left`}
          </Typography>
        </Box>
      </Box>
    </motion.div>
  );
}
