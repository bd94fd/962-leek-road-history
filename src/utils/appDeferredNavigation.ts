import { PRIMARY_NAV_LABELS } from '../constants/navigationLabels';
import type { GalleryItem } from '../data/types';
import type { ArchiveSearchHit } from './archiveSearch';
import type { HashChecklistQueue, MapUrlParams, TabId } from './hashState';
import { isHouseTab } from './hashState';
import { filterPublicStories, isPrivateStoryId } from './publicVisibility';

export interface DeferredRouteNotice {
  message: string;
  actionLabel?: string;
  actionTab?: TabId;
}

export interface DeferredNavigationContext {
  getCurrentTab: () => TabId;
  getCurrentMap: () => MapUrlParams;
  setHasNavigatedTab: (value: boolean) => void;
  setFocusRequestNonce: (updater: (prev: number) => number) => void;
  setAutoStartMapTour: (value: boolean) => void;
  setRouteNotice: (notice: DeferredRouteNotice | null) => void;
  setStoryReaderIdRef: (storyId: string | null) => void;
  setStoryReaderState: (
    updater:
      | { storyId: string; storyIds: readonly string[] }
      | null
      | ((
          prev: { storyId: string; storyIds: readonly string[] } | null
        ) => { storyId: string; storyIds: readonly string[] } | null)
  ) => void;
  resetOverlays: (options?: { keepLightbox?: boolean; keepStory?: boolean }) => void;
  openLightbox: (item: GalleryItem, items?: GalleryItem[]) => void;
  buildCleanTourLaunchMapParams: (
    currentMap: MapUrlParams,
    tourId: string,
    tourStep: number
  ) => MapUrlParams;
  buildResetMapParams: (overrides?: Partial<MapUrlParams>) => MapUrlParams;
  commitUrlState: (
    patch: Record<string, unknown>,
    historyMode?: 'push' | 'replace' | 'none',
    historyState?: Record<string, unknown> | null
  ) => unknown;
  resolveStoryIdsForHashAsync: (
    storyId: string | null | undefined,
    includePrivate?: boolean
  ) => Promise<{
    storyId: string;
    storyIds: readonly string[];
    allStoryIds: readonly string[];
  } | null>;
}

