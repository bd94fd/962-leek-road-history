# 962 Leek Road (formerly Trent Terrace), Stoke-on-Trent, ST1 6AT — House History Archive

An interactive house-history web application, 53-image archival gallery, and complete 15-section research dossier tracing **962 Leek Road** (formerly **Trent Terrace**, Bucknall / Hanley, Stoke-on-Trent, `ST1 6AT`) from Domesday (`1066`) to `2026`.

## What's Inside
- **`src/`** — React 19 + TypeScript + Vite + Tailwind CSS v4 interactive archive web app (Timeline 1066–2026, Terrace 21+20 Block Visualiser, WWI & Civic Resident Biographies, 31-Year HM Land Registry Sold-Price Tracker, 53-Image Lightbox Gallery with Structured Provenance, Archival Videos, and Interactive Archive Checklist)
- **`public/images/`** — All **53 verified historic photographs, Ordnance Survey maps, aerials, floorplans, geology/mining layers, and archive screenshots**
- **`docs/962_leek_road_dossier.md`** — Complete Deep Historical Edition dossier
- **`DESIGN.md`** — Native **Google Stitch** design-system specification

## Connecting to Google Stitch & Stitch Loop
1. **Google Stitch Loop (`stitch.google.com/loop/`):**
   - Connect this repository (`bd94fd/962-leek-road-history`) in Stitch Loop.
   - Set your optimisation or feature goals (e.g. interactive map overlay, print-to-PDF dossier view, accessibility polish, or adding new census/deed records as you obtain them). Stitch Loop will iterate and open Pull Requests for your review.
2. **Google Stitch (`stitch.google.com`):**
   - Open your Stitch project → **Settings → Design System → Import `DESIGN.md`** and select `DESIGN.md` from this repo to design additional screens in the exact same Potteries heritage style.

## Local Development
```bash
npm install
npm run dev
npm run verify
```

### Verification & Test Commands
- `npm run verify` — Run the full CI verification gate locally (`lint`, `check:assets`, `check:links`, `test`, and `build`).
- `npm run lint` — TypeScript typecheck (`tsc --noEmit`).
- `npm run check:assets` — Verify parity across `public/images/`, `src/data/imageManifest.json`, `src/App.tsx`, and `docs/962_leek_road_dossier.md`.
- `npm run check:links` — Offline validation of external HTTPS URLs, markdown links, and checklist references.
- `npm run check:links:live` — Live HTTP probe of non-allowlisted external URLs (skips bot-blocked domains in `scripts/link-allowlist.json`).
- `npm test` — Run the Vitest UI smoke test suite.
- `npm run build` — Run TypeScript typecheck and Vite production build.
