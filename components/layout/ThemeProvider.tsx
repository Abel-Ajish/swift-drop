'use client';

import { useMemo, type ReactNode } from 'react';
import { ThemeProvider as MuiThemeProvider, CssBaseline } from '@mui/material';
import { createTheme } from '@mui/material/styles';
import { useAppStore } from '@/store/useAppStore';
import { ThemeMode } from '@/types';

function getDesignTokens(mode: 'light' | 'dark') {
  return {
    palette: {
      mode,
      primary: {
        main: mode === 'light' ? '#0061a4' : '#9ecaff',
        light: mode === 'light' ? '#d1e4ff' : '#00497d',
        dark: mode === 'light' ? '#003258' : '#d1e4ff',
        contrastText: mode === 'light' ? '#ffffff' : '#003258',
      },
      secondary: {
        main: mode === 'light' ? '#535f70' : '#bbc7db',
        light: mode === 'light' ? '#d7e3f7' : '#3b4858',
        dark: mode === 'light' ? '#3b4858' : '#d7e3f7',
        contrastText: mode === 'light' ? '#ffffff' : '#1a1c20',
      },
      background: {
        default: mode === 'light' ? '#fdfcff' : '#1a1c20',
        paper: mode === 'light' ? '#eceef4' : '#1e2024',
      },
      error: {
        main: mode === 'light' ? '#ba1a1a' : '#ffb4ab',
        contrastText: mode === 'light' ? '#ffffff' : '#690005',
      },
      text: {
        primary: mode === 'light' ? '#1a1c20' : '#e1e2e8',
        secondary: mode === 'light' ? '#43474e' : '#c3c6cf',
      },
    },
    typography: {
      fontFamily: "'Roboto', 'system-ui', sans-serif",
      h1: { fontWeight: 700 },
      h2: { fontWeight: 700 },
      h3: { fontWeight: 600 },
      h4: { fontWeight: 600 },
      h5: { fontWeight: 500 },
      h6: { fontWeight: 500 },
    },
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            borderRadius: 20,
            fontWeight: 600,
            padding: '8px 24px',
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 16,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: 16,
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 20,
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 8,
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backdropFilter: 'blur(20px)',
          },
        },
      },
    },
  };
}

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const themeMode = useAppStore((s) => s.theme);

  const resolvedMode = useMemo(() => {
    if (themeMode === ThemeMode.System) {
      if (typeof window === 'undefined') return 'light';
      return window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    }
    return themeMode === ThemeMode.Dark ? 'dark' : 'light';
  }, [themeMode]);

  const theme = useMemo(() => createTheme(getDesignTokens(resolvedMode)), [resolvedMode]);

  return (
    <MuiThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </MuiThemeProvider>
  );
}
