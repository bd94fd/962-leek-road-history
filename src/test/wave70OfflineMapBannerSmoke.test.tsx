import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useEffect, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../components/HistoricMapTab', () => ({
  default: function StubHistoricMapTab({
    forceLocalPlatesNonce = 0,
    onTileModeChange,
  }: {
    forceLocalPlatesNonce?: number;
    onTileModeChange?: (mode: 'live' | 'local') => void;
  }) {
    const [tileMode, setTileMode] = useState<'live' | 'local'>('live');

    useEffect(() => {
      if (forceLocalPlatesNonce > 0) {
        setTileMode('local');
      }
    }, [forceLocalPlatesNonce]);

    useEffect(() => {
      onTileModeChange?.(tileMode);
    }, [onTileModeChange, tileMode]);

    return (
      <div data-testid="stub-historic-map" data-tile-mode={tileMode}>
        Map tile mode: {tileMode}
      </div>
    );
  },
}));

import App from '../App';

describe('Wave 70 — App OfflineStatusBanner Use Local Plates smoke test', () => {
  it('renders the OfflineStatusBanner Use Local Plates action on Map tab and switches map tile mode to local plates', async () => {
    const originalOnLineDescriptor = Object.getOwnPropertyDescriptor(Navigator.prototype, 'onLine');
    Object.defineProperty(navigator, 'onLine', {
      value: true,
      configurable: true,
    });

    try {
      window.history.replaceState(null, '', '/#tab=map');
      const user = userEvent.setup();
      render(<App />);

      const mapStub = await screen.findByTestId('stub-historic-map', {}, { timeout: 5000 });
      expect(mapStub.getAttribute('data-tile-mode')).toBe('live');

      // Simulate going offline while mapTileMode is 'live'
      Object.defineProperty(navigator, 'onLine', {
        value: false,
        configurable: true,
      });
      act(() => {
        window.dispatchEvent(new Event('offline'));
      });

      const banner = await screen.findByTestId('offline-status-banner', {}, { timeout: 5000 });
      const useLocalBtn = within(banner).getByRole('button', { name: /Use Local Plates/i });
      await user.click(useLocalBtn);

      await waitFor(() => {
        expect(screen.getByTestId('stub-historic-map').getAttribute('data-tile-mode')).toBe(
          'local'
        );
        expect(
          within(screen.getByTestId('offline-status-banner')).queryByRole('button', {
            name: /Use Local Plates/i,
          })
        ).toBeNull();
      });
    } finally {
      if (originalOnLineDescriptor) {
        Object.defineProperty(Navigator.prototype, 'onLine', originalOnLineDescriptor);
      } else {
        Object.defineProperty(navigator, 'onLine', {
          value: true,
          configurable: true,
        });
      }
    }
  });
});
