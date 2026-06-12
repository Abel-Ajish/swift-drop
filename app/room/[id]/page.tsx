'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Box, Typography, Button, Container, TextField } from '@mui/material';
import { motion } from 'framer-motion';
import { Login } from '@mui/icons-material';
import RoomView from '@/components/room/RoomView';
import { useAppStore } from '@/store/useAppStore';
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

  useEffect(() => {
    if (currentRoom?.id === roomId) {
      setJoined(true);
    }
  }, [currentRoom, roomId]);

  const handleJoin = () => {
    const name = username.trim();
    if (!name) {
      setError('Please enter your name');
      return;
    }
    const peerId = generateId();
    const room: Room = {
      id: roomId,
      name: `Room ${roomId}`,
      createdAt: Date.now(),
      ownerId: '',
      users: [],
      maxUsers: MAX_ROOM_USERS,
      mode: 'p2p',
      settings: {
        allowChat: true,
        allowWhiteboard: true,
        allowNotes: true,
        autoAcceptTransfers: false,
      },
    };
    setCurrentRoom(room);
    setJoined(true);
  };

  if (joined && currentRoom) {
    return (
      <Container maxWidth="xl">
        <RoomView roomId={roomId} />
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
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
            Room ID: <strong>{roomId}</strong>
          </Typography>

          <Box
            component="form"
            onSubmit={(e: React.FormEvent) => {
              e.preventDefault();
              handleJoin();
            }}
            sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                p: 1.5,
                borderRadius: 2,
                bgcolor: 'action.hover',
                fontFamily: 'monospace',
                fontSize: '1.2rem',
                letterSpacing: '0.1em',
                justifyContent: 'center',
              }}
            >
              {roomId}
            </Box>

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
