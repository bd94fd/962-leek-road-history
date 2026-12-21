import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('leaflet', async () => {
  const { createLeafletMockState, createLeafletModuleMock } = await import(
    './components/HistoricMapTab.testUtils'
  );
  return createLeafletModuleMock(createLeafletMockState());
});

vi.mock('./data/sources', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./data/sources')>();
  const { OVERVIEW_SOURCES } = await import('./data/overviewSources');
  const sliced: Record<string, (typeof actual.SOURCES)[keyof typeof actual.SOURCES]> = {
    ...OVERVIEW_SOURCES,
  };
  let extra = 0;
  for (const [id, record] of Object.entries(actual.SOURCES)) {
    if (id in sliced) continue;
    sliced[id] = record;
    extra += 1;
    if (extra >= 30) break;
  }
  return { ...actual, SOURCES: sliced };
});

import App from './App';
import LightboxModal from './components/LightboxModal';
import { ARCHIVAL_DATASET, deriveBayNumberingBridge } from './data/deriveHistory';
import { GALLERY_BY_FILE, GALLERY_ITEMS } from './data/galleryData';
import {
  AUDIT_CORRECTIONS,
  GALLERY_COUNT,
  HERO_GALLERY_ITEM,
  KEY_FACTS,
  RESIDENT_SUMMARY,
  VIDEOS,
} from './data/overviewData';
import { OVERVIEW_EVIDENCE_STUBS } from './data/overviewEvidence';
import { OVERVIEW_SOURCES } from './data/overviewSources';
import { RESIDENTS } from './data/residentsData';
import { SOURCES, type SourceId } from './data/sources';
import { TIMELINE } from './data/timelineData';
import { prefersReducedMotion } from './utils/motion';

function must<T>(value: T | null | undefined, label = 'value'): T {
  if (value === null || value === undefined) {
    throw new Error(`Expected ${label} to be defined`);
  }
  return value;
}

