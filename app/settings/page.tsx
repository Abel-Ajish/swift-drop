'use client';

import { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Switch,
  FormControlLabel,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Slider,
  Button,
  Divider,
  Snackbar,
  Alert,
} from '@mui/material';
import { DarkMode, LightMode, Brightness4, Save, Security, Person } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import GlassCard from '@/components/ui/GlassCard';
import { ThemeMode } from '@/types';

const container = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

export default function SettingsPage() {
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  const username = useAppStore((s) => s.username);
  const setUsername = useAppStore((s) => s.setUsername);
  const [localName, setLocalName] = useState(username);
  const [snackbar, setSnackbar] = useState(false);

  const handleSave = () => {
    setUsername(localName);
    setSnackbar(true);
  };

  return (
    <Container maxWidth="md">
      <motion.div variants={container} initial="hidden" animate="visible">
        <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>
          Settings
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <motion.div variants={item}>
            <GlassCard>
              <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                <Person sx={{ mr: 1, verticalAlign: 'middle' }} />
                Profile
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                <Box
                  component="input"
                  value={localName}
                  onChange={(e) => setLocalName(e.target.value)}
                  maxLength={32}
                  placeholder="Display name"
                  sx={{
                    flex: 1,
                    p: 1.5,
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    color: 'text.primary',
                    fontSize: '1rem',
                    outline: 'none',
                    fontFamily: 'inherit',
                    '&:focus': { borderColor: 'primary.main' },
                  }}
                />
              </Box>
            </GlassCard>
          </motion.div>

          <motion.div variants={item}>
            <GlassCard>
              <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                <DarkMode sx={{ mr: 1, verticalAlign: 'middle' }} />
                Appearance
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                {[
                  { value: ThemeMode.Light, icon: <LightMode />, label: 'Light' },
                  { value: ThemeMode.Dark, icon: <DarkMode />, label: 'Dark' },
                  { value: ThemeMode.System, icon: <Brightness4 />, label: 'System' },
                ].map((opt) => (
                  <Button
                    key={opt.value}
                    variant={theme === opt.value ? 'contained' : 'outlined'}
                    startIcon={opt.icon}
                    onClick={() => setTheme(opt.value)}
                    sx={{ flex: 1 }}
                  >
                    {opt.label}
                  </Button>
                ))}
              </Box>
            </GlassCard>
          </motion.div>

          <motion.div variants={item}>
            <GlassCard>
              <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                <Security sx={{ mr: 1, verticalAlign: 'middle' }} />
                Security & Transfer
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.encryptionEnabled}
                      onChange={(e) => updateSettings({ encryptionEnabled: e.target.checked })}
                    />
                  }
                  label="Enable end-to-end encryption"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.autoAccept}
                      onChange={(e) => updateSettings({ autoAccept: e.target.checked })}
                    />
                  }
                  label="Auto-accept incoming transfers"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.notifications}
                      onChange={(e) => updateSettings({ notifications: e.target.checked })}
                    />
                  }
                  label="Enable notifications"
                />
                <Box>
                  <Typography variant="body2" gutterBottom>
                    Max file size: {(settings.maxFileSize / (1024 * 1024 * 1024)).toFixed(0)} GB
                  </Typography>
                  <Slider
                    value={settings.maxFileSize / (1024 * 1024 * 1024)}
                    onChange={(_, v) =>
                      updateSettings({ maxFileSize: (v as number) * 1024 * 1024 * 1024 })
                    }
                    min={1}
                    max={50}
                    step={1}
                    marks
                    valueLabelDisplay="auto"
                  />
                </Box>
                <FormControl fullWidth>
                  <InputLabel>Language</InputLabel>
                  <Select
                    value={settings.locale}
                    label="Language"
                    onChange={(e) => updateSettings({ locale: e.target.value })}
                  >
                    <MenuItem value="en">English</MenuItem>
                    <MenuItem value="ar">العربية</MenuItem>
                    <MenuItem value="hi">हिन्दी</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </GlassCard>
          </motion.div>

          <motion.div variants={item}>
            <Button
              variant="contained"
              size="large"
              startIcon={<Save />}
              onClick={handleSave}
              fullWidth
              sx={{ py: 1.5 }}
            >
              Save Settings
            </Button>
          </motion.div>
        </Box>
      </motion.div>

      <Snackbar
        open={snackbar}
        autoHideDuration={2000}
        onClose={() => setSnackbar(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setSnackbar(false)} severity="success" variant="filled">
          Settings saved successfully
        </Alert>
      </Snackbar>
    </Container>
  );
}
