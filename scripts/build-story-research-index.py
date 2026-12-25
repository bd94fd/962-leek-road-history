#!/usr/bin/env python3
"""
Free Local Story Research Index & Baseline Coverage Audit
=========================================================

Zero-budget reproducible local research index for bd94fd/962-leek-road-history.

Indexes six canonical corpora from the repository:
  1. Verified sources (src/data/sources.ts + overviewSources.ts + archivalRecords.json)
  2. Timeline events (src/data/timelineData.ts)
  3. Map pins (src/data/mapData.ts: landmarks, BGS boreholes, statutory heritage)
  4. Quarantined secondary leads (src/data/secondaryLeads.json)
  5. Image manifest entries (src/data/imageManifest.json)
  6. Archival & YouTube videos (src/data/overviewData.ts VIDEOS)

Storage & Search Backends (100% free, local, offline-safe):
  - Primary: DuckDB (.cache/story-research-index/research_index.duckdb) with
    BAAI/bge-small-en-v1.5 dense embeddings (via sentence-transformers or fastembed)
    plus DuckDB FTS / BM25 fallback when offline or without torch/embeddings.
  - Fallback: Python stdlib SQLite FTS5 / BM25 (.cache/story-research-index/research_index.sqlite)
    when DuckDB is not installed in the local Python environment.
  - Optional OCR / PDF extraction hook: --docling-dir <path> supporting local
    Docling or Surya extraction of archival PDFs/scans into the index.

Usage:
  python3 scripts/build-story-research-index.py --audit
  python3 scripts/build-story-research-index.py --audit --json
  python3 scripts/build-story-research-index.py --build
  python3 scripts/build-story-research-index.py --build --no-embeddings
  python3 scripts/build-story-research-index.py --query "Caldon Canal lift bridge" --top-k 10
  python3 scripts/build-story-research-index.py --build --docling-dir ./local-scans --ocr-backend docling
"""

from __future__ import annotations

import argparse
import collections
import json
import math
import os
import re
import sqlite3
import subprocess
import sys
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_CACHE_DIR = REPO_ROOT / ".cache" / "story-research-index"
EMBEDDING_MODEL = "BAAI/bge-small-en-v1.5"

