import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import limeKilnDataset from '../data/limeKilnIncidents.json';
import { LIME_KILN_SUMMARY } from '../data/limeKilnSummary';
import ExploreBelowFold from './ExploreBelowFold';
import LimeKilnSafetyDossier from './LimeKilnSafetyDossier';
import StoryReaderModal from './StoryReaderModal';

const PRIVATE_LEAK_RE = /\b(?:Trent Terrace|962 Leek Road|No\.\s*962|ST1\s*6AT)\b|#private\/962/i;

describe('LimeKilnSafetyDossier & deduplicated evidence register', () => {
  it('keeps lightweight LIME_KILN_SUMMARY in exact parity with limeKilnIncidents.json', () => {
    expect(LIME_KILN_SUMMARY.documentedIncidents).toBe(limeKilnDataset.summary.documentedIncidents);
    expect(LIME_KILN_SUMMARY.stats19Collisions).toBe(
      limeKilnDataset.summary.stats19Baseline.collisions
    );
    expect(LIME_KILN_SUMMARY.stats19Casualties).toBe(
      limeKilnDataset.summary.stats19Baseline.casualties
    );
    expect(LIME_KILN_SUMMARY.stats19Vehicles).toBe(
      limeKilnDataset.summary.stats19Baseline.vehicles
    );
    expect(LIME_KILN_SUMMARY.stats19Serious).toBe(limeKilnDataset.summary.stats19Baseline.serious);
    expect(LIME_KILN_SUMMARY.stats19Slight).toBe(limeKilnDataset.summary.stats19Baseline.slight);
    expect(LIME_KILN_SUMMARY.stats19Darkness).toBe(
      limeKilnDataset.summary.stats19Baseline.inDarkness
    );
    expect(LIME_KILN_SUMMARY.stats19WetDampIcy).toBe(
      limeKilnDataset.summary.stats19Baseline.wetDampIcy
    );
    expect(LIME_KILN_SUMMARY.corroboratedPressIncidents).toBe(
      limeKilnDataset.summary.byReliabilityTier.corroborated_press
    );
    expect(LIME_KILN_SUMMARY.unverifiedLeads).toBe(limeKilnDataset.summary.unverifiedLeads);
    expect(LIME_KILN_SUMMARY.historicalSummariesCount).toBe(
      limeKilnDataset.historicalSummaries.length
    );
    expect(LIME_KILN_SUMMARY.nearbyApproachContextCount).toBe(
      limeKilnDataset.nearbyApproachContext.length
    );
  });

  it('deduplicates every incident and attaches multi-source evidence without double-counting', () => {
    const ids = new Set(limeKilnDataset.incidents.map((i) => i.id));
    expect(ids.size).toBe(limeKilnDataset.incidents.length);

    const stats19Ids = limeKilnDataset.incidents
      .map((i) => i.stats19CollisionIndex)
      .filter(Boolean);
    expect(new Set(stats19Ids).size).toBe(stats19Ids.length);
    expect(stats19Ids.length).toBe(268);

    const sep2025 = limeKilnDataset.incidents.filter(
      (i) => i.stats19CollisionIndex === '2025211643491'
    );
    expect(sep2025).toHaveLength(1);
    expect(sep2025[0].evidence.some((e) => e.type === 'crashview')).toBe(true);
    expect(sep2025[0].evidence.some((e) => e.type === 'press')).toBe(true);
    expect(sep2025[0].evidence.some((e) => e.type === 'social_discussion')).toBe(true);

    const dec2026 = limeKilnDataset.incidents.filter((i) => i.date === '2026-12-31');
    expect(dec2026).toHaveLength(1);
    expect(dec2026[0].reliabilityTier).toBe('corroborated_press');
    expect(dec2026[0].severity).toBe('slight');
    expect(dec2026[0].casualties).toBe(2);
    expect(dec2026[0].time).toBe('12:07');
  });

  it('renders honest unknown-lifetime banner, auto-derived KPIs, SVG charts, and zero #private/962 leaks', () => {
    const { container } = render(
      <LimeKilnSafetyDossier onClose={vi.fn()} onReadStory={vi.fn()} onJumpToMainMap={vi.fn()} />
    );

    const banner = screen.getByTestId('lime-kiln-honest-counting-banner');
    expect(within(banner).getByText(/True lifetime total: Unknown/i)).toBeTruthy();
    expect(within(banner).getByText(/268 official DfT STATS19 collisions/i)).toBeTruthy();

    const kpiStrip = screen.getByTestId('lime-kiln-kpi-strip');
    expect(
      within(kpiStrip).getByText(String(limeKilnDataset.summary.documentedIncidents))
    ).toBeTruthy();

    const charts = screen.getByTestId('lime-kiln-svg-charts');
    expect(charts.querySelectorAll('svg').length).toBe(3);

    expect(PRIVATE_LEAK_RE.test(container.textContent ?? '')).toBe(false);
    expect(PRIVATE_LEAK_RE.test(JSON.stringify(limeKilnDataset))).toBe(false);
  });

  it('filters incidents dynamically by severity and reliability tier and updates KPI totals', async () => {
    const user = userEvent.setup();
    render(
      <LimeKilnSafetyDossier onClose={vi.fn()} onReadStory={vi.fn()} onJumpToMainMap={vi.fn()} />
    );

    const reliabilitySelect = screen.getByLabelText(/Reliability Tier/i);
    await user.selectOptions(reliabilitySelect, 'corroborated_press');

    const timeline = screen.getByTestId('lime-kiln-timeline');
    expect(within(timeline).getByText(/31 Dec 2026/i)).toBeTruthy();
    expect(
      within(timeline).getAllByText(/West Midlands Ambulance Service/i).length
    ).toBeGreaterThanOrEqual(1);

    const resetBtn = screen.getByRole('button', { name: /Reset Filters/i });
    await user.click(resetBtn);

    const severitySelect = screen.getByLabelText(/^Severity$/i);
    await user.selectOptions(severitySelect, 'serious');
    const kpiStrip = screen.getByTestId('lime-kiln-kpi-strip');
    expect(
      within(kpiStrip).getAllByText(String(limeKilnDataset.summary.bySeverity.serious)).length
    ).toBeGreaterThanOrEqual(2);
  });

  it('shows exact 28 mapped approach pin count, matching legend swatches, and zero raw repo paths or commands', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <LimeKilnSafetyDossier onClose={vi.fn()} onReadStory={vi.fn()} onJumpToMainMap={vi.fn()} />
    );

    const text = container.textContent ?? '';
    expect(text).not.toContain('docs/lime-kiln-research-log.md');
    expect(text).not.toContain('npm run research:lime-kiln-stats19');
    expect(text).not.toContain('corroborated_press');

    const mapRegion = screen.getByRole('region', {
      name: /Interactive Lime Kiln Junction collision map/i,
    });
    expect(mapRegion).toBeTruthy();

    expect(screen.getByText(/280 junction pins/i)).toBeTruthy();
    const toggleBtn = screen.getByRole('button', {
      name: /Show Nearby Approach Context \(28 mapped, >75m\)/i,
    });
    await user.click(toggleBtn);

    expect(
      screen.getByRole('button', { name: /Hide Nearby Approach Context \(28 mapped\)/i })
    ).toBeTruthy();
    expect(screen.getByText(/280 junction \+ 28 approach pins/i)).toBeTruthy();

    const legend = screen.getByTestId('lime-kiln-map-legend');
    expect(within(legend).getByText(/Nearby Approach \(>75m, non-fatal, 26\)/i)).toBeTruthy();
    expect(within(legend).getByText(/Nearby Approach \(>75m, fatal, 2\)/i)).toBeTruthy();
    expect(legend.innerHTML).not.toContain('bg-fuchsia-400');
  });

  it('renders all 20 council studies chronologically with reliability badges and supports unknown light/surface filters & pagination', async () => {
    const user = userEvent.setup();
    render(
      <LimeKilnSafetyDossier onClose={vi.fn()} onReadStory={vi.fn()} onJumpToMainMap={vi.fn()} />
    );

    const studiesList = screen.getByTestId('lime-kiln-council-studies');
    const studyItems = within(studiesList).getAllByRole('listitem');
    expect(studyItems).toHaveLength(20);
    // Most recent first (2026-12-08) and oldest last (1963)
    expect(studyItems[0].textContent).toContain('8 Dec 2026');
    expect(studyItems[studyItems.length - 1].textContent).toContain('1963');
    expect(within(studyItems[0]).getByText(/Official Primary|Corroborated Press/i)).toBeTruthy();

    // Pagination: initially 25 articles, clicking Show more loads 50
    const timeline = screen.getByTestId('lime-kiln-timeline');
    expect(within(timeline).getAllByRole('article')).toHaveLength(25);
    await user.click(screen.getByRole('button', { name: /Show more incidents/i }));
    expect(within(timeline).getAllByRole('article')).toHaveLength(50);

    // Unknown lighting filter -> 3 rows
    const lightSelect = screen.getByLabelText(/Lighting Condition/i);
    await user.selectOptions(lightSelect, 'unknown');
    expect(within(timeline).getAllByRole('article')).toHaveLength(3);
    const severityChart = screen.getByRole('img', { name: /Severity breakdown:/i });
    expect(severityChart.getAttribute('aria-label')).toContain('Unconfirmed');

    // Reset and test unknown road surface -> 12 rows
    await user.click(screen.getByRole('button', { name: /Reset Filters/i }));
    const surfaceSelect = screen.getByLabelText(/Road Surface/i);
    await user.selectOptions(surfaceSelect, 'unknown');
    expect(within(timeline).getAllByRole('article')).toHaveLength(12);
  });

  it('renders proper pluralization ("0 unverified leads") on the Spotlight Card and wires Story-to-Dossier navigation in StoryReaderModal', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <ExploreBelowFold
        selectedAdventure={null}
        setSelectedAdventure={vi.fn()}
        proximityFilter="all"
        setProximityFilter={vi.fn()}
        initialQuery={null}
        focusRequestNonce={0}
        initialAdventureId={null}
        isOnline={true}
        offlineTrailStatus={{
          savedTrailCount: 0,
          savingTrailId: null,
          offlineError: null,
          saveTrail: vi.fn(),
          isTrailSaved: () => false,
        }}
        onSelectTab={vi.fn()}
        isPreparingPrint={false}
        onOpenStory={vi.fn()}
      />
    );

    const spotlight = screen.getByTestId('lime-kiln-spotlight-card');
    expect(within(spotlight).getByText(/0 unverified leads/i)).toBeTruthy();
    unmount();

    const onOpenDossier = vi.fn();
    render(
      <StoryReaderModal
        storyId="lime-kiln-junction-road-safety"
        storyIds={['lime-kiln-junction-road-safety']}
        onClose={vi.fn()}
        onShowOnMap={vi.fn()}
        onOpenLimeKilnDossier={onOpenDossier}
        onSelectImage={vi.fn()}
      />
    );

    const dossierBtn = await screen.findByRole('button', {
      name: /Open Interactive Road-Safety Dossier/i,
    });
    await user.click(dossierBtn);
    expect(onOpenDossier).toHaveBeenCalledTimes(1);
  });
});
