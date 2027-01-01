# Lime Kiln Junction Road-Safety Incremental Research Log

> **Subject:** Lime Kiln Junction (A52 Bucknall Road / Werrington Road × A5009 Leek Road × A5008 Bucknall New Road, Bucknall / Hanley, Stoke-on-Trent)
> **Canonical Centre:** WGS84 `53.02355, -2.15615` · OSGB36 `389624, 347375` · Strict Junction Radius: **75 metres**
> **Canonical Register:** `src/data/limeKilnIncidents.json` (validated against `src/data/limeKilnIncidents.schema.json` during `npm run validate:records`)
> **On-Demand Sync Script:** `npm run research:lime-kiln-stats19` (`scripts/research/sync-lime-kiln-stats19.mjs`)
> **Last Researched:** 1 January 2027

---

## 1. Honest Counting & Deduplication Policy

1. **One record per actual collision:** Every distinct incident within 75 metres of OSGB36 `389624, 347375` appears exactly once in `incidents[]`. Additional press updates, police dashcam appeals, CrashView mirrors, or public Facebook threads for the same event are attached inside that record's `evidence[]` array rather than creating new rows.
2. **True lifetime total is unknown:** Official DfT STATS19 records cover only police-reported personal-injury collisions from 1979 onward. Damage-only shunts, unreported collisions, near-misses, and individual pre-1979 crashes are absent from modern digital datasets. Documented totals represent **only the sources researched so far**.
3. **Strict separation of aggregate returns (`historicalSummaries[]`):** Parliamentary Hansard returns (1954 and 1959) and the 2007 council 5-year summary (2001–2005) are stored in `historicalSummaries[]` and **never summed** into per-event totals.
4. **Strict separation of nearby approach & non-accidental context (`nearbyApproachContext[]`):** Collisions outside the 75m radius (such as fatal collisions `1999219126026` at 87.0m SW and `2023211385472` at 351.5m SW, plus 75–100m STATS19 approach rows and wider-corridor press reports) and non-accidental criminal offences (such as the 2 Oct 2024 deliberate road-rage ramming) are excluded from the 75m junction total.
5. **Unverified leads clearly quarantined:** Reader-reported live-blog items awaiting official police or ambulance confirmation are tagged `reliabilityTier: "unverified_lead"` until direct emergency-service confirmation is published (`0` currently open after the 31 December 2026 ambulance-and-car crash was corroborated by West Midlands Ambulance Service on 1 January 2027).

---

## 2. Verified Baseline & Covered Sources (as of 1 January 2027)

