# 962 Leek Road Story Rebuild — Process & Decision Log

> **Scope:** Clean-slate audit & organic rebuild of all Stories on `bd94fd/962-leek-road-history`, starting from `main` after **PR #189 (Phase 6B)** and **PR #190 (26-track audio fix)**.
> **Budget:** Strictly £0 / free open-source tools, models, and hosting only.
> **Private Archive Invariant:** 100% of the **2,434** images in `public/images/` and `src/data/imageManifest.json` remain preserved; `#private/962` stays isolated; public navigation remains strictly 2-tab (`Stories`, `Map`).

---

## Baseline Snapshot (Pre-Chunk 1 — `main` after PR #189 & PR #190)

Captured **before** any Chunk 1 Story or schema edits using `python3 scripts/build-story-research-index.py --audit`:

| Metric | Pre-Chunk 1 Baseline | Post-Chunk 1 | Delta / Notes |
| --- | ---: | ---: | --- |
| Verified sources (`src/data/sources.ts`) | 4,402 | 4,402 | Unchanged |
| Sources referenced in Stories | 1,574 (35.76%) | 1,574 (35.76%) | 2,828 verified sources available for Chunks 2–4 |
| Timeline events (`src/data/timelineData.ts`) | 163 | 163 | Unchanged |
| Map pins total | 262 | 262 | 127 landmarks + 69 BGS boreholes + 66 statutory heritage |
| Landmarks linked to Stories | 40 / 127 | 43 / 127 | +3 after resolving shared `landmarkId` collisions |
| Shared `landmarkId` collisions | **3** | **0** | All 3 resolved; hard CI/test guard added |
| Unstoried map landmarks | 87 | 84 | Ready for organic discovery in Chunks 2–4 |
| Quarantined `secondaryLeads.json` entries | 210 | 210 | `promoted`: 101, `rejected`: 9, `unverified`: 100 (strictly isolated) |
| Private archive images (`imageManifest.json`) | 2,434 | 2,434 | 100% preserved in `public/images/` and manifest |
| `wider_potteries_unpinned` manifest entries | 502 (+554 `story_only_corridor`) | 502 (+554 `story_only_corridor`) | 0 leaks in Story covers or inline photo cues |
| Stories with `galleryImageFiles` strips | **43** (1,180 refs; 1,136 unique; min 2, median 17, max 138) | **0** (0 refs) | Retired noisy strips; curated covers & inline cues intact |
| Unique Story covers (`heroImageFile`) | 43 | 43 | 100% unique, 0 `wider_potteries_unpinned` leaks |
| Curated inline photo cues (`storyNarrativePolish.ts`) | 102 unique files (105 cues) | 102 unique files (105 cues) | Preserved; 0 `wider_potteries_unpinned` leaks |
| Curated archival films (`overviewData.ts` `VIDEOS`) | 20 (5 MACE/BFI + 15 YouTube) | 20 (5 MACE/BFI + 15 YouTube) | Ready for organic `matchedFilms` pairing in Chunks 2–4 |
| Local audio MP3s (`public/audio/{female,male}/`) | 110 (86 story / 43 tracks; 24 `guided-*` / 12 tracks) | 110 | Untouched in Chunk 1; `storyAudioAlignment.test.tsx` passing |

---

## Chunk 1 — Audit, Research Index, Schema/UI Prep & Hygiene

**Branch:** `stitch/story-rebuild-chunk-1-audit-prep-jm0-d551d39f-e360-4925-8d06-511838f02267`

### 1. Free Local Research Index & Coverage Audit (`scripts/build-story-research-index.py`)
- **Action:** Implemented `scripts/build-story-research-index.py` to parse all 6 repository corpora (verified sources, timeline events, map landmarks + BGS boreholes + statutory heritage, `secondaryLeads.json`, `imageManifest.json`, and `overviewData.ts` `VIDEOS`) plus Story coverage metadata.
- **Retrieval backends:**
  - Primary: **DuckDB** + local **`BAAI/bge-small-en-v1.5`** embeddings (`sentence-transformers` or `fastembed`) for semantic cosine search alongside keyword search.
  - Offline / zero-dependency fallbacks: DuckDB FTS/BM25 when DuckDB is installed without embedding models, and Python stdlib **SQLite FTS5 BM25** when running in minimal environments without optional Python packages.
  - Optional `--docling-dir` hook to ingest locally extracted Docling / Surya OCR Markdown or JSON transcriptions (explicitly labeled as local OCR notes, never silently mixed into verified public sources).
