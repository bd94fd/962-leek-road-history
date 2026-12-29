# DESIGN.md — Bucknall & the Caldon Canal Local History & House Archive

## 1. Visual Identity & Aesthetic Direction
- **Theme:** Dark Charcoal Archival Mood & Audio-First Storytelling (Option C) paired with Classic Book-Style Editorial Typography (Option A).
- **Mood:** Atmospheric, warm-charcoal and espresso canvas (`#171614` / `#141311`) with elevated dark slate story cards (`#22201D`), warm ivory reading text (`#F5F0E6`), and burnished amber-gold accents (`#E09F3E` / `#D9932E`) for audio Play buttons, waveform bars, active tabs, and glowing Story-Year Map pins — paired with an unlisted, museum-grade house-history dossier for **962 Leek Road** reachable via direct private link (`#private/962`, `#private/962/<subtab>`, or `?view=private-962`) inside the **962 & Archive** view.
- **Zero-Fake-Data Rule:** Every story, date, house number, resident biography, sold price, archive reference, and photograph in this repository is verified primary/secondary evidence. Never invent placeholder residents, synthetic prices, or unverified pre-1950s house numbers for No. 962.

## 2. Colour Palette
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `paper-bg` | `#171614` | Primary page canvas (deep warm charcoal) |
| `card-surface` | `#22201D` | Elevated dark slate story cards, tables, modals |
| `surface-muted` | `#262420` | Subtle dark callouts, table headers, filter pills |
| `ink-primary` | `#F5F0E6` | Warm ivory body copy & editorial headings |
| `ink-secondary` | `#B8B0A2` | Muted warm stone captions, metadata, secondary labels |
| `potteries-brick` | `#E09F3E` | Primary burnished amber-gold accent (Play buttons, active waveform bars, active tabs, glowing map pins, PWA `theme_color`) |
| `potteries-brick-hover` | `#D9932E` | Hover and pressed state for burnished amber-gold buttons and interactive accents |
| `blue-brick` | `#8BA4B8` | Secondary muted slate-blue accent for archive reference links and badges |
| `blue-brick-hover` | `#A5BCD0` | Hover and pressed state for secondary slate-blue controls and links |
| `brass-gold` | `#E09F3E` | Heritage amber-gold highlights and active audio indicators |
| `border-hairline` | `#35312B` | Subtle 1px warm charcoal dividers and passive card borders |
| `control-border` | `#7A7266` | WCAG 1.4.11 (>= 3:1) borders on interactive controls, inputs, buttons and cards |
| `scrim-espresso` | `#141311` | Deep warm espresso scrim, top/bottom nav chrome, and high-contrast ink on filled amber controls |

## 3. Typography
- **Display / Headings:** `Newsreader` (serif), weights 600–700, tight tracking (`-0.02em`).
- **Body / UI:** `Inter` (sans-serif), 15–16px base, `1.6` line-height.
- **Archival References, Grid Refs & Prices (962 & Archive / Sources):** `JetBrains Mono` (monospace), `13px`, tabular numerals (`tabular-nums`), kept tucked inside collapsible `Sources` panels and the unlisted **962 & Archive** research view so public storytelling surfaces stay clean and readable.

## 4. Layout & Spacing
- Max container width `1200px` (`max-w-6xl`), generous editorial margins (`px-4 sm:px-6 lg:px-8`).
- Mobile-first navigation: fixed bottom navigation bar on phones (`< md`) and sticky top navigation bar on desktop across 2 clean public doors: **Stories** (audio-first local history cards with 43 verified Midlands Chatterbox-Turbo v5 read-aloud stories, local theme pills, and story-year map jumps) and **Map** (Story-Year **Historic Map** with dynamic Era Map / Today toggle, Touch Spyglass lens, Historic Era selector, Fade opacity slider, and local theme filters). The personal **962 & Archive** house dossier remains unlisted from public navigation (`#private/962`, `#private/962/<subtab>`, or `?view=private-962`) and is documented in its dedicated section below.
- Primary sections and cards use `rounded-2xl` (nested sub-cards `rounded-xl`), `border-border-hairline` (`1px solid #35312B`), subtle elevation (`shadow-card`, elevating to `shadow-floating` on interactive hover), and generous breathing room (`p-5` / `p-6`).

