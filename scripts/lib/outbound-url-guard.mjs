/**
 * Shared outbound URL and redirect SSRF guard (CWE-918).
 *
 * Enforces:
 *  - http: and https: schemes only
 *  - No embedded username/password credentials
 *  - Rejection of literal and DNS-resolved loopback, RFC1918 private,
 *    link-local / cloud metadata, CGNAT, multicast, reserved, and
 *    IPv4-mapped IPv6 (::ffff:0:0/96) addresses
 *  - Fail-closed DNS resolution via injectable `lookup`
 */
import dns from 'node:dns/promises';
import net from 'node:net';

export const DEFAULT_MAX_REDIRECTS = 5;
export const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);
const BLOCKED_HOSTNAMES = new Set(['localhost', 'localhost.localdomain', 'ip6-localhost']);
const BLOCKED_HOSTNAME_SUFFIXES = ['.localhost', '.local', '.internal'];

export class OutboundUrlError extends Error {
  constructor(message, { code = 'OUTBOUND_URL_BLOCKED', url = null } = {}) {
    super(message);
    this.name = 'OutboundUrlError';
    this.code = code;
    this.url = url;
  }
}

function parseIpv4Octets(ip) {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  const octets = [];
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const num = Number(part);
    if (!Number.isInteger(num) || num < 0 || num > 255) return null;
    octets.push(num);
  }
  return octets;
}

function isPrivateOrReservedIpv4(ip) {
  const octets = parseIpv4Octets(ip);
  if (!octets) return true;
  const [a, b, c] = octets;

  // 0.0.0.0/8 ("this network")
  if (a === 0) return true;
  // 10.0.0.0/8 (RFC1918 private)
  if (a === 10) return true;
  // 100.64.0.0/10 (RFC6598 CGNAT)
  if (a === 100 && b >= 64 && b <= 127) return true;
  // 127.0.0.0/8 (loopback)
  if (a === 127) return true;
  // 169.254.0.0/16 (link-local & cloud metadata)
  if (a === 169 && b === 254) return true;
  // 172.16.0.0/12 (RFC1918 private)
  if (a === 172 && b >= 16 && b <= 31) return true;
  // 192.0.0.0/24 (IETF protocol assignments)
  if (a === 192 && b === 0 && c === 0) return true;
  // 192.0.2.0/24 (TEST-NET-1)
  if (a === 192 && b === 0 && c === 2) return true;
  // 192.168.0.0/16 (RFC1918 private)
  if (a === 192 && b === 168) return true;
  // 198.18.0.0/15 (benchmarking)
  if (a === 198 && (b === 18 || b === 19)) return true;
  // 198.51.100.0/24 (TEST-NET-2)
  if (a === 198 && b === 51 && c === 100) return true;
  // 203.0.113.0/24 (TEST-NET-3)
  if (a === 203 && b === 0 && c === 113) return true;
  // 224.0.0.0/4 (multicast) and 240.0.0.0/4 (reserved / broadcast)
  if (a >= 224) return true;

  return false;
}

function parseIpv6Groups(rawIp) {
  const withoutZone = rawIp.split('%')[0].toLowerCase();
  const doubleColonParts = withoutZone.split('::');
  if (doubleColonParts.length > 2) return null;

  const parseSide = (side) => {
    if (!side) return [];
    const tokens = side.split(':');
    const groups = [];
    for (let i = 0; i < tokens.length; i += 1) {
      const token = tokens[i];
      if (token.includes('.')) {
        if (i !== tokens.length - 1) return null;
        const octets = parseIpv4Octets(token);
        if (!octets) return null;
        groups.push((octets[0] << 8) | octets[1]);
        groups.push((octets[2] << 8) | octets[3]);
      } else {
        if (!/^[0-9a-f]{1,4}$/.test(token)) return null;
        groups.push(Number.parseInt(token, 16));
      }
    }
    return groups;
  };

  if (doubleColonParts.length === 1) {
    const groups = parseSide(doubleColonParts[0]);
    return groups && groups.length === 8 ? groups : null;
  }

  const left = parseSide(doubleColonParts[0]);
  const right = parseSide(doubleColonParts[1]);
  if (!left || !right) return null;
  const missing = 8 - (left.length + right.length);
  if (missing < 1) return null;
  return [...left, ...new Array(missing).fill(0), ...right];
}

