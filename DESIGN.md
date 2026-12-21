# DESIGN.md — Bucknall & the Caldon Canal Local History & House Archive

## 1. Visual Identity & Aesthetic Direction
- **Theme:** British Archival Editorial meets Museum Guide & Walkable Local History.
- **Mood:** Warm, welcoming, photo-forward local-history guide for walks around Bucknall, Hanley, Abbey Hulton, and the Caldon Canal — paired with a dedicated, museum-grade house-history dossier for **962 Leek Road** inside the **962 & Archive** tab. Evokes Staffordshire red-brick terraces, blue-brick plinths, Ordnance Survey paper maps, and National Trust / English Heritage walking guides.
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
| `potteries-brick-hover` | `#7F301D` | Hover and pressed state for primary red-brick buttons and interactive accents |
| `blue-brick` | `#2B3A4A` | Secondary accent (Staffordshire blue-brick plinth, archive reference badges) |
| `blue-brick-hover` | `#1E2A36` | Hover and pressed state for secondary blue-brick controls and links |
| `brass-gold` | `#B08434` | Heritage accents, WWI / civic callouts |
| `border-hairline` | `#DFD8CC` | 1px editorial dividers and passive card borders |
| `control-border` | `#8C8377` | WCAG 1.4.11 (>= 3:1) borders on interactive controls, inputs, buttons and cards |
| `scrim-espresso` | `#141210` | Warm dark archival scrim for photo overlays, lightbox backdrops, and modal sheets |

## 3. Typography
- **Display / Headings:** `Newsreader` (serif), weights 600–700, tight tracking (`-0.02em`).
- **Body / UI:** `Inter` (sans-serif), 15–16px base, `1.6` line-height.
- **Archival References, Grid Refs & Prices (962 & Archive / Sources):** `JetBrains Mono` (monospace), `13px`, tabular numerals (`tabular-nums`), kept tucked inside collapsible `Sources` panels and the **962 & Archive** research section so public storytelling surfaces stay clean and readable.

## 4. Layout & Spacing
- Max container width `1200px` (`max-w-6xl`), generous editorial margins (`px-4 sm:px-6 lg:px-8`).
- Mobile-first navigation: fixed bottom navigation bar on phones (`< md`) and sticky top navigation bar on desktop across 3 clear primary doors: **Stories** (walking-distance local history with 36 read-aloud stories, local theme pills, Look Around You 30-second compass, 3 Walking Adventures, printable trail sheets, and curated Archival & Local Films), **Map** (Tap & See Historic Map with 1900 Map / Today toggle, colour-coded theme pills, Look Around You, and collapsed More map tools), and **962 & Archive** (dedicated 962 Leek Road & full archive section with Print Dossier and 8 sub-tabs: Overview, Terrace, Residents, 1777-Image Pictures Gallery, Timeline Deep Time–2026, Sold Prices, Archive Checklist, and Sources).
- Primary sections and cards use `rounded-2xl` (nested sub-cards `rounded-xl`), `border-border-hairline` (`1px solid #DFD8CC`), subtle elevation (`shadow-card`, elevating to `shadow-floating` on interactive hover), and generous breathing room (`p-5` / `p-6`).

