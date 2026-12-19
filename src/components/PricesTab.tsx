import { ArrowDown, ArrowUp, ArrowUpDown, Download, TrendingUp } from 'lucide-react';
import { memo, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { SOLD_PRICES_962, TERRACE_EPC_ONLY, TERRACE_SALES } from '../data/pricesData';
import type { SourceId } from '../data/sources';
import { useRecordFocusHandoff } from '../hooks/useRecordFocusHandoff';
import { useTabSearchQuerySync } from '../hooks/useTabSearchQuerySync';
import { buildPricesCsv, buildPricesJson, downloadTextFile } from '../utils/dataExport';
import { normalizeTerraceBayParam } from '../utils/hashState';
import {
  computePricePerSqm,
  parseAreaSqm,
  parseHouseNumber,
  parsePoundPrice,
  parseSaleTimestamp,
} from '../utils/priceParsers';
import { getEpcOnlyRecordId, getPriceRecordId, getSoldPrice962RecordId } from '../utils/recordIds';
import {
  matchesEpcOnlyQuery,
  matchesSaleQuery,
  matchesSoldPrice962Query,
  normalizeQuery,
} from '../utils/searchPredicates';
import { CitationList, PrintModeContext } from './CitationList';
import { EmptyFilterState } from './EmptyFilterState';
import { SearchInput } from './SearchInput';
import { SearchMatchBanner } from './SearchMatchBanner';

type SortKey = 'house' | 'area' | 'earliest' | 'latest' | 'latestDate' | 'pricePerSqm';
type SortDir = 'asc' | 'desc';

interface PricesTabProps {
  focusedItemId?: string | null;
  focusRequestNonce?: number;
  initialQuery?: string | null;
  onQueryChange?: (query: string) => void;
  onClearFocus?: () => void;
  onReturnToSearch?: () => void;
  onInspectHouse?: (displayLabel: string) => void;
  sortKey?: SortKey;
  sortDir?: SortDir;
  onSortChange?: (key: SortKey, dir: SortDir) => void;
}

const SHARED_HMLR_SOURCE_ID: SourceId = 'hmlr_price_paid';
const AVG_2026_POSTCODE = 92833;
const AVG_3YR_TERRACED = 90100;

function getDistinctSources(sourceIds: SourceId[]): SourceId[] {
  return sourceIds.filter((id) => id !== SHARED_HMLR_SOURCE_ID);
}

function formatGbp(value: number): string {
  return `£${Math.round(value).toLocaleString('en-GB')}`;
}

interface ChartPoint {
  id: string;
  label: string;
  year: number;
  price: number;
  detail: string;
  isTarget: boolean;
}

function extractDecimalYear(yyyymmdd: number): number {
  const year = Math.floor(yyyymmdd / 10000);
  const month = Math.floor((yyyymmdd % 10000) / 100);
  return year + Math.max(0, month - 1) / 12;
}

const DESKTOP_MEDIA_QUERY = '(min-width: 1024px)';
const PRINT_MEDIA_QUERY = 'print';

function getInitialDesktopOrPrint(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  return (
    window.matchMedia(DESKTOP_MEDIA_QUERY).matches || window.matchMedia(PRINT_MEDIA_QUERY).matches
  );
}

function useIsDesktopOrPrint(isPrinting: boolean): boolean {
  const [matches, setMatches] = useState<boolean>(getInitialDesktopOrPrint);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      setMatches(true);
      return;
    }
    const desktopMql = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const printMql = window.matchMedia(PRINT_MEDIA_QUERY);
    const sync = () => {
      setMatches(desktopMql.matches || printMql.matches);
    };
    sync();
    if (typeof desktopMql.addEventListener === 'function') {
      desktopMql.addEventListener('change', sync);
      printMql.addEventListener('change', sync);
      return () => {
        desktopMql.removeEventListener('change', sync);
        printMql.removeEventListener('change', sync);
      };
    }
    desktopMql.addListener(sync);
    printMql.addListener(sync);
    return () => {
      desktopMql.removeListener(sync);
      printMql.removeListener(sync);
    };
  }, []);

  return isPrinting || matches;
}

interface PreparedTerraceSale {
  row: (typeof TERRACE_SALES)[number];
  recordId: string;
  houseNum: number;
  areaSqm: number;
  earliestPrice: number;
  latestPrice: number;
  latestTimestamp: number;
  pricePerSqm: number | null;
  pricePerSqmLabel: string;
  extraSources: SourceId[];
}

const PREPARED_TERRACE_SALES: readonly PreparedTerraceSale[] = TERRACE_SALES.map((row) => {
  const pricePerSqm = computePricePerSqm(row.latest, row.area);
  return {
    row,
    recordId: getPriceRecordId(row.houseNo),
    houseNum: parseHouseNumber(row.houseNo),
    areaSqm: parseAreaSqm(row.area),
    earliestPrice: parsePoundPrice(row.earliest),
    latestPrice: parsePoundPrice(row.latest),
    latestTimestamp: parseSaleTimestamp(row.latest),
    pricePerSqm,
    pricePerSqmLabel: pricePerSqm !== null ? `${formatGbp(pricePerSqm)}/m²` : '—',
    extraSources: getDistinctSources(row.sourceIds),
  };
});

interface PreparedSoldPrice962 {
  sale: (typeof SOLD_PRICES_962)[number];
  recordId: string;
  extraSources: SourceId[];
}

const PREPARED_SOLD_PRICES_962: readonly PreparedSoldPrice962[] = SOLD_PRICES_962.map((sale) => ({
  sale,
  recordId: getSoldPrice962RecordId(sale.date),
  extraSources: getDistinctSources(sale.sourceIds),
}));

interface PreparedTerraceEpcOnly {
  entry: (typeof TERRACE_EPC_ONLY)[number];
  recordId: string;
}

