'use client';

import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  Avatar,
  Tooltip,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { Menu, Bolt } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';

interface NavbarProps {
  onMenuClick: () => void;
}

export default function Navbar({ onMenuClick }: NavbarProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const username = useAppStore((s) => s.username);

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: 'background.paper',
        color: 'text.primary',
        borderBottom: '1px solid',
        borderColor: 'divider',
        backdropFilter: 'blur(20px)',
      }}
    >
      <Toolbar>
        {isMobile && (
          <IconButton
            edge="start"
            onClick={onMenuClick}
            sx={{ mr: 1 }}
          >
            <Menu />
          </IconButton>
        )}

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <motion.div
            whileHover={{ rotate: 15 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <Avatar
              sx={{
                bgcolor: 'primary.main',
                width: 36,
                height: 36,
              }}
            >
              <Bolt sx={{ fontSize: 20 }} />
            </Avatar>
          </motion.div>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              background: 'linear-gradient(135deg, #0061a4, #9ecaff)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              display: { xs: 'none', sm: 'block' },
            }}
          >
            SwiftDrop
          </Typography>
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        {username && (
          <Tooltip title={username}>
            <Avatar
              sx={{
                bgcolor: 'secondary.main',
                width: 32,
                height: 32,
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              {username.charAt(0).toUpperCase()}
            </Avatar>
          </Tooltip>
        )}
      </Toolbar>
    </AppBar>
  );
}