## 5. Key Components
- **Stories Landing, Local Theme Filters & Look Around You:** Full-bleed dark-scrim heritage hero with "Start a Story Walk" and **"Look Around You"** CTAs (30-second local compass with 10 Bucknall/Potteries landmark anchors + optional GPS fallback revealing the 3 closest verified stories and pavement clues), scannable local theme pills alongside walking-time filters, 3 horizontal-swipeable themed Walking Adventures (*Trains & Canal Walk*, *Coal, Mills & Wartime Secrets*, *Abbey, Park & Old Village*) integrated into the 5-walkthrough registry with printable trail sheets, a persistent **Family Walk Stamp Book** tracker, and photo-forward story cards for all 36 verified local stories (`src/data/localStories.ts`) with direct "See all nearby photos" links into the Pictures archive.
- **Full-Screen Story Reader Modal:** Native `<dialog>` mobile sheet / desktop reader with zoomable historic photograph, companion photo gallery strip, **Listen Together** read-aloud audio (Chatterbox-Turbo v4 Midlands neural MP3 narration with browser speech fallback), one-tap **Share Story** button, quiet tappable verified-sources pill, **"Quick Fact · Show a Kid"** box and **"Look for this today"** callout above paragraph 1, conversational read-aloud paragraphs, **inline finger-swipe Then & Now** comparison slider, factual **"Who Lived Nearby?"** 1891–1932 census & directory snapshot, tappable **"Local Words Explained"** Potteries glossary, **"Show on Map"** jump button, collapsible **"Archive sources"** disclosure, and Previous/Next story navigation.
- **Tap & See Historic Map & Guided Era Tour:** Leaflet corridor map plotting 127 map landmarks (6 core landmarks and 121 geo-tagged archive pins) with a clean default toolbar (**1900 Map / Today** toggle, colour-coded local theme pills, **Look Around You** compass, and **Read the story** primary CTA on selected pins) plus a collapsed-by-default **More map tools** drawer housing the 0–100% Today↔1888 NLS historic OS opacity slider (22 historic overlays) with calibrated local-plate fallback, Split/Spyglass/Side-by-Side compare modes, BGS 1:50,000 geology WMS layers, EA 1m LiDAR DTM Hillshade WMS relief, 69 BGS onshore boreholes (60 with direct SOBI PDF scan logs), 66 statutory heritage records (3 Conservation Areas + 1 Grade II* Registered Park and Garden + 6 Grade II* Listed Buildings + 52 Grade II Listed Buildings + 4 Scheduled Monuments), live OSGB36 National Grid readout, interactive distance & area measurement, GPX/GeoJSON/KML export, and a 6-stop Guided Era Tour plus an Industrial Mining & Railway Tour.
- **962 & Archive (House Dossier, Pictures Gallery & Timeline):** Dedicated section housing the Print Dossier button and 8 sub-tabs: **962 Overview** (split Hero Evidence Banner), **Terrace** (Interactive 41-Bay Terrace Diagram: `938/938a + 940–978`, central passage, `980–1018`), **Residents**, **Pictures** (clean 2-column mobile / 3–4 column desktop visual grid across all 1777 verified images in `Architecture & 962`, `Historic Photographs`, `Maps & Aerials`, `Archive Records`, `Geology & Mining`, with Then & Now comparison viewer and pan-zoom lightbox), **Timeline** (9-chapter Story Chapters by Era browser with one-tap Full Archive Chronology from Deep Time `~315–310 Ma` to `2026` and synchronized sticky Era Map Panel), **Sold Prices** (inline SVG price-trend chart, `£/m²` comparison, CSV/JSON export), **Checklist** (per-task research notes and CSV/JSON backup/restore), and **Sources**.

## 6. Do's & Don'ts for Stitch / Stitch Loop
- **DO** preserve UK English spelling (`renumbering`, `councillor`, `programme`, `neighbourhood`, `£`).
- **DO** keep all 1777 images in `public/images/` accurately captioned and attributed (Past Track / Stoke City Archives, Ben Brooksbank CC BY-SA 2.0, ThePotteries.org, BGS, Coal Authority, TNA, Canal & River Trust Collections, Historic England / Britain from Above, Science Museum Group / National Railway Museum, Wellcome Collection).
- **DO** keep No. 962's pre-1950s Trent Terrace number explicitly marked as *Unproven — awaiting IR 58 / 1950s schedule* until verified.
- **DON'T** expose raw OS grid refs, archive codes, or house-dossier framing on the main Stories, Pictures, or Timeline browsing surfaces — keep citations quietly accessible inside collapsible `Sources` disclosures and the **962 & Archive** section.
- **DON'T** confuse this terrace with the other Trent Terrace on Ball Lane, Norton Green (`ST6 8PE`), or The Terrace Inn (`185 Leek Road`).
- **DON'T** introduce dark neon cyberpunk styling or generic stock photography.
