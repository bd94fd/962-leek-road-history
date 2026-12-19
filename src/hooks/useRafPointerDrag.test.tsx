import { fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useRafPointerDrag } from './useRafPointerDrag';

function DragHarness({
  value,
  onCommit,
  onApplyDom,
  applyOnPointerDown = true,
}: {
  value: number;
  onCommit: (next: number) => void;
  onApplyDom: (next: number) => void;
  applyOnPointerDown?: boolean;
}) {
  const { handlePointerDown, handlePointerMove, finishDrag } = useRafPointerDrag<
    number,
    { left: number; width: number }
  >({
    value,
    applyDom: onApplyDom,
    onCommit,
    applyOnPointerDown,
    captureBounds: () => ({ left: 0, width: 100 }),
    computeValue: (event, bounds) =>
      Math.max(0, Math.min(100, Math.round(((event.clientX - bounds.left) / bounds.width) * 100))),
  });

  return (
    <div
      data-testid="drag-target"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
    />
  );
}

describe('useRafPointerDrag', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('captures pointer, throttles pointermove via rAF, and commits once on pointerup', () => {
    const queuedFrames: FrameRequestCallback[] = [];
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      queuedFrames.push(cb);
      return queuedFrames.length;
    });
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    const onCommit = vi.fn();
    const onApplyDom = vi.fn();

    const { getByTestId } = render(
      <DragHarness value={50} onCommit={onCommit} onApplyDom={onApplyDom} />
    );
    const target = getByTestId('drag-target');
    const setCapture = vi.fn();
    const releaseCapture = vi.fn();
    target.setPointerCapture = setCapture;
    target.releasePointerCapture = releaseCapture;

    onApplyDom.mockClear();

    fireEvent.pointerDown(target, { clientX: 25, pointerId: 7 });
    expect(setCapture).toHaveBeenCalledWith(7);
    expect(onApplyDom).toHaveBeenLastCalledWith(25);
    expect(onCommit).not.toHaveBeenCalled();

    // Multiple pointer moves before next frame coalesce into one rAF
    fireEvent.pointerMove(target, { clientX: 40, pointerId: 7 });
    fireEvent.pointerMove(target, { clientX: 65, pointerId: 7 });
    expect(rafSpy).toHaveBeenCalledTimes(1);
    expect(onApplyDom).toHaveBeenCalledTimes(1);

    // Execute queued animation frame
    queuedFrames[0](16);
    expect(onApplyDom).toHaveBeenLastCalledWith(65);

    // Queue another move and end drag before frame runs -> cancels rAF and commits
    fireEvent.pointerMove(target, { clientX: 80, pointerId: 7 });
    fireEvent.pointerUp(target, { clientX: 80, pointerId: 7 });
    expect(cancelSpy).toHaveBeenCalledWith(2);
    expect(releaseCapture).toHaveBeenCalledWith(7);
    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(onCommit).toHaveBeenCalledWith(80);
  });

  it('commits on pointercancel and flushes pending value on unmount only while dragging', () => {
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 42);

    const onCommit = vi.fn();
    const onApplyDom = vi.fn();

    // Pointer cancel commits
    const first = render(<DragHarness value={50} onCommit={onCommit} onApplyDom={onApplyDom} />);
    const t1 = first.getByTestId('drag-target');
    fireEvent.pointerDown(t1, { clientX: 30, pointerId: 1 });
    fireEvent.pointerMove(t1, { clientX: 70, pointerId: 1 });
    fireEvent.pointerCancel(t1, { pointerId: 1 });
    expect(onCommit).toHaveBeenCalledWith(70);
    first.unmount();

    // Idle unmount does NOT flush onCommit
    onCommit.mockClear();
    const idle = render(<DragHarness value={50} onCommit={onCommit} onApplyDom={onApplyDom} />);
    idle.unmount();
    expect(onCommit).not.toHaveBeenCalled();

    // Active drag unmount cancels rAF first and flushes onCommit
    const active = render(<DragHarness value={50} onCommit={onCommit} onApplyDom={onApplyDom} />);
    const t3 = active.getByTestId('drag-target');
    fireEvent.pointerDown(t3, { clientX: 20, pointerId: 2 });
    fireEvent.pointerMove(t3, { clientX: 90, pointerId: 2 });
    active.unmount();
    expect(cancelSpy).toHaveBeenCalledWith(42);
    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(onCommit).toHaveBeenCalledWith(90);
  });

  it('applies DOM updates synchronously when requestAnimationFrame is unavailable', () => {
    const originalRaf = window.requestAnimationFrame;
    // @ts-expect-error testing missing rAF fallback
    window.requestAnimationFrame = undefined;
    try {
      const onCommit = vi.fn();
      const onApplyDom = vi.fn();
      const { getByTestId } = render(
        <DragHarness value={50} onCommit={onCommit} onApplyDom={onApplyDom} />
      );
      const target = getByTestId('drag-target');
      onApplyDom.mockClear();

      fireEvent.pointerDown(target, { clientX: 15, pointerId: 3 });
      fireEvent.pointerMove(target, { clientX: 55, pointerId: 3 });
      expect(onApplyDom).toHaveBeenLastCalledWith(55);
    } finally {
      window.requestAnimationFrame = originalRaf;
    }
  });
});
