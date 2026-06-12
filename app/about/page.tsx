'use client';

import { Container, Typography, Box, Avatar, Link, Grid, Paper } from '@mui/material';
import { Bolt, GitHub, Security, Speed, Devices, FolderOpen, People } from '@mui/icons-material';
import { motion } from 'framer-motion';
import GlassCard from '@/components/ui/GlassCard';

const container = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const techStack = [
  { name: 'Next.js 15', role: 'Framework' },
  { name: 'React 19', role: 'UI Library' },
  { name: 'TypeScript', role: 'Language' },
  { name: 'Material UI 7', role: 'Component Library' },
  { name: 'WebRTC', role: 'P2P Transfers' },
  { name: 'Socket.IO', role: 'Signaling' },
  { name: 'Framer Motion', role: 'Animations' },
  { name: 'Zustand', role: 'State Management' },
  { name: 'Tailwind CSS', role: 'Utility Styles' },
  { name: 'Web Crypto API', role: 'Encryption' },
];

export default function AboutPage() {
  return (
    <Container maxWidth="md">
      <motion.div variants={container} initial="hidden" animate="visible">
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            py: 4,
          }}
        >
          <motion.div variants={item}>
            <Avatar
              sx={{
                width: 80,
                height: 80,
                bgcolor: 'primary.main',
                mb: 2,
              }}
            >
              <Bolt sx={{ fontSize: 48 }} />
            </Avatar>
          </motion.div>

          <motion.div variants={item}>
            <Typography
              variant="h3"
              sx={{
                fontWeight: 800,
                mb: 1,
                background: 'linear-gradient(135deg, #0061a4, #9ecaff)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              SwiftDrop
            </Typography>
          </motion.div>

          <motion.div variants={item}>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 500 }}>
              A fast, secure, peer-to-peer file sharing application that keeps your data private
              with end-to-end encryption.
            </Typography>
          </motion.div>

          <motion.div variants={item}>
            <Box sx={{ display: 'flex', gap: 4, justifyContent: 'center', mb: 6, flexWrap: 'wrap' }}>
              {[
                { icon: <Speed />, value: 'P2P', label: 'Direct Transfer' },
                { icon: <Security />, value: 'E2E', label: 'Encrypted' },
                { icon: <Devices />, value: '3+', label: 'Platforms' },
                { icon: <People />, value: '20', label: 'Max Peers' },
              ].map((stat, i) => (
                <Box key={i} sx={{ textAlign: 'center' }}>
                  <Box sx={{ color: 'primary.main', mb: 0.5 }}>{stat.icon}</Box>
                  <Typography variant="h6" fontWeight={700}>
                    {stat.value}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {stat.label}
                  </Typography>
                </Box>
              ))}
            </Box>
          </motion.div>

          <motion.div variants={item}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2, textAlign: 'left' }}>
              Tech Stack
            </Typography>
          </motion.div>

          <motion.div variants={item} style={{ width: '100%' }}>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                gap: 1.5,
                mb: 4,
              }}
            >
              {techStack.map((tech, i) => (
                <Paper
                  key={i}
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Typography variant="body2" fontWeight={600}>
                    {tech.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {tech.role}
                  </Typography>
                </Paper>
              ))}
            </Box>
          </motion.div>

          <motion.div variants={item}>
            <Typography variant="body2" color="text.secondary">
              Version 1.0.0 · Built with ❤️
            </Typography>
          </motion.div>
        </Box>
      </motion.div>
    </Container>
  );
}