export function executeSelectSearchHit(
  hit: ArchiveSearchHit,
  ctx: DeferredNavigationContext
): void {
  ctx.setHasNavigatedTab(true);
  ctx.resetOverlays({ keepStory: Boolean(hit.story) });
  ctx.setAutoStartMapTour(false);

  if (hit.story) {
    const hitStory = hit.story;
    const includePrivate = isHouseTab(ctx.getCurrentTab());
    if (!includePrivate && isPrivateStoryId(hitStory.id)) {
      ctx.setStoryReaderState(null);
      ctx.setRouteNotice({
        message: `That story could not be found in the archive. Showing ${PRIMARY_NAV_LABELS.explore} instead.`,
        actionLabel: `Browse ${PRIMARY_NAV_LABELS.explore}`,
        actionTab: 'explore',
      });
      return;
    }
    ctx.setStoryReaderIdRef(hitStory.id);
    ctx.setStoryReaderState({
      storyId: hitStory.id,
      storyIds: [hitStory.id],
    });
    void import('../data/localStoriesIndex').then(({ getStorySummariesForAdventure }) => {
      const trailIds = filterPublicStories(
        getStorySummariesForAdventure(hitStory.adventureId),
        includePrivate
      ).map((s) => s.id);
      if (trailIds.length > 0) {
        ctx.setStoryReaderState((prev) =>
          prev && prev.storyId === hitStory.id ? { ...prev, storyIds: trailIds } : prev
        );
      }
    });
    ctx.commitUrlState(
      {
        tab: 'explore',
        img: null,
        story: hitStory.id,
        col: null,
        item: null,
        q: null,
      },
      'push',
      { __archiveModalLayer: 'story' }
    );
    return;
  }

  if (hit.adventureId) {
    ctx.setFocusRequestNonce((n) => n + 1);
    ctx.commitUrlState(
      {
        tab: 'explore',
        trail: hit.adventureId,
        walk: 'all',
        theme: 'all',
        img: null,
        story: null,
        col: null,
        item: null,
        q: null,
      },
      'push'
    );
    return;
  }

  if (hit.comparePairId) {
    ctx.commitUrlState(
      {
        tab: 'gallery',
        compare: hit.comparePairId,
        cmode: 'wipe',
        cb: 0,
        ca: 0,
        img: null,
        story: null,
        item: null,
        q: null,
        col: null,
      },
      'push'
    );
    return;
  }

  if (hit.tourId) {
    const nextMap = ctx.buildCleanTourLaunchMapParams(
      ctx.getCurrentMap(),
      hit.tourId,
      hit.tourStep ?? 1
    );
    ctx.commitUrlState(
      {
        tab: 'map',
        img: null,
        story: null,
        col: null,
        item: null,
        q: null,
        map: nextMap,
      },
      'push'
    );
    return;
  }

  if (hit.historicLayerId) {
    ctx.commitUrlState(
      {
        tab: 'map',
        img: null,
        story: null,
        col: null,
        item: null,
        q: null,
        map: ctx.buildResetMapParams({
          historic: hit.historicLayerId,
          opacity: Math.max(ctx.getCurrentMap().opacity ?? 70, 70),
        }),
      },
      'push'
    );
    return;
  }

  if (hit.wmsLayerId) {
    const currentWms = ctx.getCurrentMap().wms ?? [];
    const nextWms = currentWms.includes(hit.wmsLayerId)
      ? currentWms
      : [...currentWms, hit.wmsLayerId];
    ctx.commitUrlState(
      {
        tab: 'map',
        img: null,
        story: null,
        col: null,
        item: null,
        q: null,
        map: ctx.buildResetMapParams({ wms: nextWms }),
      },
      'push'
    );
    return;
  }

  if (hit.aerialViewId) {
    ctx.setFocusRequestNonce((n) => n + 1);
    ctx.commitUrlState(
      {
        tab: 'map',
        img: null,
        story: null,
        col: null,
        item: hit.id,
        q: null,
        map: ctx.buildResetMapParams({ showAerialViews: true }),
      },
      'push'
    );
    return;
  }

  if (hit.localPlateLayerId) {
    ctx.commitUrlState(
      {
        tab: 'map',
        img: null,
        story: null,
        col: null,
        item: null,
        q: null,
        map: ctx.buildResetMapParams({
          tileMode: 'local',
          historic: hit.localPlateLayerId,
          opacity: Math.max(ctx.getCurrentMap().opacity ?? 80, 80),
        }),
      },
      'push'
    );
    return;
  }

  const bayFromHit =
    hit.tab === 'terrace' && hit.id.startsWith('terrace-bay-')
      ? hit.id.slice('terrace-bay-'.length)
      : null;

  const targetItemId = hit.focusTargetId ?? hit.id;
  const isBoreholeHit = targetItemId.startsWith('bgs-borehole-');
  const isStatutoryHeritageHit = targetItemId.startsWith('statutory-heritage-');
  ctx.setFocusRequestNonce((n) => n + 1);
  ctx.commitUrlState(
    {
      tab: hit.tab,
      img: null,
      story: null,
      col: null,
      item: targetItemId,
      q: null,
      ...(bayFromHit ? { bay: bayFromHit } : {}),
      ...(hit.tab === 'map'
        ? {
            map: ctx.buildResetMapParams({
              ...(isBoreholeHit ? { showBoreholes: true } : {}),
              ...(isStatutoryHeritageHit ? { showStatutoryHeritage: true } : {}),
            }),
          }
        : {}),
    },
    'push'
  );
}

export function executeViewAllInSection(
  tab: TabId,
  query: string,
  providerId: string | undefined,
  ctx: DeferredNavigationContext
): void {
  const trimmed = query.trim() || null;
  const checklistQueue: HashChecklistQueue =
    providerId === 'excluded-homonyms'
      ? 'homonyms'
      : providerId === 'secondary-leads'
        ? 'secondary'
        : providerId === 'unverified-leads'
          ? 'leads-and-followups'
          : 'all';
  ctx.setHasNavigatedTab(true);
  ctx.setFocusRequestNonce((n) => n + 1);
  ctx.setAutoStartMapTour(false);
  ctx.resetOverlays();
  ctx.commitUrlState(
    {
      tab,
      img: null,
      story: null,
      item: null,
      q: trimmed,
      col: null,
      compare: null,
      cmode: 'wipe',
      cb: 0,
      ca: 0,
      gview: 'grid',
      cat: 'All',
      lic: 'All',
      geo: false,
      decade: null,
      source: null,
      gallerySaved: false,
      sourceTier: 'all',
      sourceRepo: null,
      sourceSaved: false,
      sourcePage: 1,
      checklistStatus: 'all',
      checklistQueue,
      checklistParish: null,
      checklistRepo: null,
      checklistLocality: null,
      checklistCategory: null,
      residentEra: 'all',
      priceSort: 'house',
      priceDir: 'asc',
      era: 'All',
      trail: null,
      walk: 'all',
      theme: 'all',
      map: ctx.buildResetMapParams({ pinFilter: 'All' }),
    },
    'push'
  );
}

