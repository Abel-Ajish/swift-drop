'use client';

import { useState, useRef, useCallback } from 'react';
import { Box, Typography, Button, IconButton, List, ListItem, ListItemText, ListItemIcon, Chip } from '@mui/material';
import { CloudUpload, Close, InsertDriveFile, Folder } from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import FileIcon from '@/components/ui/FileIcon';
import AnimatedProgress from '@/components/ui/AnimatedProgress';

interface SelectedFile {
  file: File;
  id: string;
}

interface FileSelectorProps {
  onFilesSelected: (files: File[]) => void;
}

export default function FileSelector({ onFilesSelected }: FileSelectorProps) {
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((fileList: FileList | null) => {
    if (!fileList) return;
    const newFiles: SelectedFile[] = Array.from(fileList).map((file) => ({
      file,
      id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
    }));
    setSelectedFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const removeFile = (id: string) => {
    setSelectedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      addFiles(e.dataTransfer.files);
    },
    [addFiles]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => setIsDragOver(false);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} MB`;
    return `${(bytes / 1073741824).toFixed(2)} GB`;
  };

  const totalSize = selectedFiles.reduce((sum, f) => sum + f.file.size, 0);

  return (
    <Box>
      <input
        ref={inputRef}
        type="file"
        multiple
        hidden
        onChange={(e) => {
          addFiles(e.target.files);
          if (inputRef.current) inputRef.current.value = '';
        }}
      />
      <input
        ref={folderInputRef}
        type="file"
        // @ts-expect-error webkitdirectory
        webkitdirectory=""
        hidden
        onChange={(e) => {
          addFiles(e.target.files);
          if (folderInputRef.current) folderInputRef.current.value = '';
        }}
      />

      <motion.div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        animate={{
          borderColor: isDragOver ? '#0061a4' : 'rgba(0,0,0,0.12)',
        }}
        style={{
          border: '2px dashed',
          borderRadius: 16,
          padding: '32px',
          textAlign: 'center',
          cursor: 'pointer',
          transition: 'all 0.2s',
          backgroundColor: isDragOver ? 'rgba(0,97,164,0.05)' : 'transparent',
        }}
        onClick={() => inputRef.current?.click()}
      >
        <motion.div
          animate={{ y: isDragOver ? -8 : 0 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          <CloudUpload sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
        </motion.div>
        <Typography variant="h6" gutterBottom>
          Drop files here
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          or click to browse files
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
          <Button
            variant="outlined"
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              inputRef.current?.click();
            }}
          >
            Select Files
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<Folder />}
            onClick={(e) => {
              e.stopPropagation();
              folderInputRef.current?.click();
            }}
          >
            Select Folder
          </Button>
        </Box>
      </motion.div>

      <AnimatePresence>
        {selectedFiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Box sx={{ mt: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="subtitle2">
                  {selectedFiles.length} file{selectedFiles.length !== 1 ? 's' : ''} selected
                </Typography>
                <Chip label={formatSize(totalSize)} size="small" />
              </Box>
              <List dense sx={{ maxHeight: 200, overflow: 'auto' }}>
                {selectedFiles.map((sf) => (
                  <ListItem
                    key={sf.id}
                    secondaryAction={
                      <IconButton edge="end" size="small" onClick={() => removeFile(sf.id)}>
                        <Close fontSize="small" />
                      </IconButton>
                    }
                  >
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <FileIcon mimeType={sf.file.type} size={28} />
                    </ListItemIcon>
                    <ListItemText
                      primary={sf.file.name}
                      secondary={formatSize(sf.file.size)}
                      primaryTypographyProps={{ noWrap: true, variant: 'body2' }}
                      secondaryTypographyProps={{ variant: 'caption' }}
                    />
                  </ListItem>
                ))}
              </List>
              <Button
                variant="contained"
                fullWidth
                sx={{ mt: 2 }}
                onClick={() => {
                  onFilesSelected(selectedFiles.map((sf) => sf.file));
                  setSelectedFiles([]);
                }}
              >
                Send {selectedFiles.length} file{selectedFiles.length !== 1 ? 's' : ''}
              </Button>
            </Box>
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  );
}
