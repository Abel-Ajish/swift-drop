'use client';

import { Box, Typography, Button, Container } from '@mui/material';
import { Home, SearchOff } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';

export default function NotFound() {
  const router = useRouter();

  return (
    <Container maxWidth="sm">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            py: 12,
          }}
        >
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <SearchOff sx={{ fontSize: 100, color: 'text.secondary', mb: 2 }} />
          </motion.div>

          <Typography
            variant="h1"
            sx={{
              fontWeight: 900,
              fontSize: '6rem',
              background: 'linear-gradient(135deg, #0061a4, #9ecaff)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              lineHeight: 1,
              mb: 2,
            }}
          >
            404
          </Typography>

          <Typography variant="h5" fontWeight={600} gutterBottom>
            Page Not Found
          </Typography>

          <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 400 }}>
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
          </Typography>

          <Button
            variant="contained"
            size="large"
            startIcon={<Home />}
            onClick={() => router.push('/')}
          >
            Go Home
          </Button>
        </Box>
      </motion.div>
    </Container>
  );
}
