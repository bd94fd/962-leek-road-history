// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';

const REPO_ROOT = path.resolve(__dirname, '..', '..');

async function importScript(relPath: string) {
  return import(pathToFileURL(path.join(REPO_ROOT, relPath)).href);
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

describe('Secondary seed harvester, OCR draft schema alignment & secondaryLeads.json isolation', () => {
  it('covers all 9 eastern corridor localities in scripts/research/secondary-seeds.json', () => {
    const seedsData = JSON.parse(
      fs.readFileSync(path.join(REPO_ROOT, 'scripts', 'research', 'secondary-seeds.json'), 'utf8')
    );
    const covered = new Set<string>();
    for (const seed of seedsData.seeds) {
      for (const loc of seed.localities) {
        covered.add(loc);
      }
    }
    for (const expected of [
      '962 Leek Road',
      'Trent Terrace',
      'Milton',
      'Abbey Hulton',
      'Bucknall',
      'Birches Head',
      'Carmountside',
      'Foxley',
      'Caldon Canal',
    ]) {
      expect(covered.has(expected)).toBe(true);
    }
  });

  it('supports --dry-run with zero network calls and refuses to overwrite canonical files', async () => {
    const { runSecondaryHarvester } = await importScript(
      'scripts/research/discover-secondary-leads.mjs'
    );
    const cacheDir = makeTempDir('sec-harvester-dry-');
    const mockFetch = vi.fn();

    const preview = await runSecondaryHarvester(['--dry-run', '--locality', 'Bucknall'], {
      cacheDir,
      fetchImpl: mockFetch,
      silent: true,
    });

    expect(preview.dryRun).toBe(true);
    expect(preview.seedCount).toBeGreaterThanOrEqual(2);
    expect(mockFetch).not.toHaveBeenCalled();

    await expect(
      runSecondaryHarvester(
        ['--dry-run', '--out', path.join(REPO_ROOT, 'src', 'data', 'archivalRecords.json')],
        { cacheDir, fetchImpl: mockFetch, silent: true }
      )
    ).rejects.toThrow(/Refusing to overwrite canonical file/i);

    await expect(
      runSecondaryHarvester(
        ['--dry-run', '--out', path.join(REPO_ROOT, 'src', 'data', 'sources.ts')],
        { cacheDir, fetchImpl: mockFetch, silent: true }
      )
    ).rejects.toThrow(/Refusing to overwrite canonical file/i);
  });

  it('harvests HTML and RSS fixtures into quarantined SecondaryLead records while rejecting homonyms and disallowed domains', async () => {
    const { runSecondaryHarvester } = await importScript(
      'scripts/research/discover-secondary-leads.mjs'
    );
    const { validateSecondaryLeadsDataset, DEFAULT_SECONDARY_LEADS_SCHEMA_PATH } =
      await importScript('scripts/validate-records.mjs');

    const tmpDir = makeTempDir('sec-harvester-live-');
    const seedsPath = path.join(tmpDir, 'seeds.json');
    const outPath = path.join(tmpDir, 'out.json');
    const cacheDir = path.join(tmpDir, 'cache');

    fs.writeFileSync(
      seedsPath,
      JSON.stringify({
        seeds: [
          {
            id: 'html_ok',
            title: 'Bucknall Heritage Page',
            url: 'https://example-heritage.org.uk/bucknall',
            type: 'html',
            sourceCategory: 'heritage_site',
            localities: ['Bucknall', 'Trent Terrace'],
          },
          {
            id: 'rss_mixed',
            title: 'Caldon Canal Local Blog RSS',
            url: 'https://example-blog.org.uk/feed.xml',
            type: 'rss',
            sourceCategory: 'local_blog',
            localities: ['Caldon Canal', 'Milton'],
          },
          {
            id: 'disallowed_seed',
            title: 'Commercial Aggregator',
            url: 'https://www.192.com/atoz/people/stoke-on-trent/',
            type: 'html',
            sourceCategory: 'regional_article',
            localities: ['Bucknall'],
          },
        ],
      }),
      'utf8'
    );

    const mockFetch = vi.fn(async (url: string) => {
      if (url.includes('bucknall')) {
        return new Response(
          `<!doctype html><html><head><title>Bucknall & Trent Terrace Notes</title><meta name="description" content="Local history of Bucknall and Trent Terrace along Leek Road."></head><body><p>In 1910 the valuation survey (IR 58/79861) recorded cottages along Trent Terrace near the River Trent bridge in Bucknall.</p></body></html>`,
          { status: 200, headers: { 'content-type': 'text/html' } }
        );
      }
      return new Response(
        `<?xml version="1.0"?><rss version="2.0"><channel><item><title>Milton Wharf on the Caldon Canal (1777)</title><link>https://example-blog.org.uk/milton-wharf</link><description>Notes on Caldon Canal lime traffic at Milton and Foxley citing SD 1085.</description></item><item><title>Norton Green Homonym</title><link>https://example-blog.org.uk/norton-green</link><description>4 Trent Terrace, Ball Lane, Norton Green, ST6 8PE.</description></item></channel></rss>`,
        { status: 200, headers: { 'content-type': 'application/rss+xml' } }
      );
    });

    const report = await runSecondaryHarvester(['--out', outPath], {
      seedsPath,
      cacheDir,
      fetchImpl: mockFetch,
      sleep: async () => {},
      silent: true,
    });

    expect(report.dryRun).toBe(false);
    expect(report.leads).toHaveLength(2);
    expect(report.rejected).toHaveLength(2); // 192.com seed + Norton Green RSS item
    expect(fs.existsSync(outPath)).toBe(true);

    const schema = JSON.parse(fs.readFileSync(DEFAULT_SECONDARY_LEADS_SCHEMA_PATH, 'utf8'));
    const validationErrors = validateSecondaryLeadsDataset(
      {
        datasetVersion: report.datasetVersion,
        quarantinePolicy: report.quarantinePolicy,
        leads: report.leads,
      },
      schema
    );
    expect(validationErrors).toEqual([]);
  });

  it('produces schema-valid archivalRecords.json drafts from ocr-archival-scan.mjs and isolates secondaryLeads.json from deriveHistory.ts', async () => {
    const { buildArchivalDraft, parseArgs } = await importScript(
      'scripts/research/ocr-archival-scan.mjs'
    );
    const { validateCandidateTranscription } = await importScript('scripts/lib/ingestion-gate.mjs');
    const { loadDefinedSourceIds } = await importScript('scripts/validate-records.mjs');

    const definedSourceIds = loadDefinedSourceIds();
    const parsed = parseArgs([
      '--input',
      '/tmp/scan_sd1085.png',
      '--archive-ref',
      'SD 1085',
      '--repository-code',
      'SCA',
      '--source-id',
      'stoke_archives_renumbering',
      '--parish',
      'Hanley',
      '--numeric-order',
      '24',
    ]);
    expect(parsed.recordType).toBe('unconfirmed_lead');
    expect(parsed.repositoryCode).toBe('SCA');
    expect(parsed.numericOrder).toBe(24);

    const draft = buildArchivalDraft({
      inputPath: '/tmp/scan_sd1085.png',
      archiveRef: parsed.archiveRef,
      recordType: parsed.recordType,
      repositoryCode: parsed.repositoryCode,
      sourceIds: parsed.sourceIds,
      parish: parsed.parish,
      numericOrder: parsed.numericOrder,
      engine: 'tesseract-local',
      text: '24 Trent Terrace, Hanley — transcribed OCR sample.',
      definedSourceIds,
    });

    const validation = validateCandidateTranscription(draft, { definedSourceIds });
    expect(validation.valid).toBe(true);
    expect(validation.errors).toEqual([]);
    expect(draft.transcriptionStatus).toBe('transcribed');
    expect(draft.evidenceConfidence).toBe('unconfirmed');

    // Physical isolation: deriveHistory.ts must never import secondaryLeads.json
    const deriveHistorySource = fs.readFileSync(
      path.join(REPO_ROOT, 'src', 'data', 'deriveHistory.ts'),
      'utf8'
    );
    expect(deriveHistorySource).not.toContain('secondaryLeads');
  });

  it('rejects HTTP 404/500 responses and 0-locality pages, and strips boilerplate + decodes hex entities + extracts names & archive refs', async () => {
    const { runSecondaryHarvester, stripTags, decodeHtmlEntities, extractCitedReferences } =
      await importScript('scripts/research/discover-secondary-leads.mjs');

    // Boilerplate stripping & hex entity decoding
    const cleaned = stripTags(
      '<header><nav>Skip to content Menu</nav></header><main><p>Bucknall&#x2019;s wharf &#x2013; John &amp; Sons</p></main><footer>Copyright 2026</footer>'
    );
    expect(cleaned).not.toContain('Skip to content');
    expect(cleaned).not.toContain('Copyright 2026');
    expect(cleaned).toContain('Bucknall’s wharf – John & Sons');
    expect(decodeHtmlEntities('&#x2019;&#x2014;&#39;')).toBe("’—'");

    // Expanded archive reference extraction (TNA PROB/C/E, NHLE, HMLR SF, OS sheet)
    const refs = extractCitedReferences(
      'See TNA PROB 11/2045, C 13/120, E 179/177, Historic England 1297942, HMLR SF123456, and OS Staffordshire XII.14.'
    );
    const refText = refs.map((r: { reference: string }) => r.reference).join(' | ');
    expect(refText).toContain('PROB 11/2045');
    expect(refText).toContain('SF123456');
    expect(refText).toContain('Staffordshire XII.14');

    const tmpDir = makeTempDir('sec-harvester-hardened-');
    const seedsPath = path.join(tmpDir, 'seeds.json');
    const cacheDir = path.join(tmpDir, 'cache');

    fs.writeFileSync(
      seedsPath,
      JSON.stringify({
        seeds: [
          {
            id: 'dead_404',
            title: 'Missing Page',
            url: 'https://example-heritage.org.uk/missing-404',
            type: 'html',
            sourceCategory: 'heritage_site',
            localities: ['Bucknall'],
          },
          {
            id: 'off_topic_page',
            title: 'Off Topic Page',
            url: 'https://example-heritage.org.uk/unrelated',
            type: 'html',
            sourceCategory: 'local_blog',
            localities: ['Bucknall'],
          },
          {
            id: 'rich_corridor_page',
            title: 'Bucknall Rich Page',
            url: 'https://example-heritage.org.uk/rich-bucknall',
            type: 'html',
            sourceCategory: 'heritage_site',
            localities: ['Bucknall'],
          },
        ],
      }),
      'utf8'
    );

    const mockFetch = vi.fn(async (url: string) => {
      if (url.includes('missing-404')) {
        return new Response('Not Found', { status: 404, headers: { 'content-type': 'text/html' } });
      }
      if (url.includes('unrelated')) {
        return new Response(
          '<html><head><title>Cornish Tin Mines</title></head><body><p>A guide to Penzance and St Ives tin mining in 1840.</p></body></html>',
          { status: 200, headers: { 'content-type': 'text/html' } }
        );
      }
      return new Response(
        '<html><head><title>Bucknall &amp; Abbey Hulton Notes</title></head><body><nav>Home About Contact</nav><article><p>In 1891 the wharf was built by Hugh Henshall and surveyed by Mr. Thomas Lockett near Bucknall and Abbey Hulton on the Caldon Canal (TNA PROB 11/2045).</p></article><footer>Site Footer</footer></body></html>',
        { status: 200, headers: { 'content-type': 'text/html' } }
      );
    });

    const report = await runSecondaryHarvester([], {
      seedsPath,
      cacheDir,
      fetchImpl: mockFetch,
      sleep: async () => {},
      silent: true,
    });

    expect(report.leads).toHaveLength(1);
    expect(report.leads[0].personalNames.length).toBeGreaterThan(0);
    expect(report.leads[0].placeNames).toContain('Bucknall');
    expect(
      report.rejected.some((r: { rejectionReason?: string }) => r.rejectionReason === 'http_error')
    ).toBe(true);
    expect(
      report.rejected.some(
        (r: { rejectionReason?: string }) => r.rejectionReason === 'no_corridor_locality_match'
      )
    ).toBe(true);
  });

  it('maintains verified secondaryLeads.json & secondary-seeds.json coverage across all 5 categories, 9 localities, RSS seed, and check-links scanning', async () => {
    const { collectRepoExternalLinks } = await importScript('scripts/check-links.mjs');
    const seedsData = JSON.parse(
      fs.readFileSync(path.join(REPO_ROOT, 'scripts', 'research', 'secondary-seeds.json'), 'utf8')
    );
    const leadsData = JSON.parse(
      fs.readFileSync(path.join(REPO_ROOT, 'src', 'data', 'secondaryLeads.json'), 'utf8')
    );

    // No dead VCH pp142-173 or mis-tagged pp173-188 URLs remain in seeds
    expect(seedsData.seeds.some((s: { url: string }) => s.url.includes('pp142-173'))).toBe(false);
    expect(seedsData.seeds.some((s: { url: string }) => s.url.includes('pp173-188'))).toBe(false);
    expect(
      leadsData.leads.some((l: { sourceUrl: string }) => l.sourceUrl.includes('pp142-173'))
    ).toBe(false);

    // At least 5 live RSS seeds exist (Wave 64 expanded feed monitoring)
    const rssSeeds = seedsData.seeds.filter((s: { type: string }) => s.type === 'rss');
    expect(rssSeeds.length).toBeGreaterThanOrEqual(5);

    // All 5 source categories and all 9 localities are represented in secondaryLeads.json
    const categories = new Set(
      leadsData.leads.map((l: { sourceCategory: string }) => l.sourceCategory)
    );
    for (const cat of [
      'local_blog',
      'heritage_site',
      'parish_page',
      'society_page',
      'regional_article',
    ]) {
      expect(categories.has(cat)).toBe(true);
    }

    const localities = new Set(
      leadsData.leads.flatMap((l: { localityTags: string[] }) => l.localityTags)
    );
    for (const loc of [
      '962 Leek Road',
      'Trent Terrace',
      'Milton',
      'Abbey Hulton',
      'Bucknall',
      'Birches Head',
      'Carmountside',
      'Foxley',
      'Caldon Canal',
    ]) {
      expect(localities.has(loc)).toBe(true);
    }

    // Quarantine & promotion compliance: all leads keep evidenceConfidence='unconfirmed';
    // promoted leads must reference a valid verified record in archivalRecords.json (snake_case or hyphenated),
    // while non-promoted leads must have promotedRecordId === null.
    const archivalData = JSON.parse(
      fs.readFileSync(path.join(REPO_ROOT, 'src', 'data', 'archivalRecords.json'), 'utf8')
    );
    const verifiedArchivalRecordIds = new Set(
      archivalData.transcriptions
        .filter(
          (t: { transcriptionStatus?: string; evidenceConfidence?: string }) =>
            t.transcriptionStatus === 'verified' || t.evidenceConfidence === 'verified'
        )
        .map((t: { id: string }) => t.id)
    );
    for (const lead of leadsData.leads) {
      expect(lead.evidenceConfidence).toBe('unconfirmed');
      expect(['unverified', 'in_review', 'rejected', 'promoted']).toContain(
        lead.verificationStatus
      );
      if (lead.verificationStatus === 'promoted') {
        expect(typeof lead.promotedRecordId).toBe('string');
        expect(verifiedArchivalRecordIds.has(lead.promotedRecordId)).toBe(true);
      } else {
        expect(lead.promotedRecordId ?? null).toBeNull();
      }
    }

    // check-links scans scripts/research/secondary-seeds.json
    const { externalLinks } = collectRepoExternalLinks(REPO_ROOT);
    expect(
      externalLinks.some((item: { location: string }) =>
        item.location.includes('secondary-seeds.json')
      )
    ).toBe(true);
  });

  it('extracts >8-paragraph VCH HTML, <li>/<td> fallback blocks, <content:encoded> RSS items, locality aliases, and curated seed homonym scoping', async () => {
    const { extractHtmlContent, extractFeedEntries, detectLocalities, buildQuarantinedLead } =
      await importScript('scripts/research/discover-secondary-leads.mjs');

    // 1. >8-paragraph VCH HTML retains full bodyText beyond paragraph 8
    const longVchParagraphs = Array.from(
      { length: 10 },
      (_, idx) =>
        `<p>Paragraph ${idx + 1}: General historical background on North Staffordshire estates and medieval manors.</p>`
    );
    longVchParagraphs.push(
      '<p>Paragraph 11: The manor of Bucknall and Botteslow lay east of Hanley near the River Trent in 1297.</p>'
    );
    const vchHtml = `<html><head><title>VCH Staffordshire Vol. 8</title></head><body>${longVchParagraphs.join('')}</body></html>`;
    const parsedVch = extractHtmlContent(vchHtml);
    expect(parsedVch.paragraphs.length).toBe(11);
    expect(parsedVch.bodyText).toContain('Bucknall');
    expect(detectLocalities(parsedVch.bodyText)).toContain('Bucknall');

    // 2. <li> and <td> extraction fallback when <p> blocks are short or scarce
    const listTableHtml = `<html><head><title>Abbey Hulton &amp; Leek RD</title></head><body><p>Short intro.</p><ul><li>Abbey Hulton medieval Cistercian abbey ruins and estate history along Abbey Lane.</li></ul><table><tr><td>Milton and Foxley civil registration entries transferred from Leek RD in 1965.</td></tr></table></body></html>`;
    const parsedListTable = extractHtmlContent(listTableHtml);
    expect(parsedListTable.paragraphs.some((p: string) => p.includes('Abbey Hulton'))).toBe(true);
    expect(parsedListTable.paragraphs.some((p: string) => p.includes('Milton and Foxley'))).toBe(
      true
    );
    expect(parsedListTable.bodyText).toContain('Abbey Lane');
    expect(parsedListTable.bodyText).toContain('1965');

    // 3. <content:encoded> RSS items (CDATA and plain) alongside <description>
    const rssXml = `<?xml version="1.0"?><rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel>
      <item>
        <title>Walk along the canal</title>
        <link>https://example-blog.org.uk/milton-post-1</link>
        <description>Short teaser about Staffordshire walks.</description>
        <content:encoded><![CDATA[<p>This walk explores Milton wharf and the Cauldon Canal towpath in 1841.</p>]]></content:encoded>
      </item>
      <item>
        <title>Plain encoded post</title>
        <link>https://example-blog.org.uk/milton-post-2</link>
        <content:encoded>Historical notes on Hulton Abbey foundations near Carmountside.</content:encoded>
      </item>
    </channel></rss>`;
    const feedEntries = extractFeedEntries(rssXml);
    expect(feedEntries).toHaveLength(2);
    expect(feedEntries[0].summary).toContain('Milton wharf');
    expect(feedEntries[0].summary).toContain('Cauldon Canal');
    expect(feedEntries[1].summary).toContain('Hulton Abbey');

    // 4. Historic locality aliases map to canonical corridor localities
    expect(detectLocalities('Excavations at Hulton Abbey revealed medieval tiles.')).toEqual([
      'Abbey Hulton',
    ]);
    expect(detectLocalities('Boats carried limestone on the Cauldon Canal in 1778.')).toEqual([
      'Caldon Canal',
    ]);

    // 5. Curated HTML seed homonym scoping accepts incidental prose mentions while stripping them from claims
    const curatedResult = buildQuarantinedLead({
      url: 'https://www.british-history.ac.uk/vch/staffs/vol3/pp235-237',
      title: 'VCH Staffordshire Vol. 3 — Hulton Abbey',
      claims: [
        'Hulton Abbey was founded in 1219 by Henry de Audley in Abbey Hulton, Staffordshire.',
        'The abbey also held distant lands in Lincs and bordered parishes near Baddeley Green and Norton Green.',
      ],
      bodyText:
        'Hulton Abbey was founded in 1219 in Abbey Hulton, Staffordshire. Distant granges lay in Lincs, and neighbouring roads led toward Baddeley Green and Norton Green.',
      sourceCategory: 'heritage_site',
      curatedSeed: true,
    });
    expect(curatedResult.accepted).toBe(true);
    expect(curatedResult.lead.localityTags).toContain('Abbey Hulton');
    expect(curatedResult.lead.claims).toHaveLength(1);
    expect(curatedResult.lead.claims[0]).not.toMatch(/Lincs|Baddeley Green|Norton Green/i);

    // 6. Curated seed still rejects homonyms in title or URL, and uncurated/RSS inputs reject full-text homonyms
    const curatedBadTitle = buildQuarantinedLead({
      url: 'https://example-heritage.org.uk/bad-title',
      title: 'Bucknall, Lincolnshire Parish Guide',
      claims: ['Bucknall notes.'],
      bodyText: 'Bucknall notes.',
      curatedSeed: true,
    });
    expect(curatedBadTitle.accepted).toBe(false);

    const rssHomonym = buildQuarantinedLead({
      url: 'https://example-blog.org.uk/milton-regis',
      title: 'Historic Milton Walk',
      claims: ['Walk through Milton Regis and Little Hulton.'],
      bodyText: 'Walk through Milton Regis and Little Hulton.',
      sourceCategory: 'local_blog',
      curatedSeed: false,
    });
    expect(rssHomonym.accepted).toBe(false);
    expect(rssHomonym.reasons.some((r: string) => r.includes('excluded_homonym'))).toBe(true);
  });

  it('hardens VCH bankruptcy scoping, word-boundary localities, Atom rel="alternate", emitted dedup, --dedupe-existing, and disabled-seed skipping (#14)', async () => {
    const { buildQuarantinedLead, detectLocalities, extractFeedEntries, runSecondaryHarvester } =
      await importScript('scripts/research/discover-secondary-leads.mjs');

    // 1. Word-boundary locality detection ignores partial matches like "Hamilton"
    expect(detectLocalities('Hamilton Road in Stoke')).toEqual([]);
    expect(detectLocalities('Milton Wharf on the Caldon Canal')).toEqual([
      'Milton',
      'Caldon Canal',
    ]);

    // 2. Atom rel="alternate" link preference over rel="self"
    const atomXml = `<?xml version="1.0" encoding="UTF-8"?>
      <feed xmlns="http://www.w3.org/2005/Atom">
        <entry>
          <title>Bucknall Wharf Study</title>
          <link rel="self" href="https://example-blog.org.uk/feed/entry/1" />
          <link href="https://example-blog.org.uk/posts/bucknall-wharf" rel="alternate" />
          <summary>Caldon Canal wharf notes at Bucknall.</summary>
        </entry>
      </feed>`;
    const atomEntries = extractFeedEntries(atomXml);
    expect(atomEntries).toHaveLength(1);
    expect(atomEntries[0].link).toBe('https://example-blog.org.uk/posts/bucknall-wharf');

    // 3. Curated VCH chapters with 18th/19th-century trade bankruptcy + 2026 BHO footer pass
    const filler = 'Civic administration of Hanley and Bucknall in Staffordshire. '.repeat(6);
    const vchLead = buildQuarantinedLead({
      url: 'https://www.british-history.ac.uk/vch/staffs/vol8/pp142-173',
      title: 'A History of the County of Stafford: Volume 8 — Hanley Local Government',
      claims: [
        'Hanley and Bucknall local government boundaries expanded along Leek Road in the nineteenth century.',
      ],
      bodyText: `A Hanley potter went bankrupt in 1817 during trade depression. ${filler} Cite this page: British History Online, accessed 2026.`,
      sourceCategory: 'heritage_site',
      curatedSeed: true,
    });
    expect(vchLead.accepted).toBe(true);

    // 4. Emitted lead canonical-URL deduplication, --dedupe-existing, and disabled-seed skipping
    const tmpDir = makeTempDir('secondary-harvester-w89-');
    const seedsPath = path.join(tmpDir, 'seeds.json');
    const existingPath = path.join(tmpDir, 'existing-leads.json');
    fs.writeFileSync(
      seedsPath,
      JSON.stringify({
        seeds: [
          {
            id: 'html_bucknall',
            type: 'html',
            url: 'https://example-heritage.org.uk/bucknall-wharf',
            title: 'Bucknall Wharf Guide',
            sourceCategory: 'heritage_site',
            localities: ['Bucknall'],
          },
          {
            id: 'rss_overlapping',
            type: 'rss',
            url: 'https://example-heritage.org.uk/feed.xml',
            title: 'Overlapping Feed',
            sourceCategory: 'local_blog',
            localities: ['Bucknall'],
          },
          {
            id: 'disabled_waf_seed',
            type: 'rss',
            url: 'https://blocked.example.org.uk/feed.xml',
            title: 'Blocked WAF Feed',
            sourceCategory: 'society_page',
            localities: ['Bucknall'],
            disabled: true,
            disabledReason: 'HTTP 403 WAF',
          },
        ],
      })
    );
    fs.writeFileSync(
      existingPath,
      JSON.stringify({
        leads: [
          {
            id: 'existing_1',
            sourceUrl: 'https://example-heritage.org.uk/already-cataloged/',
          },
        ],
      })
    );

    const mockFetch = vi.fn(async (url: string) => {
      if (url.includes('feed.xml')) {
        return new Response(
          `<?xml version="1.0"?><rss><channel>
            <item>
              <title>Bucknall Wharf Duplicate</title>
              <link>https://example-heritage.org.uk/bucknall-wharf?utm_source=rss</link>
              <description>Caldon Canal wharf at Bucknall in 1850.</description>
            </item>
            <item>
              <title>Already Cataloged Article</title>
              <link>https://example-heritage.org.uk/already-cataloged</link>
              <description>Bucknall colliery railway notes.</description>
            </item>
          </channel></rss>`,
          { status: 200, headers: { 'content-type': 'application/xml' } }
        );
      }
      return new Response(
        '<html><head><title>Bucknall Wharf</title></head><body><p>Caldon Canal wharf served Bucknall collieries from 1778.</p></body></html>',
        { status: 200, headers: { 'content-type': 'text/html' } }
      );
    });

    const report = await runSecondaryHarvester(['--dedupe-existing'], {
      seedsPath,
      existingLeadsPath: existingPath,
      cacheDir: path.join(tmpDir, 'cache'),
      fetchImpl: mockFetch,
      silent: true,
    });

    // Disabled seed was skipped, duplicate canonical URL was removed, and existing lead was skipped
    expect(report.seedCount).toBe(2);
    expect(report.leadDuplicatesRemoved).toBe(1);
    expect(report.existingDuplicatesSkipped).toBe(1);
    expect(report.leads).toHaveLength(1);
    expect(report.leads[0].sourceUrl).toBe('https://example-heritage.org.uk/bucknall-wharf');
  });

  it('tracks Wave 89 promotions (#12), disabled/updated seeds (#14), and 190-lead / 13-RSS-feed Wave 6 expansion (#15)', () => {
    const leadsData = JSON.parse(
      fs.readFileSync(path.join(REPO_ROOT, 'src', 'data', 'secondaryLeads.json'), 'utf8')
    );
    const seedsData = JSON.parse(
      fs.readFileSync(path.join(REPO_ROOT, 'scripts', 'research', 'secondary-seeds.json'), 'utf8')
    );

    // Wave 91 pruned 14 already-promoted leads from 190 -> 176; Sync #27 added 5 (181); Sync #28 added 13 (194);
    // Gazette Trent Terrace / Leek Road sweep added 5 (199); Sync #30 & #31 added 5 (204); Syncs #33-#38 added 3 (207);
    // Migrated 1 out-of-area Trent Terrace homonym lead to archivalRecords.json excludedHomonyms (206) and added 4 verified Wave 7 NSRSG leads (210 total)
    expect(leadsData.leads.length).toBeGreaterThanOrEqual(210);
    expect(new Set(leadsData.leads.map((l: { id: string }) => l.id)).size).toBe(
      leadsData.leads.length
    );
    const rssSeeds = seedsData.seeds.filter((s: { type: string }) => s.type === 'rss');
    expect(rssSeeds.length).toBeGreaterThanOrEqual(16);

    // #12: 8 promoted links and 7 quarantined unverified leads
    const byId = new Map<string, { verificationStatus: string; promotedRecordId: string | null }>(
      leadsData.leads.map(
        (l: { id: string; verificationStatus: string; promotedRecordId: string | null }) => [
          l.id,
          l,
        ]
      )
    );
    const expectedPromotions: Record<string, string> = {
      lead_red_haired_stokie_ivy_house_trough: 'w63_bucknall_inns_trades_gazette_sro',
      lead_bucknall_online_past_present: 'w63_bucknall_inns_trades_gazette_sro',
      lead_potteries_streets_bucknall: 'w63_bucknall_inns_trades_gazette_sro',
      lead_cuct_caldon_chronology: 'w63_caldon_canal_act_bridges_stanley',
      lead_bbc_stoke_caldon_canal_breach: 'w63_caldon_canal_act_bridges_stanley',
      lead_bbc_stoke_caldon_bridge_2011: 'w63_caldon_canal_act_bridges_stanley',
      lead_potteries_walk_abbey_rushton: 'w63_hulton_abbey_rushton_grange_primary',
      lead_workhouses_stoke_upon_trent: 'w69_track_c_poor_law_board_of_health_1834_1912',
      lead_hagger_1998_de_verdun_thesis_bucknall:
        'rec-medieval-domesday-de-verdun-audley-1086-1255',
    };
    for (const [id, recordId] of Object.entries(expectedPromotions)) {
      const lead = byId.get(id);
      expect(lead?.verificationStatus).toBe('promoted');
      expect(lead?.promotedRecordId).toBe(recordId);
    }
    for (const quarantinedId of [
      'lead_cuct_cargo_boats',
      'lead_potteries_streets_sneyd_green',
      'lead_potteries_streets_norton',
      'lead_fred_hughes_rushton_monks_route',
      'lead_fred_hughes_ash_jack_hayes_milton',
      'lead_bham_cadbury_xms489_7a_1293_buckenhale',
    ]) {
      const lead = byId.get(quarantinedId);
      expect(lead?.verificationStatus).toBe('unverified');
      expect(lead?.promotedRecordId).toBeNull();
    }

    // #14: updated/disabled seed config
    const seedById = new Map<string, { url: string; disabled?: boolean; disabledReason?: string }>(
      seedsData.seeds.map(
        (s: { id: string; url: string; disabled?: boolean; disabledReason?: string }) => [s.id, s]
      )
    );
    expect(seedById.get('red_haired_stokie_rss')?.url).toBe(
      'https://www.theredhairedstokie.co.uk/rss/'
    );
    expect(seedById.get('nmrs_rss')?.disabled).toBe(true);
    expect(seedById.get('nsrsg_chronology')?.disabled).toBe(true);

    // Newly disabled rate-limited / empty seeds and normalized canonical URLs
    for (const disabledId of [
      'wave6_nsrsg_signal_cabins_1919',
      'seed_rss_etruria_industrial_museum',
      'seed_rss_foxfield_railway',
    ]) {
      const seed = seedById.get(disabledId);
      expect(seed?.disabled).toBe(true);
      expect(typeof seed?.disabledReason).toBe('string');
      expect((seed?.disabledReason ?? '').length).toBeGreaterThan(0);
    }
    expect(seedById.get('caldon_uttoxeter_canal_trust')?.url).toBe('https://cuct.org.uk/');
    expect(seedById.get('caldon_uttoxeter_canal_chronology')?.url).toBe(
      'https://cuct.org.uk/caldon/chronology'
    );
    expect(seedById.get('seed_rss_iwa')?.url).toBe('https://waterways.org.uk/feed');
    expect(seedById.get('seed_rss_industrial_archaeology')?.url).toBe(
      'https://industrial-archaeology.org/feed/'
    );
    expect(seedById.get('seed_rss_apedale_heritage')?.url).toBe('https://www.apedale.co.uk/feed/');
    expect(seedById.get('seed_rss_foxfield_railway')?.url).toBe(
      'https://foxfieldrailway.co.uk/feed/'
    );

    const enabledByDefault = seedsData.seeds.filter((s: { disabled?: boolean }) => !s.disabled);
    expect(
      enabledByDefault.some((s: { id: string }) => s.id === 'wave6_nsrsg_signal_cabins_1919')
    ).toBe(false);
    expect(
      enabledByDefault.some((s: { id: string }) => s.id === 'seed_rss_etruria_industrial_museum')
    ).toBe(false);
    expect(enabledByDefault.some((s: { id: string }) => s.id === 'seed_rss_foxfield_railway')).toBe(
      false
    );
  });
});
