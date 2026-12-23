#!/usr/bin/env python3
"""
Free Local Story Prose, Photo & Film QA Audit Script
====================================================

Zero-budget reproducible local QA helper for bd94fd/962-leek-road-history.
Kept outside `npm run verify` so CI remains 100% offline and deterministic.

Checks:
  1. Readability & spoken-rhythm metrics:
     - Uses `textstat` if installed; otherwise zero-dependency pure-Python
       Flesch-Kincaid Grade Level, Flesch Reading Ease, avg/max sentence length,
       and raw archival catalogue-clutter detector.
     - Optional `--vale` hook when `vale` CLI is installed locally.
  2. Audio-alignment compatibility (mirrors `src/test/storyAudioAlignment.test.tsx`):
     - Verifies `segments.length === paragraphs.length + 1`, title overlap >= 0.60,
       full-story overlap >= 0.70, and per-paragraph overlap >= 0.25 against
       `src/data/audioNarrationScripts.json`.
  3. Tonal variety & enrichment coverage:
     - Distribution across all 7 tones (`uplifting`, `tragic`, `uncanny`, `eerie`,
       `dramatic`, `everyday`, `investigative`).
     - `openQuestions` (*Still Unresolved / Open Trail*) and `matchedFilms` coverage.
  4. Perceptual image deduplication across all Story covers & inline photo cues:
     - Uses `imagehash` (pHash/dHash) if installed; otherwise pure-PIL 64-bit
       dHash + aHash fallback to flag exact duplicates and near-duplicate plates.
     - Optional `--clip-score` hook (`SigLIP 2` via `transformers` or `OpenCLIP`)
       when installed locally.
  5. Film-matching verification (`--films`):
     - Audits `matchedFilms` against `src/data/overviewData.ts` `VIDEOS`
       (5 MACE/BFI + 15 YouTube) and verifies no unverified `startSeconds`.
     - Optional `--fetch-timestamps` hook using `yt-dlp` when installed locally
       (never invents timestamps).

Usage:
  python3 scripts/audit-story-craft.py
  python3 scripts/audit-story-craft.py --json
  python3 scripts/audit-story-craft.py --story steam-trains-down-the-road
  python3 scripts/audit-story-craft.py --films
  python3 scripts/audit-story-craft.py --dedup-threshold 8
  python3 scripts/audit-story-craft.py --vale --clip-score
"""

from __future__ import annotations

import argparse
import collections
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
IMAGES_DIR = REPO_ROOT / "public" / "images"

ALL_TONES = (
    "uplifting",
    "tragic",
    "uncanny",
    "eerie",
    "dramatic",
    "everyday",
    "investigative",
)

# Mirrors src/test/storyAudioAlignment.test.tsx STOP_WORDS
AUDIO_STOP_WORDS = {
    "about",
    "after",
    "along",
    "around",
    "before",
    "between",
    "could",
    "first",
    "from",
    "local",
    "still",
    "their",
    "there",
    "these",
    "through",
    "today",
    "under",
    "where",
    "which",
    "while",
    "world",
}

# Mirrors src/data/localStories.test.ts rawArchivalCodePatterns
RAW_ARCHIVAL_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("TNA prefix", re.compile(r"\bTNA\b")),
    ("SRO / Staffs RO prefix", re.compile(r"\b(?:Staffs\s+RO|SRO)\b")),
    ("NHLE code", re.compile(r"\bNHLE\b")),
    ("WMO code", re.compile(r"\bWMO\s*\d+")),
    ("WSAS citation", re.compile(r"\bWSAS\b")),
    ("Past Track Ref. number", re.compile(r"\b(?:Ref\.?\s*\d+|Past\s+Track\s+\d+)\b", re.I)),
    ("Geograph numeric ID", re.compile(r"\bGeograph\s+\d+\b", re.I)),
    ("Aerofilms flight code", re.compile(r"\b(?:EPW|EAW)\d{5,}\b")),
    ("British Library shelfmark", re.compile(r"\bBL\s+Cotton\b")),
    ("Command Paper code", re.compile(r"\bCmd\.?\s*\d+\b")),
    ("Statutory Instrument code", re.compile(r"\bSI\s+\d{4}/\d+\b")),
    ("Regnal statute citation", re.compile(r"\b\d+\s+(?:Vict|Geo|Edw|Will|Eliz)\.", re.I)),
    (
        "London Gazette issue or supplement number",
        re.compile(r"\b(?:London\s+)?Gazette\s+(?:Issue|Supplement|No\.?)\s*\d+", re.I),
    ),
    ("Gazette issue number", re.compile(r"\bIssues?\s+\d{4,6}\b", re.I)),
    ("Archive class/piece shelfmark", re.compile(r"\b[A-Z]{1,4}\s*\d+/\d+")),
    ("County record shelfmark", re.compile(r"\b(?:D\d+|D\([A-Z]\)|SD\d+)/\d+")),
    ("Quarter Sessions or OS trig code", re.compile(r"\b(?:Q/[A-Z]+/\d+|SJ/\d+/)")),
    ("Diocesan or Lambeth shelfmark", re.compile(r"\b(?:B/[A-Z]/\d+/\d+|ECE/\d+/)")),
    ("Bare 6-8 digit catalogue number", re.compile(r"\b\d{6,8}\b")),
]

