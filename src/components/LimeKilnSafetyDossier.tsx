import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  Camera,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  Filter,
  Info,
  MapPin,
  MessageSquare,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { ARCHIVAL_PALETTE, MAP_DOMAIN_ACCENTS } from '../constants/archivalPalette';
import limeKilnDataset from '../data/limeKilnIncidents.json';
import type { ImageVariant } from '../data/types';
import { getExploreMediaEntry } from '../utils/exploreMedia';
import { hydrateImageVariant, type RawImageVariantEntry } from '../utils/imageVariantHydration';
import { ResponsivePicture } from './ResponsivePicture';

export interface LimeKilnEvidenceEntry {
  type:
    | 'stats19'
    | 'press'
    | 'police_appeal'
    | 'council_study'
    | 'crashview'
    | 'photo'
    | 'social_discussion'
    | 'hansard';
  title: string;
  url?: string;
  sourceId?: string;
  publishedDate?: string;
  reliabilityTier: ReliabilityTier;
  notes?: string;
}

export type ReliabilityTier =
  'official' | 'corroborated_press' | 'eyewitness_social' | 'unverified_lead';

export type IncidentSeverity = 'fatal' | 'serious' | 'slight' | 'damage_only' | 'unknown';

export interface LimeKilnIncidentRecord {
  id: string;
  stats19CollisionIndex?: string;
  stats19Status?: 'final' | 'provisional';
  date: string;
  datePrecision: 'day' | 'month' | 'year';
  time?: string;
  severity: IncidentSeverity;
  casualties: number;
  vehicles: number;
  easting?: number;
  northing?: number;
  lat: number;
  lon: number;
  distanceMetres?: number;
  roadNumbers: string[];
  lightCondition: 'daylight' | 'darkness' | 'unknown';
  roadSurface: 'dry' | 'wet_damp' | 'frost_ice_snow' | 'flood' | 'unknown';
  reliabilityTier: ReliabilityTier;
  summary: string;
  statusNote?: string;
  evidence: LimeKilnEvidenceEntry[];
}

interface HistoricalSummaryRecord {
  id: string;
  date: string;
  periodCovered: string;
  scope: string;
  reportedTotal: number;
  unit?: 'casualties' | 'collisions';
  breakdown?: string;
  sourceId?: string;
  url?: string;
  reliabilityTier: ReliabilityTier;
  summary: string;
  exclusionFromPerEventCountReason: string;
}

interface NearbyApproachRecord {
  id: string;
  stats19CollisionIndex?: string;
  date: string;
  category: 'approach_outside_75m' | 'non_accidental_offence' | 'wider_corridor_press';
  severity: IncidentSeverity;
  casualties?: number;
  vehicles?: number;
  lat?: number;
  lon?: number;
  distanceMetres?: number;
  directionFromJunction?: string;
  reliabilityTier: ReliabilityTier;
  summary: string;
  exclusionReason: string;
  evidence: LimeKilnEvidenceEntry[];
}

interface CouncilStudyRecord {
  id: string;
  date: string;
  authority: string;
  title: string;
  sourceId?: string;
  url?: string;
  reliabilityTier: ReliabilityTier;
  keyFindings: string;
}

interface CommunityDiscussionRecord {
  id: string;
  platform: string;
  date: string;
  topic: string;
  url: string;
  reliabilityTier: 'eyewitness_social';
  framingNote: string;
}

interface LimeKilnDataset {
  datasetVersion: string;
  lastResearchedDate: string;
  junctionCenter: { lat: number; lon: number; easting: number; northing: number };
  radiusMetres: number;
  countingDisclaimer: string;
  summary: {
    documentedIncidents: number;
    stats19Incidents: number;
    nonStats19Incidents: number;
    unverifiedLeads: number;
    totalCasualties: number;
    totalVehicles: number;
    bySeverity: Record<IncidentSeverity, number>;
    byReliabilityTier: Record<ReliabilityTier, number>;
    inDarkness: number;
    wetDampIcy: number;
    stats19Baseline: {
      collisions: number;
      casualties: number;
      vehicles: number;
      fatal: number;
      serious: number;
      slight: number;
      inDarkness: number;
      wetDampIcy: number;
    };
  };
  incidents: LimeKilnIncidentRecord[];
  historicalSummaries: HistoricalSummaryRecord[];
  nearbyApproachContext: NearbyApproachRecord[];
  councilStudies: CouncilStudyRecord[];
  communityDiscussions: CommunityDiscussionRecord[];
}

const DATASET = limeKilnDataset as unknown as LimeKilnDataset;

const VERIFIED_JUNCTION_PHOTOS = [
  {
    file: 'potteries_1950s_aerial_limekiln_leek_road.png',
    title: '1950s Aerial View — Limekiln Bank & Leek Road',
    date: '1950s',
    caption:
      'Post-war aerial view showing the steep approaches of Limekiln Bank and Leek Road above the River Trent valley before modern dual-carriageway signal stages.',
  },
  {
    file: 'pasttrack_1964_werrington_rd_finney_39146.png',
    title: 'Werrington Road (A52) Approach — Bert Bentley (1964)',
    date: 'October 1964',
    caption:
      'Staffordshire Past Track survey (39146) looking along the narrow A52 approach beside Finney Gardens, five years after Parliament debated 432 corridor casualties.',
  },
  {
    file: 'commons_2014_a5009_junction_a52_4074863.jpg',
    title: 'A5009 & A52 Lime Kiln Junction — Geograph 4074863 (2014)',
    date: '16 July 2014',
    caption:
      'Steve Fareham (CC BY-SA 2.0, Geograph 4074863) looking directly across the signal-controlled four-arm crossroads where the A5009 meets the A52.',
  },
] as const;

const RELIABILITY_META: Record<
  ReliabilityTier,
  { label: string; shortLabel: string; badgeClass: string }
> = {
  official: {
    label: 'Official Primary',
    shortLabel: 'Official Primary',
    badgeClass: 'bg-emerald-950/80 text-emerald-200 border-emerald-700/70',
  },
  corroborated_press: {
    label: 'Corroborated Press / Council',
    shortLabel: 'Corroborated Press',
    badgeClass: 'bg-amber-950/80 text-amber-200 border-amber-700/70',
  },
  eyewitness_social: {
    label: 'Community / Eyewitness',
    shortLabel: 'Community / Eyewitness',
    badgeClass: 'bg-sky-950/80 text-sky-200 border-sky-700/70',
  },
  unverified_lead: {
    label: 'Unverified Lead',
    shortLabel: 'Unverified Lead',
    badgeClass: 'bg-rose-950/80 text-rose-200 border-rose-700/70',
  },
};

