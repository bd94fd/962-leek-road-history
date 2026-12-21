import { createRetryableLazy } from '../utils/retryableLazy';

const loadHouseSubNav = () => import('./HouseSubNav');
const loadPrintDossierView = () => import('./PrintDossierView');
const loadOverviewTab = () => import('./OverviewTab');
const loadTimelineTab = () => import('./TimelineTab');
const loadTerraceTab = () => import('./TerraceTab');
const loadResidentsTab = () => import('./ResidentsTab');
const loadPricesTab = () => import('./PricesTab');
const loadGalleryView = () => import('./GalleryView');
const loadImageComparisonViewer = () => import('./ImageComparisonViewer');
const loadHistoricMapPrintSummary = () => import('./HistoricMapPrintSummary');
const loadChecklistTab = () => import('./ChecklistTab');
const loadSourcesTab = () => import('./SourcesTab');

export const PRINT_TAB_LOADERS = [
  loadPrintDossierView,
  loadOverviewTab,
  loadTimelineTab,
  loadTerraceTab,
  loadResidentsTab,
  loadPricesTab,
  loadGalleryView,
  loadHistoricMapPrintSummary,
  loadChecklistTab,
  loadSourcesTab,
] as const;

export const houseSubNavLazy = createRetryableLazy(loadHouseSubNav);
export const overviewLazy = createRetryableLazy(loadOverviewTab);
export const timelineLazy = createRetryableLazy(loadTimelineTab);
export const terraceLazy = createRetryableLazy(loadTerraceTab);
export const residentsLazy = createRetryableLazy(loadResidentsTab);
export const pricesLazy = createRetryableLazy(loadPricesTab);
export const galleryLazy = createRetryableLazy(loadGalleryView);
export const imageComparisonViewerLazy = createRetryableLazy(loadImageComparisonViewer);
export const historicMapPrintLazy = createRetryableLazy(loadHistoricMapPrintSummary);
export const checklistLazy = createRetryableLazy(loadChecklistTab);
export const sourcesLazy = createRetryableLazy(loadSourcesTab);
