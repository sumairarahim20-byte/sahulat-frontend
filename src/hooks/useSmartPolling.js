import { useCallback, useEffect, useRef, useState } from 'react';
import { api, extractErrorMessage } from '../services/api.js';

/**
 * Reusable smart polling engine (replaces WebSockets / Socket.IO):
 * - Visibility-aware: pauses when tab is hidden, resumes immediately when visible
 * - Cancels in-flight requests via AbortController on unmount/re-trigger
 * - Prevents overlapping concurrent requests
 * - Exponential backoff on consecutive errors (capped at 60s)
 * - Supports updatedAfter delta tracking
 */
export function useSmartPolling({
  fetcher,
  intervalMs = 5000,
  enabled = true,
  deps = [],
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(enabled));
  const [error, setError] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const isInFlightRef = useRef(false);
  const failuresRef = useRef(0);
  const timerRef = useRef(null);
  const abortRef = useRef(null);
  const lastUpdatedRef = useRef(null);

  const executePoll = useCallback(async ({ isManual = false } = {}) => {
    if (!enabled) return;
    if (document.visibilityState === 'hidden' && !isManual) return;
    if (isInFlightRef.current) return;

    isInFlightRef.current = true;
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const result = await fetcherRef.current({
        signal: controller.signal,
        updatedAfter: lastUpdatedRef.current,
      });
      if (controller.signal.aborted) return;

      failuresRef.current = 0;
      setError('');
      setData(result);
      const nowIso = result?.serverTimestamp || new Date().toISOString();
      lastUpdatedRef.current = nowIso;
      setLastSyncedAt(nowIso);
    } catch (err) {
      if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') {
        return;
      }
      failuresRef.current += 1;
      setError(extractErrorMessage(err));
    } finally {
      isInFlightRef.current = false;
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return undefined;
    }

    let isMounted = true;
    setLoading(true);
    lastUpdatedRef.current = null;

    const scheduleNext = () => {
      if (!isMounted) return;
      const backoffFactor = Math.min(8, 2 ** failuresRef.current);
      const delay = failuresRef.current > 0 ? Math.min(60000, intervalMs * backoffFactor) : intervalMs;
      timerRef.current = setTimeout(async () => {
        if (!isMounted) return;
        await executePoll();
        scheduleNext();
      }, delay);
    };

    executePoll().then(() => {
      if (isMounted) scheduleNext();
    });

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && isMounted) {
        executePoll();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      isMounted = false;
      document.removeEventListener('visibilitychange', handleVisibility);
      if (timerRef.current) clearTimeout(timerRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, intervalMs, executePoll, ...deps]);

  const refreshNow = useCallback(() => executePoll({ isManual: true }), [executePoll]);

  return { data, loading, error, lastSyncedAt, refreshNow };
}

/** Active booking tracking (~3.5 seconds) */
export function useBookingPolling(bookingId, enabled = true) {
  return useSmartPolling({
    enabled: Boolean(enabled && bookingId),
    intervalMs: 3500,
    deps: [bookingId],
    fetcher: async ({ signal }) => {
      const { data } = await api.get(`/bookings/${bookingId}`, { signal });
      return data;
    },
  });
}

/** Provider jobs & alerts (~6 seconds) */
export function useProviderJobPolling(enabled = true) {
  return useSmartPolling({
    enabled,
    intervalMs: 6000,
    fetcher: async ({ signal }) => {
      const { data } = await api.get('/providers/me/dashboard', { signal });
      return data;
    },
  });
}

/** Authenticated user notifications (~8 seconds) */
export function useNotificationPolling(enabled = true) {
  return useSmartPolling({
    enabled,
    intervalMs: 8000,
    fetcher: async ({ signal }) => {
      const { data } = await api.get('/notifications', { signal });
      return data;
    },
  });
}

/** Admin overview statistics & charts (~30 seconds) */
export function useAdminStatsPolling(enabled = true) {
  return useSmartPolling({
    enabled,
    intervalMs: 30000,
    fetcher: async ({ signal }) => {
      const { data } = await api.get('/admin/overview', { signal });
      return data;
    },
  });
}