# Hard-fail archival catalogue/source-type name-drops in hook, paragraphs, or didYouKnow
CATALOGUE_NAME_DROP_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("London Gazette", re.compile(r"\bLondon\s+Gazette\b", re.I)),
    ("Edinburgh Gazette", re.compile(r"\bEdinburgh\s+Gazette\b", re.I)),
    ("Gazette notice(s)", re.compile(r"\bGazette\s+notices?\b", re.I)),
    ("Home Office file/dossier", re.compile(r"\bHome\s+Office\s+(?:files?|dossiers?)\b", re.I)),
    ("War Office file", re.compile(r"\bWar\s+Office\s+files?\b", re.I)),
    ("Ministry of Health file", re.compile(r"\bMinistry\s+of\s+Health\s+files?\b", re.I)),
    ("Board of Trade", re.compile(r"\bBoard\s+of\s+Trade\b", re.I)),
    ("Parliamentary Act(s)", re.compile(r"\bParliamentary\s+Acts?\b", re.I)),
    ("Order in Council", re.compile(r"\bOrder\s+in\s+Council\b", re.I)),
    ("Royal Assent", re.compile(r"\bRoyal\s+Assent\b", re.I)),
    ("Mineral Statistics", re.compile(r"\bMineral\s+Statistics\b", re.I)),
    ("Mine(s) Inspectorate", re.compile(r"\bMines?\s+Inspectorate\b", re.I)),
    ("Inspector of Mines", re.compile(r"\bInspector\s+of\s+Mines\b", re.I)),
    ("Record Office", re.compile(r"\bRecord\s+Office\b", re.I)),
    ("City Archives", re.compile(r"\bCity\s+Archives\b", re.I)),
    ("National Archives", re.compile(r"\bNational\s+Archives\b", re.I)),
    ("Lambeth Palace", re.compile(r"\bLambeth\s+Palace\b", re.I)),
    ("Medical Officer of Health", re.compile(r"\bMedical\s+Officer\s+of\s+Health\b", re.I)),
    ("Wellcome Collection", re.compile(r"\bWellcome\s+Collection\b", re.I)),
    ("Historic England", re.compile(r"\bHistoric\s+England\b", re.I)),
    ("Ordnance Survey", re.compile(r"\bOrdnance\s+Survey\b", re.I)),
    ("Tithe apportionment", re.compile(r"\bTithe\s+apportionment\b", re.I)),
    ("Census return", re.compile(r"\bCensus\s+returns?\b", re.I)),
    ("trade directory/directories", re.compile(r"\btrade\s+director(?:y|ies)\b", re.I)),
    ("rate book(s)", re.compile(r"\brate\s+books?\b", re.I)),
    ("minute book(s)", re.compile(r"\bminute\s+books?\b", re.I)),
    ("licensing register(s)", re.compile(r"\blicensing\s+registers?\b", re.I)),
    ("inspection file(s)", re.compile(r"\binspection\s+files?\b", re.I)),
    ("statutory notice(s)", re.compile(r"\bstatutory\s+notices?\b", re.I)),
    ("archival record(s)", re.compile(r"\barchival\s+records?\b", re.I)),
    ("county record(s)", re.compile(r"\bcounty\s+records?\b", re.I)),
    ("BGS code", re.compile(r"\bBGS\b")),
    ("NHLE code", re.compile(r"\bNHLE\b")),
    ("TNA code", re.compile(r"\bTNA\b")),
    ("SRO code", re.compile(r"\bSRO\b")),
    ("MRA code", re.compile(r"\bMRA\b")),
]

DID_YOU_KNOW_CITATION_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("TNA code", re.compile(r"\bTNA\b")),
    ("SRO code", re.compile(r"\bSRO\b")),
    ("NHLE code", re.compile(r"\bNHLE\b")),
    ("BGS code", re.compile(r"\bBGS\b")),
    ("SJ grid ref", re.compile(r"\bSJ\s+\d+")),
    ("HO file ref", re.compile(r"\bHO\s+\d+")),
    ("WO file ref", re.compile(r"\bWO\s+\d+")),
    ("MUN file ref", re.compile(r"\bMUN\s+\d+")),
    ("Issue ref", re.compile(r"\bIssue\s+\d+", re.I)),
    ("Vol. ref", re.compile(r"\bVol\.", re.I)),
    ("pp. ref", re.compile(r"\bpp\.", re.I)),
]

YEAR_PATTERN = re.compile(r"\b(?:1\d{3}|20[0-2]\d)\b")

# Hard craft thresholds
MIN_PARAGRAPHS = 4
MAX_PARAGRAPHS = 6
MAX_FK_GRADE = 9.5
MAX_AVG_SENTENCE_WORDS = 18.0
MAX_SINGLE_SENTENCE_WORDS = 28
MAX_YEARS_PER_PARAGRAPH = 3
MAX_EM_DASHES = 2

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

const [storiesMod, polishMod, overviewMod] = await Promise.all([
  loadTs('src/data/localStories.ts'),
  loadTs('src/data/storyNarrativePolish.ts'),
  loadTs('src/data/overviewData.ts'),
]);

const imageManifest = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src/data/imageManifest.json'), 'utf8')
);
const audioScripts = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src/data/audioNarrationScripts.json'), 'utf8')
);

