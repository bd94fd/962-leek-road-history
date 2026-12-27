#!/usr/bin/env python3
"""
Pre-generate natural British Midlands Male & Female neural audio tour tracks for
962 Leek Road (formerly Trent Terrace) using ResembleAI Chatterbox-Turbo
(100% free local CPU synthesis) with CC-BY-SA-4.0 British Midlands reference
voices from `ylacombe/english_dialects`:
  - Male:   midlands_male   ("Midlands Male")
  - Female: midlands_female ("Midlands Female")

Reads spoken-first documentary scripts from `src/data/audioNarrationScripts.json`
and applies British English date/number normalization plus a North Staffordshire
& Potteries phonetic pronunciation lexicon to TTS input ONLY — visible written
story/walk text in `src/data/` remains untouched.

Outputs:
  - Clean 64 kbps mono MP3 tracks (24 kHz, -16 LUFS integrated loudness,
    -1.0 dB true-peak limiter, natural documentary pauses, 10ms cosine edge fades)
    under `public/audio/{male,female}/`
  - `src/data/audioManifest.json` (version 5) with per-segment exact
    [startSec, endSec] timings and voice metadata

Usage:
  python3 scripts/generate-audio-tours.py
  python3 scripts/generate-audio-tours.py --only-missing
  python3 scripts/generate-audio-tours.py --voice male
  python3 scripts/generate-audio-tours.py --track story:steam-trains-down-the-road
  python3 scripts/generate-audio-tours.py --whisper-verify --whisper-model small.en
  npm run generate:audio
"""

from __future__ import annotations

import argparse
import gc
import io
import json
import os
import re
import shutil
import subprocess
import tempfile
import time
from pathlib import Path

import numpy as np

try:
    import imageio_ffmpeg
except ImportError:  # pragma: no cover - optional when system ffmpeg is installed
    imageio_ffmpeg = None

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"
MANIFEST_PATH = ROOT / "src" / "data" / "audioManifest.json"
SCRIPTS_PATH = ROOT / "src" / "data" / "audioNarrationScripts.json"
DEFAULT_REF_DIR = Path("/tmp/midlands_refs")

MANIFEST_VERSION = 5
OUTPUT_SAMPLE_RATE = 24000
TARGET_BITRATE = "64k"
TARGET_LUFS = -16.0
TRUE_PEAK_LINEAR = 0.89125  # -1.0 dBFS
PROVENANCE_TAG_PREFIX = "chatterbox-turbo:v5:"
DEFAULT_WHISPER_MODEL = "small.en"

# Natural documentary breathing pauses (in seconds)
TITLE_PAUSE_SEC = 0.60
PARAGRAPH_PAUSE_SEC = 0.42
SUBSENTENCE_PAUSE_SEC = 0.20
EDGE_FADE_SEC = 0.010  # 10ms cosine edge fades
MAX_WORDS_PER_CALL = 28

VOICES = {
    "male": {
        "ref_name": "midlands_male",
        "parquet": "midlands_male/train-00000-of-00001-49c48937e7376123.parquet",
        "engine": "chatterbox-turbo:midlands-male",
        "label": "Midlands Male",
    },
    "female": {
        "ref_name": "midlands_female",
        "parquet": "midlands_female/train-00000-of-00001-1b72e37a96191510.parquet",
        "engine": "chatterbox-turbo:midlands-female",
        "label": "Midlands Female",
    },
}


def provenance_tag_for_voice(voice_key: str) -> str:
    """Return deterministic Chatterbox-Turbo v5 ID3v2 provenance tag for a voice."""
    voice_id = VOICES[voice_key]["ref_name"].replace("_", "-")
    return f"{PROVENANCE_TAG_PREFIX}{voice_id}"


MONTH_NAMES = (
    "January|February|March|April|May|June|July|August|"
    "September|October|November|December"
)

FULL_DATE_RE = re.compile(rf"\b(\d{{1,2}})\s+({MONTH_NAMES})\s+(\d{{4}})\b")
DAY_MONTH_RE = re.compile(rf"\b(\d{{1,2}})\s+({MONTH_NAMES})\b")
MONTH_RANGE_RE = re.compile(rf"\b({MONTH_NAMES})[–-]({MONTH_NAMES})\b")

NON_SPLITTING_ABBREVIATIONS = (
    "St",
    "Mr",
    "Mrs",
    "Ms",
    "Dr",
    "Rev",
    "Prof",
    "Capt",
    "Sgt",
    "Lt",
    "Gen",
    "No",
    "Nos",
    "Ltd",
    "Co",
    "Vol",
    "Vols",
    "Messrs",
    "c",
    "p",
    "pp",
    "vs",
)

# Protected spans that must never be split across synthesis chunk boundaries
PROTECTED_SPAN_RE = re.compile(
    rf"(?:"
    rf"\b\d{{1,2}}(?:st|nd|rd|th)\s+of\s+(?:{MONTH_NAMES}),\s+\d{{4}}\b"
    rf"|\b\d{{1,2}}\s+(?:{MONTH_NAMES})\s+\d{{4}}\b"
    rf"|\b(?:1[5-9]\d{{2}}|20\d{{2}})\s+(?:and|to)\s+(?:1[5-9]\d{{2}}|20\d{{2}})\b"
    rf"|\bNumbers?\s+\d+(?:,\s+\d+)*(?:,?\s+and\s+\d+)\b"
    rf"|\b\d+(?:\.\d+)?\s+(?:to|and)\s+\d+(?:\.\d+)?(?:\s+[A-Za-z]+)?\b"
    rf")"
)

