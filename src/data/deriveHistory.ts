import archivalRecordsJson from './archivalRecords.json';
import type { SourceId } from './sources';
import type { ChecklistItem, ModernResidentRecord, ResidentRecord } from './types';

export type TranscriptionStatus = 'pending' | 'transcribed' | 'verified';
export type EvidenceConfidence = 'verified' | 'unconfirmed';
export type BridgeArchiveType =
  'tna_ir58_ir132' | 'stoke_renumbering_schedule' | 'hmlr_title_register';

export type NumberingBridge =
  | {
      status: 'unproven';
      reason: string;
      pendingSources: SourceId[];
    }
  | {
      status: 'proven';
      pre1950sNumber: string;
      primaryArchiveRef: string;
      sourceId: SourceId;
    };

export interface HistoricAddress {
  pre1950sNumber?: string;
  numericOrder?: number;
  addressAsRecorded: string;
  parish: 'Bucknall' | 'Hanley' | 'Bucknall / Hanley' | 'Stoke-on-Trent';
  postcode?: 'ST1 6AT';
}

export interface ModernAddress {
  modernHouseNo: string;
  bayIndexFromRiver: number;
  addressAsRecorded: string;
  parish: 'Bucknall' | 'Hanley' | 'Bucknall / Hanley' | 'Stoke-on-Trent';
  postcode?: 'ST1 6AT';
}

export interface ModernBayLink {
  bayIndexFromRiver: number;
  modernAddress: string;
  bridgeArchiveType: BridgeArchiveType;
}

export interface ResidentTranscriptionFields {
  name: string;
  surnameVariants: string[];
  attestedDateDisplay: string;
  earliestAttested: string;
  latestAttested: string;
  tradeOrRole: string;
  biography: string;
  highlight?: string;
}

export interface TranscriptionRecord {
  id: string;
  recordType: 'resident_attestation' | 'numbering_bridge' | 'archive_slot' | 'unconfirmed_lead';
  repositoryCode: string;
  archiveReference: string;
  transcriptionStatus: TranscriptionStatus;
  evidenceConfidence: EvidenceConfidence;
  sourceCitation: string;
  sourceUrl?: string;
  sourceIds: SourceId[];
  relatedArchiveId?: string;
  historicAddress?: HistoricAddress;
  modernAddress?: ModernAddress;
  modernBayLink?: ModernBayLink;
  resident?: ResidentTranscriptionFields;
  transcriptionText?: string;
  notes?: string;
}

export interface ArchiveIngestionTemplate {
  id: string;
  priority: 'Priority 1' | 'Priority 2' | 'Priority 3';
  title: string;
  repositoryCode: string;
  archiveReference: string;
  archiveReferences: string[];
  detail: string;
  transcriptionStatus: TranscriptionStatus;
  evidenceConfidence: EvidenceConfidence;
  sourceCitation: string;
  sourceUrl?: string;
  sourceIds: SourceId[];
  providesNumberingBridge?: boolean;
  expectedFields: string[];
}

export interface FollowUpTask {
  id: string;
  relatedOldNo?: string;
  subject: string;
  repositoryCode: string;
  archiveReference: string;
  transcriptionStatus: TranscriptionStatus;
  evidenceConfidence: EvidenceConfidence;
  sourceCitation: string;
  sourceUrl?: string;
  sourceIds: SourceId[];
  notes: string;
}

export interface ArchivalDataset {
  $schema?: string;
  datasetVersion: string;
  property: {
    modernAddress: string;
    postcode: string;
    historicTerraceName: string;
    totalBays: number;
    targetBayIndexFromRiver: number;
    targetPositionSouthOfPassage: number;
    osSheet: string;
  };
  excludedHomonyms: {
    name: string;
    location: string;
    postcode: string;
    reason: string;
  }[];
  archives: ArchiveIngestionTemplate[];
  transcriptions: TranscriptionRecord[];
  followUpTasks: FollowUpTask[];
}

export interface UnconfirmedLeadItem {
  id: string;
  recordType: TranscriptionRecord['recordType'];
  title: string;
  oldNo?: string;
  parish: string;
  repositoryCode: string;
  archiveReference: string;
  transcriptionStatus: TranscriptionStatus;
  evidenceConfidence: EvidenceConfidence;
  sourceCitation: string;
  sourceIds: SourceId[];
  summary: string;
  notes?: string;
}

