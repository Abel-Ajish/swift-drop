'use client';

import { Box, Typography, type SxProps, type Theme } from '@mui/material';
import { motion } from 'framer-motion';

interface AnimatedProgressProps {
  value: number;
  color?: string;
  height?: number;
  showLabel?: boolean;
  label?: string;
  sx?: SxProps<Theme>;
}

export default function AnimatedProgress({
  value,
  color,
  height = 8,
  showLabel = false,
  label,
  sx,
}: AnimatedProgressProps) {
  const clampedValue = Math.min(100, Math.max(0, value));

  return (
    <Box sx={{ width: '100%', ...sx }}>
      {showLabel && (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
          <Typography variant="caption" color="text.secondary">
            {label || 'Progress'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {Math.round(clampedValue)}%
          </Typography>
        </Box>
      )}
      <Box
        sx={{
          width: '100%',
          height,
          borderRadius: height / 2,
          bgcolor: 'action.hover',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${clampedValue}%` }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          style={{
            height: '100%',
            borderRadius: height / 2,
            background: color || 'linear-gradient(90deg, #0061a4, #9ecaff)',
            position: 'absolute',
            top: 0,
            left: 0,
          }}
        />
        {clampedValue > 0 && clampedValue < 100 && (
          <motion.div
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '30%',
              height: '100%',
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
              borderRadius: height / 2,
            }}
          />
        )}
      </Box>
    </Box>
  );
}
