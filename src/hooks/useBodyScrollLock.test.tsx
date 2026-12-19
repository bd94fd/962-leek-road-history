import { render } from '@testing-library/react';
import { StrictMode } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { useBodyScrollLock } from './useBodyScrollLock';

function LockHarness({ locked }: { locked: boolean }) {
  useBodyScrollLock(locked);
  return null;
}

describe('useBodyScrollLock', () => {
  afterEach(() => {
    document.body.style.overflow = '';
  });

  it('locks body overflow on mount and restores prior inline overflow on unmount', () => {
    document.body.style.overflow = 'auto';
    const { unmount } = render(<LockHarness locked={true} />);
    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).toBe('auto');
  });

  it('keeps body overflow locked while a nested modal remains open and restores on final close', () => {
    document.body.style.overflow = 'scroll';
    const { rerender, unmount } = render(
      <>
        <LockHarness locked={true} />
        <LockHarness locked={true} />
      </>
    );
    expect(document.body.style.overflow).toBe('hidden');

    // Close top modal (reverse unmount order)
    rerender(
      <>
        <LockHarness locked={true} />
        <LockHarness locked={false} />
      </>
    );
    expect(document.body.style.overflow).toBe('hidden');

    // Close remaining modal
    unmount();
    expect(document.body.style.overflow).toBe('scroll');
  });

  it('restores original overflow when stacked modals unmount simultaneously', () => {
    document.body.style.overflow = '';
    const { unmount } = render(
      <>
        <LockHarness locked={true} />
        <LockHarness locked={true} />
      </>
    );
    expect(document.body.style.overflow).toBe('hidden');

    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('remains balanced under React StrictMode double-effect execution', () => {
    document.body.style.overflow = 'auto';
    const { unmount } = render(
      <StrictMode>
        <LockHarness locked={true} />
      </StrictMode>
    );
    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).toBe('auto');
  });
});
