#!/usr/bin/env python3
"""
Pre-generate natural British Male & Female neural audio tour tracks for
962 Leek Road (formerly Trent Terrace) using Kokoro-82M (kokoro-onnx v1.0)
with warm British documentary narrators (bm_george for Male, bf_emma for Female).

Applies a North Staffordshire & archival pronunciation lexicon tuned for
Kokoro's espeak-ng en-GB phonemizer for TTS input only — visible display
transcript text in src/data/ remains untouched.

Model weights (kokoro-v1.0.onnx and voices-v1.0.bin) are downloaded on demand
into the gitignored .cache/kokoro/ directory and are never committed to git.

Outputs:
  - Studio-mastered 96 kbps mono MP3 tracks (24 kHz, EBU R128 -16 LUFS)
    under public/audio/{male,female}/
  - src/data/audioManifest.json (version 2) with per-segment exact
    [startSec, endSec] timings and voice metadata

Usage:
  python3 scripts/generate-audio-tours.py
  python3 scripts/generate-audio-tours.py --only-missing
  python3 scripts/generate-audio-tours.py --workers 4
  npm run generate:audio
"""

from __future__ import annotations

import argparse
import concurrent.futures
import json
import os
import re
import subprocess
import tempfile
import urllib.request
from pathlib import Path

import imageio_ffmpeg
import numpy as np
import onnxruntime as ort
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"
MANIFEST_PATH = ROOT / "src" / "data" / "audioManifest.json"
MODEL_CACHE_DIR = ROOT / ".cache" / "kokoro"

MODEL_RELEASE_BASE = (
    "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0"
)
MODEL_FILES = {
    "model": ("kokoro-v1.0.onnx", f"{MODEL_RELEASE_BASE}/kokoro-v1.0.onnx"),
    "voices": ("voices-v1.0.bin", f"{MODEL_RELEASE_BASE}/voices-v1.0.bin"),
}

MANIFEST_VERSION = 2
SAMPLE_RATE = 24000
TARGET_BITRATE = "96k"
SPEECH_SPEED = 0.97
SPEECH_LANG = "en-gb"

VOICES = {
    "male": {
        "kokoro_voice": "bm_george",
        "engine": "kokoro-v1.0:bm_george",
        "label": "British Male (George)",
    },
    "female": {
        "kokoro_voice": "bf_emma",
        "engine": "kokoro-v1.0:bf_emma",
        "label": "British Female (Emma)",
    },
}

# Pause inserted between consecutive narration segments (in seconds)
SEGMENT_GAP_SEC = 0.38

# Studio voice mastering chain for warm, podcast-grade documentary narration:
# - highpass=f=80: removes sub-80 Hz rumble
# - subtle warmth (+1.2 dB @ 200 Hz) and vocal presence (+1.0 dB @ 3.2 kHz)
# - gentle broadcast dynamics compression
# - EBU R128 loudness normalization (-16 LUFS, -1.5 dBTP, LRA 11)
MASTERING_FILTER = (
    "highpass=f=80,"
    "equalizer=f=200:t=q:w=1.2:g=1.2,"
    "equalizer=f=3200:t=q:w=1.5:g=1.0,"
    "acompressor=threshold=-20dB:ratio=2.2:attack=15:release=120:makeup=1.5,"
    "loudnorm=I=-16:TP=-1.5:LRA=11"
)

