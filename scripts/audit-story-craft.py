#!/usr/bin/env python3
"""
Free Local Story Prose, Photo & Film QA Audit Script
====================================================

Zero-budget reproducible local & CI QA gate for bd94fd/962-leek-road-history.
Runs 100% offline inside `npm run verify` and `.github/workflows/ci.yml` using
zero-dependency Python stdlib fallbacks when optional ML/image libraries are absent.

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

# Stories upgraded to the Expanded From-0 Craft & Inline Photo Cohesion standard (Waves 1–7 of 8)
EXPANDED_STORY_IDS: frozenset[str] = frozenset(
    {
        "962-leek-road-trent-terrace",
        "abbey-hulton-interwar-estates-sutton-dwellings",
        "bagnall-and-corridor-churches",
        "bentilee-ubberley-postwar-renewal",
        "berry-hill-colliery-and-brickworks",
        "botteslow-eastwood-industrial-corridor",
        "botteslow-manor-brook-house",
        "bucknall-farms-allotments-charities",
        "bucknall-hospital-and-ash-hall",
        "canal-milemarker-winding-hole",
        "carmountside-and-bucknall-war-memorials",
        "coal-miners-under-bucknall",
        "corridor-breweries-bakeries-and-markets",
        "corridor-brickworks-and-marl-holes",
        "corridor-catholic-missions-and-parishes",
        "corridor-cinemas-dance-halls",
        "corridor-colour-glaze-chemical-works",
        "corridor-coops-workingmens-clubs-and-retail",
        "corridor-friendly-societies-unions-whitley-council",
        "corridor-hartshill-infirmary-and-workhouse",
        "corridor-home-front-civil-defence",
        "corridor-inns-and-pubs",
        "corridor-nonconformist-chapels",
        "corridor-policing-courts-and-elections",
        "corridor-post-office-savings-building-societies",
        "corridor-sanitary-ware-and-china-works",
        "corridor-secondary-nursery-catholic-schools",
        "corridor-sewage-destructor-baths",
        "corridor-sporting-grounds-and-clubs",
        "deep-pit-sneyd-and-mossfield-disasters",
        "eastwood-emma-bridgewater-pottery",
        "etruria-hall-wedgwood-and-1930-pageant",
        "finney-gardens-brass-bands",
        "glowing-steel-ivy-house-foundry",
        "hanley-cemetery-and-victorian-parishes",
        "hanley-etruria-gasworks-and-junction",
        "hanley-fire-brigade-and-berry-hill-rescue",
        "hanley-libraries-museum-art-school",
        "hanley-markets-halls-and-theatres",
        "hanley-park-and-joiners-square",
        "hanley-pottery-bucknall-new-road",
        "hardmans-tar-works-milton-works",
        "hazelhurst-aqueduct-and-upper-caldon",
        "job-meigh-ash-hall-estate",
        "medieval-buckenhale-manor-and-subsidies",
        "milton-fenton-manor-branch-railways",
        "milton-village-parish-and-cruck-house",
        "monks-of-hulton-abbey",
        "narrowboats-caldon-canal",
        "northwood-park-schools-and-loop-line",
        "norton-in-the-moors-and-st-bartholomews",
        "potteries-unrest-1842-and-clean-air",
        "potters-lead-poisoning-and-silicosis",
        "secret-wwi-gas-depot",
        "shelton-bar-ironworks-and-corridor-industry",
        "staffordshire-potteries-waterworks",
    }
)

COHESION_STOP_WORDS: frozenset[str] = frozenset(
    {
        "about",
        "across",
        "after",
        "again",
        "along",
        "already",
        "also",
        "among",
        "another",
        "archive",
        "archival",
        "around",
        "because",
        "became",
        "before",
        "behind",
        "below",
        "beside",
        "between",
        "beyond",
        "both",
        "built",
        "captures",
        "century",
        "close",
        "could",
        "decade",
        "decades",
        "documents",
        "during",
        "early",
        "every",
        "first",
        "from",
        "here",
        "historic",
        "history",
        "illustrates",
        "into",
        "just",
        "kept",
        "later",
        "local",
        "long",
        "looking",
        "made",
        "many",
        "marks",
        "modern",
        "more",
        "most",
        "much",
        "near",
        "nearby",
        "nearly",
        "never",
        "next",
        "once",
        "only",
        "open",
        "other",
        "over",
        "part",
        "past",
        "photograph",
        "photographed",
        "place",
        "preserves",
        "proves",
        "records",
        "same",
        "shows",
        "since",
        "site",
        "some",
        "soon",
        "still",
        "stoke",
        "stood",
        "story",
        "such",
        "than",
        "that",
        "their",
        "them",
        "then",
        "there",
        "these",
        "they",
        "this",
        "those",
        "three",
        "through",
        "time",
        "today",
        "toward",
        "towards",
        "trent",
        "under",
        "until",
        "very",
        "view",
        "views",
        "well",
        "were",
        "what",
        "when",
        "where",
        "which",
        "while",
        "with",
        "within",
        "without",
        "would",
        "year",
        "years",
    }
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

# Mirrors src/data/localStories.test.ts rawArchivalCodePatterns + dry source-type name-drops
RAW_ARCHIVAL_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("TNA prefix", re.compile(r"\bTNA\b")),
    ("SRO / Staffs RO prefix", re.compile(r"\b(?:Staffs\s+RO|SRO)\b")),
    ("NHLE code", re.compile(r"\bNHLE\b")),
    ("WMO code", re.compile(r"\bWMO\s*\d+")),
    ("WSAS citation", re.compile(r"\bWSAS\b")),
    ("Archive class prefix (BT 31/COAL/HO/IR 58/MH 12/ED 21/HLG)", re.compile(r"\b(?:BT\s*31|COAL\s+\d+|HO\s+\d+|IR\s*58|MH\s*12|ED\s*21|HLG\s+\d+|WO\s*142|MUN\s*5)\b")),
    ("Dry source-type name-drop", re.compile(r"\b(?:London\s+Gazette|Hansard|British\s+Newspaper\s+Archive|Census|OS\s+maps?|Scheduled?\s+Monument|Schedule\b|ref\.)", re.I)),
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

# Abbreviations whose trailing period must NOT split sentences
ABBREV_MULTI_DOT_RE = re.compile(r"\b(?:H\.M\.|M\.B\.E\.|O\.B\.E\.|C\.B\.E\.|U\.K\.|U\.S\.|A\.D\.|B\.C\.|e\.g\.|i\.e\.)", re.I)
ABBREV_WORD_RE = re.compile(
    r"\b(?:St|Mr|Mrs|Ms|Dr|No|Nos|Co|Ltd|Rev|Gen|Col|Capt|Sgt|Lt|Prof|Hon|Esq|Jr|Sr|v|vs|etc|pp|p|c|Jan|Feb|Mar|Apr|Aug|Sept|Sep|Oct|Nov|Dec)\.",
)
# Single-letter initials like "W. Moore", "C. H. Rogerson", "F. E. Bacon", "T. F. Main"
SINGLE_INITIAL_RE = re.compile(r"\b([A-Z])\.(?=\s+[A-Z])")
DOT_PLACEHOLDER = "\u2024"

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


def split_sentences_safe(text: str) -> list[str]:
    """Abbreviation-safe sentence splitter (preserves St., Mr., H.M., C. H., F. E., M.B.E., No., etc.)."""
    masked = ABBREV_MULTI_DOT_RE.sub(lambda m: m.group(0).replace(".", DOT_PLACEHOLDER), text)
    masked = ABBREV_WORD_RE.sub(lambda m: m.group(0).replace(".", DOT_PLACEHOLDER), masked)
    # Run twice so consecutive initials ("C. H. Rogerson", "F. E. Bacon") are both masked
    for _ in range(3):
        masked = SINGLE_INITIAL_RE.sub(lambda m: f"{m.group(1)}{DOT_PLACEHOLDER}", masked)
    parts = [s.replace(DOT_PLACEHOLDER, ".").strip() for s in re.split(r"[.!?]+(?:\s+|$)", masked)]
    return [s for s in parts if re.search(r"[A-Za-z]", s)]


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


def compute_readability(text: str, use_textstat: bool) -> dict[str, float | int]:
    sentences = split_sentences_safe(text)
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
    story_prose_text = " ".join([story["title"], *paragraphs])
    story_prose_words = extract_audio_content_words(story_prose_text)
    full_story_words = extract_audio_content_words(
        " ".join([story["title"], *paragraphs, story["spotToday"], story["didYouKnow"]])
    )
    full_script_text = " ".join(segments)
    full_script_words = extract_audio_content_words(full_script_text)
    full_overlap = overlap_ratio(full_script_words, full_story_words)
    reverse_recall = overlap_ratio(story_prose_words, full_script_words)
    prose_years = set(re.findall(r"\b(?:1\d{3}|20\d{2})\b", story_prose_text))
    spoken_years = set(re.findall(r"\b(?:1\d{3}|20\d{2})\b", full_script_text))
    phantom_years = sorted(spoken_years - prose_years)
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
        and reverse_recall >= 0.7
        and len(phantom_years) == 0
        and all(p >= 0.25 for p in para_overlaps)
    )
    return {
        "ok": ok,
        "segmentCountMatch": seg_count_ok,
        "titleOverlap": round(title_overlap, 3),
        "fullOverlap": round(full_overlap, 3),
        "reverseRecall": round(reverse_recall, 3),
        "phantomYears": phantom_years,
        "paragraphOverlaps": para_overlaps,
    }


def check_catalogue_clutter(story: dict[str, Any]) -> list[str]:
    hits: list[str] = []
    fields: list[tuple[str, str]] = [
        ("hook", story["hook"]),
        *[(f"paragraphs[{i}]", p) for i, p in enumerate(story["paragraphs"])],
        ("spotToday", story.get("spotToday", "")),
        ("didYouKnow", story["didYouKnow"]),
        *[
            (f"openQuestions[{i}].question", q.get("question", ""))
            for i, q in enumerate(story.get("openQuestions") or [])
            if isinstance(q, dict) and q.get("question")
        ],
    ]
    for field_name, text in fields:
        for label, pat in RAW_ARCHIVAL_PATTERNS:
            m = pat.search(text)
            if m:
                hits.append(f"{field_name}: {label} ('{m.group(0)}')")
    return hits


def find_didyouknow_5gram_overlap(paragraphs: list[str], did_you_know: str) -> list[str]:
    """Return any verbatim 5-gram copied from paragraphs into didYouKnow."""
    def norm_tokens(s: str) -> list[str]:
        return re.findall(r"[a-z0-9']+", s.lower().replace("’", "'"))

    para_5grams: set[tuple[str, ...]] = set()
    for p in paragraphs:
        toks = norm_tokens(p)
        for i in range(len(toks) - 4):
            para_5grams.add(tuple(toks[i : i + 5]))

    dyk_toks = norm_tokens(did_you_know)
    overlaps: list[str] = []
    for i in range(len(dyk_toks) - 4):
        gram = tuple(dyk_toks[i : i + 5])
        if gram in para_5grams:
            overlaps.append(" ".join(gram))
    return overlaps


def extract_cohesion_terms(text: str) -> set[str]:
    """Extract normalized meaningful content words and 4-digit years for photo-to-paragraph cohesion."""
    norm = text.lower().replace("’", "'")
    words = {
        w
        for w in re.findall(r"[a-z]{4,}", norm)
        if w not in COHESION_STOP_WORDS
    }
    years = set(re.findall(r"\b(?:1\d{3}|20\d{2})\b", norm))
    return words | years


def has_inline_photo_cohesion(
    paragraph: str,
    cue: dict[str, Any],
    manifest_caption: str = "",
) -> bool:
    """Return True if an inline photo shares meaningful subject/place terms with its paragraph."""
    para_terms = extract_cohesion_terms(paragraph)
    cue_text = " ".join(
        [
            str(cue.get("whatItShows") or ""),
            str(cue.get("whyItMatters") or ""),
            manifest_caption,
        ]
    )
    cue_terms = extract_cohesion_terms(cue_text)
    if not para_terms or not cue_terms:
        return False
    shared = para_terms & cue_terms
    if len(shared) >= 2:
        return True
    # Also accept singular/plural or prefix-stem overlap (e.g. farm/farms, church/churches, brick/brickworks)
    stem_hits: set[str] = set()
    for pt in para_terms:
        if len(pt) < 5:
            continue
        p_stem = pt[:5]
        for ct in cue_terms:
            if len(ct) >= 5 and ct.startswith(p_stem):
                stem_hits.add(p_stem)
                break
    return len(shared | stem_hits) >= 2


def evaluate_craft_gates(
    story: dict[str, Any],
    readability: dict[str, float | int],
    clutter: list[str],
    wider_leaks: list[str],
    manifest_by_file: dict[str, dict[str, Any]] | None = None,
) -> list[str]:
    """Evaluate all craft gates (including Expanded From-0 gates) and return failure messages."""
    failures: list[str] = []
    paragraphs = story["paragraphs"]
    is_expanded = story.get("id") in EXPANDED_STORY_IDS

    if is_expanded:
        if not (8 <= len(paragraphs) <= 20):
            failures.append(f"expanded story paragraphs.length={len(paragraphs)} (must be 8..20)")
        body_words = len(re.findall(r"[A-Za-z0-9’'-]+", " ".join(paragraphs)))
        if body_words < 450:
            failures.append(f"expanded story bodyWords={body_words} (< 450)")
    elif not (4 <= len(paragraphs) <= 20):
        failures.append(f"paragraphs.length={len(paragraphs)} (must be 4..20)")

    if readability["fkGrade"] > 9.5:
        failures.append(f"fkGrade={readability['fkGrade']} > 9.5")
    if readability["avgSentenceWords"] > 18.0:
        failures.append(f"avgSentenceWords={readability['avgSentenceWords']} > 18.0")
    if readability["maxSentenceWords"] > 28:
        failures.append(f"maxSentenceWords={readability['maxSentenceWords']} > 28")

    for idx, para in enumerate(paragraphs):
        years = re.findall(r"\b(?:1\d{3}|20\d{2})\b", para)
        if len(years) > 3:
            failures.append(f"paragraphs[{idx}] has {len(years)} 4-digit years (> 3): {years}")

    body_for_dashes = " ".join([story["hook"], *paragraphs, story["spotToday"], story["didYouKnow"]])
    em_dash_count = body_for_dashes.count("—")
    em_dash_limit = 4 if len(paragraphs) >= 8 else 2
    if em_dash_count > em_dash_limit:
        failures.append(f"em-dashes={em_dash_count} > {em_dash_limit}")

    if clutter:
        failures.append(f"catalogue/source clutter: {'; '.join(clutter)}")

    overlaps = find_didyouknow_5gram_overlap(paragraphs, story["didYouKnow"])
    if overlaps:
        failures.append(f"didYouKnow copies verbatim 5-gram from paragraphs: '{overlaps[0]}'")

    photo_files = [story["heroImageFile"], *[cue["file"] for cue in story["inlinePhotos"]]]
    seen_photos: set[str] = set()
    dup_photos: list[str] = []
    for pf in photo_files:
        if pf in seen_photos:
            dup_photos.append(pf)
        seen_photos.add(pf)
    if dup_photos:
        failures.append(f"duplicate photo(s) within story: {', '.join(dup_photos)}")

    cues_by_para: dict[int, int] = collections.Counter()
    seen_why: dict[str, str] = {}
    seen_what: dict[str, str] = {}
    for cue in story["inlinePhotos"]:
        p_idx = cue.get("paragraphIndex")
        if not isinstance(p_idx, int) or p_idx < 0 or p_idx >= len(paragraphs):
            failures.append(
                f"inline photo {cue['file']} has out-of-range paragraphIndex={p_idx} (paragraphs={len(paragraphs)})"
            )
        else:
            cues_by_para[p_idx] += 1
            if is_expanded:
                m_cap = ""
                if manifest_by_file and cue["file"] in manifest_by_file:
                    m_cap = str(manifest_by_file[cue["file"]].get("caption") or "")
                if not has_inline_photo_cohesion(paragraphs[p_idx], cue, m_cap):
                    failures.append(
                        f"expanded story inline photo {cue['file']} lacks topic cohesion with paragraphs[{p_idx}]"
                    )
        raw_what = str(cue.get("whatItShows") or "").strip()
        if raw_what:
            norm_what = re.sub(r"\s+", " ", raw_what.lower())
            if norm_what in seen_what:
                failures.append(
                    f"duplicate whatItShows on {cue['file']} (matches {seen_what[norm_what]})"
                )
            else:
                seen_what[norm_what] = cue["file"]
        raw_why = str(cue.get("whyItMatters") or "").strip()
        if raw_why:
            if re.match(r"^Adds a verified\b", raw_why, re.IGNORECASE):
                failures.append(
                    f"boilerplate whyItMatters on {cue['file']} (starts with 'Adds a verified')"
                )
            norm_why = re.sub(r"\s+", " ", raw_why.lower())
            if norm_why in seen_why:
                failures.append(
                    f"duplicate whyItMatters on {cue['file']} (matches {seen_why[norm_why]})"
                )
            else:
                seen_why[norm_why] = cue["file"]

    max_cues_per_para = 1 if is_expanded else 3
    for p_idx, count in sorted(cues_by_para.items()):
        if count > max_cues_per_para:
            failures.append(
                f"paragraphIndex {p_idx} has {count} inline photo cues (> {max_cues_per_para})"
            )

    if wider_leaks:
        failures.append(f"wider_potteries_unpinned leak(s): {', '.join(wider_leaks)}")

    return failures


def find_cross_story_inline_cue_duplicates(stories: list[dict[str, Any]]) -> dict[str, list[str]]:
    """Detect duplicate normalized whatItShows or whyItMatters text across distinct stories."""
    cross_story_what: dict[str, tuple[str, str]] = {}
    cross_story_why: dict[str, tuple[str, str]] = {}
    failures_by_story: dict[str, list[str]] = {}
    for st in stories:
        story_id = str(st["id"])
        for cue in st.get("inlinePhotos", []):
            raw_what = str(cue.get("whatItShows") or "").strip()
            if raw_what:
                norm_what = re.sub(r"\s+", " ", raw_what.lower())
                prior_what = cross_story_what.get(norm_what)
                if prior_what and prior_what[0] != story_id:
                    failures_by_story.setdefault(story_id, []).append(
                        f"cross-story duplicate whatItShows on {cue['file']} "
                        f"(matches {prior_what[1]} in {prior_what[0]})"
                    )
                elif norm_what not in cross_story_what:
                    cross_story_what[norm_what] = (story_id, cue["file"])
            raw_why = str(cue.get("whyItMatters") or "").strip()
            if raw_why:
                norm_why = re.sub(r"\s+", " ", raw_why.lower())
                prior_why = cross_story_why.get(norm_why)
                if prior_why and prior_why[0] != story_id:
                    failures_by_story.setdefault(story_id, []).append(
                        f"cross-story duplicate whyItMatters on {cue['file']} "
                        f"(matches {prior_why[1]} in {prior_why[0]})"
                    )
                elif norm_why not in cross_story_why:
                    cross_story_why[norm_why] = (story_id, cue["file"])
    return failures_by_story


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

    missing_files: list[str] = []
    if not has_pil and not has_imagehash:
        for fname in sorted(file_usages):
            if not (IMAGES_DIR / fname).exists():
                missing_files.append(fname)
        return {
            "backend": "stdlib-fallback",
            "threshold": threshold,
            "uniqueFilesChecked": len(file_usages),
            "missingFiles": missing_files,
            "duplicateCovers": duplicate_covers,
            "sharedAcrossStories": shared_across_stories,
            "nearDuplicates": [],
        }

    hashes: dict[str, tuple[int, int]] = {}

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
            else:
                issues.append(
                    f"{st['id']}: unknown matchedFilms kind {film.get('kind')!r} (expected 'youtube' or 'archive')"
                )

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


def collect_hard_failures(
    stories: list[dict[str, Any]],
    craft_gate_failures_total: int,
    audio_failures: int,
    dedup: dict[str, Any],
    films: dict[str, Any],
) -> list[str]:
    """Return every hard-failure reason across craft gates, audio, photo dedup, films, tone, and enrichments."""
    reasons: list[str] = []
    if craft_gate_failures_total > 0:
        reasons.append(f"craftGateFailuresTotal={craft_gate_failures_total}")
    if audio_failures > 0:
        reasons.append(f"audioAlignmentFailures={audio_failures}")
    if films.get("issues"):
        reasons.append(f"filmIssues={len(films['issues'])}")
    if dedup.get("duplicateCovers"):
        reasons.append(f"duplicateCovers={len(dedup['duplicateCovers'])}")
    if dedup.get("sharedAcrossStories"):
        reasons.append(f"sharedAcrossStories={len(dedup['sharedAcrossStories'])}")
    if dedup.get("missingFiles"):
        reasons.append(f"missingFiles={len(dedup['missingFiles'])}")
    if dedup.get("nearDuplicates"):
        reasons.append(f"nearDuplicates={len(dedup['nearDuplicates'])}")

    valid_tones = set(ALL_TONES)
    for st in stories:
        sid = st.get("id", "<unknown>")
        tone = st.get("tone")
        if not tone or tone not in valid_tones:
            reasons.append(f"{sid}: invalid or missing tone {tone!r} (expected one of {list(ALL_TONES)})")
        if not st.get("openQuestions"):
            reasons.append(f"{sid}: missing openQuestions")
        if not st.get("matchedFilms"):
            reasons.append(f"{sid}: missing matchedFilms")
    return reasons


def has_hard_failures(
    stories: list[dict[str, Any]],
    craft_gate_failures_total: int,
    audio_failures: int,
    dedup: dict[str, Any],
    films: dict[str, Any],
) -> bool:
    return bool(collect_hard_failures(stories, craft_gate_failures_total, audio_failures, dedup, films))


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
        help="Print craft-gate failures as warnings and exit 0 instead of hard-failing.",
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
    target_ids: list[str] = []
    if args.story:
        target_ids.append(args.story.strip())
    if args.stories:
        target_ids.extend([sid.strip() for sid in args.stories.split(",") if sid.strip()])

    if target_ids:
        by_id = {s["id"]: s for s in all_stories}
        missing = [sid for sid in target_ids if sid not in by_id]
        if missing:
            print(f"Story ID(s) not found: {', '.join(missing)}", file=sys.stderr)
            return 1
        stories = [by_id[sid] for sid in target_ids]
    else:
        stories = all_stories

    tone_counts = collections.Counter(s["tone"] or "unset" for s in stories)
    per_story: list[dict[str, Any]] = []
    clutter_total = 0
    audio_failures = 0
    craft_gate_failures_total = 0
    cross_story_cue_failures = find_cross_story_inline_cue_duplicates(stories)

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

        craft_failures = evaluate_craft_gates(
            st, readability, clutter, wider_leaks, manifest_by_file=data["manifestByFile"]
        )
        craft_failures.extend(cross_story_cue_failures.get(st["id"], []))
        craft_gate_failures_total += len(craft_failures)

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
                "craftGateFailures": craft_failures,
            }
        )

    dedup = run_perceptual_dedup(
        all_stories if not target_ids else stories,
        args.dedup_threshold,
        tools["imagehash"],
        tools["PIL"],
    )
    films = audit_films(stories, data["videos"])

    report: dict[str, Any] = {
        "optionalTools": tools,
        "summary": {
            "storiesAudited": len(stories),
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
            "craftGateFailuresTotal": craft_gate_failures_total,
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

    hard_failure_reasons = collect_hard_failures(
        stories,
        craft_gate_failures_total,
        audio_failures,
        dedup,
        films,
    )
    failed = bool(hard_failure_reasons)
    report["summary"]["hardFailureReasons"] = hard_failure_reasons

    if args.json:
        print(json.dumps(report, indent=2))
        return 0 if (args.warn_only or not failed) else 1

    s = report["summary"]
    print("=== 962 Leek Road — Story Craft, Photo & Film QA Audit ===")
    print(
        f"Backends: readability={'textstat' if tools['textstat'] else 'python-fk-fallback'} | "
        f"dedup={dedup['backend']} | vale={'yes' if tools['vale_cli'] else 'no'} | "
        f"clip={'yes' if (tools['open_clip'] or tools['transformers']) else 'no'} | "
        f"yt-dlp={'yes' if (tools['yt_dlp'] or tools['yt_dlp_cli']) else 'no'}"
    )
    print(
        f"Stories: {s['storiesAudited']} audited | tone={s['storiesWithTone']}/{s['storiesAudited']} | "
        f"openQuestions={s['storiesWithOpenQuestions']}/{s['storiesAudited']} ({s['totalOpenQuestions']} total) | "
        f"matchedFilms={s['storiesWithMatchedFilms']}/{s['storiesAudited']} ({s['totalMatchedFilms']} links)"
    )
    print(f"Tones: {s['toneDistribution']}")
    print(
        f"Readability: avg FK Grade={s['avgFkGrade']} | avg Flesch Ease={s['avgFleschEase']} | "
        f"avg sentence={s['avgSentenceWords']} words | clutter hits={s['clutterHitsTotal']} | "
        f"audio alignment failures={s['audioAlignmentFailures']} | "
        f"craft gate failures={s['craftGateFailuresTotal']}"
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
        status = "PASS" if not item["craftGateFailures"] else ("WARN" if args.warn_only else "FAIL")
        if target_ids or item["craftGateFailures"] or not item["audioAlignment"]["ok"]:
            print(
                f"  [{status}] {item['id']}: paras={item['paragraphs']} | FK={r['fkGrade']} | "
                f"ease={r['fleschEase']} | avgSent={r['avgSentenceWords']}w | maxSent={r['maxSentenceWords']}w | "
                f"words={r['words']}"
            )
            for cf in item["craftGateFailures"]:
                print(f"      gate: {cf}")
            if not item["audioAlignment"]["ok"]:
                print(f"      audio: {item['audioAlignment']}")

    if hard_failure_reasons:
        print(f"Hard failures ({len(hard_failure_reasons)}):")
        for reason in hard_failure_reasons:
            print(f"  - {reason}")

    return 0 if (args.warn_only or not failed) else 1


if __name__ == "__main__":
    raise SystemExit(main())
