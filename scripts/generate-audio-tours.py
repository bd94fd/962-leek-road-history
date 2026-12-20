#!/usr/bin/env python3
"""
Pre-generate natural British Male & Female neural audio tour tracks for
962 Leek Road (formerly Trent Terrace) using Microsoft Edge Neural TTS
(`edge-tts`) with warm British documentary narrators:
  - Male:   en-GB-RyanNeural  ("British Male (Ryan)")
  - Female: en-GB-SoniaNeural ("British Female (Sonia)")

Applies British English date/number/ordinal normalization and a clean
North Staffordshire & archival pronunciation lexicon for TTS input only —
visible display transcript text in src/data/ remains untouched.

Outputs:
  - Clean 128 kbps mono MP3 tracks (44.1 kHz, gentle EBU R128 -16 LUFS
    loudness normalization ONLY — no harsh EQ or dynamic compression)
    under public/audio/{male,female}/
  - src/data/audioManifest.json (version 3) with per-segment exact
    [startSec, endSec] timings and voice metadata

Usage:
  python3 scripts/generate-audio-tours.py
  python3 scripts/generate-audio-tours.py --only-missing
  python3 scripts/generate-audio-tours.py --workers 4
  npm run generate:audio
"""

from __future__ import annotations

import argparse
import asyncio
import json
import re
import shutil
import subprocess
import tempfile
import wave
from pathlib import Path

import edge_tts

try:
    import imageio_ffmpeg
except ImportError:  # pragma: no cover - optional when system ffmpeg is installed
    imageio_ffmpeg = None

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"
MANIFEST_PATH = ROOT / "src" / "data" / "audioManifest.json"

MANIFEST_VERSION = 3
SAMPLE_RATE = 44100
TARGET_BITRATE = "128k"

VOICES = {
    "male": {
        "edge_voice": "en-GB-RyanNeural",
        "engine": "edge-tts:en-GB-RyanNeural",
        "label": "British Male (Ryan)",
    },
    "female": {
        "edge_voice": "en-GB-SoniaNeural",
        "engine": "edge-tts:en-GB-SoniaNeural",
        "label": "British Female (Sonia)",
    },
}

# Pause inserted between consecutive narration segments (in seconds)
SEGMENT_GAP_SEC = 0.38

# Clean loudness normalization ONLY — no harsh EQ boosts, no aggressive compression,
# no low-bitrate crushing. Preserves the natural warmth of en-GB-RyanNeural & SoniaNeural.
LOUDNORM_FILTER = "loudnorm=I=-16:TP=-1.5:LRA=11"

MONTH_NAMES = (
    "January|February|March|April|May|June|July|August|"
    "September|October|November|December"
)

# Full date: "1 June 1864" -> "1st of June, 1864"
FULL_DATE_RE = re.compile(
    rf"\b(\d{{1,2}})\s+({MONTH_NAMES})\s+(\d{{4}})\b"
)

# Day + Month without year: "20 July" -> "20th of July"
DAY_MONTH_RE = re.compile(
    rf"\b(\d{{1,2}})\s+({MONTH_NAMES})\b"
)

# Month range: "August–October" -> "August to October"
MONTH_RANGE_RE = re.compile(
    rf"\b({MONTH_NAMES})[–-]({MONTH_NAMES})\b"
)

