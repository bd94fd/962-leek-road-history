import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonicalizeUrl } from './lib/canonical-url.mjs';
import {
  FIRECRAWL_MAX_CONCURRENCY,
  createCircuitBreaker,
  fetchWithGuard,
  mapWithFirecrawlConcurrency,
} from './lib/firecrawl-guard.mjs';
import { DISALLOWED_DOMAINS } from './lib/ingestion-gate.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const DOSSIER_PATH = path.join(ROOT, 'docs', '962_leek_road_dossier.md');
const OVERVIEW_DATA_PATH = path.join(ROOT, 'src', 'data', 'overviewData.ts');
const SOURCES_PATH = path.join(ROOT, 'src', 'data', 'sources.ts');
const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'imageManifest.json');
const ARCHIVAL_RECORDS_PATH = path.join(ROOT, 'src', 'data', 'archivalRecords.json');
const APP_PATH = path.join(ROOT, 'src', 'App.tsx');
const INDEX_HTML_PATH = path.join(ROOT, 'index.html');
export const ALLOWLIST_PATH = path.join(ROOT, 'scripts', 'link-allowlist.json');

export const CHECK_LINKS_CONCURRENCY = FIRECRAWL_MAX_CONCURRENCY;
const REQUEST_TIMEOUT_MS = 10_000;
const TNA_DETAILS_REGEX = /^https:\/\/discovery\.nationalarchives\.gov\.uk\/details\/r\/([A-Za-z0-9-]+)\/?$/;
const TNA_RATE_LIMIT_DELAY_MS = 250;

export function loadAllowlistDomains(allowlistPath = ALLOWLIST_PATH) {
  const raw = fs.readFileSync(allowlistPath, 'utf8');
  const parsed = JSON.parse(raw);
  if (!parsed || !Array.isArray(parsed.domains)) {
    throw new Error('Expected { "domains": [...] }');
  }
  return parsed.domains.map((d) => ({
    domain: String(d.domain).toLowerCase(),
    reason: String(d.reason || 'Allowlisted'),
  }));
}

export function findAllowlistMatch(hostname, allowlistDomains) {
  const lower = String(hostname ?? '').toLowerCase();
  return allowlistDomains.find(
    (entry) => lower === entry.domain || lower.endsWith(`.${entry.domain}`)
  );
}

/**
 * Deduplicates extracted link items by canonical URL so trailing-slash,
 * default-port, fragment, and tracking-parameter variants collapse into one entry.
 *
 * @template T
 * @param {Iterable<T & { url: string }>} links
 * @returns {Map<string, T & { url: string, canonicalUrl: string }>}
 */
export function buildUniqueLinksMap(links) {
  const uniqueByUrl = new Map();
  for (const item of links) {
    let canonical;
    try {
      canonical = canonicalizeUrl(item.url);
    } catch {
      canonical = String(item.url).trim();
    }
    if (!uniqueByUrl.has(canonical)) {
      uniqueByUrl.set(canonical, { ...item, canonicalUrl: canonical });
    }
  }
  return uniqueByUrl;
}

/**
 * Extracts and validates all external URLs from repository sources.
 */
