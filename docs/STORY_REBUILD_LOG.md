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

---

## Chunk 2A — Local Story-Craft QA Tooling & First 22 Stories Rebuild

**Branch:** `stitch/story-rebuild-chunk-2a-jm1-41292bb6-7644-4738-9708-7264c6494fa4`

### 1. Free Local Story Prose, Photo & Film QA Script (`scripts/audit-story-craft.py`)
- **Action:** Added `scripts/audit-story-craft.py` (wired as `"audit:story-craft": "python3 scripts/audit-story-craft.py"` in `package.json` and documented in `README.md`; kept strictly outside `npm run verify` so CI stays offline and deterministic).
- **Capabilities & zero-budget fallbacks:**
  - **Readability & spoken rhythm:** Uses `textstat` when installed, with a pure-Python Flesch-Kincaid grade, Flesch reading ease, average sentence length, and raw catalogue-clutter checker fallback (plus optional `--vale` prose linter hook).
  - **Audio alignment guard:** Checks `src/data/audioNarrationScripts.json` segment counts, title overlap (`>= 0.60`), full-story overlap (`>= 0.70`), and per-paragraph overlap (`>= 0.25`) so prose edits never break pre-recorded narration sync.
  - **Perceptual image dedup & subject audit:** Uses `imagehash` when installed, with a pure-PIL 64-bit `dHash + aHash` fallback (threshold `<= 6`) across all Story covers (`heroImageFile`) and inline cues (`storyNarrativePolish.ts`), plus optional `--clip-score` (`open_clip` / SigLIP 2) and strict `wider_potteries_unpinned` leak detection.
  - **Curated archival film verification (`--films`):** Verifies all `matchedFilms` against `overviewData.ts` `VIDEOS`, enforces that no unverified `startSeconds` are invented (only `iAAhVvActs4` has pre-verified chapter `8:40` → `startSeconds: 520`), and supports optional `--fetch-timestamps` via `yt-dlp`.
- **HF Dataset quarantine fix (`src/data/hfDatasetMappers.ts`):** Stripped optional `leadIds` from `open_questions` during Hugging Face dataset export so quarantined `secondaryLeads.json` IDs can never leak into `dist/hf-dataset/*.jsonl`.

### 2. Clean-Slate Organic Rebuild of the First 22 Stories (All 19 `core` + First 3 `extension`)
Rebuilt with sensory archival grounding, spoken-ready rhythm, all 7 emotional tones (`uplifting: 5, dramatic: 4, everyday: 4, investigative: 3, tragic: 2, eerie: 2, uncanny: 2`), **39** *Still Unresolved / Open Trail* questions, **35** curated archival film links, and **+45** verified primary `sourceIds` (`820 → 865`), without touching any MP3s or `audioNarrationScripts.json`:

| # | Story ID | Tier | Tone | Sources (Before → After) | `openQuestions` | `matchedFilms` | Photo Audit / Replacement |
| ---: | --- | --- | --- | ---: | ---: | ---: | --- |
| 1 | `steam-trains-down-the-road` | `core` | `everyday` | 55 → 58 (+3) | 2 | 4 | Cover & inline verified (incl. `iAAhVvActs4` `startSeconds: 520`) |
| 2 | `narrowboats-caldon-canal` | `core` | `uplifting` | 95 → 97 (+2) | 2 | 2 | Replaced shared `inline[2]` (`commons_2011_cromer_road_bridge_northwood_2483507.jpg` → `commons_2004_caldon_canal_ivy_house_345112.jpg`) |
| 3 | `secret-wwi-gas-depot` | `core` | `uncanny` | 23 → 24 (+1) | 2 | 1 | Cover & inline verified |
| 4 | `coal-miners-under-bucknall` | `core` | `tragic` | 69 → 69 (+0) | 2 | 2 | Cover & inline verified |
| 5 | `glowing-steel-ivy-house-foundry` | `core` | `dramatic` | 14 → 17 (+3) | 1 | 1 | Cover & inline verified |
| 6 | `waterwheel-flint-mill` | `core` | `dramatic` | 20 → 21 (+1) | 1 | 1 | Replaced shared `inline[2]` (`commons_2009_river_trent_bucknall_park_1501636.jpg` → `commons_2009_river_trent_leaving_bucknall_park_1501676.jpg`) |
| 7 | `when-bombs-fell-1942` | `core` | `eerie` | 7 → 7 (+0) | 2 | 1 | Cover & inline verified |
| 8 | `monks-of-hulton-abbey` | `core` | `uncanny` | 23 → 23 (+0) | 2 | 2 | Cover & inline verified |
| 9 | `finney-gardens-brass-bands` | `core` | `uplifting` | 10 → 12 (+2) | 2 | 2 | Cover & inline verified |
| 10 | `village-school-and-st-marys` | `core` | `everyday` | 49 → 51 (+2) | 2 | 1 | Cover & inline verified |
| 11 | `young-river-trent` | `core` | `uplifting` | 12 → 14 (+2) | 1 | 1 | Cover & inline verified |
| 12 | `turnpike-road-and-buses` | `core` | `investigative` | 53 → 57 (+4) | 2 | 3 | Cover & inline verified |
| 13 | `canal-milemarker-winding-hole` | `core` | `everyday` | 5 → 8 (+3) | 1 | 2 | Cover & inline verified |
| 14 | `bucknall-hospital-and-ash-hall` | `core` | `eerie` | 38 → 38 (+0) | 2 | 1 | Cover & inline verified |
| 15 | `statutory-heritage-caldon-and-abbey` | `core` | `investigative` | 12 → 15 (+3) | 2 | 2 | Replaced shared `inline[2]` (`commons_2017_hulton_abbey_5487625.jpg` → `commons_2015_hulton_abbey_ruins_4393300.jpg`) |
| 16 | `milton-canal-wharves-and-station` | `extension` | `investigative` | 27 → 32 (+5) | 2 | 3 | Cover & inline verified |
| 17 | `corridor-inns-and-pubs` | `core` | `everyday` | 31 → 33 (+2) | 2 | 1 | Cover & inline verified |
| 18 | `carmountside-and-bucknall-war-memorials` | `core` | `tragic` | 23 → 24 (+1) | 1 | 1 | Cover & inline verified |
| 19 | `potteries-unrest-1842-and-clean-air` | `core` | `dramatic` | 42 → 46 (+4) | 2 | 1 | Cover & inline verified |
| 20 | `northwood-park-schools-and-loop-line` | `core` | `uplifting` | 65 → 66 (+1) | 2 | 1 | Cover & inline verified |
| 21 | `eastwood-emma-bridgewater-pottery` | `extension` | `uplifting` | 20 → 22 (+2) | 2 | 1 | Cover & inline verified |
| 22 | `hanley-pottery-bucknall-new-road` | `extension` | `dramatic` | 127 → 131 (+4) | 2 | 1 | Cover & inline verified (`pasttrack_1937_meakin_eagle_pottery_hanley_33292.jpg` preserved) |
| **Total** | **22 Stories** | **19 core + 3 ext** | **7/7 tones** | **820 → 865 (+45)** | **39** | **35** | **3 cross-story shared inline plates deduplicated** |