const PREPARED_TERRACE_EPC_ONLY: readonly PreparedTerraceEpcOnly[] = TERRACE_EPC_ONLY.map(
  (entry) => ({
    entry,
    recordId: getEpcOnlyRecordId(entry.houseNo),
  })
);

const TREND_CHART_DATA = (() => {
  const targetPoints: ChartPoint[] = SOLD_PRICES_962.map((s, idx) => {
    const ts = parseSaleTimestamp(s.date);
    const price = parsePoundPrice(s.price);
    return {
      id: `962-${idx}`,
      label: `No. 962 (${s.date})`,
      year: ts > 0 ? extractDecimalYear(ts) : 1998 + idx * 3,
      price,
      detail: `${s.price} — ${s.note}`,
      isTarget: true,
    };
  }).sort((a, b) => a.year - b.year);

  const scatterPoints: ChartPoint[] = PREPARED_TERRACE_SALES.filter((item) => !item.row.isTarget)
    .map((item) => {
      if (item.latestTimestamp <= 0 || item.latestPrice <= 0) return null;
      return {
        id: `terrace-${item.row.houseNo}`,
        label: `No. ${item.row.houseNo} Leek Road`,
        year: extractDecimalYear(item.latestTimestamp),
        price: item.latestPrice,
        detail: `${item.row.latest} (${item.row.area})`,
        isTarget: false,
      };
    })
    .filter((pt): pt is ChartPoint => pt !== null);

  const allPoints = [...targetPoints, ...scatterPoints];
  const minYear = 1995;
  const maxYear = 2027;
  const maxPrice = Math.max(
    120000,
    ...allPoints.map((p) => p.price),
    AVG_2026_POSTCODE,
    AVG_3YR_TERRACED
  );
  const yCeil = Math.ceil(maxPrice / 20000) * 20000;

  return { targetPoints, scatterPoints, minYear, maxYear, yCeil };
})();

interface ChartReferenceLineProps {
  y: number;
  x1: number;
  x2: number;
  stroke: string;
  strokeWidth: string;
  strokeDasharray: string;
  opacity?: string;
  showLabel: boolean;
  labelTestId: string;
  labelText: string;
  labelWidth: number;
  labelPosition: 'above' | 'below';
}

function ChartReferenceLine({
  y,
  x1,
  x2,
  stroke,
  strokeWidth,
  strokeDasharray,
  opacity,
  showLabel,
  labelTestId,
  labelText,
  labelWidth,
  labelPosition,
}: ChartReferenceLineProps) {
  const rectY = labelPosition === 'above' ? y - 21 : y + 3;
  const textY = labelPosition === 'above' ? y - 8 : y + 15;
  return (
    <>
      <line
        x1={x1}
        x2={x2}
        y1={y}
        y2={y}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={strokeDasharray}
        opacity={opacity}
      />
      {showLabel && (
        <g data-testid={labelTestId}>
          <rect
            x={x1 + 8}
            y={rectY}
            width={labelWidth}
            height={17}
            rx={3}
            fill="#F7F4EE"
            fillOpacity="0.95"
            stroke="#DFD8CC"
            strokeWidth="0.75"
          />
          <text
            x={x1 + 12}
            y={textY}
            textAnchor="start"
            fontSize="12"
            fill={stroke}
            fontFamily="ui-monospace, SFMono-Regular, monospace"
          >
            {labelText}
          </text>
        </g>
      )}
    </>
  );
}

interface ChartPointMarkerProps {
  point: ChartPoint;
  cx: number;
  cy: number;
  isSelected: boolean;
  isPinned: boolean;
  onTogglePin: (id: string) => void;
  onHoverStart: (id: string) => void;
  onHoverEnd: (id: string) => void;
}

function ChartPointMarker({
  point,
  cx,
  cy,
  isSelected,
  isPinned,
  onTogglePin,
  onHoverStart,
  onHoverEnd,
}: ChartPointMarkerProps) {
  return (
    <g>
      {/* biome-ignore lint/a11y/useSemanticElements: SVG data point hit target cannot use HTML button */}
      <circle
        cx={cx}
        cy={cy}
        r={12}
        fill="transparent"
        tabIndex={0}
        role="button"
        aria-pressed={isPinned}
        aria-label={`${point.label}: ${point.detail}`}
        onClick={() => onTogglePin(point.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onTogglePin(point.id);
          }
        }}
        onMouseEnter={() => onHoverStart(point.id)}
        onFocus={() => onHoverStart(point.id)}
        onMouseLeave={() => onHoverEnd(point.id)}
        onBlur={() => onHoverEnd(point.id)}
        className="cursor-pointer focus-visible:stroke-blue-brick focus-visible:stroke-[2.5]"
      />
      <circle
        cx={cx}
        cy={cy}
        r={isSelected ? (point.isTarget ? 7.5 : 6) : point.isTarget ? 5.5 : 4}
        fill={point.isTarget ? 'var(--color-potteries-brick)' : '#2B3A4A'}
        fillOpacity={point.isTarget ? undefined : isSelected ? 1 : 0.7}
        stroke="#FFFFFF"
        strokeWidth={point.isTarget ? '1.5' : '1.25'}
        pointerEvents="none"
      />
    </g>
  );
}