# North Staffordshire & Potteries phonetic pronunciation map (TTS input ONLY;
# never shown on screen). Verified via Midlands Male & Female audition clips.
PRONUNCIATION_RULES: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"(\S)—(\S)"), r"\1, \2"),
    # Numeric possessives (prevent Chatterbox reading "962's" as "nine hundred and sixty to's")
    (re.compile(r"\b962['’]s\b"), "nine sixty-two's"),
    # North Staffordshire & Potteries place and proper names
    (re.compile(r"\bStoke-on-Trent\b", re.IGNORECASE), "Stoke on Trent"),
    (re.compile(r"\bBucknall-cum-Bagnall\b", re.IGNORECASE), "Bucknall with Bagnall"),
    (re.compile(r"\bBucknall\b", re.IGNORECASE), "Bucknel"),
    (re.compile(r"\bUbberley\b", re.IGNORECASE), "Ubberly"),
    (re.compile(r"\bBirches\s+Head\b", re.IGNORECASE), "Birchiz Head"),
    (re.compile(r"\bCarmountside\b", re.IGNORECASE), "Car Mountside"),
    (re.compile(r"\bBentilee\b", re.IGNORECASE), "Benti lee"),
    (re.compile(r"\bEtruria\b", re.IGNORECASE), "Etrooria"),
    (re.compile(r"\bBiddulph\b", re.IGNORECASE), "Biddulf"),
    (re.compile(r"\bBotteslow\b", re.IGNORECASE), "Bottislow"),
    (re.compile(r"\bWerrington\b", re.IGNORECASE), "Werring-ton"),
    (re.compile(r"\bBethesda\b", re.IGNORECASE), "Bethezda"),
    (re.compile(r"\bBeswick\b", re.IGNORECASE), "Bezzick"),
    (re.compile(r"\bWoolliscroft\b", re.IGNORECASE), "Wooliscroft"),
    (re.compile(r"\bSneyd\b", re.IGNORECASE), "Sneed"),
    (re.compile(r"\bCaldon\b", re.IGNORECASE), "Cawldon"),
    (re.compile(r"\bCauldon\b", re.IGNORECASE), "Cawldon"),
    (re.compile(r"\bChatterley\b", re.IGNORECASE), "Chatterly"),
    (re.compile(r"\bFinney\b", re.IGNORECASE), "Finny"),
    (re.compile(r"\bBurslem\b", re.IGNORECASE), "Burzlem"),
    (re.compile(r"\bWolstanton\b", re.IGNORECASE), "Woolstanton"),
    (re.compile(r"\bBaddeley\b", re.IGNORECASE), "Badly"),
    (re.compile(r"\bMeir\b", re.IGNORECASE), "Meer"),
    (re.compile(r"\bBasford\b", re.IGNORECASE), "Bassford"),
    # Heritage listings & historical abbreviations
    (re.compile(r"\bGrade\s+II\*", re.IGNORECASE), "Grade Two Star"),
    (re.compile(r"\bGrade\s+II\b", re.IGNORECASE), "Grade Two"),
    (re.compile(r"\bGrade\s+I\b", re.IGNORECASE), "Grade One"),
    (re.compile(r"\bWWII\b"), "Second World War"),
    (re.compile(r"\bWWI\b"), "First World War"),
    (re.compile(r"\bO\.B\.E\."), "O B E"),
    (re.compile(r"\bM\.B\.E\."), "M B E"),
    # Strip periods after single-letter initials (e.g., "H. and R. Johnson's", "J. H. Weatherby's", "F. Heaton")
    # so Chatterbox-Turbo never mistakes them for sentence endings or loops on them.
    (re.compile(r"\b([A-Z])\.(?=\s+(?:[A-Z]|and\b))"), r"\1"),
    # Spell out years that Chatterbox-Turbo frequently misreads as digits ("1302" -> "22", "1306" -> "136", "1880" -> "8080").
    (re.compile(r"\b1302\b"), "thirteen oh two"),
    (re.compile(r"\b1306\b"), "thirteen oh six"),
    (re.compile(r"\b1880\b"), "eighteen eighty"),
    (re.compile(r"\bNos\.\s*(\d+)[–-](\d+)"), r"Numbers \1 to \2"),
    (re.compile(r"\bNos\.\s*(\d+)"), r"Numbers \1"),
    (re.compile(r"\bNo\.\s*(\d+)"), r"Number \1"),
    (re.compile(r"\bST1\s+6AT\b"), "S T 1, 6 A T"),
    (re.compile(r"\bc\.\s*(\d{4})\b"), r"circa \1"),
    (re.compile(r"\b(\d{4})[–-](\d{4})\b"), r"\1 to \2"),
    (re.compile(r"\b(\d{2,4})[–-](\d{2,4})\b"), r"\1 to \2"),
]


def _day_ordinal(day_str: str) -> str:
    day = int(day_str)
    if 11 <= (day % 100) <= 13:
        suffix = "th"
    else:
        suffix = {1: "st", 2: "nd", 3: "rd"}.get(day % 10, "th")
    return f"{day}{suffix}"


def _replace_full_date(match: re.Match[str]) -> str:
    day_str, month, year = match.groups()
    day = int(day_str)
    if 1 <= day <= 31:
        return f"{_day_ordinal(day_str)} of {month}, {year}"
    return match.group(0)


def _replace_day_month(match: re.Match[str]) -> str:
    day_str, month = match.groups()
    day = int(day_str)
    if 1 <= day <= 31:
        return f"{_day_ordinal(day_str)} of {month}"
    return match.group(0)


def apply_pronunciation_lexicon(text: str) -> str:
    """Normalize British English dates, numbers, and North Staffordshire names for TTS."""
    result = text.strip()
    result = FULL_DATE_RE.sub(_replace_full_date, result)
    result = DAY_MONTH_RE.sub(_replace_day_month, result)
    result = MONTH_RANGE_RE.sub(r"\1 to \2", result)
    for pattern, replacement in PRONUNCIATION_RULES:
        result = pattern.sub(replacement, result)
    return re.sub(r"\s+", " ", result).strip()


def _split_sentences_safe(text: str) -> list[str]:
    """Split text into sentences without breaking on middle initials or honorifics."""
    abbrev_set = {a.lower() for a in NON_SPLITTING_ABBREVIATIONS}
    sentences: list[str] = []
    start = 0
    for match in re.finditer(r"([.!?])\s+", text):
        punct = match.group(1)
        punct_idx = match.start(1)
        if punct == ".":
            prefix = text[start:punct_idx]
            token_match = re.search(r"([A-Za-z]+)$", prefix)
            if token_match:
                token = token_match.group(1)
                # Never split on single-letter initials (e.g., "John H. Davis", "G. Meakin")
                if len(token) == 1 and token.isupper():
                    continue
                # Never split on honorifics/abbreviations (e.g., "St.", "Mr.", "Dr.", "No.", "Nos.")
                if token.lower() in abbrev_set:
                    continue
        segment = text[start : punct_idx + 1].strip()
        if segment:
            sentences.append(segment)
        start = match.end()
    tail = text[start:].strip()
    if tail:
        sentences.append(tail)
    return sentences


