# DESIGN.md — 962 Leek Road (formerly Trent Terrace) Heritage Archive

## 1. Visual Identity & Aesthetic Direction
- **Theme:** British Archival Editorial meets Edwardian Potteries Heritage.
- **Mood:** Warm, authoritative, museum-grade house-history dossier — evoking Staffordshire red-brick terraces, blue-brick plinths, Ordnance Survey paper maps, and local-history broadsheets.
- **Zero-Fake-Data Rule:** Every date, house number, resident biography, sold price, archive reference, and photograph in this repository is verified primary/secondary evidence. Never invent placeholder residents, synthetic prices, or unverified pre-1950s house numbers for No. 962.

## 2. Colour Palette
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `paper-bg` | `#F7F4EE` | Primary page canvas (warm archival rag paper) |
| `card-surface` | `#FFFFFF` | Elevated evidence cards, tables, modals |
| `surface-muted` | `#EFEAE0` | Subtle callouts, table headers, filter pills |
| `ink-primary` | `#1E1C1A` | Body copy & headings |
| `ink-secondary` | `#57524C` | Captions, metadata, secondary labels |
| `potteries-brick` | `#9E3B2E` | Primary accent (Edwardian red brick, active tabs, highlights for No. 962) |
| `blue-brick` | `#2B3A4A` | Secondary accent (Staffordshire blue-brick plinth, archive reference badges) |
| `brass-gold` | `#B08434` | Heritage accents, WWI / civic callouts |
| `border-hairline` | `#DFD8CC` | 1px editorial dividers and passive card borders |
| `border-interactive` | `#8C8377` | WCAG 1.4.11 (>= 3:1) borders on interactive controls, inputs, buttons and cards |

## 3. Typography
- **Display / Headings:** `Newsreader` (serif), weights 600–700, tight tracking (`-0.02em`).
- **Body / UI:** `Inter` (sans-serif), 15–16px base, `1.6` line-height.
- **Archival References, Grid Refs & Prices:** `JetBrains Mono` (monospace), `13px`, tabular numerals (`tabular-nums`).

## 4. Layout & Spacing
- Max container width `1200px` (`max-w-6xl`), generous editorial margins (`px-4 sm:px-6 lg:px-8`).
- Mobile-first navigation: fixed bottom navigation bar on phones (`< md`) and sticky top navigation bar on desktop across 5 primary destinations: Explore (walking-distance local history with curated Archival & Local Films), Historic Map, 90-Image Gallery (Pictures), Timeline (1066–2026), and Our House (dedicated 962 Leek Road section with sub-tabs for Overview, Terrace & Architecture, Residents, Sold Prices, and Archive Checklist).
- Cards use `rounded-xl`, `1px solid #DFD8CC`, minimal shadow (`shadow-xs`), and clean internal padding (`p-5` / `p-6`).

## 5. Key Components
- **Hero Evidence Banner:** Full-bleed split layout pairing the verified facade photograph showing the `"962"` number plaque with key property metadata (`ST1 6AT`, OS Sheet `XII.14`, 12th house from 940, EPC `D 64 / 76 m²`).
- **Interactive Terrace Diagram:** Visual 21 + 20 bay strip (`938/938a + 940–978`, central passage, `980–1018`) highlighting No. 962 and neighbouring comparables.
- **Chronological Timeline:** Vertical editorial rail from Domesday (`1066`) to `2026` with era badges and primary-source citations.
- **Archive Image Gallery + Lightbox:** Filterable grid across all 90 verified images (`Architecture & 962`, `Historic Photographs`, `Maps & Aerials`, `Archive Records`, `Geology & Mining`) with full-resolution lightbox inspection.
- **Interactive Historic Map & Guided Era Tour:** Leaflet corridor map plotting 40 map landmarks (6 core landmarks and 34 geo-tagged archive pins), NLS historic OS overlays with time-travel opacity slider, BGS 1:50,000 geology WMS layers, and a 6-stop Guided Era Tour.
- **Action Checklist:** Interactive local-storage checklist tracking the decisive offline steps (TNA `IR 58` / `IR 132/6/128`, Stoke City Archives, £7 HMLR Title Register).

## 6. Do's & Don'ts for Stitch / Stitch Loop
- **DO** preserve UK English spelling (`renumbering`, `councillor`, `programme`, `neighbourhood`, `£`).
- **DO** keep all 90 images in `public/images/` accurately captioned and attributed (Past Track / Stoke City Archives, Ben Brooksbank CC BY-SA 2.0, ThePotteries.org, BGS, Coal Authority, TNA).
- **DO** keep No. 962's pre-1950s Trent Terrace number explicitly marked as *Unproven — awaiting IR 58 / 1950s schedule* until verified.
- **DON'T** confuse this terrace with the other Trent Terrace on Ball Lane, Norton Green (`ST6 8PE`), or The Terrace Inn (`185 Leek Road`).
- **DON'T** introduce dark neon cyberpunk styling or generic stock photography.
