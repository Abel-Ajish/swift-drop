import { createTheme, type ThemeOptions } from '@mui/material/styles';

const md3LightPalette = {
  primary: { main: '#0061a4', light: '#3a8fd6', dark: '#00487d', contrastText: '#ffffff' },
  secondary: { main: '#535f70', light: '#7e8a9b', dark: '#2a3645', contrastText: '#ffffff' },
  error: { main: '#ba1a1a', light: '#de4242', dark: '#8c1010', contrastText: '#ffffff' },
  warning: { main: '#7c5800', light: '#ab7d20', dark: '#5a3f00', contrastText: '#ffffff' },
  info: { main: '#0061a4', light: '#3a8fd6', dark: '#00487d', contrastText: '#ffffff' },
  success: { main: '#386a20', light: '#5f9437', dark: '#264b12', contrastText: '#ffffff' },
  background: { default: '#fdfcff', paper: '#eceef4' },
  text: { primary: '#1a1c20', secondary: '#43474e', disabled: '#73777f' },
  divider: '#c3c6cf',
  action: {
    active: '#0061a4',
    hover: 'rgba(0, 97, 164, 0.08)',
    selected: 'rgba(0, 97, 164, 0.12)',
    disabled: 'rgba(26, 28, 32, 0.38)',
    disabledBackground: 'rgba(26, 28, 32, 0.12)',
    focus: 'rgba(0, 97, 164, 0.12)',
  },
};

const md3DarkPalette = {
  primary: { main: '#9ecaff', light: '#c4e0ff', dark: '#5a9ad9', contrastText: '#003258' },
  secondary: { main: '#bbc7db', light: '#dde7f5', dark: '#8e9aad', contrastText: '#1a1c20' },
  error: { main: '#ffb4ab', light: '#ffdad6', dark: '#d98a80', contrastText: '#690005' },
  warning: { main: '#f5bf48', light: '#ffe082', dark: '#c49a00', contrastText: '#3e2e00' },
  info: { main: '#9ecaff', light: '#c4e0ff', dark: '#5a9ad9', contrastText: '#003258' },
  success: { main: '#a4d88c', light: '#c8f0b0', dark: '#7ab560', contrastText: '#0a1f00' },
  background: { default: '#1a1c20', paper: '#1e2024' },
  text: { primary: '#e1e2e8', secondary: '#c3c6cf', disabled: '#8d9199' },
  divider: '#43474e',
  action: {
    active: '#9ecaff',
    hover: 'rgba(158, 202, 255, 0.08)',
    selected: 'rgba(158, 202, 255, 0.12)',
    disabled: 'rgba(225, 226, 232, 0.38)',
    disabledBackground: 'rgba(225, 226, 232, 0.12)',
    focus: 'rgba(158, 202, 255, 0.12)',
  },
};

const typography: ThemeOptions['typography'] = {
  fontFamily: "'Roboto', 'system-ui', -apple-system, sans-serif",
  h1: { fontSize: '2.5rem', fontWeight: 500, lineHeight: 1.2, letterSpacing: '-0.01562em' },
  h2: { fontSize: '2rem', fontWeight: 500, lineHeight: 1.25, letterSpacing: '-0.00833em' },
  h3: { fontSize: '1.75rem', fontWeight: 500, lineHeight: 1.3 },
  h4: { fontSize: '1.5rem', fontWeight: 500, lineHeight: 1.35, letterSpacing: '0.00735em' },
  h5: { fontSize: '1.25rem', fontWeight: 500, lineHeight: 1.4 },
  h6: { fontSize: '1rem', fontWeight: 500, lineHeight: 1.5 },
  subtitle1: { fontSize: '1rem', fontWeight: 400, lineHeight: 1.5, letterSpacing: '0.00938em' },
  subtitle2: { fontSize: '0.875rem', fontWeight: 500, lineHeight: 1.5, letterSpacing: '0.00714em' },
  body1: { fontSize: '1rem', fontWeight: 400, lineHeight: 1.5, letterSpacing: '0.00938em' },
  body2: { fontSize: '0.875rem', fontWeight: 400, lineHeight: 1.43, letterSpacing: '0.01071em' },
  button: { fontSize: '0.875rem', fontWeight: 500, lineHeight: 1.75, letterSpacing: '0.02857em', textTransform: 'none' as const },
  caption: { fontSize: '0.75rem', fontWeight: 400, lineHeight: 1.66, letterSpacing: '0.03333em' },
  overline: { fontSize: '0.625rem', fontWeight: 500, lineHeight: 2.66, letterSpacing: '0.08333em', textTransform: 'uppercase' as const },
};

