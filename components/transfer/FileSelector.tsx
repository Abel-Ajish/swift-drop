'use client';

import { useState, useRef, useCallback } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Button,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  Tooltip,
} from '@mui/material';
import { CloudUpload, FolderOpen, Close, Send, ContentPaste } from '@mui/icons-material';
import { motion } from 'framer-motion';
import FileIcon from '@/components/ui/FileIcon';
import { useAppStore } from '@/store/useAppStore';
import { socketClient } from '@/lib/socket';
import { formatFileSize, generateId } from '@/lib/utils';
import { MAX_FILE_SIZE } from '@/lib/constants';
import GlassCard from '@/components/ui/GlassCard';

interface FileSelectorProps {
  roomId: string;
}

export default function FileSelector({ roomId }: FileSelectorProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [textShare, setTextShare] = useState('');
  const [sending, setSending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const peers = useAppStore((s) => s.peers);

  const addFiles = useCallback((newFiles: FileList | File[]) => {
    const fileArray = Array.from(newFiles).filter((f) => f.size <= MAX_FILE_SIZE);
    setFiles((prev) => [...prev, ...fileArray]);
  }, []);

  const removeFile = useCallback((index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
    }
  }, [addFiles]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleSendFiles = async () => {
    if (files.length === 0 || peers.length === 0) return;
    setSending(true);

    for (const file of files) {
      const fileId = generateId();
      const chunkSize = 256 * 1024;
      const totalChunks = Math.ceil(file.size / chunkSize);

      for (const peer of peers) {
        socketClient.sendTransferStart(
          peer.id,
          fileId,
          file.name,
          file.size,
          totalChunks
        );
      }
    }

    setTimeout(() => {
      setSending(false);
      setFiles([]);
    }, 1000);
  };

  const handleSendText = () => {
    if (!textShare.trim()) return;
    socketClient.sendChatMessage(roomId, textShare, useAppStore.getState().username || 'Anonymous');
    setTextShare('');
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setTextShare(text);
    } catch {
      // clipboard access denied
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, p: 2 }}>
      <GlassCard>
        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
          <CloudUpload sx={{ mr: 1, verticalAlign: 'middle' }} />
          Send Files
        </Typography>

        <input
          ref={inputRef}
          type="file"
          multiple
          style={{ display: 'none' }}
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = '';
          }}
        />

        <Box
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => inputRef.current?.click()}
          sx={{
            border: '2px dashed',
            borderColor: isDragOver ? 'primary.main' : 'divider',
            borderRadius: 2,
            p: 4,
            textAlign: 'center',
            cursor: 'pointer',
            bgcolor: isDragOver ? 'action.hover' : 'transparent',
            transition: 'all 0.2s',
            '&:hover': {
              borderColor: 'primary.main',
              bgcolor: 'action.hover',
            },
          }}
        >
          <CloudUpload sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
          <Typography variant="body1" color="text.secondary">
            Drag & drop files here or click to browse
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Max file size: {formatFileSize(MAX_FILE_SIZE)}
          </Typography>
        </Box>

        {files.length > 0 && (
          <Box sx={{ mt: 2 }}>
            <List dense>
              {files.map((file, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <FileIcon mimeType={file.type} size={32} />
                  </ListItemIcon>
                  <ListItemText
                    primary={file.name}
                    secondary={formatFileSize(file.size)}
                  />
                  <ListItemSecondaryAction>
                    <IconButton size="small" onClick={() => removeFile(index)}>
                      <Close fontSize="small" />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>

            <Button
              variant="contained"
              fullWidth
              startIcon={<Send />}
              onClick={handleSendFiles}
              disabled={sending || peers.length === 0}
              sx={{ mt: 2 }}
            >
              {sending ? 'Sending...' : `Send ${files.length} file${files.length !== 1 ? 's' : ''}`}
            </Button>

            {peers.length === 0 && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block', textAlign: 'center' }}>
                No peers connected. Share the room link with others.
              </Typography>
            )}
          </Box>
        )}
      </GlassCard>

      <GlassCard>
        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
          Share Text
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
          <Tooltip title="Paste from clipboard">
            <IconButton onClick={handlePaste} size="small">
              <ContentPaste />
            </IconButton>
          </Tooltip>
        </Box>
        <Box
          component="textarea"
          value={textShare}
          onChange={(e) => setTextShare(e.target.value)}
          placeholder="Type or paste text to share..."
          rows={4}
          sx={{
            width: '100%',
            p: 1.5,
            borderRadius: 1,
            border: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper',
            color: 'text.primary',
            fontFamily: 'monospace',
            fontSize: '0.875rem',
            resize: 'vertical',
            outline: 'none',
            '&:focus': { borderColor: 'primary.main' },
          }}
        />
        <Button
          variant="contained"
          fullWidth
          startIcon={<Send />}
          onClick={handleSendText}
          disabled={!textShare.trim() || peers.length === 0}
          sx={{ mt: 2 }}
        >
          Share Text
        </Button>
      </GlassCard>
    </Box>
  );
}
