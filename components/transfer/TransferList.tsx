'use client';

import { Box, Typography, Tabs, Tab } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, HourglassEmpty, Cancel } from '@mui/icons-material';
import { useState } from 'react';
import { useFileTransfer } from '@/hooks/useFileTransfer';
import { TransferStatus as TS } from '@/types';
import TransferProgress from './TransferProgress';
import EmptyState from '@/components/ui/EmptyState';

export default function TransferList() {
  const [tab, setTab] = useState(0);
  const { transfers, cancelTransfer } = useFileTransfer();

  const activeTransfers = transfers.filter(
    (t) =>
      t.status === TS.Transferring ||
      t.status === TS.Pending ||
      t.status === TS.Negotiating ||
      t.status === TS.Paused
  );

  const completedTransfers = transfers.filter((t) => t.status === TS.Completed);
  const failedTransfers = transfers.filter(
    (t) => t.status === TS.Failed || t.status === TS.Cancelled
  );

  const currentList = tab === 0 ? activeTransfers : tab === 1 ? completedTransfers : failedTransfers;

  return (
    <Box>
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab
          icon={<HourglassEmpty />}
          iconPosition="start"
          label={`Active (${activeTransfers.length})`}
        />
        <Tab
          icon={<CheckCircle />}
          iconPosition="start"
          label={`Completed (${completedTransfers.length})`}
        />
        <Tab
          icon={<Cancel />}
          iconPosition="start"
          label={`Failed (${failedTransfers.length})`}
        />
      </Tabs>

      {currentList.length === 0 ? (
        <EmptyState
          icon={
            tab === 0 ? (
              <HourglassEmpty sx={{ fontSize: 64 }} />
            ) : tab === 1 ? (
              <CheckCircle sx={{ fontSize: 64 }} />
            ) : (
              <Cancel sx={{ fontSize: 64 }} />
            )
          }
          title={tab === 0 ? 'No active transfers' : tab === 1 ? 'No completed transfers' : 'No failed transfers'}
          description={
            tab === 0
              ? 'Select a peer and send files to start a transfer.'
              : tab === 1
              ? 'Completed transfers will appear here.'
              : 'Failed or cancelled transfers will appear here.'
          }
        />
      ) : (
        <AnimatePresence>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {currentList.map((transfer) => (
              <TransferProgress
                key={transfer.id}
                transfer={transfer}
                onCancel={
                  transfer.status === TS.Transferring || transfer.status === TS.Paused
                    ? () => cancelTransfer(transfer.id)
                    : undefined
                }
              />
            ))}
          </Box>
        </AnimatePresence>
      )}
    </Box>
  );
}