const SoldPriceTrendChart = memo(function SoldPriceTrendChart() {
  const [hoveredChartPointId, setHoveredChartPointId] = useState<string | null>(null);
  const [pinnedChartPointId, setPinnedChartPointId] = useState<string | null>(null);
  const activeChartPointId = hoveredChartPointId ?? pinnedChartPointId;

  const handleTogglePin = (id: string) => {
    setPinnedChartPointId((prev) => (prev === id ? null : id));
    setHoveredChartPointId(null);
  };
  const handleHoverStart = (id: string) => setHoveredChartPointId(id);
  const handleHoverEnd = (id: string) =>
    setHoveredChartPointId((prev) => (prev === id ? null : prev));
  const [chartWidth, setChartWidth] = useState<number>(640);
  const chartContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = chartContainerRef.current;
    if (!container) return;

    const updateWidth = () => {
      const measured = container.clientWidth;
      if (measured > 0) {
        setChartWidth(measured);
      }
    };

    updateWidth();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver((entries) => {
        const entryWidth = entries[0]?.contentRect?.width;
        if (entryWidth && entryWidth > 0) {
          setChartWidth(entryWidth);
        } else {
          updateWidth();
        }
      });
      observer.observe(container);
    }
    window.addEventListener('resize', updateWidth);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, []);

  const activeChartPoint = useMemo(() => {
    if (!activeChartPointId) return null;
    return (
      TREND_CHART_DATA.targetPoints.find((p) => p.id === activeChartPointId) ??
      TREND_CHART_DATA.scatterPoints.find((p) => p.id === activeChartPointId) ??
      null
    );
  }, [activeChartPointId]);

  // Container-matched SVG coordinate helpers (scales down to 240px on mobile with zero horizontal overflow)
  const SVG_W = Math.max(240, Math.round(chartWidth));
  const showInPlotAvgLabels = chartWidth >= 480;
  const isNarrowChart = chartWidth < 480;
  const SVG_H = 270;
  const PAD_L = isNarrowChart ? 46 : 56;
  const PAD_R = isNarrowChart ? 18 : 16;
  const PAD_T = 22;
  const PAD_B = 34;
  const plotW = SVG_W - PAD_L - PAD_R;
  const plotH = SVG_H - PAD_T - PAD_B;
  const xAxisYears = isNarrowChart
    ? [1995, 2005, 2015, 2026]
    : [1995, 2000, 2005, 2010, 2015, 2020, 2026];

  const xForYear = (yr: number) =>
    PAD_L +
    ((yr - TREND_CHART_DATA.minYear) / (TREND_CHART_DATA.maxYear - TREND_CHART_DATA.minYear)) *
      plotW;
  const yForPrice = (price: number) => PAD_T + plotH - (price / TREND_CHART_DATA.yCeil) * plotH;

  const targetPolylinePoints = TREND_CHART_DATA.targetPoints
    .map((p) => `${xForYear(p.year).toFixed(1)},${yForPrice(p.price).toFixed(1)}`)
    .join(' ');

  return (
    <section className="bg-white rounded-2xl border border-border-hairline shadow-card p-6 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-potteries-brick" aria-hidden="true" />
          <h2 className="text-xl font-semibold">ST1 6AT Sold-Price Trend (1995–2026)</h2>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono-ref text-ink-secondary">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-potteries-brick" aria-hidden="true" />
            <span>No. 962 sales</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-brick/70" aria-hidden="true" />
            <span>Terrace latest sales</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-paper-bg border border-border-hairline text-[#6F4E37]">
            <span
              className="w-4 h-0 border-t-2 border-dashed border-[#6F4E37]"
              aria-hidden="true"
            />
            <span>2026 avg £92,833</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-paper-bg border border-border-hairline text-blue-brick">
            <span
              className="w-4 h-0 border-t-2 border-dotted border-blue-brick"
              aria-hidden="true"
            />
            <span>3-yr avg £90,100</span>
          </span>
        </div>
      </div>

      <div className="rounded-lg bg-paper-bg border border-border-hairline p-3">
        <div ref={chartContainerRef} className="w-full">
          {/* biome-ignore lint/a11y/useSemanticElements: interactive SVG chart uses ARIA group to expose nested data-point buttons */}
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            role="group"
            aria-labelledby="prices-trend-title prices-trend-desc"
            className="w-full h-auto block overflow-visible"
          >
            <title id="prices-trend-title">
              962 Leek Road and Trent Terrace Sold-Price Trend (1995–2026)
            </title>
            <desc id="prices-trend-desc">
              Line and scatter plot of 962 Leek Road freehold sales from 1998 (£13,500) to 2007
              (£65,000), neighbouring ST1 6AT terrace sales up to 2026, and reference lines at
              £92,833 (2026 postcode average) and £90,100 (3-year terraced average).
            </desc>

            {/* Horizontal grid lines & Y axis labels */}
            {[0, 30000, 60000, 90000, 120000].map((val) => {
              if (val > TREND_CHART_DATA.yCeil) return null;
              const y = yForPrice(val);
              return (
                <g key={val}>
                  <line
                    x1={PAD_L}
                    x2={SVG_W - PAD_R}
                    y1={y}
                    y2={y}
                    stroke="#DFD8CC"
                    strokeWidth="1"
                  />
                  <text
                    x={PAD_L - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="12"
                    fill="#57524C"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    {val === 0 ? '£0' : `£${val / 1000}k`}
                  </text>
                </g>
              );
            })}

            {/* X axis year ticks */}
            {xAxisYears.map((yr) => {
              const x = xForYear(yr);
              return (
                <g key={yr}>
                  <line
                    x1={x}
                    x2={x}
                    y1={PAD_T + plotH}
                    y2={PAD_T + plotH + 4}
                    stroke="#8C8377"
                    strokeWidth="1"
                  />
                  <text
                    x={x}
                    y={SVG_H - 10}
                    textAnchor="middle"
                    fontSize="12"
                    fill="#57524C"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    {yr}
                  </text>
                </g>
              );
            })}

            {/* Reference line: 2026 Postcode Avg £92,833 (label shown in-plot at >=480px; header pill carries value on narrow mobile) */}
            <ChartReferenceLine
              y={yForPrice(AVG_2026_POSTCODE)}
              x1={PAD_L}
              x2={SVG_W - PAD_R}
              stroke="#6F4E37"
              strokeWidth="1.25"
              strokeDasharray="5 4"
              showLabel={showInPlotAvgLabels}
              labelTestId="chart-avg-label-2026"
              labelText="2026 avg £92,833"
              labelWidth={136}
              labelPosition="above"
            />

            {/* Reference line: 3-yr terraced avg £90,100 (label shown in-plot at >=480px; header pill carries value on narrow mobile) */}
            <ChartReferenceLine
              y={yForPrice(AVG_3YR_TERRACED)}
              x1={PAD_L}
              x2={SVG_W - PAD_R}
              stroke="#2B3A4A"
              strokeWidth="1"
              strokeDasharray="2 3"
              opacity="0.7"
              showLabel={showInPlotAvgLabels}
              labelTestId="chart-avg-label-3yr"
              labelText="3-yr avg £90,100"
              labelWidth={132}
              labelPosition="below"
            />

            {/* Terrace comparable scatter dots with >=24px transparent tap targets */}
            {TREND_CHART_DATA.scatterPoints.map((pt) => (
              <ChartPointMarker
                key={pt.id}
                point={pt}
                cx={xForYear(pt.year)}
                cy={yForPrice(pt.price)}
                isSelected={activeChartPointId === pt.id}
                isPinned={pinnedChartPointId === pt.id}
                onTogglePin={handleTogglePin}
                onHoverStart={handleHoverStart}
                onHoverEnd={handleHoverEnd}
              />
            ))}

            {/* No. 962 trend polyline */}
            <polyline
              fill="none"
              stroke="var(--color-potteries-brick)"
              strokeWidth="2.5"
              points={targetPolylinePoints}
            />

            {/* No. 962 interactive markers with >=24px transparent tap targets */}
            {TREND_CHART_DATA.targetPoints.map((pt) => (
              <ChartPointMarker
                key={pt.id}
                point={pt}
                cx={xForYear(pt.year)}
                cy={yForPrice(pt.price)}
                isSelected={activeChartPointId === pt.id}
                isPinned={pinnedChartPointId === pt.id}
                onTogglePin={handleTogglePin}
                onHoverStart={handleHoverStart}
                onHoverEnd={handleHoverEnd}
              />
            ))}
          </svg>
        </div>

        <div
          aria-live="polite"
          role="status"
          className="mt-2 pt-2 border-t border-border-hairline text-xs font-mono-ref text-blue-brick min-h-[20px]"
        >
          {activeChartPoint ? (
            <span>
              <strong>{activeChartPoint.label}</strong>: {activeChartPoint.detail}
            </span>
          ) : (
            <span className="text-ink-secondary">
              Tap, hover, or Tab onto any plotted sale point to inspect its recorded price and date.
            </span>
          )}
        </div>
      </div>
    </section>
  );
});