## 5. Key Components
- **Audio-First Story Cards & Local Theme Filters:** Full-bleed dark-scrim heritage hero paired with scannable local theme pills and photo-forward story cards for all 66 verified local stories (`src/data/localStories.ts`), each held permanently to the **Expanded From-0 Craft & 1-Photo-Per-Paragraph Cohesion Gate** (`8–20` breathing paragraphs, `>= 450` body words, plain English `FK <= 9.5`, zero catalogue-code dumping, unique subject-matched cover photograph, and at most 1 topic-matched inline photo per paragraph). Each card features an inline Play/Pause audio trigger with verified Midlands Chatterbox-Turbo v5 duration right on the card, plus a direct story-year map button that opens the Story-Year Map to that story's closest historic OS map era.
- **Full-Screen Story Reader Modal & Waveform Audio Deck:** Native `<dialog>` mobile sheet / desktop reader with narrative-first layout (story title, hook, and **Waveform Audio Deck** with seekable waveform, Play/Pause, Female / Male Midlands Chatterbox-Turbo v5 neural voice toggle, speed selector `0.85×`–`1.5×`, and collapsible **Spoken Script / Transcript** — zero browser `speechSynthesis` fallback — immediately above the story paragraphs), zoomable historic photograph and inline contextual story photos, strict same-place **inline finger-swipe Then & Now** comparison slider, **"Quick Fact · Show a Kid"** box, **"What's still there today"** clue with plain-English distance and *Get directions*, one-tap **Share Story** button, quiet tappable verified-sources pill, **"Open on the [Year] Map"** jump button, collapsible **"Archive sources"** disclosure, and Previous/Next story navigation.
- **Story-Year Historic Map:** Clean Leaflet corridor map plotting 141 map landmarks (6 core landmarks and 135 geo-tagged archive pins; preserving 83 statutory heritage records in the archive dataset) with a focused toolbar (**[Era] Map / Today** toggle, one-tap **Spyglass** magnifying lens with touch-drag & pan/zoom lock, **Era & Fade** selector with 0–100% Today↔Historic OS opacity slider across reliable NLS historic map layers, local theme pills, and Live/Offline tile fallback). Guided Walks, Walking Trails, and broken third-party GIS/WMS overlays are removed from the public Map chrome.
- **Unlisted 962 & Archive (`#private/962` / `?view=private-962`):** Private house-history dossier with Print Dossier button and 8 sub-tabs: **962 Overview** (split Hero Evidence Banner), **Terrace** (Interactive 41-Bay Terrace Diagram: `938/938a + 940–978`, central passage, `980–1018`), **Residents**, **Pictures** (clean 2-column mobile / 3–4 column desktop visual grid across all 3320 verified images in `Architecture & 962`, `Historic Photographs`, `Maps & Aerials`, `Archive Records`, `Geology & Mining`, with Then & Now comparison viewer and pan-zoom lightbox), **Timeline** (9-chapter Story Chapters by Era browser with one-tap Full Archive Chronology from Deep Time `~315–310 Ma` to `2026` and synchronized sticky Era Map Panel), **Sold Prices** (inline SVG price-trend chart, `£/m²` comparison, CSV/JSON export), **Checklist** (per-task research notes and CSV/JSON backup/restore), and **Sources**.

## 6. Do's & Don'ts for Stitch / Stitch Loop
- **DO** preserve UK English spelling (`renumbering`, `councillor`, `programme`, `neighbourhood`, `£`).
- **DO** keep all 3320 images in `public/images/` accurately captioned and attributed (Past Track / Stoke City Archives, Ben Brooksbank CC BY-SA 2.0, ThePotteries.org, BGS, Coal Authority, TNA, Canal & River Trust Collections, Historic England / Britain from Above, Science Museum Group / National Railway Museum, Wellcome Collection).
- **DO** keep No. 962's pre-1950s Trent Terrace number explicitly marked as *Unproven — awaiting IR 58 / 1950s schedule* until verified.
- **DON'T** expose raw OS grid refs, archive codes, or house-dossier links on the public Stories or Map surfaces — keep **962 & Archive** unlisted via `#private/962` (`?view=private-962`).
- **DON'T** confuse this terrace with the other Trent Terrace on Ball Lane, Norton Green (`ST6 8PE`), or The Terrace Inn (`185 Leek Road`).
- **DON'T** introduce dark neon cyberpunk styling or generic stock photography.
