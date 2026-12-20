// @vitest-environment node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ARCHIVAL_DATASET,
  type ArchivalDataset,
  deriveBayNumberingBridge,
  deriveChecklist,
  deriveModernResidents,
  deriveResidents,
} from './deriveHistory';
import { RESIDENT_SUMMARY } from './overviewData';
import { TERRACE_BAYS } from './terraceLedger';

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const VALIDATOR_SCRIPT = path.join(REPO_ROOT, 'scripts', 'validate-records.mjs');

function cloneDataset(): ArchivalDataset {
  return JSON.parse(JSON.stringify(ARCHIVAL_DATASET)) as ArchivalDataset;
}

function runValidatorCli(dataset: unknown): { status: number; output: string } {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'archival-records-test-'));
  const tmpFile = path.join(tmpDir, 'test-records.json');
  fs.writeFileSync(tmpFile, JSON.stringify(dataset, null, 2), 'utf8');
  try {
    const stdout = execFileSync(process.execPath, [VALIDATOR_SCRIPT, tmpFile], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { status: 0, output: stdout };
  } catch (err: unknown) {
    const error = err as { status?: number; stdout?: string; stderr?: string };
    return {
      status: error.status ?? 1,
      output: `${error.stdout ?? ''}\n${error.stderr ?? ''}`,
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

describe('Schema-validated archival transcription dataset & deriveHistory', () => {
  it('passes CLI schema and provenance validation on the canonical archivalRecords.json', () => {
    const stdout = execFileSync(process.execPath, [VALIDATOR_SCRIPT], {
      encoding: 'utf8',
    });
    expect(stdout).toContain('Archival records validation passed');
  });

  it('seeds pending templates for all decisive offline archives and 4 online follow-ups', () => {
    const allArchiveRefs = ARCHIVAL_DATASET.archives
      .flatMap((a) => [a.archiveReference, ...a.archiveReferences])
      .join(' | ');

    expect(allArchiveRefs).toMatch(/IR 58\/79861-79936/i);
    expect(allArchiveRefs).toMatch(/IR 58\/79937-80011/i);
    expect(allArchiveRefs).toMatch(/IR 132\/6\/128/i);
    expect(allArchiveRefs).toMatch(/SD 1085/i);
    expect(allArchiveRefs).toMatch(/SD 1222/i);
    expect(allArchiveRefs).toMatch(/HMLR Title Register/i);
    expect(allArchiveRefs).toMatch(/D4452\/2\/3\/1\/15/i);
    expect(allArchiveRefs).toMatch(/1911 Census.*RG 14/i);

    for (const archive of ARCHIVAL_DATASET.archives) {
      expect(archive.transcriptionStatus).toBe('pending');
    }

    const followUpSubjects = ARCHIVAL_DATASET.followUpTasks.map((t) => t.subject).join(' | ');
    expect(followUpSubjects).toMatch(/Brereton/i);
    expect(followUpSubjects).toMatch(/Cooper/i);
    expect(followUpSubjects).toMatch(/Leslie Timmis/i);
    expect(followUpSubjects).toMatch(/Ceramic Society/i);
    expect(ARCHIVAL_DATASET.followUpTasks.every((t) => t.transcriptionStatus === 'pending')).toBe(
      true
    );
  });

  it('derives all 6 verified residents with attested dates, No. 16 Callear, verbatim Dutton occupation, and quarantines unconfirmed leads', () => {
    const residents = deriveResidents(ARCHIVAL_DATASET);
    const nums = residents.map((r) => r.numericOrder);

    expect(residents).toHaveLength(6);
    expect(Math.min(...nums)).toBe(16);
    expect(Math.max(...nums)).toBe(81);

    // No. 16 W. Callear (19 Jul 1913 John Bull) lowers pre-1950s floor to No. 16
    const no16 = residents.find((r) => r.oldNo === 'No. 16');
    expect(no16).toBeDefined();
    expect(no16?.name).toBe('W. Callear');

    // No. 81 Thomas Dutton carries verbatim London Gazette occupation
    const no81 = residents.find((r) => r.oldNo === 'No. 81');
    expect(no81).toBeDefined();
    expect(no81?.tradeOrRole).toContain("Potter's Manager");

    // No uncited legacy date spans
    for (const resident of residents) {
      expect(resident.dates).not.toMatch(/1911[-–]1934\+|c\.\s*1912[-–]1947/i);
      expect(resident.biography).not.toMatch(/1911[-–]1934\+|c\.\s*1912[-–]1947/i);
    }

    // Unconfirmed leads (No. 57 Matthews, No. 77 Proctor, Shelton Iron & Steel) do not leak into verified RESIDENTS
    const serialized = JSON.stringify(residents);
    expect(serialized).not.toContain('Shelton Iron');
    expect(serialized).not.toContain('Procter');
    expect(serialized).not.toContain('Matthews');
  });

  it('filters unverified, blank-citation, and homonym records, sorts deterministically, and omits empty highlight in deriveResidents and deriveModernResidents', () => {
    const dataset = cloneDataset();
    dataset.transcriptions = [
      {
        id: 'res-historic-b',
        recordType: 'resident_attestation',
        repositoryCode: 'TNA',
        archiveReference: 'REF-B',
        transcriptionStatus: 'verified',
        evidenceConfidence: 'verified',
        sourceCitation: 'Verified citation B',
        sourceIds: ['tna_ir58_valuation'],
        historicAddress: {
          pre1950sNumber: 'No. 40',
          numericOrder: 40,
          addressAsRecorded: '40 Trent Terrace, Hanley',
          parish: 'Hanley',
        },
        resident: {
          name: 'Arthur Second',
          surnameVariants: ['Second'],
          attestedDateDisplay: '1911',
          earliestAttested: '1911',
          latestAttested: '1911',
          tradeOrRole: 'Potter',
          biography: 'Verified biography without highlight.',
        },
      },
      {
        id: 'res-historic-a',
        recordType: 'resident_attestation',
        repositoryCode: 'TNA',
        archiveReference: 'REF-A',
        transcriptionStatus: 'verified',
        evidenceConfidence: 'verified',
        sourceCitation: 'Verified citation A',
        sourceIds: ['tna_ir58_valuation'],
        historicAddress: {
          pre1950sNumber: 'No. 12',
          numericOrder: 12,
          addressAsRecorded: '12 Trent Terrace, Hanley',
          parish: 'Hanley',
        },
        resident: {
          name: 'Clara First',
          surnameVariants: ['First'],
          attestedDateDisplay: '1910',
          earliestAttested: '1910',
          latestAttested: '1910',
          tradeOrRole: 'Clerk',
          biography: 'Verified biography with highlight.',
          highlight: 'Notable highlight',
        },
      },
      {
        id: 'res-historic-unverified',
        recordType: 'resident_attestation',
        repositoryCode: 'TNA',
        archiveReference: 'REF-U',
        transcriptionStatus: 'transcribed',
        evidenceConfidence: 'verified',
        sourceCitation: 'Should be filtered',
        sourceIds: ['tna_ir58_valuation'],
        historicAddress: {
          pre1950sNumber: 'No. 15',
          numericOrder: 15,
          addressAsRecorded: '15 Trent Terrace, Hanley',
          parish: 'Hanley',
        },
        resident: {
          name: 'Unverified Person',
          surnameVariants: [],
          attestedDateDisplay: '1911',
          earliestAttested: '1911',
          latestAttested: '1911',
          tradeOrRole: 'Miner',
          biography: 'Unverified.',
        },
      },
      {
        id: 'res-historic-blank-citation',
        recordType: 'resident_attestation',
        repositoryCode: 'TNA',
        archiveReference: 'REF-C',
        transcriptionStatus: 'verified',
        evidenceConfidence: 'verified',
        sourceCitation: '   ',
        sourceIds: ['tna_ir58_valuation'],
        historicAddress: {
          pre1950sNumber: 'No. 18',
          numericOrder: 18,
          addressAsRecorded: '18 Trent Terrace, Hanley',
          parish: 'Hanley',
        },
        resident: {
          name: 'Blank Citation',
          surnameVariants: [],
          attestedDateDisplay: '1911',
          earliestAttested: '1911',
          latestAttested: '1911',
          tradeOrRole: 'Miner',
          biography: 'Blank citation.',
        },
      },
      {
        id: 'res-historic-homonym',
        recordType: 'resident_attestation',
        repositoryCode: 'TNA',
        archiveReference: 'REF-H',
        transcriptionStatus: 'verified',
        evidenceConfidence: 'verified',
        sourceCitation: 'Verified citation H',
        sourceIds: ['tna_ir58_valuation'],
        historicAddress: {
          pre1950sNumber: 'No. 20',
          numericOrder: 20,
          addressAsRecorded: '20 Trent Terrace, Norton Green',
          parish: 'Bucknall',
        },
        resident: {
          name: 'Homonym Resident',
          surnameVariants: [],
          attestedDateDisplay: '1911',
          earliestAttested: '1911',
          latestAttested: '1911',
          tradeOrRole: 'Miner',
          biography: 'Homonym.',
        },
      },
      {
        id: 'res-modern-b',
        recordType: 'resident_attestation',
        repositoryCode: 'LG',
        archiveReference: 'MOD-B',
        transcriptionStatus: 'verified',
        evidenceConfidence: 'verified',
        sourceCitation: 'Modern citation B',
        sourceIds: ['tna_ir58_valuation'],
        modernAddress: {
          modernHouseNo: '970',
          bayIndexFromRiver: 17,
          addressAsRecorded: '970 Leek Road, Bucknall',
          parish: 'Stoke-on-Trent',
          postcode: 'ST1 6AT',
        },
        resident: {
          name: 'Modern Second',
          surnameVariants: [],
          attestedDateDisplay: '1965',
          earliestAttested: '1965',
          latestAttested: '1965',
          tradeOrRole: 'Engineer',
          biography: 'Modern without highlight.',
        },
      },
      {
        id: 'res-modern-a',
        recordType: 'resident_attestation',
        repositoryCode: 'LG',
        archiveReference: 'MOD-A',
        transcriptionStatus: 'verified',
        evidenceConfidence: 'verified',
        sourceCitation: 'Modern citation A',
        sourceIds: ['tna_ir58_valuation'],
        modernAddress: {
          modernHouseNo: '962',
          bayIndexFromRiver: 13,
          addressAsRecorded: '962 Leek Road, Bucknall',
          parish: 'Stoke-on-Trent',
          postcode: 'ST1 6AT',
        },
        resident: {
          name: 'Modern First',
          surnameVariants: [],
          attestedDateDisplay: '1960',
          earliestAttested: '1960',
          latestAttested: '1960',
          tradeOrRole: 'Teacher',
          biography: 'Modern with highlight.',
          highlight: 'Bay 13',
        },
      },
      {
        id: 'res-modern-homonym-text',
        recordType: 'resident_attestation',
        repositoryCode: 'LG',
        archiveReference: 'MOD-H',
        transcriptionStatus: 'verified',
        evidenceConfidence: 'verified',
        sourceCitation: 'Modern citation H',
        sourceIds: ['tna_ir58_valuation'],
        transcriptionText: 'Refers to ST6 8PE Norton Green',
        modernAddress: {
          modernHouseNo: '972',
          bayIndexFromRiver: 18,
          addressAsRecorded: '972 Leek Road, Bucknall',
          parish: 'Stoke-on-Trent',
          postcode: 'ST1 6AT',
        },
        resident: {
          name: 'Modern Homonym',
          surnameVariants: [],
          attestedDateDisplay: '1966',
          earliestAttested: '1966',
          latestAttested: '1966',
          tradeOrRole: 'Driver',
          biography: 'Excluded by transcriptionText homonym.',
        },
      },
    ];

    const historic = deriveResidents(dataset);
    expect(historic.map((r) => r.name)).toEqual(['Clara First', 'Arthur Second']);
    expect(historic[0].highlight).toBe('Notable highlight');
    expect('highlight' in historic[1]).toBe(false);

    const modern = deriveModernResidents(dataset);
    expect(modern.map((r) => r.name)).toEqual(['Modern First', 'Modern Second']);
    expect(modern[0].highlight).toBe('Bay 13');
    expect('highlight' in modern[1]).toBe(false);
  });

  it('keeps 962 pre-1950s number unproven until a verified numbering-bridge links bay 13, then resolves automatically', () => {
    expect(deriveBayNumberingBridge(13, ARCHIVAL_DATASET).status).toBe('unproven');

    // Adding an unconfirmed bridge must NOT resolve 962's pre-1950s number
    const unconfirmedDataset = cloneDataset();
    unconfirmedDataset.transcriptions.push({
      id: 'bridge-bay13-unconfirmed',
      recordType: 'numbering_bridge',
      repositoryCode: 'TNA',
      archiveReference: 'IR 58/79861 + IR 132/6/128',
      transcriptionStatus: 'transcribed',
      evidenceConfidence: 'unconfirmed',
      sourceCitation: 'Draft working note awaiting confirmation.',
      sourceIds: ['tna_ir58_valuation', 'tna_ir132_plan'],
      relatedArchiveId: 'ir58',
      historicAddress: {
        pre1950sNumber: 'No. 25',
        numericOrder: 25,
        addressAsRecorded: '25 Trent Terrace, Hanley',
        parish: 'Hanley',
      },
      modernBayLink: {
        bayIndexFromRiver: 13,
        modernAddress: '962 Leek Road',
        bridgeArchiveType: 'tna_ir58_ir132',
      },
    });
    expect(deriveBayNumberingBridge(13, unconfirmedDataset).status).toBe('unproven');
    expect(
      deriveChecklist(unconfirmedDataset).filter((c) => c.repositoryStatus === 'verified')
    ).toEqual([]);

    // Promoting that numbering bridge to verified resolves the bay 13 bridge and marks ir58 repository-completed
    const verifiedDataset = cloneDataset();
    verifiedDataset.transcriptions.push({
      id: 'bridge-bay13-verified',
      recordType: 'numbering_bridge',
      repositoryCode: 'TNA',
      archiveReference: 'IR 58/79861 + IR 132/6/128',
      transcriptionStatus: 'verified',
      evidenceConfidence: 'verified',
      sourceCitation: 'TNA IR 58/79861 assessment paired with IR 132/6/128 plot 13.',
      sourceIds: ['tna_ir58_valuation', 'tna_ir132_plan'],
      relatedArchiveId: 'ir58',
      historicAddress: {
        pre1950sNumber: 'No. 25',
        numericOrder: 25,
        addressAsRecorded: '25 Trent Terrace, Hanley',
        parish: 'Hanley',
      },
      modernBayLink: {
        bayIndexFromRiver: 13,
        modernAddress: '962 Leek Road',
        bridgeArchiveType: 'tna_ir58_ir132',
      },
    });

    const cliResult = runValidatorCli(verifiedDataset);
    expect(cliResult.status).toBe(0);

    expect(deriveBayNumberingBridge(13, verifiedDataset)).toEqual({
      status: 'proven',
      pre1950sNumber: 'No. 25',
      primaryArchiveRef: 'IR 58/79861 + IR 132/6/128',
      sourceId: 'tna_ir58_valuation',
    });
    expect(
      deriveChecklist(verifiedDataset)
        .filter((c) => c.repositoryStatus === 'verified')
        .map((c) => c.id)
    ).toEqual(['ir58']);
    expect(deriveChecklist(verifiedDataset).find((c) => c.id === 'ir58')?.repositoryStatus).toBe(
      'verified'
    );
  });

  it('rejects records that omit a source citation with non-zero exit code', () => {
    const badDataset = cloneDataset();
    delete (badDataset.transcriptions[0] as unknown as Record<string, unknown>).sourceCitation;

    const result = runValidatorCli(badDataset);
    expect(result.status).not.toBe(0);
    expect(result.output).toMatch(/sourceCitation/i);
  });

  it('rejects records containing an ST6 8PE Norton Green address with non-zero exit code', () => {
    const badDataset = cloneDataset();
    badDataset.transcriptions.push({
      id: 'bad-norton-green-record',
      recordType: 'resident_attestation',
      repositoryCode: 'TNA',
      archiveReference: 'TNA RG 14/99999',
      transcriptionStatus: 'verified',
      evidenceConfidence: 'verified',
      sourceCitation: '1911 Census test entry.',
      sourceIds: ['tna_1911_census_rg14'],
      historicAddress: {
        pre1950sNumber: 'No. 12',
        numericOrder: 12,
        addressAsRecorded: '12 Trent Terrace, Ball Lane, Norton Green, ST6 8PE',
        parish: 'Bucknall',
      },
      resident: {
        name: 'Test Resident',
        surnameVariants: ['Resident'],
        attestedDateDisplay: '1911',
        earliestAttested: '1911',
        latestAttested: '1911',
        tradeOrRole: 'Miner',
        biography: 'Test Norton Green record that must be rejected.',
      },
    });

    const result = runValidatorCli(badDataset);
    expect(result.status).not.toBe(0);
    expect(result.output).toMatch(/Norton Green|ST6 8PE|disallowed "not" schema/i);
  });

  it('rejects a verified 962 pre-1950s number without a numbering-bridge source with non-zero exit code', () => {
    const badDataset = cloneDataset();
    badDataset.transcriptions.push({
      id: 'bad-unbridged-962-claim',
      recordType: 'resident_attestation',
      repositoryCode: 'IA',
      archiveReference: 'John Bull #440',
      transcriptionStatus: 'verified',
      evidenceConfidence: 'verified',
      sourceCitation: 'John Bull 7 Nov 1914 (not a numbering bridge).',
      sourceIds: ['ia_john_bull_1914'],
      historicAddress: {
        pre1950sNumber: 'No. 41',
        numericOrder: 41,
        addressAsRecorded: '41 Trent Terrace, Abbey Rd., Hanley',
        parish: 'Hanley',
      },
      modernBayLink: {
        bayIndexFromRiver: 13,
        modernAddress: '962 Leek Road',
        bridgeArchiveType: 'tna_ir58_ir132',
      },
      resident: {
        name: 'Sam Brereton',
        surnameVariants: ['Brereton'],
        attestedDateDisplay: '7 Nov 1914',
        earliestAttested: '1914-11-07',
        latestAttested: '1914-11-07',
        tradeOrRole: 'Resident',
        biography: 'Speculative bay 13 link without a numbering-bridge source.',
      },
    });

    const result = runValidatorCli(badDataset);
    expect(result.status).not.toBe(0);
    expect(result.output).toMatch(/numbering_bridge|numbering-bridge/i);
  });

  it('derives TERRACE_BAYS numbering bridges from ARCHIVAL_DATASET and resolves verified bay bridges automatically', () => {
    // Baseline: all 41 bays are unproven
    expect(TERRACE_BAYS).toHaveLength(41);
    expect(TERRACE_BAYS.every((bay) => bay.numberingBridge.status === 'unproven')).toBe(true);

    // Unconfirmed bridge must keep all 41 bays unproven
    const unconfirmedDataset = cloneDataset();
    unconfirmedDataset.transcriptions.push({
      id: 'bridge-bay13-draft',
      recordType: 'numbering_bridge',
      repositoryCode: 'TNA',
      archiveReference: 'IR 58/79861 + IR 132/6/128',
      transcriptionStatus: 'transcribed',
      evidenceConfidence: 'unconfirmed',
      sourceCitation: 'Draft working note awaiting verification.',
      sourceIds: ['tna_ir58_valuation', 'tna_ir132_plan'],
      historicAddress: {
        pre1950sNumber: 'No. 25',
        numericOrder: 25,
        addressAsRecorded: '25 Trent Terrace, Hanley',
        parish: 'Hanley',
      },
      modernBayLink: {
        bayIndexFromRiver: 13,
        modernAddress: '962 Leek Road',
        bridgeArchiveType: 'tna_ir58_ir132',
      },
    });
    expect(TERRACE_BAYS).toHaveLength(41);
    expect(
      TERRACE_BAYS.every(
        (bay) =>
          deriveBayNumberingBridge(bay.bayIndexFromRiver, unconfirmedDataset).status === 'unproven'
      )
    ).toBe(true);

    // Norton Green (ST6 8PE) homonym bridge must be rejected even if marked verified
    const homonymDataset = cloneDataset();
    homonymDataset.transcriptions.push({
      id: 'bridge-norton-green-rejected',
      recordType: 'numbering_bridge',
      repositoryCode: 'TNA',
      archiveReference: 'IR 58/99999',
      transcriptionStatus: 'verified',
      evidenceConfidence: 'verified',
      sourceCitation: 'Norton Green Ball Lane ST6 8PE homonym test.',
      sourceIds: ['tna_ir58_valuation'],
      historicAddress: {
        pre1950sNumber: 'No. 12',
        numericOrder: 12,
        addressAsRecorded: '12 Trent Terrace, Ball Lane, Norton Green, ST6 8PE',
        parish: 'Bucknall',
      },
      modernBayLink: {
        bayIndexFromRiver: 13,
        modernAddress: '962 Leek Road',
        bridgeArchiveType: 'tna_ir58_ir132',
      },
    });
    expect(deriveBayNumberingBridge(13, homonymDataset).status).toBe('unproven');

    // Verified bridge for bay 13 (No. 962) and bay 25 (No. 986) resolves only those bays
    const verifiedDataset = cloneDataset();
    verifiedDataset.transcriptions.push(
      {
        id: 'bridge-bay13-verified',
        recordType: 'numbering_bridge',
        repositoryCode: 'TNA',
        archiveReference: 'IR 58/79861 + IR 132/6/128',
        transcriptionStatus: 'verified',
        evidenceConfidence: 'verified',
        sourceCitation: 'TNA IR 58/79861 paired with IR 132/6/128 plot 13.',
        sourceIds: ['tna_ir58_valuation', 'tna_ir132_plan'],
        historicAddress: {
          pre1950sNumber: 'No. 25',
          numericOrder: 25,
          addressAsRecorded: '25 Trent Terrace, Hanley',
          parish: 'Hanley',
        },
        modernBayLink: {
          bayIndexFromRiver: 13,
          modernAddress: '962 Leek Road',
          bridgeArchiveType: 'tna_ir58_ir132',
        },
      },
      {
        id: 'bridge-bay25-verified',
        recordType: 'numbering_bridge',
        repositoryCode: 'STOKE_ARCHIVES',
        archiveReference: 'SD 1085 / SD 1222',
        transcriptionStatus: 'verified',
        evidenceConfidence: 'verified',
        sourceCitation: 'Stoke-on-Trent early-1950s street renumbering schedule.',
        sourceIds: ['stoke_archives_renumbering'],
        historicAddress: {
          pre1950sNumber: 'No. 57',
          numericOrder: 57,
          addressAsRecorded: '57 Trent Terrace, Bucknall',
          parish: 'Bucknall',
        },
        modernBayLink: {
          bayIndexFromRiver: 25,
          modernAddress: '986 Leek Road',
          bridgeArchiveType: 'stoke_renumbering_schedule',
        },
      }
    );

    expect(deriveBayNumberingBridge(13, verifiedDataset)).toEqual({
      status: 'proven',
      pre1950sNumber: 'No. 25',
      primaryArchiveRef: 'IR 58/79861 + IR 132/6/128',
      sourceId: 'tna_ir58_valuation',
    });
    expect(deriveBayNumberingBridge(25, verifiedDataset)).toEqual({
      status: 'proven',
      pre1950sNumber: 'No. 57',
      primaryArchiveRef: 'SD 1085 / SD 1222',
      sourceId: 'stoke_archives_renumbering',
    });
    const remainingBayIndices = TERRACE_BAYS.map((b) => b.bayIndexFromRiver).filter(
      (idx) => idx !== 13 && idx !== 25
    );
    expect(remainingBayIndices).toHaveLength(39);
    expect(
      remainingBayIndices.every(
        (idx) => deriveBayNumberingBridge(idx, verifiedDataset).status === 'unproven'
      )
    ).toBe(true);
  });

  it('rejects prose in latestAttested and mismatched resident ID year suffixes', () => {
    const proseDataset = cloneDataset();
    const leese = proseDataset.transcriptions.find((r) => r.id === 'res-no24-leese-1918');
    expect(leese?.resident).toBeDefined();
    if (!leese?.resident) throw new Error('Expected leese resident record');
    leese.resident.latestAttested = '1918 (killed in action)';
    const proseResult = runValidatorCli(proseDataset);
    expect(proseResult.status).not.toBe(0);
    expect(proseResult.output).toMatch(/latestAttested|pattern/i);

    const suffixDataset = cloneDataset();
    const timmis = suffixDataset.transcriptions.find((r) => r.id === 'res-no61-timmis-1911-1960');
    expect(timmis).toBeDefined();
    if (!timmis) throw new Error('Expected timmis record');
    timmis.id = 'res-no61-timmis-1911-1946';
    const suffixResult = runValidatorCli(suffixDataset);
    expect(suffixResult.status).not.toBe(0);
    expect(suffixResult.output).toMatch(/year-suffix/i);
  });

  it('keeps RESIDENT_SUMMARY minYear/maxYear in sync with verified archivalRecords.json attestations', () => {
    const verifiedPre1950sResidents = ARCHIVAL_DATASET.transcriptions.filter(
      (r) =>
        r.recordType === 'resident_attestation' &&
        r.transcriptionStatus === 'verified' &&
        r.evidenceConfidence === 'verified' &&
        Boolean(r.historicAddress?.numericOrder)
    );
    const verifiedPost1950sResidents = ARCHIVAL_DATASET.transcriptions.filter(
      (r) =>
        r.recordType === 'resident_attestation' &&
        r.transcriptionStatus === 'verified' &&
        r.evidenceConfidence === 'verified' &&
        Boolean(r.modernAddress?.modernHouseNo)
    );
    const years = verifiedPre1950sResidents.flatMap((r) => {
      const s = String(r.resident?.earliestAttested ?? '').match(/^(\d{4})\b/)?.[1];
      const e = String(r.resident?.latestAttested ?? '').match(/^(\d{4})\b/)?.[1];
      return [s, e].filter(Boolean).map(Number);
    });
    expect(RESIDENT_SUMMARY.count).toBe(verifiedPre1950sResidents.length);
    expect(RESIDENT_SUMMARY.minYear).toBe(Math.min(...years));
    expect(RESIDENT_SUMMARY.maxYear).toBe(Math.max(...years));
    expect(RESIDENT_SUMMARY.minYear).toBe(1911);
    expect(RESIDENT_SUMMARY.maxYear).toBe(1960);
    expect(verifiedPost1950sResidents).toHaveLength(5);
    expect(verifiedPost1950sResidents.map((r) => r.modernAddress?.modernHouseNo).sort()).toEqual([
      '964',
      '978',
      '980',
      '984',
      '984',
    ]);
  });

  it('rejects inverted earliestAttested > latestAttested and duplicate followUpTasks IDs', () => {
    const invertedDataset = cloneDataset();
    const leese = invertedDataset.transcriptions.find((r) => r.id === 'res-no24-leese-1918');
    if (!leese?.resident) throw new Error('Expected leese resident record');
    leese.resident.earliestAttested = '1918-03-21';
    leese.resident.latestAttested = '1918';
    const invertedResult = runValidatorCli(invertedDataset);
    expect(invertedResult.status).not.toBe(0);
    expect(invertedResult.output).toMatch(/earliestAttested.*<=.*latestAttested/i);

    const dupFollowUpDataset = cloneDataset();
    dupFollowUpDataset.followUpTasks.push({ ...dupFollowUpDataset.followUpTasks[0] });
    const dupResult = runValidatorCli(dupFollowUpDataset);
    expect(dupResult.status).not.toBe(0);
    expect(dupResult.output).toMatch(/duplicate followUpTask id/i);
  });

  it('rejects a verified transcription citing only secondary sources and rejects an unknown relatedArchiveId', () => {
    const secondaryOnlyDataset = cloneDataset();
    secondaryOnlyDataset.transcriptions.push({
      id: 'bad-secondary-only-verified',
      recordType: 'archive_slot',
      repositoryCode: 'WEB_SECONDARY',
      archiveReference: 'Secondary-only test entry',
      transcriptionStatus: 'verified',
      evidenceConfidence: 'verified',
      sourceCitation: 'Secondary source only without primary or official backing.',
      sourceIds: ['vch_staffs_vol8'],
    });
    const secondaryResult = runValidatorCli(secondaryOnlyDataset);
    expect(secondaryResult.status).not.toBe(0);
    expect(secondaryResult.output).toMatch(/sourceTier "primary" or "official"/i);

    const badArchiveIdDataset = cloneDataset();
    badArchiveIdDataset.transcriptions.push({
      id: 'bad-related-archive-id',
      recordType: 'archive_slot',
      repositoryCode: 'TNA',
      archiveReference: 'TNA IR 132/6/128',
      transcriptionStatus: 'verified',
      evidenceConfidence: 'verified',
      sourceCitation: 'Test record with an unknown relatedArchiveId.',
      sourceIds: ['tna_ir132_plan'],
      relatedArchiveId: 'nonexistent-archive-id',
    });
    const archiveIdResult = runValidatorCli(badArchiveIdDataset);
    expect(archiveIdResult.status).not.toBe(0);
    expect(archiveIdResult.output).toMatch(/relatedArchiveId.*nonexistent-archive-id/i);
  });

  it('validates CRT repositoryCode and rejects repositoryCode vs source host mismatches', () => {
    const crtBadHostDataset = cloneDataset();
    crtBadHostDataset.transcriptions.push({
      id: 'bad-crt-host',
      recordType: 'archive_slot',
      repositoryCode: 'TNA',
      archiveReference: 'CRT BW109/1/2/6',
      transcriptionStatus: 'verified',
      evidenceConfidence: 'verified',
      sourceCitation: 'Test CRT record mislabeled as TNA.',
      sourceIds: ['crt_bw192_3_2_1_5_9'],
      sourceUrl: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.5.9',
    });
    const crtMismatchResult = runValidatorCli(crtBadHostDataset);
    expect(crtMismatchResult.status).not.toBe(0);
    expect(crtMismatchResult.output).toMatch(/CRT/i);
  });
});
