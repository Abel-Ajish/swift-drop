'use client';

import { useMemo } from 'react';
import { Container, Typography, Box, Grid, Paper, Chip } from '@mui/material';
import { History, CheckCircle, Cancel, Speed, FolderOpen } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import { TransferStatus as TS } from '@/types';
import EmptyState from '@/components/ui/EmptyState';
import GlassCard from '@/components/ui/GlassCard';

const container = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} MB`;
  return `${(bytes / 1073741824).toFixed(2)} GB`;
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleString();
}

export default function HistoryPage() {
  const transferHistory = useAppStore((s) => s.transferHistory);

  const stats = useMemo(() => {
    const completed = transferHistory.filter((t) => t.status === TS.Completed);
    const totalSize = completed.reduce((sum, t) => sum + t.totalSize, 0);
    const avgSpeed =
      completed.length > 0
        ? completed.reduce((sum, t) => sum + t.speed, 0) / completed.length
        : 0;
    return {
      total: transferHistory.length,
      completed: completed.length,
      failed: transferHistory.filter(
        (t) => t.status === TS.Failed || t.status === TS.Cancelled
      ).length,
      totalSize,
      avgSpeed,
      totalFiles: completed.reduce((sum, t) => sum + t.files.length, 0),
    };
  }, [transferHistory]);

  if (transferHistory.length === 0) {
    return (
      <Container maxWidth="md">
        <EmptyState
          icon={<History sx={{ fontSize: 64 }} />}
          title="No transfer history"
          description="Your completed transfers will appear here."
        />
      </Container>
    );
  }

  return (
    <Container maxWidth="md">
      <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>
        Transfer History
      </Typography>

      <Grid container spacing={2} sx={{ mb: 4 }}>
        {[
          { label: 'Total Transfers', value: stats.total, icon: <History />, color: 'primary' },
          { label: 'Completed', value: stats.completed, icon: <CheckCircle />, color: 'success' },
          { label: 'Failed', value: stats.failed, icon: <Cancel />, color: 'error' },
          { label: 'Total Size', value: formatSize(stats.totalSize), icon: <FolderOpen />, color: 'secondary' },
        ].map((stat, i) => (
            <Grid size={{ xs: 6, md: 3 }} key={i}>
            <motion.div variants={item} initial="hidden" animate="visible" transition={{ delay: i * 0.1 }}>
              <GlassCard sx={{ textAlign: 'center' }}>
                <Box sx={{ color: `${stat.color}.main`, mb: 1 }}>{stat.icon}</Box>
                <Typography variant="h6" fontWeight={700}>
                  {stat.value}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {stat.label}
                </Typography>
              </GlassCard>
            </motion.div>
          </Grid>
        ))}
      </Grid>

      <motion.div variants={container} initial="hidden" animate="visible">
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {transferHistory.map((transfer) => (
            <motion.div key={transfer.id} variants={item}>
              <Paper sx={{ p: 2, borderRadius: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Typography variant="body2" fontWeight={600}>
                      {transfer.files.map((f) => f.name).join(', ')}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatDate(transfer.startedAt)} · {formatSize(transfer.totalSize)} ·{' '}
                      {transfer.files.length} file{transfer.files.length !== 1 ? 's' : ''}
                    </Typography>
                  </Box>
                  <Chip
                    label={transfer.status}
                    size="small"
                    color={
                      transfer.status === TS.Completed
                        ? 'success'
                        : transfer.status === TS.Failed
                        ? 'error'
                        : 'default'
                    }
                  />
                </Box>
              </Paper>
            </motion.div>
          ))}
        </Box>
      </motion.div>
    </Container>
  );
}
