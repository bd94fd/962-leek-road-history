import type { WalkingAdventureId } from '../data/localStoriesIndex';

export async function waitForPrintSectionsReady(
  isMounted: () => boolean,
  expectedSections = 9
): Promise<void> {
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

  if (!isMounted()) return;

  const images = Array.from(document.querySelectorAll<HTMLImageElement>('.print-section img'));
  if (images.length === 0) return;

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
    const settled = await Promise.allSettled(PRINT_TAB_LOADERS.map((loader) => loader()));
    if (!opts.isMounted()) return;
    if (settled.some((result) => result.status === 'rejected')) {
      opts.setIsPrinting(false);
      opts.setPrintError({
        message: 'Some printable dossier sections could not be loaded. Please try again.',
        retry: opts.onRetry,
      });
      return;
    }
    opts.clearPrintTrailId();
    opts.setIsPrinting(true);
    await waitForPrintSectionsReady(opts.isMounted, 9);
    if (!opts.isMounted()) return;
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
  adventureId: WalkingAdventureId;
  loadTrailPrintSheet: () => Promise<unknown>;
  isMounted: () => boolean;
  setPrintTrailId: (id: WalkingAdventureId | null) => void;
  setIsPrinting: (val: boolean) => void;
  setPrintError: (err: { message: string; retry: () => void } | null) => void;
  onRetry: () => void;
}): Promise<void> {
  try {
    await opts.loadTrailPrintSheet();
    if (!opts.isMounted()) return;
    opts.setPrintTrailId(opts.adventureId);
    opts.setIsPrinting(true);
    await waitForPrintSectionsReady(opts.isMounted, 1);
    if (!opts.isMounted()) return;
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
