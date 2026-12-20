/**
 * Curated exemption registry for source archiving.
 *
 * An exemption is data, not silence: hosts or individual sources that the
 * Wayback Machine cannot or should not capture (paywalled, login-only,
 * machine-only endpoints) are listed here with a written reason, and
 * `check:citations` refuses any `exempt` entry that is not backed by this file.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
export const EXEMPTIONS_PATH = path.join(ROOT, 'scripts', 'source-archive-exemptions.json');
export const NO_URL_EXEMPTION_REASON = 'Offline archive; no URL to snapshot';

/**
 * Reads the curated exemption registry.
 *
 * @param {string} [exemptionsPath]
 * @returns {{ hosts: Array<{ host: string, reason: string }>, sources: Array<{ id: string, reason: string }> }}
 */
export function loadExemptions(exemptionsPath = EXEMPTIONS_PATH) {
  if (!fs.existsSync(exemptionsPath)) return { hosts: [], sources: [] };
  const parsed = JSON.parse(fs.readFileSync(exemptionsPath, 'utf8'));
  const hosts = Array.isArray(parsed?.hosts)
    ? parsed.hosts
        .filter((entry) => entry && typeof entry.host === 'string' && entry.reason)
        .map((entry) => ({ host: String(entry.host).toLowerCase(), reason: String(entry.reason) }))
    : [];
  const sources = Array.isArray(parsed?.sources)
    ? parsed.sources
        .filter((entry) => entry && typeof entry.id === 'string' && entry.reason)
        .map((entry) => ({ id: String(entry.id), reason: String(entry.reason) }))
    : [];
  return { hosts, sources };
}

/**
 * Finds the curated exemption covering a source, if any. Host entries match
 * the host itself and every subdomain.
 *
 * @param {{ id: string, url?: string | null }} entry
 * @param {{ hosts: Array<{ host: string, reason: string }>, sources: Array<{ id: string, reason: string }> }} exemptions
 * @returns {{ reason: string } | null}
 */
export function findExemption(entry, exemptions) {
  const byId = exemptions.sources.find((item) => item.id === entry.id);
  if (byId) return { reason: byId.reason };
  if (!entry.url) return null;
  let hostname;
  try {
    hostname = new URL(entry.url).hostname.toLowerCase();
  } catch {
    return null;
  }
  const byHost = exemptions.hosts.find(
    (item) => hostname === item.host || hostname.endsWith(`.${item.host}`)
  );
  return byHost ? { reason: byHost.reason } : null;
}
