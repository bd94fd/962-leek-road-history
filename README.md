# Bucknall & the Caldon Canal — Local History on Foot & 962 Leek Road Archive

A mobile-first, offline-capable PWA local-history walking guide, 24-story read-aloud reader, 1692-image archival gallery, and complete 15-section house-history dossier tracing **Bucknall, Hanley, Abbey Hulton, the Caldon Canal**, and **962 Leek Road** (formerly **Trent Terrace**, Stoke-on-Trent, `ST1 6AT`) from Deep Time (`~315–310 Ma`) to `2026`.

## What's Inside
- **`src/`** — React 19 + TypeScript + Vite + Tailwind CSS v4 mobile-first local history & house-archive web app (with `public/manifest.webmanifest` & `public/sw.js` PWA shell) organised into 3 clear primary doors:
  - **Stories (`src/data/localStories.ts`, `StoryReaderModal.tsx`, `LookAroundYouPanel.tsx`)** — Compact mobile heritage hero with **Look Around You** 30-second local compass (7 verified Bucknall/Potteries landmark anchors + optional GPS fallback), local theme filter pills, 24 photo-forward read-aloud local history stories above the fold (with direct *See all nearby photos* links into the Pictures gallery), a collapsible **Trails & Passport** drawer (3 curated **Walking Adventures** with printable trail sheets + persistent **Family Walk Stamp Book**), and a full-screen Story Reader modal (**Listen Together** audio narration, one-tap **Share Story**, quiet verified-sources pill, *Quick Fact · Show a Kid* & *Look for this today* above paragraph 1, inline finger-swipe **Then & Now** slider, factual *Who Lived Nearby?* census & directory snapshot, tappable *Local Words Explained* Potteries glossary, *Show on Map*, and collapsible *Archive sources*) plus curated Archival & Local Films
  - **Map (Tap & See Historic Map)** — Interactive full-bleed Leaflet map plotting **114 map landmarks** with a clean **1900 Map / Today** toggle, colour-coded local theme pills, **Look Around You**, direct *Read the story* links, and a collapsed-by-default **More map tools** drawer housing the Today↔1888 OS opacity slider, Split/Spyglass/Side-by-Side compare modes, BGS geology & EA 1m LiDAR relief layers, marker clustering, live GPS location tracking, and 2 Guided Tours (6-stop Guided Era Tour + 6-stop Industrial Mining & Railway Tour)
  - **962 & Archive** — Dedicated research & full-archive section for 962 Leek Road / Trent Terrace with Print Dossier and 8 sub-tabs: Overview & Audit, 41-Bay Terrace Visualiser, WWI & Civic Resident Biographies, **1692-Image Pictures Gallery** (2-column mobile / 3–4 column desktop visual grid with Then & Now compare & Lightbox), **Illustrated Timeline (Deep Time–2026)** (9-chapter Story Chapters by Era browser + one-tap Full Archive Chronology), 31-Year HM Land Registry Sold-Price Tracker, Archive Checklist, and Sources (all legacy `#tab=` deep-links preserved)
- **`public/images/`** — All **1692 verified historic photographs, Ordnance Survey maps, aerials, floorplans, geology/mining layers, and archive screenshots** (plus **8254 optimized WebP and AVIF derivatives** under `public/images/optimized/`)
- **`docs/962_leek_road_dossier.md`** — Complete Deep Historical Edition dossier
- **`DESIGN.md`** — Native **Google Stitch** design-system specification

## Connecting to Google Stitch & Stitch Loop
1. **Google Stitch Loop (`stitch.google.com/loop/`):**
   - Connect this repository (`bd94fd/962-leek-road-history`) in Stitch Loop.
   - Set your optimisation or feature goals (e.g. interactive map overlay, print-to-PDF dossier view, accessibility polish, or adding new census/deed records as you obtain them). Stitch Loop will iterate and open Pull Requests for your review.
2. **Google Stitch (`stitch.google.com`):**
   - Open your Stitch project → **Settings → Design System → Import `DESIGN.md`** and select `DESIGN.md` from this repo to design additional screens in the exact same Potteries heritage style.