export function executeNavigateFromSources(
  target: {
    tab: TabId;
    item?: string | null;
    storyId?: string | null;
    img?: string | null;
    comparePairId?: string | null;
    tourId?: string | null;
    tourStep?: number | null;
    q?: string | null;
  },
  ctx: DeferredNavigationContext
): void {
  ctx.setHasNavigatedTab(true);
  ctx.setAutoStartMapTour(false);
  if (target.tourId) {
    ctx.resetOverlays();
    const nextMap = ctx.buildCleanTourLaunchMapParams(
      ctx.getCurrentMap(),
      target.tourId,
      target.tourStep ?? 1
    );
    ctx.commitUrlState(
      {
        tab: 'map',
        img: null,
        story: null,
        item: null,
        q: null,
        col: null,
        map: nextMap,
      },
      'push'
    );
    return;
  }
  if (target.storyId) {
    const requestedStoryId = target.storyId;
    const includePrivate = isHouseTab(ctx.getCurrentTab());
    if (!includePrivate && isPrivateStoryId(requestedStoryId)) {
      ctx.setRouteNotice({
        message: `That story could not be found in the archive. Showing ${PRIMARY_NAV_LABELS.explore} instead.`,
        actionLabel: `Browse ${PRIMARY_NAV_LABELS.explore}`,
        actionTab: 'explore',
      });
      return;
    }
    void ctx
      .resolveStoryIdsForHashAsync(requestedStoryId, includePrivate)
      .then((resolved) => {
        if (!resolved?.storyId) {
          ctx.setRouteNotice({
            message: `That story could not be found in the archive. Showing ${PRIMARY_NAV_LABELS.explore} instead.`,
            actionLabel: `Browse ${PRIMARY_NAV_LABELS.explore}`,
            actionTab: 'explore',
          });
          return;
        }
        ctx.resetOverlays({ keepStory: true });
        ctx.setStoryReaderIdRef(resolved.storyId);
        ctx.setRouteNotice(null);
        ctx.setStoryReaderState(resolved);
        ctx.commitUrlState(
          {
            tab: 'explore',
            story: resolved.storyId,
            img: null,
            item: null,
            q: null,
            col: null,
          },
          'push',
          { __archiveModalLayer: 'story' }
        );
      })
      .catch(() => {
        ctx.setRouteNotice({
          message: `That story could not be loaded from the archive. Showing ${PRIMARY_NAV_LABELS.explore} instead.`,
          actionLabel: `Browse ${PRIMARY_NAV_LABELS.explore}`,
          actionTab: 'explore',
        });
      });
    return;
  }
  if (target.img) {
    const imgFile = target.img;
    import('../data/galleryData')
      .then(({ GALLERY_BY_FILE, GALLERY_ITEMS }) => {
        const found = GALLERY_BY_FILE.get(imgFile);
        if (found) {
          ctx.resetOverlays({ keepLightbox: true });
          ctx.openLightbox(found, GALLERY_ITEMS);
        } else {
          ctx.setRouteNotice({
            message: 'That photograph could not be found in the archive.',
            actionLabel: 'Browse Pictures',
            actionTab: 'gallery',
          });
        }
      })
      .catch(() => {
        ctx.setRouteNotice({
          message: 'That photograph could not be loaded from the archive.',
          actionLabel: 'Browse Pictures',
          actionTab: 'gallery',
        });
      });
    return;
  }
  if (target.comparePairId) {
    ctx.resetOverlays();
    ctx.commitUrlState(
      {
        tab: 'gallery',
        compare: target.comparePairId,
        cmode: 'wipe',
        cb: 0,
        ca: 0,
        img: null,
        story: null,
        item: null,
        q: null,
        col: null,
      },
      'push'
    );
    return;
  }
  ctx.resetOverlays();
  ctx.setFocusRequestNonce((n) => n + 1);
  ctx.commitUrlState(
    {
      tab: target.tab,
      item: target.item ?? null,
      img: null,
      story: null,
      q: target.q ?? null,
      col: null,
      ...(target.tab === 'map' ? { map: ctx.buildResetMapParams() } : {}),
    },
    'push'
  );
}
