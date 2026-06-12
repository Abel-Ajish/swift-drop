'use client';

import { Box, Typography, Chip, IconButton, Tooltip } from '@mui/material';
import { Send, Wifi, WifiOff, Star } from '@mui/icons-material';
import { motion } from 'framer-motion';
import GlassCard from '@/components/ui/GlassCard';
import DeviceIcon from '@/components/ui/DeviceIcon';
import type { Peer } from '@/types';

interface PeerCardProps {
  peer: Peer;
  isMe: boolean;
}

export default function PeerCard({ peer, isMe }: PeerCardProps) {
  return (
    <GlassCard
      sx={{
        opacity: peer.isConnected ? 1 : 0.6,
        position: 'relative',
        overflow: 'visible',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <DeviceIcon deviceType={peer.deviceInfo.type} size={48} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="subtitle1" fontWeight={600} noWrap>
              {peer.deviceInfo.name}
            </Typography>
            {peer.isOwner && (
              <Star sx={{ fontSize: 16, color: 'warning.main' }} />
            )}
            {isMe && (
              <Chip label="You" size="small" color="primary" variant="outlined" />
            )}
          </Box>
          <Typography variant="caption" color="text.secondary">
            {peer.deviceInfo.os} &middot; {peer.deviceInfo.browser}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
            {peer.isConnected ? (
              <Wifi sx={{ fontSize: 14, color: 'success.main' }} />
            ) : (
              <WifiOff sx={{ fontSize: 14, color: 'error.main' }} />
            )}
            <Typography variant="caption" color={peer.isConnected ? 'success.main' : 'error.main'}>
              {peer.isConnected ? 'Connected' : 'Disconnected'}
            </Typography>
          </Box>
        </Box>
        {!isMe && peer.isConnected && (
          <Tooltip title="Send files">
            <IconButton color="primary" size="small">
              <Send />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    </GlassCard>
  );
}