## Local Development
- **Node.js:** Requires **Node.js 22 LTS (`>=22.18.0`)** (pinned in `.nvmrc` and `package.json#engines`; run `nvm use` or let your version manager switch automatically).
- **Pre-commit hooks:** `npm install` runs `npm run prepare` to configure Husky + `lint-staged` automatically (see [`AGENTS.md`](AGENTS.md) for local verification and hook rules).

```bash
nvm use
npm install
npm run dev
npm run verify
```

### Verification, Asset & Build Commands
- `npm run dev` — Start the Vite local development server.
- `npm run preview` — Preview the production Vite build locally.
- `npm run verify` — Run the full CI verification gate locally (`validate:records`, `typecheck`, `check`, `check:assets`, `check:links`, `check:archive`, `check:tokens`, `check:exports`, `test`, `build:bundle`, and `check:dist`) — 100% deterministic offline.
- `npm run validate:records` — Validate `src/data/archivalRecords.json` against `src/data/archivalRecords.schema.json` and provenance guardrails.
- `npm run typecheck` — Run strict TypeScript typechecking (`tsc --noEmit`).
- `npm run check` — Run unified Biome linting, formatting, and import-order checks (`biome check --error-on-warnings .`) across `src/`, `scripts/`, `scripts/research/`, `public/sw.js`, and `vite.config.ts`.
- `npm run lint` — Run Biome strict linting (`biome lint --error-on-warnings .`) across `src/`, `scripts/`, `scripts/research/`, `public/sw.js`, and `vite.config.ts`.
- `npm run format` — Auto-format tracked code and scripts with Biome (`biome format --write .`).
- `npm run format:check` — Verify Biome formatting without modifying files (`biome format .`).
- `npm run check:assets` — Validate `src/data/imageManifest.json` against `src/data/imageManifest.schema.json` and verify parity across `public/images/`, `public/images/optimized/`, `src/data/imageVariants.json`, `src/data/overviewData.ts`, `docs/962_leek_road_dossier.md` captions, `README.md`, and `DESIGN.md`.
- `npm run check:links` — Offline validation of external HTTPS URLs, markdown links, and checklist references.
- `npm run check:links:live` — Live HTTP probe of non-allowlisted external URLs (skips bot-blocked domains in `scripts/link-allowlist.json`).
- `npm run check:archive` — Validate source IDs, forbidden domains, 41-bay terrace geometry, EPC/HMLR invariants, dossier-to-app video parity, and `README.md` / `DESIGN.md` / `AGENTS.md` metadata parity.
- `npm run check:tokens` — Enforce Tailwind v4 `@theme` archival colour tokens and 3-tier elevation utilities (`shadow-card`, `shadow-floating`, `shadow-modal`) across `src/` and `index.html`.
- `npm run check:exports` — Statically verify that every runtime export in production `src/` modules has at least one non-test caller (preventing dead or test-only exports).
- `npm run check:dist` — Verify production `dist/` output (`dist/index.html`, `dist/_headers`, non-empty `dist/images/optimized/`, and zero leaked raw `.png`/`.jpg`/`.jpeg` files in `dist/images/`).
- `npm run optimize:images` — Generate responsive WebP and AVIF derivatives (8254 files: 4135 WebP + 4119 AVIF) in `public/images/optimized/` and update `src/data/imageVariants.json`, `src/data/heroVariant.json`, `src/data/heroManifest.json`, and `src/data/exploreMedia.json`.
- `npm run sync:commons` — Download and normalize Wikimedia Commons assets from `src/data/commonsSources.json` into `public/images/`, update `src/data/imageManifest.json` with UK dates and canonical licences, and sync dossier captions.
- `npm run sync:pasttrack` — Fetch unwatermarked `og:image` JPEGs from `src/data/pastTrackSources.json` into `public/images/`, merge attributed Staffordshire Past Track provenance into `src/data/imageManifest.json`, and sync dossier captions.
- `npm run sync:crt` — Fetch verified Caldon Canal photographs and engineering plans from `src/data/canalRiverTrustSources.json` into `public/images/`, merge attributed Canal & River Trust Collections provenance into `src/data/imageManifest.json`, and sync dossier captions (`--only-missing` supported).
- `npm run sync:dossier` — Synchronise local image alt captions in `docs/962_leek_road_dossier.md` in place from `src/data/imageManifest.json`.
- `npm run sync:storytelling-indexes` — Deterministically regenerate the lightweight eager storytelling indexes (`src/data/comparisonPairsIndex.ts`, `src/data/walkthroughsIndex.ts`, `src/data/sourceBacklinks.json`, `src/data/mapPlatesIndex.json`, and `src/data/timelineSpatialPlatesIndex.json`) via `scripts/generate-storytelling-indexes.mjs` (`--backlinks` regenerates backlinks; `--check` verifies zero drift).
- `npm test` (`npm run test`) — Run the Vitest UI & data test suite.
- `npm run test:smoke` — Run the fast `<App />` shell smoke test suite (`src/App.test.tsx`, `src/test/wave13AppSmoke.test.tsx`, `src/test/wave62AppFlowsSmoke.test.tsx`, and `src/test/wave70OfflineMapBannerSmoke.test.tsx`).
- `npm run build:bundle` — Run `node scripts/generate-storytelling-indexes.mjs --backlinks` followed by the Vite production bundle (`vite build`) and the static landing-shell prerender (`node scripts/prerender-landing.mjs`) without re-running pre-build validation checks.
- `npm run build` — Run `npm run validate:records`, `npm run typecheck`, and `npm run build:bundle`.
- `npm run prepare` — Install Husky Git hooks locally (executed automatically by `npm install`).

