'use client';

import { useState } from 'react';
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
import { ContentCopy, QrCode, Share, Close } from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { SOCKET_URL } from '@/lib/constants';
import { useAppStore } from '@/store/useAppStore';

interface CreateRoomDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function CreateRoomDialog({ open, onClose }: CreateRoomDialogProps) {
  const [roomName, setRoomName] = useState('');
  const [mode, setMode] = useState<'p2p' | 'broadcast'>('p2p');
  const [createdRoomId, setCreatedRoomId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const generateRoomId = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handleCreate = () => {
    if (!roomName.trim()) return;
    const roomId = generateRoomId();
    setCreatedRoomId(roomId);
  };

  const getShareUrl = () => {
    if (typeof window === 'undefined') return '';
    return `${window.location.origin}/room/${createdRoomId}`;
  };

  const handleCopy = async () => {
    const url = getShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setSnackbar({ open: true, message: 'Link copied to clipboard!', severity: 'success' });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setSnackbar({ open: true, message: 'Failed to copy link', severity: 'error' });
    }
  };

  const handleShare = async () => {
    const url = getShareUrl();
    if (navigator.share) {
      try {
        await navigator.share({ title: `Join ${roomName}`, url });
      } catch {}
    } else {
      handleCopy();
    }
  };

  const handleClose = () => {
    setRoomName('');
    setMode('p2p');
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
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, py: 2 }}>
                <Typography variant="body1" color="text.secondary">
                  Share this room link or scan the QR code
                </Typography>

                <Box
                  sx={{
                    p: 2,
                    bgcolor: 'white',
                    borderRadius: 2,
                    display: 'inline-block',
                  }}
                >
                  <QRCodeSVG
                    value={getShareUrl()}
                    size={180}
                    level="H"
                    includeMargin={false}
                  />
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    p: 1.5,
                    bgcolor: 'action.hover',
                    borderRadius: 2,
                    width: '100%',
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                  >
                    {getShareUrl()}
                  </Typography>
                  <Tooltip title="Copy link">
                    <IconButton onClick={handleCopy} size="small" color={copied ? 'success' : 'primary'}>
                      <ContentCopy fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Share">
                    <IconButton onClick={handleShare} size="small">
                      <Share fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>

                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => {
                    window.location.href = `/room/${createdRoomId}`;
                  }}
                  sx={{ mt: 1 }}
                >
                  Enter Room
                </Button>
              </Box>
            </motion.div>
          )}
        </DialogContent>

        {!createdRoomId && (
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={handleClose}>Cancel</Button>
            <Button
              variant="contained"
              onClick={handleCreate}
              disabled={!roomName.trim()}
            >
              Create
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