const SEVERITY_META: Record<
  IncidentSeverity,
  { label: string; color: string; badgeClass: string }
> = {
  fatal: {
    label: 'Fatal',
    color: MAP_DOMAIN_ACCENTS.heritagePurple,
    badgeClass: 'bg-red-950/85 text-red-200 border-red-700/80',
  },
  serious: {
    label: 'Serious',
    color: ARCHIVAL_PALETTE.potteriesBrick,
    badgeClass: 'bg-amber-950/85 text-amber-200 border-amber-600/80',
  },
  slight: {
    label: 'Slight',
    color: ARCHIVAL_PALETTE.blueBrick,
    badgeClass: 'bg-slate-800/90 text-slate-200 border-slate-600/80',
  },
  damage_only: {
    label: 'Damage Only',
    color: ARCHIVAL_PALETTE.controlBorder,
    badgeClass: 'bg-stone-800/90 text-stone-200 border-stone-600/80',
  },
  unknown: {
    label: 'Unconfirmed',
    color: MAP_DOMAIN_ACCENTS.miningEarth,
    badgeClass: 'bg-stone-900/90 text-amber-200 border-amber-800/70',
  },
};

const DECADES = ['all', '1970s', '1980s', '1990s', '2000s', '2010s', '2020s'] as const;
type DecadeFilter = (typeof DECADES)[number];

function getDecadeBucket(date: string): Exclude<DecadeFilter, 'all'> {
  const yr = Number.parseInt(date.slice(0, 4), 10);
  if (yr < 1980) return '1970s';
  if (yr < 1990) return '1980s';
  if (yr < 2000) return '1990s';
  if (yr < 2010) return '2000s';
  if (yr < 2020) return '2010s';
  return '2020s';
}

function formatUkDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const monthIdx = Number.parseInt(parts[1], 10) - 1;
  const day = Number.parseInt(parts[2], 10);
  return `${day} ${months[monthIdx] ?? parts[1]} ${parts[0]}`;
}

function formatStudyDate(dateStr: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return formatUkDate(dateStr);
  }
  if (/^\d{4}-\d{2}$/.test(dateStr)) {
    const [year, month] = dateStr.split('-');
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    const monthIdx = Number.parseInt(month, 10) - 1;
    return `${months[monthIdx] ?? month} ${year}`;
  }
  return dateStr;
}

const MAPPED_APPROACH_PINS = DATASET.nearbyApproachContext.filter(
  (app): app is NearbyApproachRecord & { lat: number; lon: number } =>
    typeof app.lat === 'number' && typeof app.lon === 'number'
);
const MAPPED_APPROACH_PINS_COUNT = MAPPED_APPROACH_PINS.length;
const FATAL_APPROACH_PINS_COUNT = MAPPED_APPROACH_PINS.filter(
  (app) => app.severity === 'fatal'
).length;
const NON_FATAL_APPROACH_PINS_COUNT = MAPPED_APPROACH_PINS_COUNT - FATAL_APPROACH_PINS_COUNT;

const SORTED_COUNCIL_STUDIES = DATASET.councilStudies
  .slice()
  .sort((a, b) => b.date.localeCompare(a.date));

export interface LimeKilnSafetyDossierProps {
  onClose: () => void;
  onReadStory: () => void;
  onJumpToMainMap: () => void;
}