## Interactive Historic Map (`#tab=map`)
The lazy-loaded **Historic Map** tab uses **Leaflet** with 100% free, no-API-key open map infrastructure centred on **962 Leek Road / Trent Terrace** (`53.02656°N, -2.15276°W` · OS Grid `SJ 898 477` · `ST1 6AT`):
- **Modern Base Layers:** OpenStreetMap Standard (`© OpenStreetMap contributors`) and Esri World Imagery aerial photography (`© Esri, Maxar, Earthstar Geographics`).
- **Historic Ordnance Survey Overlays & Time-Travel Slider:** Smooth 0%–100% opacity fading (with Modern 0%, Split 50%, Historic 100% presets) across **20 historic map overlays** — National Library of Scotland (NLS) open historic OS & BGS tile series (`OS 6-inch 2nd Ed. 1888–1913`, `OS 6-inch 1st Ed. Staffordshire 1874–1890`, `OS 25-inch Staffordshire 1898–1900`, `OS One-Inch 2nd Ed. 1898–1904`, `OS One-Inch Popular 1919–1926`, `1930s Land Utilisation Survey`, `OS 1:25,000 First Series Colour 1937–1961`, `OS One-Inch New Popular 1945–1947`, `OS 1:10,560 National Grid 1949–1969`, `Historic BGS Sheet 123 Geology`, and additional calibrated historic plates) plus the georeferenced `1902 Bucknall Hospital Block Plan (Wellcome V0047600)`.
- **Underground Colliery, Geology, Borehole & Statutory Heritage Overlays:** Toggleable live **British Geological Survey (BGS)** 1:50,000 WMS layers (`Bedrock / Pennine Middle Coal Measures`, `Superficial Deposits / River Trent Alluvium`, `Coal Seams & Faults`, `Artificial & Worked Ground`; *Contains British Geological Survey materials © UKRI, OGL v3.0*), **69 BGS onshore boreholes** across the Bucknall corridor (60 with direct open SOBI PDF scan logs), **30 statutory heritage records** (3 Conservation Areas + 1 Grade II* Registered Park and Garden + 23 Grade II Listed Buildings + 3 Scheduled Monuments), the 41-bay Trent Terrace footprint, and direct lightbox buttons for the 2026 **Mining Remediation Authority** plates.
- **Geo-Tagged Landmarks, Multi-Tour Explorer, OSGB36 Measurement & Open Street Views:** Plots **114 map landmarks** (6 core corridor landmarks and 108 geo-tagged archive pins) plus a **6-stop Guided Era Tour** and **Industrial Mining & Railway Tour** with an accessible keyboard directory, calibrated local-plate offline fallback, live OSGB36 National Grid coordinate readout, interactive distance/area measurement, WebP plate previews, Lightbox pan-zoom inspection, and free deep links to **Panoramax**, **Mapillary**, **Geograph UK**, and **NLS Side-by-Side**.