export interface ArchiveSlotRecord {
  id: string;
  repositoryCode: string;
  archiveReference: string;
  transcriptionStatus: TranscriptionStatus;
  evidenceConfidence: EvidenceConfidence;
  sourceCitation: string;
  sourceUrl?: string;
  sourceIds: SourceId[];
  transcriptionText: string;
  notes?: string;
  parish?: HistoricAddress['parish'];
  addressAsRecorded?: string;
}

const EXCLUDED_HOMONYM_PATTERN =
  /ST6\s*8PE|Norton\s+Green|Ball\s+Lane|Bucknall,\s*(?:Lincolnshire|Lincs|Lindsey)|Horncastle/i;
const VALID_BRIDGE_TYPES = new Set<BridgeArchiveType>([
  'tna_ir58_ir132',
  'stoke_renumbering_schedule',
  'hmlr_title_register',
]);

export const ARCHIVAL_DATASET: ArchivalDataset = archivalRecordsJson as unknown as ArchivalDataset;

function isExcludedHomonymText(text?: string): boolean {
  return Boolean(text && EXCLUDED_HOMONYM_PATTERN.test(text));
}

function formatFallbackLeadTitle(record: TranscriptionRecord): string {
  const slug = record.id
    .replace(/^lead-/, '')
    .replace(/-/g, ' ')
    .trim();
  const formattedSlug = slug
    ? slug.replace(/\b\w/g, (ch) => ch.toUpperCase())
    : 'Unconfirmed Archival Lead';
  const oldNo = record.historicAddress?.pre1950sNumber;
  return oldNo ? `${oldNo} Trent Terrace — ${formattedSlug}` : formattedSlug;
}

export function deriveUnconfirmedLeads(
  dataset: ArchivalDataset = ARCHIVAL_DATASET
): UnconfirmedLeadItem[] {
  return dataset.transcriptions
    .filter((record) => {
      const isQuarantinedLead =
        record.recordType === 'unconfirmed_lead' ||
        (record.recordType === 'resident_attestation' &&
          (record.transcriptionStatus !== 'verified' || record.evidenceConfidence !== 'verified'));
      if (!isQuarantinedLead) return false;
      if (
        isExcludedHomonymText(record.historicAddress?.addressAsRecorded) ||
        isExcludedHomonymText(record.transcriptionText) ||
        isExcludedHomonymText(record.sourceCitation) ||
        isExcludedHomonymText(record.archiveReference) ||
        isExcludedHomonymText(record.notes) ||
        isExcludedHomonymText(record.resident?.biography)
      ) {
        return false;
      }
      return true;
    })
    .map((record): UnconfirmedLeadItem => {
      const oldNo = record.historicAddress?.pre1950sNumber;
      const title = record.resident?.name
        ? oldNo
          ? `${oldNo} Trent Terrace — ${record.resident.name}`
          : record.resident.name
        : formatFallbackLeadTitle(record);
      const summary =
        record.resident?.biography ??
        record.transcriptionText ??
        record.notes ??
        record.sourceCitation;
      return {
        id: record.id,
        recordType: record.recordType,
        title,
        ...(oldNo ? { oldNo } : {}),
        parish: record.historicAddress?.parish ?? 'Stoke-on-Trent',
        repositoryCode: record.repositoryCode,
        archiveReference: record.archiveReference,
        transcriptionStatus: record.transcriptionStatus,
        evidenceConfidence: record.evidenceConfidence,
        sourceCitation: record.sourceCitation,
        sourceIds: record.sourceIds,
        summary,
        ...(record.notes ? { notes: record.notes } : {}),
      };
    });
}

export function deriveFollowUpTasks(dataset: ArchivalDataset = ARCHIVAL_DATASET): FollowUpTask[] {
  return dataset.followUpTasks.filter(
    (task) =>
      !isExcludedHomonymText(task.subject) &&
      !isExcludedHomonymText(task.archiveReference) &&
      !isExcludedHomonymText(task.sourceCitation) &&
      !isExcludedHomonymText(task.notes)
  );
}