- **Hygiene:** Added `.cache/story-research-index/`, `*.duckdb`, and `*.duckdb.wal` to `.gitignore`. Added `"research:story-index": "python3 scripts/build-story-research-index.py"` to `package.json` and documented it in `README.md`. Kept strictly outside `npm run verify` so CI stays 100% offline and deterministic.
- **Sandbox verification:** Ran `python3 scripts/build-story-research-index.py --audit --build` — indexed **7,491** documents cleanly via the zero-dependency `sqlite-fts5-bm25` backend (sandbox Python 3.12 does not pre-install `duckdb`/`sentence-transformers`/`docling`).

### 2. Story Schema & `StoryReaderModal` UI Prep
- **Schema (`src/data/localStories.ts`, `scripts/generate-storytelling-indexes.mjs`, `src/utils/storyManifestLoader.ts`):**
  - Added optional fields on `LocalStory` and `LocalStoryBody`:
    - `tone?: StoryTone` (`'uplifting' | 'tragic' | 'uncanny' | 'eerie' | 'dramatic' | 'everyday' | 'investigative'`)
    - `openQuestions?: readonly StoryOpenQuestion[]` (`question`, `whyUnresolved`, optional `suggestedArchive`)
    - `matchedFilms?: readonly StoryMatchedFilm[]` (discriminated union: `kind: 'youtube'` with `youtubeId` + optional `startSeconds`, or `kind: 'archive'` for MACE/BFI external archival film cards with `repository`, `url`, `durationLabel?`, `accessNote?`)
  - Propagated all 3 optional fields through `scripts/generate-storytelling-indexes.mjs` into per-story JSON manifests (`public/data/stories/*.json`) and `src/utils/storyManifestLoader.ts`.
- **Click-to-Load YouTube Lite-Embed (`src/components/LiteYouTubeEmbed.tsx` & `public/_headers`):**
  - Built `LiteYouTubeEmbed` so **zero** third-party iframe loads until a reader clicks the poster card.
  - On click, mounts a privacy-enhanced `https://www.youtube-nocookie.com/embed/<id>?autoplay=1&rel=0[&start=<seconds>]` iframe.
  - Updated `public/_headers` CSP to allow `frame-src https://www.youtube-nocookie.com;` and updated `src/data/headersCsp.test.ts`.
- **`StoryReaderModal` UI (`src/components/StoryReaderModal.tsx`):**
  - Added **"Still Unresolved / Open Trail"** (`data-testid="story-open-questions"`) and **"Matched Archival Films"** (`data-testid="story-matched-films"`) below the narrative body so mobile remains strictly narrative-first.
  - Both sections render **only** when populated on the Story, so existing Stories without these fields remain visually uncluttered until Chunks 2–4 populate them organically.
  - Added unit/UI tests in `src/components/StoryReaderModal.test.tsx` verifying both sections and click-to-load `youtube-nocookie.com` behavior (no iframe before click, iframe mounted with `start=` parameter after click).

### 3. Resolved All 3 Shared `landmarkId` Collisions
- **Problem:** Three pairs of Stories shared a single `landmarkId`, causing reverse landmark-to-story lookups to shadow one Story in each pair:
  1. `northwood-park-hanley` (shared by `northwood-park-and-parish-heart` and `corridor-friendly-societies-unions-whitley-council`)
  2. `hanley-deep-pit-central-forest-park` (shared by `hanley-deep-pit-and-central-forest-park` and `shelton-bar-ironworks-and-corridor-industry`)
  3. `eaves-farmhouse-bucknall` (shared by `eaves-lane-farms-and-medieval-bucknall` and `medieval-buckenhale-manor-and-subsidies`)
- **Decision:** Reassigned the 3 colliding `extension`-tier Stories in `src/data/localStoriesIndex.ts` to existing, geographically accurate, unstoried `MAP_LANDMARKS` entries rather than minting new pins. This keeps the verified `MAP_LANDMARKS.length === 127` invariant intact and preserves core walking-loop durations:
  - `medieval-buckenhale-manor-and-subsidies` → `simfields-moated-site-bucknall` (`53.019329, -2.119148`)
  - `shelton-bar-ironworks-and-corridor-industry` → `hanley-etruria-gasworks-utilities` (`53.0182, -2.1926`)
  - `corridor-friendly-societies-unions-whitley-council` → `northwood-parish-hall-hanley` (`53.0294, -2.1641`)
