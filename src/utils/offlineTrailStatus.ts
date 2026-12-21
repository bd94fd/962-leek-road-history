import { useCallback, useEffect, useMemo, useState } from 'react';
import type { OfflineTrailState, OfflineWalkthroughId } from './offlineTrails';

const OFFLINE_TRAILS_STORAGE_KEY = 'bucknall-archive:offline-trails:v1';

function readStoredOfflineTrailIds(): OfflineWalkthroughId[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(OFFLINE_TRAILS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return [];
    return Object.keys(parsed) as OfflineWalkthroughId[];
  } catch {
    return [];
  }
}

/**
 * Lightweight hook for ExploreTab and HistoricMapTab that reads stored offline walkthrough IDs
 * and loads `src/utils/offlineTrails.ts` on demand only when verifying or saving a walkthrough.
 */
export function useOfflineTrailStatus() {
  const [savedTrailIds, setSavedTrailIds] = useState<OfflineWalkthroughId[]>(() =>
    readStoredOfflineTrailIds()
  );
  const [trailStates, setTrailStates] = useState<
    Partial<Record<OfflineWalkthroughId, OfflineTrailState>>
  >(() => {
    const initial: Partial<Record<OfflineWalkthroughId, OfflineTrailState>> = {};
    for (const id of readStoredOfflineTrailIds()) {
      initial[id] = 'current';
    }
    return initial;
  });
  const [savingTrailId, setSavingTrailId] = useState<OfflineWalkthroughId | null>(null);
  const [offlineError, setOfflineError] = useState<string | null>(null);
  const [invalidatedTrailIds, setInvalidatedTrailIds] = useState<OfflineWalkthroughId[]>([]);
  const [isRedownloadingInvalidated, setIsRedownloadingInvalidated] = useState(false);

  useEffect(() => {
    const storedIds = readStoredOfflineTrailIds();
    if (storedIds.length === 0) return undefined;
    let active = true;
    void import('./offlineTrails')
      .then(({ verifyStoredOfflineTrails }) =>
        verifyStoredOfflineTrails((report) => {
          if (active) {
            setSavedTrailIds(report.savedIds);
            setTrailStates(report.states);
            if (report.invalidatedIds && report.invalidatedIds.length > 0) {
              setInvalidatedTrailIds(report.invalidatedIds);
            }
          }
        })
      )
      .catch(() => {
        // Keep stored IDs if offline verification module fails to load
      });
    return () => {
      active = false;
    };
  }, []);

  const saveTrail = useCallback(async (walkthroughId: OfflineWalkthroughId) => {
    setSavingTrailId(walkthroughId);
    setOfflineError(null);
    try {
      const { saveTrailForOffline } = await import('./offlineTrails');
      const result = await saveTrailForOffline(walkthroughId);
      if (result.ok) {
        setSavedTrailIds((prev) =>
          prev.includes(walkthroughId) ? prev : [...prev, walkthroughId]
        );
        setTrailStates((prev) => ({
          ...prev,
          [walkthroughId]: result.partial ? 'update-available' : 'current',
        }));
        setInvalidatedTrailIds((prev) => prev.filter((id) => id !== walkthroughId));
      } else {
        setOfflineError(
          'Could not cache every offline trail file right now. Try again when on Wi-Fi.'
        );
      }
      return result;
    } catch {
      setOfflineError('Offline saving is unavailable in this browser session.');
      return { ok: false, cachedCount: 0, totalCount: 0, viaServiceWorker: false };
    } finally {
      setSavingTrailId(null);
    }
  }, []);

  const dismissInvalidatedNotice = useCallback(() => {
    setInvalidatedTrailIds([]);
  }, []);

  const redownloadInvalidatedTrails = useCallback(async () => {
    if (invalidatedTrailIds.length === 0 || isRedownloadingInvalidated) return;
    setIsRedownloadingInvalidated(true);
    setOfflineError(null);
    const toRedownload = [...invalidatedTrailIds];
    try {
      let allSucceeded = true;
      for (const trailId of toRedownload) {
        const result = await saveTrail(trailId);
        if (!result.ok) {
          allSucceeded = false;
        }
      }
      if (allSucceeded) {
        setInvalidatedTrailIds([]);
      }
    } finally {
      setIsRedownloadingInvalidated(false);
    }
  }, [invalidatedTrailIds, isRedownloadingInvalidated, saveTrail]);

  const isTrailSaved = useCallback(
    (walkthroughId: OfflineWalkthroughId) => savedTrailIds.includes(walkthroughId),
    [savedTrailIds]
  );

  const getTrailState = useCallback(
    (walkthroughId: OfflineWalkthroughId): OfflineTrailState => {
      if (!savedTrailIds.includes(walkthroughId)) return 'unsaved';
      return trailStates[walkthroughId] ?? 'current';
    },
    [savedTrailIds, trailStates]
  );

  const hasTrailUpdate = useCallback(
    (walkthroughId: OfflineWalkthroughId) => getTrailState(walkthroughId) === 'update-available',
    [getTrailState]
  );

  const updateAvailableCount = useMemo(
    () => savedTrailIds.filter((id) => trailStates[id] === 'update-available').length,
    [savedTrailIds, trailStates]
  );

  return {
    savedTrailCount: savedTrailIds.length,
    updateAvailableCount,
    savingTrailId,
    offlineError,
    invalidatedTrailIds,
    isRedownloadingInvalidated,
    dismissInvalidatedNotice,
    redownloadInvalidatedTrails,
    saveTrail,
    isTrailSaved,
    getTrailState,
    hasTrailUpdate,
  };
}

export type OfflineTrailStatus = ReturnType<typeof useOfflineTrailStatus>;