### 3. Exact `scripts/audit-story-craft.py --films` Output (Post-Chunk 2A)
```text
=== 962 Leek Road — Story Craft, Photo & Film QA Audit ===
Backends: readability=python-fk-fallback | dedup=PIL-fallback (64-bit dHash+aHash) | vale=no | clip=no | yt-dlp=no
Stories: 43 audited | tone=22/43 | openQuestions=22/43 (39 total) | matchedFilms=22/43 (35 links)
Tones: {'dramatic': 4, 'eerie': 2, 'everyday': 4, 'investigative': 3, 'tragic': 2, 'uncanny': 2, 'unset': 21, 'uplifting': 5}
Readability: avg FK Grade=14.5 | avg Flesch Ease=43.2 | avg sentence=29.2 words | clutter hits=0 | audio alignment failures=0
Perceptual Photo Dedup (threshold<=6): 145 unique plates | duplicate covers=0 | shared across stories=3 | near-duplicates=0
  [shared-plate] pasttrack_1964_abbey_hulton_bucknall_signpost_38853.jpg: secret-wwi-gas-depot:inline[2], corridor-poor-law-unions-and-workhouses:inline[0]
  [shared-plate] commons_2024_eastwood_pottery_hanley_7769316.jpg: eastwood-emma-bridgewater-pottery:inline[2], shelton-bar-ironworks-and-corridor-industry:inline[2]
  [shared-plate] pasttrack_1964_bucknall_hospital_wards_38832.jpg: bucknall-hospital-and-ash-hall:inline[1], corridor-home-front-civil-defence:inline[2]

Films catalog: 20 (5 MACE/BFI + 15 YouTube) | used: 5 archive, 13 YouTube
Pre-verified timestamps from overviewData.ts: {'iAAhVvActs4': 520}
```
- **Readability delta (all 43 Stories):** avg FK Grade `15.4 → 14.5`, avg Flesch Ease `39.8 → 43.2`, avg sentence length `31.1 → 29.2 words`, `0` clutter hits, `0` audio alignment failures.
- **Photo dedup delta:** `142 → 145` unique plates, `0` duplicate covers, `0` perceptual near-duplicates, `0` `wider_potteries_unpinned` leaks. The 3 remaining shared plates each pair one Chunk 2A Story with a not-yet-rebuilt Chunk 2B/2C Story (`corridor-poor-law-unions-and-workhouses`, `shelton-bar-ironworks-and-corridor-industry`, `corridor-home-front-civil-defence`) and will be deduplicated when those Stories are rebuilt in Chunk 2B.

### 4. Deviations & Unavailable Optional Packages (Chunk 2A)
- Optional local Python/CLI QA packages (`textstat`, `imagehash`, `open_clip`, `transformers`, `yt-dlp`, `vale`) are not pre-installed in the ephemeral sandbox container; `scripts/audit-story-craft.py` therefore ran cleanly on its zero-dependency pure-Python Flesch-Kincaid and PIL 64-bit `dHash + aHash` fallbacks while retaining full support for those optional packages when installed locally.
- YouTube `startSeconds` was populated **only** where pre-verified in `overviewData.ts` (`iAAhVvActs4` chapter 8:40 → `startSeconds: 520` on `steam-trains-down-the-road`) and omitted everywhere else so no timestamp is ever invented.
- All 110 MP3 audio files and `src/data/audioNarrationScripts.json` remain untouched in Chunk 2A; `src/test/storyAudioAlignment.test.tsx` passes 5/5.

---

## Chunk 2B — Remaining 21 Stories Rebuild, Full-Collection Audit & 5-Story Phase 6B Blueprint

**Branch:** `stitch/chunk-2b-organic-story-rebuild-jm0-815ce92f-aeb7-4daa-a948-3faf5862e5db`

