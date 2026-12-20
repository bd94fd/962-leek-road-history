import { act, render } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useCssHeightVar } from './useCssHeightVar';

interface HarnessProps {
  cssVarName: string;
  height: number;
  enabled?: boolean;
  offsetPx?: number;
  zeroHeightBehavior?: 'ignore' | 'remove' | 'set';
  listenWindowResize?: boolean;
}

function Harness({
  cssVarName,
  height,
  enabled,
  offsetPx,
  zeroHeightBehavior,
  listenWindowResize,
}: HarnessProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  useCssHeightVar(ref, cssVarName, {
    enabled,
    offsetPx,
    zeroHeightBehavior,
    listenWindowResize,
  });
  return (
    <div
      ref={(node) => {
        ref.current = node;
        if (node) {
          node.getBoundingClientRect = () =>
            ({
              width: 320,
              height,
              top: 0,
              left: 0,
              right: 320,
              bottom: height,
              x: 0,
              y: 0,
              toJSON: () => ({}),
            }) as DOMRect;
        }
      }}
    />
  );
}

function DynamicHarness({ getHeight }: { getHeight: () => number }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useCssHeightVar(ref, '--test-height-var', { offsetPx: 24 });
  return (
    <div
      ref={(node) => {
        ref.current = node;
        if (node) {
          node.getBoundingClientRect = () => ({ height: getHeight() }) as DOMRect;
        }
      }}
    />
  );
}

describe('useCssHeightVar', () => {
  const originalResizeObserver = globalThis.ResizeObserver;

  afterEach(() => {
    globalThis.ResizeObserver = originalResizeObserver;
    document.documentElement.style.removeProperty('--test-height-var');
    vi.restoreAllMocks();
  });

  it('syncs initial height, ResizeObserver updates, offsetPx, and cleans up on unmount', () => {
    let observerCallback: ResizeObserverCallback | null = null;
    const disconnect = vi.fn();
    const observe = vi.fn();
    globalThis.ResizeObserver = class MockResizeObserver {
      constructor(cb: ResizeObserverCallback) {
        observerCallback = cb;
      }
      observe = observe;
      disconnect = disconnect;
      unobserve = vi.fn();
    } as unknown as typeof ResizeObserver;

    let currentHeight = 56.2;
    const { unmount } = render(<DynamicHarness getHeight={() => currentHeight} />);
    expect(observe).toHaveBeenCalledTimes(1);
    expect(document.documentElement.style.getPropertyValue('--test-height-var')).toBe('81px');

    act(() => {
      currentHeight = 72;
      observerCallback?.([], {} as ResizeObserver);
    });
    expect(document.documentElement.style.getPropertyValue('--test-height-var')).toBe('96px');

    unmount();
    expect(disconnect).toHaveBeenCalledTimes(1);
    expect(document.documentElement.style.getPropertyValue('--test-height-var')).toBe('');
  });

  it('supports all three zeroHeightBehavior modes and enabled toggling', () => {
    document.documentElement.style.setProperty('--test-height-var', '60px');

    const { rerender, unmount } = render(
      <Harness cssVarName="--test-height-var" height={0} zeroHeightBehavior="ignore" />
    );
    expect(document.documentElement.style.getPropertyValue('--test-height-var')).toBe('60px');

    rerender(<Harness cssVarName="--test-height-var" height={0} zeroHeightBehavior="remove" />);
    expect(document.documentElement.style.getPropertyValue('--test-height-var')).toBe('');

    rerender(
      <Harness cssVarName="--test-height-var" height={0} offsetPx={24} zeroHeightBehavior="set" />
    );
    expect(document.documentElement.style.getPropertyValue('--test-height-var')).toBe('24px');

    rerender(
      <Harness
        cssVarName="--test-height-var"
        height={40}
        enabled={false}
        zeroHeightBehavior="set"
      />
    );
    expect(document.documentElement.style.getPropertyValue('--test-height-var')).toBe('');

    unmount();
  });

  it('respects listenWindowResize=false and works when ResizeObserver is unavailable', () => {
    // @ts-expect-error simulating missing ResizeObserver
    globalThis.ResizeObserver = undefined;
    const addSpy = vi.spyOn(window, 'addEventListener');
    const removeSpy = vi.spyOn(window, 'removeEventListener');

    const { unmount } = render(
      <Harness cssVarName="--test-height-var" height={48} listenWindowResize={false} />
    );
    expect(document.documentElement.style.getPropertyValue('--test-height-var')).toBe('48px');
    expect(addSpy).not.toHaveBeenCalledWith('resize', expect.any(Function));

    unmount();
    expect(removeSpy).not.toHaveBeenCalledWith('resize', expect.any(Function));
    expect(document.documentElement.style.getPropertyValue('--test-height-var')).toBe('');
  });
});