export function deriveArchiveSlots(
  dataset: ArchivalDataset = ARCHIVAL_DATASET
): ArchiveSlotRecord[] {
  return dataset.transcriptions
    .filter((record) => {
      if (record.recordType !== 'archive_slot') return false;
      if (record.sourceIds.length === 0) return false;
      if (
        isExcludedHomonymText(record.historicAddress?.addressAsRecorded) ||
        isExcludedHomonymText(record.modernAddress?.addressAsRecorded) ||
        isExcludedHomonymText(record.transcriptionText) ||
        isExcludedHomonymText(record.sourceCitation) ||
        isExcludedHomonymText(record.archiveReference) ||
        isExcludedHomonymText(record.notes)
      ) {
        return false;
      }
      return true;
    })
    .map(
      (record): ArchiveSlotRecord => ({
        id: record.id,
        repositoryCode: record.repositoryCode,
        archiveReference: record.archiveReference,
        transcriptionStatus: record.transcriptionStatus,
        evidenceConfidence: record.evidenceConfidence,
        sourceCitation: record.sourceCitation,
        ...(record.sourceUrl ? { sourceUrl: record.sourceUrl } : {}),
        sourceIds: record.sourceIds,
        transcriptionText: record.transcriptionText ?? record.notes ?? record.sourceCitation,
        ...(record.notes ? { notes: record.notes } : {}),
        ...(record.historicAddress?.parish ? { parish: record.historicAddress.parish } : {}),
        ...(record.historicAddress?.addressAsRecorded
          ? { addressAsRecorded: record.historicAddress.addressAsRecorded }
          : {}),
      })
    );
}

export function deriveResidents(dataset: ArchivalDataset = ARCHIVAL_DATASET): ResidentRecord[] {
  return dataset.transcriptions
    .filter(
      (
        record
      ): record is TranscriptionRecord & {
        historicAddress: HistoricAddress & { pre1950sNumber: string; numericOrder: number };
        resident: ResidentTranscriptionFields;
      } => {
        if (record.recordType !== 'resident_attestation') return false;
        if (record.transcriptionStatus !== 'verified' || record.evidenceConfidence !== 'verified') {
          return false;
        }
        if (
          !record.historicAddress?.pre1950sNumber ||
          typeof record.historicAddress.numericOrder !== 'number'
        ) {
          return false;
        }
        if (!record.resident || !record.sourceCitation.trim() || record.sourceIds.length === 0) {
          return false;
        }
        if (
          isExcludedHomonymText(record.historicAddress.addressAsRecorded) ||
          isExcludedHomonymText(record.transcriptionText)
        ) {
          return false;
        }
        return true;
      }
    )
    .sort((a, b) => a.historicAddress.numericOrder - b.historicAddress.numericOrder)
    .map((record): ResidentRecord => {
      const base: ResidentRecord = {
        oldNo: record.historicAddress.pre1950sNumber,
        numericOrder: record.historicAddress.numericOrder,
        name: record.resident.name,
        dates: record.resident.attestedDateDisplay,
        tradeOrRole: record.resident.tradeOrRole,
        biography: record.resident.biography,
        sourceIds: record.sourceIds,
      };
      if (record.resident.highlight) {
        base.highlight = record.resident.highlight;
      }
      return base;
    });
}

export function deriveModernResidents(
  dataset: ArchivalDataset = ARCHIVAL_DATASET
): ModernResidentRecord[] {
  return dataset.transcriptions
    .filter(
      (
        record
      ): record is TranscriptionRecord & {
        modernAddress: ModernAddress;
        resident: ResidentTranscriptionFields;
      } => {
        if (record.recordType !== 'resident_attestation') return false;
        if (record.transcriptionStatus !== 'verified' || record.evidenceConfidence !== 'verified') {
          return false;
        }
        if (
          !record.modernAddress?.modernHouseNo ||
          typeof record.modernAddress.bayIndexFromRiver !== 'number'
        ) {
          return false;
        }
        if (!record.resident || !record.sourceCitation.trim() || record.sourceIds.length === 0) {
          return false;
        }
        if (
          isExcludedHomonymText(record.modernAddress.addressAsRecorded) ||
          isExcludedHomonymText(record.modernAddress.postcode) ||
          isExcludedHomonymText(record.transcriptionText)
        ) {
          return false;
        }
        return true;
      }
    )
    .sort((a, b) => a.modernAddress.bayIndexFromRiver - b.modernAddress.bayIndexFromRiver)
    .map((record): ModernResidentRecord => {
      const base: ModernResidentRecord = {
        id: record.id,
        modernHouseNo: record.modernAddress.modernHouseNo,
        bayIndexFromRiver: record.modernAddress.bayIndexFromRiver,
        addressAsRecorded: record.modernAddress.addressAsRecorded,
        parish: record.modernAddress.parish,
        name: record.resident.name,
        dates: record.resident.attestedDateDisplay,
        tradeOrRole: record.resident.tradeOrRole,
        biography: record.resident.biography,
        sourceIds: record.sourceIds,
      };
      if (record.resident.highlight) {
        base.highlight = record.resident.highlight;
      }
      return base;
    });
}

