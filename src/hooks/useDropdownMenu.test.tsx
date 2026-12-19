import { fireEvent, render, waitFor } from '@testing-library/react';
import { useRef, useState } from 'react';
import { describe, expect, it } from 'vitest';
import { useDropdownMenu } from './useDropdownMenu';

function MenuHarness({
  initialFocus = 'first',
  closeOnTab = true,
  closeOnDocumentEscape = true,
  outsideEvent = 'mousedown',
}: {
  initialFocus?: 'first' | 'last';
  closeOnTab?: boolean;
  closeOnDocumentEscape?: boolean;
  outsideEvent?: 'mousedown' | 'pointerdown';
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const initialFocusRef = useRef<'first' | 'last'>(initialFocus);
  initialFocusRef.current = initialFocus;

  const { handleMenuKeyDown } = useDropdownMenu({
    open,
    onClose: () => setOpen(false),
    menuRef,
    triggerRef,
    initialFocusRef,
    closeOnTab,
    closeOnDocumentEscape,
    outsideEvent,
  });

  return (
    <div>
      <button type="button" data-testid="outside">
        Outside
      </button>
      <button
        ref={triggerRef}
        type="button"
        data-testid="trigger"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        Open Menu
      </button>
      {open && (
        <div ref={menuRef} role="menu" data-testid="menu" onKeyDown={handleMenuKeyDown}>
          <button type="button" role="menuitem" data-testid="item-1">
            First
          </button>
          <button type="button" role="menuitem" data-testid="item-2">
            Second
          </button>
          <button type="button" role="menuitem" data-testid="item-3">
            Third
          </button>
        </div>
      )}
    </div>
  );
}

describe('useDropdownMenu', () => {
  it('focuses first item on open, wraps ArrowDown/ArrowUp, handles Home/End, and restores focus on Escape', async () => {
    const { getByTestId, queryByTestId } = render(<MenuHarness />);
    const trigger = getByTestId('trigger');

    fireEvent.click(trigger);
    await waitFor(() => {
      expect(document.activeElement).toBe(getByTestId('item-1'));
    });

    const menu = getByTestId('menu');
    fireEvent.keyDown(menu, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(getByTestId('item-3'));

    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(getByTestId('item-1'));

    fireEvent.keyDown(menu, { key: 'End' });
    expect(document.activeElement).toBe(getByTestId('item-3'));

    fireEvent.keyDown(menu, { key: 'Home' });
    expect(document.activeElement).toBe(getByTestId('item-1'));

    fireEvent.keyDown(menu, { key: 'Escape' });
    expect(queryByTestId('menu')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('supports initialFocus="last" and dismisses on outside click', async () => {
    const { getByTestId, queryByTestId } = render(<MenuHarness initialFocus="last" />);
    fireEvent.click(getByTestId('trigger'));
    await waitFor(() => {
      expect(document.activeElement).toBe(getByTestId('item-3'));
    });

    fireEvent.mouseDown(getByTestId('outside'));
    expect(queryByTestId('menu')).toBeNull();
  });

  it('respects closeOnTab=true vs closeOnTab=false and closeOnDocumentEscape=false', async () => {
    const first = render(<MenuHarness closeOnTab={true} />);
    fireEvent.click(first.getByTestId('trigger'));
    await waitFor(() => {
      expect(first.queryByTestId('menu')).not.toBeNull();
    });
    fireEvent.keyDown(first.getByTestId('menu'), { key: 'Tab' });
    expect(first.queryByTestId('menu')).toBeNull();
    first.unmount();

    const second = render(
      <MenuHarness closeOnTab={false} closeOnDocumentEscape={false} outsideEvent="pointerdown" />
    );
    fireEvent.click(second.getByTestId('trigger'));
    await waitFor(() => {
      expect(second.queryByTestId('menu')).not.toBeNull();
    });
    fireEvent.keyDown(second.getByTestId('menu'), { key: 'Tab' });
    expect(second.queryByTestId('menu')).not.toBeNull();

    // Document Escape ignored when closeOnDocumentEscape is false
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(second.queryByTestId('menu')).not.toBeNull();

    // Outside pointerdown still closes
    fireEvent.pointerDown(second.getByTestId('outside'));
    expect(second.queryByTestId('menu')).toBeNull();
  });
});
