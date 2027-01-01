# AGENTS.md — 962 Leek Road (formerly Trent Terrace) House History Archive

This file documents the local verification gate, pre-commit hooks, repair scripts, and cross-file archive invariants enforced by CI (`.github/workflows/ci.yml`).

## Runtime & Setup
- **Node.js:** Pin to Node.js 22 LTS (`>=22.18.0`, declared in `.nvmrc` and `package.json#engines`).
- **Install dependencies:** `npm ci` (or `npm install`, which automatically configures Husky git hooks via `npm run prepare`).

## Full Local CI Gate (100% Offline)
Run the full verification gate before opening or updating any pull request:

```bash
npm run verify
```

`npm run verify` executes every CI check once in sequence (mirroring `.github/workflows/ci.yml`):
1. `npm run validate:records` — Validate `src/data/archivalRecords.json` against `src/data/archivalRecords.schema.json` and provenance guardrails.
2. `npm run typecheck` — Strict TypeScript check (`tsc --noEmit`).
3. `npm run check` — Unified Biome lint, format, and import-order check (`biome check --error-on-warnings .`) across `src/`, `scripts/`, `scripts/research/`, `public/sw.js`, and `vite.config.ts` (matching Husky pre-commit; standalone `npm run lint`, `npm run format`, and `npm run format:check` remain available).
4. `npm run check:assets` — Validate `src/data/imageManifest.json` and parity across `public/images/`, `public/images/optimized/`, `src/data/imageVariants.json`, `src/data/heroVariant.json`, `src/data/heroManifest.json`, `src/data/exploreMedia.json`, `index.html`, `docs/962_leek_road_dossier.md`, `README.md`, and `DESIGN.md`.
5. `npm run check:links` — Offline HTTPS URL, markdown link, and checklist reference validation.
6. `npm run check:citations` — Offline proof that every source URL in `src/data/sources.ts` has a Wayback capture timestamp in `src/data/sourceArchives.json` or a curated exemption in `scripts/source-archive-exemptions.json`, that every stored timestamp is a valid 14-digit capture, and that the unverified backlog stays within its committed `pendingBudget`.
7. `npm run check:archive` — Validate `SourceId` references, forbidden domains, 41-bay terrace geometry, EPC/HMLR invariants, video parity, and `README.md` / `DESIGN.md` / `AGENTS.md` parity.
8. `npm run check:tokens` — Enforce Tailwind v4 `@theme` archival colour tokens and 3-tier elevation utilities across `src/` and `index.html`.
9. `npm run check:exports` — Statically verify that every runtime export in production `src/` modules has at least one non-test caller (preventing dead or test-only exports).
10. `npm run audit:story-craft` — Offline Story prose, readability, tonal variety, audio-alignment, archival film-matching, and photo deduplication QA gate (`scripts/audit-story-craft.py`, permanently locking the Expanded From-0 Craft standard — `8–20` paragraphs, `>= 450` body words, `FK <= 9.5`, zero catalogue-code dumping — and the `<= 1` inline photo per paragraph Cohesion Gate across all **71 Stories** using zero-dependency Python stdlib fallbacks when optional ML/image packages are absent).
11. `npm test` — Run the Vitest unit, security, export, and UI test suite (`npm run test:smoke` runs the curated fast `<App />` & Stories-first smoke test subset).
12. `npm run test:python` — Run all offline Python stdlib `unittest` suites (`scripts/test_generate_audio_tours.py`, `scripts/test_audit_story_craft.py`, and `scripts/test_build_story_research_index.py`).
13. `npm run export:hf-dataset` — Deterministically export all 31 normalized `.jsonl` splits, Dataset Card `README.md`, and `SHA256SUMS.txt` into `dist/hf-dataset/`.
14. `npm run verify:hf-dataset` — Verify `dist/hf-dataset/` offline (zero image/audio/PDF binaries, zero symlinks, zero 0-row `.jsonl` files, zero quarantined `secondaryLeads.json` IDs, exact allowlist parity, and valid SHA-256 digests).
15. `npm run build:bundle` — Run `node scripts/generate-storytelling-indexes.mjs --backlinks` followed by `vite build` and `node scripts/prerender-landing.mjs` (standalone `npm run build` also runs `validate:records` and `typecheck` first).
16. `npm run check:dist` — Verify production `dist/` output (`dist/index.html`, `dist/_headers`, `dist/sw.js`, `dist/manifest.webmanifest`, preload `imagesrcset` targets, non-empty `dist/images/optimized/`, and zero leaked raw `.png`/`.jpg`/`.jpeg` files in `dist/images/`).