def _split_overlong_clause_on_conjunctions(clause: str, max_words: int) -> list[str]:
    """Fallback split for comma-less clauses exceeding max_words, keeping protected spans intact."""
    if len(clause.split()) <= max_words:
        return [clause]

    protected_ranges = [(m.start(), m.end()) for m in PROTECTED_SPAN_RE.finditer(clause)]

    def _is_protected(idx: int) -> bool:
        return any(s <= idx < e for s, e in protected_ranges)

    # Candidate split points right before coordinating/subordinating conjunctions
    candidates: list[int] = []
    for match in re.finditer(r"\s+(?=(?:and|while|before|which|including|alongside)\s+)", clause):
        idx = match.start()
        if _is_protected(idx):
            continue
        # Never split inside spelled-out numbers like "nineteen thousand and fifty" or "six hundred and fifty"
        if re.search(r"\b(?:hundred|thousand|million)$", clause[:idx], re.IGNORECASE):
            continue
        candidates.append(idx)

    if not candidates:
        return [clause]

    parts: list[str] = []
    start = 0
    while len(clause[start:].split()) > max_words:
        best_split = None
        for idx in candidates:
            if idx <= start:
                continue
            prefix_words = len(clause[start:idx].split())
            if prefix_words >= 6 and prefix_words <= max_words:
                best_split = idx
            elif prefix_words > max_words and best_split is None:
                best_split = idx
                break
        if best_split is None:
            break
        parts.append(clause[start:best_split].strip())
        start = best_split + 1
    tail = clause[start:].strip()
    if tail:
        parts.append(tail)
    return parts if len(parts) > 1 else [clause]


def _split_long_sentence_safe(sentence: str, max_words: int) -> list[str]:
    """Split an overlong sentence at clause punctuation while keeping dates/ranges intact."""
    if len(sentence.split()) <= max_words:
        return [sentence]

    protected_ranges = [(m.start(), m.end()) for m in PROTECTED_SPAN_RE.finditer(sentence)]

    def _is_protected(idx: int) -> bool:
        return any(s <= idx < e for s, e in protected_ranges)

    clauses: list[str] = []
    start = 0
    for match in re.finditer(r"([,;:])\s+", sentence):
        punct_idx = match.start(1)
        if _is_protected(punct_idx):
            continue
        clause = sentence[start : punct_idx + 1].strip()
        if clause:
            clauses.append(clause)
        start = match.end()
    tail = sentence[start:].strip()
    if tail:
        clauses.append(tail)

    expanded_clauses: list[str] = []
    for clause in clauses:
        expanded_clauses.extend(_split_overlong_clause_on_conjunctions(clause, max_words))
    clauses = expanded_clauses

    if len(clauses) <= 1:
        return [sentence]

    packed: list[str] = []
    current: list[str] = []
    current_words = 0
    for clause in clauses:
        cw = len(clause.split())
        # Also split before a clause that repeats a capitalized noun already in the current chunk
        # (e.g., "Nelson Pottery," followed by "Eagle Pottery,") to prevent Chatterbox attention loops.
        repeats_proper_noun = False
        if current and current_words >= 4:
            cur_caps = {w.strip(",.;:'’") for w in " ".join(current).split() if len(w.strip(",.;:'’")) >= 5 and w[0].isupper()}
            cls_caps = {w.strip(",.;:'’") for w in clause.split() if len(w.strip(",.;:'’")) >= 5 and w[0].isupper()}
            if cur_caps & cls_caps:
                repeats_proper_noun = True
        if current and (current_words + cw > max_words or repeats_proper_noun):
            packed.append(" ".join(current))
            current = [clause]
            current_words = cw
        else:
            current.append(clause)
            current_words += cw
    if current:
        packed.append(" ".join(current))
    return packed


def split_into_synth_chunks(text: str, max_words: int = MAX_WORDS_PER_CALL) -> list[str]:
    """Keep each Chatterbox-Turbo call concise (<= ~55 words) without mid-name/date splits."""
    words = text.split()
    if len(words) <= max_words:
        return [text]
    raw_sentences = _split_sentences_safe(text)
    units: list[str] = []
    for sent in raw_sentences:
        units.extend(_split_long_sentence_safe(sent, max_words))
    if len(units) <= 1:
        return [text]
    chunks: list[str] = []
    current: list[str] = []
    current_words = 0
    for unit in units:
        uw = len(unit.split())
        if current and current_words + uw > max_words:
            chunks.append(" ".join(current))
            current = [unit]
            current_words = uw
        else:
            current.append(unit)
            current_words += uw
    if current:
        chunks.append(" ".join(current))
    return chunks


def resolve_ffmpeg_exe() -> str:
    system_ffmpeg = shutil.which("ffmpeg")
    if system_ffmpeg:
        return system_ffmpeg
    if imageio_ffmpeg is not None:
        return imageio_ffmpeg.get_ffmpeg_exe()
    raise RuntimeError(
        "ffmpeg not found. Install system ffmpeg or `pip install imageio-ffmpeg`."
    )


def ensure_reference_wavs(ref_dir: Path) -> dict[str, Path]:
    """Ensure clean ~10s 48 kHz mono Midlands Male & Female reference WAVs exist."""
    ref_dir.mkdir(parents=True, exist_ok=True)
    paths: dict[str, Path] = {}
    for voice_key, cfg in VOICES.items():
        out_wav = ref_dir / f"{cfg['ref_name']}.wav"
        if out_wav.exists() and out_wav.stat().st_size > 100_000:
            paths[voice_key] = out_wav
            continue

        import librosa
        import pyarrow.parquet as pq
        import soundfile as sf
        from huggingface_hub import hf_hub_download

        pq_path = hf_hub_download("ylacombe/english_dialects", cfg["parquet"], repo_type="dataset")
        table = pq.read_table(pq_path)
        speakers = table["speaker_id"].to_pylist() if "speaker_id" in table.column_names else None
        target_spk = speakers[0] if speakers else None
        sr_target = 48000
        chunks: list[np.ndarray] = []
        total_sec = 0.0
        for idx in range(len(table)):
            if target_spk is not None and speakers[idx] != target_spk:
                continue
            raw_bytes = table["audio"][idx].as_py()["bytes"]
            wav, sr = sf.read(io.BytesIO(raw_bytes), dtype="float32")
            if wav.ndim > 1:
                wav = wav.mean(axis=1)
            if sr != sr_target:
                wav = librosa.resample(wav, orig_sr=sr, target_sr=sr_target).astype(np.float32)
            wav, _ = librosa.effects.trim(wav, top_db=30)
            wav = wav.astype(np.float32)
            dur = len(wav) / sr_target
            if dur < 1.5:
                continue
            chunks.append(wav)
            chunks.append(np.zeros(int(0.25 * sr_target), dtype=np.float32))
            total_sec += dur + 0.25
            if total_sec >= 10.0:
                break
        combined = np.concatenate(chunks[:-1]).astype(np.float32)[: 10 * sr_target]
        peak = float(np.max(np.abs(combined)))
        if peak > 0:
            combined = (combined / peak * 0.85).astype(np.float32)
        sf.write(out_wav, combined, sr_target, subtype="PCM_16")
        paths[voice_key] = out_wav
    return paths