function getElevationShadows(isDark: boolean): ThemeOptions['shadows'] {
  const base = isDark ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.15)';
  const ambient = isDark ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.3)';
  return [
    'none',
    `0 1px 2px ${ambient}, 0 1px 3px 1px ${base}`,
    `0 1px 2px ${ambient}, 0 2px 6px 2px ${base}`,
    `0 4px 8px 3px ${base}, 0 1px 3px ${ambient}`,
    `0 6px 10px 4px ${base}, 0 2px 3px ${ambient}`,
    `0 8px 12px 6px ${base}, 0 4px 4px ${ambient}`,
    `0 9px 12px 6px ${base}, 0 4px 4px ${ambient}`,
    `0 10px 14px 6px ${base}, 0 4px 5px ${ambient}`,
    `0 11px 15px 7px ${base}, 0 5px 6px ${ambient}`,
    `0 12px 16px 7px ${base}, 0 5px 6px ${ambient}`,
    `0 13px 17px 8px ${base}, 0 5px 7px ${ambient}`,
    `0 14px 18px 8px ${base}, 0 5px 7px ${ambient}`,
    `0 15px 19px 9px ${base}, 0 6px 8px ${ambient}`,
    `0 16px 20px 9px ${base}, 0 6px 8px ${ambient}`,
    `0 17px 21px 10px ${base}, 0 6px 9px ${ambient}`,
    `0 18px 22px 10px ${base}, 0 6px 9px ${ambient}`,
    `0 19px 23px 11px ${base}, 0 7px 10px ${ambient}`,
    `0 20px 24px 11px ${base}, 0 7px 10px ${ambient}`,
    `0 21px 25px 12px ${base}, 0 7px 11px ${ambient}`,
    `0 22px 26px 12px ${base}, 0 7px 11px ${ambient}`,
    `0 23px 27px 13px ${base}, 0 8px 12px ${ambient}`,
    `0 24px 28px 13px ${base}, 0 8px 12px ${ambient}`,
    `0 25px 29px 14px ${base}, 0 8px 13px ${ambient}`,
    `0 26px 30px 14px ${base}, 0 8px 13px ${ambient}`,
    `0 27px 31px 15px ${base}, 0 9px 14px ${ambient}`,
  ] as ThemeOptions['shadows'];
}