const LimeKilnSafetyDossier = memo(function LimeKilnSafetyDossier({
  onClose,
  onReadStory,
  onJumpToMainMap,
}: LimeKilnSafetyDossierProps) {
  const [decadeFilter, setDecadeFilter] = useState<DecadeFilter>('all');
  const [severityFilter, setSeverityFilter] = useState<'all' | IncidentSeverity>('all');
  const [reliabilityFilter, setReliabilityFilter] = useState<'all' | ReliabilityTier>('all');
  const [sourceTypeFilter, setSourceTypeFilter] = useState<string>('all');
  const [lightFilter, setLightFilter] = useState<'all' | 'daylight' | 'darkness' | 'unknown'>(
    'all'
  );
  const [surfaceFilter, setSurfaceFilter] = useState<'all' | 'dry' | 'wet_icy' | 'unknown'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showApproachPins, setShowApproachPins] = useState(false);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(
    () => DATASET.incidents[DATASET.incidents.length - 1]?.id ?? null
  );
  const [expandedDrawerIds, setExpandedDrawerIds] = useState<Record<string, boolean>>(() => {
    const latest = DATASET.incidents[DATASET.incidents.length - 1];
    return latest ? { [latest.id]: true } : {};
  });
  const [visibleCount, setVisibleCount] = useState(25);
  const [hydratedPhotoVariants, setHydratedPhotoVariants] = useState<Record<string, ImageVariant>>(
    {}
  );

  useEffect(() => {
    const missingFiles = VERIFIED_JUNCTION_PHOTOS.map((p) => p.file).filter(
      (f) => !getExploreMediaEntry(f)?.variant
    );
    if (missingFiles.length === 0) return;
    let cancelled = false;
    import('../data/imageVariants.json')
      .then((mod) => {
        if (cancelled) return;
        const rawMap = mod.default as unknown as Record<string, RawImageVariantEntry>;
        const next: Record<string, ImageVariant> = {};
        for (const file of missingFiles) {
          const variant = hydrateImageVariant(file, rawMap[file]);
          if (variant) next[file] = variant;
        }
        if (Object.keys(next).length > 0) {
          setHydratedPhotoVariants(next);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const mapContainerRef = useRef<HTMLElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);
  const timelineArticleRefs = useRef<Record<string, HTMLElement | null>>({});
  const pendingScrollIncidentIdRef = useRef<string | null>(null);

  const filteredIncidents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DATASET.incidents
      .filter((inc) => {
        if (decadeFilter !== 'all' && getDecadeBucket(inc.date) !== decadeFilter) return false;
        if (severityFilter !== 'all' && inc.severity !== severityFilter) return false;
        if (reliabilityFilter !== 'all' && inc.reliabilityTier !== reliabilityFilter) return false;
        if (sourceTypeFilter !== 'all' && !inc.evidence.some((e) => e.type === sourceTypeFilter)) {
          return false;
        }
        if (lightFilter !== 'all' && inc.lightCondition !== lightFilter) return false;
        if (surfaceFilter === 'dry' && inc.roadSurface !== 'dry') return false;
        if (surfaceFilter === 'unknown' && inc.roadSurface !== 'unknown') return false;
        if (
          surfaceFilter === 'wet_icy' &&
          inc.roadSurface !== 'wet_damp' &&
          inc.roadSurface !== 'frost_ice_snow' &&
          inc.roadSurface !== 'flood'
        ) {
          return false;
        }
        if (q) {
          const hay = [
            inc.date,
            inc.stats19CollisionIndex ?? '',
            inc.summary,
            inc.statusNote ?? '',
            ...inc.roadNumbers,
            ...inc.evidence.map((e) => `${e.title} ${e.notes ?? ''}`),
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .slice()
      .reverse(); // Most recent first for chronological scanning
  }, [
    decadeFilter,
    severityFilter,
    reliabilityFilter,
    sourceTypeFilter,
    lightFilter,
    surfaceFilter,
    searchQuery,
  ]);

  const filteredMetrics = useMemo(() => {
    const byDecade: Record<Exclude<DecadeFilter, 'all'>, number> = {
      '1970s': 0,
      '1980s': 0,
      '1990s': 0,
      '2000s': 0,
      '2010s': 0,
      '2020s': 0,
    };
    let casualties = 0;
    let vehicles = 0;
    let fatal = 0;
    let serious = 0;
    let slight = 0;
    let otherSev = 0;
    let darkness = 0;
    let daylight = 0;
    let wetIcy = 0;
    let dry = 0;

    for (const inc of filteredIncidents) {
      byDecade[getDecadeBucket(inc.date)] += 1;
      casualties += inc.casualties;
      vehicles += inc.vehicles;
      if (inc.severity === 'fatal') fatal += 1;
      else if (inc.severity === 'serious') serious += 1;
      else if (inc.severity === 'slight') slight += 1;
      else otherSev += 1;

      if (inc.lightCondition === 'darkness') darkness += 1;
      else if (inc.lightCondition === 'daylight') daylight += 1;

      if (
        inc.roadSurface === 'wet_damp' ||
        inc.roadSurface === 'frost_ice_snow' ||
        inc.roadSurface === 'flood'
      ) {
        wetIcy += 1;
      } else if (inc.roadSurface === 'dry') {
        dry += 1;
      }
    }

    const maxDecade = Math.max(1, ...Object.values(byDecade));
    return {
      count: filteredIncidents.length,
      casualties,
      vehicles,
      fatal,
      serious,
      slight,
      otherSev,
      darkness,
      daylight,
      wetIcy,
      dry,
      byDecade,
      maxDecade,
    };
  }, [filteredIncidents]);

  const hasActiveFilters =
    decadeFilter !== 'all' ||
    severityFilter !== 'all' ||
    reliabilityFilter !== 'all' ||
    sourceTypeFilter !== 'all' ||
    lightFilter !== 'all' ||
    surfaceFilter !== 'all' ||
    searchQuery.trim() !== '';

  const resetFilters = () => {
    setDecadeFilter('all');
    setSeverityFilter('all');
    setReliabilityFilter('all');
    setSourceTypeFilter('all');
    setLightFilter('all');
    setSurfaceFilter('all');
    setSearchQuery('');
    setVisibleCount(25);
  };

  // Initialize Leaflet map once
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current) return;

    try {
      const map = L.map(container, {
        center: [DATASET.junctionCenter.lat, DATASET.junctionCenter.lon],
        zoom: 17,
        scrollWheelZoom: false,
      });

      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      // Draw 75m canonical junction boundary ring
      L.circle([DATASET.junctionCenter.lat, DATASET.junctionCenter.lon], {
        radius: DATASET.radiusMetres,
        color: '#E09F3E',
        weight: 2,
        dashArray: '6 4',
        fillColor: '#E09F3E',
        fillOpacity: 0.08,
      })
        .bindTooltip('75m Lime Kiln Junction canonical boundary (OSGB36 389624, 347375)')
        .addTo(map);

      const layerGroup = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
      markerLayerRef.current = layerGroup;

      return () => {
        map.remove();
        mapInstanceRef.current = null;
        markerLayerRef.current = null;
      };
    } catch {
      // Safe fallback in headless/non-DOM unit tests
      return undefined;
    }
  }, []);

  // Synchronize filtered incident pins + optional nearby approach pins onto Leaflet layer
  useEffect(() => {
    const layerGroup = markerLayerRef.current;
    if (!layerGroup) return;
    layerGroup.clearLayers();

    for (const inc of filteredIncidents) {
      const isSelected = inc.id === selectedIncidentId;
      const color = SEVERITY_META[inc.severity].color;
      const marker = L.circleMarker([inc.lat, inc.lon], {
        radius: isSelected ? 9 : inc.severity === 'serious' ? 6.5 : 5,
        color: isSelected ? '#F5F0E6' : '#171614',
        weight: isSelected ? 2.5 : 1.2,
        fillColor: color,
        fillOpacity: isSelected ? 0.98 : 0.82,
      });

      const tierLabel = RELIABILITY_META[inc.reliabilityTier].shortLabel;
      const sevLabel = SEVERITY_META[inc.severity].label;
      marker.bindPopup(
        `<div style="font-family:system-ui,sans-serif;font-size:12px;line-height:1.4;max-width:240px;">
          <strong>${formatUkDate(inc.date)}${inc.time ? ` · ${inc.time}` : ''}</strong><br/>
          <span>${sevLabel} · ${tierLabel}</span><br/>
          <span>${inc.casualties} ${inc.casualties === 1 ? 'casualty' : 'casualties'} · ${inc.vehicles} ${inc.vehicles === 1 ? 'vehicle' : 'vehicles'}</span>
        </div>`
      );
      marker.on('click', () => {
        setSelectedIncidentId(inc.id);
        setExpandedDrawerIds((prev) => ({ ...prev, [inc.id]: true }));
        pendingScrollIncidentIdRef.current = inc.id;
        const idx = filteredIncidents.findIndex((item) => item.id === inc.id);
        if (idx >= 0) {
          setVisibleCount((prev) => (idx >= prev ? idx + 10 : prev));
        }
      });
      marker.addTo(layerGroup);
    }

    if (showApproachPins) {
      for (const app of MAPPED_APPROACH_PINS) {
        const appMarker = L.circleMarker([app.lat, app.lon], {
          radius: app.severity === 'fatal' ? 7 : 5,
          color: ARCHIVAL_PALETTE.inkPrimary,
          weight: 1.5,
          fillColor:
            app.severity === 'fatal'
              ? MAP_DOMAIN_ACCENTS.heritagePurple
              : MAP_DOMAIN_ACCENTS.canalTeal,
          fillOpacity: 0.78,
          dashArray: '2 2',
        });
        appMarker.bindPopup(
          `<div style="font-family:system-ui,sans-serif;font-size:12px;line-height:1.4;max-width:240px;">
            <strong>Approach Context (Outside 75m)</strong><br/>
            <span>${formatUkDate(app.date)} · ${SEVERITY_META[app.severity].label}</span><br/>
            <span>${app.distanceMetres ? `${app.distanceMetres}m ${app.directionFromJunction ?? ''}` : 'Surrounding approach'}</span>
          </div>`
        );
        appMarker.addTo(layerGroup);
      }
    }
  }, [filteredIncidents, selectedIncidentId, showApproachPins]);

  useEffect(() => {
    if (!selectedIncidentId || pendingScrollIncidentIdRef.current !== selectedIncidentId) return;
    if (visibleCount <= 0) return;
    const el = timelineArticleRefs.current[selectedIncidentId];
    if (el) {
      pendingScrollIncidentIdRef.current = null;
      el.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    }
  }, [selectedIncidentId, visibleCount]);

  const handleSelectIncident = (inc: LimeKilnIncidentRecord) => {
    setSelectedIncidentId(inc.id);
    setExpandedDrawerIds((prev) => ({ ...prev, [inc.id]: !prev[inc.id] }));
    if (mapInstanceRef.current) {
      mapInstanceRef.current.panTo([inc.lat, inc.lon], { animate: true });
    }
  };

  const visibleIncidents = filteredIncidents.slice(0, visibleCount);
  const decadeKeys = DECADES.filter((d): d is Exclude<DecadeFilter, 'all'> => d !== 'all');

  return (
    <section
      aria-labelledby="lime-kiln-dossier-heading"
      data-testid="lime-kiln-safety-dossier"
      className="rounded-2xl bg-card-surface border border-potteries-brick/50 shadow-modal p-4 sm:p-6 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-hairline pb-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-potteries-brick text-scrim-espresso">
              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Lime Kiln Junction Road-Safety Dossier</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-muted text-ink-secondary border border-border-hairline">
              <Calendar className="w-3 h-3 text-potteries-brick" aria-hidden="true" />
              <span>Last researched: {formatUkDate(DATASET.lastResearchedDate)}</span>
            </span>
          </div>
          <h3
            id="lime-kiln-dossier-heading"
            className="font-serif text-xl sm:text-2xl font-semibold text-ink-primary"
          >
            A52 / A5009 / A5008 Crossroads Evidence Register
          </h3>
          <p className="text-sm text-ink-secondary max-w-3xl">
            Canonical 75-metre register centred on OSGB36 {DATASET.junctionCenter.easting},{' '}
            {DATASET.junctionCenter.northing} ({DATASET.junctionCenter.lat},{' '}
            {DATASET.junctionCenter.lon}). Every collision is deduplicated to one record per actual
            event with all press, police, and official citations attached underneath.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onReadStory}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Read Story</span>
          </button>
          <button
            type="button"
            onClick={onJumpToMainMap}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-surface-muted text-ink-primary border border-control-border hover:border-potteries-brick text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-potteries-brick" aria-hidden="true" />
            <span>Main Historic Map</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Lime Kiln Road-Safety Dossier"
            className="inline-flex items-center justify-center p-2.5 min-h-[44px] min-w-[44px] rounded-xl bg-surface-muted text-ink-primary border border-control-border hover:border-potteries-brick transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Honest Counting & Reliability Banner */}
      <div
        role="note"
        aria-label="Honest counting disclaimer and reliability guide"
        data-testid="lime-kiln-honest-counting-banner"
        className="rounded-xl bg-paper-bg border border-potteries-brick/40 p-4 space-y-3"
      >
        <div className="flex items-start gap-2.5">
          <AlertTriangle
            className="w-5 h-5 text-potteries-brick shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-ink-primary">
              Documented in sources researched so far: {DATASET.summary.documentedIncidents}{' '}
              incidents ({DATASET.summary.stats19Baseline.collisions} official DfT STATS19
              collisions, 1979–mid-2026 provisional) ·{' '}
              <span className="text-potteries-brick">True lifetime total: Unknown</span>
            </p>
            <p className="text-ink-secondary leading-relaxed">{DATASET.countingDisclaimer}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1 text-xs">
          {(Object.keys(RELIABILITY_META) as ReliabilityTier[]).map((tier) => (
            <span
              key={tier}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-medium ${RELIABILITY_META[tier].badgeClass}`}
            >
              <ShieldCheck className="w-3 h-3" aria-hidden="true" />
              <span>
                {RELIABILITY_META[tier].label} ({DATASET.summary.byReliabilityTier[tier]})
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Auto-Computed KPI Strip */}
      <div
        data-testid="lime-kiln-kpi-strip"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5"
      >
        <div className="rounded-xl bg-surface-muted border border-border-hairline p-3">
          <div className="text-xs text-ink-secondary">Showing / Documented</div>
          <div className="text-xl font-bold text-ink-primary mt-0.5">
            {filteredMetrics.count}
            <span className="text-xs font-normal text-ink-secondary">
              {' '}
              / {DATASET.summary.documentedIncidents}
            </span>
          </div>
        </div>
        <div className="rounded-xl bg-surface-muted border border-border-hairline p-3">
          <div className="text-xs text-ink-secondary">Casualties</div>
          <div className="text-xl font-bold text-ink-primary mt-0.5">
            {filteredMetrics.casualties}
          </div>
        </div>
        <div className="rounded-xl bg-surface-muted border border-border-hairline p-3">
          <div className="text-xs text-ink-secondary">Vehicles Involved</div>
          <div className="text-xl font-bold text-ink-primary mt-0.5">
            {filteredMetrics.vehicles}
          </div>
        </div>
        <div className="rounded-xl bg-surface-muted border border-border-hairline p-3">
          <div className="text-xs text-ink-secondary">Serious / Slight</div>
          <div className="text-xl font-bold text-potteries-brick mt-0.5">
            {filteredMetrics.serious}
            <span className="text-ink-secondary font-normal text-sm">
              {' '}
              / {filteredMetrics.slight}
            </span>
          </div>
          {filteredMetrics.otherSev > 0 && (
            <div className="text-xs text-ink-secondary mt-0.5">
              + {filteredMetrics.otherSev} {SEVERITY_META.unknown.label.toLowerCase()}
            </div>
          )}
        </div>
        <div className="rounded-xl bg-surface-muted border border-border-hairline p-3">
          <div className="text-xs text-ink-secondary">In Darkness</div>
          <div className="text-xl font-bold text-ink-primary mt-0.5">
            {filteredMetrics.darkness}
          </div>
        </div>
        <div className="rounded-xl bg-surface-muted border border-border-hairline p-3">
          <div className="text-xs text-ink-secondary">Wet / Damp / Icy</div>
          <div className="text-xl font-bold text-ink-primary mt-0.5">{filteredMetrics.wetIcy}</div>
        </div>
      </div>

      {/* Multi-Axis Filters */}
      <section
        aria-label="Filter documented collisions"
        className="rounded-xl bg-paper-bg border border-border-hairline p-3.5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-secondary">
            <Filter className="w-3.5 h-3.5 text-potteries-brick" aria-hidden="true" />
            <span>Multi-Axis Filters</span>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-lg bg-surface-muted text-ink-primary border border-control-border hover:border-potteries-brick text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <label className="block text-xs text-ink-secondary space-y-1">
            <span>Search date, index, road, or notes</span>
            <div className="relative">
              <Search
                className="w-4 h-4 text-ink-secondary absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. 2025, A52, Cromer, motorcycle"
                className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-lg bg-surface-muted text-ink-primary border border-control-border text-sm placeholder:text-ink-secondary/70 focus:outline-none focus:border-potteries-brick"
              />
            </div>
          </label>

          <label className="block text-xs text-ink-secondary space-y-1">
            <span>Decade</span>
            <select
              value={decadeFilter}
              onChange={(e) => setDecadeFilter(e.target.value as DecadeFilter)}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-surface-muted text-ink-primary border border-control-border text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-potteries-brick"
            >
              <option value="all">All decades (1979–2026)</option>
              {decadeKeys.map((dec) => (
                <option key={dec} value={dec}>
                  {dec}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs text-ink-secondary space-y-1">
            <span>Severity</span>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as 'all' | IncidentSeverity)}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-surface-muted text-ink-primary border border-control-border text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-potteries-brick"
            >
              <option value="all">All severities</option>
              <option value="fatal">Fatal (0 in 75m)</option>
              <option value="serious">Serious</option>
              <option value="slight">Slight</option>
              <option value="unknown">{SEVERITY_META.unknown.label}</option>
            </select>
          </label>

          <label className="block text-xs text-ink-secondary space-y-1">
            <span>Reliability Tier</span>
            <select
              value={reliabilityFilter}
              onChange={(e) => setReliabilityFilter(e.target.value as 'all' | ReliabilityTier)}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-surface-muted text-ink-primary border border-control-border text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-potteries-brick"
            >
              <option value="all">All reliability tiers</option>
              <option value="official">Official Primary (STATS19)</option>
              <option value="corroborated_press">Corroborated Press / Council</option>
              <option value="eyewitness_social">Community / Eyewitness</option>
              <option value="unverified_lead">Unverified Lead</option>
            </select>
          </label>

          <label className="block text-xs text-ink-secondary space-y-1">
            <span>Source Type</span>
            <select
              value={sourceTypeFilter}
              onChange={(e) => setSourceTypeFilter(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-surface-muted text-ink-primary border border-control-border text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-potteries-brick"
            >
              <option value="all">All source types</option>
              <option value="stats19">DfT STATS19 Official</option>
              <option value="press">Local Press Report</option>
              <option value="police_appeal">Police Appeal</option>
              <option value="crashview">CrashView Mirror</option>
              <option value="social_discussion">Facebook Discussion Attached</option>
            </select>
          </label>

          <label className="block text-xs text-ink-secondary space-y-1">
            <span>Lighting Condition</span>
            <select
              value={lightFilter}
              onChange={(e) =>
                setLightFilter(e.target.value as 'all' | 'daylight' | 'darkness' | 'unknown')
              }
              className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-surface-muted text-ink-primary border border-control-border text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-potteries-brick"
            >
              <option value="all">Daylight &amp; Darkness</option>
              <option value="daylight">Daylight only</option>
              <option value="darkness">Darkness only</option>
              <option value="unknown">Unknown / Not recorded</option>
            </select>
          </label>

          <label className="block text-xs text-ink-secondary space-y-1">
            <span>Road Surface</span>
            <select
              value={surfaceFilter}
              onChange={(e) =>
                setSurfaceFilter(e.target.value as 'all' | 'dry' | 'wet_icy' | 'unknown')
              }
              className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-surface-muted text-ink-primary border border-control-border text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-potteries-brick"
            >
              <option value="all">All road surfaces</option>
              <option value="dry">Dry</option>
              <option value="wet_icy">Wet / Damp / Frost / Ice</option>
              <option value="unknown">Unknown / Not recorded</option>
            </select>
          </label>

          <div className="flex items-end">
            <button
              type="button"
              aria-pressed={showApproachPins}
              onClick={() => setShowApproachPins((prev) => !prev)}
              className={`w-full min-h-[44px] px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                showApproachPins
                  ? 'bg-purple-950/80 text-purple-100 border-purple-500'
                  : 'bg-surface-muted text-ink-primary border-control-border hover:border-potteries-brick'
              }`}
            >
              {showApproachPins
                ? `Hide Nearby Approach Context (${MAPPED_APPROACH_PINS_COUNT} mapped)`
                : `Show Nearby Approach Context (${MAPPED_APPROACH_PINS_COUNT} mapped, >75m)`}
            </button>
          </div>
        </div>
      </section>

      {/* Accessible Inline SVG Charts (Auto-derived from filtered dataset) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4" data-testid="lime-kiln-svg-charts">
        {/* Chart 1: Collisions by Decade */}
        <div className="rounded-xl bg-paper-bg border border-border-hairline p-4 space-y-2">
          <h4 className="text-sm font-semibold text-ink-primary">Collisions by Decade</h4>
          <svg
            viewBox="0 0 300 130"
            role="img"
            aria-label={`Collisions by decade: ${decadeKeys.map((d) => `${d} ${filteredMetrics.byDecade[d]}`).join(', ')}`}
            className="w-full h-32"
          >
            <title>Documented Lime Kiln collisions by decade</title>
            {decadeKeys.map((dec, idx) => {
              const val = filteredMetrics.byDecade[dec];
              const barHeight = Math.round((val / filteredMetrics.maxDecade) * 82);
              const x = 10 + idx * 48;
              const y = 100 - barHeight;
              return (
                <g key={dec}>
                  <rect
                    x={x}
                    y={y}
                    width={34}
                    height={Math.max(2, barHeight)}
                    rx={4}
                    fill={decadeFilter === dec ? '#F5F0E6' : '#E09F3E'}
                  />
                  <text
                    x={x + 17}
                    y={y - 5}
                    textAnchor="middle"
                    fill="#F5F0E6"
                    fontSize="10"
                    fontWeight="600"
                  >
                    {val}
                  </text>
                  <text x={x + 17} y={118} textAnchor="middle" fill="#B8B0A2" fontSize="10">
                    {dec}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Chart 2: Severity Breakdown */}
        <div className="rounded-xl bg-paper-bg border border-border-hairline p-4 space-y-2">
          <h4 className="text-sm font-semibold text-ink-primary">Severity Breakdown (75m)</h4>
          <svg
            viewBox="0 0 300 130"
            role="img"
            aria-label={`Severity breakdown: Fatal ${filteredMetrics.fatal}, Serious ${filteredMetrics.serious}, Slight ${filteredMetrics.slight}, ${SEVERITY_META.unknown.label} ${filteredMetrics.otherSev}`}
            className="w-full h-32"
          >
            <title>Documented Lime Kiln collisions by severity</title>
            {[
              {
                label: 'Fatal',
                value: filteredMetrics.fatal,
                color: MAP_DOMAIN_ACCENTS.heritagePurple,
              },
              {
                label: 'Serious',
                value: filteredMetrics.serious,
                color: ARCHIVAL_PALETTE.potteriesBrick,
              },
              {
                label: 'Slight',
                value: filteredMetrics.slight,
                color: ARCHIVAL_PALETTE.blueBrick,
              },
              {
                label: SEVERITY_META.unknown.label,
                value: filteredMetrics.otherSev,
                color: MAP_DOMAIN_ACCENTS.miningEarth,
              },
            ].map((row, idx) => {
              const total = Math.max(1, filteredMetrics.count);
              const w = Math.round((row.value / total) * 165);
              const y = 12 + idx * 28;
              return (
                <g key={row.label}>
                  <text x={4} y={y + 13} fill="#B8B0A2" fontSize="11">
                    {row.label}
                  </text>
                  <rect x={85} y={y} width={165} height={18} rx={4} fill="#262420" />
                  <rect
                    x={85}
                    y={y}
                    width={Math.max(row.value > 0 ? 4 : 0, w)}
                    height={18}
                    rx={4}
                    fill={row.color}
                  />
                  <text x={258} y={y + 13} fill="#F5F0E6" fontSize="11" fontWeight="600">
                    {row.value}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Chart 3: Lighting & Road Surface */}
        <div className="rounded-xl bg-paper-bg border border-border-hairline p-4 space-y-2">
          <h4 className="text-sm font-semibold text-ink-primary">Lighting &amp; Road Surface</h4>
          <svg
            viewBox="0 0 300 130"
            role="img"
            aria-label={`Conditions: Daylight ${filteredMetrics.daylight}, Darkness ${filteredMetrics.darkness}, Dry ${filteredMetrics.dry}, Wet/Damp/Icy ${filteredMetrics.wetIcy}`}
            className="w-full h-32"
          >
            <title>Lighting and road-surface conditions</title>
            {[
              {
                label: 'Daylight',
                value: filteredMetrics.daylight,
                color: ARCHIVAL_PALETTE.potteriesBrick,
              },
              {
                label: 'Darkness',
                value: filteredMetrics.darkness,
                color: MAP_DOMAIN_ACCENTS.heritagePurple,
              },
              {
                label: 'Dry Surface',
                value: filteredMetrics.dry,
                color: ARCHIVAL_PALETTE.blueBrick,
              },
              {
                label: 'Wet/Damp/Ice',
                value: filteredMetrics.wetIcy,
                color: MAP_DOMAIN_ACCENTS.canalTeal,
              },
            ].map((row, idx) => {
              const total = Math.max(1, filteredMetrics.count);
              const w = Math.round((row.value / total) * 155);
              const y = 12 + idx * 28;
              return (
                <g key={row.label}>
                  <text x={4} y={y + 13} fill="#B8B0A2" fontSize="11">
                    {row.label}
                  </text>
                  <rect x={95} y={y} width={155} height={18} rx={4} fill="#262420" />
                  <rect
                    x={95}
                    y={y}
                    width={Math.max(row.value > 0 ? 4 : 0, w)}
                    height={18}
                    rx={4}
                    fill={row.color}
                  />
                  <text x={258} y={y + 13} fill="#F5F0E6" fontSize="11" fontWeight="600">
                    {row.value}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Interactive Leaflet Map + Chronological Incident Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Map Column */}
        <div className="lg:col-span-5 space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-ink-primary">
              Interactive Junction Incident Map (75m Radius)
            </h4>
            <span className="text-xs text-ink-secondary">
              {showApproachPins
                ? `${filteredMetrics.count} junction + ${MAPPED_APPROACH_PINS_COUNT} approach pins`
                : `${filteredMetrics.count} junction pins`}
            </span>
          </div>
          <section
            ref={mapContainerRef}
            aria-label="Interactive Lime Kiln Junction collision map"
            data-testid="lime-kiln-leaflet-map"
            className="w-full h-80 sm:h-96 rounded-xl overflow-hidden border border-border-hairline bg-surface-muted"
          />
          <div
            data-testid="lime-kiln-map-legend"
            className="flex flex-wrap gap-3 text-xs text-ink-secondary"
          >
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block"
                style={{ backgroundColor: SEVERITY_META.serious.color }}
              />
              Serious
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block"
                style={{ backgroundColor: SEVERITY_META.slight.color }}
              />
              Slight
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block"
                style={{ backgroundColor: SEVERITY_META.unknown.color }}
              />
              {SEVERITY_META.unknown.label}
            </span>
            {showApproachPins && (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ backgroundColor: MAP_DOMAIN_ACCENTS.canalTeal }}
                  />
                  Nearby Approach (&gt;75m, non-fatal, {NON_FATAL_APPROACH_PINS_COUNT})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ backgroundColor: MAP_DOMAIN_ACCENTS.heritagePurple }}
                  />
                  Nearby Approach (&gt;75m, fatal, {FATAL_APPROACH_PINS_COUNT})
                </span>
              </>
            )}
          </div>
        </div>

        {/* Timeline & Expandable Source Drawer Column */}
        <div className="lg:col-span-7 space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-ink-primary">
              Chronological Incident Timeline ({filteredIncidents.length} events)
            </h4>
            <span className="text-xs text-ink-secondary">Click any event to inspect sources</span>
          </div>

          <div
            data-testid="lime-kiln-timeline"
            className="space-y-2 max-h-[26rem] overflow-y-auto pr-1"
          >
            {visibleIncidents.length === 0 ? (
              <div className="rounded-xl bg-paper-bg border border-border-hairline p-6 text-center text-sm text-ink-secondary">
                No documented collisions match the current filters.
              </div>
            ) : (
              visibleIncidents.map((inc) => {
                const isExpanded = Boolean(expandedDrawerIds[inc.id]);
                const isSelected = selectedIncidentId === inc.id;
                const tier = RELIABILITY_META[inc.reliabilityTier];
                const sev = SEVERITY_META[inc.severity];
                return (
                  <article
                    key={inc.id}
                    ref={(node) => {
                      timelineArticleRefs.current[inc.id] = node;
                    }}
                    className={`rounded-xl border transition-colors ${
                      isSelected
                        ? 'bg-surface-muted border-potteries-brick'
                        : 'bg-paper-bg border-border-hairline hover:border-control-border'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => handleSelectIncident(inc)}
                      className="w-full text-left p-3 min-h-[44px] flex items-start justify-between gap-2 cursor-pointer"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <span className="font-semibold text-ink-primary">
                            {formatUkDate(inc.date)}
                            {inc.time ? ` · ${inc.time}` : ''}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full border font-medium ${sev.badgeClass}`}
                          >
                            {sev.label}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full border font-medium ${tier.badgeClass}`}
                          >
                            {tier.shortLabel}
                          </span>
                          {inc.stats19CollisionIndex && (
                            <span className="font-mono text-xs text-ink-secondary">
                              #{inc.stats19CollisionIndex}
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-ink-secondary line-clamp-2">
                          {inc.summary}
                        </p>
                        <div className="flex flex-wrap gap-2 text-xs text-ink-secondary">
                          <span>
                            {inc.casualties} {inc.casualties === 1 ? 'casualty' : 'casualties'}
                          </span>
                          <span>·</span>
                          <span>
                            {inc.vehicles} {inc.vehicles === 1 ? 'vehicle' : 'vehicles'}
                          </span>
                          <span>·</span>
                          <span>
                            {inc.lightCondition === 'darkness'
                              ? 'Darkness'
                              : inc.lightCondition === 'daylight'
                                ? 'Daylight'
                                : 'Light unknown'}
                          </span>
                          <span>·</span>
                          <span>
                            {inc.evidence.length} {inc.evidence.length === 1 ? 'source' : 'sources'}
                          </span>
                        </div>
                      </div>
                      {isExpanded ? (
                        <ChevronUp
                          className="w-4 h-4 text-potteries-brick shrink-0 mt-1"
                          aria-hidden="true"
                        />
                      ) : (
                        <ChevronDown
                          className="w-4 h-4 text-ink-secondary shrink-0 mt-1"
                          aria-hidden="true"
                        />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="px-3 pb-3 pt-1 border-t border-border-hairline space-y-2 text-xs">
                        {inc.statusNote && (
                          <div className="rounded-lg bg-rose-950/50 border border-rose-700/60 p-2.5 text-rose-100">
                            {inc.statusNote}
                          </div>
                        )}
                        <div className="font-semibold text-ink-primary">
                          Attached Evidence ({inc.evidence.length})
                        </div>
                        <ul className="space-y-1.5">
                          {inc.evidence.map((ev) => (
                            <li
                              key={`${inc.id}-${ev.type}-${ev.title}-${ev.url ?? ev.notes ?? ''}`}
                              className="rounded-lg bg-card-surface border border-border-hairline p-2 space-y-1"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <span className="font-medium text-ink-primary">{ev.title}</span>
                                <span
                                  className={`px-2 py-0.5 rounded-full border text-xs ${RELIABILITY_META[ev.reliabilityTier].badgeClass}`}
                                >
                                  {RELIABILITY_META[ev.reliabilityTier].shortLabel}
                                </span>
                              </div>
                              {ev.notes && <p className="text-ink-secondary">{ev.notes}</p>}
                              {ev.url && (
                                <a
                                  href={ev.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="touch-target-coarse inline-flex items-center gap-1 min-h-[44px] sm:min-h-[28px] py-2 sm:py-0.5 text-potteries-brick hover:underline font-medium"
                                >
                                  <span>Inspect source record</span>
                                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                </a>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </article>
                );
              })
            )}

            {visibleCount < filteredIncidents.length && (
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 25)}
                className="w-full min-h-[44px] py-2.5 rounded-xl bg-surface-muted text-ink-primary border border-control-border hover:border-potteries-brick text-xs font-semibold cursor-pointer"
              >
                Show more incidents ({filteredIncidents.length - visibleCount} remaining)
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Verified Junction Photographs Gallery */}
      <div className="space-y-3 border-t border-border-hairline pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="inline-flex items-center gap-2 font-serif text-lg font-semibold text-ink-primary">
            <Camera className="w-4 h-4 text-potteries-brick" aria-hidden="true" />
            <span>Verified Junction Photographs</span>
          </h4>
          <span className="text-xs text-ink-secondary">
            Cleared local archive &amp; CC BY-SA plates only (press scene images are never
            republished)
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {VERIFIED_JUNCTION_PHOTOS.map((photo) => {
            const media = getExploreMediaEntry(photo.file);
            const variant = media?.variant ?? hydratedPhotoVariants[photo.file];
            return (
              <figure
                key={photo.file}
                className="rounded-xl overflow-hidden bg-paper-bg border border-border-hairline flex flex-col"
              >
                <div className="aspect-[4/3] bg-surface-muted overflow-hidden">
                  <ResponsivePicture
                    file={photo.file}
                    alt={media?.alt ?? photo.title}
                    variant={variant}
                    mode="thumbnail"
                    sizes="(min-width: 768px) 320px, 100vw"
                    className="w-full h-full object-cover"
                    pictureClassName="block w-full h-full"
                  />
                </div>
                <figcaption className="p-3 space-y-1 text-xs">
                  <div className="font-semibold text-ink-primary">{photo.title}</div>
                  <p className="text-ink-secondary leading-relaxed">{photo.caption}</p>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>

      {/* Council & Parliamentary Context (Historical Aggregates & Studies) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 border-t border-border-hairline pt-5">
        <div className="rounded-xl bg-paper-bg border border-border-hairline p-4 space-y-3">
          <h4 className="inline-flex items-center gap-2 font-serif text-lg font-semibold text-ink-primary">
            <FileText className="w-4 h-4 text-potteries-brick" aria-hidden="true" />
            <span>Parliamentary &amp; Council Aggregates (Kept Separate)</span>
          </h4>
          <p className="text-xs text-ink-secondary">
            These historical aggregate figures cover wider corridors or multi-year summaries and are
            strictly excluded from the 75m per-collision total to prevent double-counting.
          </p>
          <ul className="space-y-2.5 text-xs">
            {DATASET.historicalSummaries.map((hs) => (
              <li
                key={hs.id}
                className="rounded-lg bg-surface-muted border border-border-hairline p-3 space-y-1"
              >
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="font-semibold text-ink-primary">
                    {formatUkDate(hs.date)} · {hs.reportedTotal} {hs.unit ?? 'records'} (
                    {hs.periodCovered})
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full border ${RELIABILITY_META[hs.reliabilityTier].badgeClass}`}
                  >
                    {RELIABILITY_META[hs.reliabilityTier].shortLabel}
                  </span>
                </div>
                <div className="text-potteries-brick font-medium">{hs.scope}</div>
                <p className="text-ink-secondary">{hs.summary}</p>
                {hs.url && (
                  <a
                    href={hs.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="touch-target-coarse inline-flex items-center gap-1 min-h-[44px] sm:min-h-[28px] py-2 sm:py-0.5 text-potteries-brick hover:underline font-medium"
                  >
                    <span>View official record</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </li>
            ))}
          </ul>

          <div className="pt-2 space-y-2">
            <h5 className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">
              Council &amp; Governance Studies ({SORTED_COUNCIL_STUDIES.length} records, 1963–2026)
            </h5>
            <ul data-testid="lime-kiln-council-studies" className="space-y-2 text-xs">
              {SORTED_COUNCIL_STUDIES.map((study) => (
                <li
                  key={study.id}
                  className="rounded-lg bg-card-surface border border-border-hairline p-2.5 space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-semibold text-ink-primary">
                      {formatStudyDate(study.date)} — {study.title}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full border text-xs shrink-0 ${RELIABILITY_META[study.reliabilityTier].badgeClass}`}
                    >
                      {RELIABILITY_META[study.reliabilityTier].shortLabel}
                    </span>
                  </div>
                  <p className="text-ink-secondary break-words [overflow-wrap:anywhere]">
                    {study.keyFindings}
                  </p>
                  {study.url && (
                    <a
                      href={study.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="touch-target-coarse inline-flex items-center gap-1 min-h-[44px] sm:min-h-[28px] py-2 sm:py-0.5 text-potteries-brick hover:underline font-medium"
                    >
                      <span>Read council document</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Community Perceptions + Incremental Research Log Panel */}
        <div className="space-y-4">
          <div className="rounded-xl bg-paper-bg border border-border-hairline p-4 space-y-3">
            <h4 className="inline-flex items-center gap-2 font-serif text-lg font-semibold text-ink-primary">
              <MessageSquare className="w-4 h-4 text-potteries-brick" aria-hidden="true" />
              <span>Community Perceptions (Local Discussion Context)</span>
            </h4>
            <p className="text-xs text-ink-secondary">
              Public threads from local residents highlight recurring concerns over red-light
              running, right-turn phasing, and camera enforcement. These reflect local perceptions,
              not formal causal proof.
            </p>
            <ul className="space-y-2 text-xs">
              {DATASET.communityDiscussions.map((disc) => (
                <li
                  key={disc.id}
                  className="rounded-lg bg-surface-muted border border-border-hairline p-2.5 space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="font-semibold text-ink-primary">
                      {formatUkDate(disc.date)} · {disc.platform}
                    </span>
                    <span className="px-2 py-0.5 rounded-full border bg-sky-950/80 text-sky-200 border-sky-700/70">
                      Community / Eyewitness
                    </span>
                  </div>
                  <p className="text-ink-secondary">{disc.topic}</p>
                  <a
                    href={disc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="touch-target-coarse inline-flex items-center gap-1 min-h-[44px] sm:min-h-[28px] py-2 sm:py-0.5 text-potteries-brick hover:underline font-medium"
                  >
                    <span>View public thread</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl bg-paper-bg border border-border-hairline p-4 space-y-2.5 text-xs">
            <h4 className="inline-flex items-center gap-2 font-serif text-lg font-semibold text-ink-primary">
              <Info className="w-4 h-4 text-potteries-brick" aria-hidden="true" />
              <span>Incremental Research Log &amp; Open Leads</span>
            </h4>
            <p className="text-ink-secondary leading-relaxed">
              Maintained as an ongoing research register and refreshed from official Department for
              Transport STATS19 collision releases.
            </p>
            <ul className="list-disc pl-4 space-y-1 text-ink-secondary">
              <li>
                <strong className="text-ink-primary">31 Dec 2026 ambulance &amp; car crash:</strong>{' '}
                Corroborated by West Midlands Ambulance Service (12:07 p.m. blue-light collision; 2
                car occupants assessed) and promoted to Corroborated Press / Council status; now
                awaiting final 2026 STATS19 reconciliation.
              </li>
              <li>
                <strong className="text-ink-primary">Final 2026 STATS19 reconciliation:</strong>{' '}
                Upgrade provisional 2026 rows and cross-match 2026 press crashes when DfT publishes
                final tables.
              </li>
              <li>
                <strong className="text-ink-primary">Pre-1979 archive search:</strong> Trace
                individual collisions behind the 1954 (314 casualties) and 1959 (432 casualties)
                Hansard returns in local newspapers and coroner registers.
              </li>
              <li>
                <strong className="text-ink-primary">Nearby approach context:</strong>{' '}
                {DATASET.nearbyApproachContext.length} surrounding/approach or non-accidental events
                (including fatal collisions 87m SW in 1999 and 351.5m SW in 2023) remain strictly
                isolated from the 75m junction count.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
});

export default LimeKilnSafetyDossier;
