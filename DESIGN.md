# DESIGN.md — Bucknall & the Caldon Canal Local History & House Archive

## 1. Visual Identity & Aesthetic Direction
- **Theme:** British Archival Editorial meets Museum Guide & Walkable Local History.
- **Mood:** Warm, welcoming, photo-forward local-history guide for walks around Bucknall, Hanley, Abbey Hulton, and the Caldon Canal — paired with a dedicated, museum-grade house-history dossier for **962 Leek Road** inside the **Our House** tab. Evokes Staffordshire red-brick terraces, blue-brick plinths, Ordnance Survey paper maps, and National Trust / English Heritage walking guides.
- **Zero-Fake-Data Rule:** Every story, date, house number, resident biography, sold price, archive reference, and photograph in this repository is verified primary/secondary evidence. Never invent placeholder residents, synthetic prices, or unverified pre-1950s house numbers for No. 962.

## 2. Colour Palette
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `paper-bg` | `#F7F4EE` | Primary page canvas (warm archival rag paper) |
| `card-surface` | `#FFFFFF` | Elevated story cards, tables, modals |
| `surface-muted` | `#EFEAE0` | Subtle callouts, table headers, filter pills |
| `ink-primary` | `#1E1C1A` | Body copy & headings |
| `ink-secondary` | `#57524C` | Captions, metadata, secondary labels |
| `potteries-brick` | `#9B3D26` | Primary accent (Edwardian red brick, active tabs, PWA `theme_color`, highlights for No. 962) |
| `blue-brick` | `#2B3A4A` | Secondary accent (Staffordshire blue-brick plinth, archive reference badges) |
| `brass-gold` | `#B08434` | Heritage accents, WWI / civic callouts |
| `border-hairline` | `#DFD8CC` | 1px editorial dividers and passive card borders |
| `border-interactive` | `#8C8377` | WCAG 1.4.11 (>= 3:1) borders on interactive controls, inputs, buttons and cards |

## 3. Typography
- **Display / Headings:** `Newsreader` (serif), weights 600–700, tight tracking (`-0.02em`).
- **Body / UI:** `Inter` (sans-serif), 15–16px base, `1.6` line-height.
- **Archival References, Grid Refs & Prices (Our House / Sources):** `JetBrains Mono` (monospace), `13px`, tabular numerals (`tabular-nums`), kept tucked inside collapsible `Sources` panels and the **Our House** research section so public storytelling surfaces stay clean and readable.

## 4. Layout & Spacing
- Max container width `1200px` (`max-w-6xl`), generous editorial margins (`px-4 sm:px-6 lg:px-8`).
- Mobile-first navigation: fixed bottom navigation bar on phones (`< md`) and sticky top navigation bar on desktop across 5 primary destinations: Explore (walking-distance local history with 15 read-aloud stories, 3 Walking Adventures, printable trail sheets, and curated Archival & Local Films), Historic Map (Time Travel Map), 1271-Image Gallery (Pictures), Timeline (Deep Time–2026), and Our House (dedicated 962 Leek Road section with Print Dossier and sub-tabs for Overview, Terrace & Architecture, Residents, Sold Prices, Archive Checklist, and Sources).
- Primary sections and cards use `rounded-2xl` (nested sub-cards `rounded-xl`), `border-border-hairline` (`1px solid #DFD8CC`), subtle elevation (`shadow-card`, elevating to `shadow-floating` on interactive hover), and generous breathing room (`p-5` / `p-6`).

## 5. Key Components
- **Explore Story Landing & Walking Adventures:** Full-bleed dark-scrim heritage hero with a "Start a Story Walk" CTA, 3 horizontal-swipeable themed Walking Adventures (*Trains & Canal Walk*, *Coal, Mills & Wartime Secrets*, *Abbey, Park & Old Village*) integrated into the 5-walkthrough registry with printable trail sheets, a persistent **Family Walk Stamp Book** tracker, and photo-forward story cards for all 15 verified local stories (`src/data/localStories.ts`).
- **Full-Screen Story Reader Modal:** Native `<dialog>` mobile sheet / desktop reader with zoomable historic photograph, companion photo gallery strip, **Listen Together** read-aloud audio synthesis, conversational read-aloud paragraphs, **"What to spot today"** callout, **"Did you know?"** box, **"Show on Map"** jump button, collapsible **"Archive sources"** disclosure, and Previous/Next story navigation.
- **Time Travel Map & Guided Era Tour:** Leaflet corridor map plotting 114 map landmarks (6 core landmarks and 108 geo-tagged archive pins) with marker clustering and live GPS tracking, prominent Today↔1888 NLS historic OS opacity slider (20 historic overlays) with calibrated local-plate fallback, BGS 1:50,000 geology WMS layers, EA 1m LiDAR DTM Hillshade WMS relief, 69 BGS onshore boreholes (60 with direct SOBI PDF scan logs), 30 statutory heritage records (3 Conservation Areas + 1 Grade II* Registered Park and Garden + 23 Grade II Listed Buildings + 3 Scheduled Monuments), live OSGB36 National Grid readout, interactive distance & area measurement, "Read Full Story" links into the Story Reader, and a 6-stop Guided Era Tour plus an Industrial Mining & Railway Tour.
- **Pictures Gallery + Then & Now Comparison + Lightbox:** Clean 2-column mobile / 3–4 column desktop visual grid across all 1271 verified images (`Architecture & 962`, `Historic Photographs`, `Maps & Aerials`, `Archive Records`, `Geology & Mining`) with a curated Then & Now wipe/side-by-side comparison viewer, chronological/licence/georeferenced filters, and full-resolution pan-zoom lightbox inspection with citation copy.
- **Chronological Timeline:** Illustrated vertical editorial rail from Deep Time (`~315–310 Ma`) to `2026` with a synchronized sticky Era Map Panel, plain-English era pills, `Show on Map` links, and collapsed `Sources` disclosures.
- **Our House (962 Leek Road Research Dossier):** Dedicated section housing the Print Dossier button, split Hero Evidence Banner, Interactive 41-Bay Terrace Diagram (`938/938a + 940–978`, central passage, `980–1018`), Residents, Sold Prices (with inline SVG price-trend chart, `£/m²` comparison, and CSV/JSON export), and Archive Checklist (with per-task research notes and CSV/JSON backup/restore).

## 6. Do's & Don'ts for Stitch / Stitch Loop
- **DO** preserve UK English spelling (`renumbering`, `councillor`, `programme`, `neighbourhood`, `£`).
- **DO** keep all 1271 images in `public/images/` accurately captioned and attributed (Past Track / Stoke City Archives, Ben Brooksbank CC BY-SA 2.0, ThePotteries.org, BGS, Coal Authority, TNA, Canal & River Trust Collections, Historic England / Britain from Above, Science Museum Group / National Railway Museum, Wellcome Collection).
- **DO** keep No. 962's pre-1950s Trent Terrace number explicitly marked as *Unproven — awaiting IR 58 / 1950s schedule* until verified.
- **DON'T** expose raw OS grid refs, archive codes, or house-dossier framing on the main Explore, Pictures, or Timeline browsing surfaces — keep citations quietly accessible inside collapsible `Sources` disclosures and the **Our House** section.
- **DON'T** confuse this terrace with the other Trent Terrace on Ball Lane, Norton Green (`ST6 8PE`), or The Terrace Inn (`185 Leek Road`).
- **DON'T** introduce dark neon cyberpunk styling or generic stock photography.
