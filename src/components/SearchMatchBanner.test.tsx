import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useTabSearchQuerySync } from '../hooks/useTabSearchQuerySync';
import { SearchMatchBanner } from './SearchMatchBanner';

afterEach(cleanup);

function QuerySyncHarness({
  initialQuery,
  focusRequestNonce = 0,
  onQueryChange,
  onQuerySync,
  onFocusRequest,
  onUserQueryChange,
}: {
  initialQuery?: string | null;
  focusRequestNonce?: number;
  onQueryChange?: (query: string) => void;
  onQuerySync?: (query: string) => void;
  onFocusRequest?: () => void;
  onUserQueryChange?: (query: string) => void;
}) {
  const { keyword, handleKeywordChange, searchInputRef } = useTabSearchQuerySync({
    initialQuery,
    focusRequestNonce,
    onQueryChange,
    onQuerySync,
    onFocusRequest,
    onUserQueryChange,
  });

  return (
    <input
      ref={searchInputRef}
      aria-label="Tab filter"
      value={keyword}
      onChange={(e) => handleKeywordChange(e.target.value)}
    />
  );
}

describe('SearchMatchBanner', () => {
  it('renders role="status", default dismiss label, and invokes callbacks', async () => {
    const user = userEvent.setup();
    const onReturnToSearch = vi.fn();
    const onClearFocus = vi.fn();

    render(
      <SearchMatchBanner onReturnToSearch={onReturnToSearch} onClearFocus={onClearFocus}>
        Showing search match: <strong>1911 Census</strong>
      </SearchMatchBanner>
    );

    const status = screen.getByRole('status');
    expect(status.textContent).toContain('Showing search match: 1911 Census');

    await user.click(screen.getByRole('button', { name: 'Return to search' }));
    expect(onReturnToSearch).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Dismiss highlight' }));
    expect(onClearFocus).toHaveBeenCalledTimes(1);
  });

  it('supports compact variant, custom dismissLabel, className, and omits absent callbacks', async () => {
    const user = userEvent.setup();
    const onClearFocus = vi.fn();

    render(
      <SearchMatchBanner
        variant="compact"
        dismissLabel="Dismiss"
        className="mb-3"
        onClearFocus={onClearFocus}
      >
        Focused landmark: <strong>962 Leek Road</strong>
      </SearchMatchBanner>
    );

    const status = screen.getByRole('status');
    expect(status.className).toContain('mb-3');
    expect(status.className).toContain('px-2.5');
    expect(screen.queryByRole('button', { name: 'Return to search' })).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(onClearFocus).toHaveBeenCalledTimes(1);
  });
});

describe('useTabSearchQuerySync', () => {
  it('syncs initialQuery, deduplicates focusRequestNonce, and notifies user edits', async () => {
    const user = userEvent.setup();
    const onQueryChange = vi.fn();
    const onQuerySync = vi.fn();
    const onFocusRequest = vi.fn();
    const onUserQueryChange = vi.fn();

    const { rerender } = render(
      <QuerySyncHarness
        initialQuery="trent"
        focusRequestNonce={1}
        onQueryChange={onQueryChange}
        onQuerySync={onQuerySync}
        onFocusRequest={onFocusRequest}
        onUserQueryChange={onUserQueryChange}
      />
    );

    const input = screen.getByRole('textbox', { name: 'Tab filter' }) as HTMLInputElement;
    expect(input.value).toBe('trent');
    expect(document.activeElement).toBe(input);
    expect(onQuerySync).not.toHaveBeenCalled();
    expect(onFocusRequest).toHaveBeenCalledTimes(1);

    // Re-rendering with the same query and nonce does not fire onQuerySync or onFocusRequest
    input.blur();
    rerender(
      <QuerySyncHarness
        initialQuery="trent"
        focusRequestNonce={1}
        onQueryChange={onQueryChange}
        onQuerySync={onQuerySync}
        onFocusRequest={onFocusRequest}
        onUserQueryChange={onUserQueryChange}
      />
    );
    expect(document.activeElement).not.toBe(input);
    expect(onQuerySync).not.toHaveBeenCalled();
    expect(onFocusRequest).toHaveBeenCalledTimes(1);

    // Changing initialQuery on rerender fires onQuerySync and re-focuses when nonce increments
    rerender(
      <QuerySyncHarness
        initialQuery="census"
        focusRequestNonce={2}
        onQueryChange={onQueryChange}
        onQuerySync={onQuerySync}
        onFocusRequest={onFocusRequest}
        onUserQueryChange={onUserQueryChange}
      />
    );
    expect(input.value).toBe('census');
    expect(document.activeElement).toBe(input);
    expect(onQuerySync).toHaveBeenCalledTimes(1);
    expect(onQuerySync).toHaveBeenCalledWith('census');
    expect(onFocusRequest).toHaveBeenCalledTimes(2);

    // User typing fires both onUserQueryChange and onQueryChange
    await user.type(input, '!');
    expect(onUserQueryChange).toHaveBeenCalledWith('census!');
    expect(onQueryChange).toHaveBeenCalledWith('census!');
  });

  it('does not invoke onQuerySync on mount when initialQuery is null', () => {
    const onQuerySync = vi.fn();
    const { rerender } = render(<QuerySyncHarness initialQuery={null} onQuerySync={onQuerySync} />);
    expect(onQuerySync).not.toHaveBeenCalled();

    rerender(<QuerySyncHarness initialQuery="caldon" onQuerySync={onQuerySync} />);
    expect(onQuerySync).toHaveBeenCalledTimes(1);
    expect(onQuerySync).toHaveBeenCalledWith('caldon');
  });
});