# North Staffordshire & archival pronunciation lexicon (TTS input only;
# visible transcript text in src/data/ remains untouched).
# Avoids awkward hyphenated splits that disrupt neural prosody.
PRONUNCIATION_RULES: list[tuple[re.Pattern[str], str]] = [
    # Em-dashes without spaces: give neural prosody a clean pause
    (re.compile(r"(\S)—(\S)"), r"\1 — \2"),
    # North Staffordshire / Potteries local place names
    (re.compile(r"\bStoke-on-Trent\b", re.IGNORECASE), "Stoke on Trent"),
    (re.compile(r"\bBucknall\b", re.IGNORECASE), "Bucknel"),
    (re.compile(r"\bTunstall\b", re.IGNORECASE), "Tunstel"),
    (re.compile(r"\bBagnall\b", re.IGNORECASE), "Bagnel"),
    (re.compile(r"\bSneyd\b", re.IGNORECASE), "Sneed"),
    (re.compile(r"\bMeir\b", re.IGNORECASE), "Mare"),
    (re.compile(r"\bBaddeley\b", re.IGNORECASE), "Badley"),
    # Heritage listings & historical abbreviations
    (re.compile(r"\bGrade\s+II\*", re.IGNORECASE), "Grade Two Star"),
    (re.compile(r"\bGrade\s+II\b", re.IGNORECASE), "Grade Two"),
    (re.compile(r"\bGrade\s+I\b", re.IGNORECASE), "Grade One"),
    (re.compile(r"\bWWII\b"), "Second World War"),
    (re.compile(r"\bWWI\b"), "First World War"),
    (re.compile(r"\bO\.B\.E\."), "O B E"),
    (re.compile(r"\bM\.B\.E\."), "M B E"),
    (re.compile(r"\bNos\.\s*(\d+)[–-](\d+)"), r"Numbers \1 to \2"),
    (re.compile(r"\bNos\.\s*(\d+)"), r"Numbers \1"),
    (re.compile(r"\bNo\.\s*(\d+)"), r"Number \1"),
    (re.compile(r"\bpp\.\s*(\d+)[–-](\d+)"), r"pages \1 to \2"),
    (re.compile(r"\bp\.\s*(\d+)\b"), r"page \1"),
    (re.compile(r"\bOSGB36\b"), "O S G B 36"),
    (re.compile(r"\bTNA\b"), "T N A"),
    (re.compile(r"\bBGS\b"), "B G S"),
    (re.compile(r"\bNHLE\b"), "N H L E"),
    (re.compile(r"\bNLS\b"), "N L S"),
    (re.compile(r"\bST1\s+6AT\b"), "S T 1, 6 A T"),
    (re.compile(r"\bc\.\s*(\d{4})\b"), r"circa \1"),
    # Year ranges: "1888–1913" -> "1888 to 1913"
    (re.compile(r"\b(\d{4})[–-](\d{4})\b"), r"\1 to \2"),
    # House / bay number ranges: "938–978" -> "938 to 978"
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


def resolve_ffmpeg_exe() -> str:
    system_ffmpeg = shutil.which("ffmpeg")
    if system_ffmpeg:
        return system_ffmpeg
    if imageio_ffmpeg is not None:
        return imageio_ffmpeg.get_ffmpeg_exe()
    raise RuntimeError(
        "ffmpeg not found. Install system ffmpeg or `pip install imageio-ffmpeg`."
    )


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


async def synthesize_segment_mp3(
    text: str, edge_voice: str, dest_mp3: Path, max_retries: int = 4
) -> None:
    """Synthesize a single narration segment with edge-tts and bounded retries."""
    last_err: Exception | None = None
    for attempt in range(1, max_retries + 1):
        try:
            communicate = edge_tts.Communicate(text, edge_voice)
            await communicate.save(str(dest_mp3))
            if dest_mp3.exists() and dest_mp3.stat().st_size > 0:
                return
            raise RuntimeError(f"Empty MP3 returned by edge-tts for voice {edge_voice}")
        except Exception as err:  # noqa: BLE001
            last_err = err
            if attempt < max_retries:
                await asyncio.sleep(1.5 * attempt)
    raise RuntimeError(
        f"edge-tts failed after {max_retries} attempts for voice {edge_voice}: {last_err}"
    ) from last_err


def decode_mp3_to_pcm_frames(ffmpeg_exe: str, mp3_path: Path, wav_path: Path) -> bytes:
    """Decode an edge-tts MP3 segment to 44.1 kHz mono 16-bit PCM frames."""
    subprocess.run(
        [
            ffmpeg_exe,
            "-y",
            "-i",
            str(mp3_path),
            "-ac",
            "1",
            "-ar",
            str(SAMPLE_RATE),
            "-c:a",
            "pcm_s16le",
            str(wav_path),
        ],
        check=True,
        capture_output=True,
    )
    with wave.open(str(wav_path), "rb") as wf:
        if wf.getnchannels() != 1 or wf.getsampwidth() != 2 or wf.getframerate() != SAMPLE_RATE:
            raise RuntimeError(f"Unexpected WAV format decoded from {mp3_path}")
        return wf.readframes(wf.getnframes())


async def generate_track(
    track: dict,
    voice_key: str,
    edge_voice: str,
    ffmpeg_exe: str,
    semaphore: asyncio.Semaphore,
) -> tuple[str, str, dict]:
    out_dir = AUDIO_DIR / voice_key
    out_dir.mkdir(parents=True, exist_ok=True)
    out_mp3 = out_dir / f"{track['slug']}.mp3"

    gap_frame_count = int(SAMPLE_RATE * SEGMENT_GAP_SEC)
    gap_pcm = b"\x00\x00" * gap_frame_count

    pcm_chunks: list[bytes] = []
    raw_timings: list[tuple[float, float]] = []
    cursor = 0.0

    with tempfile.TemporaryDirectory(prefix="leek962-edgetts-") as tmp:
        tmp_dir = Path(tmp)

        async def _synth_and_decode(idx: int, seg_text: str) -> bytes:
            spoken = apply_pronunciation_lexicon(seg_text)
            seg_mp3 = tmp_dir / f"seg-{idx:02d}.mp3"
            seg_wav = tmp_dir / f"seg-{idx:02d}.wav"
            async with semaphore:
                await synthesize_segment_mp3(spoken, edge_voice, seg_mp3)
            return await asyncio.to_thread(decode_mp3_to_pcm_frames, ffmpeg_exe, seg_mp3, seg_wav)

        decoded_segments = await asyncio.gather(
            *(_synth_and_decode(idx, seg_text) for idx, seg_text in enumerate(track["segments"]))
        )

        for idx, pcm_frames in enumerate(decoded_segments):
            frame_count = len(pcm_frames) // 2
            dur = frame_count / float(SAMPLE_RATE)
            raw_timings.append((cursor, cursor + dur))
            pcm_chunks.append(pcm_frames)
            cursor += dur
            if idx < len(decoded_segments) - 1:
                pcm_chunks.append(gap_pcm)
                cursor += SEGMENT_GAP_SEC

        combined_wav = tmp_dir / "combined.wav"
        with wave.open(str(combined_wav), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(SAMPLE_RATE)
            wf.writeframes(b"".join(pcm_chunks) if pcm_chunks else (b"\x00\x00" * SAMPLE_RATE))

        # Encode cleanly at 128 kbps 44.1 kHz mono MP3 with gentle -16 LUFS loudnorm ONLY
        await asyncio.to_thread(
            subprocess.run,
            [
                ffmpeg_exe,
                "-y",
                "-i",
                str(combined_wav),
                "-af",
                LOUDNORM_FILTER,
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

    total_dur = round(await asyncio.to_thread(probe_duration_sec, ffmpeg_exe, out_mp3), 2)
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


async def run_generation(only_missing: bool, workers: int) -> None:
    ffmpeg_exe = resolve_ffmpeg_exe()
    tracks = load_tour_tracks()

    existing_manifest_tracks: dict[str, dict] = {}
    if only_missing and MANIFEST_PATH.exists():
        existing_manifest_tracks = json.loads(MANIFEST_PATH.read_text(encoding="utf-8")).get(
            "tracks", {}
        )

    print(
        f"Loaded {len(tracks)} audio tour stops ({len(tracks) * len(VOICES)} tracks total) "
        f"using edge-tts ({VOICES['male']['edge_voice']} / {VOICES['female']['edge_voice']}, "
        f"{TARGET_BITRATE} {SAMPLE_RATE} Hz MP3, {LOUDNORM_FILTER}, {workers} worker(s))."
    )

    manifest_tracks: dict[str, dict] = {}
    jobs: list[tuple[dict, str, str]] = []

    for track in tracks:
        for voice_key, voice_cfg in VOICES.items():
            existing_entry = existing_manifest_tracks.get(track["key"], {}).get(voice_key)
            out_mp3 = AUDIO_DIR / voice_key / f"{track['slug']}.mp3"
            if (
                only_missing
                and existing_entry
                and out_mp3.exists()
                and out_mp3.stat().st_size > 0
            ):
                manifest_tracks.setdefault(track["key"], {})[voice_key] = existing_entry
                continue
            jobs.append((track, voice_key, voice_cfg["edge_voice"]))

    if only_missing:
        print(
            f"Preserving {len(tracks) * len(VOICES) - len(jobs)} existing tracks; "
            f"generating {len(jobs)} missing tracks..."
        )

    if jobs:
        semaphore = asyncio.Semaphore(max(1, workers))
        completed = 0

        async def _run_job(job: tuple[dict, str, str]) -> tuple[str, str, dict]:
            track, voice_key, edge_voice = job
            return await generate_track(track, voice_key, edge_voice, ffmpeg_exe, semaphore)

        tasks = [asyncio.create_task(_run_job(job)) for job in jobs]
        for coro in asyncio.as_completed(tasks):
            track_key, voice_key, entry = await coro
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


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Generate natural British neural audio tour tracks using edge-tts."
    )
    parser.add_argument(
        "--only-missing",
        action="store_true",
        help="Preserve existing tracks in audioManifest.json and generate only missing MP3s.",
    )
    parser.add_argument(
        "--workers",
        type=int,
        default=4,
        help="Maximum concurrent edge-tts synthesis requests (default: 4).",
    )
    args = parser.parse_args()
    asyncio.run(run_generation(only_missing=args.only_missing, workers=args.workers))


if __name__ == "__main__":
    main()