export default function PricesTab({
  focusedItemId,
  focusRequestNonce = 0,
  initialQuery,
  onQueryChange,
  onClearFocus,
  onReturnToSearch,
  onInspectHouse,
  sortKey: controlledSortKey,
  sortDir: controlledSortDir,
  onSortChange,
}: PricesTabProps) {
  const isPrinting = useContext(PrintModeContext);
  const showDesktopTable = useIsDesktopOrPrint(isPrinting);
  const { keyword, setKeyword, handleKeywordChange, searchInputRef } = useTabSearchQuerySync({
    initialQuery,
    focusRequestNonce,
    onQueryChange,
  });
  const [internalSortKey, setInternalSortKey] = useState<SortKey>('house');
  const [internalSortDir, setInternalSortDir] = useState<SortDir>('asc');
  const sortKey = controlledSortKey ?? internalSortKey;
  const sortDir = controlledSortDir ?? internalSortDir;

  const applySort = (nextKey: SortKey, nextDir: SortDir) => {
    if (onSortChange) {
      onSortChange(nextKey, nextDir);
    } else {
      setInternalSortKey(nextKey);
      setInternalSortDir(nextDir);
    }
  };
  const containerRef = useRef<HTMLDivElement | null>(null);
  const benchmarkRef = useRef<HTMLElement | null>(null);

  const focusedSale = useMemo(
    () =>
      focusedItemId
        ? (PREPARED_TERRACE_SALES.find((item) => item.recordId === focusedItemId)?.row ?? null)
        : null,
    [focusedItemId]
  );

  const focusedSoldPrice962 = useMemo(
    () =>
      focusedItemId
        ? (PREPARED_SOLD_PRICES_962.find((item) => item.recordId === focusedItemId)?.sale ?? null)
        : null,
    [focusedItemId]
  );

  const focusedEpcOnly = useMemo(
    () =>
      focusedItemId
        ? (PREPARED_TERRACE_EPC_ONLY.find((item) => item.recordId === focusedItemId)?.entry ?? null)
        : null,
    [focusedItemId]
  );

  const normalizedQuery = useMemo(() => normalizeQuery(keyword), [keyword]);

  const filteredSoldPrices962 = useMemo(
    () =>
      isPrinting || !normalizedQuery
        ? PREPARED_SOLD_PRICES_962
        : PREPARED_SOLD_PRICES_962.filter((item) =>
            matchesSoldPrice962Query(item.sale, normalizedQuery)
          ),
    [isPrinting, normalizedQuery]
  );

  const filteredEpcOnly = useMemo(
    () =>
      isPrinting || !normalizedQuery
        ? PREPARED_TERRACE_EPC_ONLY
        : PREPARED_TERRACE_EPC_ONLY.filter((item) =>
            matchesEpcOnlyQuery(item.entry, normalizedQuery)
          ),
    [isPrinting, normalizedQuery]
  );

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      applySort(key, sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      applySort(key, key === 'house' ? 'asc' : 'desc');
    }
  };

  const filteredAndSorted = useMemo(() => {
    const filtered = normalizedQuery
      ? PREPARED_TERRACE_SALES.filter((item) => matchesSaleQuery(item.row, normalizedQuery))
      : PREPARED_TERRACE_SALES;

    const dir = sortDir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (sortKey === 'pricePerSqm') {
        const pa = a.pricePerSqm;
        const pb = b.pricePerSqm;
        // Houses without EPC floor areas (Nos. 958 & 1012) always sort last
        if (pa === null && pb === null) return a.houseNum - b.houseNum;
        if (pa === null) return 1;
        if (pb === null) return -1;
        if (pa === pb) return a.houseNum - b.houseNum;
        return (pa - pb) * dir;
      }

      let cmp = 0;
      if (sortKey === 'house') {
        cmp = a.houseNum - b.houseNum;
      } else if (sortKey === 'area') {
        cmp = a.areaSqm - b.areaSqm;
      } else if (sortKey === 'earliest') {
        cmp = a.earliestPrice - b.earliestPrice;
      } else if (sortKey === 'latest') {
        cmp = a.latestPrice - b.latestPrice;
      } else if (sortKey === 'latestDate') {
        cmp = a.latestTimestamp - b.latestTimestamp;
      }
      if (cmp === 0) {
        return a.houseNum - b.houseNum;
      }
      return cmp * dir;
    });
  }, [normalizedQuery, sortKey, sortDir]);

  const isFocusedVisible = useMemo(
    () =>
      Boolean(
        focusedItemId &&
          ((focusedSale && filteredAndSorted.some((item) => item.recordId === focusedItemId)) ||
            (focusedSoldPrice962 &&
              filteredSoldPrices962.some((item) => item.recordId === focusedItemId)) ||
            (focusedEpcOnly && filteredEpcOnly.some((item) => item.recordId === focusedItemId)))
      ),
    [
      focusedItemId,
      focusedSale,
      filteredAndSorted,
      focusedSoldPrice962,
      filteredSoldPrices962,
      focusedEpcOnly,
      filteredEpcOnly,
    ]
  );

  useEffect(() => {
    if (!focusedItemId || focusRequestNonce < 0) return;
    if (!focusedSale && !focusedSoldPrice962 && !focusedEpcOnly) return;
    setKeyword((prev) => {
      const q = normalizeQuery(prev);
      if (!q) return prev;
      if (focusedSale && !matchesSaleQuery(focusedSale, q)) return '';
      if (focusedSoldPrice962 && !matchesSoldPrice962Query(focusedSoldPrice962, q)) return '';
      if (focusedEpcOnly && !matchesEpcOnlyQuery(focusedEpcOnly, q)) return '';
      return prev;
    });
  }, [
    focusedItemId,
    focusedSale,
    focusedSoldPrice962,
    focusedEpcOnly,
    focusRequestNonce,
    setKeyword,
  ]);

  useRecordFocusHandoff({
    focusedItemId,
    focusRequestNonce,
    containerRef,
    isVisible: isFocusedVisible,
    disabled: isPrinting,
  });

  const ariaSortFor = (key: SortKey): 'ascending' | 'descending' | 'none' => {
    if (sortKey !== key) return 'none';
    return sortDir === 'asc' ? 'ascending' : 'descending';
  };

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key)
      return <ArrowUpDown className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-potteries-brick" aria-hidden="true" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-potteries-brick" aria-hidden="true" />
    );
  };

  const handleInspectHouse = (houseNo: string) => {
    if (!onInspectHouse) return;
    const normalized = normalizeTerraceBayParam(houseNo) ?? houseNo;
    onInspectHouse(normalized);
  };

  const handleExportCsv = () => {
    downloadTextFile(
      '962-leek-road-sold-prices.csv',
      buildPricesCsv(
        filteredAndSorted.map((item) => item.row),
        filteredEpcOnly.map((item) => item.entry)
      ),
      'text/csv;charset=utf-8'
    );
  };

  const handleExportJson = () => {
    downloadTextFile(
      '962-leek-road-sold-prices.json',
      buildPricesJson(
        SOLD_PRICES_962,
        filteredAndSorted.map((item) => item.row),
        filteredEpcOnly.map((item) => item.entry)
      ),
      'application/json;charset=utf-8'
    );
  };

  return (
    <div ref={containerRef} className="space-y-6">
      <section className="bg-white rounded-2xl border border-border-hairline shadow-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <div className="flex flex-wrap items-baseline gap-2">
            <h2 className="text-2xl font-semibold">962 Leek Road — Complete 4-Sale Record</h2>
            {normalizedQuery && (
              <span className="text-xs font-mono-ref text-ink-secondary tabular-nums">
                Showing {filteredSoldPrices962.length} of {SOLD_PRICES_962.length} sales
              </span>
            )}
          </div>
          {onInspectHouse && !isPrinting && (
            <button
              type="button"
              onClick={() => handleInspectHouse('962')}
              className="print-hidden inline-flex items-center gap-1 min-h-[34px] px-3 py-1 rounded-full text-xs font-semibold bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted hover:text-potteries-brick transition-colors cursor-pointer"
            >
              <span>Inspect Bay 13 in Terrace</span>
              <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
        <p className="prose-measure text-ink-secondary mb-2">
          HM Land Registry Price Paid Data (1995–2026). All four transactions are Freehold.
        </p>
        <div className="mb-4 flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-mono-ref text-ink-secondary">Shared dataset:</span>
          <CitationList sourceIds={[SHARED_HMLR_SOURCE_ID]} compact />
        </div>
        {focusedSoldPrice962 && (
          <SearchMatchBanner
            className="mb-3"
            onReturnToSearch={onReturnToSearch}
            onClearFocus={onClearFocus}
          >
            Showing search match:{' '}
            <strong>
              962 Leek Road — {focusedSoldPrice962.price} ({focusedSoldPrice962.date})
            </strong>
          </SearchMatchBanner>
        )}
        {filteredSoldPrices962.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {filteredSoldPrices962.map(({ sale: s, recordId, extraSources }) => {
              const isFocused = focusedItemId === recordId;
              return (
                <div
                  key={s.date}
                  data-record-id={recordId}
                  tabIndex={isFocused ? -1 : undefined}
                  className={`p-4 rounded-lg border space-y-1.5 transition-colors ${
                    isFocused
                      ? 'bg-paper-bg border-potteries-brick ring-2 ring-potteries-brick/30'
                      : 'bg-paper-bg border-border-hairline'
                  }`}
                >
                  <div className="font-mono-ref text-xs text-ink-secondary tabular-nums">
                    {s.date}
                  </div>
                  <div className="font-mono-ref text-2xl font-semibold text-potteries-brick tabular-nums">
                    {s.price}
                  </div>
                  <div className="text-copy-secondary text-ink-secondary">{s.note}</div>
                  {extraSources.length > 0 && (
                    <div className="pt-1">
                      <CitationList sourceIds={extraSources} compact />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-ink-secondary italic">
            No 962 Leek Road sales match “{keyword.trim()}”.
          </p>
        )}
      </section>

      {/* Inline Zero-Dependency SVG Sold-Price Trend Chart */}
      <SoldPriceTrendChart />

      <section
        ref={benchmarkRef}
        className="bg-white rounded-2xl border border-border-hairline shadow-card p-6 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold mb-1">
              Full Terrace Sold-Price Benchmark (ST1 6AT, 115 Sales)
            </h2>
            <p className="prose-measure text-ink-secondary">
              2026 postcode average: <strong className="tabular-nums">£92,833</strong> · 3-year
              terraced average: <strong className="tabular-nums">£90,100</strong>. Covers all{' '}
              <strong className="tabular-nums">{TERRACE_SALES.length}</strong> HMLR-recorded terrace
              houses.
            </p>
          </div>
          <div className="print-hidden flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg border border-border-interactive bg-paper-bg text-blue-brick text-xs font-mono-ref hover:bg-surface-muted cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg border border-border-interactive bg-paper-bg text-blue-brick text-xs font-mono-ref hover:bg-surface-muted cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export JSON</span>
            </button>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-mono-ref text-ink-secondary">Shared sales source:</span>
            <CitationList sourceIds={[SHARED_HMLR_SOURCE_ID]} compact />
          </div>
          {filteredEpcOnly.length > 0 && (
            <div className="mt-3 rounded-lg bg-paper-bg border border-border-hairline px-3.5 py-2.5 text-copy-secondary text-ink-secondary space-y-1.5">
              <p className="prose-measure">
                <strong>
                  EPC-only terrace houses (zero HMLR sales
                  {normalizedQuery
                    ? ` · ${filteredEpcOnly.length} of ${TERRACE_EPC_ONLY.length}`
                    : ''}
                  ):
                </strong>{' '}
                {filteredEpcOnly.map(({ entry, recordId: epcRecordId }, idx) => {
                  const isFocusedEpc = focusedItemId === epcRecordId;
                  return (
                    <span
                      key={entry.houseNo}
                      data-record-id={epcRecordId}
                      tabIndex={isFocusedEpc ? -1 : undefined}
                      className={
                        isFocusedEpc
                          ? 'inline-block rounded px-1.5 py-0.5 bg-paper-bg ring-2 ring-potteries-brick/40 text-ink-primary'
                          : undefined
                      }
                    >
                      {idx > 0 ? ' and ' : ''}
                      No.{' '}
                      {onInspectHouse ? (
                        <button
                          type="button"
                          onClick={() => handleInspectHouse(entry.houseNo)}
                          className="font-mono-ref font-semibold text-blue-brick underline decoration-dotted hover:text-potteries-brick cursor-pointer"
                        >
                          {entry.houseNo}
                        </button>
                      ) : (
                        <strong className="font-mono-ref text-ink-primary">{entry.houseNo}</strong>
                      )}{' '}
                      ({entry.area}, {entry.epc}
                      {entry.wallConstruction ? `, ${entry.wallConstruction}` : ''}
                      {entry.epcValidUntil ? `, valid until ${entry.epcValidUntil}` : ''}, EPC{' '}
                      <span className="font-mono-ref">{entry.epcRef}</span>)
                    </span>
                  );
                })}{' '}
                hold official GOV.UK EPCs with no logged Land Registry sales since 1995 (completing
                the 28 certificates across 27 bays).
              </p>
              <CitationList
                sourceIds={[...new Set(filteredEpcOnly.flatMap(({ entry }) => entry.sourceIds))]}
                compact
              />
            </div>
          )}
        </div>

        {/* Filter & Sort Controls */}
        <div className="print-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 pb-2 border-b border-border-hairline">
          <SearchInput
            id="prices-search"
            inputRef={searchInputRef}
            label="Filter sold prices by house number or notes"
            value={keyword}
            onChange={handleKeywordChange}
            placeholder="Filter by house no. or notes…"
            clearLabel="Clear sold prices filter"
            widthClass="sm:max-w-xs"
          />

          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="prices-sort-select"
              className="text-xs font-mono-ref text-ink-secondary"
            >
              Sort by:
            </label>
            <select
              id="prices-sort-select"
              value={`${sortKey}:${sortDir}`}
              onChange={(e) => {
                const [k, d] = e.target.value.split(':') as [SortKey, SortDir];
                applySort(k, d);
              }}
              className="min-h-[40px] px-2.5 py-1.5 rounded-lg bg-paper-bg border border-border-interactive text-xs font-medium text-ink-primary"
            >
              <option value="house:asc">House No. (Low → High)</option>
              <option value="house:desc">House No. (High → Low)</option>
              <option value="latest:desc">Most Recent Price (High → Low)</option>
              <option value="latest:asc">Most Recent Price (Low → High)</option>
              <option value="pricePerSqm:desc">£/m² (High → Low)</option>
              <option value="pricePerSqm:asc">£/m² (Low → High)</option>
              <option value="latestDate:desc">Most Recent Date (Newest first)</option>
              <option value="earliest:asc">Earliest Price (Low → High)</option>
              <option value="area:desc">Floor Area (Largest first)</option>
            </select>
            <span
              className="text-xs font-mono-ref text-ink-secondary"
              aria-live="polite"
              role="status"
            >
              {normalizedQuery && filteredAndSorted.length === 0 && filteredEpcOnly.length > 0
                ? `Showing ${filteredEpcOnly.length} EPC-only ${filteredEpcOnly.length === 1 ? 'house' : 'houses'} (0 HMLR sales)`
                : normalizedQuery &&
                    filteredAndSorted.length === 0 &&
                    filteredSoldPrices962.length > 0
                  ? `Showing ${filteredSoldPrices962.length} of ${SOLD_PRICES_962.length} No. 962 sales`
                  : `Showing ${filteredAndSorted.length} of ${TERRACE_SALES.length} houses`}
            </span>
          </div>
        </div>

        {(focusedSale || focusedEpcOnly) && (
          <SearchMatchBanner onReturnToSearch={onReturnToSearch} onClearFocus={onClearFocus}>
            {focusedSale ? (
              <>
                Showing search match: <strong>No. {focusedSale.houseNo} Leek Road</strong> (
                {focusedSale.latest})
              </>
            ) : focusedEpcOnly ? (
              <>
                Showing search match: <strong>No. {focusedEpcOnly.houseNo} Leek Road</strong> (
                {focusedEpcOnly.epc} · EPC-only)
              </>
            ) : null}
          </SearchMatchBanner>
        )}

        {filteredAndSorted.length === 0 ? (
          filteredEpcOnly.length > 0 || filteredSoldPrices962.length > 0 ? (
            <div className="rounded-lg border border-border-hairline bg-paper-bg px-4 py-3 text-xs text-ink-secondary flex flex-wrap items-center justify-between gap-2">
              <span>
                No HMLR terrace comparable rows match “{keyword.trim()}”, but matching{' '}
                {filteredEpcOnly.length > 0 ? 'EPC-only terrace' : 'No. 962 sold-price'} record
                {(filteredEpcOnly.length > 1 || filteredSoldPrices962.length > 1) && 's'} are shown
                above.
              </span>
              <button
                type="button"
                onClick={() => handleKeywordChange('')}
                className="font-semibold text-potteries-brick hover:underline cursor-pointer"
              >
                Reset price filter
              </button>
            </div>
          ) : (
            <EmptyFilterState
              message={`No terrace comparable records match “${keyword.trim()}”.`}
              resetLabel="Reset price filter"
              onReset={() => handleKeywordChange('')}
            />
          )
        ) : showDesktopTable ? (
          /* Desktop Semantic Table (>= lg and print) */
          <div className="hidden lg:block print:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <caption className="sr-only">
                Sold-price comparables and EPC records along 938–1018 Leek Road (ST1 6AT)
              </caption>
              <thead>
                <tr className="border-b border-border-hairline bg-surface-muted text-xs uppercase tracking-wider text-ink-primary">
                  <th scope="col" aria-sort={ariaSortFor('house')} className="p-0">
                    <button
                      type="button"
                      onClick={() => handleSort('house')}
                      className="w-full min-h-[36px] py-2.5 px-3 inline-flex items-center gap-1 font-semibold uppercase tracking-wider cursor-pointer hover:text-potteries-brick text-left"
                    >
                      <span>House</span>
                      {renderSortIcon('house')}
                    </button>
                  </th>
                  <th scope="col" aria-sort={ariaSortFor('area')} className="p-0">
                    <button
                      type="button"
                      onClick={() => handleSort('area')}
                      className="w-full min-h-[36px] py-2.5 px-3 inline-flex items-center gap-1 font-semibold uppercase tracking-wider cursor-pointer hover:text-potteries-brick text-left"
                    >
                      <span>Area / EPC</span>
                      {renderSortIcon('area')}
                    </button>
                  </th>
                  <th scope="col" aria-sort={ariaSortFor('earliest')} className="p-0">
                    <button
                      type="button"
                      onClick={() => handleSort('earliest')}
                      className="w-full min-h-[36px] py-2.5 px-3 inline-flex items-center gap-1 font-semibold uppercase tracking-wider cursor-pointer hover:text-potteries-brick text-left"
                    >
                      <span>Earliest Sale</span>
                      {renderSortIcon('earliest')}
                    </button>
                  </th>
                  <th scope="col" aria-sort={ariaSortFor('latest')} className="p-0">
                    <button
                      type="button"
                      onClick={() => handleSort('latest')}
                      className="w-full min-h-[36px] py-2.5 px-3 inline-flex items-center gap-1 font-semibold uppercase tracking-wider cursor-pointer hover:text-potteries-brick text-left"
                    >
                      <span>Most Recent</span>
                      {renderSortIcon('latest')}
                    </button>
                  </th>
                  <th scope="col" aria-sort={ariaSortFor('pricePerSqm')} className="p-0">
                    <button
                      type="button"
                      onClick={() => handleSort('pricePerSqm')}
                      className="w-full min-h-[36px] py-2.5 px-3 inline-flex items-center gap-1 font-semibold uppercase tracking-wider cursor-pointer hover:text-potteries-brick text-left"
                    >
                      <span>£/m²</span>
                      {renderSortIcon('pricePerSqm')}
                    </button>
                  </th>
                  <th scope="col" className="py-2.5 px-3">
                    Notes &amp; Sources
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-hairline">
                {filteredAndSorted.map(({ row, recordId, extraSources, pricePerSqmLabel }) => {
                  const isFocused = focusedItemId === recordId;
                  return (
                    <tr
                      key={row.houseNo}
                      data-record-id={recordId}
                      tabIndex={-1}
                      className={`scroll-target-record transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-brick ${
                        isFocused
                          ? 'bg-potteries-brick/15 ring-2 ring-inset ring-potteries-brick font-semibold'
                          : row.isTarget
                            ? 'bg-potteries-brick/10 font-semibold'
                            : 'hover:bg-paper-bg'
                      }`}
                    >
                      <th
                        scope="row"
                        className="py-2.5 px-3 font-mono-ref tabular-nums font-semibold"
                      >
                        {onInspectHouse ? (
                          <button
                            type="button"
                            onClick={() => handleInspectHouse(row.houseNo)}
                            aria-label={`Inspect No. ${row.houseNo} Leek Road in Terrace Bay Inspector`}
                            className="text-blue-brick underline decoration-dotted hover:text-potteries-brick cursor-pointer min-h-[24px] py-0.5"
                          >
                            {row.houseNo}
                          </button>
                        ) : (
                          row.houseNo
                        )}
                      </th>
                      <td className="py-2.5 px-3 text-xs tabular-nums">
                        <span className="inline-flex flex-wrap items-center gap-1.5">
                          <span>
                            {row.area} · {row.epc}
                          </span>
                          {row.epcStatus === 'expired' && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-mono-ref font-semibold bg-potteries-brick/12 text-potteries-brick border border-potteries-brick/35">
                              Expired{row.epcValidUntil ? ` (${row.epcValidUntil})` : ''}
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono-ref text-xs tabular-nums">
                        {row.earliest}
                      </td>
                      <td className="py-2.5 px-3 font-mono-ref text-xs tabular-nums">
                        {row.latest}
                      </td>
                      <td className="py-2.5 px-3 font-mono-ref text-xs tabular-nums text-blue-brick">
                        {pricePerSqmLabel}
                      </td>
                      <td className="py-2.5 px-3 text-xs text-ink-secondary space-y-1">
                        <div>{row.notes}</div>
                        {extraSources.length > 0 && (
                          <CitationList sourceIds={extraSources} compact collapsible />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* Mobile & Tablet Stacked Cards (< 1024px) */
          <section
            className="grid grid-cols-1 sm:grid-cols-2 lg:hidden print-hidden gap-3"
            aria-label="Sold price comparables cards"
          >
            {filteredAndSorted.map(({ row, recordId, extraSources, pricePerSqmLabel }) => {
              const isFocused = focusedItemId === recordId;
              return (
                <article
                  key={row.houseNo}
                  data-record-id={recordId}
                  tabIndex={-1}
                  className={`scroll-target-record rounded-xl border p-4 space-y-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
                    isFocused
                      ? 'bg-potteries-brick/15 border-potteries-brick ring-2 ring-potteries-brick'
                      : row.isTarget
                        ? 'bg-potteries-brick/10 border-potteries-brick border-l-4'
                        : 'bg-paper-bg border-border-interactive'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-mono-ref text-base font-semibold text-ink-primary tabular-nums">
                      {onInspectHouse ? (
                        <button
                          type="button"
                          onClick={() => handleInspectHouse(row.houseNo)}
                          aria-label={`Inspect No. ${row.houseNo} Leek Road in Terrace Bay Inspector`}
                          className="text-left text-blue-brick underline decoration-dotted hover:text-potteries-brick cursor-pointer"
                        >
                          No. {row.houseNo} Leek Road
                        </button>
                      ) : (
                        <>No. {row.houseNo} Leek Road</>
                      )}
                      {row.isTarget && (
                        <span className="ml-2 text-xs px-2 py-0.5 rounded bg-potteries-brick text-white">
                          Target
                        </span>
                      )}
                    </h3>
                    <span className="inline-flex flex-wrap items-center justify-end gap-1">
                      <span className="text-xs font-mono-ref text-blue-brick bg-white px-2 py-0.5 rounded border border-border-hairline">
                        EPC {row.epc}
                      </span>
                      {row.epcStatus === 'expired' && (
                        <span className="text-xs font-mono-ref font-semibold px-1.5 py-0.5 rounded bg-potteries-brick/12 text-potteries-brick border border-potteries-brick/35">
                          Expired
                        </span>
                      )}
                    </span>
                  </div>
                  <p className="text-copy-meta text-ink-secondary flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <strong>Area:</strong> {row.area}
                    </span>
                    <span className="font-mono-ref text-xs text-blue-brick">
                      <strong>£/m²:</strong> {pricePerSqmLabel}
                    </span>
                  </p>
                  <dl className="grid grid-cols-2 gap-2 pt-1">
                    <div className="bg-white rounded-lg p-2.5 border border-border-hairline">
                      <dt className="text-xs text-ink-secondary">Earliest Sale</dt>
                      <dd className="font-mono-ref text-copy-value font-semibold text-ink-primary tabular-nums mt-0.5">
                        {row.earliest}
                      </dd>
                    </div>
                    <div className="bg-white rounded-lg p-2.5 border border-border-hairline">
                      <dt className="text-xs text-ink-secondary">Most Recent</dt>
                      <dd className="font-mono-ref text-copy-value font-semibold text-potteries-brick tabular-nums mt-0.5">
                        {row.latest}
                      </dd>
                    </div>
                  </dl>
                  <p className="text-copy-secondary text-ink-secondary">{row.notes}</p>
                  {extraSources.length > 0 && (
                    <CitationList sourceIds={extraSources} compact collapsible />
                  )}
                </article>
              );
            })}
          </section>
        )}
      </section>
    </div>
  );
}
