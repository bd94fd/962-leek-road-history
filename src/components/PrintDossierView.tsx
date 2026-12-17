import { type ComponentType, type ReactNode, Suspense, useEffect } from 'react';
import type { GalleryCategory, GalleryItem } from '../data/types';
import { loadAllSources } from '../utils/lazySources';
import { TabErrorBoundary } from './TabErrorBoundary';

interface RetryHandle {
  retry: () => void;
}

export interface PrintDossierViewProps {
  lazyRetryTick: number;
  fallback: ReactNode;
  onSelectImage: (item: GalleryItem, items?: GalleryItem[]) => void;
  onRetryLazy: (handle: RetryHandle) => void;
  overviewLazy: RetryHandle;
  timelineLazy: RetryHandle;
  terraceLazy: RetryHandle;
  residentsLazy: RetryHandle;
  pricesLazy: RetryHandle;
  galleryLazy: RetryHandle;
  historicMapPrintLazy: RetryHandle;
  checklistLazy: RetryHandle;
  sourcesLazy: RetryHandle;
  OverviewTab: ComponentType<{
    onSelectImage: (item: GalleryItem, items?: GalleryItem[]) => void;
    isPrinting?: boolean;
  }>;
  TimelineTab: ComponentType<{
    onSelectImage?: (item: GalleryItem, items?: GalleryItem[]) => void;
  }>;
  TerraceTab: ComponentType<{
    onSelectImage?: (item: GalleryItem, items?: GalleryItem[]) => void;
  }>;
  ResidentsTab: ComponentType<{
    onSelectImage?: (item: GalleryItem, items?: GalleryItem[]) => void;
  }>;
  PricesTab: ComponentType<Record<string, never>>;
  GalleryView: ComponentType<{
    category: 'All' | GalleryCategory;
    onSelectImage: (item: GalleryItem, contextItems: GalleryItem[]) => void;
  }>;
  HistoricMapPrintSummary: ComponentType<Record<string, never>>;
  ChecklistTab: ComponentType<Record<string, never>>;
  SourcesTab: ComponentType<Record<string, never>>;
}

export default function PrintDossierView({
  lazyRetryTick,
  fallback,
  onSelectImage,
  onRetryLazy,
  overviewLazy,
  timelineLazy,
  terraceLazy,
  residentsLazy,
  pricesLazy,
  galleryLazy,
  historicMapPrintLazy,
  checklistLazy,
  sourcesLazy,
  OverviewTab,
  TimelineTab,
  TerraceTab,
  ResidentsTab,
  PricesTab,
  GalleryView,
  HistoricMapPrintSummary,
  ChecklistTab,
  SourcesTab,
}: PrintDossierViewProps) {
  useEffect(() => {
    void loadAllSources();
  }, []);

  return (
    <div className="space-y-8">
      <div className="print-section">
        <TabErrorBoundary resetKey="print-overview" onRetry={() => onRetryLazy(overviewLazy)}>
          <Suspense key={`print-overview-${lazyRetryTick}`} fallback={fallback}>
            <OverviewTab onSelectImage={onSelectImage} isPrinting />
          </Suspense>
        </TabErrorBoundary>
      </div>
      <div className="print-section">
        <TabErrorBoundary resetKey="print-timeline" onRetry={() => onRetryLazy(timelineLazy)}>
          <Suspense key={`print-timeline-${lazyRetryTick}`} fallback={fallback}>
            <TimelineTab onSelectImage={onSelectImage} />
          </Suspense>
        </TabErrorBoundary>
      </div>
      <div className="print-section">
        <TabErrorBoundary resetKey="print-terrace" onRetry={() => onRetryLazy(terraceLazy)}>
          <Suspense key={`print-terrace-${lazyRetryTick}`} fallback={fallback}>
            <TerraceTab onSelectImage={onSelectImage} />
          </Suspense>
        </TabErrorBoundary>
      </div>
      <div className="print-section">
        <TabErrorBoundary resetKey="print-residents" onRetry={() => onRetryLazy(residentsLazy)}>
          <Suspense key={`print-residents-${lazyRetryTick}`} fallback={fallback}>
            <ResidentsTab onSelectImage={onSelectImage} />
          </Suspense>
        </TabErrorBoundary>
      </div>
      <div className="print-section">
        <TabErrorBoundary resetKey="print-prices" onRetry={() => onRetryLazy(pricesLazy)}>
          <Suspense key={`print-prices-${lazyRetryTick}`} fallback={fallback}>
            <PricesTab />
          </Suspense>
        </TabErrorBoundary>
      </div>
      <div className="print-section">
        <TabErrorBoundary resetKey="print-gallery" onRetry={() => onRetryLazy(galleryLazy)}>
          <Suspense key={`print-gallery-${lazyRetryTick}`} fallback={fallback}>
            <GalleryView category="All" onSelectImage={onSelectImage} />
          </Suspense>
        </TabErrorBoundary>
      </div>
      <div className="print-section">
        <TabErrorBoundary resetKey="print-map" onRetry={() => onRetryLazy(historicMapPrintLazy)}>
          <Suspense key={`print-map-${lazyRetryTick}`} fallback={fallback}>
            <HistoricMapPrintSummary />
          </Suspense>
        </TabErrorBoundary>
      </div>
      <div className="print-section">
        <TabErrorBoundary resetKey="print-checklist" onRetry={() => onRetryLazy(checklistLazy)}>
          <Suspense key={`print-checklist-${lazyRetryTick}`} fallback={fallback}>
            <ChecklistTab />
          </Suspense>
        </TabErrorBoundary>
      </div>
      <div className="print-section">
        <TabErrorBoundary resetKey="print-sources" onRetry={() => onRetryLazy(sourcesLazy)}>
          <Suspense key={`print-sources-${lazyRetryTick}`} fallback={fallback}>
            <SourcesTab />
          </Suspense>
        </TabErrorBoundary>
      </div>
    </div>
  );
}