# North Staffordshire & archival pronunciation lexicon verified against Kokoro's
# espeak-ng en-gb phonemizer (TTS input only; visible transcript text untouched).
# Local place names already phonemized accurately by espeak-ng en-gb (Caldon,
# Etruria, Botteslow, Cobridge, Burslem, Hulton, Carmountside, Hanley, Fenton,
# Longton, Abbey Hulton, Werrington, Milton, Shelton) are preserved intact.
PRONUNCIATION_RULES: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"\bStoke-on-Trent\b", re.IGNORECASE), "Stoke on Trent"),
    (re.compile(r"\bBucknall\b", re.IGNORECASE), "Bucknel"),
    (re.compile(r"\bTunstall\b", re.IGNORECASE), "Tunstel"),
    (re.compile(r"\bBagnall\b", re.IGNORECASE), "Bagnel"),
    (re.compile(r"\bSneyd\b", re.IGNORECASE), "Sneed"),
    (re.compile(r"\bMeir\b", re.IGNORECASE), "Mare"),
    (re.compile(r"\bBaddeley\b", re.IGNORECASE), "Badley"),
    (re.compile(r"\bGrade\s+II\*", re.IGNORECASE), "Grade Two Star"),
    (re.compile(r"\bGrade\s+II\b", re.IGNORECASE), "Grade Two"),
    (re.compile(r"\bGrade\s+I\b", re.IGNORECASE), "Grade One"),
    (re.compile(r"\bWWII\b"), "Second World War"),
    (re.compile(r"\bWWI\b"), "First World War"),
    (re.compile(r"\bNos\.\s*(\d+)"), r"Numbers \1"),
    (re.compile(r"\bNo\.\s*(\d+)"), r"Number \1"),
    (re.compile(r"\bOSGB36\b"), "O S G B 36"),
    (re.compile(r"\bBGS\b"), "B G S"),
    (re.compile(r"\bNHLE\b"), "N H L E"),
    (re.compile(r"\bNLS\b"), "N L S"),
    (re.compile(r"\bc\.\s*(\d{4})\b"), r"circa \1"),
    (re.compile(r"\b(\d{4})[–-](\d{4})\b"), r"\1 to \2"),
]

# Per-worker Kokoro singleton (populated in worker initializer)
_WORKER_KOKORO: Kokoro | None = None
_WORKER_FFMPEG: str | None = None


def ensure_model_files() -> tuple[Path, Path]:
    """Ensure Kokoro-82M v1.0 ONNX model and voices binary exist in .cache/kokoro/."""
    MODEL_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    paths: dict[str, Path] = {}
    for key, (filename, url) in MODEL_FILES.items():
        dest = MODEL_CACHE_DIR / filename
        if not dest.exists() or dest.stat().st_size == 0:
            print(f"Downloading {filename} into {dest.relative_to(ROOT)}...")
            tmp_dest = dest.with_suffix(dest.suffix + ".part")
            urllib.request.urlretrieve(url, tmp_dest)
            tmp_dest.replace(dest)
        paths[key] = dest
    return paths["model"], paths["voices"]


def apply_pronunciation_lexicon(text: str) -> str:
    result = text.strip()
    for pattern, replacement in PRONUNCIATION_RULES:
        result = pattern.sub(replacement, result)
    # Collapse excess whitespace
    return re.sub(r"\s+", " ", result).strip()


def load_tour_tracks() -> list[dict]:
    """Load all walking story stops and guided era tour stops via Node + esbuild."""
    node_script = r"""
import * as esbuild from 'esbuild';
async function load(p) {
  const r = await esbuild.build({
    entryPoints: [p],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
    logLevel: 'silent',
  });
  return import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
}
const { ENRICHED_LOCAL_STORIES } = await load('src/data/localStories.ts');
const { GUIDED_TOURS } = await load('src/data/mapData.ts');

const tracks = [];
for (const story of ENRICHED_LOCAL_STORIES) {
  tracks.push({
    key: `story:${story.id}`,
    slug: `story-${story.id}`,
    // Must match buildStorySpeechSegments() in src/contexts/AudioTourContext.tsx
    segments: [
      story.title,
      `Quick fact: ${story.didYouKnow}`,
      `Look for this today: ${story.spotToday}`,
      ...story.paragraphs,
    ].filter((s) => typeof s === 'string' && s.trim().length > 0),
  });
}
for (const tour of GUIDED_TOURS) {
  for (const stop of tour.stops) {
    tracks.push({
      key: `guided:${tour.id}:${stop.id}`,
      slug: `guided-${tour.id}-${stop.id}`,
      segments: [stop.title, stop.layerNote, stop.narrative].filter(
        (s) => typeof s === 'string' && s.trim().length > 0
      ),
    });
  }
}
process.stdout.write(JSON.stringify(tracks));
"""
    proc = subprocess.run(
        ["node", "--input-type=module", "-e", node_script],
        cwd=str(ROOT),
        check=True,
        capture_output=True,
        text=True,
    )
    return json.loads(proc.stdout)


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


