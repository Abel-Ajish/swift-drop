'use client';

import { Box, type SxProps, type Theme } from '@mui/material';
import { motion, type MotionProps } from 'framer-motion';
import { forwardRef } from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  sx?: SxProps<Theme>;
  hover?: boolean;
  motionProps?: Partial<MotionProps>;
}

const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ children, sx, hover = true, motionProps }, ref) => {
    return (
      <motion.div
        ref={ref}
        whileHover={hover ? { y: -2, scale: 1.01 } : undefined}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        {...motionProps}
      >
        <Box
          sx={{
            borderRadius: 3,
            p: 3,
            background: (theme) =>
              theme.palette.mode === 'dark'
                ? 'rgba(255, 255, 255, 0.05)'
                : 'rgba(255, 255, 255, 0.7)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid',
            borderColor: (theme) =>
              theme.palette.mode === 'dark'
                ? 'rgba(255, 255, 255, 0.08)'
                : 'rgba(255, 255, 255, 0.3)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            transition: 'all 0.3s ease',
            ...sx,
          }}
        >
          {children}
        </Box>
      </motion.div>
    );
  }
);

GlassCard.displayName = 'GlassCard';
export default GlassCard;
