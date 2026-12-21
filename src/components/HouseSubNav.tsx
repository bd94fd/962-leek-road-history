import {
  Archive,
  BookBookmark,
  BookOpen,
  BuildingComplex,
  ChevronDown,
  Clock,
  House,
  Image as ImageIcon,
  Printer,
  TrendingUp,
  Users,
} from 'lucide-react';
import { type RefObject, useEffect, useId, useRef, useState } from 'react';
import { ARCHIVE_MEDIA_LABELS, PRIMARY_NAV_LABELS } from '../constants/navigationLabels';
import { GALLERY_COUNT, SOURCES_COUNT } from '../data/landingData';
import type { HouseSubTabId, TabId } from '../utils/hashState';
import { DISCLOSURE_REVEAL_CLASS, getRotatingChevronClass } from '../utils/overlayPrimitives';
import { AccessibleTabList } from './AccessibleTabList';

const HOUSE_SUB_TABS: {
  id: HouseSubTabId;
  label: string;
  fullTitle: string;
  icon: typeof BookOpen;
}[] = [
  { id: 'overview', label: '962 Overview', fullTitle: '962 Leek Road Overview', icon: BookOpen },
  {
    id: 'terrace',
    label: 'Terrace (41 Bays)',
    fullTitle: 'Terrace & Architecture',
    icon: BuildingComplex,
  },
  { id: 'residents', label: 'Residents', fullTitle: 'Residents & Census', icon: Users },
  {
    id: 'gallery',
    label: `${ARCHIVE_MEDIA_LABELS.pluralTitle} (${GALLERY_COUNT})`,
    fullTitle: `Archive ${ARCHIVE_MEDIA_LABELS.pluralTitle} (${GALLERY_COUNT} ${ARCHIVE_MEDIA_LABELS.pluralTitle})`,
    icon: ImageIcon,
  },
  { id: 'timeline', label: 'Timeline', fullTitle: 'Timeline (Deep Time–2026)', icon: Clock },
  { id: 'prices', label: 'Sold Prices', fullTitle: 'Sold Prices (1995–2026)', icon: TrendingUp },
  { id: 'checklist', label: 'Checklist', fullTitle: 'Archive Checklist', icon: Archive },
  {
    id: 'sources',
    label: `Sources (${SOURCES_COUNT})`,
    fullTitle: `Archival Sources (${SOURCES_COUNT})`,
    icon: BookBookmark,
  },
];

interface HouseSubNavProps {
  activeHouseSubTab: HouseSubTabId;
  onSelectTab: (tab: TabId) => void;
  houseSubTabRefs: RefObject<Partial<Record<HouseSubTabId, HTMLButtonElement | null>>>;
  isPreparingPrint: boolean;
  onPrintDossier: () => void;
}

