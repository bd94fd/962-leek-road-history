import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TabErrorBoundary } from './TabErrorBoundary';

function ThrowingSection({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Simulated section render failure');
  }
  return <div>Recovered archive section</div>;
}

function ControlledChild({ getShouldThrow }: { getShouldThrow: () => boolean }) {
  return <ThrowingSection shouldThrow={getShouldThrow()} />;
}

describe('TabErrorBoundary', () => {
  it('catches render errors, shows alert fallback, and recovers on Retry section click', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    let shouldThrow = true;

    try {
      render(
        <TabErrorBoundary resetKey="overview">
          <ControlledChild getShouldThrow={() => shouldThrow} />
        </TabErrorBoundary>
      );

      expect(screen.getByRole('alert')).toBeTruthy();
      expect(screen.getByRole('heading', { name: /Unable to load archive section/i })).toBeTruthy();

      shouldThrow = false;
      await user.click(screen.getByRole('button', { name: 'Retry section' }));

      expect(screen.queryByRole('alert')).toBeNull();
      expect(screen.getByText('Recovered archive section')).toBeTruthy();
    } finally {
      consoleErrorSpy.mockRestore();
    }
  });

  it('resets error state automatically when resetKey changes', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const { rerender } = render(
        <TabErrorBoundary resetKey="timeline">
          <ThrowingSection shouldThrow={true} />
        </TabErrorBoundary>
      );

      expect(screen.getByRole('alert')).toBeTruthy();

      rerender(
        <TabErrorBoundary resetKey="gallery">
          <ThrowingSection shouldThrow={false} />
        </TabErrorBoundary>
      );

      expect(screen.queryByRole('alert')).toBeNull();
      expect(screen.getByText('Recovered archive section')).toBeTruthy();
    } finally {
      consoleErrorSpy.mockRestore();
    }
  });
});
