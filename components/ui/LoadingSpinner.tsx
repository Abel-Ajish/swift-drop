'use client';

import { Box, CircularProgress, Typography, type SxProps, type Theme } from '@mui/material';
import { motion } from 'framer-motion';

interface LoadingSpinnerProps {
  size?: number;
  label?: string;
  fullScreen?: boolean;
  sx?: SxProps<Theme>;
}

export default function LoadingSpinner({
  size = 40,
  label,
  fullScreen = false,
  sx,
}: LoadingSpinnerProps) {
  const content = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        ...sx,
      }}
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      >
        <CircularProgress size={size} thickness={4} />
      </motion.div>
      {label && (
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
      )}
    </Box>
  );

  if (fullScreen) {
    return (
      <Box
        sx={{
          position: 'fixed',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'background.default',
          zIndex: (theme) => theme.zIndex.modal,
        }}
      >
        {content}
      </Box>
    );
  }

  return content;
}