function getComponentOverrides(isDark: boolean): ThemeOptions['components'] {
  const surfaceColor = isDark ? '#1e2024' : '#eceef4';
  const surfaceHigh = isDark ? '#282a2f' : '#e6e8ee';
  const elevation1 = isDark
    ? '0 1px 3px 1px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.6)'
    : '0 1px 2px rgba(0,0,0,0.3), 0 1px 3px 1px rgba(0,0,0,0.15)';

  return {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 20,
          padding: '10px 24px',
          minHeight: 40,
          fontWeight: 500,
          boxShadow: 'none',
          '&:hover': { boxShadow: elevation1 },
        },
        containedPrimary: { '&:hover': { backgroundColor: isDark ? '#b8d8ff' : '#004c87' } },
        outlined: { borderWidth: 1, '&:hover': { borderWidth: 1 } },
        sizeSmall: { borderRadius: 16, padding: '6px 16px', minHeight: 32 },
        sizeLarge: { borderRadius: 28, padding: '12px 32px', minHeight: 52 },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          backgroundImage: 'none',
          backgroundColor: surfaceColor,
          boxShadow: elevation1,
        },
      },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: isDark ? '#1a1c20' : '#fdfcff',
          color: isDark ? '#e1e2e8' : '#1a1c20',
          borderBottom: `1px solid ${isDark ? '#33353a' : '#e6e8ee'}`,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 28,
          backgroundColor: surfaceHigh,
          boxShadow: isDark
            ? '0 8px 12px 6px rgba(0,0,0,0.4), 0 4px 4px rgba(0,0,0,0.6)'
            : '0 8px 12px 6px rgba(0,0,0,0.15), 0 4px 4px rgba(0,0,0,0.3)',
        },
      },
    },
    MuiFab: {
      styleOverrides: {
        root: { borderRadius: 16, textTransform: 'none', boxShadow: elevation1 },
        extended: { borderRadius: 16, padding: '0 16px', height: 48 },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 500 },
        filled: {
          backgroundColor: surfaceHigh,
          '&:hover': { backgroundColor: isDark ? '#33353a' : '#d7e3f7' },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: { borderRadius: 12, padding: 8 },
        sizeSmall: { padding: 4 },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            backgroundColor: isDark ? '#282a2f' : '#f2f3fa',
            '& fieldset': { borderColor: isDark ? '#43474e' : '#c3c6cf' },
            '&:hover fieldset': { borderColor: isDark ? '#8d9199' : '#73777f' },
            '&.Mui-focused fieldset': { borderColor: isDark ? '#9ecaff' : '#0061a4', borderWidth: 2 },
          },
        },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: 'none', backgroundColor: surfaceColor },
      },
    },
    MuiSkeleton: {
      styleOverrides: {
        root: {
          backgroundColor: isDark ? '#33353a' : '#d8dae0',
          '&::after': { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)' },
        },
      },
    },
    MuiDrawer: { styleOverrides: { paper: { backgroundColor: isDark ? '#1e2024' : '#f2f3fa' } } },
    MuiListItemButton: { styleOverrides: { root: { borderRadius: 12 } } },
    MuiTab: { styleOverrides: { root: { textTransform: 'none', minHeight: 48, fontWeight: 500 } } },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: isDark ? '#e1e2e8' : '#1a1c20',
          color: isDark ? '#1a1c20' : '#e1e2e8',
          borderRadius: 8, fontSize: '0.75rem', padding: '6px 12px',
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 4, height: 8, backgroundColor: isDark ? '#33353a' : '#d8dae0' },
        bar: { borderRadius: 4 },
      },
    },
    MuiCircularProgress: { styleOverrides: { root: { color: isDark ? '#9ecaff' : '#0061a4' } } },
    MuiBadge: { styleOverrides: { badge: { borderRadius: 8, fontWeight: 500 } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 12 } } },
    MuiSnackbar: {
      styleOverrides: {
        root: { '& .MuiSnackbarContent-root': { borderRadius: 12 } },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: { borderRadius: 8, margin: '2px 8px', padding: '8px 12px' },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: { borderRadius: 12 },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 48 },
        indicator: { borderRadius: '3px 3px 0 0' },
      },
    },
    MuiTablePagination: {
      styleOverrides: {
        root: { borderRadius: 12 },
      },
    },
  };
}

export function createAppTheme(mode: 'light' | 'dark') {
  const isDark = mode === 'dark';
  const palette = isDark ? md3DarkPalette : md3LightPalette;

  return createTheme({
    palette: { mode, ...palette },
    typography,
    shape: { borderRadius: 12 },
    shadows: getElevationShadows(isDark),
    components: getComponentOverrides(isDark),
  });
}

export default createAppTheme;
