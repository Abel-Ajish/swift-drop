'use client';

import { Box, Typography, Button, Avatar, Chip, Divider } from '@mui/material';
import { CheckCircle, Cancel, Download, Security } from '@mui/icons-material';
import { motion } from 'framer-motion';
import GlassCard from '@/components/ui/GlassCard';
import FileIcon from '@/components/ui/FileIcon';
import type { FileInfo } from '@/types';

interface TransferApprovalProps {
  senderName: string;
  files: FileInfo[];
  totalSize: number;
  encrypted: boolean;
  onAccept: () => void;
  onReject: () => void;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} MB`;
  return `${(bytes / 1073741824).toFixed(2)} GB`;
}

export default function TransferApproval({
  senderName,
  files,
  totalSize,
  encrypted,
  onAccept,
  onReject,
}: TransferApprovalProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
    >
      <GlassCard
        sx={{
          border: '2px solid',
          borderColor: 'warning.main',
          maxWidth: 400,
          mx: 'auto',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Avatar sx={{ bgcolor: 'primary.main' }}>
            <Download />
          </Avatar>
          <Box>
            <Typography variant="subtitle1" fontWeight={600}>
              Incoming Transfer
            </Typography>
            <Typography variant="body2" color="text.secondary">
              from {senderName}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ my: 1.5 }} />

        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" color="text.secondary">
            {files.length} file{files.length !== 1 ? 's' : ''} ({formatSize(totalSize)})
          </Typography>
          <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {files.slice(0, 5).map((file) => (
              <Box key={file.id} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <FileIcon mimeType={file.type} size={24} />
                <Typography variant="body2" noWrap sx={{ flex: 1 }}>
                  {file.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {formatSize(file.size)}
                </Typography>
              </Box>
            ))}
            {files.length > 5 && (
              <Typography variant="caption" color="text.secondary">
                +{files.length - 5} more files
              </Typography>
            )}
          </Box>
        </Box>

        {encrypted && (
          <Chip
            icon={<Security />}
            label="Encrypted transfer"
            size="small"
            color="success"
            variant="outlined"
            sx={{ mb: 2 }}
          />
        )}

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            color="error"
            fullWidth
            startIcon={<Cancel />}
            onClick={onReject}
          >
            Reject
          </Button>
          <Button
            variant="contained"
            color="success"
            fullWidth
            startIcon={<CheckCircle />}
            onClick={onAccept}
          >
            Accept
          </Button>
        </Box>
      </GlassCard>
    </motion.div>
  );
}