function isPrivateOrReservedIpv6(ip) {
  const groups = parseIpv6Groups(ip);
  if (!groups) return true;
  const [g0, g1, g2, g3, g4, g5, g6, g7] = groups;

  // :: (unspecified)
  if (groups.every((g) => g === 0)) return true;
  // ::1 (loopback)
  if (
    g0 === 0 &&
    g1 === 0 &&
    g2 === 0 &&
    g3 === 0 &&
    g4 === 0 &&
    g5 === 0 &&
    g6 === 0 &&
    g7 === 1
  ) {
    return true;
  }
  // ::ffff:0:0/96 (IPv4-mapped IPv6 — block entire range)
  if (g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0xffff) {
    return true;
  }
  // ::ffff:0:0:0/96 (IPv4-translated) and 64:ff9b::/96 (NAT64)
  if (g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0xffff && g5 === 0) {
    return true;
  }
  if (g0 === 0x0064 && g1 === 0xff9b && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0) {
    return true;
  }
  // 100::/64 (discard-only)
  if (g0 === 0x0100 && g1 === 0 && g2 === 0 && g3 === 0) return true;
  // 2001:db8::/32 (documentation)
  if (g0 === 0x2001 && g1 === 0x0db8) return true;
  // fc00::/7 (unique local address / ULA)
  if ((g0 & 0xfe00) === 0xfc00) return true;
  // fe80::/10 (link-local)
  if ((g0 & 0xffc0) === 0xfe80) return true;
  // fec0::/10 (deprecated site-local)
  if ((g0 & 0xffc0) === 0xfec0) return true;
  // ff00::/8 (multicast)
  if ((g0 & 0xff00) === 0xff00) return true;

  return false;
}

/**
 * Returns true if the given IPv4 or IPv6 literal is non-public (loopback,
 * private, link-local, CGNAT, multicast, reserved, or IPv4-mapped IPv6).
 *
 * @param {string} rawIp
 * @returns {boolean}
 */
export function isPrivateOrReservedIp(rawIp) {
  if (typeof rawIp !== 'string' || !rawIp.trim()) return true;
  const cleaned = rawIp.trim().replace(/^\[/, '').replace(/\]$/, '').split('%')[0];
  const version = net.isIP(cleaned);
  if (version === 4) {
    return isPrivateOrReservedIpv4(cleaned);
  }
  if (version === 6) {
    return isPrivateOrReservedIpv6(cleaned);
  }
  return true;
}

function stripHostBracketsAndTrailingDot(hostname) {
  const lower = String(hostname || '')
    .trim()
    .toLowerCase();
  const unbracketed = lower.startsWith('[') && lower.endsWith(']') ? lower.slice(1, -1) : lower;
  return unbracketed.replace(/\.+$/, '');
}

/**
 * Synchronously validates an outbound URL's scheme, credentials, hostname,
 * literal IP range, and optional caller URL policy.
 *
 * @param {string} rawUrl
 * @param {{ validateUrl?: ((url: string, parsed: URL) => boolean | void) | null }} [options]
 * @returns {URL}
 */
