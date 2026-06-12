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
  IconButton,
} from '@mui/material';
import { Close, Login } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';

interface JoinRoomDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function JoinRoomDialog({ open, onClose }: JoinRoomDialogProps) {
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleJoin = () => {
    const code = roomCode.trim();
    if (!code) {
      setError('Please enter a room code');
      return;
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(code)) {
      setError('Invalid room code format');
      return;
    }
    router.push(`/room/${code}`);
    setRoomCode('');
    setError('');
    onClose();
  };

  const handleClose = () => {
    setRoomCode('');
    setError('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" fontWeight={600}>
          Join Room
        </Typography>
        <IconButton onClick={handleClose} size="small">
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Box sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Enter the room code shared with you to join.
            </Typography>
            <TextField
              label="Room Code"
              value={roomCode}
              onChange={(e) => {
                setRoomCode(e.target.value);
                setError('');
              }}
              fullWidth
              placeholder="e.g., AbCd1234"
              error={!!error}
              helperText={error}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleJoin();
              }}
              slotProps={{
                input: {
                  sx: { fontFamily: 'monospace', fontSize: '1.1rem', letterSpacing: '0.1em' },
                },
              }}
            />
          </Box>
        </motion.div>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button onClick={handleClose}>Cancel</Button>
        <Button
          variant="contained"
          onClick={handleJoin}
          disabled={!roomCode.trim()}
          startIcon={<Login />}
        >
          Join
        </Button>
      </DialogActions>
    </Dialog>
  );
}