# Inline Node/esbuild extractor for exact TypeScript module evaluation (zero regex drift).
NODE_EXTRACT_SCRIPT = r"""
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const esbuild = require('esbuild');

const ROOT = process.cwd();

async function loadTs(relPath) {
  const abs = path.join(ROOT, relPath);
  const result = await esbuild.build({
    entryPoints: [abs],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    logLevel: 'silent',
  });
  const code = result.outputFiles[0].text;
  const dataUrl = 'data:text/javascript;base64,' + Buffer.from(code).toString('base64');
  return import(dataUrl);
}

const [
  sourcesMod,
  overviewSourcesMod,
  timelineMod,
  mapMod,
  overviewMod,
  storiesMod,
  polishMod,
] = await Promise.all([
  loadTs('src/data/sources.ts'),
  loadTs('src/data/overviewSources.ts'),
  loadTs('src/data/timelineData.ts'),
  loadTs('src/data/mapData.ts'),
  loadTs('src/data/overviewData.ts'),
  loadTs('src/data/localStories.ts'),
  loadTs('src/data/storyNarrativePolish.ts'),
]);

const archivalRecords = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src/data/archivalRecords.json'), 'utf8')
);
const secondaryLeads = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src/data/secondaryLeads.json'), 'utf8')
);
const imageManifest = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src/data/imageManifest.json'), 'utf8')
);
const audioManifest = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src/data/audioManifest.json'), 'utf8')
);

const allSourcesMap = {
  ...(sourcesMod.SOURCES || {}),
  ...(overviewSourcesMod.OVERVIEW_SOURCES || {}),
};

const stories = (storiesMod.LOCAL_STORIES || []).map((s) => ({
  id: s.id,
  title: s.title,
  hook: s.hook,
  era: s.era,
  landmarkId: s.landmarkId,
  heroImageFile: s.heroImageFile,
  galleryImageFiles: Array.isArray(s.galleryImageFiles) ? s.galleryImageFiles : [],
  sourceIds: Array.isArray(s.sourceIds) ? s.sourceIds : [],
  tone: s.tone || null,
  openQuestionsCount: Array.isArray(s.openQuestions) ? s.openQuestions.length : 0,
  matchedFilmsCount: Array.isArray(s.matchedFilms) ? s.matchedFilms.length : 0,
  inlinePhotos: (polishMod.getInlinePhotosForStory?.(s.id) || []).map((c) => c.file),
}));

const payload = {
  sources: Object.values(allSourcesMap).map((src) => ({
    id: src.id,
    label: src.label || '',
    category: src.category || src.repository || '',
    repository: src.repository || '',
    sourceTier: src.sourceTier || '',
    archiveRef: src.archiveRef || '',
    url: src.url || '',
    accessNote: src.accessNote || '',
  })),
  archivalRecordsCount: Array.isArray(archivalRecords.transcriptions)
    ? archivalRecords.transcriptions.length
    : 0,
  archivalRecords: Array.isArray(archivalRecords.transcriptions)
    ? archivalRecords.transcriptions.map((rec) => ({
        id: rec.id || '',
        recordType: rec.recordType || '',
        repositoryCode: rec.repositoryCode || '',
        archiveReference: rec.archiveReference || '',
        transcriptionStatus: rec.transcriptionStatus || '',
        evidenceConfidence: rec.evidenceConfidence || '',
        sourceCitation: rec.sourceCitation || '',
        sourceUrl: rec.sourceUrl || '',
        sourceIds: Array.isArray(rec.sourceIds) ? rec.sourceIds : [],
        historicAddress: rec.historicAddress || '',
        resident: rec.resident || '',
        transcriptionText: rec.transcriptionText || '',
        notes: rec.notes || '',
      }))
    : [],
  timeline: (timelineMod.TIMELINE || []).map((ev) => ({
    id: ev.id,
    year: ev.year || '',
    era: ev.era || '',
    title: ev.title || '',
    detail: ev.detail || '',
    landmarkId: ev.landmarkId || '',
    sourceIds: ev.sourceIds || [],
  })),
  landmarks: (mapMod.MAP_LANDMARKS || []).map((lm) => ({
    id: lm.id,
    title: lm.title || '',
    category: lm.category || '',
    era: lm.era || '',
    lat: lm.lat,
    lon: lm.lon,
    gridRef: lm.gridRef || '',
    summary: lm.summary || '',
    sourceIds: lm.sourceIds || [],
  })),
  boreholes: (mapMod.BGS_BOREHOLES || []).map((bh) => ({
    id: bh.id,
    name: bh.name || bh.title || (bh.location ? `${bh.id} — ${bh.location}` : bh.id),
    series: bh.series || '',
    year: bh.year != null ? String(bh.year) : '',
    location: bh.location || '',
    depthLabel: bh.depthLabel || '',
    accessNote: bh.accessNote || '',
    gridRef: bh.gridRef || bh.series || '',
    lat: bh.lat,
    lon: bh.lon,
    summary: bh.summary || bh.notes || [bh.location, bh.depthLabel, bh.accessNote].filter(Boolean).join(' — '),
  })),
  statutoryHeritage: (mapMod.STATUTORY_HERITAGE_RECORDS || []).map((sh) => ({
    id: sh.id,
    name: sh.name || sh.title || sh.id,
    designation: sh.designation || sh.grade || '',
    reference: sh.reference || '',
    distanceNote: sh.distanceNote || '',
    designatedDate: sh.designatedDate || '',
    authority: sh.authority || '',
    lat: sh.lat,
    lon: sh.lon,
    summary: sh.summary || [sh.reference, sh.distanceNote, sh.designatedDate, sh.authority].filter(Boolean).join(' — '),
  })),
  secondaryLeads: Array.isArray(secondaryLeads.leads) ? secondaryLeads.leads : secondaryLeads,
  images: imageManifest.map((img) => ({
    file: img.file,
    caption: img.caption || '',
    category: img.category || '',
    source: img.source || '',
    date: img.date || '',
    linkageScope: img.linkageScope || null,
    hasMapCoords: Array.isArray(img.mapCoords) && img.mapCoords.length === 2,
    sourceId: img.sourceId || null,
  })),
  videos: (overviewMod.VIDEOS || []).map((v) => ({
    title: v.title || '',
    channel: v.channel || '',
    url: v.url || '',
    description: v.description || '',
    sourceIds: v.sourceIds || [],
  })),
  stories,
  audioTrackKeys: Object.keys(audioManifest.tracks || {}),
};

process.stdout.write(JSON.stringify(payload));
"""


def load_archive_corpora() -> dict[str, Any]:
    """Load exact archive corpora via Node + esbuild from repo root."""
    proc = subprocess.run(
        ["node", "--input-type=module", "-e", NODE_EXTRACT_SCRIPT],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
        check=False,
    )
    if proc.returncode != 0:
        raise RuntimeError(
            f"Failed to extract archive corpora via Node/esbuild (exit {proc.returncode}):\n"
            f"{proc.stderr.strip()}"
        )
    return json.loads(proc.stdout)