const manifestByFile = Object.fromEntries(
  imageManifest.map((img) => [
    img.file,
    {
      caption: img.caption || '',
      date: img.date || '',
      source: img.source || '',
      linkageScope: img.linkageScope || null,
    },
  ])
);

const stories = (storiesMod.LOCAL_STORIES || []).map((s) => ({
  id: s.id,
  title: s.title,
  hook: s.hook,
  routeTier: s.routeTier,
  era: s.era,
  landmarkId: s.landmarkId,
  heroImageFile: s.heroImageFile,
  tone: s.tone || null,
  paragraphs: s.paragraphs || [],
  spotToday: s.spotToday || '',
  didYouKnow: s.didYouKnow || '',
  openQuestions: s.openQuestions || [],
  matchedFilms: s.matchedFilms || [],
  sourceIds: s.sourceIds || [],
  inlinePhotos: (polishMod.getInlinePhotosForStory?.(s.id) || []).map((c) => ({
    file: c.file,
    paragraphIndex: c.paragraphIndex,
    whatItShows: c.whatItShows,
    whyItMatters: c.whyItMatters,
  })),
}));

const videos = (overviewMod.VIDEOS || []).map((v) => ({
  title: v.title || '',
  channel: v.channel || '',
  url: v.url || '',
  description: v.description || '',
}));

