'use client';

import { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Container,
  Grid,
  TextField,
  Avatar,
} from '@mui/material';
import {
  Bolt,
  Security,
  Speed,
  Devices,
  QrCode,
  FolderOpen,
  People,
  Lock,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import CreateRoomDialog from '@/components/room/CreateRoomDialog';
import JoinRoomDialog from '@/components/room/JoinRoomDialog';
import GlassCard from '@/components/ui/GlassCard';

const features = [
  { icon: <Speed />, title: 'Lightning Fast', description: 'Direct P2P transfers with no server bottleneck' },
  { icon: <Security />, title: 'End-to-End Encrypted', description: 'AES-256-GCM encryption for all transfers' },
  { icon: <Devices />, title: 'Cross-Platform', description: 'Works on desktop, mobile, and tablet' },
  { icon: <FolderOpen />, title: 'Any File Type', description: 'Send images, videos, documents, and more' },
  { icon: <People />, title: 'Multi-Peer', description: 'Connect with up to 20 devices at once' },
  { icon: <Lock />, title: 'Zero-Knowledge', description: 'Files never touch our servers' },
];

const container = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function HomePage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);

  return (
    <Container maxWidth="lg">
      <motion.div variants={container} initial="hidden" animate="visible">
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            py: { xs: 4, md: 8 },
          }}
        >
          <motion.div variants={item}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                mb: 2,
                px: 2,
                py: 0.5,
                borderRadius: 20,
                bgcolor: 'primary.container',
                color: 'primary.on-container',
              }}
            >
              <Bolt sx={{ fontSize: 16 }} />
              <Typography variant="caption" fontWeight={600}>
                P2P File Transfer
              </Typography>
            </Box>
          </motion.div>

          <motion.div variants={item}>
            <Typography
              variant="h2"
              sx={{
                fontWeight: 800,
                mb: 2,
                background: 'linear-gradient(135deg, #0061a4, #9ecaff)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontSize: { xs: '2.2rem', md: '3.5rem' },
              }}
            >
              SwiftDrop
            </Typography>
          </motion.div>

          <motion.div variants={item}>
            <Typography
              variant="h5"
              color="text.secondary"
              sx={{ mb: 4, maxWidth: 600, fontWeight: 300 }}
            >
              Share files instantly between devices. No cloud, no limits, no compromise on privacy.
            </Typography>
          </motion.div>

          <motion.div variants={item}>
            <Box sx={{ display: 'flex', gap: 2, mb: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<QrCode />}
                onClick={() => setCreateOpen(true)}
                sx={{ px: 4, py: 1.5 }}
              >
                Create Room
              </Button>
              <Button
                variant="outlined"
                size="large"
                onClick={() => setJoinOpen(true)}
                sx={{ px: 4, py: 1.5 }}
              >
                Join Room
              </Button>
            </Box>
          </motion.div>

          <motion.div variants={item}>
            <Box
              sx={{
                width: '100%',
                maxWidth: 500,
                height: 200,
                borderRadius: 4,
                bgcolor: 'action.hover',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid',
                borderColor: 'divider',
                mb: 8,
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <motion.div
                animate={{
                  y: [0, -10, 0],
                }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Box sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
                  <Avatar sx={{ width: 56, height: 56, bgcolor: 'primary.main' }}>
                    <Devices />
                  </Avatar>
                  <Bolt sx={{ fontSize: 32, color: 'primary.main' }} />
                  <Avatar sx={{ width: 56, height: 56, bgcolor: 'secondary.main' }}>
                    <Devices />
                  </Avatar>
                </Box>
              </motion.div>
            </Box>
          </motion.div>

          <motion.div variants={item}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 4 }}>
              Why SwiftDrop?
            </Typography>
          </motion.div>

          <Grid container spacing={3} sx={{ maxWidth: 900 }}>
            {features.map((feature, i) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={i}>
                <motion.div variants={item}>
                  <GlassCard sx={{ height: '100%', textAlign: 'center' }}>
                    <Avatar
                      sx={{
                        bgcolor: 'primary.container',
                        color: 'primary.on-container',
                        mx: 'auto',
                        mb: 2,
                      }}
                    >
                      {feature.icon}
                    </Avatar>
                    <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                      {feature.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {feature.description}
                    </Typography>
                  </GlassCard>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </Box>
      </motion.div>

      <CreateRoomDialog open={createOpen} onClose={() => setCreateOpen(false)} />
      <JoinRoomDialog open={joinOpen} onClose={() => setJoinOpen(false)} />
    </Container>
  );
}
