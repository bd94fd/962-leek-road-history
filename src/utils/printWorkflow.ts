import type { WalkthroughId } from '../data/walkthroughsIndex';
import { loadAllSources } from './lazySources';

async function waitForPrintSectionsReady(
  isMounted: () => boolean,
  expectedSections = 9
): Promise<boolean> {
  await new Promise<void>((resolve) => {
    const deadline = Date.now() + 15000;
    const check = () => {
      if (!isMounted()) {
        resolve();
        return;
      }
      const sections = document.querySelectorAll('.print-section').length;
      const fallbacks = document.querySelectorAll('[data-testid="tab-loading-fallback"]').length;
      if ((sections >= expectedSections && fallbacks === 0) || Date.now() >= deadline) {
        resolve();
        return;
      }
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(check);
      } else {
        setTimeout(check, 16);
      }
    };
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(check);
    } else {
      setTimeout(check, 16);
    }
  });

  if (!isMounted()) return false;

  const hasSectionError = document.querySelector('.print-section [role="alert"]') !== null;
  if (hasSectionError) {
    return false;
  }

  const images = Array.from(document.querySelectorAll<HTMLImageElement>('.print-section img'));
  if (images.length === 0) return true;

  const imageTimeoutMs = 2500;
  const waitForImage = (img: HTMLImageElement): Promise<void> => {
    const decodeImage = (): Promise<void> => {
      if (typeof img.decode === 'function') {
        return img.decode().catch(() => {});
      }
      return Promise.resolve();
    };

    if (img.complete) {
      return decodeImage();
    }

    return new Promise<void>((resolve) => {
      const settle = () => {
        img.removeEventListener('load', settle);
        img.removeEventListener('error', settle);
        void decodeImage().finally(resolve);
      };
      img.addEventListener('load', settle, { once: true });
      img.addEventListener('error', settle, { once: true });
    });
  };

  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      Promise.allSettled(images.map(waitForImage)),
      new Promise<void>((resolve) => {
        timeoutId = setTimeout(resolve, imageTimeoutMs);
      }),
    ]);
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
  }

  if (!isMounted()) return false;
  return document.querySelector('.print-section [role="alert"]') === null;
}

export async function runPrintDossier(opts: {
  isMounted: () => boolean;
  clearPrintTrailId: () => void;
  setIsPrinting: (val: boolean) => void;
  setPrintError: (err: { message: string; retry: () => void } | null) => void;
  onRetry: () => void;
}): Promise<void> {
  try {
    const { PRINT_TAB_LOADERS } = await import('../components/tabLoaders');
    const [sourcesResult, ...settled] = await Promise.allSettled([
      loadAllSources(),
      ...PRINT_TAB_LOADERS.map((loader) => loader()),
    ]);
    if (!opts.isMounted()) return;
    if (
      sourcesResult.status === 'rejected' ||
      settled.some((result) => result.status === 'rejected')
    ) {
      opts.setIsPrinting(false);
      opts.setPrintError({
        message: 'Some printable dossier sections could not be loaded. Please try again.',
        retry: opts.onRetry,
      });
      return;
    }
    opts.clearPrintTrailId();
    opts.setIsPrinting(true);
    const ready = await waitForPrintSectionsReady(opts.isMounted, 9);
    if (!opts.isMounted()) return;
    if (!ready) {
      opts.setIsPrinting(false);
      opts.setPrintError({
        message: 'Some printable dossier sections could not be rendered. Please try again.',
        retry: opts.onRetry,
      });
      return;
    }
    try {
      window.print();
    } catch {
      opts.setIsPrinting(false);
      opts.setPrintError({
        message: 'Your browser could not open the print dialog. Please try again.',
        retry: opts.onRetry,
      });
    }
  } catch {
    if (opts.isMounted()) {
      opts.setIsPrinting(false);
      opts.setPrintError({
        message: 'Unable to prepare the printable dossier. Please try again.',
        retry: opts.onRetry,
      });
    }
  }
}

export async function runPrintTrail(opts: {
  adventureId: WalkthroughId;
  loadTrailPrintSheet: () => Promise<unknown>;
  isMounted: () => boolean;
  setPrintTrailId: (id: WalkthroughId | null) => void;
  setIsPrinting: (val: boolean) => void;
  setPrintError: (err: { message: string; retry: () => void } | null) => void;
  onRetry: () => void;
}): Promise<void> {
  try {
    await opts.loadTrailPrintSheet();
    if (!opts.isMounted()) return;
    opts.setPrintTrailId(opts.adventureId);
    opts.setIsPrinting(true);
    const ready = await waitForPrintSectionsReady(opts.isMounted, 1);
    if (!opts.isMounted()) return;
    if (!ready) {
      opts.setPrintTrailId(null);
      opts.setIsPrinting(false);
      opts.setPrintError({
        message: 'Unable to render the printable trail sheet. Please try again.',
        retry: opts.onRetry,
      });
      return;
    }
    try {
      window.print();
    } catch {
      opts.setPrintTrailId(null);
      opts.setIsPrinting(false);
      opts.setPrintError({
        message: 'Your browser could not open the print dialog for this trail sheet.',
        retry: opts.onRetry,
      });
    }
  } catch {
    if (opts.isMounted()) {
      opts.setPrintTrailId(null);
      opts.setIsPrinting(false);
      opts.setPrintError({
        message: 'Unable to load the printable trail sheet. Please try again.',
        retry: opts.onRetry,
      });
    }
  }
}

export async function runPrintMap(opts: {
  loadMapPrintSummary: () => Promise<unknown>;
  isMounted: () => boolean;
  applyMapSnapshot: () => void;
  clearMapSnapshot: () => void;
  setIsPrinting: (val: boolean) => void;
  setPrintError: (err: { message: string; retry: () => void } | null) => void;
  onRetry: () => void;
}): Promise<void> {
  try {
    await opts.loadMapPrintSummary();
    if (!opts.isMounted()) return;
    opts.applyMapSnapshot();
    opts.setIsPrinting(true);
    const ready = await waitForPrintSectionsReady(opts.isMounted, 1);
    if (!opts.isMounted()) return;
    if (!ready) {
      opts.clearMapSnapshot();
      opts.setIsPrinting(false);
      opts.setPrintError({
        message: 'Unable to render the printable map view. Please try again.',
        retry: opts.onRetry,
      });
      return;
    }
    try {
      window.print();
    } catch {
      opts.clearMapSnapshot();
      opts.setIsPrinting(false);
      opts.setPrintError({
        message: 'Your browser could not open the print dialog for this map view.',
        retry: opts.onRetry,
      });
    }
  } catch {
    if (opts.isMounted()) {
      opts.clearMapSnapshot();
      opts.setIsPrinting(false);
      opts.setPrintError({
        message: 'Unable to prepare the printable map view. Please try again.',
        retry: opts.onRetry,
      });
    }
  }
}