def _init_worker(model_path: str, voices_path: str, ffmpeg_exe: str, intra_threads: int) -> None:
    global _WORKER_KOKORO, _WORKER_FFMPEG
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = max(1, intra_threads)
    opts.inter_op_num_threads = 1
    opts.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
    session = ort.InferenceSession(
        model_path,
        sess_options=opts,
        providers=["CPUExecutionProvider"],
    )
    _WORKER_KOKORO = Kokoro.from_session(session, voices_path)
    _WORKER_FFMPEG = ffmpeg_exe


def _generate_track_worker(args: tuple[dict, str, str]) -> tuple[str, str, dict]:
    track, voice_key, kokoro_voice = args
    assert _WORKER_KOKORO is not None and _WORKER_FFMPEG is not None

    out_dir = AUDIO_DIR / voice_key
    out_dir.mkdir(parents=True, exist_ok=True)
    out_mp3 = out_dir / f"{track['slug']}.mp3"

    gap_samples = np.zeros(int(SAMPLE_RATE * SEGMENT_GAP_SEC), dtype=np.float32)
    chunks: list[np.ndarray] = []
    raw_timings: list[tuple[float, float]] = []
    cursor = 0.0

    for idx, seg_text in enumerate(track["segments"]):
        spoken = apply_pronunciation_lexicon(seg_text)
        samples, sr = _WORKER_KOKORO.create(
            spoken,
            voice=kokoro_voice,
            speed=SPEECH_SPEED,
            lang=SPEECH_LANG,
        )
        if sr != SAMPLE_RATE:
            raise RuntimeError(f"Unexpected sample rate {sr} (expected {SAMPLE_RATE})")
        samples_f32 = np.asarray(samples, dtype=np.float32)
        if samples_f32.ndim > 1:
            samples_f32 = samples_f32.mean(axis=1)
        dur = len(samples_f32) / float(SAMPLE_RATE)
        raw_timings.append((cursor, cursor + dur))
        chunks.append(samples_f32)
        cursor += dur
        if idx < len(track["segments"]) - 1:
            chunks.append(gap_samples)
            cursor += SEGMENT_GAP_SEC

    full_audio = np.concatenate(chunks) if chunks else np.zeros(SAMPLE_RATE, dtype=np.float32)

    with tempfile.TemporaryDirectory(prefix="leek962-kokoro-") as tmp:
        raw_wav = Path(tmp) / "raw.wav"
        sf.write(str(raw_wav), full_audio, SAMPLE_RATE, subtype="PCM_16")

        subprocess.run(
            [
                _WORKER_FFMPEG,
                "-y",
                "-i",
                str(raw_wav),
                "-af",
                MASTERING_FILTER,
                "-ac",
                "1",
                "-ar",
                str(SAMPLE_RATE),
                "-c:a",
                "libmp3lame",
                "-b:a",
                TARGET_BITRATE,
                "-write_xing",
                "1",
                str(out_mp3),
            ],
            check=True,
            capture_output=True,
        )

    total_dur = round(probe_duration_sec(_WORKER_FFMPEG, out_mp3), 2)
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
        track["key"],
        voice_key,
        {
            "src": f"/audio/{voice_key}/{track['slug']}.mp3",
            "durationSec": total_dur,
            "segments": seg_timings,
        },
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate Kokoro-82M British audio tour tracks.")
    parser.add_argument(
        "--only-missing",
        action="store_true",
        help="Preserve existing tracks in audioManifest.json and generate only missing MP3s.",
    )
    parser.add_argument(
        "--workers",
        type=int,
        default=max(1, min(4, os.cpu_count() or 1)),
        help="Number of parallel synthesis worker processes (default: min(4, cpu_count)).",
    )
    args = parser.parse_args()

    model_path, voices_path = ensure_model_files()
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    tracks = load_tour_tracks()

    existing_manifest_tracks: dict[str, dict] = {}
    if args.only_missing and MANIFEST_PATH.exists():
        existing_manifest_tracks = json.loads(MANIFEST_PATH.read_text(encoding="utf-8")).get(
            "tracks", {}
        )

    print(
        f"Loaded {len(tracks)} audio tour stops ({len(tracks) * len(VOICES)} tracks total) "
        f"using Kokoro-82M ({VOICES['male']['kokoro_voice']} / {VOICES['female']['kokoro_voice']}, "
        f"{TARGET_BITRATE} mastered MP3, {args.workers} worker(s))."
    )

    manifest_tracks: dict[str, dict] = {}
    jobs: list[tuple[dict, str, str]] = []

    for track in tracks:
        for voice_key, voice_cfg in VOICES.items():
            existing_entry = existing_manifest_tracks.get(track["key"], {}).get(voice_key)
            out_mp3 = AUDIO_DIR / voice_key / f"{track['slug']}.mp3"
            if (
                args.only_missing
                and existing_entry
                and out_mp3.exists()
                and out_mp3.stat().st_size > 0
            ):
                manifest_tracks.setdefault(track["key"], {})[voice_key] = existing_entry
                continue
            jobs.append((track, voice_key, voice_cfg["kokoro_voice"]))

    if args.only_missing:
        print(
            f"Preserving {len(tracks) * len(VOICES) - len(jobs)} existing tracks; "
            f"generating {len(jobs)} missing tracks..."
        )

    if jobs:
        cpu_total = os.cpu_count() or 1
        intra_threads = max(1, cpu_total // max(1, args.workers))
        completed = 0
        if args.workers <= 1:
            _init_worker(str(model_path), str(voices_path), ffmpeg_exe, intra_threads)
            for job in jobs:
                track_key, voice_key, entry = _generate_track_worker(job)
                manifest_tracks.setdefault(track_key, {})[voice_key] = entry
                completed += 1
                print(
                    f"[{completed}/{len(jobs)}] {track_key} ({voice_key}) -> {entry['durationSec']}s",
                    flush=True,
                )
        else:
            with concurrent.futures.ProcessPoolExecutor(
                max_workers=args.workers,
                initializer=_init_worker,
                initargs=(str(model_path), str(voices_path), ffmpeg_exe, intra_threads),
            ) as executor:
                futures = [executor.submit(_generate_track_worker, job) for job in jobs]
                for future in concurrent.futures.as_completed(futures):
                    track_key, voice_key, entry = future.result()
                    manifest_tracks.setdefault(track_key, {})[voice_key] = entry
                    completed += 1
                    print(
                        f"[{completed}/{len(jobs)}] {track_key} ({voice_key}) -> {entry['durationSec']}s",
                        flush=True,
                    )

    # Deterministic key ordering for clean diffs
    ordered_tracks = {
        track["key"]: {
            "male": manifest_tracks[track["key"]]["male"],
            "female": manifest_tracks[track["key"]]["female"],
        }
        for track in tracks
    }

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
    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

    # Remove any orphaned MP3 files under public/audio/{male,female}/ not referenced in manifest
    referenced_rel_paths = {
        entry["src"].removeprefix("/audio/")
        for voices in ordered_tracks.values()
        for entry in voices.values()
    }
    removed_orphans = 0
    for voice_key in VOICES:
        voice_dir = AUDIO_DIR / voice_key
        if not voice_dir.exists():
            continue
        for mp3_path in voice_dir.glob("*.mp3"):
            rel = f"{voice_key}/{mp3_path.name}"
            if rel not in referenced_rel_paths:
                mp3_path.unlink()
                removed_orphans += 1
    if removed_orphans:
        print(f"Removed {removed_orphans} orphaned MP3 file(s) from public/audio/.")

    total_bytes = sum(p.stat().st_size for p in AUDIO_DIR.rglob("*.mp3"))
    print(
        f"Done! Wrote {len(ordered_tracks) * 2} MP3 files "
        f"({total_bytes / (1024 * 1024):.2f} MB total) and {MANIFEST_PATH.relative_to(ROOT)}."
    )


if __name__ == "__main__":
    main()
