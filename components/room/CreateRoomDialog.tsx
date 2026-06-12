'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
  IconButton,
  Tooltip,
  Snackbar,
  Alert,
} from '@mui/material';
import { ContentCopy, Share, Close } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { useAppStore } from '@/store/useAppStore';
import { generateRoomId } from '@/lib/utils';

interface CreateRoomDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function CreateRoomDialog({ open, onClose }: CreateRoomDialogProps) {
  const router = useRouter();
  const [roomName, setRoomName] = useState('');
  const [mode, setMode] = useState<'p2p' | 'broadcast'>('p2p');
  const [copied, setCopied] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const getShareUrl = (roomId: string) => {
    if (typeof window === 'undefined') return '';
    return `${window.location.origin}/room/${roomId}`;
  };

  const handleCreate = () => {
    if (!roomName.trim()) return;
    const roomId = generateRoomId();

    useAppStore.getState().setUsername(roomName.trim());

    router.push(`/room/${roomId}`);
    handleClose();
  };

  const handleCopy = async (roomId: string) => {
    const url = getShareUrl(roomId);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setSnackbar({ open: true, message: 'Link copied to clipboard!', severity: 'success' });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setSnackbar({ open: true, message: 'Failed to copy link', severity: 'error' });
    }
  };

  const handleClose = () => {
    setRoomName('');
    setMode('p2p');
    onClose();
  };

  return (
    <>
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={600}>
            Create Room
          </Typography>
          <IconButton onClick={handleClose} size="small">
            <Close />
          </IconButton>
        </DialogTitle>

        <DialogContent>
          <Box sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField
              label="Room Name"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              fullWidth
              placeholder="e.g., Project Files"
              autoFocus
            />
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Transfer Mode
              </Typography>
              <ToggleButtonGroup
                value={mode}
                exclusive
                onChange={(_, v) => v && setMode(v)}
                fullWidth
              >
                <ToggleButton value="p2p">
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="body2" fontWeight={600}>Peer to Peer</Typography>
                    <Typography variant="caption" color="text.secondary">Direct transfers</Typography>
                  </Box>
                </ToggleButton>
                <ToggleButton value="broadcast">
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="body2" fontWeight={600}>Broadcast</Typography>
                    <Typography variant="caption" color="text.secondary">One to many</Typography>
                  </Box>
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={handleClose}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleCreate}
            disabled={!roomName.trim()}
          >
            Create & Enter
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}