| Source / Dataset | Date Range | Spatial Scope | Records / Findings | Status |
|---|---|---|---|---|
| **DfT STATS19 Collisions (Final)** (`dft_stats19_collisions_1979_2025`) | 1979–2025 | ≤ 75m of `389624, 347375` | **266** police-reported injury collisions | Verified & synced |
| **DfT STATS19 Collisions (Provisional)** (`dft_stats19_collisions_provisional_2026`) | Mid-2026 provisional | ≤ 75m of `389624, 347375` | **2** provisional injury collisions (`2026211756401`, `2026211782083`) | Verified & synced |
| **Combined STATS19 75m Baseline** | 1979–mid-2026 | ≤ 75m | **268 collisions**, **429 casualties**, **562 vehicles** (`0` Fatal, `30` Serious, `238` Slight; `99` darkness, `116` wet/damp/icy) | Verified baseline |
| **Notion Sync #136 Press & Police Appeals** | 2020–2026 | Lime Kiln crossroads | **4** matched & attached to existing STATS19 records (`2023211367744`, `2025211550417`, `2025211643491`, `2025211684587`); **7** non-STATS19 `corroborated_press` records added once each; **1** `unverified_lead` (`2026-12-31`); **7** surrounding/non-accidental events isolated in `nearbyApproachContext[]` | Reconciled |
| **1 January 2027 Incremental Research Sweep** (Wayback Machine, *Stoke Nub News*, Google News RSS, Firecrawl, Hansard API, TNA Discovery API, Geograph UK `SJ8947`, Wikimedia Commons, Notion `OpenHands research log`) | 2018–2026 | Lime Kiln crossroads & A52 / A5009 / A5008 planning corridor | Confirmed DfT STATS19 unchanged (**268** 75m collisions) via `--dry-run`; zero unrecorded Lime Kiln files/photos in Hansard, TNA, Geograph `SJ8947`, Wikimedia Commons, or Notion; added **4** net-new 75m `corroborated_press` collisions (`2020-02-20`, `2023-08-31`, `2024-01-23`, `2024-07-04`, bringing `documentedIncidents` to **280** and `corroborated_press` to **11**); attached **8** corroborating press/court links to existing events (including *Sentinel* `11298412` on `lkj-lead-2026-12-31` and 30 May 2026 `10991066` matched to STATS19 `2026211756401`); attached **4** direct press URLs to existing `nearbyApproachContext[]` exclusions; added **3** council/planning/camera entries (`2024–2026`, `councilStudies[]` 5 → **8**) | Verified & reconciled |
| **1 January 2027 Daily Road-Safety Research Pass** (Yahoo News UK syndicated *StokeonTrentLive* WMAS verification, *StokeonTrentLive* press & governance audit) | 2024–2026 | Lime Kiln crossroads & A52 / A5009 / A5008 governance | Promoted `lkj-lead-2026-12-31` from `unverified_lead` → `corroborated_press` (`time` `12:07`, `severity` `slight`, `casualties` `2`, `statusNote` removed) via verbatim West Midlands Ambulance Service confirmation (`uk.news.yahoo.com/...141331909.html`), keeping `documentedIncidents` at **280** (`corroborated_press` 11 → **12**, `unverifiedLeads` 1 → **0**, `totalCasualties` 440 → **442**, `bySeverity.slight` 244 → **245**, `bySeverity.unknown` 5 → **4**); attached **3** verified corroborating press links across `2026-12-31`, `lkj-press-2026-05-09` (`10957287`), and `lkj-stats19-2025211643491` (`112342429.html`), raising incident `evidence[]` count from **302 → 305**; attached **2** direct press URLs to `nearbyApproachContext[]` exclusions (`lkj-excluded-2025-10-14` `10572473`, `lkj-excluded-2026-03-12` `10865380`); added **2** council signal & red-light camera governance entries (`study-red-light-cameras-review-2024`, `study-scoot7-camera-update-2024`, `councilStudies[]` 8 → **10**) | Verified & reconciled |
| **UK Parliament Hansard (1954)** (`hansard_1954_03_03_vol524_leek_road`) | 1934–1954 (20 yrs) | Lime kiln to Milton Cross Roads | **314 casualties** (10 fatal, 56 serious, 248 slight; 73 children) | Isolated in `historicalSummaries[]` |
| **UK Parliament Hansard (1959)** (`hansard_1959_07_22_vol609_stoke_milton_road`) | 1938–1959 (21 yrs) | 3½-mile Stoke–Milton stretch | **432 casualties** (15 fatal, 74 serious, 343 slight) | Isolated in `historicalSummaries[]` |
| **Stoke-on-Trent City Council Feasibility Study** (`stoke_2007_junction_assessment_site10`) | 2001–2005 (pub. 20 Jul 2007) | 50m radius (Site 10) | **27 accidents**, 56 vehicles, 27 slight casualties, 2 pedestrian-involved; top-10 worst conurbation site; May 2005 Halcrow 40–90s delays | Isolated in `historicalSummaries[]` + `councilStudies[]` |
| **Stoke-on-Trent LTP3 (2011/12, p. 137), Feb & Nov 2024 Signal & Red-Light Camera Governance Reviews, SCOOT 7 (1 Aug 2024), Red-Light Camera Monitoring (2024–2025), Strategic Transport Assessment (2026, p. 46), Mitchell High 234-Home Approval (26 Nov 2026), Local Plan Roads Review (8 Dec 2026)** | 2011–2026 | Lime Kiln Junction / A52–A5009–A5008 | Recurring pinch point, adaptive SCOOT 7 signal upgrade, SSRP red-light camera review & exclusion governance, strategic highway constraint, and post-2026 housing-pressure scrutiny | Recorded in `councilStudies[]` (10 entries) |
| **BBC News Approach Context** (`bbc_2023_leek_road_daniel_mclellan_death` & `_court`) | 9 Dec 2023 | 351.5m SW on Leek Road (`2023211385472`) | 1 Fatal approach record with both BBC articles attached | Isolated in `nearbyApproachContext[]` |
| **Public Facebook Threads (StokeonTrentLive)** | 2025–2026 | Community discussion | 6 threads reflecting local perceptions (red-light running, right-turn phasing, enforcement cameras) | Isolated in `communityDiscussions[]` |