def apply_cosine_edge_fades(arr: np.ndarray, sr: int, fade_sec: float = EDGE_FADE_SEC) -> np.ndarray:
    """Apply gentle 10ms cosine fade-in and fade-out to prevent clicks at segment joins."""
    n_fade = min(int(sr * fade_sec), len(arr) // 4)
    if n_fade <= 1:
        return arr
    out = arr.copy()
    ramp = (0.5 * (1.0 - np.cos(np.linspace(0.0, np.pi, n_fade, dtype=np.float32)))).astype(
        np.float32
    )
    out[:n_fade] *= ramp
    out[-n_fade:] *= ramp[::-1]
    return out


def trim_silence_edges(arr: np.ndarray, sr: int) -> np.ndarray:
    """Trim excessive leading/trailing dead air while keeping a soft 40ms breath margin."""
    import librosa

    trimmed, idx = librosa.effects.trim(arr.astype(np.float32), top_db=38)
    pad = int(0.04 * sr)
    start = max(0, int(idx[0]) - pad)
    end = min(len(arr), int(idx[1]) + pad)
    return arr[start:end].astype(np.float32)


def probe_duration_sec(ffmpeg_exe: str, file_path: Path) -> float:
    """Measure exact audio duration in seconds using ffmpeg -i stderr output."""
    proc = subprocess.run(
        [ffmpeg_exe, "-i", str(file_path), "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    times = re.findall(r"time=(\d+):(\d+):(\d+(?:\.\d+)?)", proc.stderr)
    if times:
        h, m, s = times[-1]
        return int(h) * 3600 + int(m) * 60 + float(s)
    dur = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", proc.stderr)
    if dur:
        h, m, s = dur.groups()
        return int(h) * 3600 + int(m) * 60 + float(s)
    raise RuntimeError(f"Could not determine duration for {file_path}")


def normalize_and_limit(arr: np.ndarray, sr: int) -> np.ndarray:
    """Normalize cleanly to -16 LUFS with soft-knee peak limiting at -1.0 dBFS."""
    import pyloudnorm as pyln

    arr = arr.astype(np.float32)
    meter = pyln.Meter(sr)
    loudness = meter.integrated_loudness(arr)
    if np.isfinite(loudness):
        arr = pyln.normalize.loudness(arr, loudness, TARGET_LUFS).astype(np.float32)
    # Soft-knee limiter strictly capping peaks at <= -1.0 dBFS (0.89125)
    threshold = 0.78
    ceiling = TRUE_PEAK_LINEAR
    abs_arr = np.abs(arr)
    over = abs_arr > threshold
    if np.any(over):
        excess = abs_arr[over] - threshold
        span = ceiling - threshold
        compressed = threshold + span * np.tanh(excess / span)
        arr = arr.copy()
        arr[over] = (np.sign(arr[over]) * compressed).astype(np.float32)
    peak = float(np.max(np.abs(arr)))
    if peak > ceiling:
        arr = (arr * (ceiling / peak)).astype(np.float32)
    return arr


def release_unused_memory() -> None:
    """Reclaim freed PyTorch CPU buffers back to the OS to avoid swap thrashing."""
    gc.collect()
    try:
        import ctypes

        ctypes.CDLL("libc.so.6").malloc_trim(0)
    except Exception:
        pass


def _normalize_for_audit(text: str) -> list[str]:
    """Lowercase alphanumeric word tokens for Whisper verification."""
    cleaned = text.lower().replace("’", "'").replace("-", " ")
    tokens = re.findall(r"[a-z0-9']+", cleaned)
    num_map = {"one": "1", "two": "2", "three": "3", "four": "4", "five": "5", "six": "6"}
    return [num_map.get(t, t) for t in tokens]


def _find_repeated_ngrams(tokens: list[str], min_n: int = 3) -> list[str]:
    """Detect repeated consecutive or near-consecutive 3+ word phrases (Chatterbox loops)."""
    repeats: list[str] = []
    for n in (5, 4, 3):
        if len(tokens) < n * 2:
            continue
        for i in range(len(tokens) - n):
            gram = tuple(tokens[i : i + n])
            # Look ahead within a local window of 12 tokens for an exact repeat
            for j in range(i + n, min(len(tokens) - n + 1, i + n + 12)):
                if tuple(tokens[j : j + n]) == gram:
                    phrase = " ".join(gram)
                    if phrase not in repeats:
                        repeats.append(phrase)
                    break
    return repeats


_YEAR_ONES = {
    "one": 1,
    "two": 2,
    "three": 3,
    "four": 4,
    "five": 5,
    "six": 6,
    "seven": 7,
    "eight": 8,
    "nine": 9,
}
_YEAR_TEENS = {
    "ten": 10,
    "eleven": 11,
    "twelve": 12,
    "thirteen": 13,
    "fourteen": 14,
    "fifteen": 15,
    "sixteen": 16,
    "seventeen": 17,
    "eighteen": 18,
    "nineteen": 19,
}
_YEAR_TENS = {
    "twenty": 20,
    "thirty": 30,
    "forty": 40,
    "fifty": 50,
    "sixty": 60,
    "seventy": 70,
    "eighty": 80,
    "ninety": 90,
}
_YEAR_CENTURIES = {**_YEAR_TEENS, "twenty": 20}

_ONES_PAT = "|".join(_YEAR_ONES)
_TEENS_PAT = "|".join(_YEAR_TEENS)
_TENS_PAT = "|".join(_YEAR_TENS)
_CENTURY_PAT = "|".join(_YEAR_CENTURIES)
_SEP = r"(?:[\s\-\u2013]+)"
_TAIL_1_TO_99_PAT = (
    rf"(?:(?:{_TENS_PAT})(?:{_SEP}(?:{_ONES_PAT}))?|(?:{_TEENS_PAT})|(?:{_ONES_PAT}))"
)
_TAIL_10_TO_99_PAT = (
    rf"(?:(?:{_TENS_PAT})(?:{_SEP}(?:{_ONES_PAT}))?|(?:{_TEENS_PAT}))"
)

_SPELLED_YEAR_RE = re.compile(
    rf"\b(?:"
    # 1100-1999: "one thousand eight hundred [and ninety-eight]"
    rf"(?P<ot_full>one{_SEP}thousand{_SEP}(?P<ot_h>{_ONES_PAT}){_SEP}hundred"
    rf"(?:(?:{_SEP}and)?{_SEP}(?P<ot_full_tail>{_TAIL_1_TO_99_PAT}))?)"
    # 1000-1099 / 2000-2099: "(one|two) thousand [and <1-99>]"
    rf"|(?P<thou_base>(?P<thou_lead>one|two){_SEP}thousand"
    rf"(?:(?:{_SEP}and)?{_SEP}(?P<thou_tail>{_TAIL_1_TO_99_PAT}))?)"
    # 1000-2000(+99): "(ten..twenty) hundred [and <1-99>]"
    rf"|(?P<cent_hund>(?P<ch_cent>{_CENTURY_PAT}){_SEP}hundred"
    rf"(?:(?:{_SEP}and)?{_SEP}(?P<ch_tail>{_TAIL_1_TO_99_PAT}))?)"
    # 1001-2009: "(ten..twenty) (oh|o|zero) <1-9>"
    rf"|(?P<cent_oh>(?P<co_cent>{_CENTURY_PAT}){_SEP}(?:oh|o'?|zero){_SEP}(?P<co_one>{_ONES_PAT}))"
    # 1010-2099: "(ten..twenty) (<10-19> | <20-99>)"
    rf"|(?P<cent_pair>(?P<cp_cent>{_CENTURY_PAT}){_SEP}(?P<cp_tail>{_TAIL_10_TO_99_PAT}))"
    rf")\b",
    re.IGNORECASE,
)

_PRECEDING_COMPOUND_NUM_RE = re.compile(
    rf"(?:{_TENS_PAT}|hundred|thousand|million|billion)[\s\-\u2013]+$",
    re.IGNORECASE,
)
_FOLLOWING_SCALE_RE = re.compile(
    rf"^{_SEP}(?:(?:{_ONES_PAT}){_SEP})?(?:hundred|thousand|million|billion)\b",
    re.IGNORECASE,
)


def _parse_year_sub_99(phrase: str) -> int:
    parts = [p for p in re.split(r"[\s\-\u2013]+", phrase.strip().lower()) if p]
    if len(parts) == 1:
        word = parts[0]
        if word in _YEAR_ONES:
            return _YEAR_ONES[word]
        if word in _YEAR_TEENS:
            return _YEAR_TEENS[word]
        if word in _YEAR_TENS:
            return _YEAR_TENS[word]
    if len(parts) == 2 and parts[0] in _YEAR_TENS and parts[1] in _YEAR_ONES:
        return _YEAR_TENS[parts[0]] + _YEAR_ONES[parts[1]]
    raise ValueError(f"Unrecognized year tail: {phrase!r}")


def _normalize_spelled_out_years(text: str) -> str:
    """Normalize spelled-out English years across 1000-2099 to 4-digit strings."""

    def _replace(match: re.Match[str]) -> str:
        prefix = text[: match.start()]
        suffix = text[match.end() :]
        if _PRECEDING_COMPOUND_NUM_RE.search(prefix):
            return match.group(0)
        if _FOLLOWING_SCALE_RE.search(suffix):
            return match.group(0)

        if match.group("ot_full"):
            hundreds = _YEAR_ONES[match.group("ot_h").lower()]
            tail = _parse_year_sub_99(match.group("ot_full_tail")) if match.group("ot_full_tail") else 0
            year = 1000 + hundreds * 100 + tail
        elif match.group("thou_base"):
            lead = 1000 if match.group("thou_lead").lower() == "one" else 2000
            tail = _parse_year_sub_99(match.group("thou_tail")) if match.group("thou_tail") else 0
            year = lead + tail
        elif match.group("cent_hund"):
            cent = _YEAR_CENTURIES[match.group("ch_cent").lower()]
            tail = _parse_year_sub_99(match.group("ch_tail")) if match.group("ch_tail") else 0
            year = cent * 100 + tail
        elif match.group("cent_oh"):
            cent = _YEAR_CENTURIES[match.group("co_cent").lower()]
            one = _YEAR_ONES[match.group("co_one").lower()]
            year = cent * 100 + one
        elif match.group("cent_pair"):
            cent = _YEAR_CENTURIES[match.group("cp_cent").lower()]
            tail = _parse_year_sub_99(match.group("cp_tail"))
            year = cent * 100 + tail
        else:  # pragma: no cover
            return match.group(0)

        if 1000 <= year <= 2099:
            return str(year)
        return match.group(0)

    return _SPELLED_YEAR_RE.sub(_replace, text)


def _extract_four_digit_years(text: str) -> list[str]:
    """Extract all 4-digit historical years (1000-2099) from text, including spelled-out forms."""
    normalized = _normalize_spelled_out_years(text)
    return re.findall(r"\b(?:1\d{3}|20\d{2})\b", normalized)


def _find_immediate_stutters(tokens: list[str]) -> list[str]:
    """Detect immediate 2-word stutters like '1937 and 1937 and'."""
    stutters: list[str] = []
    for i in range(len(tokens) - 3):
        if tokens[i : i + 2] == tokens[i + 2 : i + 4]:
            phrase = " ".join(tokens[i : i + 2])
            if phrase not in stutters:
                stutters.append(phrase)
    return stutters


def _verify_chunk_with_whisper(
    whisper_model, arr: np.ndarray, sr: int, expected_text: str
) -> tuple[bool, str]:
    """Transcribe a synthesized chunk at 16 kHz and verify zero loops, accurate years, and content."""
    import librosa

    wav16 = librosa.resample(arr.astype(np.float32), orig_sr=sr, target_sr=16000).astype(np.float32)
    segments, _ = whisper_model.transcribe(wav16, language="en", beam_size=1, vad_filter=False)
    transcript = " ".join(s.text.strip() for s in segments).strip()

    expected_tokens = _normalize_for_audit(expected_text)
    actual_tokens = _normalize_for_audit(transcript)

    # 1. Check for repeated 3+ word phrases or immediate 2-word stutters not in expected text
    expected_repeats = set(_find_repeated_ngrams(expected_tokens))
    actual_repeats = [r for r in _find_repeated_ngrams(actual_tokens) if r not in expected_repeats]
    if actual_repeats:
        return False, f"loop detected ({actual_repeats[0]!r}) in: {transcript}"
    expected_stutters = set(_find_immediate_stutters(expected_tokens))
    actual_stutters = [s for s in _find_immediate_stutters(actual_tokens) if s not in expected_stutters]
    if actual_stutters:
        return False, f"stutter detected ({actual_stutters[0]!r}) in: {transcript}"

    # 2. Check all 4-digit years match in exact count and order (including rejecting hallucinated years on yearless chunks)
    expected_years = _extract_four_digit_years(expected_text)
    actual_years = _extract_four_digit_years(transcript)
    if actual_years != expected_years:
        return (
            False,
            f"year mismatch (expected={expected_years}, got={actual_years}) in: {transcript}",
        )

    # 3. Check all 3-digit numbers (e.g. house numbers 962, 964, 978, 980, counts 632, 760)
    expected_3d = re.findall(r"\b\d{3}\b", expected_text)
    if expected_3d:
        actual_nums = re.findall(r"\b\d+\b", transcript)
        missing_3d = [n for n in expected_3d if n not in actual_nums]
        if missing_3d:
            return False, f"number mismatch (missing {missing_3d}) in: {transcript}"

    # 4. Basic word-count sanity (avoid severe truncation or runaway hallucination)
    if len(expected_tokens) >= 6:
        ratio = len(actual_tokens) / max(1, len(expected_tokens))
        if ratio < 0.72 or ratio > 1.32:
            return False, f"length ratio {ratio:.2f} ({len(actual_tokens)}/{len(expected_tokens)}w) in: {transcript}"

    return True, transcript


def synthesize_chunk_safe(
    model,
    text: str,
    max_attempts: int = 3,
    whisper_model=None,
) -> tuple[np.ndarray, bool, str | None]:
    """Synthesize a single concise chunk with duration-rate and optional Whisper anomaly retries.

    Returns ``(audio, whisper_passed, failure_reason)``. When ``whisper_model`` is
    ``None``, ``whisper_passed`` is always ``True`` and ``failure_reason`` is ``None``.
    """
    import torch

    words = max(1, len(text.split()))
    attempts = max(max_attempts, 6) if whisper_model is not None else max_attempts
    best_arr: np.ndarray | None = None
    best_score = float("inf")
    last_whisper_reason: str | None = None
    last_rate_reason: str | None = None

    for attempt in range(attempts):
        if attempt > 0:
            torch.manual_seed(1000 + attempt * 131 + len(text))
        with torch.inference_mode():
            wav = model.generate(text)
        arr = wav.squeeze().cpu().numpy().astype(np.float32)
        del wav
        arr = trim_silence_edges(arr, model.sr)
        release_unused_memory()
        dur = len(arr) / float(model.sr)
        wps = words / max(0.25, dur)
        # Normal natural British documentary speech: ~1.9 to 3.6 words/sec
        # Short titles (<= 8 words) can be slower (~1.2 to 4.2 wps)
        min_wps = 1.1 if words <= 8 else 1.55
        max_wps = 4.5 if words <= 8 else 4.2
        score = abs(wps - 2.65)
        if best_arr is None or score < best_score:
            best_arr = arr
            best_score = score
        if not (min_wps <= wps <= max_wps and dur > 0.3):
            last_rate_reason = f"speech-rate check failed (wps={wps:.2f}, {words}w / {dur:.2f}s)"
            print(
                f"    [retry {attempt + 1}/{attempts}] wps={wps:.2f} ({words}w / {dur:.2f}s) for: {text[:60]}...",
                flush=True,
            )
            continue
        if whisper_model is not None:
            ok, reason = _verify_chunk_with_whisper(whisper_model, arr, model.sr, text)
            if not ok:
                last_whisper_reason = reason
                print(
                    f"    [whisper retry {attempt + 1}/{attempts}] {reason[:120]}",
                    flush=True,
                )
                continue
        return arr, True, None
    assert best_arr is not None
    if whisper_model is not None:
        failure_reason = (
            last_whisper_reason
            or last_rate_reason
            or f"whisper verification failed after {attempts} attempts"
        )
        return best_arr, False, failure_reason
    return best_arr, True, None


def generate_track(
    model,
    track_key: str,
    slug: str,
    segments: list[str],
    voice_key: str,
    ffmpeg_exe: str,
    whisper_model=None,
    allow_unverified_whisper: bool = False,
) -> tuple[dict | None, list[dict]]:
    """Synthesize all segments of a track, polish audio, encode MP3, and return manifest entry.

    Returns ``(manifest_entry, unverified_chunks)``. When ``whisper_model`` is active,
    any chunks that fail verification after all retries are recorded in
    ``unverified_chunks``; unless ``allow_unverified_whisper`` is True, the MP3 is NOT
    written and ``manifest_entry`` is ``None``.
    """
    import soundfile as sf

    out_dir = AUDIO_DIR / voice_key
    out_dir.mkdir(parents=True, exist_ok=True)
    out_mp3 = out_dir / f"{slug}.mp3"

    sr = model.sr
    title_gap = np.zeros(int(sr * TITLE_PAUSE_SEC), dtype=np.float32)
    para_gap = np.zeros(int(sr * PARAGRAPH_PAUSE_SEC), dtype=np.float32)
    sub_gap = np.zeros(int(sr * SUBSENTENCE_PAUSE_SEC), dtype=np.float32)

    audio_parts: list[np.ndarray] = []
    raw_timings: list[tuple[float, float]] = []
    unverified_chunks: list[dict] = []
    cursor = 0.0

    for idx, seg_text in enumerate(segments):
        spoken = apply_pronunciation_lexicon(seg_text)
        sub_chunks = split_into_synth_chunks(spoken)
        sub_waves: list[np.ndarray] = []
        for c_idx, chunk in enumerate(sub_chunks):
            chunk_wav, whisper_ok, failure_reason = synthesize_chunk_safe(
                model, chunk, whisper_model=whisper_model
            )
            if whisper_model is not None and not whisper_ok:
                reason = failure_reason or "whisper verification failed"
                unverified_chunks.append(
                    {
                        "track_key": track_key,
                        "voice": voice_key,
                        "segment_index": idx,
                        "chunk_index": c_idx,
                        "text": chunk,
                        "reason": reason,
                    }
                )
                print(
                    f"    [UNVERIFIED] {track_key} ({voice_key}) seg {idx} chunk {c_idx}: {reason}",
                    flush=True,
                )
            chunk_wav = apply_cosine_edge_fades(chunk_wav, sr)
            sub_waves.append(chunk_wav)
            if c_idx < len(sub_chunks) - 1:
                sub_waves.append(sub_gap)

        seg_wav = np.concatenate(sub_waves).astype(np.float32)
        seg_dur = len(seg_wav) / float(sr)
        raw_timings.append((cursor, cursor + seg_dur))
        audio_parts.append(seg_wav)
        cursor += seg_dur

        if idx < len(segments) - 1:
            gap = title_gap if idx == 0 else para_gap
            audio_parts.append(gap)
            cursor += len(gap) / float(sr)

    if whisper_model is not None and unverified_chunks and not allow_unverified_whisper:
        return None, unverified_chunks

    combined = np.concatenate(audio_parts).astype(np.float32)
    polished = normalize_and_limit(combined, sr)

    with tempfile.TemporaryDirectory(prefix="leek962-chatterbox-") as tmp:
        tmp_wav = Path(tmp) / "combined.wav"
        tmp_mp3 = Path(tmp) / f"{slug}.mp3"
        sf.write(tmp_wav, polished, sr, subtype="PCM_16")
        subprocess.run(
            [
                ffmpeg_exe,
                "-y",
                "-i",
                str(tmp_wav),
                "-af",
                "alimiter=limit=0.891:attack=5:release=50:level=disabled",
                "-ac",
                "1",
                "-ar",
                str(OUTPUT_SAMPLE_RATE),
                "-c:a",
                "libmp3lame",
                "-b:a",
                TARGET_BITRATE,
                "-id3v2_version",
                "3",
                "-metadata",
                f"comment={provenance_tag_for_voice(voice_key)}",
                "-metadata",
                f"artist={VOICES[voice_key]['label']}",
                "-write_xing",
                "1",
                str(tmp_mp3),
            ],
            check=True,
            capture_output=True,
        )
        shutil.move(str(tmp_mp3), str(out_mp3))

    total_dur = round(probe_duration_sec(ffmpeg_exe, out_mp3), 2)
    raw_total = cursor if cursor > 0 else total_dur
    scale = total_dur / raw_total if raw_total > 0 else 1.0

    seg_timings: list[dict] = []
    prev_end = 0.0
    for idx, (raw_start, raw_end) in enumerate(raw_timings):
        start_sec = round(max(prev_end, raw_start * scale), 2)
        end_sec = round(raw_end * scale, 2)
        if idx == len(raw_timings) - 1:
            end_sec = total_dur
        if end_sec <= start_sec:
            end_sec = round(min(total_dur, start_sec + 0.05), 2)
        seg_timings.append({"startSec": start_sec, "endSec": end_sec})
        prev_end = end_sec

    return (
        {
            "src": f"/audio/{voice_key}/{slug}.mp3",
            "durationSec": total_dur,
            "segments": seg_timings,
        },
        unverified_chunks,
    )


def resolve_track_revision(
    existing_entry: dict | None, bump_revision: bool = False
) -> int:
    """Always return a positive integer revision (defaulting to 2 when absent, +1 on bump)."""
    existing_rev = existing_entry.get("revision") if isinstance(existing_entry, dict) else None
    has_valid_rev = isinstance(existing_rev, int) and not isinstance(existing_rev, bool) and existing_rev >= 1
    if bump_revision:
        return (existing_rev + 1) if has_valid_rev else 2
    return existing_rev if has_valid_rev else 2


def write_manifest(scripts_tracks: dict[str, dict], manifest_tracks: dict[str, dict]) -> None:
    """Persist audioManifest.json atomically with deterministic track ordering."""
    ordered_tracks: dict[str, dict] = {}
    for track_key in scripts_tracks:
        if track_key in manifest_tracks:
            entry: dict[str, dict] = {}
            for voice_key in ("male", "female"):
                if voice_key in manifest_tracks[track_key]:
                    entry[voice_key] = manifest_tracks[track_key][voice_key]
            if entry:
                ordered_tracks[track_key] = entry

    manifest = {
        "version": MANIFEST_VERSION,
        "voices": {
            "male": {
                "id": "male",
                "label": VOICES["male"]["label"],
                "engine": VOICES["male"]["engine"],
            },
            "female": {
                "id": "female",
                "label": VOICES["female"]["label"],
                "engine": VOICES["female"]["engine"],
            },
        },
        "tracks": ordered_tracks,
    }
    tmp_path = MANIFEST_PATH.with_suffix(".json.tmp")
    tmp_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    tmp_path.replace(MANIFEST_PATH)


def build_arg_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Generate British Midlands audio tour tracks using ResembleAI Chatterbox-Turbo."
    )
    parser.add_argument(
        "--only-missing",
        action="store_true",
        help="Skip tracks already recorded in v5 audioManifest.json with non-empty MP3s on disk.",
    )
    parser.add_argument(
        "--voice",
        choices=["male", "female", "both"],
        default="both",
        help="Generate only male, female, or both voices (default: both).",
    )
    parser.add_argument(
        "--track",
        action="append",
        default=[],
        help="Specific track key(s) to regenerate (e.g., story:steam-trains-down-the-road).",
    )
    parser.add_argument(
        "--threads",
        type=int,
        default=4,
        help="PyTorch CPU thread count (default: 4).",
    )
    parser.add_argument(
        "--ref-dir",
        type=Path,
        default=DEFAULT_REF_DIR,
        help="Directory for cached British Midlands reference WAVs.",
    )
    parser.add_argument(
        "--max-tracks",
        type=int,
        default=0,
        help="Optional cap on tracks per invocation (0 = unlimited) to bound peak RSS on CPU.",
    )
    parser.add_argument(
        "--bump-revision",
        action="store_true",
        help="Increment per-voice revision integer (or set to 2 if absent) when regenerating tracks.",
    )
    parser.add_argument(
        "--whisper-verify",
        action="store_true",
        help=(
            "Verify every synthesized chunk with local faster-whisper "
            f"(model set by --whisper-model, default: {DEFAULT_WHISPER_MODEL}) "
            "and retry loops/stutters/wrong years. Fails closed by default."
        ),
    )
    parser.add_argument(
        "--whisper-model",
        default=DEFAULT_WHISPER_MODEL,
        help=(
            "Local faster-whisper model name for --whisper-verify "
            f"(default: {DEFAULT_WHISPER_MODEL}; e.g., base.en for low-RAM runs)."
        ),
    )
    parser.add_argument(
        "--allow-unverified-whisper",
        action="store_true",
        help=(
            "Debugging opt-out: commit tracks even if chunks still fail --whisper-verify "
            "after all retries (still prints the run-end unverified-chunk summary)."
        ),
    )
    return parser


def print_unverified_whisper_summary(
    unverified_chunks: list[dict], *, strict_failed: bool
) -> None:
    """Print a run-end summary of chunks that failed Whisper verification."""
    if not unverified_chunks:
        return
    affected_tracks = sorted({(item["track_key"], item["voice"]) for item in unverified_chunks})
    mode_label = "FAILED CLOSED (not committed)" if strict_failed else "ALLOWED (--allow-unverified-whisper)"
    print(
        f"\nWhisper verification summary [{mode_label}]: "
        f"{len(unverified_chunks)} unverified chunk(s) across {len(affected_tracks)} track(s):",
        flush=True,
    )
    for item in unverified_chunks:
        snippet = item["text"][:80]
        print(
            f"  - {item['track_key']} ({item['voice']}) "
            f"seg {item['segment_index']} chunk {item['chunk_index']}: "
            f"{item['reason']} | text={snippet!r}",
            flush=True,
        )


def main(argv: list[str] | None = None) -> None:
    parser = build_arg_parser()
    args = parser.parse_args(argv)

    ffmpeg_exe = resolve_ffmpeg_exe()
    scripts_data = json.loads(SCRIPTS_PATH.read_text(encoding="utf-8"))
    scripts_tracks: dict[str, dict] = scripts_data["tracks"]

    # Load existing v5 manifest entries if resuming or partially regenerating
    manifest_tracks: dict[str, dict] = {}
    if MANIFEST_PATH.exists():
        existing = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        if existing.get("version") == MANIFEST_VERSION:
            manifest_tracks = existing.get("tracks", {})

    selected_voices = ["male", "female"] if args.voice == "both" else [args.voice]
    target_keys = args.track if args.track else list(scripts_tracks.keys())

    # Determine pending jobs grouped by voice so prepare_conditionals() runs ONCE per voice
    jobs_by_voice: dict[str, list[str]] = {v: [] for v in selected_voices}
    for voice_key in selected_voices:
        for track_key in target_keys:
            if track_key not in scripts_tracks:
                raise KeyError(f"Unknown track key: {track_key}")
            slug = scripts_tracks[track_key]["slug"]
            out_mp3 = AUDIO_DIR / voice_key / f"{slug}.mp3"
            existing_entry = manifest_tracks.get(track_key, {}).get(voice_key)
            if (
                args.only_missing
                and not args.track
                and existing_entry
                and out_mp3.exists()
                and out_mp3.stat().st_size > 10_000
                and len(existing_entry.get("segments", []))
                == len(scripts_tracks[track_key]["segments"])
            ):
                continue
            jobs_by_voice[voice_key].append(track_key)

    total_jobs = sum(len(v) for v in jobs_by_voice.values())
    print(
        f"Loaded {len(scripts_tracks)} scripts; {total_jobs} track(s) queued "
        f"(voices={selected_voices}, only_missing={args.only_missing}, threads={args.threads}).",
        flush=True,
    )

    if total_jobs == 0:
        write_manifest(scripts_tracks, manifest_tracks)
        print("All requested tracks already complete!", flush=True)
        return

    ref_wavs = ensure_reference_wavs(args.ref_dir)

    import perth
    import torch

    if perth.PerthImplicitWatermarker is None:
        perth.PerthImplicitWatermarker = perth.DummyWatermarker

    torch.set_num_threads(max(1, args.threads))
    os.environ["OMP_NUM_THREADS"] = str(max(1, args.threads))

    t_load = time.time()
    from chatterbox.tts_turbo import ChatterboxTurboTTS

    model = ChatterboxTurboTTS.from_pretrained(device="cpu")
    release_unused_memory()
    print(f"Loaded ChatterboxTurboTTS in {time.time() - t_load:.1f}s (sr={model.sr}).", flush=True)

    whisper_model = None
    if args.whisper_verify:
        t_w = time.time()
        from faster_whisper import WhisperModel

        whisper_model = WhisperModel(
            args.whisper_model,
            device="cpu",
            compute_type="int8",
            cpu_threads=max(1, args.threads),
        )
        print(
            f"Loaded faster-whisper {args.whisper_model} in {time.time() - t_w:.1f}s.",
            flush=True,
        )

    done = 0
    attempted = 0
    failed_tracks = 0
    all_unverified_chunks: list[dict] = []
    reached_max_tracks = False
    t_start = time.time()
    for voice_key in selected_voices:
        voice_jobs = jobs_by_voice[voice_key]
        if not voice_jobs:
            continue
        t_cond = time.time()
        model.prepare_conditionals(str(ref_wavs[voice_key]))
        print(
            f"Prepared {VOICES[voice_key]['label']} conditionals in {time.time() - t_cond:.1f}s "
            f"({len(voice_jobs)} tracks).",
            flush=True,
        )
        for track_key in voice_jobs:
            t_track = time.time()
            spec = scripts_tracks[track_key]
            existing_entry = manifest_tracks.get(track_key, {}).get(voice_key)
            revision = resolve_track_revision(existing_entry, bump_revision=args.bump_revision)
            entry, track_unverified = generate_track(
                model=model,
                track_key=track_key,
                slug=spec["slug"],
                segments=spec["segments"],
                voice_key=voice_key,
                ffmpeg_exe=ffmpeg_exe,
                whisper_model=whisper_model,
                allow_unverified_whisper=args.allow_unverified_whisper,
            )
            all_unverified_chunks.extend(track_unverified)
            attempted += 1
            if entry is not None:
                if revision is not None:
                    entry["revision"] = revision
                manifest_tracks.setdefault(track_key, {})[voice_key] = entry
                # Keep male/female revision parity in audioManifest.json when re-voicing a single voice
                if args.bump_revision and len(selected_voices) == 1 and revision is not None:
                    sibling_voice = "female" if voice_key == "male" else "male"
                    sibling_entry = manifest_tracks.get(track_key, {}).get(sibling_voice)
                    if isinstance(sibling_entry, dict):
                        sibling_entry["revision"] = revision
                write_manifest(scripts_tracks, manifest_tracks)
                done += 1
                dt = time.time() - t_track
                elapsed = time.time() - t_start
                eta_min = ((elapsed / attempted) * (total_jobs - attempted)) / 60.0
                print(
                    f"[{attempted}/{total_jobs}] {track_key} ({voice_key}) -> "
                    f"{entry['durationSec']}s audio in {dt:.1f}s (ETA ~{eta_min:.1f}m)",
                    flush=True,
                )
            else:
                failed_tracks += 1
                dt = time.time() - t_track
                print(
                    f"[{attempted}/{total_jobs}] FAILED {track_key} ({voice_key}) -> "
                    f"skipped writing MP3/manifest ({len(track_unverified)} unverified chunk(s)) in {dt:.1f}s",
                    flush=True,
                )
            gc.collect()
            try:
                import ctypes

                ctypes.CDLL("libc.so.6").malloc_trim(0)
            except Exception:
                pass
            if args.max_tracks > 0 and attempted >= args.max_tracks:
                reached_max_tracks = True
                break
        if reached_max_tracks:
            break

    strict_failed = bool(
        args.whisper_verify and all_unverified_chunks and not args.allow_unverified_whisper
    )
    print_unverified_whisper_summary(all_unverified_chunks, strict_failed=strict_failed)

    if strict_failed:
        print(
            f"ERROR: {len(all_unverified_chunks)} unverified chunk(s) across {failed_tracks} track(s); "
            "skipped committing failed track(s). Re-run or pass --allow-unverified-whisper for debugging.",
            flush=True,
        )
        raise SystemExit(1)

    if reached_max_tracks:
        print(
            f"Reached --max-tracks={args.max_tracks}; exiting cleanly so caller can resume.",
            flush=True,
        )
        return

    total_bytes = sum(p.stat().st_size for p in (AUDIO_DIR / "male").glob("*.mp3")) + sum(
        p.stat().st_size for p in (AUDIO_DIR / "female").glob("*.mp3")
    )
    print(
        f"Done! {done} track(s) generated. Total MP3 size: {total_bytes / (1024 * 1024):.2f} MB.",
        flush=True,
    )


if __name__ == "__main__":
    main()
