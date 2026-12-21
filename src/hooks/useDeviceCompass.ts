import { useCallback, useEffect, useRef, useState } from 'react';

export type CompassPermissionState = 'prompt' | 'granted' | 'denied' | 'unsupported';

interface DeviceOrientationEventWithWebkit extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

interface DeviceOrientationConstructorWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export interface UseDeviceCompassResult {
  heading: number | null;
  isSupported: boolean;
  permissionState: CompassPermissionState;
  requestPermission: () => Promise<'granted' | 'denied' | 'unsupported'>;
}

const COMPASS_DEADBAND_DEG = 5;

function normalizeHeading(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function angularDifferenceDeg(a: number, b: number): number {
  const diff = Math.abs(a - b) % 360;
  return diff > 180 ? 360 - diff : diff;
}

function extractCompassHeading(event: DeviceOrientationEventWithWebkit): number | null {
  if (
    typeof event.webkitCompassHeading === 'number' &&
    Number.isFinite(event.webkitCompassHeading)
  ) {
    return normalizeHeading(event.webkitCompassHeading);
  }
  if (typeof event.alpha === 'number' && Number.isFinite(event.alpha)) {
    return normalizeHeading(360 - event.alpha);
  }
  return null;
}

function getPermissionRequester(): (() => Promise<'granted' | 'denied'>) | null {
  if (typeof window === 'undefined') return null;
  const ctor = (
    window as unknown as { DeviceOrientationEvent?: DeviceOrientationConstructorWithPermission }
  ).DeviceOrientationEvent;
  return typeof ctor?.requestPermission === 'function' ? ctor.requestPermission : null;
}

function detectCompassSupport(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    'ondeviceorientationabsolute' in window ||
    'ondeviceorientation' in window ||
    'DeviceOrientationEvent' in window
  );
}

/**
 * Listens to native `deviceorientationabsolute` / `deviceorientation` sensor events
 * when `enabled` is true, normalises iOS `webkitCompassHeading` and Android `360 - alpha`,
 * and applies a 5° deadband + `requestAnimationFrame` batching to prevent render thrash.
 */
export function useDeviceCompass(enabled: boolean): UseDeviceCompassResult {
  const isSupported = detectCompassSupport();
  const [permissionState, setPermissionState] = useState<CompassPermissionState>(() => {
    if (!isSupported) return 'unsupported';
    return getPermissionRequester() ? 'prompt' : 'granted';
  });
  const [heading, setHeading] = useState<number | null>(null);

  const lastCommittedHeadingRef = useRef<number | null>(null);
  const pendingHeadingRef = useRef<number | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const hasAbsoluteEventRef = useRef<boolean>(false);

  const requestPermission = useCallback(async (): Promise<'granted' | 'denied' | 'unsupported'> => {
    if (!isSupported) {
      setPermissionState('unsupported');
      return 'unsupported';
    }
    const requester = getPermissionRequester();
    if (!requester) {
      setPermissionState('granted');
      return 'granted';
    }
    try {
      const outcome = await requester();
      const next = outcome === 'granted' ? 'granted' : 'denied';
      setPermissionState(next);
      return next;
    } catch {
      setPermissionState('denied');
      return 'denied';
    }
  }, [isSupported]);

  useEffect(() => {
    if (!enabled || !isSupported || permissionState !== 'granted') {
      if (rafIdRef.current !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      pendingHeadingRef.current = null;
      if (!enabled) {
        lastCommittedHeadingRef.current = null;
        hasAbsoluteEventRef.current = false;
        setHeading(null);
      }
      return;
    }

    const commitHeading = (nextDeg: number) => {
      const rounded = Math.round(normalizeHeading(nextDeg)) % 360;
      const last = lastCommittedHeadingRef.current;
      if (last !== null && angularDifferenceDeg(last, rounded) < COMPASS_DEADBAND_DEG) {
        return;
      }
      lastCommittedHeadingRef.current = rounded;
      setHeading(rounded);
    };

    const scheduleHeading = (nextDeg: number) => {
      pendingHeadingRef.current = nextDeg;
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        if (rafIdRef.current === null) {
          let ran = false;
          const id = window.requestAnimationFrame(() => {
            ran = true;
            rafIdRef.current = null;
            const pending = pendingHeadingRef.current;
            pendingHeadingRef.current = null;
            if (pending !== null) {
              commitHeading(pending);
            }
          });
          if (!ran) {
            rafIdRef.current = id;
          }
        }
      } else {
        pendingHeadingRef.current = null;
        commitHeading(nextDeg);
      }
    };

    const handleAbsoluteOrientation = (event: Event) => {
      const parsed = extractCompassHeading(event as DeviceOrientationEventWithWebkit);
      if (parsed === null) return;
      hasAbsoluteEventRef.current = true;
      scheduleHeading(parsed);
    };

    const handleOrientation = (event: Event) => {
      const devEvent = event as DeviceOrientationEventWithWebkit;
      if (hasAbsoluteEventRef.current && typeof devEvent.webkitCompassHeading !== 'number') {
        return;
      }
      const parsed = extractCompassHeading(devEvent);
      if (parsed === null) return;
      scheduleHeading(parsed);
    };

    window.addEventListener('deviceorientationabsolute', handleAbsoluteOrientation);
    window.addEventListener('deviceorientation', handleOrientation);

    return () => {
      window.removeEventListener('deviceorientationabsolute', handleAbsoluteOrientation);
      window.removeEventListener('deviceorientation', handleOrientation);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      pendingHeadingRef.current = null;
    };
  }, [enabled, isSupported, permissionState]);

  return {
    heading,
    isSupported,
    permissionState,
    requestPermission,
  };
}
