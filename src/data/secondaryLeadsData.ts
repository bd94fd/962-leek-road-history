import rawSecondaryLeads from './secondaryLeads.json';

export type SecondarySourceCategory =
  'local_blog' | 'heritage_site' | 'parish_page' | 'society_page' | 'regional_article';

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

export interface CitedPrimaryReference {
  repository: string;
  reference: string;
  notes?: string;
}

export interface SecondaryLeadRecord {
  id: string;
  sourceTitle: string;
  sourceUrl: string;
  sourceCategory: SecondarySourceCategory;
  retrievedDate: string;
  evidenceConfidence: 'unconfirmed';
  verificationStatus: 'unverified' | 'in_review' | 'promoted' | 'rejected';
  promotedRecordId?: string | null;
  claims: string[];
  dates: string[];
  personalNames: string[];
  placeNames: string[];
  localityTags: CorridorLocality[];
  citedPrimaryReferences: CitedPrimaryReference[];
  notes?: string;
}

interface SecondaryLeadsDataset {
  leads: SecondaryLeadRecord[];
}

export const SECONDARY_LEAD_CATEGORY_LABELS: Readonly<Record<SecondarySourceCategory, string>> = {
  local_blog: 'Local Blog',
  heritage_site: 'Heritage Site',
  parish_page: 'Parish Page',
  society_page: 'Society Page',
  regional_article: 'Regional Article',
};

export const SECONDARY_LEADS: readonly SecondaryLeadRecord[] = (
  rawSecondaryLeads as unknown as SecondaryLeadsDataset
).leads;
