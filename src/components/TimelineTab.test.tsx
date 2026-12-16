import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TIMELINE } from '../data/timelineData';
import { TIMELINE_SPATIAL_LAYERS } from '../data/timelineSpatialLayers';
import { getTimelineRecordId } from '../utils/recordIds';
import TimelineTab from './TimelineTab';

describe('TimelineTab — era-scoped synchronized map plate override', () => {
  it('clears manual alternate map plate override when hovering an event from a different era in All mode and does not resurrect it on return', async () => {
    const user = userEvent.setup();
    render(<TimelineTab />);

    const mapPanel = screen.getByLabelText(/Synchronized Era Map/i);
    const allLayer = TIMELINE_SPATIAL_LAYERS.All;
    expect(allLayer.alternateMapFiles.length).toBeGreaterThan(0);

    // Click an alternate map thumbnail while in 'All' era
    const altButtons = within(mapPanel).getAllByRole('button', { pressed: false });
    const altThumb = altButtons.find((btn) => btn.hasAttribute('aria-pressed'));
    if (!altThumb) throw new Error('Expected alternate map thumbnail button');
    await user.click(altThumb);
    expect(altThumb.getAttribute('aria-pressed')).toBe('true');

    // Hover an event from 'Victorian'
    const victorianEvent = TIMELINE.find((e) => e.era === 'Victorian');
    if (!victorianEvent) throw new Error('Expected Victorian timeline event');
    const victorianArticle = document.querySelector(
      `[data-record-id="${getTimelineRecordId(victorianEvent.id)}"]`
    );
    if (!victorianArticle) throw new Error('Expected Victorian article element');
    fireEvent.mouseEnter(victorianArticle);

    // The active spatial map should now display the Victorian primary plate
    const victorianPrimary = TIMELINE_SPATIAL_LAYERS.Victorian.mapFile;
    const previewImg = within(mapPanel).getAllByRole('img')[0];
    expect(previewImg.getAttribute('src') ?? '').toContain(
      victorianPrimary.replace(/\.[^.]+$/, '')
    );

    // Select an alternate plate in Victorian
    const victorianAltBtns = within(mapPanel)
      .getAllByRole('button')
      .filter((btn) => btn.getAttribute('aria-pressed') === 'false');
    expect(victorianAltBtns.length).toBeGreaterThan(0);
    await user.click(victorianAltBtns[0]);
    expect(victorianAltBtns[0].getAttribute('aria-pressed')).toBe('true');

    // Move to a Medieval event — override must clear to Medieval's primary plate
    const medievalEvent = TIMELINE.find((e) => e.era === 'Medieval');
    if (!medievalEvent) throw new Error('Expected Medieval timeline event');
    const medievalArticle = document.querySelector(
      `[data-record-id="${getTimelineRecordId(medievalEvent.id)}"]`
    );
    if (!medievalArticle) throw new Error('Expected Medieval article element');
    fireEvent.mouseEnter(medievalArticle);

    const medievalPrimary = TIMELINE_SPATIAL_LAYERS.Medieval.mapFile;
    const medievalImg = within(mapPanel).getAllByRole('img')[0];
    expect(medievalImg.getAttribute('src') ?? '').toContain(
      medievalPrimary.replace(/\.[^.]+$/, '')
    );

    // Return to the Victorian event — must show primary plate, NOT resurrect old override
    fireEvent.mouseEnter(victorianArticle);
    const returnedImg = within(mapPanel).getAllByRole('img')[0];
    expect(returnedImg.getAttribute('src') ?? '').toContain(
      victorianPrimary.replace(/\.[^.]+$/, '')
    );
  });

  it('clears manual plate override when controlled selectedEra prop changes or on search focus handoff in All mode', async () => {
    const user = userEvent.setup();
    const onEraChange = vi.fn();
    const { rerender } = render(<TimelineTab selectedEra="Victorian" onEraChange={onEraChange} />);

    const mapPanel = screen.getByLabelText(/Synchronized Era Map/i);
    const victorianAlts = within(mapPanel)
      .getAllByRole('button')
      .filter((btn) => btn.getAttribute('aria-pressed') === 'false');
    expect(victorianAlts.length).toBeGreaterThan(0);
    await user.click(victorianAlts[0]);
    expect(victorianAlts[0].getAttribute('aria-pressed')).toBe('true');

    // Hovering another event inside the same locked era preserves the user's manual plate selection
    const secondVictorian = TIMELINE.filter((e) => e.era === 'Victorian')[1];
    if (secondVictorian) {
      const secondArticle = document.querySelector(
        `[data-record-id="${getTimelineRecordId(secondVictorian.id)}"]`
      );
      if (secondArticle) {
        fireEvent.mouseEnter(secondArticle);
      }
    }
    expect(victorianAlts[0].getAttribute('aria-pressed')).toBe('true');

    // Controlled era change clears override and displays the new era's primary plate
    rerender(<TimelineTab selectedEra="Post-War" onEraChange={onEraChange} />);
    const postWarPrimary = TIMELINE_SPATIAL_LAYERS['Post-War'].mapFile;
    expect(within(mapPanel).getAllByRole('img')[0].getAttribute('src') ?? '').toContain(
      postWarPrimary.replace(/\.[^.]+$/, '')
    );

    // Search focus handoff in 'All' mode clears any override and switches to focused event's era primary plate
    rerender(<TimelineTab selectedEra="All" onEraChange={onEraChange} />);
    const allAlts = within(mapPanel)
      .getAllByRole('button')
      .filter((btn) => btn.getAttribute('aria-pressed') === 'false');
    await user.click(allAlts[0]);

    const medievalEvent = TIMELINE.find((e) => e.era === 'Medieval');
    if (!medievalEvent) throw new Error('Expected Medieval timeline event');
    rerender(
      <TimelineTab
        selectedEra="All"
        onEraChange={onEraChange}
        focusedItemId={getTimelineRecordId(medievalEvent.id)}
        focusRequestNonce={1}
      />
    );
    const medievalPrimary = TIMELINE_SPATIAL_LAYERS.Medieval.mapFile;
    expect(within(mapPanel).getAllByRole('img')[0].getAttribute('src') ?? '').toContain(
      medievalPrimary.replace(/\.[^.]+$/, '')
    );
  });
});