## CI & Deployment Gates
- **Authoritative PR merge gate:** GitHub Actions **`Verify`** (`.github/workflows/ci.yml`) is the sole authoritative merge gate for pull requests into `main`. Once `npm run verify` passes locally and GitHub Actions `Verify` succeeds on the PR head commit, the PR is verified for merge.
- **External Cloudflare preview checks (`Workers Builds`):** Preview builds use the repo-tracked static asset config in `wrangler.jsonc` (`assets.directory: "./dist"`). If an external `Workers Builds` check fails opaquely with empty logs (`text: null`, `annotations_count: 0`) on a PR—especially on an already-merged PR whose `main` commit passes—treat it as an external preview infrastructure issue and **do not** trigger repair retries or follow-up fix loops. Production deployments run on `main` via `.github/workflows/deploy-cloudflare-pages.yml`.

## Pre-Commit & Pre-Push Hooks
- Husky (`.husky/pre-commit`) runs `npx --no-install lint-staged`, which runs `biome check --error-on-warnings --no-errors-on-unmatched` on staged `.ts`, `.tsx`, `.mjs`, `.js`, `.json`, and `.css` files.
- Husky (`.husky/pre-push`) blocks any direct push targeting `refs/heads/main` (all changes must land via feature branch + Pull Request with GitHub Actions `Verify` passing) and runs `npm run validate:records` on feature-branch pushes.
- Do not bypass pre-commit or pre-push hooks; fix reported lint, formatting, or record validation issues before pushing.