def extract_local_scans(docling_dir: Path, ocr_backend: str = "docling") -> list[dict[str, Any]]:
    """Optional free local PDF/scan extraction hook using Docling or Surya."""
    if not docling_dir.exists() or not docling_dir.is_dir():
        print(f"[warn] --docling-dir {docling_dir} does not exist; skipping.", file=sys.stderr)
        return []

    scan_files = sorted(
        p
        for p in docling_dir.rglob("*")
        if p.is_file() and p.suffix.lower() in {".pdf", ".png", ".jpg", ".jpeg", ".tif", ".tiff"}
    )
    if not scan_files:
        return []

    docs: list[dict[str, Any]] = []
    if ocr_backend == "docling":
        try:
            from docling.document_converter import DocumentConverter  # type: ignore

            converter = DocumentConverter()
            for scan in scan_files:
                result = converter.convert(str(scan))
                text = result.document.export_to_markdown()
                docs.append(
                    {
                        "doc_id": f"scan:{scan.relative_to(docling_dir)}",
                        "corpus": "local_scan",
                        "title": scan.name,
                        "text": text,
                        "meta": json.dumps({"path": str(scan), "backend": "docling"}),
                    }
                )
            return docs
        except ImportError:
            print(
                "[warn] Docling not installed (`pip install docling`). Skipping PDF/scan extraction.",
                file=sys.stderr,
            )
            return []
    elif ocr_backend == "surya":
        try:
            import surya  # type: ignore  # noqa: F401

            print(
                f"[info] Surya detected; {len(scan_files)} scan(s) queued. "
                "Invoke surya_ocr CLI to emit JSON sidecars for ingestion.",
                file=sys.stderr,
            )
            return docs
        except ImportError:
            print(
                "[warn] Surya not installed (`pip install surya-ocr`). Skipping scan OCR.",
                file=sys.stderr,
            )
            return []
    return docs


