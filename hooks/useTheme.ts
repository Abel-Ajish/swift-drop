'use client';

import { useEffect, useCallback, useMemo } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { ThemeMode } from '@/types';

function getSystemPreference(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyThemeClass(mode: 'light' | 'dark') {
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(mode);
  root.setAttribute('data-theme', mode);
  root.style.colorScheme = mode;
}

function resolveThemeMode(theme: ThemeMode): 'light' | 'dark' {
  if (theme === ThemeMode.System) return getSystemPreference();
  return theme === ThemeMode.Dark ? 'dark' : 'light';
}

export function useTheme() {
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);

  const resolvedMode = useMemo(() => resolveThemeMode(theme), [theme]);

  useEffect(() => {
    applyThemeClass(resolvedMode);
  }, [resolvedMode]);

  useEffect(() => {
    if (theme !== ThemeMode.System) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => applyThemeClass(e.matches ? 'dark' : 'light');
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(resolvedMode === 'light' ? ThemeMode.Dark : ThemeMode.Light);
  }, [resolvedMode, setTheme]);

  const setLight = useCallback(() => setTheme(ThemeMode.Light), [setTheme]);
  const setDark = useCallback(() => setTheme(ThemeMode.Dark), [setTheme]);
  const setSystem = useCallback(() => setTheme(ThemeMode.System), [setTheme]);

  const cycleTheme = useCallback(() => {
    const modes: ThemeMode[] = [ThemeMode.Light, ThemeMode.Dark, ThemeMode.System];
    const next = modes[(modes.indexOf(theme) + 1) % modes.length];
    setTheme(next);
  }, [theme, setTheme]);

  return {
    mode: resolvedMode,
    rawMode: theme,
    isDark: resolvedMode === 'dark',
    toggleTheme,
    setLight,
    setDark,
    setSystem,
    cycleTheme,
    setTheme,
  };
}

export default useTheme;