## On-Demand Open-Archive Research Pipelines
Lightweight Node ESM scripts under `scripts/research/` query free public UK & archival APIs on demand (never executed during offline CI `npm run verify`). All research scripts share a gitignored `.cache/` disk TTL cache (`--no-cache`, `--cache-ttl <seconds>`), canonical URL deduplication, a shared max-concurrency-2 guard with bounded retries, and the Norton Green (`ST6 8PE`) / disallowed-domain governance gate. Every script supports `--help`, `--json`, and `--out <path>`:
- `npm run research:geograph` (`scripts/research/query-geograph.mjs`) — Queries the Geograph UK GeoJSON API across OS grid squares `SJ9047`, `SJ8947`, `SJ9046`, `SJ9048`, and `SJ9147` for CC-licensed corridor photography.
- `npm run research:ia` (`scripts/research/query-internet-archive.mjs`) — Queries Internet Archive Advanced Search for `"Trent Terrace"`, `"Trent-terr"`, `"Leek Road, Bucknall"`, and `"Abbey Road, Hanley"`, outputting direct BookReader & IIIF manifest URLs.
- `npm run research:uk-gov` (`scripts/research/query-uk-open-data.mjs`) — Queries The National Archives (TNA) Discovery API, `planning.data.gov.uk` (brownfield/conservation/heritage entities near `ST1 6AT`), The London Gazette public JSON feed, and optional GOV.UK EPC Open Data API (when `EPC_API_EMAIL` and `EPC_API_KEY` are set).
- `npm run research:firecrawl` (`scripts/research/crawl-firecrawl.mjs`) — Quota-enforced, disk-cached Firecrawl CLI (set `FIRECRAWL_API_KEY`; free-tier safe with max concurrency 2, 1,000-credit monthly ledger under `.cache/firecrawl/quota-ledger.json`, 7-day cache TTL, `--allowlisted`, `--dry-run`, `--mode scrape|extract`, `--max-credits`, and `--max-pages <= 5`) that outputs reviewable `archivalRecords.schema.json`-compatible drafts without auto-overwriting `src/data/archivalRecords.json`.
- `npm run research:secondary` (`scripts/research/discover-secondary-leads.mjs`) — Zero-dependency direct HTTP/RSS harvester over curated corridor seeds (`scripts/research/secondary-seeds.json` covering all 9 eastern corridor localities) with disk TTL cache under `.cache/secondary-leads/`, concurrency cap 2, `--dry-run`, `--locality`, `--seed`, `--max-pages`, and strict `secondaryLeads.schema.json` quarantine (never overwrites `src/data/archivalRecords.json` or `src/data/sources.ts`).

