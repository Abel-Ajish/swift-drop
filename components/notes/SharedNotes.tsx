'use client';

import { useState, useCallback, useEffect } from 'react';
import { Box, Typography, Tabs, Tab, IconButton, Tooltip } from '@mui/material';
import { Edit, Visibility, ContentCopy } from '@mui/icons-material';
import { motion } from 'framer-motion';
import GlassCard from '@/components/ui/GlassCard';

interface SharedNotesProps {
  roomId: string;
}

export default function SharedNotes({ roomId }: SharedNotesProps) {
  const [content, setContent] = useState('# Shared Notes\n\nStart typing here...\n\n');
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');
  const [lastEdited, setLastEdited] = useState<string>('You');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
    } catch {}
  };

  const simpleMarkdown = (text: string) => {
    return text
      .replace(/^### (.+)$/gm, '<h3 style="font-size:1.1rem;font-weight:600;margin:8px 0 4px">$1</h3>')
      .replace(/^## (.+)$/gm, '<h2 style="font-size:1.25rem;font-weight:600;margin:12px 0 6px">$1</h2>')
      .replace(/^# (.+)$/gm, '<h1 style="font-size:1.5rem;font-weight:700;margin:16px 0 8px">$1</h1>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code style="background:rgba(0,0,0,0.06);padding:2px 6px;border-radius:4px;font-size:0.9em">$1</code>')
      .replace(/^- (.+)$/gm, '<li style="margin-left:20px;margin-bottom:2px">$1</li>')
      .replace(/\n/g, '<br />');
  };

  return (
    <GlassCard sx={{ display: 'flex', flexDirection: 'column', height: '100%', p: 0 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          p: 1,
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Tabs
          value={viewMode === 'edit' ? 0 : 1}
          onChange={(_, v) => setViewMode(v === 0 ? 'edit' : 'preview')}
          sx={{ minHeight: 36 }}
        >
          <Tab icon={<Edit />} iconPosition="start" label="Edit" sx={{ minHeight: 36, py: 0 }} />
          <Tab icon={<Visibility />} iconPosition="start" label="Preview" sx={{ minHeight: 36, py: 0 }} />
        </Tabs>
        <Box sx={{ flex: 1 }} />
        <Tooltip title="Copy to clipboard">
          <IconButton size="small" onClick={handleCopy}>
            <ContentCopy fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {viewMode === 'edit' ? (
          <Box
            component="textarea"
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setLastEdited('You');
            }}
            sx={{
              width: '100%',
              height: '100%',
              border: 'none',
              outline: 'none',
              resize: 'none',
              p: 2,
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.9rem',
              lineHeight: 1.6,
              bgcolor: 'transparent',
              color: 'text.primary',
            }}
          />
        ) : (
          <Box
            sx={{ p: 2, fontSize: '0.9rem', lineHeight: 1.6 }}
            dangerouslySetInnerHTML={{ __html: simpleMarkdown(content) }}
          />
        )}
      </Box>

      <Box
        sx={{
          p: 1,
          borderTop: 1,
          borderColor: 'divider',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Typography variant="caption" color="text.secondary">
          Last edited by {lastEdited}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {content.length} characters
        </Typography>
      </Box>
    </GlassCard>
  );
}
