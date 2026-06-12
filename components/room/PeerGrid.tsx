'use client';

import { Box, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import { PeopleOutline } from '@mui/icons-material';
import { useAppStore } from '@/store/useAppStore';
import PeerCard from './PeerCard';
import EmptyState from '@/components/ui/EmptyState';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function PeerGrid() {
  const peers = useAppStore((s) => s.peers);
  const myPeerId = useAppStore((s) => s.myPeerId);

  if (peers.length === 0) {
    return (
      <EmptyState
        icon={<PeopleOutline sx={{ fontSize: 64 }} />}
        title="No peers connected"
        description="Share the room code with others to start transferring files."
      />
    );
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible">
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(auto-fill, minmax(250px, 1fr))',
            sm: 'repeat(auto-fill, minmax(280px, 1fr))',
          },
          gap: 2,
        }}
      >
        {peers.map((peer) => (
          <motion.div key={peer.id} variants={itemVariants}>
            <PeerCard peer={peer} isMe={peer.id === myPeerId} />
          </motion.div>
        ))}
      </Box>
    </motion.div>
  );
}
