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
  Snackbar,
  Alert,
} from '@mui/material';
import { ContentCopy, Close } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { useAppStore } from '@/store/useAppStore';
import { socketClient } from '@/lib/socket';
import { generateRoomId } from '@/lib/utils';

interface CreateRoomDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function CreateRoomDialog({ open, onClose }: CreateRoomDialogProps) {
  const router = useRouter();
  const [roomName, setRoomName] = useState('');
  const [loading, setLoading] = useState(false);
  const [createdRoomId, setCreatedRoomId] = useState<string | null>(null);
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

  const handleCreate = async () => {
    if (!roomName.trim()) return;
    setLoading(true);

    try {
      const roomId = generateRoomId();
      const username = roomName.trim();

      useAppStore.getState().setUsername(username);

      socketClient.connect();
      await socketClient.waitForConnection(10000);

      socketClient.createRoom(roomId, username);

      setCreatedRoomId(roomId);
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to connect to server', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (roomId: string) => {
    const url = getShareUrl(roomId);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setSnackbar({ open: true, message: 'Link copied!', severity: 'success' });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setSnackbar({ open: true, message: 'Failed to copy', severity: 'error' });
    }
  };

  const handleEnterRoom = () => {
    if (createdRoomId) {
      router.push(`/room/${createdRoomId}`);
    }
    handleClose();
  };

  const handleClose = () => {
    setRoomName('');
    setCreatedRoomId(null);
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
          {!createdRoomId ? (
            <Box sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <TextField
                label="Room Name"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                fullWidth
                placeholder="e.g., Project Files"
                autoFocus
                onKeyDown={(e) => { if (e.key === 'Enter') handleCreate(); }}
              />
            </Box>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, py: 2 }}>
                <Typography variant="body1" color="text.secondary">
                  Share this link or scan the QR code
                </Typography>

                <Box sx={{ p: 2, bgcolor: 'white', borderRadius: 2, display: 'inline-block' }}>
                  <QRCodeSVG value={getShareUrl(createdRoomId)} size={160} level="H" />
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1.5, bgcolor: 'action.hover', borderRadius: 2, width: '100%' }}>
                  <Typography variant="body2" sx={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'monospace' }}>
                    {getShareUrl(createdRoomId)}
                  </Typography>
                  <IconButton onClick={() => handleCopy(createdRoomId)} size="small" color={copied ? 'success' : 'primary'}>
                    <ContentCopy fontSize="small" />
                  </IconButton>
                </Box>

                <Button variant="contained" fullWidth onClick={handleEnterRoom} sx={{ mt: 1 }}>
                  Enter Room
                </Button>
              </Box>
            </motion.div>
          )}
        </DialogContent>

        {!createdRoomId && (
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={handleClose}>Cancel</Button>
            <Button variant="contained" onClick={handleCreate} disabled={!roomName.trim() || loading}>
              {loading ? 'Creating...' : 'Create'}
            </Button>
          </DialogActions>
        )}
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setSnackbar((s) => ({ ...s, open: false }))} severity={snackbar.severity} variant="filled">
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}
