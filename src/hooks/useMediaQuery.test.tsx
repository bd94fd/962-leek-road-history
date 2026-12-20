import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useMediaQuery } from './useMediaQuery';

function Probe({
  query,
  defaultValue,
  listenToResize,
}: {
  query: string;
  defaultValue?: boolean;
  listenToResize?: boolean;
}) {
  const matches = useMediaQuery(query, { defaultValue, listenToResize });
  return <span data-testid="probe">{matches ? 'true' : 'false'}</span>;
}

describe('useMediaQuery', () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    vi.restoreAllMocks();
  });

  it('falls back to defaultValue when window.matchMedia is unavailable', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: undefined,
    });

    const { rerender } = render(<Probe query="(min-width: 768px)" defaultValue={true} />);
    expect(screen.getByTestId('probe').textContent).toBe('true');

    rerender(<Probe query="(max-width: 639px)" />);
    expect(screen.getByTestId('probe').textContent).toBe('false');
  });

  it('evaluates initial match state and responds to change events with unmount cleanup', () => {
    const listeners = new Set<() => void>();
    const mql = {
      matches: false,
      media: '(max-width: 639px)',
      addEventListener: vi.fn((_event: string, listener: () => void) => {
        listeners.add(listener);
      }),
      removeEventListener: vi.fn((_event: string, listener: () => void) => {
        listeners.delete(listener);
      }),
    };
    window.matchMedia = vi.fn().mockReturnValue(mql) as unknown as typeof window.matchMedia;

    const { unmount } = render(<Probe query="(max-width: 639px)" />);
    expect(screen.getByTestId('probe').textContent).toBe('false');
    expect(mql.addEventListener).toHaveBeenCalledTimes(1);

    act(() => {
      mql.matches = true;
      for (const listener of listeners) {
        listener();
      }
    });
    expect(screen.getByTestId('probe').textContent).toBe('true');

    unmount();
    expect(mql.removeEventListener).toHaveBeenCalledTimes(1);
    expect(listeners.size).toBe(0);
  });

  it('syncs on window resize when listenToResize is enabled and cleans up on unmount', () => {
    const mql = {
      matches: false,
      media: '(max-width: 639px)',
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };
    window.matchMedia = vi.fn().mockReturnValue(mql) as unknown as typeof window.matchMedia;
    const addSpy = vi.spyOn(window, 'addEventListener');
    const removeSpy = vi.spyOn(window, 'removeEventListener');

    const { unmount } = render(<Probe query="(max-width: 639px)" listenToResize />);
    expect(screen.getByTestId('probe').textContent).toBe('false');
    expect(addSpy).toHaveBeenCalledWith('resize', expect.any(Function));

    act(() => {
      mql.matches = true;
      window.dispatchEvent(new Event('resize'));
    });
    expect(screen.getByTestId('probe').textContent).toBe('true');

    unmount();
    expect(removeSpy).toHaveBeenCalledWith('resize', expect.any(Function));
  });

  it('works cleanly with partial MediaQueryList mocks omitting addEventListener', () => {
    window.matchMedia = vi
      .fn()
      .mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia;

    const { unmount } = render(<Probe query="(min-width: 1024px)" />);
    expect(screen.getByTestId('probe').textContent).toBe('true');
    expect(() => unmount()).not.toThrow();
  });
});
