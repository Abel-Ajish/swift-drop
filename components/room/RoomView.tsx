'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Tabs,
  Tab,
  Typography,
  IconButton,
  Tooltip,
  Badge,
} from '@mui/material';
import {
  People,
  Chat,
  Draw,
  Note,
  Settings,
  ArrowBack,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/useAppStore';
import PeerGrid from './PeerGrid';
import ChatPanel from '@/components/chat/ChatPanel';
import Whiteboard from '@/components/whiteboard/Whiteboard';
import SharedNotes from '@/components/notes/SharedNotes';
import TransferList from '@/components/transfer/TransferList';

interface RoomViewProps {
  roomId: string;
}

export default function RoomView({ roomId }: RoomViewProps) {
  const [tab, setTab] = useState(0);
  const router = useRouter();
  const peers = useAppStore((s) => s.peers);
  const messages = useAppStore((s) => s.messages);

  const tabs = [
    { label: 'Peers', icon: <People /> },
    { label: 'Transfers', icon: <Settings /> },
    { label: 'Chat', icon: <Chat />, badge: messages.length },
    { label: 'Whiteboard', icon: <Draw /> },
    { label: 'Notes', icon: <Note /> },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 2 }}>
        <Tooltip title="Leave room">
          <IconButton onClick={() => router.push('/')}>
            <ArrowBack />
          </IconButton>
        </Tooltip>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" fontWeight={600}>
            Room: {roomId}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {peers.length} peer{peers.length !== 1 ? 's' : ''} connected
          </Typography>
        </Box>
      </Box>

      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{
          mb: 2,
          '& .MuiTab-root': { minHeight: 48 },
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        {tabs.map((t, i) => (
          <Tab
            key={i}
            icon={
              t.badge ? (
                <Badge badgeContent={t.badge} color="primary" max={99}>
                  {t.icon}
                </Badge>
              ) : (
                t.icon
              )
            }
            label={t.label}
            iconPosition="start"
          />
        ))}
      </Tabs>

      <Box sx={{ flex: 1, overflow: 'auto' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            style={{ height: '100%' }}
          >
            {tab === 0 && <PeerGrid />}
            {tab === 1 && <TransferList />}
            {tab === 2 && <ChatPanel roomId={roomId} />}
            {tab === 3 && <Whiteboard roomId={roomId} />}
            {tab === 4 && <SharedNotes roomId={roomId} />}
          </motion.div>
        </AnimatePresence>
      </Box>
    </Box>
  );
}