def build_documents(corpora: dict[str, Any], extra_docs: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Flatten all 6 archive corpora into normalized searchable documents."""
    docs: list[dict[str, Any]] = []

    for src in corpora["sources"]:
        repository = src.get("repository", "")
        source_tier = src.get("sourceTier", "")
        category = src.get("category", "") or repository
        docs.append(
            {
                "doc_id": f"source:{src['id']}",
                "corpus": "source",
                "title": src["label"] or src["id"],
                "text": " ".join(
                    filter(
                        None,
                        [
                            src["id"],
                            src["label"],
                            category,
                            repository,
                            source_tier,
                            src.get("archiveRef", ""),
                            src.get("accessNote", ""),
                        ],
                    )
                ),
                "meta": json.dumps(
                    {
                        "url": src.get("url", ""),
                        "category": category,
                        "repository": repository,
                        "sourceTier": source_tier,
                        "archiveRef": src.get("archiveRef", ""),
                    }
                ),
            }
        )

    for ev in corpora["timeline"]:
        docs.append(
            {
                "doc_id": f"timeline:{ev['id']}",
                "corpus": "timeline",
                "title": f"{ev['year']} — {ev['title']}",
                "text": " ".join(filter(None, [ev["year"], ev["era"], ev["title"], ev["detail"], ev["landmarkId"]])),
                "meta": json.dumps({"era": ev["era"], "landmarkId": ev["landmarkId"], "sourceIds": ev["sourceIds"]}),
            }
        )

    for lm in corpora["landmarks"]:
        docs.append(
            {
                "doc_id": f"landmark:{lm['id']}",
                "corpus": "map_pin",
                "title": lm["title"] or lm["id"],
                "text": " ".join(filter(None, [lm["id"], lm["title"], lm["category"], lm["era"], lm["gridRef"], lm["summary"]])),
                "meta": json.dumps({"pinKind": "landmark", "lat": lm["lat"], "lon": lm["lon"], "gridRef": lm["gridRef"]}),
            }
        )

    for bh in corpora["boreholes"]:
        series = bh.get("series", "")
        year = bh.get("year", "")
        location = bh.get("location", "")
        depth_label = bh.get("depthLabel", "")
        access_note = bh.get("accessNote", "")
        docs.append(
            {
                "doc_id": f"borehole:{bh['id']}",
                "corpus": "map_pin",
                "title": bh["name"],
                "text": " ".join(
                    filter(
                        None,
                        [
                            bh["id"],
                            bh["name"],
                            series,
                            year,
                            location,
                            depth_label,
                            access_note,
                            bh.get("gridRef", ""),
                            bh.get("summary", ""),
                        ],
                    )
                ),
                "meta": json.dumps(
                    {
                        "pinKind": "borehole",
                        "lat": bh.get("lat"),
                        "lon": bh.get("lon"),
                        "series": series,
                        "year": year,
                        "location": location,
                        "depthLabel": depth_label,
                        "accessNote": access_note,
                    }
                ),
            }
        )

    for sh in corpora["statutoryHeritage"]:
        reference = sh.get("reference", "")
        distance_note = sh.get("distanceNote", "")
        designated_date = sh.get("designatedDate", "")
        authority = sh.get("authority", "")
        docs.append(
            {
                "doc_id": f"heritage:{sh['id']}",
                "corpus": "map_pin",
                "title": sh["name"],
                "text": " ".join(
                    filter(
                        None,
                        [
                            sh["id"],
                            sh["name"],
                            sh.get("designation", ""),
                            reference,
                            distance_note,
                            designated_date,
                            authority,
                            sh.get("summary", ""),
                        ],
                    )
                ),
                "meta": json.dumps(
                    {
                        "pinKind": "statutory_heritage",
                        "lat": sh.get("lat"),
                        "lon": sh.get("lon"),
                        "designation": sh.get("designation", ""),
                        "reference": reference,
                        "distanceNote": distance_note,
                        "designatedDate": designated_date,
                        "authority": authority,
                    }
                ),
            }
        )

    def _as_text(val: Any) -> str:
        if val is None or val == "":
            return ""
        if isinstance(val, str):
            return val
        if isinstance(val, list):
            return " ".join(filter(None, (_as_text(item) for item in val)))
        if isinstance(val, dict):
            return " ".join(filter(None, (_as_text(v) for v in val.values())))
        return str(val)

    for rec in corpora.get("archivalRecords", []):
        rec_id = rec.get("id", "")
        if not rec_id:
            continue
        title = _as_text(rec.get("sourceCitation")) or _as_text(rec.get("archiveReference")) or rec_id
        docs.append(
            {
                "doc_id": f"archival_record:{rec_id}",
                "corpus": "archival_record",
                "title": title,
                "text": " ".join(
                    filter(
                        None,
                        [
                            rec_id,
                            _as_text(rec.get("recordType")),
                            _as_text(rec.get("repositoryCode")),
                            _as_text(rec.get("archiveReference")),
                            _as_text(rec.get("sourceCitation")),
                            _as_text(rec.get("historicAddress")),
                            _as_text(rec.get("resident")),
                            _as_text(rec.get("transcriptionText")),
                            _as_text(rec.get("notes")),
                        ],
                    )
                ),
                "meta": json.dumps(
                    {
                        "recordType": rec.get("recordType", ""),
                        "repositoryCode": rec.get("repositoryCode", ""),
                        "archiveReference": rec.get("archiveReference", ""),
                        "transcriptionStatus": rec.get("transcriptionStatus", ""),
                        "evidenceConfidence": rec.get("evidenceConfidence", ""),
                        "sourceUrl": rec.get("sourceUrl", ""),
                        "sourceIds": rec.get("sourceIds", []),
                    }
                ),
            }
        )

    for lead in corpora["secondaryLeads"]:
        lead_id = lead.get("id", "")
        title = lead.get("sourceTitle", lead_id)
        claims = " ".join(lead.get("claims", []))
        names = " ".join(lead.get("personalNames", []))
        places = " ".join(lead.get("placeNames", []))
        docs.append(
            {
                "doc_id": f"lead:{lead_id}",
                "corpus": "secondary_lead",
                "title": title,
                "text": " ".join(filter(None, [lead_id, title, claims, names, places, lead.get("notes", "")])),
                "meta": json.dumps(
                    {
                        "status": lead.get("verificationStatus", "unverified"),
                        "category": lead.get("sourceCategory", ""),
                        "url": lead.get("sourceUrl", ""),
                    }
                ),
            }
        )

    for img in corpora["images"]:
        docs.append(
            {
                "doc_id": f"image:{img['file']}",
                "corpus": "image",
                "title": img["caption"] or img["file"],
                "text": " ".join(filter(None, [img["file"], img["caption"], img["category"], img["source"], img["date"]])),
                "meta": json.dumps(
                    {
                        "category": img["category"],
                        "date": img["date"],
                        "linkageScope": img["linkageScope"],
                        "hasMapCoords": img["hasMapCoords"],
                    }
                ),
            }
        )

    for idx, vid in enumerate(corpora["videos"]):
        docs.append(
            {
                "doc_id": f"video:{idx + 1}",
                "corpus": "video",
                "title": vid["title"],
                "text": " ".join(filter(None, [vid["title"], vid["channel"], vid["description"]])),
                "meta": json.dumps({"channel": vid["channel"], "url": vid["url"]}),
            }
        )

    docs.extend(extra_docs)
    return docs


def compute_audit(corpora: dict[str, Any]) -> dict[str, Any]:
    """Compute exact baseline coverage metrics across all corpora."""
    sources = corpora["sources"]
    stories = corpora["stories"]
    landmarks = corpora["landmarks"]
    boreholes = corpora["boreholes"]
    statutory_heritage = corpora["statutoryHeritage"]
    leads = corpora["secondaryLeads"]
    images = corpora["images"]
    videos = corpora["videos"]

    all_source_ids = {s["id"] for s in sources}
    story_referenced_sources: set[str] = set()
    for st in stories:
        for sid in st["sourceIds"]:
            story_referenced_sources.add(sid)

    referenced_in_catalogue = story_referenced_sources & all_source_ids

    # Map pins & landmarkId collisions
    landmark_to_stories: dict[str, list[str]] = collections.defaultdict(list)
    for st in stories:
        landmark_to_stories[st["landmarkId"]].append(st["id"])

    collisions = {
        lm_id: st_ids for lm_id, st_ids in sorted(landmark_to_stories.items()) if len(st_ids) > 1
    }
    storied_landmark_ids = set(landmark_to_stories.keys())
    unstoried_landmarks = [lm["id"] for lm in landmarks if lm["id"] not in storied_landmark_ids]

    # galleryImageFiles distribution
    gallery_counts = [len(st["galleryImageFiles"]) for st in stories]
    stories_with_gallery = sum(1 for c in gallery_counts if c > 0)
    total_gallery_refs = sum(gallery_counts)
    unique_gallery_files = {f for st in stories for f in st["galleryImageFiles"]}
    unique_hero_files = {st["heroImageFile"] for st in stories}
    unique_inline_files = {f for st in stories for f in st["inlinePhotos"]}

    # wider_potteries_unpinned leakage check
    image_by_file = {img["file"]: img for img in images}
    wider_total = sum(1 for img in images if img["linkageScope"] == "wider_potteries_unpinned")
    story_only_total = sum(1 for img in images if img["linkageScope"] == "story_only_corridor")

    wider_hero_leaks: list[dict[str, str]] = []
    wider_gallery_leaks: list[dict[str, str]] = []
    wider_inline_leaks: list[dict[str, str]] = []
    for st in stories:
        if image_by_file.get(st["heroImageFile"], {}).get("linkageScope") == "wider_potteries_unpinned":
            wider_hero_leaks.append({"storyId": st["id"], "file": st["heroImageFile"]})
        for f in st["galleryImageFiles"]:
            if image_by_file.get(f, {}).get("linkageScope") == "wider_potteries_unpinned":
                wider_gallery_leaks.append({"storyId": st["id"], "file": f})
        for f in st["inlinePhotos"]:
            if image_by_file.get(f, {}).get("linkageScope") == "wider_potteries_unpinned":
                wider_inline_leaks.append({"storyId": st["id"], "file": f})

    # Secondary leads breakdown
    lead_status_counts = collections.Counter(
        lead.get("verificationStatus", "unverified") for lead in leads
    )

    # Video inventory
    mace_bfi_videos = [
        v for v in videos if "macearchive.org" in v["url"] or "bfi" in v["channel"].lower() or "mace" in v["channel"].lower()
    ]
    youtube_videos = [
        v for v in videos if "youtube.com" in v["url"] or "youtu.be" in v["url"]
    ]

    # Legacy guided-* audio inventory (scans public/audio/female and public/audio/male)
    audio_dir = REPO_ROOT / "public" / "audio"
    all_mp3s = sorted(audio_dir.rglob("*.mp3")) if audio_dir.exists() else []
    guided_mp3s = sorted(str(p.relative_to(audio_dir)) for p in all_mp3s if p.name.startswith("guided-"))
    story_mp3s = sorted(str(p.relative_to(audio_dir)) for p in all_mp3s if not p.name.startswith("guided-"))
    guided_track_keys = sorted(k for k in corpora["audioTrackKeys"] if k.startswith("guided:"))
    story_track_keys = sorted(k for k in corpora["audioTrackKeys"] if k.startswith("story:"))

    return {
        "corporaCounts": {
            "verifiedSources": len(sources),
            "archivalRecords": corpora["archivalRecordsCount"],
            "timelineEvents": len(corpora["timeline"]),
            "mapPinsTotal": len(landmarks) + len(boreholes) + len(statutory_heritage),
            "mapLandmarks": len(landmarks),
            "bgsBoreholes": len(boreholes),
            "statutoryHeritage": len(statutory_heritage),
            "secondaryLeads": len(leads),
            "images": len(images),
            "videos": len(videos),
            "stories": len(stories),
        },
        "sourceCoverage": {
            "totalSources": len(sources),
            "storyReferencedSources": len(referenced_in_catalogue),
            "unreferencedByStories": len(sources) - len(referenced_in_catalogue),
            "coveragePct": round((len(referenced_in_catalogue) / max(1, len(sources))) * 100, 2),
        },
        "mapCoverage": {
            "totalLandmarks": len(landmarks),
            "storiedLandmarks": len(storied_landmark_ids),
            "unstoriedLandmarks": len(unstoried_landmarks),
            "sharedLandmarkIdCollisionsCount": len(collisions),
            "sharedLandmarkIdCollisions": collisions,
        },
        "galleryImageFiles": {
            "storiesWithGallery": stories_with_gallery,
            "totalGalleryRefs": total_gallery_refs,
            "uniqueGalleryFiles": len(unique_gallery_files),
            "minPerStory": min(gallery_counts) if gallery_counts else 0,
            "maxPerStory": max(gallery_counts) if gallery_counts else 0,
            "medianPerStory": sorted(gallery_counts)[len(gallery_counts) // 2] if gallery_counts else 0,
            "uniqueHeroFiles": len(unique_hero_files),
            "uniqueInlineCueFiles": len(unique_inline_files),
        },
        "widerPotteriesGuard": {
            "widerPotteriesUnpinnedTotal": wider_total,
            "storyOnlyCorridorTotal": story_only_total,
            "heroLeaks": wider_hero_leaks,
            "galleryLeaks": wider_gallery_leaks,
            "inlineLeaks": wider_inline_leaks,
        },
        "secondaryLeads": {
            "total": len(leads),
            "byStatus": dict(sorted(lead_status_counts.items())),
        },
        "videoInventory": {
            "total": len(videos),
            "maceOrBfi": len(mace_bfi_videos),
            "youtube": len(youtube_videos),
        },
        "audioInventory": {
            "totalMp3Files": len(all_mp3s),
            "storyMp3Files": len(story_mp3s),
            "legacyGuidedMp3Files": len(guided_mp3s),
            "storyManifestTracks": len(story_track_keys),
            "legacyGuidedManifestTracks": len(guided_track_keys),
        },
    }


def print_audit_report(audit: dict[str, Any]) -> None:
    c = audit["corporaCounts"]
    s = audit["sourceCoverage"]
    m = audit["mapCoverage"]
    g = audit["galleryImageFiles"]
    w = audit["widerPotteriesGuard"]
    l = audit["secondaryLeads"]
    v = audit["videoInventory"]
    a = audit["audioInventory"]

    print("=== 962 Leek Road Story Rebuild — Baseline Coverage Audit ===")
    print(f"Corpora: {c['verifiedSources']} verified sources | {c['timelineEvents']} timeline events | "
          f"{c['mapPinsTotal']} map pins ({c['mapLandmarks']} landmarks + {c['bgsBoreholes']} boreholes + "
          f"{c['statutoryHeritage']} statutory heritage)")
    print(f"         {c['secondaryLeads']} quarantined secondary leads | {c['images']} images | "
          f"{c['videos']} videos | {c['stories']} stories")
    print()
    print(f"Sources: {s['storyReferencedSources']} / {s['totalSources']} referenced in Stories "
          f"({s['coveragePct']}%; {s['unreferencedByStories']} not yet referenced by any Story)")
    print(f"Map Pins: {m['storiedLandmarks']} / {m['totalLandmarks']} landmarks storied | "
          f"{m['unstoriedLandmarks']} unstoried landmarks | "
          f"{m['sharedLandmarkIdCollisionsCount']} shared landmarkId collision(s)")
    for lm_id, st_ids in m["sharedLandmarkIdCollisions"].items():
        print(f"  - collision [{lm_id}]: {', '.join(st_ids)}")
    print()
    print(f"Story Photos: {g['storiesWithGallery']} stories with galleryImageFiles "
          f"({g['totalGalleryRefs']} total refs, {g['uniqueGalleryFiles']} unique; "
          f"min={g['minPerStory']}, median={g['medianPerStory']}, max={g['maxPerStory']})")
    print(f"              {g['uniqueHeroFiles']} unique Story covers | "
          f"{g['uniqueInlineCueFiles']} unique inline photo cues")
    print(f"wider_potteries_unpinned: {w['widerPotteriesUnpinnedTotal']} manifest entries "
          f"(+ {w['storyOnlyCorridorTotal']} story_only_corridor) | "
          f"leaks: hero={len(w['heroLeaks'])}, gallery={len(w['galleryLeaks'])}, inline={len(w['inlineLeaks'])}")
    print(f"Secondary Leads: {l['total']} total {l['byStatus']}")
    print(f"Videos: {v['total']} total ({v['maceOrBfi']} MACE/BFI + {v['youtube']} YouTube)")
    print(f"Audio: {a['totalMp3Files']} MP3s ({a['storyMp3Files']} story MP3s / {a['storyManifestTracks']} tracks; "
          f"{a['legacyGuidedMp3Files']} legacy guided-* MP3s / {a['legacyGuidedManifestTracks']} tracks)")


def try_compute_embeddings(texts: list[str], allow_embeddings: bool) -> list[list[float]] | None:
    """Compute BAAI/bge-small-en-v1.5 embeddings locally if sentence-transformers or fastembed is installed."""
    if not allow_embeddings:
        return None
    try:
        from sentence_transformers import SentenceTransformer  # type: ignore

        model = SentenceTransformer(EMBEDDING_MODEL)
        vecs = model.encode(texts, normalize_embeddings=True, show_progress_bar=False)
        return [v.tolist() for v in vecs]
    except Exception:
        pass
    try:
        from fastembed import TextEmbedding  # type: ignore

        model = TextEmbedding(model_name=EMBEDDING_MODEL)
        return [v.tolist() for v in model.embed(texts)]
    except Exception:
        return None


def build_index(
    docs: list[dict[str, Any]],
    cache_dir: Path,
    allow_embeddings: bool = True,
) -> tuple[str, Path]:
    """Build DuckDB (preferred) or SQLite FTS5 (stdlib fallback) local research index."""
    cache_dir.mkdir(parents=True, exist_ok=True)
    embeddings = try_compute_embeddings([d["text"] for d in docs], allow_embeddings)

    try:
        import duckdb  # type: ignore

        db_path = cache_dir / "research_index.duckdb"
        if db_path.exists():
            db_path.unlink()
        con = duckdb.connect(str(db_path))
        con.execute(
            """
            CREATE TABLE documents (
                doc_id VARCHAR PRIMARY KEY,
                corpus VARCHAR,
                title VARCHAR,
                text VARCHAR,
                meta VARCHAR,
                embedding DOUBLE[]
            )
            """
        )
        rows = [
            (
                d["doc_id"],
                d["corpus"],
                d["title"],
                d["text"],
                d["meta"],
                embeddings[i] if embeddings else None,
            )
            for i, d in enumerate(docs)
        ]
        con.executemany("INSERT INTO documents VALUES (?, ?, ?, ?, ?, ?)", rows)
        try:
            con.execute("INSTALL fts; LOAD fts;")
            con.execute("PRAGMA create_fts_index('documents', 'doc_id', 'title', 'text', overwrite=1);")
        except Exception:
            # Offline DuckDB without pre-cached FTS extension still supports SQL & vector search
            pass
        con.close()
        backend = f"duckdb+{'bge-small-en-v1.5' if embeddings else 'fts/bm25'}"
        return backend, db_path
    except ImportError:
        db_path = cache_dir / "research_index.sqlite"
        if db_path.exists():
            db_path.unlink()
        con = sqlite3.connect(str(db_path))
        con.execute(
            """
            CREATE TABLE documents (
                doc_id TEXT PRIMARY KEY,
                corpus TEXT,
                title TEXT,
                text TEXT,
                meta TEXT
            )
            """
        )
        con.execute(
            """
            CREATE VIRTUAL TABLE documents_fts USING fts5(
                doc_id UNINDEXED,
                corpus UNINDEXED,
                title,
                text,
                tokenize='porter unicode61'
            )
            """
        )
        con.executemany(
            "INSERT INTO documents VALUES (?, ?, ?, ?, ?)",
            [(d["doc_id"], d["corpus"], d["title"], d["text"], d["meta"]) for d in docs],
        )
        con.executemany(
            "INSERT INTO documents_fts (doc_id, corpus, title, text) VALUES (?, ?, ?, ?)",
            [(d["doc_id"], d["corpus"], d["title"], d["text"]) for d in docs],
        )
        con.commit()
        con.close()
        return "sqlite-fts5-bm25", db_path


def query_index(query: str, cache_dir: Path, top_k: int = 10, corpus: str | None = None) -> list[dict[str, Any]]:
    """Query the local DuckDB or SQLite FTS5 research index."""
    duck_path = cache_dir / "research_index.duckdb"
    sqlite_path = cache_dir / "research_index.sqlite"

    if duck_path.exists():
        try:
            import duckdb  # type: ignore

            con = duckdb.connect(str(duck_path), read_only=True)
            where = "WHERE corpus = ?" if corpus else ""
            fts_where = "WHERE corpus = ? AND score IS NOT NULL" if corpus else "WHERE score IS NOT NULL"
            params: list[Any] = [corpus] if corpus else []
            # Try DuckDB FTS BM25 first, then fallback to keyword scoring
            try:
                con.execute("LOAD fts;")
                sql = f"""
                    SELECT doc_id, corpus, title, meta,
                           fts_main_documents.match_bm25(doc_id, ?) AS score
                    FROM documents
                    {fts_where}
                    ORDER BY score DESC
                    LIMIT ?
                """
                rows = con.execute(sql, [query, *params, top_k]).fetchall()
                con.close()
                return [
                    {"doc_id": r[0], "corpus": r[1], "title": r[2], "meta": json.loads(r[3]), "score": float(r[4])}
                    for r in rows
                ]
            except Exception:
                tokens = [t.lower() for t in re.findall(r"[a-z0-9]+", query) if len(t) >= 2]
                rows = con.execute(f"SELECT doc_id, corpus, title, text, meta FROM documents {where}", params).fetchall()
                con.close()
                scored = []
                for doc_id, c_name, title, text, meta in rows:
                    hay = f"{title} {text}".lower()
                    score = sum(hay.count(tok) for tok in tokens)
                    if score > 0:
                        scored.append(
                            {"doc_id": doc_id, "corpus": c_name, "title": title, "meta": json.loads(meta), "score": float(score)}
                        )
                scored.sort(key=lambda x: x["score"], reverse=True)
                return scored[:top_k]
        except ImportError:
            pass

    if sqlite_path.exists():
        con = sqlite3.connect(str(sqlite_path))
        tokens = [re.sub(r"[^a-zA-Z0-9]", "", t) for t in query.split()]
        fts_query = " ".join(f'"{t}"' for t in tokens if t)
        if not fts_query:
            con.close()
            return []
        if corpus:
            rows = con.execute(
                """
                SELECT d.doc_id, d.corpus, d.title, d.meta, -bm25(documents_fts) AS score
                FROM documents_fts
                JOIN documents d ON d.doc_id = documents_fts.doc_id
                WHERE documents_fts MATCH ? AND d.corpus = ?
                ORDER BY bm25(documents_fts)
                LIMIT ?
                """,
                (fts_query, corpus, top_k),
            ).fetchall()
        else:
            rows = con.execute(
                """
                SELECT d.doc_id, d.corpus, d.title, d.meta, -bm25(documents_fts) AS score
                FROM documents_fts
                JOIN documents d ON d.doc_id = documents_fts.doc_id
                WHERE documents_fts MATCH ?
                ORDER BY bm25(documents_fts)
                LIMIT ?
                """,
                (fts_query, top_k),
            ).fetchall()
        con.close()
        return [
            {
                "doc_id": r[0],
                "corpus": r[1],
                "title": r[2],
                "meta": json.loads(r[3]),
                "score": round(float(r[4]) if math.isfinite(float(r[4])) else 0.0, 4),
            }
            for r in rows
        ]

    raise FileNotFoundError(
        f"No local research index found in {cache_dir}. Run with --build first."
    )


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Free local DuckDB/BGE-small-en-v1.5 (with offline FTS/BM25 fallback) research index & Story coverage audit."
    )
    parser.add_argument("--audit", action="store_true", help="Compute and print baseline coverage audit metrics.")
    parser.add_argument("--json", action="store_true", help="Emit machine-readable JSON output for --audit or --query.")
    parser.add_argument("--build", action="store_true", help="Build/rebuild the local research index in .cache/story-research-index/.")
    parser.add_argument("--no-embeddings", action="store_true", help="Skip BAAI/bge-small-en-v1.5 embeddings and use FTS/BM25 only.")
    parser.add_argument("--query", type=str, default=None, help="Search the local research index.")
    parser.add_argument("--corpus", type=str, default=None, help="Filter --query to one corpus (source, timeline, map_pin, secondary_lead, image, video, local_scan).")
    parser.add_argument("--top-k", type=int, default=10, help="Maximum results to return for --query.")
    parser.add_argument("--cache-dir", type=Path, default=DEFAULT_CACHE_DIR, help="Directory for local index files.")
    parser.add_argument("--docling-dir", type=Path, default=None, help="Optional directory of local PDFs/scans to extract via Docling/Surya.")
    parser.add_argument("--ocr-backend", choices=["docling", "surya"], default="docling", help="Local OCR/PDF extractor backend for --docling-dir.")
    args = parser.parse_args()

    if not args.audit and not args.build and not args.query:
        args.audit = True

    corpora: dict[str, Any] | None = None
    if args.audit or args.build:
        corpora = load_archive_corpora()

    if args.audit and corpora is not None:
        audit = compute_audit(corpora)
        if args.json:
            print(json.dumps(audit, indent=2))
        else:
            print_audit_report(audit)

    if args.build and corpora is not None:
        extra_docs = extract_local_scans(args.docling_dir, args.ocr_backend) if args.docling_dir else []
        docs = build_documents(corpora, extra_docs)
        backend, db_path = build_index(docs, args.cache_dir, allow_embeddings=not args.no_embeddings)
        if not args.json:
            try:
                display_path = str(db_path.relative_to(REPO_ROOT))
            except ValueError:
                display_path = str(db_path)
            print(f"\n[index] Built {len(docs)} documents using {backend} -> {display_path}")

    if args.query:
        if not (args.cache_dir / "research_index.duckdb").exists() and not (args.cache_dir / "research_index.sqlite").exists():
            if corpora is None:
                corpora = load_archive_corpora()
            docs = build_documents(corpora, [])
            build_index(docs, args.cache_dir, allow_embeddings=not args.no_embeddings)
        hits = query_index(args.query, args.cache_dir, top_k=args.top_k, corpus=args.corpus)
        if args.json:
            print(json.dumps(hits, indent=2))
        else:
            print(f"\n=== Query: {args.query!r} ({len(hits)} hit(s)) ===")
            for hit in hits:
                print(f"  [{hit['corpus']}] {hit['doc_id']} (score={hit['score']}): {hit['title']}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
