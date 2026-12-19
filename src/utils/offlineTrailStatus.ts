import { useCallback, useEffect, useState } from 'react';
import type { OfflineWalkthroughId } from './offlineTrails';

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
  const [savingTrailId, setSavingTrailId] = useState<OfflineWalkthroughId | null>(null);
  const [offlineError, setOfflineError] = useState<string | null>(null);

  useEffect(() => {
    const storedIds = readStoredOfflineTrailIds();
    if (storedIds.length === 0) return undefined;
    let active = true;
    void import('./offlineTrails')
      .then(({ verifyStoredOfflineTrails }) => verifyStoredOfflineTrails())
      .then((verified) => {
        if (active) {
          setSavedTrailIds(verified);
        }
      })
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

  const isTrailSaved = useCallback(
    (walkthroughId: OfflineWalkthroughId) => savedTrailIds.includes(walkthroughId),
    [savedTrailIds]
  );

  return {
    savedTrailCount: savedTrailIds.length,
    savingTrailId,
    offlineError,
    saveTrail,
    isTrailSaved,
  };
}

export type OfflineTrailStatus = ReturnType<typeof useOfflineTrailStatus>;