export function validateOutboundUrlSyntax(rawUrl, { validateUrl = null } = {}) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    throw new OutboundUrlError('Invalid outbound URL: expected a non-empty string', {
      code: 'INVALID_URL',
    });
  }

  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new OutboundUrlError(`Malformed outbound URL "${rawUrl}"`, {
      code: 'INVALID_URL',
      url: rawUrl,
    });
  }

  const protocol = parsed.protocol.toLowerCase();
  if (!ALLOWED_PROTOCOLS.has(protocol)) {
    throw new OutboundUrlError(
      `Disallowed URL scheme "${parsed.protocol}": only http: and https: are permitted`,
      { code: 'DISALLOWED_SCHEME', url: parsed.toString() }
    );
  }

  if (parsed.username || parsed.password) {
    throw new OutboundUrlError(
      `Disallowed embedded credentials in URL "${parsed.origin}${parsed.pathname}"`,
      { code: 'EMBEDDED_CREDENTIALS', url: `${parsed.origin}${parsed.pathname}` }
    );
  }

  const host = stripHostBracketsAndTrailingDot(parsed.hostname);
  if (!host) {
    throw new OutboundUrlError(`Outbound URL is missing a hostname: "${rawUrl}"`, {
      code: 'INVALID_HOST',
      url: parsed.toString(),
    });
  }

  if (
    BLOCKED_HOSTNAMES.has(host) ||
    BLOCKED_HOSTNAME_SUFFIXES.some((suffix) => host.endsWith(suffix))
  ) {
    throw new OutboundUrlError(`Blocked non-public hostname "${host}"`, {
      code: 'PRIVATE_HOST',
      url: parsed.toString(),
    });
  }

  const ipVersion = net.isIP(host.split('%')[0]);
  if (ipVersion !== 0 && isPrivateOrReservedIp(host)) {
    throw new OutboundUrlError(`Blocked non-public IP address "${host}"`, {
      code: 'PRIVATE_IP',
      url: parsed.toString(),
    });
  }

  if (typeof validateUrl === 'function') {
    const verdict = validateUrl(parsed.toString(), parsed);
    if (verdict === false) {
      throw new OutboundUrlError(`Outbound URL rejected by host policy: "${parsed.toString()}"`, {
        code: 'DISALLOWED_HOST',
        url: parsed.toString(),
      });
    }
  }

  return parsed;
}

/**
 * Validates an outbound URL synchronously and (for non-literal hostnames)
 * resolves all DNS A/AAAA records via `lookup`, rejecting any non-public IP
 * or DNS resolution failure fail-closed.
 *
 * @param {string} rawUrl
 * @param {{
 *   lookup?: (hostname: string, options: { all: true, verbatim?: boolean }) => Promise<Array<{ address: string, family?: number } | string>>,
 *   skipDnsLookup?: boolean,
 *   validateUrl?: ((url: string, parsed: URL) => boolean | void) | null,
 * }} [options]
 * @returns {Promise<string>}
 */
export async function assertSafeOutboundUrl(
  rawUrl,
  { lookup = dns.lookup, skipDnsLookup = false, validateUrl = null } = {}
) {
  const parsed = validateOutboundUrlSyntax(rawUrl, { validateUrl });
  const host = stripHostBracketsAndTrailingDot(parsed.hostname);

  if (net.isIP(host.split('%')[0]) === 0 && !skipDnsLookup) {
    let records;
    try {
      records = await lookup(host, { all: true, verbatim: true });
    } catch (err) {
      throw new OutboundUrlError(
        `DNS resolution failed for "${host}": ${err instanceof Error ? err.message : String(err)}`,
        { code: 'DNS_LOOKUP_FAILED', url: parsed.toString() }
      );
    }

    const list = Array.isArray(records) ? records : records ? [records] : [];
    if (list.length === 0) {
      throw new OutboundUrlError(`DNS resolution returned no addresses for "${host}"`, {
        code: 'DNS_LOOKUP_EMPTY',
        url: parsed.toString(),
      });
    }

    for (const entry of list) {
      const address = typeof entry === 'string' ? entry : entry?.address;
      if (!address || isPrivateOrReservedIp(address)) {
        throw new OutboundUrlError(
          `Blocked hostname "${host}" resolving to non-public IP "${address ?? 'unknown'}"`,
          { code: 'PRIVATE_IP', url: parsed.toString() }
        );
      }
    }
  }

  return parsed.toString();
}
