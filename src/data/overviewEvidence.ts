import imageManifest from './imageManifest.json';

export interface OverviewEvidenceStub {
  file: string;
  caption: string;
  archiveRef?: string;
}

interface ManifestStubEntry {
  file: string;
  caption: string;
  archiveRef?: string;
}

const MANIFEST_BY_FILE = new Map<string, ManifestStubEntry>(
  (imageManifest as ManifestStubEntry[]).map((entry) => [entry.file, entry])
);

function buildOverviewStubs(files: readonly string[]): OverviewEvidenceStub[] {
  return files.map((file) => {
    const match = MANIFEST_BY_FILE.get(file);
    if (!match) {
      throw new Error(
        `[overviewEvidence] Missing required plate "${file}" in src/data/imageManifest.json`
      );
    }
    return match.archiveRef
      ? { file: match.file, caption: match.caption, archiveRef: match.archiveRef }
      : { file: match.file, caption: match.caption };
  });
}

/**
 * Lightweight Overview-only plate stubs derived directly from src/data/imageManifest.json.
 * Full GalleryItem metadata and WebP variants load on demand when a pill is clicked.
 */
export const OVERVIEW_EVIDENCE_STUBS: Record<
  'audit_numbering' | 'audit_os_sheet' | 'audit_terrace_bays' | 'geology_mining',
  OverviewEvidenceStub[]
> = {
  audit_numbering: buildOverviewStubs([
    'ia_1913_john_bull_16_trent_terrace.png',
    'ia_1914_john_bull_41_trent_terrace.png',
    'ia_1925_ceramic_society_38_trent_terrace.png',
    'michelin_1938_mayor_timmis.png',
  ]),
  audit_os_sheet: buildOverviewStubs([
    'tna_ir132_6_bucknall.png',
    'potteries_1940_os_abbey_hulton.png',
  ]),
  audit_terrace_bays: buildOverviewStubs(['osm_terrace_blocks_zoom.png', 'epc_962_leek_road.png']),
  geology_mining: buildOverviewStubs([
    'bgs_geology_st1_6at.png',
    'coal_mine_entries_2026.png',
    'coal_shallow_workings_2026.png',
  ]),
};
