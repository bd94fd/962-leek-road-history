import {
  Archive,
  BookBookmark,
  BookOpen,
  BuildingComplex,
  Clock,
  House,
  Image as ImageIcon,
  Printer,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { RefObject } from 'react';
import { GALLERY_COUNT, SOURCES_COUNT } from '../data/landingData';
import type { HouseSubTabId, TabId } from '../utils/hashState';
import { AccessibleTabList } from './AccessibleTabList';
import { HorizontalScrollStrip } from './HorizontalScrollStrip';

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
    label: `Pictures (${GALLERY_COUNT})`,
    fullTitle: `Archive Pictures (${GALLERY_COUNT} Images)`,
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

export interface HouseSubNavProps {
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
  return (
    <section
      aria-label="962 & Archive section navigation"
      className="print-hidden bg-white rounded-2xl border border-border-hairline px-3.5 py-2 sm:px-4 sm:py-2.5 shadow-card"
    >
      <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 lg:gap-3">
        <div className="flex items-center gap-2 min-w-0 shrink-0">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-potteries-brick/10 text-potteries-brick border border-potteries-brick/15 shrink-0">
            <House className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <span className="block text-sm font-bold text-ink-primary leading-tight tracking-tight whitespace-nowrap">
              962 &amp; Archive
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
          className="print-hidden lg:order-3 shrink-0 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[40px] rounded-xl text-xs font-sans font-semibold bg-paper-bg text-blue-brick border border-control-border hover:bg-blue-brick hover:text-white transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
        >
          <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{isPreparingPrint ? 'Preparing…' : 'Print Dossier'}</span>
        </button>

        <div className="w-full lg:w-auto lg:order-2 lg:flex-1 lg:min-w-0 lg:flex lg:justify-center">
          <HorizontalScrollStrip
            activeKey={activeHouseSubTab}
            surfaceColor="#FFFFFF"
            nudgeLabel="962 & Archive sections"
            alwaysScrollable
            className="w-full lg:w-auto lg:max-w-full"
          >
            <AccessibleTabList
              items={HOUSE_SUB_TABS}
              activeId={activeHouseSubTab}
              onSelect={onSelectTab}
              ariaLabel="962 & Archive sections"
              idPrefix="house-tab-"
              panelIdPrefix="house-panel-"
              tabRefs={houseSubTabRefs}
              className="flex flex-nowrap gap-1.5 pb-0.5 lg:pb-0 w-max"
              getTabClassName={(active) =>
                `inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-brick text-white shadow-card'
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
          </HorizontalScrollStrip>
        </div>
      </div>
    </section>
  );
}
