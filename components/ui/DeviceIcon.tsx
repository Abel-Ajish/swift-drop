'use client';

import { Avatar, type SxProps, type Theme } from '@mui/material';
import { DesktopWindows, PhoneAndroid, Tablet, Devices } from '@mui/icons-material';
import type { DeviceInfo } from '@/types';

interface DeviceIconProps {
  deviceType: DeviceInfo['type'];
  size?: number;
  sx?: SxProps<Theme>;
}

const iconMap: Record<DeviceInfo['type'], React.ReactNode> = {
  desktop: <DesktopWindows />,
  mobile: <PhoneAndroid />,
  tablet: <Tablet />,
};

const colorMap: Record<DeviceInfo['type'], string> = {
  desktop: '#0061a4',
  mobile: '#2e7d32',
  tablet: '#ed6c02',
};

export default function DeviceIcon({ deviceType, size = 40, sx }: DeviceIconProps) {
  return (
    <Avatar
      sx={{
        width: size,
        height: size,
        bgcolor: colorMap[deviceType] || '#666',
        ...sx,
      }}
    >
      {iconMap[deviceType] || <Devices />}
    </Avatar>
  );
}
