import archivalRecordsJson from './archivalRecords.json';
import type { SourceId } from './sources';
import type { ChecklistItem, KeyFact, ResidentRecord } from './types';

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

const EXCLUDED_HOMONYM_PATTERN = /ST6\s*8PE|Norton\s+Green|Ball\s+Lane/i;
const VALID_BRIDGE_TYPES = new Set<BridgeArchiveType>([
  'tna_ir58_ir132',
  'stoke_renumbering_schedule',
  'hmlr_title_register',
]);

export const ARCHIVAL_DATASET: ArchivalDataset = archivalRecordsJson as unknown as ArchivalDataset;

function isExcludedHomonymText(text?: string): boolean {
  return Boolean(text && EXCLUDED_HOMONYM_PATTERN.test(text));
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

export function deriveResidentSummary(residents: ResidentRecord[] = deriveResidents()): {
  count: number;
  minNo: number;
  maxNo: number;
} {
  if (residents.length === 0) {
    return { count: 0, minNo: 0, maxNo: 0 };
  }
  const nums = residents.map((r) => r.numericOrder);
  return {
    count: residents.length,
    minNo: Math.min(...nums),
    maxNo: Math.max(...nums),
  };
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

export function deriveTargetPre1950sNumberFact(
  dataset: ArchivalDataset = ARCHIVAL_DATASET
): KeyFact {
  const targetBay = dataset.property.targetBayIndexFromRiver;
  const verifiedBridge = dataset.transcriptions.find((record) =>
    isVerifiedNumberingBridgeForBay(record, targetBay)
  );

  if (verifiedBridge) {
    return {
      label: 'Pre-1950s Number',
      value: `${verifiedBridge.historicAddress.pre1950sNumber} Trent Terrace (${verifiedBridge.archiveReference})`,
      sourceIds: verifiedBridge.sourceIds,
    };
  }

  return {
    label: 'Pre-1950s Number',
    value: 'Unproven (awaiting IR 58 / 1950s schedule / HMLR Title)',
    sourceIds: ['tna_ir58_valuation', 'stoke_archives_renumbering', 'hmlr_search_service'],
  };
}

export function deriveKeyFacts(dataset: ArchivalDataset = ARCHIVAL_DATASET): KeyFact[] {
  return [
    {
      label: 'Modern Address',
      value: dataset.property.modernAddress,
      sourceIds: ['epc_962', 'hmlr_price_paid'],
    },
    {
      label: 'Historic Name',
      value: `${dataset.property.historicTerraceName} (renamed early 1950s)`,
      sourceIds: ['thepotteries_renaming', 'stoke_archives_renumbering'],
    },
    deriveTargetPre1950sNumberFact(dataset),
    {
      label: 'Terrace Position',
      value: `${dataset.property.targetBayIndexFromRiver}th bay from River Trent bridge · 12th north of 940 · ${dataset.property.targetPositionSouthOfPassage}th S of passage`,
      sourceIds: ['epc_census_st1_6at', 'osm_terrace'],
    },
    {
      label: 'OS 25-inch Sheet',
      value: dataset.property.osSheet,
      sourceIds: ['tna_ir132_plan', 'alan_godfrey_12_14'],
    },
    {
      label: 'EPC & Floor Area',
      value: 'Band D (64) · 76 m² (EPC 0857-2826-7964-9103-2761; interior uninspected)',
      sourceIds: ['epc_962'],
    },
  ];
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

export function deriveRepositoryCompletedChecklistIds(
  dataset: ArchivalDataset = ARCHIVAL_DATASET
): string[] {
  return deriveChecklist(dataset)
    .filter((item) => item.repositoryStatus === 'verified')
    .map((item) => item.id);
}