export default function HouseSubNav({
  activeHouseSubTab,
  onSelectTab,
  houseSubTabRefs,
  isPreparingPrint,
  onPrintDossier,
}: HouseSubNavProps) {
  const [mobilePickerOpen, setMobilePickerOpen] = useState(false);
  const mobilePickerId = useId();
  const mobilePickerTriggerRef = useRef<HTMLButtonElement | null>(null);

  const activeItem = HOUSE_SUB_TABS.find((t) => t.id === activeHouseSubTab) ?? HOUSE_SUB_TABS[0];
  const ActiveIcon = activeItem.icon;

  useEffect(() => {
    if (!mobilePickerOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobilePickerOpen(false);
        mobilePickerTriggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobilePickerOpen]);

  const handleMobileSelect = (tabId: HouseSubTabId) => {
    onSelectTab(tabId);
    setMobilePickerOpen(false);
    mobilePickerTriggerRef.current?.focus();
  };

  return (
    <section
      aria-label={`${PRIMARY_NAV_LABELS.house} section navigation`}
      className="print-hidden bg-card-surface rounded-2xl border border-border-hairline px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-card space-y-2.5"
    >
      {/* Tier 1: Section identity + Print Dossier */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-potteries-brick/10 text-potteries-brick border border-potteries-brick/15 shrink-0">
            <House className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <span className="block text-sm font-bold text-ink-primary leading-tight tracking-tight whitespace-nowrap">
              {PRIMARY_NAV_LABELS.house}
            </span>
            <p className="sr-only">
              962 Leek Road (formerly Trent Terrace) · ST1 6AT · OS Sheet XII.14 · 41-bay terrace,
              residents, pictures, timeline, sold prices, checklist &amp; sources
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={isPreparingPrint}
          aria-busy={isPreparingPrint || undefined}
          onClick={onPrintDossier}
          className="print-hidden shrink-0 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[40px] rounded-xl text-xs font-sans font-semibold bg-paper-bg text-blue-brick border border-control-border hover:bg-blue-brick hover:text-scrim-espresso transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
        >
          <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{isPreparingPrint ? 'Preparing…' : 'Print Dossier'}</span>
        </button>
      </div>

      {/* Tier 2a: Mobile (<sm) 1-tap section picker */}
      <div className="sm:hidden">
        <button
          ref={mobilePickerTriggerRef}
          type="button"
          aria-expanded={mobilePickerOpen}
          aria-controls={mobilePickerId}
          onClick={() => setMobilePickerOpen((prev) => !prev)}
          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-paper-bg border border-control-border text-ink-primary flex items-center justify-between gap-2 text-xs font-semibold hover:bg-surface-muted transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            <ActiveIcon className="w-4 h-4 text-blue-brick shrink-0" aria-hidden="true" />
            <span className="truncate">{activeItem.label}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 shrink-0 text-xs font-medium text-ink-secondary">
            <span>{HOUSE_SUB_TABS.length} sections</span>
            <ChevronDown
              className={getRotatingChevronClass(mobilePickerOpen, 'w-4 h-4')}
              aria-hidden="true"
            />
          </span>
        </button>

        {mobilePickerOpen && (
          <fieldset
            id={mobilePickerId}
            aria-label={`${PRIMARY_NAV_LABELS.house} section picker`}
            className={`${DISCLOSURE_REVEAL_CLASS} mt-2 grid grid-cols-2 gap-1.5 pt-1 border-0 p-0 m-0`}
          >
            {HOUSE_SUB_TABS.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === activeHouseSubTab;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleMobileSelect(item.id)}
                  className={`inline-flex items-center gap-1.5 min-h-[44px] px-2.5 py-2 rounded-xl text-xs font-semibold text-left transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-potteries-brick text-scrim-espresso shadow-card'
                      : 'bg-paper-bg text-ink-secondary border border-control-border hover:bg-surface-muted hover:text-ink-primary'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="leading-tight break-words">{item.label}</span>
                </button>
              );
            })}
          </fieldset>
        )}
      </div>

      {/* Tier 2b: Desktop & Tablet (sm+) full-width wrapping tablist */}
      <div className="hidden sm:block w-full">
        <AccessibleTabList
          items={HOUSE_SUB_TABS}
          activeId={activeHouseSubTab}
          onSelect={onSelectTab}
          ariaLabel={`${PRIMARY_NAV_LABELS.house} sections`}
          idPrefix="house-tab-"
          panelIdPrefix="house-panel-"
          tabRefs={houseSubTabRefs}
          className="flex flex-wrap items-center gap-1.5 w-full"
          getTabClassName={(active) =>
            `inline-flex items-center gap-1.5 whitespace-nowrap min-h-[40px] px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              active
                ? 'bg-potteries-brick text-scrim-espresso shadow-card'
                : 'bg-paper-bg text-ink-secondary border border-control-border hover:bg-surface-muted hover:text-ink-primary'
            }`
          }
          renderTabContent={(item) => {
            const fullItem = HOUSE_SUB_TABS.find((t) => t.id === item.id);
            const Icon = fullItem?.icon ?? BookOpen;
            return (
              <>
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </>
            );
          }}
        />
      </div>
    </section>
  );
}