### 1. Clean-Slate Organic Rebuild of the Remaining 21 Stories (All Remaining `extension` Stories)
Completed the organic rebuild of all remaining 21 `extension` Stories in `src/data/localStories.ts` (bringing the collection to **43 / 43 rebuilt**), with sensory archival grounding, spoken-ready rhythm (`0` catalogue clutter hits), balanced emotional tones across all 7 moods, **27** new *Still Unresolved / Open Trail* `openQuestions`, **25** new curated archival film links, and **+43** verified Phase 6B primary `sourceIds` (`834 → 877` across these 21 Stories; unique verified sources referenced across all 43 Stories rose `1,614 → 1,657`, or `37.64%` of all `4,402` verified sources, `+83` net unique primary sources since pre-Chunk 1). All 110 MP3s and `src/data/audioNarrationScripts.json` remain untouched.

| # | Story ID | Tier | Tone | Sources (Before → After) | `openQuestions` | `matchedFilms` | Photo Audit / Replacement |
| ---: | --- | --- | --- | ---: | ---: | ---: | --- |
| 23 | `botteslow-eastwood-industrial-corridor` | `extension` | `eerie` | 37 → 41 (+4) | 2 | 2 | Cover & inline verified (+4 Phase 6B sanitary-ware & flint-mill sources) |
| 24 | `hanley-park-and-joiners-square` | `extension` | `uplifting` | 64 → 67 (+3) | 2 | 2 | Cover & inline verified (+3 Phase 6B Cauldon Place porcelain sources) |
| 25 | `deep-pit-sneyd-and-mossfield-disasters` | `extension` | `tragic` | 40 → 40 (+0) | 2 | 1 | Cover & inline verified |
| 26 | `medieval-buckenhale-manor-and-subsidies` | `extension` | `uncanny` | 30 → 30 (+0) | 2 | 1 | Cover & inline verified |
| 27 | `bagnall-and-corridor-churches` | `extension` | `uncanny` | 74 → 79 (+5) | 2 | 1 | Cover & inline verified (+5 Phase 6B Victorian Anglican parish sources) |
| 28 | `hazelhurst-aqueduct-and-upper-caldon` | `extension` | `uncanny` | 54 → 54 (+0) | 1 | 1 | Cover & inline verified |
| 29 | `962-leek-road-trent-terrace` | `extension` | `investigative` | 25 → 25 (+0) | 2 | 2 | Cover & inline verified |
| 30 | `hardmans-tar-works-milton-works` | `extension` | `eerie` | 22 → 22 (+0) | 1 | 2 | Cover & inline verified |
| 31 | `bentilee-ubberley-postwar-renewal` | `extension` | `everyday` | 21 → 24 (+3) | 1 | 1 | Cover & inline verified (+3 Phase 6B post-war education & nursery sources) |
| 32 | `hanley-etruria-gasworks-and-junction` | `extension` | `eerie` | 51 → 57 (+6) | 1 | 1 | Cover & inline verified (+6 Phase 6B Hanley power station, NWMJEA & burial sources) |
| 33 | `corridor-poor-law-unions-and-workhouses` | `extension` | `tragic` | 13 → 15 (+2) | 1 | 1 | Replaced shared `inline[0]` (`pasttrack_1964_abbey_hulton_bucknall_signpost_38853.jpg` → `pasttrack_1964_bucknall_road_bridge_trent_38829.jpg`) |
| 34 | `corridor-nonconformist-chapels` | `extension` | `uncanny` | 58 → 60 (+2) | 1 | 1 | Cover & inline verified (+2 Phase 6B Hanley Secular Club & burial sources) |
| 35 | `corridor-home-front-civil-defence` | `extension` | `eerie` | 42 → 42 (+0) | 1 | 1 | Replaced shared `inline[2]` (`pasttrack_1964_bucknall_hospital_wards_38832.jpg` → `pasttrack_1960_1970_ash_hall_werrington_13137.jpg`; avoided `wellcome_1943_cassel_hospital_ash_hall.jpg` near-dup of 1941 plate) |
| 36 | `corridor-post-office-savings-building-societies` | `extension` | `everyday` | 39 → 42 (+3) | 1 | 1 | Cover & inline verified (+3 Phase 6B co-op & penny-bank sources) |
| 37 | `shelton-bar-ironworks-and-corridor-industry` | `extension` | `tragic` | 69 → 73 (+4) | 1 | 1 | Replaced shared `inline[2]` (`commons_2024_eastwood_pottery_hanley_7769316.jpg` → `pasttrack_2001_shelton_bar_steelworks_stoke_on_tren_49619.jpg`) |
| 38 | `corridor-policing-courts-and-elections` | `extension` | `investigative` | 39 → 39 (+0) | 1 | 1 | Cover & inline verified |
| 39 | `corridor-friendly-societies-unions-whitley-council` | `extension` | `tragic` | 36 → 41 (+5) | 1 | 1 | Cover & inline verified (+5 Phase 6B co-op & workingmen's club sources) |
| 40 | `bucknall-farms-allotments-charities` | `extension` | `investigative` | 35 → 35 (+0) | 1 | 1 | Cover & inline verified |
| 41 | `hanley-fire-brigade-and-berry-hill-rescue` | `extension` | `dramatic` | 24 → 24 (+0) | 1 | 1 | Cover & inline verified |
| 42 | `corridor-sporting-grounds-and-clubs` | `extension` | `uplifting` | 30 → 32 (+2) | 1 | 1 | Cover & inline verified (+2 Phase 6B Birches Head & WMC licensing sources) |
| 43 | `hanley-markets-halls-and-theatres` | `extension` | `dramatic` | 31 → 35 (+4) | 1 | 1 | Cover & inline verified (+4 Phase 6B McIlroys & political club sources) |
| **Chunk 2B Total** | **21 Stories** | **21 ext** | **7/7 tones** | **834 → 877 (+43)** | **27** | **25** | **Final 3 cross-story shared inline plates deduplicated** |
| **Full Collection (43/43)** | **43 Stories** | **19 core + 24 ext** | **6/6/6/6/6/6/7** | **1,574 → 1,657 unique (+83)** | **66** | **60 (20/20 films)** | **148 unique plates, 0 dupes, 0 shared, 0 near-dups, 0 unpinned** |

### 2. Exact `scripts/audit-story-craft.py --films` Output (Post-Chunk 2B — 43 / 43 Rebuilt)
```text
=== 962 Leek Road — Story Craft, Photo & Film QA Audit ===
Backends: readability=python-fk-fallback | dedup=PIL-fallback (64-bit dHash+aHash) | vale=no | clip=no | yt-dlp=no
Stories: 43 audited | tone=43/43 | openQuestions=43/43 (66 total) | matchedFilms=43/43 (60 links)
Tones: {'dramatic': 6, 'eerie': 6, 'everyday': 6, 'investigative': 6, 'tragic': 6, 'uncanny': 6, 'uplifting': 7}
Readability: avg FK Grade=14.5 | avg Flesch Ease=43.7 | avg sentence=29.4 words | clutter hits=0 | audio alignment failures=0
Perceptual Photo Dedup (threshold<=6): 148 unique plates | duplicate covers=0 | shared across stories=0 | near-duplicates=0

Films catalog: 20 (5 MACE/BFI + 15 YouTube) | used: 5 archive, 15 YouTube
Pre-verified timestamps from overviewData.ts: {'iAAhVvActs4': 520}
```
- **Tone balance (43 / 43):** `dramatic: 6`, `eerie: 6`, `everyday: 6`, `investigative: 6`, `tragic: 6`, `uncanny: 6`, `uplifting: 7`.
- **Archival films coverage:** Every one of the **20** curated films in `overviewData.ts` (`5` MACE/BFI archival cards + `15` YouTube films) is now organically paired across the 43 Stories (**60** total links, zero invented `startSeconds`).
- **Perceptual photo dedup:** **148** unique plates across covers and inline cues, `0` duplicate covers, `0` cross-story shared plates, `0` perceptual near-duplicates (64-bit `dHash + aHash <= 6`), and `0` `wider_potteries_unpinned` leaks.

### 3. Five-Story Phase 6B Blueprint (Ready for Chunk 3 Voice Synthesis)
**Why deferred to Chunk 3 (No Fake/Stubbed MP3s):**
CI (`src/test/storyAudioAlignment.test.tsx`, `scripts/check-assets.mjs`, `scripts/validate-archive.mjs`, and `src/test/phase6bResearchBundle.test.ts`) strictly enforces that every Story in `LOCAL_STORIES` has verified Chatterbox-Turbo v5 mono 24 kHz 64 kbps MP3 binaries on disk (`public/audio/{female,male}/<id>.mp3`) with embedded v5 provenance tags and Whisper-verified transcript alignment, and currently pins `LOCAL_STORIES.length === 43` and `STORIES_COUNT === 43`. Rather than stubbing fake audio or breaking CI invariants, the strongest Phase 6B records were woven directly into the relevant rebuilt Stories above (`+43` sources), and the **5 dedicated Phase 6B Stories** are fully specified below using pre-verified unstoried `MAP_LANDMARKS`, unused non-`wider_potteries_unpinned` covers from `imageManifest.json`, and verified primary `sourceIds` from `archivalRecords.json` so Chunk 3 can add all 5 Stories alongside their 10 real Chatterbox-Turbo v5 MP3s in a single atomic step:

| # | Proposed Story `id` & Title | Unstoried `landmarkId` | `tone` | Unused Verified `heroImageFile` | Phase 6B Archival Record & Primary `sourceIds` | `openQuestions` & `matchedFilms` Plan |
| ---: | --- | --- | --- | --- | --- | --- |
| 1 | `corridor-secondary-nursery-catholic-schools` — *Chalk, Milk & Brick: Secondary, Nursery & Catholic Schools of the Corridor* | `northwood-school-hanley` | `everyday` | `pasttrack_1964_hanley_high_school_causley_brook_38980.jpg` | `rec-phase6b-corridor-secondary-nursery-catholic-schools` (**35** verified IDs, incl. `tna_ed35_5916_hanley_high_school_1924_1935`, `tna_ed109_5310_hanley_high_inspection_1911`, `tna_ed21_39688_carmountside_junior_1933_1935`, `tna_ed69_618_broom_nursery_school_1957_1963`) | Open trail: exact admission registers for St Mary's RC and Broom Nursery School (`SRO` / `SCA` education rolls). Film: `mace-stoke-potteries-1960s` (`archive`). |
| 2 | `corridor-sanitary-ware-and-china-works` — *Porcelain & Drainage: Sanitary-Ware & China Works along the Caldon Canal* | `trent-sanitary-works-caldon-canal` | `dramatic` | `bfa_1937_epw053358_trent_sanitary_works.jpg` | `rec-phase6b-corridor-sanitary-ware-china-works` (**37** verified IDs, incl. `lancs_ddx1219_1_109_trent_sanitary_works_1918_1925`, `sro_d5196_twyfords_sanitary_ware_1830_1990`, `tna_bt51_75_225140_george_howson_eastwood_1894`, `tna_mh13_84_37_ridgway_cauldon_place_1853`) | Open trail: surviving piecework wage books for Eastwood Sanitary Works and Trent Sanitary Works (`SCA` / `SRO D5196`). Film: `yt-potteries-industrial-heritage` (`youtube`). |
| 3 | `hanley-power-station-and-caldon-flint-mills` — *Coal to Kilowatts: Hanley Power Station & the Caldon Canal Flint Mills* | `botteslow-bucknall-mill-corridor` | `investigative` | `bfa_1933_epw042669_electricity_works_caldon_canal.jpg` | `rec-phase6b-hanley-power-station-caldon-flint-mills` (**34** verified IDs, incl. `ia_electrical_review_1894_07_27_hanley_opening`, `ia_electrical_review_1913_10_10_hanley_central_station`, `tna_powe12_638_nwmjea_station_enquiry_1939`, `london_gazette_44033_goodwin_westwood_mills_1966`) | Open trail: exact coal-barge tonnage landed at Bethesda Street Power Station and Westwood Flint Mills (`TNA POWE 12` / `SCA`). Film: `mace-caldon-canal-restoration` (`archive`). |
| 4 | `corridor-coops-workingmens-clubs-and-retail` — *Divi Books & Concert Rooms: Co-ops, Workingmen's Clubs & Corridor Retail* | `ruxley-road-bucknall-village` | `uplifting` | `pasttrack_1964_bucknall_workingmens_club_38929.jpg` | `rec-phase6b-corridor-coops-workingmens-clubs-retail` (**35** verified IDs, incl. `tna_fs8_8_252_hanley_equitable_pioneers_1859_1863`, `tna_bt31_9266_68856_hanley_wmc_glass_st_1900_1916`, `tna_bt31_33001_234078_mcilroys_stores_hanley_1928_1948`, `london_gazette_56345_bucknall_wmc_2001`) | Open trail: surviving dividend ledgers for Hanley Equitable Pioneers and Bucknall WMC minute books (`SCA` / `Co-operative Heritage Trust`). Film: `mace-hanley-market-1960s` (`archive`). |
| 5 | `hanley-cemetery-and-victorian-parishes` — *Closed Churchyards & New Stone: Hanley Municipal Cemetery & Victorian Parishes* | `hanley-municipal-cemetery` | `eerie` | `commons_2011_hanley_cemetery_and_chapels_2629398.jpg` | `rec-phase6b-victorian-anglican-corridor-parishes` (**13** IDs) + `rec-hanley-cemetery-and-municipal-utilities` (**31** IDs), incl. `london_gazette_20226_st_marks_shelton_district_1843`, `tna_ho129_371_15_st_marks_shelton_1851`, `london_gazette_21916_st_johns_hanley_burials_1856`, `tna_mh13_84_181_stamer_shelton_1860`, `tna_ho45_10305_119620_hanley_burials_1904` | Open trail: full burial-register index linking closed St John's and St Mark's churchyards to the 1860 Hanley Cemetery consecration (`SCA` burial books). Film: `yt-hanley-park-history` (`youtube`). |

### 4. Deviations & Gaps (Chunk 2B)
- **5 New Phase 6B Stories deferred to Chunk 3:** As documented in Section 3 above, adding Stories #44–#48 requires generating 10 genuine Chatterbox-Turbo v5 MP3s (female + male) and updating the `STORIES_COUNT === 43` assertions in `src/test/phase6bResearchBundle.test.ts`, `src/data/landingData.ts`, and `src/data/audioNarrationScripts.json`. The complete blueprint above ensures Chunk 3 can execute that cleanly without stubbing audio.
- **Audio alignment constraint on prose edits:** Because all 86 existing Story MP3s remain pre-recorded until Chunk 3 re-synthesis, `botteslow-eastwood-industrial-corridor` and `bentilee-ubberley-postwar-renewal` were tuned during audit so every paragraph stays above the `storyAudioAlignment.test.tsx` lexical overlap floor (`>= 0.25` per paragraph, `>= 0.70` full-story).
- **Optional Python QA packages:** As in Chunk 2A, `scripts/audit-story-craft.py --films` ran on its zero-dependency pure-Python Flesch-Kincaid and PIL 64-bit `dHash + aHash` fallbacks (`vale`, `open_clip`, `yt-dlp` not installed in the ephemeral sandbox).

---

## Chunk 3A — 5 New Phase 6B Organic Stories + 48 Core & Phase 6B Chatterbox-Turbo v5 Audio Tracks (48 / 48 Stories, 48 / 48 Verified Tracks)

**Completed:** 2026-12-22
**Scope:** Execute the 5-Story Phase 6B Blueprint from Chunk 2B (`43` → **`48`** organic Stories; `43/127` → **`48/127`** storied map landmarks), write fresh spoken-first `src/data/audioNarrationScripts.json` scripts (with natural spoken *Still Unresolved / Open Trail* closings) for all **5 new Phase 6B Stories + all 19 rebuilt `core` Stories** (`24` Stories = **`48` MP3 tracks**), synthesize all 48 tracks locally using free **ResembleAI Chatterbox-Turbo v5** British Midlands voices (`24` female + `24` male, mono 24 kHz 64 kbps, `-16 LUFS`), verify **100% (48/48)** word-for-word with local `faster-whisper` (`small.en`), and preserve all 24 legacy `guided-*` MP3s and all 48 existing `extension` Story MP3s untouched (scheduled for Chunk 3B).

### 1. Five New Phase 6B Organic Stories Added (`#44`–`#48`)

| # | Story `id` & Title | `landmarkId` | `tone` | Sources | `openQuestions` | `matchedFilms` | Cover & Inline Photos (`4` per Story, all unique & non-`wider_potteries_unpinned`) |
| ---: | --- | --- | --- | ---: | ---: | --- | --- |
| 44 | `corridor-secondary-nursery-catholic-schools` — *Chalk, Milk & Brick: Secondary, Nursery & Catholic Schools of the Corridor* | `northwood-school-hanley` | `everyday` | 35 | 2 (Broom Nursery & Birches Head RC admission registers; Causley Brook campus bus/walking routes) | *Look Around: 23.09.1964: The Potteries (1964)* (`MACE / BFI`) | **Cover:** `pasttrack_1964_hanley_high_school_causley_brook_38980.jpg`<br>**Inline:** `pasttrack_1930_1940_broom_street_nursery_school_hanley_6568.jpg`, `pasttrack_1964_carmountside_school_33152.jpg`, `commons_2013_oak_street_northwood_3579086.jpg` |
| 45 | `corridor-sanitary-ware-and-china-works` — *Porcelain & Drainage: Sanitary-Ware & China Works along the Caldon Canal* | `trent-sanitary-works-caldon-canal` | `dramatic` | 37 | 1 (Surviving piecework wage books / mould-maker ledgers for Howson's Eastwood & Johnson Bros. Trent Sanitary Works) | *The Six Towns (1960)* (`MACE / BFI`); *Staffordshire Walk: Along the Caldon Canal* (`YouTube`) | **Cover:** `bfa_1937_epw053358_trent_sanitary_works.jpg`<br>**Inline:** `pasttrack_1963_howsons_sanitary_ware_lichfield_street_han_32697.jpg`, `mace_1929_twyfords_limited.jpg`, `commons_2005_johnson_brothers_sanitary_ware_geograph_343831.jpg` |
| 46 | `hanley-power-station-and-caldon-flint-mills` — *Coal to Kilowatts: Hanley Power Station & the Caldon Canal Flint Mills* | `botteslow-bucknall-mill-corridor` | `investigative` | 34 | 1 (Exact coal-barge tonnage landed at Bethesda Street Power Station & Westwood Flint Mills) | *The Caldon Canal — A Cut Above the Rest (1972)* (`MACE / BFI`) | **Cover:** `bfa_1933_epw042669_electricity_works_caldon_canal.jpg`<br>**Inline:** `pasttrack_1974_1975_hanley_power_station_ridgway_road_6657.jpg`, `bfa_1933_epw042665_westwood_new_mills_caldon_canal.jpg`, `commons_2019_caldon_canal_east_northwood_6342032.jpg` |
| 47 | `corridor-coops-workingmens-clubs-and-retail` — *Divi Books & Concert Rooms: Co-ops, Workingmen’s Clubs & Corridor Retail* | `ruxley-road-bucknall-village` | `uplifting` | 35 | 1 (Surviving dividend ledgers for Hanley Equitable Pioneers & minute books for Bucknall WMC) | *Look Around: 23.09.1964: The Potteries (1964)* (`MACE / BFI`); *Bucknall 60's Stoke-on-Trent in Pictures* (`YouTube`) | **Cover:** `pasttrack_1964_bucknall_workingmens_club_38929.jpg`<br>**Inline:** `potteries_streets_abbey_hulton_leek_rd_coop_oct02.jpg`, `commons_2013_social_club_abbey_hulton_geograph_3568452.jpg`, `commons_2017_ruxley_road_bucknall_attictapestry.jpg` |
| 48 | `hanley-cemetery-and-victorian-parishes` — *Closed Churchyards & New Stone: Hanley Municipal Cemetery & Victorian Parishes* | `hanley-municipal-cemetery` | `eerie` | 44 | 1 (Full burial-register index linking closed St John's & St Mark's churchyards to 1860 Hanley Cemetery consecration) | *What's Really Inside Stoke-on-Trent Archives?* (`YouTube`); *The Six Towns (1960)* (`MACE / BFI`) | **Cover:** `commons_2011_hanley_cemetery_and_chapels_2629398.jpg`<br>**Inline:** `pasttrack_holy_trinity_church_northwood_30237.jpg`, `bfa_epw023582.jpg`, `commons_2015_st_philip_st_james_milton_4518074.jpg` |

### 2. Exact `scripts/audit-story-craft.py --films` Output (Post-Chunk 3A — 48 / 48 Stories)

```text
=== 962 Leek Road — Story Craft, Photo & Film QA Audit ===
Backends: readability=python-fk-fallback | dedup=PIL-fallback (64-bit dHash+aHash) | vale=no | clip=no | yt-dlp=no
Stories: 48 audited | tone=48/48 | openQuestions=48/48 (72 total) | matchedFilms=48/48 (68 links)
Tones: {'dramatic': 7, 'eerie': 7, 'everyday': 7, 'investigative': 7, 'tragic': 6, 'uncanny': 6, 'uplifting': 8}
Readability: avg FK Grade=14.5 | avg Flesch Ease=43.4 | avg sentence=29.3 words | clutter hits=0 | audio alignment failures=0
Perceptual Photo Dedup (threshold<=6): 168 unique plates | duplicate covers=0 | shared across stories=0 | near-duplicates=0

Films catalog: 20 (5 MACE/BFI + 15 YouTube) | used: 5 archive, 15 YouTube
Pre-verified timestamps from overviewData.ts: {'iAAhVvActs4': 520}
```

- **Tone balance (48 / 48):** `dramatic: 7`, `eerie: 7`, `everyday: 7`, `investigative: 7`, `tragic: 6`, `uncanny: 6`, `uplifting: 8`.
- **Perceptual photo dedup:** **168** unique plates across covers and inline cues (`0` duplicate covers, `0` cross-story shared plates, `0` perceptual near-duplicates, `0` `wider_potteries_unpinned` leaks).
- **Audio alignment:** `src/test/storyAudioAlignment.test.tsx` passed **5 / 5** tests across all 48 Stories (including the 24 newly re-scripted Stories).

### 3. `faster-whisper` (`small.en`) Word-for-Word Verification — All 48 Generated MP3 Tracks (48 / 48 PASS)

All 48 MP3 tracks (`24` Stories × `2` Chatterbox-Turbo v5 British Midlands voices) were audited word-for-word using local `faster-whisper` (`small.en`, `int8`, CPU).

**Re-takes performed and why (8 tracks total, 2 required a second spoken-pacing pass):**
- `story:coal-miners-under-bucknall` (`female`): Initial take dropped `"1922"` in `"abandoned-mine plans from 1890 to 1922"`; refined spoken pacing to `"abandoned mine plans from 1890 through 1922"` and re-voiced until Whisper confirmed all 10 historical years (`1831`–`1922`).
- `story:bucknall-hospital-and-ash-hall` (`female`): Initial take slurred `"279 in 1898"` into `"1890"` inside a dense cluster of six numerals; refined spoken phrasing to `"and 279 cases in 1898"` and re-voiced until Whisper confirmed all 13 years (`1893`–`2013`).
- `story:steam-trains-down-the-road` (`female`, `male`), `story:corridor-inns-and-pubs` (`female`), `story:corridor-coops-workingmens-clubs-and-retail` (`female`, `male`), and `story:corridor-secondary-nursery-catholic-schools` (`female`): Re-voiced after tightening spoken phrasing (`"London Gazette notices"` → `"official notices"` and clearer Education Act cadence) so spoken narration stays crisp and matches the updated `audioNarrationScripts.json` word-for-word.

| # | Track ID | Voice | Duration | Words (Act/Exp, Ratio) | Recall | Years | Pass / Retake | Result |
| ---: | --- | --- | ---: | --- | ---: | --- | --- | --- |
| 1 | `story:corridor-secondary-nursery-catholic-schools` | female | 94.4s | 242/241 (1.00) | 0.93 | OK | Retaken | **PASS** |
| 2 | `story:corridor-secondary-nursery-catholic-schools` | male | 99.9s | 245/241 (1.02) | 0.92 | OK | Pass 1 | **PASS** |
| 3 | `story:corridor-sanitary-ware-and-china-works` | female | 99.2s | 253/251 (1.01) | 0.88 | OK | Pass 1 | **PASS** |
| 4 | `story:corridor-sanitary-ware-and-china-works` | male | 107.7s | 253/251 (1.01) | 0.89 | OK | Pass 1 | **PASS** |
| 5 | `story:hanley-power-station-and-caldon-flint-mills` | female | 97.8s | 232/236 (0.98) | 0.85 | OK | Pass 1 | **PASS** |
| 6 | `story:hanley-power-station-and-caldon-flint-mills` | male | 104.5s | 234/236 (0.99) | 0.87 | OK | Pass 1 | **PASS** |
| 7 | `story:corridor-coops-workingmens-clubs-and-retail` | female | 93.7s | 261/268 (0.97) | 0.85 | OK | Retaken | **PASS** |
| 8 | `story:corridor-coops-workingmens-clubs-and-retail` | male | 99.2s | 262/268 (0.98) | 0.88 | OK | Retaken | **PASS** |
| 9 | `story:hanley-cemetery-and-victorian-parishes` | female | 98.8s | 250/247 (1.01) | 0.93 | OK | Pass 1 | **PASS** |
| 10 | `story:hanley-cemetery-and-victorian-parishes` | male | 105.6s | 250/247 (1.01) | 0.92 | OK | Pass 1 | **PASS** |
| 11 | `story:steam-trains-down-the-road` | female | 86.6s | 237/238 (1.00) | 0.97 | OK | Retaken | **PASS** |
| 12 | `story:steam-trains-down-the-road` | male | 93.4s | 236/238 (0.99) | 0.94 | OK | Retaken | **PASS** |
| 13 | `story:turnpike-road-and-buses` | female | 92.8s | 245/241 (1.02) | 0.86 | OK | Pass 1 | **PASS** |
| 14 | `story:turnpike-road-and-buses` | male | 99.8s | 241/241 (1.00) | 0.93 | OK | Pass 1 | **PASS** |
| 15 | `story:narrowboats-caldon-canal` | female | 79.8s | 224/223 (1.00) | 0.95 | OK | Pass 1 | **PASS** |
| 16 | `story:narrowboats-caldon-canal` | male | 83.3s | 223/223 (1.00) | 0.95 | OK | Pass 1 | **PASS** |
| 17 | `story:northwood-park-schools-and-loop-line` | female | 84.9s | 217/218 (0.99) | 0.89 | OK | Pass 1 | **PASS** |
| 18 | `story:northwood-park-schools-and-loop-line` | male | 90.4s | 215/218 (0.99) | 0.89 | OK | Pass 1 | **PASS** |
| 19 | `story:statutory-heritage-caldon-and-abbey` | female | 83.3s | 208/208 (1.00) | 0.85 | OK | Pass 1 | **PASS** |
| 20 | `story:statutory-heritage-caldon-and-abbey` | male | 90.4s | 207/208 (0.99) | 0.89 | OK | Pass 1 | **PASS** |
| 21 | `story:canal-milemarker-winding-hole` | female | 62.5s | 197/194 (1.01) | 0.85 | OK | Pass 1 | **PASS** |
| 22 | `story:canal-milemarker-winding-hole` | male | 68.3s | 195/194 (1.00) | 0.92 | OK | Pass 1 | **PASS** |
| 23 | `story:when-bombs-fell-1942` | female | 61.8s | 177/179 (0.99) | 0.92 | OK | Pass 1 | **PASS** |
| 24 | `story:when-bombs-fell-1942` | male | 64.9s | 178/179 (0.99) | 0.94 | OK | Pass 1 | **PASS** |
| 25 | `story:secret-wwi-gas-depot` | female | 92.0s | 231/231 (1.00) | 0.93 | OK | Pass 1 | **PASS** |
| 26 | `story:secret-wwi-gas-depot` | male | 98.5s | 233/231 (1.01) | 0.92 | OK | Pass 1 | **PASS** |
| 27 | `story:coal-miners-under-bucknall` | female | 100.1s | 253/258 (0.98) | 0.85 | OK | Retaken | **PASS** |
| 28 | `story:coal-miners-under-bucknall` | male | 110.5s | 260/258 (1.01) | 0.92 | OK | Pass 1 | **PASS** |
| 29 | `story:waterwheel-flint-mill` | female | 72.9s | 202/202 (1.00) | 0.87 | OK | Pass 1 | **PASS** |
| 30 | `story:waterwheel-flint-mill` | male | 76.1s | 198/202 (0.98) | 0.87 | OK | Pass 1 | **PASS** |
| 31 | `story:potteries-unrest-1842-and-clean-air` | female | 90.9s | 234/237 (0.99) | 0.89 | OK | Pass 1 | **PASS** |
| 32 | `story:potteries-unrest-1842-and-clean-air` | male | 95.8s | 237/237 (1.00) | 0.92 | OK | Pass 1 | **PASS** |
| 33 | `story:glowing-steel-ivy-house-foundry` | female | 67.8s | 197/193 (1.02) | 0.92 | OK | Pass 1 | **PASS** |
| 34 | `story:glowing-steel-ivy-house-foundry` | male | 73.9s | 196/193 (1.02) | 0.92 | OK | Pass 1 | **PASS** |
| 35 | `story:young-river-trent` | female | 67.0s | 191/186 (1.03) | 0.89 | OK | Pass 1 | **PASS** |
| 36 | `story:young-river-trent` | male | 72.0s | 189/186 (1.02) | 0.90 | OK | Pass 1 | **PASS** |
| 37 | `story:finney-gardens-brass-bands` | female | 75.8s | 199/202 (0.98) | 0.91 | OK | Pass 1 | **PASS** |
| 38 | `story:finney-gardens-brass-bands` | male | 81.3s | 202/202 (1.00) | 0.91 | OK | Pass 1 | **PASS** |
| 39 | `story:carmountside-and-bucknall-war-memorials` | female | 70.6s | 192/186 (1.03) | 0.86 | OK | Pass 1 | **PASS** |
| 40 | `story:carmountside-and-bucknall-war-memorials` | male | 79.2s | 191/186 (1.03) | 0.93 | OK | Pass 1 | **PASS** |
| 41 | `story:village-school-and-st-marys` | female | 95.5s | 239/244 (0.98) | 0.85 | OK | Pass 1 | **PASS** |
| 42 | `story:village-school-and-st-marys` | male | 103.4s | 242/244 (0.99) | 0.86 | OK | Pass 1 | **PASS** |
| 43 | `story:corridor-inns-and-pubs` | female | 93.6s | 248/242 (1.02) | 0.85 | OK | Retaken | **PASS** |
| 44 | `story:corridor-inns-and-pubs` | male | 99.2s | 242/242 (1.00) | 0.87 | OK | Pass 1 | **PASS** |
| 45 | `story:bucknall-hospital-and-ash-hall` | female | 96.1s | 228/230 (0.99) | 0.90 | OK | Retaken | **PASS** |
| 46 | `story:bucknall-hospital-and-ash-hall` | male | 101.8s | 228/229 (1.00) | 0.90 | OK | Pass 1 | **PASS** |
| 47 | `story:monks-of-hulton-abbey` | female | 77.8s | 196/196 (1.00) | 0.93 | OK | Pass 1 | **PASS** |
| 48 | `story:monks-of-hulton-abbey` | male | 82.5s | 196/196 (1.00) | 0.93 | OK | Pass 1 | **PASS** |

### 4. Deviations, Warnings & Notes (Chunk 3A)
- **Untouched tracks preserved:** All 24 legacy `guided-*` MP3 tracks and all 48 existing `extension` Story MP3 tracks (for the 24 non-Phase-6B extension Stories) were left completely untouched in `public/audio/` and `src/data/audioNarrationScripts.json`, ready for re-voicing in **Chunk 3B**.
- **Whisper phonetic spelling notes:** Local Staffordshire toponyms (`Caldon` → `Colden`/`Cordon`/`Caulden`, `Bucknall` → `Bucknell`, `Sneyd Green` → `Sneed Green`, `Birches Head` → `Burchees Head`) and s-assimilation (`1960s schoolyard` → `1960 schoolyard`) are standard `faster-whisper small.en` orthographic variations on British Midlands speech; manual transcript inspection confirmed zero actual loops, stutters, dropped sentences, or misspoken years across all 48 tracks.
- **Audio manifest revision parity:** `audioManifest.json` retains `version: 5` and synchronized `durationSec` / `bytes` metadata for all 60 tracks (120 MP3 files, 68.02 MB total).



