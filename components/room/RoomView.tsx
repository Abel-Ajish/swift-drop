'use client';

import { useState } from 'react';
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
import { useAppStore } from '@/store/useAppStore';
import PeerGrid from './PeerGrid';
import ChatPanel from '@/components/chat/ChatPanel';
import Whiteboard from '@/components/whiteboard/Whiteboard';
import SharedNotes from '@/components/notes/SharedNotes';
import TransferList from '@/components/transfer/TransferList';
import FileSelector from '@/components/transfer/FileSelector';

interface RoomViewProps {
  roomId: string;
  onLeave?: () => void;
}

export default function RoomView({ roomId, onLeave }: RoomViewProps) {
  const [tab, setTab] = useState(0);
  const peers = useAppStore((s) => s.peers);
  const messages = useAppStore((s) => s.messages);

  const tabs = [
    { label: 'Send', icon: <Settings /> },
    { label: 'Peers', icon: <People />, badge: peers.length },
    { label: 'Transfers', icon: <Settings /> },
    { label: 'Chat', icon: <Chat />, badge: messages.length },
    { label: 'Whiteboard', icon: <Draw /> },
    { label: 'Notes', icon: <Note /> },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 2 }}>
        <Tooltip title="Leave room">
          <IconButton onClick={onLeave}>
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

      <Box sx={{ flex: 1, overflow: tab === 4 ? 'hidden' : 'auto', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            style={{ height: tab === 4 ? '100%' : 'auto', flex: tab === 4 ? 1 : undefined }}
          >
            {tab === 0 && <FileSelector roomId={roomId} />}
            {tab === 1 && <PeerGrid />}
            {tab === 2 && <TransferList />}
            {tab === 3 && <ChatPanel roomId={roomId} />}
            {tab === 4 && <Whiteboard roomId={roomId} />}
            {tab === 5 && <SharedNotes roomId={roomId} />}
          </motion.div>
        </AnimatePresence>
      </Box>
    </Box>
  );
}