process.stdout.write(
  JSON.stringify({
    stories,
    videos,
    manifestByFile,
    audioTracks: audioScripts.tracks || {},
  })
);
"""


def load_data() -> dict[str, Any]:
    proc = subprocess.run(
        ["node", "--input-type=module", "-e", NODE_EXTRACT_SCRIPT],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
        check=False,
    )
    if proc.returncode != 0:
        raise RuntimeError(f"Node/esbuild extraction failed (exit {proc.returncode}):\n{proc.stderr}")
    return json.loads(proc.stdout)


def detect_optional_tools() -> dict[str, bool]:
    available: dict[str, bool] = {}
    for mod in ("textstat", "PIL", "imagehash", "open_clip", "transformers", "yt_dlp"):
        try:
            __import__(mod)
            available[mod] = True
        except ImportError:
            available[mod] = False
    available["vale_cli"] = shutil.which("vale") is not None
    available["yt_dlp_cli"] = shutil.which("yt-dlp") is not None
    return available


def count_syllables(word: str) -> int:
    w = re.sub(r"[^a-z]", "", word.lower())
    if not w:
        return 0
    if len(w) <= 3:
        return 1
    w = re.sub(r"(?:[^laeiouy]es|ed|[^laeiouy]e)$", "", w)
    w = re.sub(r"^y", "", w)
    groups = re.findall(r"[aeiouy]{1,2}", w)
    return max(1, len(groups))


def protect_abbreviations(text: str) -> str:
    """Replace periods in initials and common abbreviations so sentence splitting stays accurate."""
    s = text
    # Multi-dot acronyms like M.B.E., H.M., O.B.E., U.K.
    s = re.sub(r"\b([A-Z])\.([A-Z])\.([A-Z])\.", r"\1<DOT>\2<DOT>\3<DOT>", s)
    s = re.sub(r"\b([A-Z])\.([A-Z])\.", r"\1<DOT>\2<DOT>", s)
    # Honorifics / titles / common abbreviations
    s = re.sub(r"\b(Mr|Mrs|Ms|Dr|St|Rev|Col|Capt|Sgt|Cpl|Lt|Gen|Prof|Jr|Sr|No|Vol|pp)\.", r"\1<DOT>", s)
    # Single-letter personal initials (e.g., W. Moore, C. H. Rogerson, T. F. Main, F. E. Bacon)
    # Run twice to catch consecutive initials like "C. H."
    for _ in range(2):
        s = re.sub(r"\b([A-Z])\.(?=\s+[A-Z])", r"\1<DOT>", s)
    return s


def split_sentences(text: str) -> list[str]:
    protected = protect_abbreviations(text)
    raw = re.split(r"[.!?]+(?:\s+|$)", protected)
    return [s.replace("<DOT>", ".").strip() for s in raw if re.search(r"[A-Za-z]", s)]


def compute_readability(text: str, use_textstat: bool) -> dict[str, float | int]:
    sentences = split_sentences(text)
    words = re.findall(r"[A-Za-z0-9’'-]+", text)
    sent_lengths = [len(re.findall(r"[A-Za-z0-9’'-]+", s)) for s in sentences] or [0]
    word_count = len(words)
    sentence_count = max(1, len(sentences))
    avg_sent_len = round(word_count / sentence_count, 1)
    max_sent_len = max(sent_lengths)

    if use_textstat:
        import textstat  # type: ignore

        fk_grade = round(float(textstat.flesch_kincaid_grade(text)), 1)
        flesch_ease = round(float(textstat.flesch_reading_ease(text)), 1)
    else:
        syllables = sum(count_syllables(w) for w in words)
        wps = word_count / sentence_count
        spw = syllables / max(1, word_count)
        fk_grade = round(0.39 * wps + 11.8 * spw - 15.59, 1)
        flesch_ease = round(206.835 - 1.015 * wps - 84.6 * spw, 1)

    return {
        "words": word_count,
        "sentences": len(sentences),
        "avgSentenceWords": avg_sent_len,
        "maxSentenceWords": max_sent_len,
        "fkGrade": fk_grade,
        "fleschEase": flesch_ease,
    }


def extract_audio_content_words(text: str) -> set[str]:
    norm = (
        text.lower()
        .replace("wwi", "first world war")
        .replace("wwii", "second world war")
        .replace("300-year-old", "three hundred year old")
        .replace("three-hundred-year-old", "three hundred year old")
    )
    return {w for w in re.findall(r"[a-z]{4,}", norm) if w not in AUDIO_STOP_WORDS}


def overlap_ratio(source: set[str], target: set[str]) -> float:
    if not source:
        return 1.0
    hits = sum(1 for w in source if w in target)
    return hits / len(source)


def check_audio_alignment(story: dict[str, Any], audio_tracks: dict[str, Any]) -> dict[str, Any]:
    key = f"story:{story['id']}"
    script = audio_tracks.get(key)
    if not script:
        return {"ok": False, "error": f"Missing narration script for {key}"}
    segments = script.get("segments", [])
    paragraphs = story["paragraphs"]
    seg_count_ok = len(segments) == len(paragraphs) + 1
    title_overlap = overlap_ratio(
        extract_audio_content_words(story["title"]),
        extract_audio_content_words(segments[0]) if segments else set(),
    )
    full_story_words = extract_audio_content_words(
        " ".join([story["title"], *paragraphs, story["spotToday"], story["didYouKnow"]])
    )
    full_script_words = extract_audio_content_words(" ".join(segments))
    full_overlap = overlap_ratio(full_script_words, full_story_words)
    para_overlaps = []
    for idx, para in enumerate(paragraphs):
        seg = segments[idx + 1] if idx + 1 < len(segments) else ""
        para_overlaps.append(
            round(overlap_ratio(extract_audio_content_words(seg), extract_audio_content_words(para)), 3)
        )
    ok = (
        seg_count_ok
        and title_overlap >= 0.6
        and full_overlap >= 0.7
        and all(p >= 0.25 for p in para_overlaps)
    )
    return {
        "ok": ok,
        "segmentCountMatch": seg_count_ok,
        "titleOverlap": round(title_overlap, 3),
        "fullOverlap": round(full_overlap, 3),
        "paragraphOverlaps": para_overlaps,
    }


def check_catalogue_clutter(story: dict[str, Any]) -> list[str]:
    hits: list[str] = []
    fields: list[tuple[str, str]] = [
        ("hook", story["hook"]),
        *[(f"paragraphs[{i}]", p) for i, p in enumerate(story["paragraphs"])],
        ("spotToday", story["spotToday"]),
        ("didYouKnow", story["didYouKnow"]),
    ]
    for field_name, text in fields:
        for label, pat in RAW_ARCHIVAL_PATTERNS:
            m = pat.search(text)
            if m:
                hits.append(f"{field_name}: {label} ('{m.group(0)}')")
        if field_name != "spotToday":
            for label, pat in CATALOGUE_NAME_DROP_PATTERNS:
                m = pat.search(text)
                if m:
                    hits.append(f"{field_name}: catalogue name-drop {label} ('{m.group(0)}')")
    return hits


def check_hard_craft_rules(
    story: dict[str, Any],
    readability: dict[str, float | int],
    clutter: list[str],
    audio: dict[str, Any],
    wider_leaks: list[str],
) -> dict[str, Any]:
    """Evaluate all hard-fail From-0 craft rules for a single story."""
    violations: list[str] = []
    paragraphs: list[str] = story["paragraphs"]
    para_count = len(paragraphs)

    if para_count < MIN_PARAGRAPHS or para_count > MAX_PARAGRAPHS:
        violations.append(f"paragraphs={para_count} (required {MIN_PARAGRAPHS}..{MAX_PARAGRAPHS})")

    fk_grade = float(readability["fkGrade"])
    if fk_grade > MAX_FK_GRADE:
        violations.append(f"fkGrade={fk_grade} > {MAX_FK_GRADE}")

    avg_sent = float(readability["avgSentenceWords"])
    if avg_sent > MAX_AVG_SENTENCE_WORDS:
        violations.append(f"avgSentenceWords={avg_sent} > {MAX_AVG_SENTENCE_WORDS}")

    max_sent = int(readability["maxSentenceWords"])
    if max_sent > MAX_SINGLE_SENTENCE_WORDS:
        violations.append(f"maxSentenceWords={max_sent} > {MAX_SINGLE_SENTENCE_WORDS}")

    years_per_para: list[int] = []
    for idx, p in enumerate(paragraphs):
        yrs = YEAR_PATTERN.findall(p)
        years_per_para.append(len(yrs))
        if len(yrs) > MAX_YEARS_PER_PARAGRAPH:
            violations.append(
                f"paragraphs[{idx}] has {len(yrs)} years ({', '.join(yrs)}) > {MAX_YEARS_PER_PARAGRAPH}"
            )

    em_dashes = sum(p.count("—") for p in paragraphs)
    if em_dashes > MAX_EM_DASHES:
        violations.append(f"emDashes={em_dashes} > {MAX_EM_DASHES}")

    for hit in clutter:
        violations.append(f"clutter: {hit}")

    # didYouKnow rules: 1-2 sentences, 0 citations/map codes, 0 verbatim 5-word n-gram repeats from paragraphs
    dyk = story["didYouKnow"].strip()
    dyk_sentences = split_sentences(dyk)
    if not (1 <= len(dyk_sentences) <= 2):
        violations.append(f"didYouKnow sentences={len(dyk_sentences)} (required 1..2)")
    for label, pat in DID_YOU_KNOW_CITATION_PATTERNS:
        m = pat.search(dyk)
        if m:
            violations.append(f"didYouKnow citation/code {label} ('{m.group(0)}')")

    para_words = [w.lower() for w in re.findall(r"[A-Za-z0-9']+", " ".join(paragraphs))]
    para_ngrams = {tuple(para_words[i : i + 5]) for i in range(max(0, len(para_words) - 4))}
    dyk_words = [w.lower() for w in re.findall(r"[A-Za-z0-9']+", dyk)]
    repeated_ngrams = [
        " ".join(dyk_words[i : i + 5])
        for i in range(max(0, len(dyk_words) - 4))
        if tuple(dyk_words[i : i + 5]) in para_ngrams
    ]
    if repeated_ngrams:
        violations.append(f"didYouKnow repeats 5-word n-gram from paragraphs: '{repeated_ngrams[0]}'")

    if not audio["ok"]:
        violations.append(f"audioAlignment failed: {audio}")

    if wider_leaks:
        violations.append(f"wider_potteries_unpinned leaks: {', '.join(wider_leaks)}")

    return {
        "passed": len(violations) == 0,
        "emDashes": em_dashes,
        "yearsPerParagraph": years_per_para,
        "didYouKnowSentences": len(dyk_sentences),
        "violations": violations,
    }


def compute_dhash_pil(img_path: Path) -> int | None:
    """Zero-dependency 64-bit difference hash (dHash) using Pillow."""
    try:
        from PIL import Image  # type: ignore

        with Image.open(img_path) as im:
            gray = im.convert("L").resize((9, 8), Image.Resampling.LANCZOS)
            pixels = list(gray.get_flattened_data() if hasattr(gray, "get_flattened_data") else gray.getdata())
        bits = 0
        for row in range(8):
            offset = row * 9
            for col in range(8):
                bits = (bits << 1) | (1 if pixels[offset + col] > pixels[offset + col + 1] else 0)
        return bits
    except Exception:
        return None


def compute_ahash_pil(img_path: Path) -> int | None:
    """Zero-dependency 64-bit average hash (aHash) using Pillow."""
    try:
        from PIL import Image  # type: ignore

        with Image.open(img_path) as im:
            gray = im.convert("L").resize((8, 8), Image.Resampling.LANCZOS)
            pixels = list(gray.get_flattened_data() if hasattr(gray, "get_flattened_data") else gray.getdata())
        avg = sum(pixels) / len(pixels)
        bits = 0
        for px in pixels:
            bits = (bits << 1) | (1 if px >= avg else 0)
        return bits
    except Exception:
        return None


def hamming_distance(a: int, b: int) -> int:
    return (a ^ b).bit_count()


def run_perceptual_dedup(
    stories: list[dict[str, Any]],
    threshold: int,
    has_imagehash: bool,
    has_pil: bool,
) -> dict[str, Any]:
    """Compare all Story covers and inline photo cues for exact and near-duplicate images."""
    file_usages: dict[str, list[str]] = collections.defaultdict(list)
    cover_usages: dict[str, list[str]] = collections.defaultdict(list)
    for st in stories:
        hero = st["heroImageFile"]
        cover_usages[hero].append(st["id"])
        file_usages[hero].append(f"{st['id']}:cover")
        for cue in st["inlinePhotos"]:
            file_usages[cue["file"]].append(f"{st['id']}:inline[{cue['paragraphIndex']}]")

    duplicate_covers = {f: ids for f, ids in cover_usages.items() if len(ids) > 1}
    shared_across_stories = {
        f: uses
        for f, uses in file_usages.items()
        if len({u.split(":")[0] for u in uses}) > 1
    }

    if not has_pil and not has_imagehash:
        return {
            "backend": "unavailable",
            "uniqueFilesChecked": len(file_usages),
            "duplicateCovers": duplicate_covers,
            "sharedAcrossStories": shared_across_stories,
            "nearDuplicates": [],
        }

    hashes: dict[str, tuple[int, int]] = {}
    missing_files: list[str] = []

    if has_imagehash:
        import imagehash  # type: ignore
        from PIL import Image  # type: ignore

        backend = "imagehash (dHash+aHash)"
        for fname in sorted(file_usages):
            p = IMAGES_DIR / fname
            if not p.exists():
                missing_files.append(fname)
                continue
            with Image.open(p) as im:
                dh = int(str(imagehash.dhash(im)), 16)
                ah = int(str(imagehash.average_hash(im)), 16)
            hashes[fname] = (dh, ah)
    else:
        backend = "PIL-fallback (64-bit dHash+aHash)"
        for fname in sorted(file_usages):
            p = IMAGES_DIR / fname
            if not p.exists():
                missing_files.append(fname)
                continue
            dh = compute_dhash_pil(p)
            ah = compute_ahash_pil(p)
            if dh is not None and ah is not None:
                hashes[fname] = (dh, ah)

    files = sorted(hashes)
    near_dups: list[dict[str, Any]] = []
    for i in range(len(files)):
        f1 = files[i]
        d1, a1 = hashes[f1]
        for j in range(i + 1, len(files)):
            f2 = files[j]
            d2, a2 = hashes[f2]
            dd = hamming_distance(d1, d2)
            ad = hamming_distance(a1, a2)
            if dd <= threshold and ad <= threshold:
                near_dups.append(
                    {
                        "fileA": f1,
                        "fileB": f2,
                        "dHashDist": dd,
                        "aHashDist": ad,
                        "usagesA": file_usages[f1],
                        "usagesB": file_usages[f2],
                    }
                )

    return {
        "backend": backend,
        "threshold": threshold,
        "uniqueFilesChecked": len(hashes),
        "missingFiles": missing_files,
        "duplicateCovers": duplicate_covers,
        "sharedAcrossStories": shared_across_stories,
        "nearDuplicates": near_dups,
    }


def extract_youtube_id(url: str) -> str | None:
    m = re.search(r"(?:v=|youtu\.be/)([A-Za-z0-9_-]{11})", url)
    return m.group(1) if m else None


def audit_films(stories: list[dict[str, Any]], videos: list[dict[str, Any]]) -> dict[str, Any]:
    yt_videos: dict[str, dict[str, Any]] = {}
    archive_videos: dict[str, dict[str, Any]] = {}
    for v in videos:
        yt_id = extract_youtube_id(v["url"])
        if yt_id:
            yt_videos[yt_id] = v
        else:
            archive_videos[v["url"]] = v

    # Only timestamps explicitly documented in overviewData.ts descriptions are pre-verified
    verified_timestamps: dict[str, int] = {}
    for yt_id, v in yt_videos.items():
        m = re.search(r"chapter\s+(\d+):(\d{2})", v["description"], re.I)
        if m:
            verified_timestamps[yt_id] = int(m.group(1)) * 60 + int(m.group(2))

    issues: list[str] = []
    used_yt: set[str] = set()
    used_archive: set[str] = set()
    total_matches = 0

    for st in stories:
        for film in st["matchedFilms"]:
            total_matches += 1
            if film.get("kind") == "youtube":
                yt_id = film.get("youtubeId", "")
                if yt_id not in yt_videos:
                    issues.append(f"{st['id']}: youtubeId '{yt_id}' not in overviewData.ts VIDEOS")
                else:
                    used_yt.add(yt_id)
                if "startSeconds" in film and film["startSeconds"] is not None:
                    expected = verified_timestamps.get(yt_id)
                    if expected is None or film["startSeconds"] != expected:
                        issues.append(
                            f"{st['id']}: unverified startSeconds={film['startSeconds']} on {yt_id} "
                            f"(verified={expected})"
                        )
            elif film.get("kind") == "archive":
                url = film.get("url", "")
                if url not in archive_videos:
                    issues.append(f"{st['id']}: archive url '{url}' not in overviewData.ts VIDEOS")
                else:
                    used_archive.add(url)

    return {
        "catalogTotal": len(videos),
        "catalogYoutube": len(yt_videos),
        "catalogArchive": len(archive_videos),
        "matchedTotal": total_matches,
        "storiesWithFilms": sum(1 for s in stories if s["matchedFilms"]),
        "usedYoutubeIds": sorted(used_yt),
        "usedArchiveUrls": sorted(used_archive),
        "verifiedTimestamps": verified_timestamps,
        "issues": issues,
    }


def run_optional_vale(stories: list[dict[str, Any]]) -> dict[str, Any]:
    if shutil.which("vale") is None:
        return {"available": False, "note": "vale CLI not installed locally"}
    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        for st in stories:
            md = f"# {st['title']}\n\n{st['hook']}\n\n" + "\n\n".join(st["paragraphs"]) + "\n"
            (tmp / f"{st['id']}.md").write_text(md, encoding="utf-8")
        proc = subprocess.run(
            ["vale", "--output=JSON", str(tmp)],
            capture_output=True,
            text=True,
            check=False,
        )
        return {"available": True, "exitCode": proc.returncode, "output": proc.stdout[:4000]}


def run_optional_clip(stories: list[dict[str, Any]]) -> dict[str, Any]:
    try:
        import open_clip  # type: ignore  # noqa: F401

        return {"available": True, "backend": "open_clip", "note": "OpenCLIP detected; ready for visual scoring"}
    except ImportError:
        pass
    try:
        import transformers  # type: ignore  # noqa: F401

        return {"available": True, "backend": "transformers/SigLIP2", "note": "Transformers detected; ready for SigLIP 2 scoring"}
    except ImportError:
        return {
            "available": False,
            "note": "Neither open_clip nor transformers installed locally (zero-budget optional hook)",
        }


def run_optional_ytdlp_timestamps(videos: list[dict[str, Any]]) -> dict[str, Any]:
    if shutil.which("yt-dlp") is None:
        return {"available": False, "note": "yt-dlp not installed locally; using verified overviewData.ts metadata only"}
    chapters: dict[str, Any] = {}
    for v in videos:
        yt_id = extract_youtube_id(v["url"])
        if not yt_id:
            continue
        proc = subprocess.run(
            ["yt-dlp", "--dump-single-json", "--skip-download", v["url"]],
            capture_output=True,
            text=True,
            check=False,
        )
        if proc.returncode == 0:
            meta = json.loads(proc.stdout)
            chapters[yt_id] = meta.get("chapters") or []
    return {"available": True, "chapters": chapters}


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Free local Story prose, readability, audio-alignment, film & perceptual photo QA audit."
    )
    parser.add_argument("--story", type=str, default=None, help="Audit a single Story ID.")
    parser.add_argument(
        "--stories",
        type=str,
        default=None,
        help="Audit a comma-separated list of Story IDs.",
    )
    parser.add_argument(
        "--warn-only",
        action="store_true",
        help="Report craft violations without exiting non-zero (diagnostic mode).",
    )
    parser.add_argument("--json", action="store_true", help="Emit JSON report.")
    parser.add_argument("--films", action="store_true", help="Print detailed film-matching inventory.")
    parser.add_argument(
        "--dedup-threshold",
        type=int,
        default=6,
        help="Max Hamming distance for perceptual near-duplicate warning (default: 6).",
    )
    parser.add_argument("--vale", action="store_true", help="Run optional local Vale prose check if installed.")
    parser.add_argument("--clip-score", action="store_true", help="Run optional SigLIP 2 / OpenCLIP hook if installed.")
    parser.add_argument("--fetch-timestamps", action="store_true", help="Run optional yt-dlp chapter lookup if installed.")
    args = parser.parse_args()

    tools = detect_optional_tools()
    data = load_data()
    all_stories: list[dict[str, Any]] = data["stories"]
    all_by_id = {s["id"]: s for s in all_stories}
    requested_ids: list[str] = []
    if args.story:
        requested_ids.append(args.story.strip())
    if args.stories:
        requested_ids.extend(s.strip() for s in args.stories.split(",") if s.strip())

    if requested_ids:
        missing_ids = [sid for sid in requested_ids if sid not in all_by_id]
        if missing_ids:
            print(f"Story ID(s) not found: {', '.join(missing_ids)}", file=sys.stderr)
            return 1
        seen: set[str] = set()
        stories = []
        for sid in requested_ids:
            if sid not in seen:
                seen.add(sid)
                stories.append(all_by_id[sid])
    else:
        stories = all_stories

    tone_counts = collections.Counter(s["tone"] or "unset" for s in stories)
    per_story: list[dict[str, Any]] = []
    clutter_total = 0
    audio_failures = 0
    stories_passed = 0
    stories_failed = 0

    for st in stories:
        body_text = " ".join([st["hook"], *st["paragraphs"], st["spotToday"], st["didYouKnow"]])
        readability = compute_readability(body_text, tools["textstat"])
        clutter = check_catalogue_clutter(st)
        audio = check_audio_alignment(st, data["audioTracks"])
        clutter_total += len(clutter)
        if not audio["ok"]:
            audio_failures += 1

        # Check wider_potteries_unpinned guard
        wider_leaks = []
        if data["manifestByFile"].get(st["heroImageFile"], {}).get("linkageScope") == "wider_potteries_unpinned":
            wider_leaks.append(f"hero:{st['heroImageFile']}")
        for cue in st["inlinePhotos"]:
            if data["manifestByFile"].get(cue["file"], {}).get("linkageScope") == "wider_potteries_unpinned":
                wider_leaks.append(f"inline:{cue['file']}")

        craft = check_hard_craft_rules(st, readability, clutter, audio, wider_leaks)
        if craft["passed"]:
            stories_passed += 1
        else:
            stories_failed += 1

        per_story.append(
            {
                "id": st["id"],
                "routeTier": st["routeTier"],
                "tone": st["tone"],
                "sources": len(st["sourceIds"]),
                "paragraphs": len(st["paragraphs"]),
                "openQuestions": len(st["openQuestions"]),
                "matchedFilms": len(st["matchedFilms"]),
                "inlinePhotos": len(st["inlinePhotos"]),
                "readability": readability,
                "clutterHits": clutter,
                "audioAlignment": audio,
                "widerPotteriesLeaks": wider_leaks,
                "craft": craft,
            }
        )

    dedup = run_perceptual_dedup(
        all_stories if not requested_ids else stories,
        args.dedup_threshold,
        tools["imagehash"],
        tools["PIL"],
    )
    films = audit_films(stories, data["videos"])

    global_violations: list[str] = []
    if dedup["duplicateCovers"]:
        global_violations.append(f"duplicateCovers={len(dedup['duplicateCovers'])}")
    if dedup["sharedAcrossStories"]:
        global_violations.append(f"sharedAcrossStories={len(dedup['sharedAcrossStories'])}")
    if dedup["nearDuplicates"]:
        global_violations.append(f"nearDuplicates={len(dedup['nearDuplicates'])}")
    if films["issues"]:
        global_violations.append(f"filmIssues={len(films['issues'])}")

    gate_passed = stories_failed == 0 and len(global_violations) == 0

    report: dict[str, Any] = {
        "optionalTools": tools,
        "summary": {
            "storiesAudited": len(stories),
            "storiesPassed": stories_passed,
            "storiesFailed": stories_failed,
            "gatePassed": gate_passed,
            "globalViolations": global_violations,
            "toneDistribution": dict(sorted(tone_counts.items())),
            "storiesWithTone": sum(1 for s in stories if s["tone"]),
            "storiesWithOpenQuestions": sum(1 for s in stories if s["openQuestions"]),
            "totalOpenQuestions": sum(len(s["openQuestions"]) for s in stories),
            "storiesWithMatchedFilms": films["storiesWithFilms"],
            "totalMatchedFilms": films["matchedTotal"],
            "avgFkGrade": round(
                sum(x["readability"]["fkGrade"] for x in per_story) / max(1, len(per_story)), 1
            ),
            "avgFleschEase": round(
                sum(x["readability"]["fleschEase"] for x in per_story) / max(1, len(per_story)), 1
            ),
            "avgSentenceWords": round(
                sum(x["readability"]["avgSentenceWords"] for x in per_story) / max(1, len(per_story)), 1
            ),
            "clutterHitsTotal": clutter_total,
            "audioAlignmentFailures": audio_failures,
        },
        "perceptualDedup": dedup,
        "films": films,
        "stories": per_story,
    }

    if args.vale:
        report["vale"] = run_optional_vale(stories)
    if args.clip_score:
        report["clipScore"] = run_optional_clip(stories)
    if args.fetch_timestamps:
        report["ytDlpTimestamps"] = run_optional_ytdlp_timestamps(data["videos"])

    if args.json:
        print(json.dumps(report, indent=2))
        return 0 if (gate_passed or args.warn_only) else 1

    s = report["summary"]
    print("=== 962 Leek Road — Story Craft, Photo & Film QA Audit ===")
    print(
        f"Backends: readability={'textstat' if tools['textstat'] else 'python-fk-fallback'} | "
        f"dedup={dedup['backend']} | vale={'yes' if tools['vale_cli'] else 'no'} | "
        f"clip={'yes' if (tools['open_clip'] or tools['transformers']) else 'no'} | "
        f"yt-dlp={'yes' if (tools['yt_dlp'] or tools['yt_dlp_cli']) else 'no'}"
    )
    print(
        f"Stories: {s['storiesAudited']} audited | craft gate={s['storiesPassed']}/{s['storiesAudited']} PASS | "
        f"tone={s['storiesWithTone']}/{s['storiesAudited']} | "
        f"openQuestions={s['storiesWithOpenQuestions']}/{s['storiesAudited']} ({s['totalOpenQuestions']} total) | "
        f"matchedFilms={s['storiesWithMatchedFilms']}/{s['storiesAudited']} ({s['totalMatchedFilms']} links)"
    )
    print(f"Tones: {s['toneDistribution']}")
    print(
        f"Readability: avg FK Grade={s['avgFkGrade']} | avg Flesch Ease={s['avgFleschEase']} | "
        f"avg sentence={s['avgSentenceWords']} words | clutter hits={s['clutterHitsTotal']} | "
        f"audio alignment failures={s['audioAlignmentFailures']}"
    )
    print(
        f"Perceptual Photo Dedup (threshold<={dedup.get('threshold', args.dedup_threshold)}): "
        f"{dedup['uniqueFilesChecked']} unique plates | "
        f"duplicate covers={len(dedup['duplicateCovers'])} | "
        f"shared across stories={len(dedup['sharedAcrossStories'])} | "
        f"near-duplicates={len(dedup['nearDuplicates'])}"
    )
    for nd in dedup["nearDuplicates"]:
        print(
            f"  [near-dup dHash={nd['dHashDist']} aHash={nd['aHashDist']}] "
            f"{nd['fileA']} ({', '.join(nd['usagesA'])}) <-> {nd['fileB']} ({', '.join(nd['usagesB'])})"
        )
    for f, uses in dedup["sharedAcrossStories"].items():
        print(f"  [shared-plate] {f}: {', '.join(uses)}")
    if films["issues"]:
        print(f"Film issues ({len(films['issues'])}):")
        for iss in films["issues"]:
            print(f"  - {iss}")

    if args.films:
        print(
            f"\nFilms catalog: {films['catalogTotal']} ({films['catalogArchive']} MACE/BFI + "
            f"{films['catalogYoutube']} YouTube) | used: {len(films['usedArchiveUrls'])} archive, "
            f"{len(films['usedYoutubeIds'])} YouTube"
        )
        print(f"Pre-verified timestamps from overviewData.ts: {films['verifiedTimestamps']}")

    for item in per_story:
        r = item["readability"]
        c = item["craft"]
        status = "PASS" if c["passed"] else "FAIL"
        print(
            f"  [{status}] {item['id']}: FK={r['fkGrade']} Ease={r['fleschEase']} "
            f"words={r['words']} paras={item['paragraphs']} avgSent={r['avgSentenceWords']} "
            f"maxSent={r['maxSentenceWords']} em={c['emDashes']} tone={item['tone']}"
        )
        for v in c["violations"]:
            print(f"      - {v}")

    if not gate_passed:
        print(
            f"\nCraft gate FAILED: {stories_failed} story failure(s), {len(global_violations)} global issue(s)."
        )
        return 0 if args.warn_only else 1

    print(f"\nCraft gate PASSED: {stories_passed}/{len(stories)} stories PASS.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
