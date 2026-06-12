'use client';

import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Box,
  Typography,
  Divider,
  Avatar,
  useTheme,
} from '@mui/material';
import {
  Home,
  History,
  Settings,
  Info,
  Bolt,
  DarkMode,
  LightMode,
  Brightness4,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useRouter, usePathname } from 'next/navigation';
import { useAppStore } from '@/store/useAppStore';
import { ThemeMode } from '@/types';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  width: number;
  permanent: boolean;
}

const navItems = [
  { label: 'Home', path: '/', icon: <Home /> },
  { label: 'History', path: '/history', icon: <History /> },
  { label: 'Settings', path: '/settings', icon: <Settings /> },
  { label: 'About', path: '/about', icon: <Info /> },
];

const themeOptions: { value: ThemeMode; icon: React.ReactNode; label: string }[] = [
  { value: ThemeMode.Light, icon: <LightMode />, label: 'Light' },
  { value: ThemeMode.Dark, icon: <DarkMode />, label: 'Dark' },
  { value: ThemeMode.System, icon: <Brightness4 />, label: 'System' },
];

export default function Sidebar({ open, onClose, width, permanent }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const muiTheme = useTheme();
  const currentTheme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);

  const handleNavigate = (path: string) => {
    router.push(path);
    if (!permanent) onClose();
  };

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Toolbar sx={{ px: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
            <Bolt sx={{ fontSize: 18 }} />
          </Avatar>
          <Typography variant="subtitle1" fontWeight={700}>
            SwiftDrop
          </Typography>
        </Box>
      </Toolbar>

      <Divider />

      <List sx={{ flex: 1, px: 1, py: 1 }}>
        {navItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => handleNavigate(item.path)}
                selected={isActive}
                sx={{
                  borderRadius: 2,
                  '&.Mui-selected': {
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    '&:hover': { bgcolor: 'primary.dark' },
                    '& .MuiListItemIcon-root': { color: 'primary.contrastText' },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider />

      <Box sx={{ px: 2, py: 2 }}>
        <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
          Theme
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {themeOptions.map((opt) => (
            <motion.div key={opt.value} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
              <Avatar
                onClick={() => setTheme(opt.value)}
                sx={{
                  width: 36,
                  height: 36,
                  cursor: 'pointer',
                  bgcolor: currentTheme === opt.value ? 'primary.main' : 'action.hover',
                  color: currentTheme === opt.value ? 'primary.contrastText' : 'text.secondary',
                  border: currentTheme === opt.value ? 2 : 0,
                  borderColor: 'primary.main',
                  transition: 'all 0.2s',
                }}
              >
                {opt.icon}
              </Avatar>
            </motion.div>
          ))}
        </Box>
      </Box>
    </Box>
  );

  if (permanent) {
    return (
      <Drawer
        variant="permanent"
        sx={{
          width,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width,
            boxSizing: 'border-box',
            borderRight: '1px solid',
            borderColor: 'divider',
          },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    );
  }

  return (
    <Drawer
      variant="temporary"
      open={open}
      onClose={onClose}
      sx={{
        '& .MuiDrawer-paper': {
          width,
          boxSizing: 'border-box',
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
}
