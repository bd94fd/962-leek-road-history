import { useCallback, useEffect, useRef, useState } from 'react';
import { copyTextToClipboard } from '../utils/citationFormat';

interface UseCopyFeedbackOptions {
  successDurationMs?: number;
  failureDurationMs?: number;
  onSuccess?: () => void;
  onFailure?: () => void;
}

interface CopyCallOverrides {
  successNotice?: string;
  failureNotice?: string;
  onSuccess?: () => void;
  onFailure?: () => void;
}

interface UseKeyedCopyFeedbackOptions {
  successDurationMs?: number;
  failureDurationMs?: number;
}

interface KeyedCopyCallOverrides {
  onSuccess?: () => void;
  onFailure?: () => void;
}

/**
 * Manages temporary clipboard copy feedback (`copied`, `failed`, optional `notice`)
 * with automatic `window.clearTimeout` on repeat clicks, manual resets, and unmount.
 */
export function useCopyFeedback(options?: UseCopyFeedbackOptions) {
  const successDurationMs = options?.successDurationMs ?? 1800;
  const failureDurationMs = options?.failureDurationMs ?? 2200;
  const onSuccessRef = useRef(options?.onSuccess);
  const onFailureRef = useRef(options?.onFailure);
  onSuccessRef.current = options?.onSuccess;
  onFailureRef.current = options?.onFailure;

  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = null;
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimer();
    };
  }, [clearTimer]);

  const reset = useCallback(() => {
    clearTimer();
    setCopied(false);
    setFailed(false);
    setNotice(null);
  }, [clearTimer]);

  const scheduleReset = useCallback(
    (durationMs: number) => {
      clearTimer();
      if (typeof window === 'undefined') return;
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        if (!mountedRef.current) return;
        setCopied(false);
        setFailed(false);
        setNotice(null);
      }, durationMs);
    },
    [clearTimer]
  );

  const showNotice = useCallback(
    (message: string, durationMs = successDurationMs) => {
      setCopied(false);
      setFailed(false);
      setNotice(message);
      scheduleReset(durationMs);
    },
    [scheduleReset, successDurationMs]
  );

  const copy = useCallback(
    async (text: string, overrides?: CopyCallOverrides): Promise<boolean> => {
      const ok = await copyTextToClipboard(text);
      if (!mountedRef.current) return ok;

      if (ok) {
        setFailed(false);
        setCopied(true);
        setNotice(overrides?.successNotice ?? null);
        onSuccessRef.current?.();
        overrides?.onSuccess?.();
        scheduleReset(successDurationMs);
      } else {
        setCopied(false);
        setFailed(true);
        setNotice(overrides?.failureNotice ?? null);
        onFailureRef.current?.();
        overrides?.onFailure?.();
        scheduleReset(failureDurationMs);
      }
      return ok;
    },
    [failureDurationMs, scheduleReset, successDurationMs]
  );

  return { copied, failed, notice, copy, showNotice, reset };
}

/**
 * Tracks independent per-key clipboard copy feedback (`copied` / `failed`) so
 * multiple actions or list rows manage their own timers without interfering
 * with sibling keys, while cancelling all pending timers on unmount.
 */
export function useKeyedCopyFeedback<K extends string = string>(
  options?: UseKeyedCopyFeedbackOptions
) {
  const successDurationMs = options?.successDurationMs ?? 1800;
  const failureDurationMs = options?.failureDurationMs ?? 2200;

  const [statuses, setStatuses] = useState<Partial<Record<K, 'copied' | 'failed'>>>({});
  const timersRef = useRef<Map<K, number>>(new Map());
  const mountedRef = useRef(true);

  const clearKeyTimer = useCallback((key: K) => {
    const existing = timersRef.current.get(key);
    if (existing !== undefined && typeof window !== 'undefined') {
      window.clearTimeout(existing);
    }
    timersRef.current.delete(key);
  }, []);

  const clearAllTimers = useCallback(() => {
    if (typeof window !== 'undefined') {
      for (const timerId of timersRef.current.values()) {
        window.clearTimeout(timerId);
      }
    }
    timersRef.current.clear();
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearAllTimers();
    };
  }, [clearAllTimers]);

  const reset = useCallback(
    (key?: K) => {
      if (key === undefined) {
        clearAllTimers();
        setStatuses({});
        return;
      }
      clearKeyTimer(key);
      setStatuses((prev) => {
        if (!(key in prev)) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      });
    },
    [clearAllTimers, clearKeyTimer]
  );

  const copy = useCallback(
    async (key: K, text: string, overrides?: KeyedCopyCallOverrides): Promise<boolean> => {
      const ok = await copyTextToClipboard(text);
      if (!mountedRef.current) return ok;

      clearKeyTimer(key);
      setStatuses((prev) => ({ ...prev, [key]: ok ? 'copied' : 'failed' }));

      if (ok) {
        overrides?.onSuccess?.();
      } else {
        overrides?.onFailure?.();
      }

      if (typeof window !== 'undefined') {
        const duration = ok ? successDurationMs : failureDurationMs;
        const timerId = window.setTimeout(() => {
          timersRef.current.delete(key);
          if (!mountedRef.current) return;
          setStatuses((prev) => {
            if (!(key in prev)) return prev;
            const next = { ...prev };
            delete next[key];
            return next;
          });
        }, duration);
        timersRef.current.set(key, timerId);
      }

      return ok;
    },
    [clearKeyTimer, failureDurationMs, successDurationMs]
  );

  const isCopied = useCallback((key: K) => statuses[key] === 'copied', [statuses]);
  const isFailed = useCallback((key: K) => statuses[key] === 'failed', [statuses]);
  const hasCopied = Object.values(statuses).includes('copied');

  return { isCopied, isFailed, hasCopied, copy, reset };
}