describe('962 Leek Road House History Archive — core shell, navigation & Explore tests', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    localStorage.clear();
  });

  it('renders skip link, semantic landmarks, Overview key facts, citations, films with new-tab notices, and distinct hero alt text under Our House (#tab=overview)', async () => {
    window.history.replaceState(null, '', '/#tab=overview');
    render(<App />);

    // Skip link & semantic landmarks
    const skipLink = screen.getByRole('link', { name: 'Skip to main content' });
    expect(skipLink.getAttribute('href')).toBe('#main-content');
    expect(screen.getByRole('banner')).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Archive sections' })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Mobile navigation' })).toBeTruthy();
    const main = screen.getByRole('main');
    expect(main.getAttribute('id')).toBe('main-content');
    expect(screen.getByRole('contentinfo')).toBeTruthy();

    expect(
      screen.getByRole('heading', { level: 1, name: /Bucknall & the Caldon Canal/i })
    ).toBeTruthy();
    expect(await screen.findByRole('heading', { level: 2, name: 'Key Findings' })).toBeTruthy();
    expect(screen.getAllByText(/Nos\. 16–81/i).length).toBeGreaterThan(0);

    for (const fact of KEY_FACTS) {
      expect(screen.getByText(fact.label)).toBeTruthy();
      expect(screen.getByText(fact.value)).toBeTruthy();
    }

    // Clickable inline citation check (e.g. 962 EPC certificate) with new-tab notice
    const user = userEvent.setup();
    const epcFactCard = screen.getByText('EPC & Floor Area').closest('div');
    expect(epcFactCard).toBeTruthy();
    const epcDisclosure = within(epcFactCard as HTMLElement).getByTestId(
      'citation-disclosure-toggle'
    );
    await user.click(epcDisclosure);
    const epcCitationLink = screen.getAllByRole('link', {
      name: /962 Leek Road EPC \(0857-2826-7964-9103-2761\)/i,
    })[0];
    expect(epcCitationLink.getAttribute('href')).toBe(
      'https://find-energy-certificate.service.gov.uk/energy-certificate/0857-2826-7964-9103-2761'
    );
    expect(epcCitationLink.getAttribute('target')).toBe('_blank');
    expect(epcCitationLink.getAttribute('rel')).toContain('noopener');
    expect(epcCitationLink.textContent).toContain('(opens in new tab)');

    const auditDisclosure = screen.getByTestId('overview-how-we-verified') as HTMLDetailsElement;
    expect(auditDisclosure.open).toBe(false);
    expect(screen.getByText(/How we verified this/i)).toBeTruthy();
    fireEvent.click(auditDisclosure.querySelector('summary') as HTMLElement);
    for (const row of AUDIT_CORRECTIONS) {
      expect(screen.getByText(row.premise)).toBeTruthy();
    }

    expect(
      screen.getByRole('heading', { level: 2, name: 'Geology, Mining & Environmental Context' })
    ).toBeTruthy();
    expect(screen.getByText(/Pennine Middle Coal Measures/i)).toBeTruthy();
    expect(screen.getAllByText(/033FWF3TRENT03/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/61283/i).length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: /13 sources · 13 Official/i }));
    await user.click(screen.getByRole('button', { name: /Show all 13 sources/i }));
    const brownfield61283Link = screen.getByRole('link', {
      name: /Brownfield Land Register Ref 61283/i,
    });
    expect(brownfield61283Link.getAttribute('href')).toBe(
      'https://www.planning.data.gov.uk/entity/1715889'
    );

    expect(screen.getByRole('heading', { level: 2, name: 'Archival & Local Films' })).toBeTruthy();
    for (const video of VIDEOS) {
      const link = screen.getByRole('link', {
        name: new RegExp(video.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'),
      });
      expect(link.getAttribute('href')).toBe(video.url);
      expect(link.getAttribute('rel')).toContain('noopener');
      expect(link.textContent).toContain('(opens in new tab)');
    }

    // Hero image uses distinct descriptive alt inside a semantic <button>
    const heroImage = screen.getByAltText(HERO_GALLERY_ITEM.alt);
    expect(heroImage.closest('button')).toBeTruthy();
    expect(heroImage.getAttribute('src')).toBe(
      HERO_GALLERY_ITEM.variant?.w800 ??
        HERO_GALLERY_ITEM.variant?.thumbNative ??
        HERO_GALLERY_ITEM.variant?.full
    );
    expect(heroImage.getAttribute('width')).toBe('760');
    expect(heroImage.getAttribute('height')).toBe('530');
    expect(heroImage.getAttribute('decoding')).toBe('sync');
    expect(heroImage.getAttribute('fetchpriority')).toBe('high');

    const heroPicture = heroImage.closest('picture');
    expect(heroPicture).toBeTruthy();
    const sources = Array.from(must(heroPicture, 'heroPicture').querySelectorAll('source'));
    expect(sources[0]?.getAttribute('type')).toBe('image/avif');
    expect(sources[1]?.getAttribute('type')).toBe('image/webp');
    const webpSource = sources[1];
    expect(must(webpSource, 'webpSource').getAttribute('srcset')).toContain(
      '/images/optimized/facade_966_964_962_leek_road.480w.'
    );
    expect(must(webpSource, 'webpSource').getAttribute('srcset')).toContain(
      '/images/optimized/facade_966_964_962_leek_road.full.'
    );
    expect(must(webpSource, 'webpSource').getAttribute('sizes')).toBe(
      '(min-width: 1024px) 500px, 100vw'
    );
  });

  it('supports WAI-ARIA tablist keyboard navigation (ArrowRight/ArrowLeft/Home/End) across all 3 primary tabs', async () => {
    const user = userEvent.setup();
    render(<App />);

    const tablist = screen.getByRole('tablist', { name: 'Archive sections' });
    const tabs = within(tablist).getAllByRole('tab');
    expect(tabs).toHaveLength(3);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[0].getAttribute('tabindex')).toBe('0');
    expect(tabs[1].getAttribute('tabindex')).toBe('-1');

    // Keyboard roving tabindex: ArrowRight -> Map, End -> 962 & Archive, ArrowLeft -> Map, Home -> Stories
    tabs[0].focus();
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(tabs[1]);
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: /Time Travel Map — Bucknall & Hanley/i,
      })
    ).toBeTruthy();

    await user.keyboard('{End}');
    expect(document.activeElement).toBe(tabs[2]);
    expect(tabs[2].getAttribute('aria-selected')).toBe('true');
    expect(await screen.findByRole('heading', { level: 2, name: 'Key Findings' })).toBeTruthy();

    await user.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(tabs[1]);
    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: /Time Travel Map — Bucknall & Hanley/i,
      })
    ).toBeTruthy();

    await user.keyboard('{Home}');
    expect(document.activeElement).toBe(tabs[0]);
    expect(
      screen.getByRole('heading', { level: 2, name: /Walks Through Time in Bucknall & Hanley/i })
    ).toBeTruthy();
    expect(screen.getByRole('tabpanel')).toBeTruthy();
  });

  it('switches across all 8 962 & Archive sub-tabs starting at /#tab=overview and renders verified residents', async () => {
    window.history.replaceState(null, '', '/#tab=overview');
    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByRole('heading', { level: 2, name: 'Key Findings' })).toBeTruthy();

    const houseTablist = await screen.findByRole(
      'tablist',
      { name: '962 & Archive sections' },
      { timeout: 5000 }
    );
    const houseTabs = within(houseTablist).getAllByRole('tab');
    expect(houseTabs).toHaveLength(8);
    expect(
      within(houseTablist).getByRole('tab', { name: '962 Overview' }).getAttribute('aria-selected')
    ).toBe('true');

    const houseTabExpectations: {
      tabName: string | RegExp;
      heading: string | RegExp;
      content: RegExp;
    }[] = [
      {
        tabName: 'Terrace (41 Bays)',
        heading: 'Terrace Block Geometry (21 + 20 Bays)',
        content: /Edwardian Elevation & Handed Pairing/i,
      },
      {
        tabName: 'Residents',
        heading: 'Verified Trent Terrace & Leek Road Residents',
        content: /George Henry Dutton/i,
      },
      {
        tabName: /^Pictures \(/,
        heading: `Verified Archive Pictures (${GALLERY_ITEMS.length})`,
        content: /Verified Archive Pictures/i,
      },
      {
        tabName: 'Timeline',
        heading: 'Story Chapters by Era',
        content: /Deep Time/i,
      },
      {
        tabName: 'Sold Prices',
        heading: '962 Leek Road — Complete 4-Sale Record',
        content: /Full Terrace Sold-Price Benchmark/i,
      },
      {
        tabName: 'Checklist',
        heading: 'Key Evidence & Records for 962 Leek Road',
        content: /Order TNA 1910 Valuation Survey/i,
      },
      {
        tabName: /^Sources \(/,
        heading: /Sources & Repositories/i,
        content: /Showing 1–/,
      },
    ];

    for (const { tabName, heading, content } of houseTabExpectations) {
      await user.click(within(houseTablist).getByRole('tab', { name: tabName }));
      expect(await screen.findByRole('heading', { level: 2, name: heading })).toBeTruthy();
      expect(screen.getAllByText(content).length).toBeGreaterThan(0);
    }

    await user.click(within(houseTablist).getByRole('tab', { name: 'Residents' }));
    expect(RESIDENTS).toHaveLength(6);
    expect(await screen.findByText(/6 confirmed pre-1950s anchor households/i)).toBeTruthy();
    expect(screen.getByText(/Nos\. 16–81/i)).toBeTruthy();
    expect(screen.getByText(/No\. 81 Trent Terrace/i)).toBeTruthy();
  });

  it('synchronises activeTab, galleryCategory, and open lightbox image with URL hash parameters and handles hashchange', async () => {
    window.history.replaceState(
      null,
      '',
      '/#tab=gallery&cat=Archive+Records&img=ia_1914_john_bull_41_trent_terrace.png'
    );
    const user = userEvent.setup();
    render(<App />);

    // Restores gallery tab, category filter, and open lightbox directly from URL hash
    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: `Verified Archive Pictures (${GALLERY_ITEMS.length})`,
      })
    ).toBeTruthy();
    const archiveRecordsCount = GALLERY_ITEMS.filter(
      (item) => item.category === 'Archive Records'
    ).length;
    expect(
      screen
        .getByRole('button', { name: `Archive Records (${archiveRecordsCount})` })
        .getAttribute('aria-pressed')
    ).toBe('true');
    expect(
      await screen.findByRole('button', { name: 'Close lightbox' }, { timeout: 10000 })
    ).toBeTruthy();
    expect(screen.queryByText('ia_1914_john_bull_41_trent_terrace.png')).toBeNull();
    const lightboxDialog = screen.getByRole('dialog');
    expect(within(lightboxDialog).getAllByText(/John Bull/i).length).toBeGreaterThan(0);

    // Closing lightbox clears img from hash while preserving tab & cat
    await user.click(screen.getByRole('button', { name: 'Close lightbox' }));
    expect(window.location.hash).toContain('tab=gallery');
    expect(window.location.hash).not.toContain('img=');

    // Simulating hashchange navigates to Residents tab
    act(() => {
      window.location.hash = '#tab=residents';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: 'Verified Trent Terrace & Leek Road Residents',
      })
    ).toBeTruthy();

    // Invalid hash falls back safely to Explore
    act(() => {
      window.location.hash = '#tab=nonexistent&img=does_not_exist.png';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: /Walks Through Time in Bucknall & Hanley/i,
      })
    ).toBeTruthy();
  });

  it('keeps decoupled Overview data, citations, and evidence stubs in sync with canonical archive modules', () => {
    const residentOrders = RESIDENTS.map((r) => r.numericOrder);
    const verifiedResidentYears = ARCHIVAL_DATASET.transcriptions
      .filter(
        (r) =>
          r.recordType === 'resident_attestation' &&
          r.transcriptionStatus === 'verified' &&
          r.evidenceConfidence === 'verified' &&
          Boolean(r.historicAddress?.numericOrder)
      )
      .flatMap((r) => {
        const s = String(r.resident?.earliestAttested ?? '').match(/^(\d{4})\b/)?.[1];
        const e = String(r.resident?.latestAttested ?? '').match(/^(\d{4})\b/)?.[1];
        return [s, e].filter(Boolean).map(Number);
      });
    expect(RESIDENT_SUMMARY).toEqual({
      count: RESIDENTS.length,
      minNo: Math.min(...residentOrders),
      maxNo: Math.max(...residentOrders),
      minYear: Math.min(...verifiedResidentYears),
      maxYear: Math.max(...verifiedResidentYears),
    });

    const targetBridge = deriveBayNumberingBridge(
      ARCHIVAL_DATASET.property.targetBayIndexFromRiver,
      ARCHIVAL_DATASET
    );
    expect(KEY_FACTS.find((f) => f.label === 'Modern Address')?.value).toBe(
      ARCHIVAL_DATASET.property.modernAddress
    );
    expect(KEY_FACTS.find((f) => f.label === 'Historic Name')?.value).toContain(
      ARCHIVAL_DATASET.property.historicTerraceName
    );
    expect(KEY_FACTS.find((f) => f.label === 'OS 25-inch Sheet')?.value).toBe(
      ARCHIVAL_DATASET.property.osSheet
    );
    expect(KEY_FACTS.find((f) => f.label === 'Terrace Position')?.value).toContain(
      `${ARCHIVAL_DATASET.property.targetBayIndexFromRiver}th bay from River Trent bridge`
    );
    expect(KEY_FACTS.find((f) => f.label === 'Pre-1950s Number')?.value).toBe(
      targetBridge.status === 'proven'
        ? `${targetBridge.pre1950sNumber} Trent Terrace (${targetBridge.primaryArchiveRef})`
        : 'Unproven (awaiting IR 58 / 1950s schedule / HMLR Title)'
    );

    for (const [id, record] of Object.entries(OVERVIEW_SOURCES)) {
      expect(record).toBe(SOURCES[id as SourceId]);
    }

    for (const stubs of Object.values(OVERVIEW_EVIDENCE_STUBS)) {
      for (const stub of stubs) {
        const canonical = GALLERY_BY_FILE.get(stub.file);
        expect(canonical).toBeDefined();
        expect(stub.caption).toBe(canonical?.caption);
        expect(stub.archiveRef).toBe(canonical?.archiveRef);
      }
    }
  });

  it('uses valid <dl> content model, solid control borders on inactive tabs, and 24x24px target size classes on citations and checklist', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/#tab=overview');
    render(<App />);

    // Overview <dl> group contains only <dt> and <dd> children across the unified 3-column Key Facts band
    const keyFactsDls = document.querySelectorAll('main dl');
    expect(keyFactsDls.length).toBe(1);
    const groups = document.querySelectorAll('main dl > div');
    expect(groups.length).toBe(KEY_FACTS.length);
    for (const group of groups) {
      const childTags = [...group.children].map((el) => el.tagName.toLowerCase());
      expect(childTags.every((tag) => tag === 'dt' || tag === 'dd')).toBe(true);
    }

    // Inactive navigation tabs use solid border-control-border without /70 opacity modifier
    const tabs = within(screen.getByRole('tablist', { name: 'Archive sections' })).getAllByRole(
      'tab'
    );
    const inactiveTabs = tabs.filter((t) => t.getAttribute('aria-selected') === 'false');
    expect(inactiveTabs.length).toBe(2);
    for (const tab of inactiveTabs) {
      expect(tab.className).toContain('border-control-border');
      expect(tab.className).not.toContain('border-[#8C8377]/70');
    }

    // CitationList links and Note buttons enforce 36px mobile / 28px desktop minimum target size classes
    const epcFactCard = screen.getByText('EPC & Floor Area').closest('div');
    await user.click(within(epcFactCard as HTMLElement).getByTestId('citation-disclosure-toggle'));
    const epcLink = screen.getAllByRole('link', {
      name: /962 Leek Road EPC/i,
    })[0];
    expect(epcLink.className).toContain('min-h-[36px]');
    expect(epcLink.className).toContain('sm:min-h-[28px]');
    expect(epcLink.className).toContain('min-w-[36px]');
    expect(epcLink.className).toContain('sm:min-w-[28px]');

    // ChecklistTab adds top separation above CitationList and Note buttons have upgraded target size classes
    await user.click(await screen.findByRole('tab', { name: 'Checklist' }, { timeout: 5000 }));
    const firstCheckbox = await screen.findByRole('checkbox', {
      name: /Order TNA 1910 Valuation Survey/i,
    });
    const citationWrapper = firstCheckbox.nextElementSibling as HTMLElement;
    expect(citationWrapper.className).toContain('pt-1.5');
    const noteButtons = screen.getAllByRole('button', { name: /Show verification note for/i });
    expect(noteButtons.length).toBeGreaterThan(0);
    for (const btn of noteButtons) {
      expect(btn.className).toContain('min-h-[36px]');
      expect(btn.className).toContain('sm:min-h-[28px]');
      expect(btn.className).toContain('min-w-[36px]');
      expect(btn.className).toContain('sm:min-w-[28px]');
    }
  });

  it('syncs --sticky-nav-height via ResizeObserver and cleans up on unmount', () => {
    const callbacks: ResizeObserverCallback[] = [];
    const disconnectMock = vi.fn();
    const observeMock = vi.fn();

    class MockResizeObserver {
      constructor(cb: ResizeObserverCallback) {
        callbacks.push(cb);
      }
      observe = observeMock;
      unobserve = vi.fn();
      disconnect = disconnectMock;
    }

    vi.stubGlobal('ResizeObserver', MockResizeObserver);
    const rectSpy = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 1200,
      height: 64,
      top: 0,
      left: 0,
      bottom: 64,
      right: 1200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    try {
      const { unmount } = render(<App />);
      expect(callbacks.length).toBeGreaterThanOrEqual(2);
      expect(observeMock.mock.calls.length).toBeGreaterThanOrEqual(2);
      expect(document.documentElement.style.getPropertyValue('--sticky-nav-height')).toBe('64px');
      expect(document.documentElement.style.getPropertyValue('--mobile-bottom-nav-height')).toBe(
        '64px'
      );

      rectSpy.mockReturnValue({
        width: 1200,
        height: 78,
        top: 0,
        left: 0,
        bottom: 78,
        right: 1200,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      });
      act(() => {
        for (const cb of callbacks) {
          cb([], {} as ResizeObserver);
        }
      });
      expect(document.documentElement.style.getPropertyValue('--sticky-nav-height')).toBe('78px');
      expect(document.documentElement.style.getPropertyValue('--mobile-bottom-nav-height')).toBe(
        '78px'
      );

      const observerCount = callbacks.length;
      unmount();
      expect(disconnectMock).toHaveBeenCalledTimes(observerCount);
      expect(document.documentElement.style.getPropertyValue('--sticky-nav-height')).toBe('');
      expect(document.documentElement.style.getPropertyValue('--mobile-bottom-nav-height')).toBe(
        ''
      );
    } finally {
      rectSpy.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it('preloads all 9 lazy tabs before window.print() and cleans up on afterprint', async () => {
    const user = userEvent.setup();
    let sectionsAtPrint = 0;
    let fallbacksAtPrint = -1;
    const originalPrint = window.print;
    const originalCompleteDesc = Object.getOwnPropertyDescriptor(
      HTMLImageElement.prototype,
      'complete'
    );
    const originalDecodeDesc = Object.getOwnPropertyDescriptor(
      HTMLImageElement.prototype,
      'decode'
    );
    const printSpy = vi.fn(() => {
      sectionsAtPrint = document.querySelectorAll('.print-section').length;
      fallbacksAtPrint = document.querySelectorAll('[data-testid="tab-loading-fallback"]').length;
    });
    Object.defineProperty(window, 'print', {
      configurable: true,
      writable: true,
      value: printSpy,
    });
    Object.defineProperty(HTMLImageElement.prototype, 'complete', {
      configurable: true,
      get: () => true,
    });
    Object.defineProperty(HTMLImageElement.prototype, 'decode', {
      configurable: true,
      writable: true,
      value: () => Promise.resolve(),
    });

    const removedGallery = GALLERY_ITEMS.splice(30);
    const removedTimeline = TIMELINE.splice(20);
    try {
      window.history.replaceState(null, '', '/#tab=overview');
      render(<App />);
      const printBtn = await screen.findByRole(
        'button',
        { name: 'Print Dossier' },
        { timeout: 5000 }
      );
      await user.click(printBtn);

      await waitFor(
        () => {
          expect(printSpy).toHaveBeenCalledTimes(1);
        },
        { timeout: 15000 }
      );
      expect(sectionsAtPrint).toBe(9);
      expect(fallbacksAtPrint).toBe(0);

      // Dispatch afterprint and confirm return to single-tab interactive mode
      act(() => {
        window.dispatchEvent(new Event('afterprint'));
      });
      await waitFor(() => {
        expect(document.querySelectorAll('.print-section')).toHaveLength(0);
      });
      expect(screen.getAllByRole('tabpanel').length).toBeGreaterThanOrEqual(1);
      expect(document.getElementById('panel-house')).toBeTruthy();
      expect(document.getElementById('house-panel-overview')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Print Dossier' }).hasAttribute('disabled')).toBe(
        false
      );
    } finally {
      GALLERY_ITEMS.push(...removedGallery);
      TIMELINE.push(...removedTimeline);
      Object.defineProperty(window, 'print', {
        configurable: true,
        writable: true,
        value: originalPrint,
      });
      if (originalCompleteDesc) {
        Object.defineProperty(HTMLImageElement.prototype, 'complete', originalCompleteDesc);
      } else {
        delete (HTMLImageElement.prototype as { complete?: unknown }).complete;
      }
      if (originalDecodeDesc) {
        Object.defineProperty(HTMLImageElement.prototype, 'decode', originalDecodeDesc);
      } else {
        delete (HTMLImageElement.prototype as { decode?: unknown }).decode;
      }
    }
  });

  it('uses a clean local-history masthead, moves Print Dossier into Our House, and places all 6 Key Facts in a unified 3-column hairline-divided band', async () => {
    window.history.replaceState(null, '', '/#tab=overview');
    render(<App />);

    const header = screen.getByRole('banner');
    // Clean local-history masthead with no house-dossier jargon or Print Dossier button
    expect(header.textContent).toContain('Bucknall & the Caldon Canal');
    expect(header.textContent).not.toContain('OS Sheet XII.14');
    expect(header.textContent).not.toContain('962 Leek Road');
    expect(within(header).queryByRole('button', { name: 'Print Dossier' })).toBeNull();

    // Print Dossier and OS Sheet XII.14 live inside the Our House research bar
    expect(
      await screen.findByRole('button', { name: 'Print Dossier' }, { timeout: 5000 })
    ).toBeTruthy();
    expect(document.body.textContent).toContain('OS Sheet XII.14');

    // Overview Key Facts <dl> uses a unified 3-column hairline-divided band below the hero split
    const keyFactsDls = [...document.querySelectorAll('main dl')];
    expect(keyFactsDls).toHaveLength(1);
    expect(keyFactsDls[0].className).toContain('grid-cols-1');
    expect(keyFactsDls[0].className).toContain('sm:grid-cols-2');
    expect(keyFactsDls[0].className).toContain('lg:grid-cols-3');

    // Hero citation links wrap cleanly across multiple lines with full-label title tooltips
    const user = userEvent.setup();
    const keyFactToggles = within(keyFactsDls[0] as HTMLElement).getAllByTestId(
      'citation-disclosure-toggle'
    );
    expect(keyFactToggles.length).toBe(KEY_FACTS.length);
    await user.click(keyFactToggles[0]);
    const heroLinks = within(keyFactsDls[0] as HTMLElement).getAllByRole('link');
    expect(heroLinks.length).toBeGreaterThan(0);
    for (const link of heroLinks) {
      expect(link.getAttribute('title')).toBeTruthy();
      expect(link.className).toContain('whitespace-normal');
      expect(link.querySelector('.truncate')).toBeNull();
    }
  });

  it('declares streamlined self-hosted WOFF2 fonts, Linux serif fallback, @theme font tokens, desktop-scoped gallery content-visibility, WebKit search cancel hiding, and reduced-motion CSS in src/index.css', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf-8');
    expect(css).toContain('inter-latin-wght-normal.woff2');
    expect(css).toContain('newsreader-latin-wght-normal.woff2');
    expect(css).toContain('jetbrains-mono-latin-400-normal.woff2');
    expect(css).toContain('jetbrains-mono-latin-600-normal.woff2');
    // Static and italic faces are pruned to minimize transfer
    expect(css).not.toContain('inter-latin-wght-italic.woff2');
    expect(css).not.toContain('newsreader-latin-wght-italic.woff2');
    expect(css).not.toContain('newsreader-latin-400-italic.woff2');
    expect(css).not.toContain('newsreader-latin-500-normal.woff2');
    expect(css).not.toContain('newsreader-latin-600-normal.woff2');
    expect(css).not.toContain('newsreader-latin-700-normal.woff2');
    expect(css).not.toContain('jetbrains-mono-latin-700-normal.woff2');
    expect(css).not.toMatch(/\.woff['")\s]/);
    expect(css).toContain("local('Liberation Serif')");
    expect(css).toContain('--font-sans:');
    expect(css).toContain('--font-serif:');
    expect(css).toContain('--font-mono:');
    expect(css).toContain('.gallery-card');
    expect(css).not.toMatch(/\.gallery-card\s*\{[^}]*content-visibility:\s*auto;/s);
    expect(css).not.toMatch(/\.explore-stories-section\s*\{[^}]*content-visibility:\s*auto;/s);
    expect(css).toContain('content-visibility: visible;');
    expect(css).toContain('::-webkit-search-cancel-button');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
  });

  it('keeps overviewData.ts and ExploreTab.tsx decoupled from imageManifest.json, preserves hero/count parity, and resolves hero #img= deep link synchronously', async () => {
    const overviewSrc = readFileSync(resolve(process.cwd(), 'src/data/overviewData.ts'), 'utf-8');
    const exploreSrc = readFileSync(
      resolve(process.cwd(), 'src/components/ExploreTab.tsx'),
      'utf-8'
    );
    expect(overviewSrc).not.toMatch(/from\s+['"]\.\/imageManifest\.json['"]/);
    expect(exploreSrc).not.toMatch(/from\s+['"]\.\.\/data\/galleryData['"]/);
    expect(GALLERY_COUNT).toBe(GALLERY_ITEMS.length);
    expect(HERO_GALLERY_ITEM).toEqual(GALLERY_BY_FILE.get(HERO_GALLERY_ITEM.file));

    window.history.replaceState(null, '', `/#img=${HERO_GALLERY_ITEM.file}`);
    render(<App />);
    const dialog = await screen.findByRole('dialog');
    expect(dialog.textContent).toContain(HERO_GALLERY_ITEM.caption);
  });

  it('omits .view-reveal opacity animation on initial mount and applies it on subsequent tab navigation', async () => {
    const user = userEvent.setup();
    render(<App />);

    const initialPanel = must(document.querySelector('[role="tabpanel"]'), 'initialPanel');
    expect(initialPanel.querySelector('.view-reveal')).toBeNull();

    await user.click(screen.getByRole('tab', { name: /962 & Archive/i }));
    const nextPanel = must(document.querySelector('[role="tabpanel"]'), 'nextPanel');
    expect(nextPanel.querySelector('.view-reveal')).toBeTruthy();
  });

  it('respects prefersReducedMotion() for utility checks and mobile tab scrollIntoView', async () => {
    const originalMatchMedia = window.matchMedia;
    const scrollIntoViewMock = vi.fn();
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollIntoViewMock;

    try {
      // Default motion
      window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as typeof window.matchMedia;
      expect(prefersReducedMotion()).toBe(false);

      // Reduced motion
      window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as typeof window.matchMedia;
      expect(prefersReducedMotion()).toBe(true);

      const user = userEvent.setup();
      render(<App />);
      const nav = screen.getByRole('navigation', { name: 'Archive sections' });
      Object.defineProperty(nav, 'scrollWidth', { configurable: true, value: 900 });
      Object.defineProperty(nav, 'clientWidth', { configurable: true, value: 360 });

      scrollIntoViewMock.mockClear();
      await user.click(screen.getByRole('tab', { name: '962 & Archive' }));
      expect(scrollIntoViewMock).toHaveBeenCalledWith(
        expect.objectContaining({ behavior: 'auto' })
      );
    } finally {
      window.matchMedia = originalMatchMedia;
      Element.prototype.scrollIntoView = originalScrollIntoView;
    }
  });

  it('renders the editorial Explore landing page by default with Walking Adventures, Story Reader modal, Show on Map links, mobile bottom nav, and Our House navigation', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Default landing view is Explore with editorial local-history hero & Stories Around Every Corner
    expect(
      screen.getByRole('heading', { level: 2, name: /Walks Through Time in Bucknall & Hanley/i })
    ).toBeTruthy();
    expect(
      await screen.findByRole('heading', { level: 2, name: /Stories Around Every Corner/i })
    ).toBeTruthy();
    await user.click(screen.getByTestId('trails-passport-toggle'));
    expect(screen.getByRole('heading', { level: 2, name: /Walking Adventures/i })).toBeTruthy();

    // Mobile bottom nav bar renders all 3 primary destinations
    const mobileNav = screen.getByRole('navigation', { name: 'Mobile navigation' });
    expect(
      within(mobileNav).getByRole('button', { name: 'Stories' }).getAttribute('aria-current')
    ).toBe('page');
    expect(within(mobileNav).getByRole('button', { name: 'Map' })).toBeTruthy();
    expect(within(mobileNav).getByRole('button', { name: '962 & Archive' })).toBeTruthy();

    // Filter stories by walking proximity
    const under5Btn = screen.getByRole('button', { name: 'Under 5 min' });
    await user.click(under5Btn);
    expect(under5Btn.getAttribute('aria-pressed')).toBe('true');

    // Open a story in the Full-Screen Story Reader Modal
    const readStoryButtons = screen.getAllByRole('button', { name: /Read story/i });
    expect(readStoryButtons.length).toBeGreaterThan(0);
    await user.click(readStoryButtons[0]);

    const dialog = await screen.findByRole('dialog');
    expect(await within(dialog).findByText(/Look for this today/i)).toBeTruthy();
    expect(within(dialog).getByText(/Quick Fact · Show a Kid/i)).toBeTruthy();
    expect(within(dialog).getByText(/Archive sources/i)).toBeTruthy();

    // Navigate to Next story inside the Story Reader
    const nextStoryBtn = within(dialog).getByRole('button', { name: /Next/i });
    await user.click(nextStoryBtn);

    // Clicking "Show on Map" deep-links straight to the Time Travel Map tab with focused landmark
    await user.click(within(dialog).getByRole('button', { name: /Show on Map/i }));
    expect(window.location.hash).toContain('tab=map');
    expect(window.location.hash).toContain('item=');
    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: /Time Travel Map — Bucknall & Hanley/i,
      })
    ).toBeTruthy();

    // Mobile bottom nav "962 & Archive" opens 962 & Archive section cleanly, including Timeline sub-tab
    await user.click(within(mobileNav).getByRole('button', { name: '962 & Archive' }));
    expect(await screen.findByRole('heading', { level: 2, name: 'Key Findings' })).toBeTruthy();

    const houseTablist = await screen.findByRole('tablist', { name: '962 & Archive sections' });
    await user.click(within(houseTablist).getByRole('tab', { name: 'Timeline' }));
    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: 'Story Chapters by Era',
      })
    ).toBeTruthy();
    await user.click(screen.getByTestId('timeline-full-chronology-btn'));
    expect(screen.getAllByRole('button', { name: /Show on Map/i }).length).toBeGreaterThan(0);
  });

  it('preserves active tab and URL hash when activating Skip to main content or Back to top and ignores landmark hashchange', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '#tab=gallery&cat=Maps%20%26%20Aerials');
    render(<App />);

    await screen.findByRole('button', { name: /^Maps & Aerials \(/i });
    const initialHash = window.location.hash;

    const skipLink = screen.getByRole('link', { name: 'Skip to main content' });
    await user.click(skipLink);
    expect(window.location.hash).toBe(initialHash);
    expect(document.activeElement?.id).toBe('main-content');

    const backToTopLink = screen.getByRole('link', { name: /Back to top/i });
    await user.click(backToTopLink);
    expect(window.location.hash).toBe(initialHash);
    expect(document.activeElement?.id).toBe('top');

    // Direct landmark hashchange must not reset the active Gallery tab
    window.history.replaceState(null, '', '#main-content');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect(screen.getByRole('button', { name: /^Maps & Aerials \(/i })).toBeTruthy();
  });

  it('enforces header z-40 stacking, mobile search focus & two-step Escape, AccessibleTabList semantics, ExploreTab search, #story= hash sync, and AVIF Lightbox preloading', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/');
    render(<App />);

    // 1. Header establishes z-40 stacking context above sticky nav
    const header = screen.getByRole('banner');
    expect(header.className).toContain('z-40');

    // 2. Mobile search drawer opens with aria-controls, receives focus, and closes via two-step Escape
    const mobileSearchToggle = screen.getByRole('button', { name: /Open archive search/i });
    expect(mobileSearchToggle.getAttribute('aria-controls')).toBe('mobile-archive-search-panel');
    await user.click(mobileSearchToggle);
    const mobilePanel = must(document.getElementById('mobile-archive-search-panel'), 'mobilePanel');
    expect(mobilePanel.classList.contains('hidden')).toBe(false);
    const mobileInput = within(mobilePanel).getByRole('combobox');
    await waitFor(() => {
      expect(document.activeElement).toBe(mobileInput);
    });
    // Step 1: Escape closes the search popover while keeping focus in the input
    await user.keyboard('{Escape}');
    expect(mobileSearchToggle.getAttribute('aria-expanded')).toBe('true');
    // Step 2: Second Escape collapses the mobile drawer and restores focus to toggle
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(mobileSearchToggle.getAttribute('aria-expanded')).toBe('false');
      expect(mobilePanel.classList.contains('hidden')).toBe(true);
    });

    // 3. AccessibleTabList omits dangling aria-controls on inactive tabs
    const primaryTabs = within(
      screen.getByRole('navigation', { name: 'Archive sections' })
    ).getAllByRole('tab');
    const inactiveTabs = primaryTabs.filter((tab) => tab.getAttribute('aria-selected') === 'false');
    expect(inactiveTabs.length).toBeGreaterThan(0);
    for (const tab of inactiveTabs) {
      expect(tab.hasAttribute('aria-controls')).toBe(false);
    }

    // 4. ExploreTab inline search filters stories and keeps zero block children inside buttons
    const exploreSearch = screen.getByLabelText('Search local stories and trails');
    fireEvent.change(exploreSearch, { target: { value: 'Bucknall' } });
    await waitFor(() => {
      expect(screen.getByText(/Showing \d+ of \d+ stories for “Bucknall”/i)).toBeTruthy();
    });
    const storyButtons = screen.getAllByRole('button', { name: /Read story/i });
    expect(storyButtons.length).toBeGreaterThan(0);
    for (const btn of storyButtons) {
      expect(btn.querySelector('div, p, h1, h2, h3, h4, section, article')).toBeNull();
    }

    // 5. Opening a story syncs #story= in URL hash and clears it on close
    await user.click(storyButtons[0]);
    const storyDialog = await screen.findByRole('dialog');
    expect(window.location.hash).toContain('story=');
    await user.click(within(storyDialog).getByRole('button', { name: 'Close story' }));
    expect(window.location.hash).not.toContain('story=');

    // 6. LightboxModal prefers AVIF when supported and exposes WebP fallback <source>
    const avifCandidate = must(
      GALLERY_ITEMS.find((item) => Boolean(item.variant?.avif?.w1600 && item.variant?.w1600)),
      'avifCandidate'
    );
    const otherItem = must(
      GALLERY_ITEMS.find((item) => item.file !== avifCandidate.file),
      'otherItem'
    );
    const preloadedUrls: string[] = [];
    const OriginalImage = globalThis.Image;
    class AvifTrackingImage {
      decoding = 'async';
      width = 1;
      height = 1;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      private _src = '';
      set src(val: string) {
        this._src = val;
        if (val.startsWith('data:image/avif')) {
          queueMicrotask(() => this.onload?.());
        } else if (val) {
          preloadedUrls.push(val);
        }
      }
      get src() {
        return this._src;
      }
    }
    vi.stubGlobal('Image', AvifTrackingImage);
    vi.stubGlobal('requestIdleCallback', (cb: () => void) => {
      cb();
      return 1;
    });
    vi.stubGlobal('cancelIdleCallback', vi.fn());
    try {
      const { unmount } = render(
        <LightboxModal item={otherItem} items={[otherItem, avifCandidate]} onClose={() => {}} />
      );
      const dialog = must(
        screen.getByRole('button', { name: 'Close lightbox' }).closest('dialog'),
        'dialog'
      );
      fireEvent.load(must(dialog.querySelector('picture > img'), 'lightbox img'));
      await waitFor(() => {
        expect(preloadedUrls).toHaveLength(1);
      });
      expect(preloadedUrls[0]).toMatch(/\.avif$/);
      unmount();
    } finally {
      vi.stubGlobal('Image', OriginalImage);
      vi.unstubAllGlobals();
    }
  });

  it('reserves viewport height in TabLoadingFallback with min-h-screen so footer stays below the fold during lazy tab loads', () => {
    window.history.replaceState(null, '', '/#tab=house');
    render(<App />);
    const fallback = screen.queryByTestId('tab-loading-fallback');
    if (fallback) {
      expect(fallback.className).toContain('min-h-screen');
      expect(fallback.className).toContain('print-hidden');
      expect(fallback.getAttribute('role')).toBe('status');
      expect(fallback.getAttribute('aria-live')).toBe('polite');
    } else {
      // If module cache resolved synchronously in this worker, verify source declaration directly
      const appSrc = readFileSync(resolve(import.meta.dirname, 'App.tsx'), 'utf8');
      const fallbackMatch = appSrc.match(/function TabLoadingFallback\(\)[\s\S]*?^}/m);
      expect(fallbackMatch?.[0]).toContain('data-testid="tab-loading-fallback"');
      expect(fallbackMatch?.[0]).toContain('min-h-screen');
      expect(fallbackMatch?.[0]).toContain('print-hidden');
      expect(fallbackMatch?.[0]).toContain('role="status"');
      expect(fallbackMatch?.[0]).toContain('aria-live="polite"');
    }
  });
});
