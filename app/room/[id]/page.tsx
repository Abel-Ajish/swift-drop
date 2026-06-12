'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Box, Typography, Button, Container, TextField } from '@mui/material';
import { motion } from 'framer-motion';
import { Login } from '@mui/icons-material';
import RoomView from '@/components/room/RoomView';
import { useAppStore } from '@/store/useAppStore';
import { useRoom } from '@/hooks/useRoom';
import { generateId } from '@/lib/utils';
import { MAX_ROOM_USERS } from '@/lib/constants';
import type { Room } from '@/types';

export default function RoomPage() {
  const params = useParams();
  const router = useRouter();
  const roomId = params.id as string;
  const [username, setUsername] = useState('');
  const [joined, setJoined] = useState(false);
  const [error, setError] = useState('');
  const currentRoom = useAppStore((s) => s.currentRoom);
  const setCurrentRoom = useAppStore((s) => s.setCurrentRoom);
  const storeUsername = useAppStore((s) => s.username);
  const setStoreUsername = useAppStore((s) => s.setUsername);

  const { joinRoom, leaveRoom, peers, isConnected } = useRoom();

  useEffect(() => {
    if (storeUsername && !joined) {
      setUsername(storeUsername);
    }
  }, [storeUsername, joined]);

  useEffect(() => {
    return () => {
      if (joined) {
        leaveRoom();
      }
    };
  }, [joined, leaveRoom]);

  const handleJoin = async () => {
    const name = username.trim();
    if (!name) {
      setError('Please enter your name');
      return;
    }

    setStoreUsername(name);

    try {
      await joinRoom(roomId);
      setJoined(true);
    } catch (err) {
      setError('Failed to join room');
    }
  };

  if (joined && currentRoom) {
    return (
      <Container maxWidth="xl" sx={{ px: { xs: 1, sm: 2, md: 3 } }}>
        <RoomView roomId={roomId} onLeave={() => { leaveRoom(); setJoined(false); }} />
      </Container>
    );
  }

  return (
    <Container maxWidth="sm">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            py: 8,
          }}
        >
          <Typography variant="h5" fontWeight={700} gutterBottom>
            Join Room
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Room ID: <strong style={{ fontFamily: 'monospace' }}>{roomId}</strong>
          </Typography>
          <Typography variant="caption" color={isConnected ? 'success.main' : 'error.main'} sx={{ mb: 4 }}>
            {isConnected ? 'Connected to server' : 'Connecting to server...'}
          </Typography>

          <Box
            component="form"
            onSubmit={(e: React.FormEvent) => {
              e.preventDefault();
              handleJoin();
            }}
            sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}
          >
            <TextField
              fullWidth
              placeholder="Your display name"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError('');
              }}
              inputProps={{ maxLength: 32 }}
              error={!!error}
              helperText={error}
              autoFocus
            />

            <Button
              variant="contained"
              size="large"
              startIcon={<Login />}
              onClick={handleJoin}
              disabled={!username.trim()}
              fullWidth
              sx={{ py: 1.5 }}
            >
              Join Room
            </Button>

            <Button variant="text" onClick={() => router.push('/')}>
              Back to Home
            </Button>
          </Box>
        </Box>
      </motion.div>
    </Container>
  );
}
