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

export const TIMELINE_ERAS = [
  'Deep Time & Early',
  'Medieval',
  'Tudor & Stuart',
  'Georgian',
  'Victorian',
  'Edwardian & WWI',
  'Interwar & WWII',
  'Post-War',
  'Modern',
] as const;

export type TimelineEra = (typeof TIMELINE_ERAS)[number];

export interface TimelineEvent {
  id: string;
  year: string;
  era: TimelineEra;
  title: string;
  detail: string;
  landmarkId?: string;
  sourceIds: SourceId[];
}

export type CorridorLocality =
  | '962 Leek Road'
  | 'Trent Terrace'
  | 'Milton'
  | 'Abbey Hulton'
  | 'Bucknall'
  | 'Birches Head'
  | 'Carmountside'
  | 'Foxley'
  | 'Caldon Canal';

export type SecondaryLeadCategory =
  'local_blog' | 'heritage_site' | 'parish_page' | 'society_page' | 'regional_article';

export type SecondaryLeadStatus = 'unverified' | 'in_review' | 'promoted' | 'rejected';

export interface CitedPrimaryReference {
  repository: string;
  reference: string;
  notes?: string;
}

export interface SecondaryLead {
  id: string;
  sourceCategory: SecondaryLeadCategory;
  sourceTitle: string;
  sourceUrl: string;
  retrievedDate: string;
  verificationStatus: SecondaryLeadStatus;
  evidenceConfidence: 'unconfirmed';
  claims: string[];
  dates: string[];
  personalNames: string[];
  placeNames: string[];
  localityTags: CorridorLocality[];
  citedPrimaryReferences: CitedPrimaryReference[];
  promotedRecordId?: string;
  notes?: string;
}

export interface ComparisonPair {
  id: string;
  title: string;
  shortLabel?: string;
  location: string;
  beforeFile: string;
  afterFile: string;
  beforeLabel: string;
  afterLabel: string;
  notes: string;
  landmarkId?: string;
  timelineEventId?: string;
  storyId?: string;
  storyIds?: readonly string[];
  sourceIds: SourceId[];
  alternates?: {
    before?: readonly string[];
    after?: readonly string[];
  };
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

export interface ModernResidentRecord {
  id: string;
  modernHouseNo: string;
  bayIndexFromRiver: number;
  addressAsRecorded: string;
  parish: string;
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

export interface TerraceEpcOnlyRecord {
  houseNo: string;
  area: string;
  epc: string;
  epcStatus: 'active' | 'expired';
  epcValidUntil?: string;
  wallConstruction?: string;
  epcRef: string;
  notes: string;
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

export interface ImageAvifVariant {
  full?: string;
  thumbNative?: string;
  w480?: string;
  w640?: string;
  w800?: string;
  w1200?: string;
  w1600?: string;
}

export interface ImageVariant {
  width: number;
  height: number;
  profile: 'photo' | 'document-lossless';
  focalPosition?: string;
  full: string;
  thumbNative?: string;
  w480?: string;
  w640?: string;
  w800?: string;
  w1200?: string;
  w1600?: string;
  avif?: ImageAvifVariant;
}

export type ImageLicense =
  | 'CC BY 2.0'
  | 'CC BY 2.5'
  | 'CC BY 3.0'
  | 'CC BY 4.0'
  | 'CC BY-SA 2.0'
  | 'CC BY-SA 3.0'
  | 'CC BY-SA 4.0'
  | 'CC BY-ND 2.0'
  | 'CC BY-NC-SA 4.0'
  | 'ODbL 1.0 / CC BY-SA 2.0'
  | 'Open Government Licence v1.0'
  | 'Open Government Licence v3.0'
  | 'No restrictions'
  | 'Public domain'
  | 'Private archive copy (attributed)'
  | 'Private archive copy (property-listing photograph, attributed)'
  | 'Private archive copy (property-listing floorplan, attributed)'
  | 'Private archive copy (property-listing plan, attributed)'
  | 'Private research extract (attributed)';

export type ImageLinkageScope = 'story_only_corridor' | 'wider_potteries_unpinned';

export interface GalleryItem {
  file: string;
  caption: string;
  alt: string;
  category: GalleryCategory;
  source: string;
  date: string;
  creator: string;
  license: ImageLicense;
  archiveRef?: string;
  sourceId?: SourceId;
  licenseUrl?: string;
  sourceUrl?: string;
  focalPosition?: string;
  disableAutoTrim?: boolean;
  linkageScope?: ImageLinkageScope;
  variant?: ImageVariant;
}