## Archive Invariants & Repair Scripts
- **Private image binaries:** Never delete or alter the **3530 verified images** under `public/images/` unless explicitly updating the archive.
- **Responsive derivatives (13452 WebP and AVIF files: 6734 WebP + 6718 AVIF):** After any image addition or change under `public/images/`, run `npm run optimize:images` to regenerate `public/images/optimized/`, `src/data/imageVariants.json`, `src/data/heroVariant.json`, `src/data/heroManifest.json`, and `src/data/exploreMedia.json`.
- **Dossier captions:** After editing captions or metadata in `src/data/imageManifest.json`, run `npm run sync:dossier` to update `docs/962_leek_road_dossier.md` in place.
- **Storytelling indexes & backlinks:** Run `npm run sync:storytelling-indexes` (`--backlinks` to regenerate `src/data/sourceBacklinks/` shards; `--check` to verify zero drift) after updating map plates, timeline events, stories, or spatial links.
- **Archived source copies:** `src/data/sourceArchives.json` is generated by `npm run archive:citations` and stores only a 14-digit Wayback capture timestamp per captured source plus a curated reason per exempt source; a source id with no entry is pending. Snapshot URLs are rebuilt at render time from the timestamp and the source URL, so never hand-write a `web.archive.org` URL into the file: re-run the script. Snapshots surface in `CitationList`, `SourcesTab`, the printable dossier exports, and `sources.jsonl`. `pendingBudget` is a committed ceiling on the pending backlog that may only be lowered; raising it is a deliberate, reviewable act.
- **Open dataset export (offline):** Run `npm run export:hf-dataset` to generate all 31 `.jsonl` splits, `README.md`, and `SHA256SUMS.txt` (33 allowlisted files) in `dist/hf-dataset/` (strictly excluding private image binaries, MP3 audio binaries, and quarantined `src/data/secondaryLeads.json`), and run `npm run verify:hf-dataset` (`scripts/verify-hf-dataset.mjs`) to verify binary exclusion, quarantine boundaries, exact `HF_EXPORT_ALLOWED_FILES` parity, and SHA-256 checksums offline.
- **Archive scale & UI invariants:**
  - **3530 verified images** and **13452 optimized WebP and AVIF derivatives** (6734 WebP + 6718 AVIF), plus offline-capable PWA shell (`public/manifest.webmanifest` & `public/sw.js`)
  - **41-bay terrace geometry** (21 southern bays 938/938a–978 with **962 at bay 13 from the River Trent bridge**, central passage, 20 northern bays 980–1018)
  - **71 verified local stories**, **141 map landmarks** (6 core + 135 geo-tagged), **69 BGS onshore boreholes**, and **83 statutory heritage records** (3 Conservation Areas + 1 Grade II* Registered Park and Garden + 8 Grade II* Listed Buildings + 66 Grade II Listed Buildings + 5 Scheduled Monuments)
  - **231 timeline entries** (`Deep Time–2026`)
  - **2-tab Stories-first public UI + unlisted `#private/962` dossier:** Public visitors see only **Stories** (audio-first story cards with Chatterbox-Turbo v5 Midlands read-aloud, local theme filters, and story-year map jumps) and **Map** (Story-Year Historic Map with Era Map / Today toggle, Touch Spyglass lens, Era & Fade slider, and local theme filters). The personal **962 & Archive** house dossier remains unlisted from public navigation (`#private/962`, `#private/962/<subtab>`, or `?view=private-962`), housing Overview, Terrace, Residents, Pictures Gallery, Timeline, Sold Prices, Checklist & Sources (all legacy `#tab=` deep-links preserved).
  - **Cross-file documentation parity:** Every script in `package.json` must be documented in `README.md`; `DESIGN.md`, `README.md`, and `AGENTS.md` must match the 2-tab public navigation (`Stories`, `Map`), unlisted `#private/962` dossier, and `GalleryCategory` labels in `src/data/types.ts`.

## Network-Dependent Helpers (Never Run in Offline CI)
- `npm run check:links:live` — Live HTTP probe of external archive links.
- `npm run sync:commons` — Download and normalize Wikimedia Commons assets from `src/data/commonsSources.json` (enforces HTTPS Wikimedia host allowlist, manual redirects, byte ceiling, and bounded Sharp pixel limits).
- `npm run sync:pasttrack` — Fetch unwatermarked Staffordshire Past Track `og:image` images from `src/data/pastTrackSources.json` (rate-limited, strict host allowlist, watermark rejection, `--only-missing` supported).
- `npm run sync:crt` — Fetch verified Caldon Canal photographs and engineering plans from `src/data/canalRiverTrustSources.json` (rate-limited, strict HTTPS CRT host allowlist, multi-plate selection, `--only-missing` supported).
- `npm run research:geograph`, `npm run research:ia`, `npm run research:uk-gov`, `npm run research:lime-kiln-stats19`, `npm run research:ocr`, `npm run research:firecrawl`, `npm run research:secondary` — On-demand archival research CLI helpers under `scripts/research/`.
- `npm run archive:citations` — On-demand Wayback Machine snapshot backfill for every source URL (`--save` requests new captures, `--max-saves`, `--limit`, `--raise-budget`; never run in CI).
- `npm run generate:audio` — On-demand Chatterbox-Turbo neural TTS audio generator (`scripts/generate-audio-tours.py`) producing 83 British Midlands Male & Female MP3 tracks (166 MP3s, 64 kbps 24 kHz) under `public/audio/` and `src/data/audioManifest.json` (`version: 5`, preserving per-track `revision` metadata with optional `--bump-revision`).
