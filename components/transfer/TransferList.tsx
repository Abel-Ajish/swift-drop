'use client';

import { useState, useEffect } from 'react';
import { Box, Typography, Button, List, ListItem, ListItemIcon, ListItemText, Snackbar, Alert } from '@mui/material';
import { Download, CheckCircle, HourglassEmpty } from '@mui/icons-material';
import FileIcon from '@/components/ui/FileIcon';
import { formatFileSize } from '@/lib/utils';
import EmptyState from '@/components/ui/EmptyState';

interface ReceivedFile {
  fileId: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  url: string;
  fromId: string;
}

export default function TransferList() {
  const [receivedFiles, setReceivedFiles] = useState<ReceivedFile[]>([]);
  const [notification, setNotification] = useState<ReceivedFile | null>(null);

  useEffect(() => {
    const handleReceived = (e: Event) => {
      const detail = (e as CustomEvent).detail as ReceivedFile;
      setReceivedFiles((prev) => [detail, ...prev]);
      setNotification(detail);
    };

    window.addEventListener('file:received', handleReceived);
    return () => window.removeEventListener('file:received', handleReceived);
  }, []);

  const handleDownload = (file: ReceivedFile) => {
    const link = document.createElement('a');
    link.href = file.url;
    link.download = file.fileName;
    link.click();
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
        <Download sx={{ mr: 1, verticalAlign: 'middle' }} />
        Received Files
      </Typography>

      {receivedFiles.length === 0 ? (
        <EmptyState
          icon={<HourglassEmpty sx={{ fontSize: 64 }} />}
          title="No files received"
          description="Files sent to you will appear here."
        />
      ) : (
        <List>
          {receivedFiles.map((file) => (
            <ListItem
              key={file.fileId}
              sx={{
                border: 1,
                borderColor: 'divider',
                borderRadius: 2,
                mb: 1,
                bgcolor: 'background.paper',
              }}
            >
              <ListItemIcon>
                <FileIcon mimeType={file.fileType} size={40} />
              </ListItemIcon>
              <ListItemText
                primary={file.fileName}
                secondary={formatFileSize(file.fileSize)}
              />
              <Button
                variant="contained"
                size="small"
                startIcon={<Download />}
                onClick={() => handleDownload(file)}
              >
                Download
              </Button>
            </ListItem>
          ))}
        </List>
      )}

      <Snackbar
        open={!!notification}
        autoHideDuration={5000}
        onClose={() => setNotification(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setNotification(null)}
          severity="success"
          variant="filled"
          action={
            notification && (
              <Button color="inherit" size="small" onClick={() => { handleDownload(notification); setNotification(null); }}>
                Download
              </Button>
            )
          }
        >
          {notification?.fileName} received!
        </Alert>
      </Snackbar>
    </Box>
  );
}