export function collectRepoExternalLinks(rootDir = ROOT) {
  const dossierPath = path.join(rootDir, 'docs', '962_leek_road_dossier.md');
  const overviewDataPath = path.join(rootDir, 'src', 'data', 'overviewData.ts');
  const sourcesPath = path.join(rootDir, 'src', 'data', 'sources.ts');
  const manifestPath = path.join(rootDir, 'src', 'data', 'imageManifest.json');
  const archivalRecordsPath = path.join(rootDir, 'src', 'data', 'archivalRecords.json');
  const appPath = path.join(rootDir, 'src', 'App.tsx');
  const indexHtmlPath = path.join(rootDir, 'index.html');

  const errors = [];
  const externalLinks = [];
  const sourceArchiveRefsByUrl = new Map();

  function addError(message) {
    errors.push(message);
  }

  function validateExternalUrl(rawUrl, location) {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      addError(`${location}: empty URL`);
      return;
    }
    if (/\s/.test(trimmed)) {
      addError(`${location}: URL contains whitespace: "${trimmed}"`);
      return;
    }
    let parsed;
    try {
      parsed = new URL(trimmed);
    } catch {
      addError(`${location}: malformed URL "${trimmed}"`);
      return;
    }
    if (parsed.protocol !== 'https:') {
      addError(`${location}: external URL must use https: scheme (got "${parsed.protocol}"): ${trimmed}`);
      return;
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      addError(`${location}: invalid hostname in URL "${trimmed}"`);
      return;
    }
    const hostname = parsed.hostname.toLowerCase();
    for (const blocked of DISALLOWED_DOMAINS) {
      if (hostname === blocked || hostname.endsWith(`.${blocked}`)) {
        addError(`${location}: disallowed secondary source domain "${blocked}" in URL "${trimmed}"`);
        return;
      }
    }
    externalLinks.push({ url: trimmed, hostname, location });
  }

  // 1. Parse docs/962_leek_road_dossier.md
  let dossierUrlCount = 0;
  if (!fs.existsSync(dossierPath)) {
    addError('Missing docs/962_leek_road_dossier.md');
  } else {
    const content = fs.readFileSync(dossierPath, 'utf8');
    const lines = content.split(/\r?\n/);

    lines.forEach((line, idx) => {
      const lineNum = idx + 1;
      const loc = `docs/962_leek_road_dossier.md:${lineNum}`;

      // Match markdown links [text](dest), supporting balanced parentheses inside URLs
      const mdLinkRegex = /(?<!!)\[([^\]]*)\]\(((?:[^()\\]|\\.|(?:\([^()]*\)))*)\)/g;
      let match;
      while ((match = mdLinkRegex.exec(line)) !== null) {
        const label = match[1].trim();
        const dest = match[2].trim();

        if (!label) {
          addError(`${loc}: markdown link has empty label for destination "${dest}"`);
        }
        if (!dest) {
          addError(`${loc}: markdown link "[${label}]()" has empty destination`);
          continue;
        }

        if (dest.startsWith('#') || dest.startsWith('./') || dest.startsWith('../') || dest.startsWith('/')) {
          continue;
        }

        dossierUrlCount += 1;
        validateExternalUrl(dest, loc);
      }

      const withoutMdLinks = line.replace(/!?\[[^\]]*\]\([^)]*\)/g, '');
      const bareUrlRegex = /\bhttps?:\/\/[^\s)>"'`]+/gi;
      while ((match = bareUrlRegex.exec(withoutMdLinks)) !== null) {
        dossierUrlCount += 1;
        validateExternalUrl(match[0], loc);
      }
    });
  }

  // 2. Parse src/data/overviewData.ts (VIDEOS) and src/data/archivalRecords.json
  let videoUrlCount = 0;
  let checklistRefCount = 0;
  if (!fs.existsSync(overviewDataPath)) {
    addError('Missing src/data/overviewData.ts');
  } else {
    const content = fs.readFileSync(overviewDataPath, 'utf8');
    const videosMatch = content.match(/export const VIDEOS:\s*VideoLink\[\]\s*=\s*\[([\s\S]*?)\];/);
    if (!videosMatch) {
      addError('src/data/overviewData.ts: could not locate VIDEOS array');
    } else {
      const videosBlock = videosMatch[1];
      const urlPropRegex = /\burl\s*:\s*['"`]([^'"`]*)['"`]/g;
      let match;
      while ((match = urlPropRegex.exec(videosBlock)) !== null) {
        videoUrlCount += 1;
        validateExternalUrl(match[1], `src/data/overviewData.ts (VIDEOS[${videoUrlCount - 1}])`);
      }
      if (videoUrlCount === 0) {
        addError('src/data/overviewData.ts: VIDEOS array contains no url entries');
      }
    }
  }

  if (!fs.existsSync(archivalRecordsPath)) {
    addError('Missing src/data/archivalRecords.json');
  } else {
    try {
      const dataset = JSON.parse(fs.readFileSync(archivalRecordsPath, 'utf8'));
      const archives = Array.isArray(dataset.archives) ? dataset.archives : [];
      archives.forEach((item, idx) => {
        checklistRefCount += 1;
        const refValue = String(item?.archiveReference ?? '').trim();
        if (!refValue) {
          addError(`src/data/archivalRecords.json (archives[${idx}]): empty archiveReference string`);
        }
        if (item?.sourceUrl) {
          validateExternalUrl(item.sourceUrl, `src/data/archivalRecords.json (archives[${idx}].sourceUrl)`);
        }
      });
      if (checklistRefCount === 0) {
        addError('src/data/archivalRecords.json: archives array contains no reference entries');
      }
      const transcriptions = Array.isArray(dataset.transcriptions) ? dataset.transcriptions : [];
      transcriptions.forEach((rec, idx) => {
        if (rec?.sourceUrl) {
          validateExternalUrl(rec.sourceUrl, `src/data/archivalRecords.json (transcriptions[${idx}].sourceUrl)`);
        }
      });
      const followUps = Array.isArray(dataset.followUpTasks) ? dataset.followUpTasks : [];
      followUps.forEach((task, idx) => {
        if (task?.sourceUrl) {
          validateExternalUrl(task.sourceUrl, `src/data/archivalRecords.json (followUpTasks[${idx}].sourceUrl)`);
        }
      });
    } catch (err) {
      addError(`Failed to parse src/data/archivalRecords.json: ${err.message}`);
    }
  }

  // 3. Parse src/data/sources.ts for external URLs
  let sourceUrlCount = 0;
  if (!fs.existsSync(sourcesPath)) {
    addError('Missing src/data/sources.ts');
  } else {
    const content = fs.readFileSync(sourcesPath, 'utf8');
    const lines = content.split(/\r?\n/);
    const urlPropRegex = /\burl\s*:\s*['"`]([^'"`]*)['"`]/g;
    lines.forEach((line, idx) => {
      let match;
      while ((match = urlPropRegex.exec(line)) !== null) {
        sourceUrlCount += 1;
        validateExternalUrl(match[1], `src/data/sources.ts:${idx + 1}`);
      }
    });

    const blocks = content.split(/\n  (?=[a-z0-9_]+:\s*\{)/);
    for (const block of blocks.slice(1)) {
      const urlMatch = block.match(/\burl\s*:\s*['"]([^'"]+)['"]/);
      const refMatch = block.match(/\barchiveRef\s*:\s*['"]([^'"]+)['"]/);
      if (urlMatch && refMatch) {
        const urlKey = urlMatch[1].trim();
        const existing = sourceArchiveRefsByUrl.get(urlKey) ?? [];
        existing.push(refMatch[1].trim());
        sourceArchiveRefsByUrl.set(urlKey, existing);
      }
    }
  }

  // 4. Parse src/data/imageManifest.json for sourceUrl and licenseUrl
  let manifestUrlCount = 0;
  if (!fs.existsSync(manifestPath)) {
    addError('Missing src/data/imageManifest.json');
  } else {
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      if (Array.isArray(manifest)) {
        manifest.forEach((entry, idx) => {
          if (entry?.sourceUrl) {
            manifestUrlCount += 1;
            validateExternalUrl(entry.sourceUrl, `src/data/imageManifest.json[${idx}].sourceUrl`);
          }
          if (entry?.licenseUrl) {
            manifestUrlCount += 1;
            validateExternalUrl(entry.licenseUrl, `src/data/imageManifest.json[${idx}].licenseUrl`);
          }
        });
      }
    } catch (err) {
      addError(`Failed to parse src/data/imageManifest.json: ${err.message}`);
    }
  }

  // 5. Parse src/App.tsx for external links
  if (!fs.existsSync(appPath)) {
    addError('Missing src/App.tsx');
  } else {
    const content = fs.readFileSync(appPath, 'utf8');
    const lines = content.split(/\r?\n/);
    const literalUrlRegex = /\bhttps?:\/\/[^\s'"`<>)]+/gi;
    lines.forEach((line, idx) => {
      let match;
      while ((match = literalUrlRegex.exec(line)) !== null) {
        validateExternalUrl(match[0], `src/App.tsx:${idx + 1}`);
      }
    });
  }

  // 6. Parse index.html for any external <link href="...">
  let indexHtmlUrlCount = 0;
  if (!fs.existsSync(indexHtmlPath)) {
    addError('Missing index.html');
  } else {
    const content = fs.readFileSync(indexHtmlPath, 'utf8');
    const linkHrefRegex = /<link\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>/gi;
    let match;
    while ((match = linkHrefRegex.exec(content)) !== null) {
      const href = match[1].trim();
      if (/^https?:\/\//i.test(href) || href.startsWith('//')) {
        indexHtmlUrlCount += 1;
        validateExternalUrl(href, 'index.html');
      }
    }
  }

  return {
    errors,
    externalLinks,
    sourceArchiveRefsByUrl,
    counts: {
      dossierUrlCount,
      sourceUrlCount,
      manifestUrlCount,
      videoUrlCount,
      indexHtmlUrlCount,
      checklistRefCount,
    },
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function citableRefMatchesArchiveRef(citableReference, archiveRef) {
  const norm = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim();
  const c = norm(citableReference);
  const a = norm(archiveRef);
  if (!c) return false;
  if (a.includes(c)) return true;
  const parts = c.split('/');
  if (parts.length >= 3) {
    const seriesPrefix = parts.slice(0, -1).join('/');
    const leaf = parts[parts.length - 1];
    if (a.includes(seriesPrefix) && a.includes(`/${leaf}`)) {
      return true;
    }
  }
  return false;
}

async function probeTnaDiscoveryUrl(item, recordId, sourceArchiveRefsByUrl, circuitBreaker) {
  const apiUrl = `https://discovery.nationalarchives.gov.uk/API/records/v1/details/${recordId}`;
  const headers = {
    'user-agent': '962-leek-road-history-link-checker/1.0 (+https://github.com/bd94fd/962-leek-road-history)',
    accept: 'application/json',
  };
  try {
    const res = await fetchWithGuard(
      apiUrl,
      { method: 'GET', redirect: 'follow', headers },
      { timeoutMs: REQUEST_TIMEOUT_MS, maxRetries: 2, circuitBreaker }
    );
    if (!res.ok) {
      return { ok: false, status: res.status, error: `TNA API HTTP ${res.status} (${apiUrl})` };
    }
    const data = await res.json();
    const citableRef = String(data?.citableReference || '').trim();
    if (!citableRef) {
      return { ok: false, status: res.status, error: `TNA API returned empty citableReference for ${recordId}` };
    }
    const declaredRefs = sourceArchiveRefsByUrl.get(item.url) ?? [];
    for (const declared of declaredRefs) {
      if (!citableRefMatchesArchiveRef(citableRef, declared)) {
        return {
          ok: false,
          status: res.status,
          error: `TNA Discovery ${recordId} citableReference "${citableRef}" does not match declared archiveRef "${declared}"`,
        };
      }
    }
    return { ok: true, status: res.status };
  } catch (err) {
    return { ok: false, status: 0, error: `TNA API error: ${err.message}` };
  }
}

async function probeUrl(url, circuitBreaker) {
  const headers = {
    'user-agent': '962-leek-road-history-link-checker/1.0 (+https://github.com/bd94fd/962-leek-road-history)',
    accept: 'text/html,application/xhtml+xml,*/*;q=0.8',
  };

  try {
    const headRes = await fetchWithGuard(
      url,
      { method: 'HEAD', redirect: 'follow', headers },
      { timeoutMs: REQUEST_TIMEOUT_MS, maxRetries: 2, circuitBreaker }
    );
    if (headRes.ok) {
      return { ok: true, status: headRes.status };
    }
    if (![403, 405, 501].includes(headRes.status)) {
      const getRes = await fetchWithGuard(
        url,
        { method: 'GET', redirect: 'follow', headers },
        { timeoutMs: REQUEST_TIMEOUT_MS, maxRetries: 2, circuitBreaker }
      );
      return { ok: getRes.ok, status: getRes.status };
    }
  } catch (err) {
    if (err?.code === 'HTTP_402' || err?.code === 'CIRCUIT_OPEN') {
      throw err;
    }
    // Fall through to GET
  }

  try {
    const getRes = await fetchWithGuard(
      url,
      { method: 'GET', redirect: 'follow', headers },
      { timeoutMs: REQUEST_TIMEOUT_MS, maxRetries: 2, circuitBreaker }
    );
    return { ok: getRes.ok, status: getRes.status };
  } catch (err) {
    if (err?.code === 'HTTP_402' || err?.code === 'CIRCUIT_OPEN') {
      throw err;
    }
    return { ok: false, status: 0, error: err.message };
  }
}

async function runCli() {
  const liveMode = process.argv.includes('--live');
  const { errors, externalLinks, sourceArchiveRefsByUrl, counts } = collectRepoExternalLinks(ROOT);

  if (errors.length > 0) {
    console.error(`Link verification failed with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `Offline link check passed: ${counts.dossierUrlCount} dossier URL(s), ${counts.sourceUrlCount} sources.ts URL(s), ${counts.manifestUrlCount} manifest URL(s), ${counts.videoUrlCount} VIDEOS URL(s), ${counts.indexHtmlUrlCount} index.html URL(s), and ${counts.checklistRefCount} CHECKLIST reference(s) verified.`
  );

  if (!liveMode) {
    process.exit(0);
  }

  let allowlistDomains = [];
  try {
    allowlistDomains = loadAllowlistDomains(ALLOWLIST_PATH);
  } catch (err) {
    console.error(`Failed to load scripts/link-allowlist.json: ${err.message}`);
    process.exit(1);
  }

  const uniqueByUrl = buildUniqueLinksMap(externalLinks);

  const toCheck = [];
  const skipped = [];
  for (const item of uniqueByUrl.values()) {
    const match = findAllowlistMatch(item.hostname, allowlistDomains);
    if (match) {
      skipped.push({ ...item, reason: match.reason });
    } else {
      toCheck.push(item);
    }
  }

  const tnaToCheck = [];
  const standardToCheck = [];
  for (const item of toCheck) {
    const tnaMatch = item.url.match(TNA_DETAILS_REGEX);
    if (tnaMatch) {
      tnaToCheck.push({ item, recordId: tnaMatch[1] });
    } else {
      standardToCheck.push(item);
    }
  }

  const circuitBreaker = createCircuitBreaker();
  const passed = [];
  const failed = [];

  const standardResults = await mapWithFirecrawlConcurrency(
    standardToCheck,
    CHECK_LINKS_CONCURRENCY,
    async (item) => {
      const result = await probeUrl(item.canonicalUrl ?? item.url, circuitBreaker);
      return { item, result };
    }
  );

  for (const { item, result } of standardResults) {
    if (result.ok) {
      passed.push({ ...item, status: result.status });
    } else {
      failed.push({ ...item, status: result.status, error: result.error });
    }
  }

  // Validate TNA Discovery records sequentially with polite rate limiting
  for (let i = 0; i < tnaToCheck.length; i += 1) {
    const { item, recordId } = tnaToCheck[i];
    if (i > 0) {
      await sleep(TNA_RATE_LIMIT_DELAY_MS);
    }
    const result = await probeTnaDiscoveryUrl(item, recordId, sourceArchiveRefsByUrl, circuitBreaker);
    if (result.ok) {
      passed.push({ ...item, status: result.status });
    } else {
      failed.push({ ...item, status: result.status, error: result.error });
    }
  }

  console.log(
    `Live link check summary: ${passed.length} passed, ${skipped.length} skipped (allowlisted), ${failed.length} failed (out of ${uniqueByUrl.size} unique URLs).`
  );

  if (failed.length > 0) {
    console.error('Failed URLs:');
    for (const item of failed) {
      const detail = item.error ? item.error : `HTTP ${item.status}`;
      console.error(`  - [${detail}] ${item.url} (${item.location})`);
    }
    process.exit(1);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  runCli().catch((err) => {
    console.error(`Link check failed: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  });
}
