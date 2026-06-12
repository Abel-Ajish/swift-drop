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
  Avatar,
  LinearProgress,
} from '@mui/material';
import { CloudUpload, Close, Send, CheckCircle, Download } from '@mui/icons-material';
import FileIcon from '@/components/ui/FileIcon';
import { useAppStore } from '@/store/useAppStore';
import { socketClient } from '@/lib/socket';
import { formatFileSize, generateId } from '@/lib/utils';
import { MAX_FILE_SIZE } from '@/lib/constants';
import GlassCard from '@/components/ui/GlassCard';

interface FileSelectorProps {
  roomId: string;
}

interface PendingFile {
  file: File;
  id: string;
}

export default function FileSelector({ roomId }: FileSelectorProps) {
  const [files, setFiles] = useState<PendingFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedPeer, setSelectedPeer] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sendProgress, setSendProgress] = useState(0);
  const [sent, setSent] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const peers = useAppStore((s) => s.peers);

  const addFiles = useCallback((newFiles: FileList | File[]) => {
    const newItems = Array.from(newFiles)
      .filter((f) => f.size <= MAX_FILE_SIZE)
      .map((f) => ({ file: f, id: generateId() }));
    setFiles((prev) => [...prev, ...newItems]);
    setSent(false);
  }, []);

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files.length > 0) addFiles(e.dataTransfer.files);
  }, [addFiles]);

  const handleSendFiles = async () => {
    if (files.length === 0 || !selectedPeer) return;
    setSending(true);
    setSendProgress(0);

    const totalFiles = files.length;
    let filesSent = 0;

    for (const { file, id: fileId } of files) {
      const chunkSize = 512 * 1024;
      const totalChunks = Math.ceil(file.size / chunkSize);
      let chunksSent = 0;

      for (let i = 0; i < totalChunks; i++) {
        const start = i * chunkSize;
        const end = Math.min(start + chunkSize, file.size);
        const chunk = file.slice(start, end);

        const reader = new FileReader();
        const dataUrl = await new Promise<string>((resolve) => {
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(chunk);
        });

        socketClient.sendFileData(
          selectedPeer,
          fileId,
          i,
          dataUrl,
          totalChunks,
          file.name,
          file.size,
          file.type
        );

        chunksSent++;
        const fileProgress = (chunksSent / totalChunks) * 100;
        const overallProgress = ((filesSent + chunksSent / totalChunks) / totalFiles) * 100;
        setSendProgress(overallProgress);
      }

      socketClient.sendFileComplete(
        selectedPeer,
        fileId,
        file.name,
        file.size,
        file.type,
        totalChunks
      );

      filesSent++;
    }

    setSendProgress(100);
    setTimeout(() => {
      setSending(false);
      setSent(true);
      setFiles([]);
      setSelectedPeer(null);
      setSendProgress(0);
      setTimeout(() => setSent(false), 3000);
    }, 500);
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
          onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ''; }}
        />

        <Box
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={(e) => { e.preventDefault(); setIsDragOver(false); }}
          onClick={() => inputRef.current?.click()}
          sx={{
            border: '2px dashed',
            borderColor: isDragOver ? 'primary.main' : 'divider',
            borderRadius: 2, p: 4, textAlign: 'center', cursor: 'pointer',
            bgcolor: isDragOver ? 'action.hover' : 'transparent',
            transition: 'all 0.2s',
            '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' },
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
              {files.map((item) => (
                <ListItem key={item.id}>
                  <ListItemIcon>
                    <FileIcon mimeType={item.file.type} size={32} />
                  </ListItemIcon>
                  <ListItemText primary={item.file.name} secondary={formatFileSize(item.file.size)} />
                  <ListItemSecondaryAction>
                    <IconButton size="small" onClick={() => removeFile(item.id)} disabled={sending}>
                      <Close fontSize="small" />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          </Box>
        )}

        {peers.length > 0 && files.length > 0 && !sending && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="body2" fontWeight={600} sx={{ mb: 1.5 }}>Send to:</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {peers.map((peer) => (
                <Box
                  key={peer.id}
                  onClick={() => setSelectedPeer(peer.id)}
                  sx={{
                    display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, borderRadius: 2,
                    border: '2px solid',
                    borderColor: selectedPeer === peer.id ? 'primary.main' : 'divider',
                    bgcolor: selectedPeer === peer.id ? 'action.hover' : 'transparent',
                    cursor: 'pointer', transition: 'all 0.2s',
                    '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' },
                  }}
                >
                  <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: 14 }}>
                    {peer.deviceInfo.name.charAt(0).toUpperCase()}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" fontWeight={600}>{peer.deviceInfo.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {peer.deviceInfo.os} · {peer.deviceInfo.browser}
                    </Typography>
                  </Box>
                  {selectedPeer === peer.id && <CheckCircle color="primary" />}
                </Box>
              ))}
            </Box>
          </Box>
        )}

        {peers.length === 0 && files.length > 0 && (
          <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block', textAlign: 'center' }}>
            No peers connected. Share the room link with others.
          </Typography>
        )}

        {sending && (
          <Box sx={{ mt: 2 }}>
            <LinearProgress variant="determinate" value={sendProgress} sx={{ borderRadius: 2, height: 8 }} />
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block', textAlign: 'center' }}>
              Sending... {Math.round(sendProgress)}%
            </Typography>
          </Box>
        )}

        {files.length > 0 && (
          <Button
            variant="contained" fullWidth
            startIcon={sent ? <CheckCircle /> : <Send />}
            onClick={handleSendFiles}
            disabled={sending || !selectedPeer}
            color={sent ? 'success' : 'primary'}
            sx={{ mt: 3 }}
          >
            {sending ? 'Sending...' : sent ? 'Sent!' : `Send ${files.length} file${files.length !== 1 ? 's' : ''}`}
          </Button>
        )}
      </GlassCard>
    </Box>
  );
}
