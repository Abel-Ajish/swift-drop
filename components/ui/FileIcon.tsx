'use client';

import { Avatar, type SxProps, type Theme } from '@mui/material';
import {
  Image,
  VideoFile,
  AudioFile,
  PictureAsPdf,
  Description,
  FolderZip,
  Code,
  InsertDriveFile,
} from '@mui/icons-material';

interface FileIconProps {
  mimeType: string;
  size?: number;
  sx?: SxProps<Theme>;
}

function getIconAndColor(mimeType: string): { icon: React.ReactNode; color: string } {
  if (mimeType.startsWith('image/'))
    return { icon: <Image />, color: '#e91e63' };
  if (mimeType.startsWith('video/'))
    return { icon: <VideoFile />, color: '#9c27b0' };
  if (mimeType.startsWith('audio/'))
    return { icon: <AudioFile />, color: '#ff9800' };
  if (mimeType === 'application/pdf')
    return { icon: <PictureAsPdf />, color: '#f44336' };
  if (
    mimeType.includes('zip') ||
    mimeType.includes('rar') ||
    mimeType.includes('7z') ||
    mimeType.includes('tar')
  )
    return { icon: <FolderZip />, color: '#795548' };
  if (
    mimeType.includes('json') ||
    mimeType.includes('javascript') ||
    mimeType.includes('typescript') ||
    mimeType.includes('html') ||
    mimeType.includes('css')
  )
    return { icon: <Code />, color: '#607d8b' };
  if (mimeType.startsWith('text/'))
    return { icon: <Description />, color: '#2196f3' };
  return { icon: <InsertDriveFile />, color: '#9e9e9e' };
}

export default function FileIcon({ mimeType, size = 40, sx }: FileIconProps) {
  const { icon, color } = getIconAndColor(mimeType);

  return (
    <Avatar
      sx={{
        width: size,
        height: size,
        bgcolor: `${color}20`,
        color,
        ...sx,
      }}
    >
      {icon}
    </Avatar>
  );
}
