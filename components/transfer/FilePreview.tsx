'use client';

import { useState, useMemo } from 'react';
import { Box, Typography, IconButton, Dialog, Chip } from '@mui/material';
import { Close, ZoomIn, ZoomOut, Download } from '@mui/icons-material';
import { motion } from 'framer-motion';
import FileIcon from '@/components/ui/FileIcon';

interface FilePreviewProps {
  file: File;
  onClose?: () => void;
}

export default function FilePreview({ file, onClose }: FilePreviewProps) {
  const [zoom, setZoom] = useState(1);

  const previewUrl = useMemo(() => {
    if (file.type.startsWith('image/') || file.type.startsWith('video/') || file.type.startsWith('audio/')) {
      return URL.createObjectURL(file);
    }
    return null;
  }, [file]);

  const textContent = useMemo(() => {
    if (file.type.startsWith('text/') || file.type === 'application/json') {
      return 'Loading preview...';
    }
    return null;
  }, [file]);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} MB`;
    return `${(bytes / 1073741824).toFixed(2)} GB`;
  };

  return (
    <Box sx={{ position: 'relative' }}>
      {onClose && (
        <IconButton
          onClick={onClose}
          sx={{ position: 'absolute', top: 8, right: 8, zIndex: 1, bgcolor: 'background.paper' }}
          size="small"
        >
          <Close />
        </IconButton>
      )}

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          p: 2,
          borderRadius: 2,
          bgcolor: 'action.hover',
        }}
      >
        {file.type.startsWith('image/') && previewUrl ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ overflow: 'hidden', borderRadius: 12 }}
          >
            <Box
              component="img"
              src={previewUrl}
              alt={file.name}
              sx={{
                maxWidth: '100%',
                maxHeight: 400,
                objectFit: 'contain',
                transform: `scale(${zoom})`,
                transition: 'transform 0.2s',
              }}
            />
          </motion.div>
        ) : file.type.startsWith('video/') && previewUrl ? (
          <Box
            component="video"
            src={previewUrl}
            controls
            sx={{ maxWidth: '100%', maxHeight: 400, borderRadius: 2 }}
          />
        ) : file.type.startsWith('audio/') && previewUrl ? (
          <Box
            component="audio"
            src={previewUrl}
            controls
            sx={{ width: '100%', mt: 2 }}
          />
        ) : (
          <FileIcon mimeType={file.type} size={80} />
        )}

        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 300 }}>
            {file.name}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', mt: 1 }}>
            <Chip label={formatSize(file.size)} size="small" />
            <Chip label={file.type || 'Unknown'} size="small" variant="outlined" />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
