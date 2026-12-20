import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as citationFormat from '../utils/citationFormat';
import { useCopyFeedback, useKeyedCopyFeedback } from './useCopyFeedback';

function SingleProbe({
  successDurationMs = 1800,
  failureDurationMs = 2200,
  onSuccess,
  onFailure,
}: {
  successDurationMs?: number;
  failureDurationMs?: number;
  onSuccess?: () => void;
  onFailure?: () => void;
}) {
  const { copied, failed, notice, copy, showNotice, reset } = useCopyFeedback({
    successDurationMs,
    failureDurationMs,
    onSuccess,
    onFailure,
  });
  return (
    <div>
      <span data-testid="state">
        {copied ? 'copied' : failed ? 'failed' : 'idle'}|{notice ?? ''}
      </span>
      <button
        type="button"
        onClick={() =>
          void copy('hello', { successNotice: 'Link copied', failureNotice: 'Copy failed' })
        }
      >
        Copy
      </button>
      <button type="button" onClick={() => showNotice('Shared')}>
        Share
      </button>
      <button type="button" onClick={reset}>
        Reset
      </button>
    </div>
  );
}

function KeyedProbe() {
  const { isCopied, isFailed, copy } = useKeyedCopyFeedback<'a' | 'b'>({
    successDurationMs: 1800,
    failureDurationMs: 2200,
  });
  return (
    <div>
      <span data-testid="state-a">
        {isCopied('a') ? 'copied' : isFailed('a') ? 'failed' : 'idle'}
      </span>
      <span data-testid="state-b">
        {isCopied('b') ? 'copied' : isFailed('b') ? 'failed' : 'idle'}
      </span>
      <button type="button" onClick={() => void copy('a', 'alpha')}>
        Copy A
      </button>
      <button type="button" onClick={() => void copy('b', 'beta')}>
        Copy B
      </button>
    </div>
  );
}

describe('useCopyFeedback', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('sets copied state and resets after successDurationMs, extending timer on rapid repeat clicks', async () => {
    vi.spyOn(citationFormat, 'copyTextToClipboard').mockResolvedValue(true);
    const onSuccess = vi.fn();

    render(<SingleProbe successDurationMs={2000} onSuccess={onSuccess} />);
    expect(screen.getByTestId('state').textContent).toBe('idle|');

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    });
    expect(screen.getByTestId('state').textContent).toBe('copied|Link copied');
    expect(onSuccess).toHaveBeenCalledTimes(1);

    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(screen.getByTestId('state').textContent).toBe('copied|Link copied');

    // Second click resets the 2000ms countdown
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    });
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(screen.getByTestId('state').textContent).toBe('copied|Link copied');

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByTestId('state').textContent).toBe('idle|');
  });

  it('sets failed state and resets after failureDurationMs', async () => {
    vi.spyOn(citationFormat, 'copyTextToClipboard').mockResolvedValue(false);
    const onFailure = vi.fn();

    render(<SingleProbe failureDurationMs={2500} onFailure={onFailure} />);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    });
    expect(screen.getByTestId('state').textContent).toBe('failed|Copy failed');
    expect(onFailure).toHaveBeenCalledTimes(1);

    act(() => {
      vi.advanceTimersByTime(2500);
    });
    expect(screen.getByTestId('state').textContent).toBe('idle|');
  });

  it('cancels pending reset timers on unmount', async () => {
    vi.spyOn(citationFormat, 'copyTextToClipboard').mockResolvedValue(true);
    const clearTimeoutSpy = vi.spyOn(window, 'clearTimeout');

    const { unmount } = render(<SingleProbe />);
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    });
    expect(screen.getByTestId('state').textContent).toBe('copied|Link copied');

    unmount();
    expect(clearTimeoutSpy).toHaveBeenCalled();

    // Advancing timers after unmount must not throw or warn
    expect(() => {
      vi.advanceTimersByTime(5000);
    }).not.toThrow();
  });

  it('supports manual showNotice and reset', () => {
    render(<SingleProbe successDurationMs={2600} />);

    fireEvent.click(screen.getByRole('button', { name: 'Share' }));
    expect(screen.getByTestId('state').textContent).toBe('idle|Shared');

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByTestId('state').textContent).toBe('idle|');
  });
});

describe('useKeyedCopyFeedback', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('tracks independent per-key timers without clearing sibling keys prematurely and cleans up on unmount', async () => {
    const spy = vi
      .spyOn(citationFormat, 'copyTextToClipboard')
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false);
    const clearTimeoutSpy = vi.spyOn(window, 'clearTimeout');

    const { unmount } = render(<KeyedProbe />);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy A' }));
    });
    expect(screen.getByTestId('state-a').textContent).toBe('copied');
    expect(screen.getByTestId('state-b').textContent).toBe('idle');

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy B' }));
    });
    expect(spy).toHaveBeenCalledTimes(2);
    expect(screen.getByTestId('state-a').textContent).toBe('copied');
    expect(screen.getByTestId('state-b').textContent).toBe('failed');

    // A expires at 1800ms total while B remains active
    act(() => {
      vi.advanceTimersByTime(800);
    });
    expect(screen.getByTestId('state-a').textContent).toBe('idle');
    expect(screen.getByTestId('state-b').textContent).toBe('failed');

    unmount();
    expect(clearTimeoutSpy).toHaveBeenCalled();
  });
});