## Hugging Face Open Dataset Export & Archival OCR Helper
- `npm run export:hf-dataset` (`scripts/export-hf-dataset.mjs`) — Offline exporter that writes **24 normalized `.jsonl` splits** (`terrace_ledger.jsonl`, `timeline.jsonl`, `residents.jsonl`, `sources.jsonl`, `landmarks.jsonl`, `prices.jsonl`, `guided_tour.jsonl`, `image_manifest.jsonl`, `local_stories.jsonl`, `walking_adventures.jsonl`, `archival_catalogue.jsonl`, `excluded_homonyms.jsonl`, `archives.jsonl`, `follow_up_tasks.jsonl`, `bgs_boreholes.jsonl`, `statutory_heritage.jsonl`, `comparison_pairs.jsonl`, `timeline_spatial_layers.jsonl`, `historic_aerial_views.jsonl`, `videos.jsonl`, `walkthroughs.jsonl`, `map_layers.jsonl`, `key_facts.jsonl`, `audit_corrections.jsonl`), a complete multi-license Hugging Face Dataset Card (`README.md` with YAML frontmatter), and `SHA256SUMS.txt` into `dist/hf-dataset/` (gitignored; 26 allowlisted files total). **Private image binaries under `public/images/` and quarantined unverified leads in `src/data/secondaryLeads.json` are strictly excluded** and verified before any upload.
- `npm run generate:audio` (`scripts/generate-audio-tours.py`) — On-demand generator (network-dependent; never run in offline CI) that synthesizes 64 kbps mono MP3 audio tracks for every walking story and guided era tour stop in British Male (`en-GB-OliverNeural`) and British Female (`en-GB-HollieNeural`) voices with gentle North Staffordshire pronunciation tuning under `public/audio/` and updates `src/data/audioManifest.json`.
- **Automated Dataset Publishing (`.github/workflows/publish-hf-dataset.yml`):** Automatically triggers after `CI` succeeds on `main` via `workflow_run` (or via `workflow_call` from auto-merge, or manually via **Actions → Publish Hugging Face Dataset** on `main`, which runs `npm run verify` inline), exports `dist/hf-dataset/`, verifies all 26 allowlisted files (including `sha256sum -c SHA256SUMS.txt`) and confirms no image/PDF binaries (including `.avif`) are present, archives a commit-scoped workflow artifact, and publishes the open structured dataset to [`Bd94/962-leek-road-history-archive`](https://huggingface.co/datasets/Bd94/962-leek-road-history-archive).
  - **One-time setup:** Under **Settings → Environments**, create a `huggingface-dataset` environment restricted to the `main` branch and add a Hugging Face access token with **Write** permission as `HF_TOKEN` (repository-level fallback also works). Automatic `workflow_run` publishes skip cleanly with a notice if `HF_TOKEN` is unset; manual `workflow_dispatch` fails fast if `HF_TOKEN` is missing or if triggered off `main`.
- `npm run research:ocr -- --input <scan.png> --archive-ref "<ref>" --out draft.json` (`scripts/research/ocr-archival-scan.mjs`) — On-demand archival OCR helper supporting the free **Hugging Face Inference API** (set `HF_TOKEN`; defaults to `Qwen/Qwen2.5-VL-7B-Instruct`, also supports `microsoft/trocr-base-printed`) with a `--local` fallback for open-source `tesseract` OCR, outputting structured JSON transcription drafts compatible with `src/data/archivalRecords.json`.

## Deployment (Cloudflare Pages)
Automated production deploys trigger after `CI` succeeds on `main` via `workflow_run` (and manual runs via **Actions → Deploy to Cloudflare Pages** on `main` run `npm run verify` inline) before packaging a checksummed release bundle artifact and deploying `dist/` to Cloudflare Pages via `.github/workflows/deploy-cloudflare-pages.yml`. Automatic runs check Cloudflare secrets in a lightweight `check-credentials` job before building and skip cleanly when secrets are unset; manual `workflow_dispatch` fails fast if secrets are missing or if triggered off `main`.

- **Preview builds (`wrangler.jsonc`) vs. `main` deploys:** The repository root includes a minimal static-asset `wrangler.jsonc` (`name: "962-leek-road-history"`, `assets.directory: "./dist"`) so Cloudflare Workers Builds preview checks have a deterministic static build target on pull requests. Pull request preview checks are informational only—GitHub Actions **`Verify`** (`.github/workflows/ci.yml`) is the sole authoritative PR merge gate, and production releases always deploy from `main` via `.github/workflows/deploy-cloudflare-pages.yml`.

One-time setup to host the private archive for mobile and desktop viewing:
1. **Create the Cloudflare Pages project:**
   - In the Cloudflare dashboard (**Workers & Pages → Create → Pages → Direct Upload**), create a project named `962-leek-road-history` (or let Wrangler deploy to `962-leek-road-history` / a custom name set via `CLOUDFLARE_PAGES_PROJECT`).
2. **Create the `cloudflare-pages` GitHub Environment & secrets:**
   - In this repository, open **Settings → Environments**, create an environment named `cloudflare-pages`, and restrict its deployment branch policy to `main`.
   - Under the `cloudflare-pages` environment **Secrets** (or repository **Secrets and variables → Actions**), add:
     - `CLOUDFLARE_API_TOKEN` — a Cloudflare API token with **Account → Cloudflare Pages → Edit** permission.
     - `CLOUDFLARE_ACCOUNT_ID` — your Cloudflare Account ID (visible in the Cloudflare dashboard URL or Workers & Pages overview).
   - *(Optional)* Under **Variables**, add `CLOUDFLARE_PAGES_PROJECT` if your Cloudflare Pages project name differs from the default `962-leek-road-history`.
3. **Protect the private archive with Cloudflare Access (Zero Trust):**
   - Open your Pages project in the Cloudflare dashboard → **Settings → General → Enable Access policy** (Cloudflare Zero Trust).
   - Restrict access to your email address/account (e.g. one-time PIN or identity provider) so the archive stays private while remaining easy to open on mobile and desktop.
