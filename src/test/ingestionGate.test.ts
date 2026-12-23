// @vitest-environment node
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

const REPO_ROOT = path.resolve(__dirname, '..', '..');

async function importScript(relPath: string) {
  return import(pathToFileURL(path.join(REPO_ROOT, relPath)).href);
}

async function startMockServer(
  handler: (req: http.IncomingMessage, res: http.ServerResponse) => void
): Promise<{
  url: string;
  publicUrl: string;
  fetchImpl: typeof fetch;
  close: () => Promise<void>;
}> {
  const server = http.createServer((req, res) => {
    res.setHeader('access-control-allow-origin', '*');
    res.setHeader('access-control-allow-headers', '*');
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }
    handler(req, res);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Failed to bind local mock HTTP server');
  }
  const url = `http://127.0.0.1:${address.port}`;
  const publicUrl = `https://mock-gate-${address.port}.example.org`;
  const fetchImpl: typeof fetch = (input, init) => {
    const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const rewritten = raw.startsWith(publicUrl) ? `${url}${raw.slice(publicUrl.length)}` : raw;
    return fetch(rewritten, init);
  };
  return {
    url,
    publicUrl,
    fetchImpl,
    close: () =>
      new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      ),
  };
}

const tempDirs: string[] = [];
function makeTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('scripts/lib/ingestion-gate.mjs — homonym, domain, and candidate schema governance', () => {
  it('detects Norton Green / Ball Lane / ST6 8PE homonyms across case and whitespace variants safely', async () => {
    const { isExcludedHomonym } = await importScript('scripts/lib/ingestion-gate.mjs');

    expect(isExcludedHomonym('Trent Terrace, Norton Green')).toBe(true);
    expect(isExcludedHomonym('Trent Terrace, Norton   Green, Stoke')).toBe(true);
    expect(isExcludedHomonym('14 Ball Lane, Stoke-on-Trent')).toBe(true);
    expect(isExcludedHomonym('Postcode st68pe')).toBe(true);
    expect(isExcludedHomonym('Postcode ST6 8PE')).toBe(true);

    expect(isExcludedHomonym('962 Leek Road, Bucknall, ST1 6AT')).toBe(false);
    expect(isExcludedHomonym('')).toBe(false);
    expect(isExcludedHomonym(null)).toBe(false);
    expect(isExcludedHomonym(undefined)).toBe(false);
    expect(isExcludedHomonym(12345)).toBe(false);

    // Wave 54 expanded homonym exclusions (Cambridgeshire, County Carlow, Baddeley Green, Stockton Brook)
    expect(isExcludedHomonym('Milton, Cambridgeshire')).toBe(true);
    expect(isExcludedHomonym('Milton, Cambs')).toBe(true);
    expect(isExcludedHomonym('Abbey Hulton, County Carlow')).toBe(true);
    expect(isExcludedHomonym('Leek New Road, Baddeley Green')).toBe(true);
    expect(isExcludedHomonym('Leek New Road, Stockton Brook')).toBe(true);
    expect(isExcludedHomonym('Bucknall, Lincolnshire')).toBe(true);
    expect(isExcludedHomonym('Private John Smith, 2nd Battalion Lincolnshire Regiment')).toBe(
      false
    );

    // Wave 64 expanded out-of-county homonym exclusions
    expect(isExcludedHomonym('Milton Regis, Sittingbourne')).toBe(true);
    expect(isExcludedHomonym('Milton, Kent')).toBe(true);
    expect(isExcludedHomonym('Milton in Kent')).toBe(true);
    expect(isExcludedHomonym('Little Hulton, Salford')).toBe(true);
    expect(isExcludedHomonym('Over Hulton, Bolton')).toBe(true);
    expect(isExcludedHomonym('Middle Hulton, Lancashire')).toBe(true);
    expect(isExcludedHomonym('Northwood, Shrewsbury')).toBe(true);
    expect(isExcludedHomonym('Northwood, Ruislip')).toBe(true);
    expect(isExcludedHomonym('Northwood Middlesex')).toBe(true);
    expect(isExcludedHomonym('Northwood, Isle of Wight')).toBe(true);
    expect(isExcludedHomonym('Northwood Park, Cowes')).toBe(true);
    expect(isExcludedHomonym('Mossfield, Oban')).toBe(true);
    expect(isExcludedHomonym('Mossfield Oban')).toBe(true);
    expect(isExcludedHomonym('Mossfield, Longton')).toBe(true);
    expect(isExcludedHomonym('Mossfield Road, Longton')).toBe(true);
    expect(isExcludedHomonym('Co. Carlow')).toBe(true);
    expect(isExcludedHomonym('Hulton, Lancashire')).toBe(true);
    expect(isExcludedHomonym('Milton next Sittingbourne')).toBe(true);
    expect(isExcludedHomonym('Blakelow, Swynnerton')).toBe(true);
    expect(isExcludedHomonym('Blakelow Cheshire')).toBe(true);

    // Valid Staffordshire corridor phrases must still pass
    expect(isExcludedHomonym('Milton, Stoke-on-Trent')).toBe(false);
    expect(isExcludedHomonym('Abbey Hulton, Stoke-on-Trent')).toBe(false);
    expect(isExcludedHomonym('Hulton Abbey Cistercian Monastery')).toBe(false);
    expect(isExcludedHomonym('Northwood, Hanley, Stoke-on-Trent')).toBe(false);
    expect(isExcludedHomonym('Northwood Park, Hanley')).toBe(false);
    expect(isExcludedHomonym('Mossfield Colliery, Longton')).toBe(false);
    expect(isExcludedHomonym('Mossfield, Bucknall')).toBe(false);
    expect(isExcludedHomonym('Blakelow Farm, Abbey Hulton')).toBe(false);

    // Out-of-county aerial & Past Track homonym exclusions (Hartshill Warwickshire, Old/New Basford, Hednesford)
    expect(isExcludedHomonym('Hartshill, Warwickshire')).toBe(true);
    expect(isExcludedHomonym('The Hartshill Quarries, Nuneaton')).toBe(true);
    expect(isExcludedHomonym("Jee's Granite and Brick Company")).toBe(true);
    expect(isExcludedHomonym('Old Basford, Nottingham')).toBe(true);
    expect(isExcludedHomonym('New Basford, Nottinghamshire')).toBe(true);
    expect(isExcludedHomonym("Shipstone's Mineral Waters")).toBe(true);
    expect(isExcludedHomonym('The Star Brewery, New Basford')).toBe(true);
    expect(isExcludedHomonym('The Vedonis Knitwear Works')).toBe(true);
    expect(isExcludedHomonym('Stevens & Pedley Hosiery Works')).toBe(true);
    expect(isExcludedHomonym('Bethesda Sunday School, Hednesford')).toBe(true);
    expect(isExcludedHomonym('Museum of Cannock Chase')).toBe(true);

    // Valid Staffordshire Hartshill & Basford strings must pass
    expect(isExcludedHomonym('Hartshill, Stoke-on-Trent')).toBe(false);
    expect(isExcludedHomonym('Basford, Newcastle-under-Lyme')).toBe(false);
    expect(isExcludedHomonym('Basford, Stoke-on-Trent')).toBe(false);

    // Expanded corridor homonym patterns (Shropshire, Eastwood, Hanley Worcs, Leek New Road, Congleton & Biddulph, out-of-area Trent Terrace)
    expect(isExcludedHomonym('Bucknall, Shropshire')).toBe(true);
    expect(isExcludedHomonym('Bucknall in Shropshire')).toBe(true);
    expect(isExcludedHomonym('Eastwood, Essex')).toBe(true);
    expect(isExcludedHomonym('Eastwood, Nottinghamshire')).toBe(true);
    expect(isExcludedHomonym('Eastwood Notts')).toBe(true);
    expect(isExcludedHomonym('Hanley Castle')).toBe(true);
    expect(isExcludedHomonym('Hanley Swan')).toBe(true);
    expect(isExcludedHomonym('Hanley Child')).toBe(true);
    expect(isExcludedHomonym('Hanley William')).toBe(true);
    expect(isExcludedHomonym('Congleton & Biddulph Valley Railway')).toBe(true);
    expect(isExcludedHomonym('Congleton and Biddulph Valley Railway')).toBe(true);
    expect(isExcludedHomonym('962 Leek New Road')).toBe(true);
    expect(isExcludedHomonym('Leek New Road, Cobridge')).toBe(true);
    expect(isExcludedHomonym('Leek New Road, Endon')).toBe(true);
    expect(isExcludedHomonym('Trent Terrace, Burton-upon-Trent')).toBe(true);
    expect(isExcludedHomonym('Trent Terrace, Shardlow, Derby')).toBe(true);
    expect(isExcludedHomonym('No. 2, Trent-terrace, Litchurch')).toBe(true);
    expect(isExcludedHomonym('Trent Terrace Road, Aberystwyth')).toBe(true);
    expect(isExcludedHomonym('Trent Terrace, Sheffield')).toBe(true);
    expect(isExcludedHomonym('Trent Terrace, Crowle')).toBe(true);
    expect(isExcludedHomonym('Trent Terrace, Conisbrough')).toBe(true);

    // Corridor collision guards must remain allowed
    expect(isExcludedHomonym('Buckenhale comparative note referencing Shropshire border')).toBe(
      false
    );
    expect(isExcludedHomonym('Caldon Canal crossing near A53')).toBe(false);
    expect(isExcludedHomonym('Bullers Limited at Milton on Leek New Road')).toBe(false);
    expect(isExcludedHomonym('Leek New Road (A53) through Sneyd Green')).toBe(false);
    expect(isExcludedHomonym('Trent Terrace, Bucknall, Stoke-on-Trent')).toBe(false);
  });

  it('blocks all 14 documented out-of-county TNA Discovery IDs via EXCLUDED_TNA_IDS', async () => {
    const { EXCLUDED_TNA_IDS, isExcludedTnaId } = await importScript(
      'scripts/lib/ingestion-gate.mjs'
    );
    const expected = [
      'C14151353',
      'C18108581',
      'C3117431',
      'C3693585',
      'C3699659',
      'C3708937',
      'C5083351',
      'C5084866',
      'C5234371',
      'C5238084',
      'C5239581',
      'C6071021',
      'C6072124',
      'C6284245',
    ];
    expect(EXCLUDED_TNA_IDS).toHaveLength(expected.length);
    for (const id of expected) {
      expect(isExcludedTnaId(id)).toBe(true);
    }
    expect(isExcludedTnaId('C1234567')).toBe(false);
  });

  it('filters modern post-2000 personal bankruptcy notices while preserving historical 1890s/1927 bankruptcies', async () => {
    const { isModernPersonalBankruptcy, isExcludedBankruptcyReference } = await importScript(
      'scripts/lib/ingestion-gate.mjs'
    );

    expect(
      isModernPersonalBankruptcy(
        'Individual Insolvency Register: Jane Doe, 962 Leek Road, Stoke-on-Trent, Bankruptcy Order 2019'
      )
    ).toBe(true);
    expect(
      isExcludedBankruptcyReference(
        'London Gazette Personal Insolvency Notice (2022) — 962 Leek Road, Bucknall'
      )
    ).toBe(true);

    // Historical bankruptcies at Trent Terrace (1890-1892 Mary Price, 1927 Thomas Lockett) must be preserved
    expect(
      isModernPersonalBankruptcy(
        'Mary Price, 14 Trent Terrace, Bucknall — Bankruptcy Receiving Order 1890'
      )
    ).toBe(false);
    expect(
      isExcludedBankruptcyReference(
        'Thomas Lockett, Trent Terrace, Bucknall — Bankruptcy Discharge 1927'
      )
    ).toBe(false);
  });

  it('enforces verificationStatus <-> promotedRecordId parity in validateCandidateSecondaryLead', async () => {
    const { validateCandidateSecondaryLead } = await importScript('scripts/lib/ingestion-gate.mjs');

    const baseLead = {
      id: 'lead_parity_test',
      sourceCategory: 'local_blog',
      sourceTitle: 'Bucknall Canal Wharf Notes',
      sourceUrl: 'https://example-heritage.org.uk/bucknall-wharf',
      retrievedDate: '2026-06-01',
      verificationStatus: 'unverified',
      evidenceConfidence: 'unconfirmed',
      promotedRecordId: null,
      claims: ['Caldon Canal wharf served Bucknall collieries.'],
      dates: ['1850'],
      personalNames: [],
      placeNames: ['Bucknall'],
      localityTags: ['Bucknall'],
      citedPrimaryReferences: [],
    };

    expect(validateCandidateSecondaryLead(baseLead).valid).toBe(true);

    const promotedWithoutId = validateCandidateSecondaryLead({
      ...baseLead,
      verificationStatus: 'promoted',
      promotedRecordId: null,
    });
    expect(promotedWithoutId.valid).toBe(false);
    expect(promotedWithoutId.errors.some((e: string) => e.includes('promotedRecordId'))).toBe(true);

    const unverifiedWithId = validateCandidateSecondaryLead({
      ...baseLead,
      verificationStatus: 'unverified',
      promotedRecordId: 'census_1911_no16',
    });
    expect(unverifiedWithId.valid).toBe(false);
    expect(unverifiedWithId.errors.some((e: string) => e.includes('promotedRecordId'))).toBe(true);

    // Hyphenated promotedRecordId is accepted by schema and validateCandidateSecondaryLead
    const promotedWithHyphenId = validateCandidateSecondaryLead({
      ...baseLead,
      verificationStatus: 'promoted',
      promotedRecordId: 'rec-ivy-house-paper-mill-1827-2012',
    });
    expect(promotedWithHyphenId.valid).toBe(true);
    expect(promotedWithHyphenId.errors).toEqual([]);

    // Candidate secondary leads containing any of the 6 Wave 64 out-of-county homonyms are rejected
    for (const homonymClaim of [
      'Parish church of Milton Regis in Sittingbourne.',
      'Manor of Milton in Kent near the Swale.',
      'Parish of Milton next Sittingbourne.',
      'Colliery at Little Hulton near Bolton.',
      'Estate records of Hulton, Lancashire.',
      'Suburban parish of Northwood, Ruislip.',
      'Northwood Park, Cowes on the Isle of Wight.',
      'Estate records of Mossfield, Oban.',
      'Housing estate at Mossfield, Longton.',
      'Parish register in Co. Carlow.',
      'Boundary survey of Blakelow, Cheshire.',
    ]) {
      const rejected = validateCandidateSecondaryLead({
        ...baseLead,
        claims: [homonymClaim],
      });
      expect(rejected.valid).toBe(false);
      expect(rejected.errors.some((e: string) => e.includes('excluded homonym'))).toBe(true);
    }

    // Dataset validator checks promotedRecordId against verified archivalRecords.json records only
    const { validateSecondaryLeadsDataset, DEFAULT_SECONDARY_LEADS_SCHEMA_PATH } =
      await importScript('scripts/validate-records.mjs');
    const secondarySchema = JSON.parse(
      fs.readFileSync(DEFAULT_SECONDARY_LEADS_SCHEMA_PATH, 'utf8')
    );
    const mockArchivalDataset = {
      transcriptions: [
        {
          id: 'rec-ivy-house-paper-mill-1827-2012',
          transcriptionStatus: 'verified',
          evidenceConfidence: 'verified',
        },
        {
          id: 'rec-unconfirmed-lead-only',
          transcriptionStatus: 'pending',
          evidenceConfidence: 'unconfirmed',
        },
      ],
    };

    const validPromotedDatasetErrors = validateSecondaryLeadsDataset(
      {
        datasetVersion: '1.0.0',
        quarantinePolicy: 'Quarantined test dataset',
        leads: [
          {
            ...baseLead,
            verificationStatus: 'promoted',
            promotedRecordId: 'rec-ivy-house-paper-mill-1827-2012',
          },
        ],
      },
      secondarySchema,
      mockArchivalDataset
    );
    expect(validPromotedDatasetErrors).toEqual([]);

    const missingPromotedErrors = validateSecondaryLeadsDataset(
      {
        datasetVersion: '1.0.0',
        quarantinePolicy: 'Quarantined test dataset',
        leads: [
          {
            ...baseLead,
            verificationStatus: 'promoted',
            promotedRecordId: 'rec-nonexistent-record-9999',
          },
        ],
      },
      secondarySchema,
      mockArchivalDataset
    );
    expect(
      missingPromotedErrors.some((e: string) => e.includes('rec-nonexistent-record-9999'))
    ).toBe(true);

    const unverifiedTargetErrors = validateSecondaryLeadsDataset(
      {
        datasetVersion: '1.0.0',
        quarantinePolicy: 'Quarantined test dataset',
        leads: [
          {
            ...baseLead,
            verificationStatus: 'promoted',
            promotedRecordId: 'rec-unconfirmed-lead-only',
          },
        ],
      },
      secondarySchema,
      mockArchivalDataset
    );
    expect(
      unverifiedTargetErrors.some((e: string) => e.includes('rec-unconfirmed-lead-only'))
    ).toBe(true);
  });

  it('rejects disallowed domains and subdomains while allowing primary archival domains', async () => {
    const { isDisallowedUrl, DISALLOWED_DOMAINS } = await importScript(
      'scripts/lib/ingestion-gate.mjs'
    );

    expect(DISALLOWED_DOMAINS).toEqual([
      'wikipedia.org',
      'geni.com',
      '192.com',
      'propertyauctions.io',
      'housesforsaletorent.co.uk',
      'plota.co.uk',
    ]);
    expect(isDisallowedUrl('https://wikipedia.org/wiki/Bucknall')).toBe(true);
    expect(isDisallowedUrl('https://en.wikipedia.org/wiki/Bucknall')).toBe(true);
    expect(isDisallowedUrl('https://www.geni.com/people/John-Doe/1234')).toBe(true);
    expect(isDisallowedUrl('https://geni.com/surnames/leese')).toBe(true);
    expect(isDisallowedUrl('https://www.192.com/atoz/people/stoke-on-trent/')).toBe(true);
    expect(isDisallowedUrl('https://propertyauctions.io/lot/956-leek-road')).toBe(true);
    expect(isDisallowedUrl('https://www.housesforsaletorent.co.uk/st1-6at')).toBe(true);
    expect(isDisallowedUrl('https://www.plota.co.uk/st1-6at')).toBe(true);

    expect(isDisallowedUrl('https://discovery.nationalarchives.gov.uk/details/r/C1657094')).toBe(
      false
    );
    expect(isDisallowedUrl('https://www.thegazette.co.uk/London/issue/29000')).toBe(false);
    expect(isDisallowedUrl(null)).toBe(false);
    expect(isDisallowedUrl(undefined)).toBe(false);
    expect(isDisallowedUrl('not-a-url')).toBe(false);
  });

  it('splits raw research hits into accepted and rejected arrays with explicit reasons', async () => {
    const { filterResearchRecords } = await importScript('scripts/lib/ingestion-gate.mjs');

    const records = [
      {
        id: 'ok-1',
        title: 'Trent Terrace, Leek Road, Bucknall (ST1 6AT)',
        url: 'https://discovery.nationalarchives.gov.uk/details/r/C1657094',
      },
      {
        id: 'bad-homonym',
        title: 'Trent Terrace, Ball Lane, Norton  Green (st68pe)',
        url: 'https://archive.org/details/sample',
      },
      {
        id: 'bad-domain',
        title: 'Bucknall article',
        url: 'https://en.wikipedia.org/wiki/Bucknall,_Staffordshire',
      },
      null,
    ];

    const { accepted, rejected } = filterResearchRecords(records);
    expect(accepted).toHaveLength(1);
    expect(accepted[0].id).toBe('ok-1');
    expect(rejected).toHaveLength(3);
    expect(rejected[0].reasons.some((r: string) => r.includes('excluded_homonym'))).toBe(true);
    expect(rejected[1].reasons.some((r: string) => r.includes('disallowed_domain'))).toBe(true);
    expect(rejected[2].reasons.some((r: string) => r.includes('malformed_record'))).toBe(true);
  });

  it('validates candidate drafts against #/$defs/TranscriptionRecord and enforces unconfirmed_lead rules', async () => {
    const { validateCandidateTranscription } = await importScript('scripts/lib/ingestion-gate.mjs');

    const validDraft = {
      id: 'firecrawl_lead_test01',
      recordType: 'unconfirmed_lead',
      repositoryCode: 'GAZETTE',
      archiveReference: 'London Gazette Issue 29000',
      transcriptionStatus: 'pending',
      evidenceConfidence: 'unconfirmed',
      sourceCitation: 'London Gazette Issue 29000, Bucknall, Stoke-on-Trent',
      sourceUrl: 'https://www.thegazette.co.uk/London/issue/29000',
      sourceIds: ['london_gazette_1890_finney'],
      transcriptionText: 'Notice mentioning Trent Terrace, Leek Road, Bucknall.',
      notes: 'Requires primary archive verification.',
    };

    expect(validateCandidateTranscription(validDraft)).toEqual({ valid: true, errors: [] });

    // unconfirmed_lead cannot claim evidenceConfidence: 'verified'
    const badConfidence = validateCandidateTranscription({
      ...validDraft,
      evidenceConfidence: 'verified',
    });
    expect(badConfidence.valid).toBe(false);
    expect(badConfidence.errors.some((e: string) => e.includes('evidenceConfidence'))).toBe(true);

    // Homonym in transcriptionText fails
    const badHomonym = validateCandidateTranscription({
      ...validDraft,
      transcriptionText: 'Located at Ball Lane, Norton Green, ST6 8PE.',
    });
    expect(badHomonym.valid).toBe(false);
    expect(badHomonym.errors.some((e: string) => e.includes('homonym') || e.includes('not'))).toBe(
      true
    );

    // Disallowed domain in sourceUrl fails
    const badDomain = validateCandidateTranscription({
      ...validDraft,
      sourceUrl: 'https://en.wikipedia.org/wiki/Trent_Terrace',
    });
    expect(badDomain.valid).toBe(false);
    expect(badDomain.errors.some((e: string) => e.includes('disallowed secondary domain'))).toBe(
      true
    );
  });

  it('filters homonym and disallowed-domain hits end-to-end in queryTnaDiscovery, queryLondonGazette, and searchQueries', async () => {
    const { queryTnaDiscovery, queryLondonGazette } = await importScript(
      'scripts/research/query-uk-open-data.mjs'
    );
    const { searchQueries } = await importScript('scripts/research/query-internet-archive.mjs');

    const mock = await startMockServer((req, res) => {
      const parsed = new URL(req.url ?? '/', 'http://127.0.0.1');
      res.writeHead(200, { 'content-type': 'application/json' });

      if (parsed.pathname === '/tna') {
        res.end(
          JSON.stringify({
            records: [
              { id: 'C100', reference: 'IR 58/1', title: 'Trent Terrace, Bucknall, ST1 6AT' },
              { id: 'C101', reference: 'IR 58/2', title: 'Trent Terrace, Norton Green, ST6 8PE' },
            ],
          })
        );
        return;
      }

      if (parsed.pathname === '/gazette') {
        res.end(
          JSON.stringify({
            entry: [
              {
                id: 'gaz-1',
                title: 'Leek Road, Bucknall notice',
                link: [{ '@rel': 'alternate', '@href': 'https://www.thegazette.co.uk/notice/1' }],
              },
              {
                id: 'gaz-2',
                title: 'Ball Lane property notice',
                link: [{ '@rel': 'alternate', '@href': 'https://www.thegazette.co.uk/notice/2' }],
              },
              {
                id: 'gaz-3',
                title: 'Secondary mirror',
                link: [{ '@rel': 'alternate', '@href': 'https://en.wikipedia.org/wiki/Notice' }],
              },
            ],
          })
        );
        return;
      }

      if (parsed.pathname === '/ia') {
        res.end(
          JSON.stringify({
            response: {
              numFound: 2,
              docs: [
                {
                  identifier: 'bucknall-1913',
                  title: 'John Bull 1913 - 16 Trent Terrace Bucknall',
                },
                { identifier: 'norton-1914', title: 'Directory - 5 Trent Terrace, Norton Green' },
              ],
            },
          })
        );
        return;
      }

      res.writeHead(404);
      res.end();
    });

    const cacheDir = makeTempDir('ingestion-gate-cache-');
    try {
      const tna = await queryTnaDiscovery({
        apiBaseUrl: `${mock.publicUrl}/tna`,
        queries: ['"Trent Terrace"'],
        cacheDir,
        resolveHierarchy: false,
        fetchImpl: mock.fetchImpl,
      });
      expect(tna.records.map((r: { id: string }) => r.id)).toEqual(['C100']);
      expect(tna.rejected).toHaveLength(1);
      expect(tna.rejected[0].record.id).toBe('C101');

      const gazette = await queryLondonGazette({
        apiBaseUrl: `${mock.publicUrl}/gazette`,
        queries: ['"Trent Terrace"'],
        cacheDir,
        fetchImpl: mock.fetchImpl,
      });
      expect(gazette.notices.map((n: { id: string }) => n.id)).toEqual(['gaz-1']);
      expect(gazette.rejected).toHaveLength(2);

      const ia = await searchQueries(['"Trent Terrace"'], 10, {
        apiBaseUrl: `${mock.publicUrl}/ia`,
        cacheDir,
        fetchImpl: mock.fetchImpl,
      });
      expect(ia.groups[0].hits.map((h: { identifier: string }) => h.identifier)).toEqual([
        'bucknall-1913',
      ]);
      expect(ia.rejected).toHaveLength(1);
      expect(ia.rejected[0].record.identifier).toBe('norton-1914');
    } finally {
      await mock.close();
    }
  });

  it('scopes modern personal bankruptcy keyword+year checks to the same sentence or 160-char window (#14) and rejects unresolved hierarchyError (#17)', async () => {
    const { isModernPersonalBankruptcy, filterResearchRecords } = await importScript(
      'scripts/lib/ingestion-gate.mjs'
    );
    const { isModernPersonalBankruptcy: isModernPersonalBankruptcyTs } = await import(
      '../data/homonymExclusions'
    );

    const padding =
      ' '.repeat(10) + 'Staffordshire parish records and civic governance notes. '.repeat(5);
    const vchHistoricalWith2026Footer = `A local pottery manufacturer was declared bankrupt in 1817 after the Hanley market reorganization.${padding}British History Online, accessed 2026.`;

    expect(isModernPersonalBankruptcy(vchHistoricalWith2026Footer)).toBe(false);
    expect(isModernPersonalBankruptcyTs(vchHistoricalWith2026Footer)).toBe(false);

    // Same sentence or within 160 chars still rejects
    const nearbyModern = 'Notice of personal insolvency filed at Stoke County Court in 2019.';
    expect(isModernPersonalBankruptcy(nearbyModern)).toBe(true);
    expect(isModernPersonalBankruptcyTs(nearbyModern)).toBe(true);

    const closeAcrossSentence = 'Bankruptcy notice entered. Filed in 2022 at Hanley.';
    expect(isModernPersonalBankruptcy(closeAcrossSentence)).toBe(true);
    expect(isModernPersonalBankruptcyTs(closeAcrossSentence)).toBe(true);

    // Unconditional explicit indicators still reject regardless of distance
    expect(isModernPersonalBankruptcy('Individual Insolvency Register entry')).toBe(true);
    expect(isModernPersonalBankruptcyTs('Insolvency Act 1986 proceedings')).toBe(true);

    // filterResearchRecords fails closed on non-empty hierarchyError and ignores empty/whitespace values
    const filtered = filterResearchRecords([
      { id: 'C1', title: 'Bucknall record', hierarchyError: 'TNA Discovery details HTTP 429' },
      { id: 'C2', title: 'Bucknall record empty error', hierarchyError: '   ' },
      { id: 'C3', title: 'Bucknall record null error', hierarchyError: null },
    ]);
    expect(filtered.accepted.map((r: { id: string }) => r.id)).toEqual(['C2', 'C3']);
    expect(filtered.rejected).toHaveLength(1);
    expect(filtered.rejected[0].record.id).toBe('C1');
    expect(
      filtered.rejected[0].reasons.some((r: string) => r.startsWith('unresolved_tna_hierarchy'))
    ).toBe(true);
  });
});
