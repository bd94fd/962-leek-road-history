import type { SourceId } from './sources';

export interface KeyFact {
  label: string;
  value: string;
  sourceIds: SourceId[];
}

export interface AuditCorrection {
  premise: string;
  verdict: string;
  reality: string;
  sourceIds: SourceId[];
}

export interface TimelineEvent {
  year: string;
  era: 'Medieval' | 'Victorian' | 'Edwardian & WWI' | 'Interwar & WWII' | 'Post-War' | 'Modern';
  title: string;
  detail: string;
  sourceIds: SourceId[];
}

export interface ResidentRecord {
  oldNo: string;
  numericOrder: number;
  name: string;
  dates: string;
  tradeOrRole: string;
  biography: string;
  sourceIds: SourceId[];
  highlight?: string;
}

export interface SoldPriceRecord {
  date: string;
  price: string;
  note: string;
  sourceIds: SourceId[];
}

export interface TerraceSale {
  houseNo: string;
  area: string;
  epc: string;
  epcStatus?: 'active' | 'expired' | 'none';
  epcValidUntil?: string;
  earliest: string;
  latest: string;
  notes: string;
  isTarget?: boolean;
  sourceIds: SourceId[];
}

export interface VideoLink {
  title: string;
  channel: string;
  url: string;
  description: string;
  sourceIds: SourceId[];
}

export interface ChecklistItem {
  id: string;
  priority: 'Priority 1' | 'Priority 2' | 'Priority 3';
  title: string;
  reference: string;
  detail: string;
  sourceIds: SourceId[];
  repositoryStatus?: 'pending' | 'transcribed' | 'verified';
}

export type GalleryCategory =
  | 'Architecture & 962'
  | 'Historic Photographs'
  | 'Maps & Aerials'
  | 'Archive Records'
  | 'Geology & Mining';

export interface ImageVariant {
  width: number;
  height: number;
  profile: 'photo' | 'document-lossless';
  full: string;
  w480?: string;
  w800?: string;
  w1600?: string;
}

export interface GalleryItem {
  file: string;
  caption: string;
  alt: string;
  category: GalleryCategory;
  source: string;
  date: string;
  license: string;
  archiveRef?: string;
  creator?: string;
  licenseUrl?: string;
  sourceUrl?: string;
  variant?: ImageVariant;
}