- **Guardrails:** Added duplicate `landmarkId` enforcement to `scripts/validate-archive.mjs`, `src/data/localStories.test.ts`, and `src/test/phase3StoriesPhotosMapOverlays.test.tsx`.

### 4. Retired Noisy `galleryImageFiles` Strips + `wider_potteries_unpinned` Guard + Legacy `guided-*` Audio Audit
- **Retired `galleryImageFiles`:**
  - Removed `galleryImageFiles` from `LocalStory` and stripped all 43 `galleryImageFiles` arrays (1,180 noisy references) from `src/data/localStories.ts`.
  - Updated `StoryReaderModal.tsx`, `storyManifestLoader.ts`, `offlineTrails.ts`, `hfDatasetMappers.ts`, and `scripts/generate-storytelling-indexes.mjs` so Story media uses only the curated `heroImageFile` cover + structured `storyInlinePhotos` cues (+ linked comparison/archive stills in manifests).
  - Regenerated all derived files via `npm run sync:storytelling-indexes && npm run sync:storytelling-indexes -- --backlinks`.
  - **100% of the 2,434 images** remain untouched in `public/images/` and `src/data/imageManifest.json`. Updated `scripts/check-assets.mjs` and `scripts/validate-archive.mjs` so preserved `story_only_corridor` archive photos remain valid private-archive plates without requiring noisy `galleryImageFiles` strips.
- **`wider_potteries_unpinned` Strict Guard:**
  - Enforced in `scripts/check-assets.mjs`, `scripts/validate-archive.mjs`, and `src/data/localStories.test.ts` that zero `wider_potteries_unpinned` photos can ever appear in Story `heroImageFile` covers or structured inline photo cues.
- **Audit of 24 Legacy `guided-*` MP3 Files:**
  - **Findings:** All 24 files (`public/audio/{female,male}/guided-*.mp3`, covering 12 guided-era tour tracks) remain actively wired into live application code and CI/test invariants:
    - `src/components/HistoricMapRightRail.tsx`, `src/components/HistoricMapWidgets.tsx`
    - `src/contexts/AudioTourContext.tsx`, `src/utils/offlineTrails.ts`, `src/utils/archiveSearchBuilder.ts`
    - `scripts/check-assets.mjs`, `scripts/validate-archive.mjs`
    - `src/test/storyAudioAlignment.test.tsx`, `src/test/guidedEraTour.test.tsx`, `src/test/audioNarrationPreview.test.tsx`
  - **Decision:** Left all 24 legacy `guided-*` MP3s and all 86 active Story MP3s **untouched** in Chunk 1 so zero live playback or CI invariants are broken. If guided-era audio tours are deprecated in a later dedicated cleanup, those 12 tracks can be retired together with their map widgets and tests.

### 5. Verification & Deviations / Gaps
- **Deviations / Gaps:**
  - Optional Python packages (`duckdb`, `sentence-transformers`, `fastembed`, `docling`, `surya-ocr`) are not pre-installed in the ephemeral CI/sandbox container; `scripts/build-story-research-index.py` therefore verified end-to-end using its zero-dependency SQLite FTS5 BM25 fallback, while retaining full DuckDB + `BAAI/bge-small-en-v1.5` and Docling/Surya support when those free local packages are installed.
  - `openQuestions`, `matchedFilms`, and `tone` are wired in the schema, manifests, and `StoryReaderModal` UI, ready to be populated organically across Stories during **Chunks 2–4**.
- **Verification commands (Chunk 1):**
  - `python3 scripts/build-story-research-index.py --audit` — 0 `landmarkId` collisions, 0 `galleryImageFiles`, 0 `wider_potteries_unpinned` leaks.
  - `npm run sync:storytelling-indexes && npm run sync:storytelling-indexes -- --backlinks` — PASS.
  - `npm run export:hf-dataset && npm run verify:hf-dataset` — PASS (31 splits, 0 of 210 `secondaryLeads.json` IDs leaked, 33 allowlisted files verified).
  - `npm run verify` (full 12-step gate including `validate:records`, `typecheck`, `check`, `check:assets`, `check:links`, `check:citations`, `check:archive`, `check:tokens`, `check:exports`, `test` [149 files / 1,048 tests including `storyAudioAlignment.test.tsx`], `build:bundle`, and `check:dist` [110.64 kB initial JS gzipped <= 115 kB, 0 leaked raw images]) — **PASS**.