const UNPROVEN_NUMBERING_BRIDGE: NumberingBridge = {
  status: 'unproven',
  reason:
    'Pre-1950s Trent Terrace used low mixed odd-and-even numbers (attested Nos. 16–81); mapping to modern 938–1018 Leek Road requires TNA IR 58 / IR 132/6/128, Stoke City Archives SD 1085 / SD 1222 renumbering schedules, or the HMLR Title Register.',
  pendingSources: [
    'tna_ir58_valuation',
    'tna_ir132_plan',
    'stoke_archives_renumbering',
    'hmlr_search_service',
  ],
};

function isVerifiedNumberingBridgeForBay(
  record: TranscriptionRecord,
  bayIndexFromRiver: number
): record is TranscriptionRecord & {
  historicAddress: HistoricAddress & { pre1950sNumber: string };
  modernBayLink: ModernBayLink;
} {
  return (
    record.recordType === 'numbering_bridge' &&
    record.transcriptionStatus === 'verified' &&
    record.evidenceConfidence === 'verified' &&
    Boolean(record.sourceCitation.trim()) &&
    record.sourceIds.length > 0 &&
    record.modernBayLink?.bayIndexFromRiver === bayIndexFromRiver &&
    VALID_BRIDGE_TYPES.has(record.modernBayLink.bridgeArchiveType) &&
    Boolean(record.historicAddress?.pre1950sNumber?.trim()) &&
    !isExcludedHomonymText(record.historicAddress?.addressAsRecorded) &&
    !isExcludedHomonymText(record.transcriptionText) &&
    !isExcludedHomonymText(record.sourceCitation) &&
    !isExcludedHomonymText(record.archiveReference) &&
    !isExcludedHomonymText(record.notes)
  );
}

export function deriveBayNumberingBridge(
  bayIndexFromRiver: number,
  dataset: ArchivalDataset = ARCHIVAL_DATASET
): NumberingBridge {
  const verifiedBridge = dataset.transcriptions.find((record) =>
    isVerifiedNumberingBridgeForBay(record, bayIndexFromRiver)
  );

  if (verifiedBridge) {
    return {
      status: 'proven',
      pre1950sNumber: verifiedBridge.historicAddress.pre1950sNumber,
      primaryArchiveRef: verifiedBridge.archiveReference,
      sourceId: verifiedBridge.sourceIds[0],
    };
  }

  return UNPROVEN_NUMBERING_BRIDGE;
}

export function deriveChecklist(dataset: ArchivalDataset = ARCHIVAL_DATASET): ChecklistItem[] {
  return dataset.archives.map((archive): ChecklistItem => {
    const hasVerifiedLinkedTranscription = dataset.transcriptions.some(
      (record) =>
        record.relatedArchiveId === archive.id &&
        record.transcriptionStatus === 'verified' &&
        record.evidenceConfidence === 'verified'
    );
    const repositoryStatus: TranscriptionStatus =
      archive.transcriptionStatus === 'verified' || hasVerifiedLinkedTranscription
        ? 'verified'
        : archive.transcriptionStatus;

    return {
      id: archive.id,
      priority: archive.priority,
      title: archive.title,
      reference: archive.archiveReference,
      detail: archive.detail,
      sourceIds: archive.sourceIds,
      repositoryStatus,
    };
  });
}
