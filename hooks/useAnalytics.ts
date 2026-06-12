'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useAppStore } from '@/store/useAppStore';
import type { AnalyticsData } from '@/types';

const STORAGE_KEY = 'swiftdrop_analytics';
const MAX_EVENTS = 1000;
const FLUSH_INTERVAL = 30000;

interface AnalyticsEvent {
  type: string;
  timestamp: number;
  data: Record<string, unknown>;
}

interface UseAnalyticsOptions {
  enabled?: boolean;
  flushInterval?: number;
  maxEvents?: number;
}

export function useAnalytics(options?: UseAnalyticsOptions) {
  const enabled = options?.enabled ?? true;
  const maxEvents = options?.maxEvents ?? MAX_EVENTS;
  const flushInterval = options?.flushInterval ?? FLUSH_INTERVAL;

  const eventsRef = useRef<AnalyticsEvent[]>([]);
  const flushTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionStartRef = useRef(Date.now());

  const getStoredEvents = useCallback((): AnalyticsEvent[] => {
    try {
      if (typeof window === 'undefined') return [];
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }, []);

  const saveEvents = useCallback(
    (events: AnalyticsEvent[]) => {
      try {
        if (typeof window === 'undefined') return;
        const trimmed = events.slice(-maxEvents);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
        eventsRef.current = trimmed;
      } catch {
        // Storage full
      }
    },
    [maxEvents]
  );

  const track = useCallback(
    (type: string, data: Record<string, unknown> = {}) => {
      if (!enabled) return;
      const event: AnalyticsEvent = { type, timestamp: Date.now(), data };
      eventsRef.current.push(event);
      saveEvents(eventsRef.current);
    },
    [enabled, saveEvents]
  );

  const trackTransfer = useCallback(
    (action: 'start' | 'complete' | 'cancel' | 'fail', data: Record<string, unknown> = {}) => {
      track(`transfer:${action}`, data);
    },
    [track]
  );

  const trackRoom = useCallback(
    (action: 'create' | 'join' | 'leave', data: Record<string, unknown> = {}) => {
      track(`room:${action}`, data);
    },
    [track]
  );

  const trackFeature = useCallback(
    (feature: string, action: 'use' | 'error', data: Record<string, unknown> = {}) => {
      track(`feature:${feature}:${action}`, data);
    },
    [track]
  );

  const trackError = useCallback(
    (error: Error, context: Record<string, unknown> = {}) => {
      track('error', { message: error.message, stack: error.stack, ...context });
    },
    [track]
  );

  const trackPerformance = useCallback(
    (metric: string, value: number, unit: string = 'ms') => {
      track('performance', { metric, value, unit });
    },
    [track]
  );

  const getEvents = useCallback(
    (type?: string, limit?: number): AnalyticsEvent[] => {
      const events = type ? eventsRef.current.filter((e) => e.type.startsWith(type)) : eventsRef.current;
      return limit ? events.slice(-limit) : events;
    },
    []
  );

  const getEventCount = useCallback((type?: string): number => {
    if (!type) return eventsRef.current.length;
    return eventsRef.current.filter((e) => e.type.startsWith(type)).length;
  }, []);

  const getAnalyticsSummary = useCallback((): AnalyticsData => {
    const events = eventsRef.current;
    const transferEvents = events.filter((e) => e.type.startsWith('transfer:'));
    const completedTransfers = transferEvents.filter((e) => e.type === 'transfer:complete');
    const roomEvents = events.filter((e) => e.type.startsWith('room:'));

    const totalTransfers = completedTransfers.length;
    const totalBytesTransferred = completedTransfers.reduce(
      (sum, e) => sum + ((e.data.fileSize as number) || 0), 0
    );
    const averageSpeed = completedTransfers.length > 0
      ? completedTransfers.reduce((sum, e) => sum + ((e.data.speed as number) || 0), 0) / completedTransfers.length
      : 0;
    const filesTransferred = completedTransfers.reduce(
      (sum, e) => sum + ((e.data.fileCount as number) || 1), 0
    );
    const roomsCreated = roomEvents.filter((e) => e.type === 'room:create').length;

    return {
      totalTransfers,
      totalBytesTransferred,
      averageSpeed,
      sessionDuration: (Date.now() - sessionStartRef.current) / 1000,
      filesTransferred,
      roomsCreated,
    };
  }, []);

  const exportData = useCallback((): string => {
    return JSON.stringify({
      events: eventsRef.current,
      summary: getAnalyticsSummary(),
      exportedAt: new Date().toISOString(),
    }, null, 2);
  }, [getAnalyticsSummary]);

  const clearEvents = useCallback(() => {
    eventsRef.current = [];
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  useEffect(() => {
    eventsRef.current = getStoredEvents();
  }, [getStoredEvents]);

  useEffect(() => {
    if (!enabled) return;
    flushTimerRef.current = setInterval(() => {
      saveEvents(eventsRef.current);
    }, flushInterval);

    return () => {
      if (flushTimerRef.current) clearInterval(flushTimerRef.current);
      saveEvents(eventsRef.current);
    };
  }, [enabled, flushInterval, saveEvents]);

  useEffect(() => {
    const handleBeforeUnload = () => saveEvents(eventsRef.current);
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [saveEvents]);

  return {
    track,
    trackTransfer,
    trackRoom,
    trackFeature,
    trackError,
    trackPerformance,
    getEvents,
    getEventCount,
    getAnalyticsSummary,
    exportData,
    clearEvents,
  };
}

export default useAnalytics;