---

## 3. Verified Local Photograph Inventory & Clearance Rules

- **Cleared local archive photographs in `src/data/imageManifest.json` (used in Story & Dossier):**
  1. `potteries_1950s_aerial_limekiln_leek_road.png` — 1950s aerial view of Limekiln Bank and Leek Road.
  2. `pasttrack_1964_werrington_rd_finney_39146.png` — Bert Bentley (1964) view along Werrington Road / Finney Gardens approaching the junction.
  3. `commons_2014_a5009_junction_a52_4074863.jpg` — Geograph UK `4074863` (Steve Fareham, 16 July 2014, CC BY-SA 2.0): A5009 Leek Road meeting the A52 at Lime Kiln Junction.
  - Plus 40 existing Limekiln Bank, Werrington Road, and Finney Gardens plates catalogued in `src/data/imageManifest.json`.
- **Press imagery NOT cleared for republication:** All *Staffordshire Sentinel* / StokeonTrentLive scene-image URLs identified during Notion Sync #136 and the 1 January 2027 incremental pass are **NOT cleared** for download, hotlinking, or publication on this website. Only outbound citation links to the articles are stored in `evidence[]`.

---

## 4. Prioritized Open Leads for Future Incremental Loops

1. **2026 Final STATS19 Reconciliation (including 31 December 2026):** `lkj-lead-2026-12-31` was promoted to `corroborated_press` on 1 January 2027 following verbatim West Midlands Ambulance Service confirmation (`12:07`, `slight`, `2` casualties). When DfT publishes the final 2026 STATS19 collision CSV (typically autumn 2027), re-run `npm run research:lime-kiln-stats19` to upgrade `2026211756401` and `2026211782083` from `provisional` to `final` and check whether `2026-02-28`, `2026-05-09`, `2026-06-20`, or `2026-12-31` appear as official STATS19 injury records (merging rather than duplicating).
2. **Post-2026 Mitchell High & Local Plan Transport Mitigation:** Monitor Stoke-on-Trent City Council planning conditions (reserved matters for the 234-home former Mitchell High School site) and Local Plan examination submissions for any funded junction redesign or signal-phasing commitments at Lime Kiln Bank.
3. **FOI / Council Signal-Timing & Red-Light Camera Audits:** Check Stoke-on-Trent City Council and Staffordshire Safer Roads Partnership FOI disclosures for post-2024 SCOOT 7 performance metrics, pedestrian stage timings, and formal outcomes of the 2024–2025 red-light camera review.
4. **Pre-1979 Local Newspaper, Coroner & Highway Committee Research:** Search *Staffordshire Sentinel* microfilm / British Newspaper Archive (1934–1978), Staffordshire Record Office coroner inquest registers, and Stoke City Archives highway committee minutes to identify individual fatal/serious collisions behind the 1954 (314 casualties) and 1959 (432 casualties) Hansard totals and confirm when Lime Kiln traffic lights were first installed.
