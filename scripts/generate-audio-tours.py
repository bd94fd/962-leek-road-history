#!/usr/bin/env python3
"""
Pre-generate natural British Male & Female neural audio tour tracks for
962 Leek Road (formerly Trent Terrace) using free Microsoft Edge Neural TTS
(en-GB-RyanNeural for Male, en-GB-SoniaNeural for Female).

Applies a North Staffordshire pronunciation lexicon preprocessor for TTS input
only — visible display transcript text in src/data/ remains untouched.

Outputs:
  - Compact 28 kbps mono MP3 tracks under public/audio/{male,female}/
  - src/data/audioManifest.json with per-segment exact [startSec, endSec] timings

Usage:
  python3 scripts/generate-audio-tours.py
  npm run generate:audio
"""

import asyncio
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import edge_tts
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"
MANIFEST_PATH = ROOT / "src" / "data" / "audioManifest.json"

VOICES = {
    "male": {
        "edge_voice": "en-GB-RyanNeural",
        "label": "British Male (Ryan)",
    },
    "female": {
        "edge_voice": "en-GB-SoniaNeural",
        "label": "British Female (Sonia)",
    },
}

# Pause inserted between consecutive narration segments (in seconds)
SEGMENT_GAP_SEC = 0.35

# North Staffordshire / Potteries pronunciation tuning (TTS input only)
# Ordered from multi-word phrases to single words, case-insensitive word-boundary matching.
PRONUNCIATION_RULES: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"\bAbbey Hulton\b", re.IGNORECASE), "Abbey Hull-tun"),
    (re.compile(r"\bStoke-on-Trent\b", re.IGNORECASE), "Stoke on Trent"),
    (re.compile(r"\bBucknall\b", re.IGNORECASE), "Buck-null"),
    (re.compile(r"\bEtruria\b", re.IGNORECASE), "Eh-troo-ree-uh"),
    (re.compile(r"\bCaldon\b", re.IGNORECASE), "Cawl-dun"),
    (re.compile(r"\bRuxley\b", re.IGNORECASE), "Rucks-lee"),
    (re.compile(r"\bHanley\b", re.IGNORECASE), "Han-lee"),
    (re.compile(r"\bSneyd\b", re.IGNORECASE), "Sneed"),
    (re.compile(r"\bBotteslow\b", re.IGNORECASE), "Botts-low"),
    (re.compile(r"\bCobridge\b", re.IGNORECASE), "Coe-bridge"),
    (re.compile(r"\bBurslem\b", re.IGNORECASE), "Burz-lum"),
    (re.compile(r"\bTunstall\b", re.IGNORECASE), "Tun-stull"),
    (re.compile(r"\bMeir\b", re.IGNORECASE), "Mare"),
    (re.compile(r"\bTrentham\b", re.IGNORECASE), "Trent-um"),
    (re.compile(r"\bWerrington\b", re.IGNORECASE), "Weh-ring-tun"),
    (re.compile(r"\bCheadle\b", re.IGNORECASE), "Chee-dull"),
    (re.compile(r"\bFenton\b", re.IGNORECASE), "Fen-tun"),
    (re.compile(r"\bLongton\b", re.IGNORECASE), "Long-tun"),
    (re.compile(r"\bHulton\b", re.IGNORECASE), "Hull-tun"),
    (re.compile(r"\bBagnall\b", re.IGNORECASE), "Bag-null"),
    (re.compile(r"\bBiddulph\b", re.IGNORECASE), "Bid-ulf"),
    (re.compile(r"\bCheddleton\b", re.IGNORECASE), "Ched-ul-tun"),
    (re.compile(r"\bEndon\b", re.IGNORECASE), "En-dun"),
    (re.compile(r"\bMilton\b", re.IGNORECASE), "Mill-tun"),
    (re.compile(r"\bBaddeley\b", re.IGNORECASE), "Bad-uh-lee"),
    (re.compile(r"\bBirches Head\b", re.IGNORECASE), "Birches Head"),
    (re.compile(r"\bNorthwood\b", re.IGNORECASE), "North-wood"),
    (re.compile(r"\bCarmountside\b", re.IGNORECASE), "Car-mount-side"),
    (re.compile(r"\bEaves Lane\b", re.IGNORECASE), "Eaves Lane"),
    (re.compile(r"\bOSGB36\b"), "O S G B 36"),
    (re.compile(r"\bBGS\b"), "B G S"),
    (re.compile(r"\bNHLE\b"), "N H L E"),
    (re.compile(r"\bNLS\b"), "N L S"),
    (re.compile(r"\bc\.\s*(\d{4})\b"), r"circa \1"),
    (re.compile(r"\b(\d{4})[–-](\d{4})\b"), r"\1 to \2"),
]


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
    segments: [
      story.title,
      ...story.paragraphs,
      `Spot it on your walk: ${story.spotToday}`,
      `Did you know? ${story.didYouKnow}`,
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
    # Look for final "time=HH:MM:SS.xx" in progress output or "Duration: HH:MM:SS.xx"
    times = re.findall(r"time=(\d+):(\d+):(\d+(?:\.\d+)?)", proc.stderr)
    if times:
        h, m, s = times[-1]
        return int(h) * 3600 + int(m) * 60 + float(s)
    dur = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", proc.stderr)
    if dur:
        h, m, s = dur.groups()
        return int(h) * 3600 + int(m) * 60 + float(s)
    raise RuntimeError(f"Could not determine duration for {file_path}")


async def synthesize_segment(text: str, edge_voice: str, out_path: Path) -> None:
    spoken = apply_pronunciation_lexicon(text)
    for attempt in range(4):
        try:
            communicate = edge_tts.Communicate(spoken, edge_voice)
            await communicate.save(str(out_path))
            if out_path.exists() and out_path.stat().st_size > 0:
                return
        except Exception as exc:
            if attempt == 3:
                raise RuntimeError(f"edge-tts failed after 4 attempts: {exc}") from exc
            await asyncio.sleep(1.5 * (attempt + 1))


async def generate_track(
    ffmpeg_exe: str,
    silence_wav: Path,
    track: dict,
    voice_key: str,
    edge_voice: str,
    sem: asyncio.Semaphore,
) -> tuple[str, str, dict]:
    out_dir = AUDIO_DIR / voice_key
    out_dir.mkdir(parents=True, exist_ok=True)
    out_mp3 = out_dir / f"{track['slug']}.mp3"

    async with sem:
        with tempfile.TemporaryDirectory(prefix="leek962-tts-") as tmp:
            tmp_dir = Path(tmp)
            seg_wavs: list[Path] = []
            seg_timings: list[dict] = []
            cursor = 0.0

            for idx, seg_text in enumerate(track["segments"]):
                raw_mp3 = tmp_dir / f"seg_{idx:02d}.mp3"
                seg_wav = tmp_dir / f"seg_{idx:02d}.wav"
                await synthesize_segment(seg_text, edge_voice, raw_mp3)
                # Decode to 24kHz mono PCM wav for exact gapless concat & duration
                subprocess.run(
                    [
                        ffmpeg_exe,
                        "-y",
                        "-i",
                        str(raw_mp3),
                        "-ar",
                        "24000",
                        "-ac",
                        "1",
                        str(seg_wav),
                    ],
                    check=True,
                    capture_output=True,
                )
                dur = probe_duration_sec(ffmpeg_exe, seg_wav)
                start_sec = round(cursor, 2)
                end_sec = round(cursor + dur, 2)
                seg_timings.append({"startSec": start_sec, "endSec": end_sec})
                seg_wavs.append(seg_wav)
                cursor += dur
                if idx < len(track["segments"]) - 1:
                    seg_wavs.append(silence_wav)
                    cursor += SEGMENT_GAP_SEC

            concat_list = tmp_dir / "concat.txt"
            concat_list.write_text(
                "\n".join(f"file '{p.as_posix()}'" for p in seg_wavs) + "\n",
                encoding="utf-8",
            )
            # Encode compact 24 kbps mono MP3 (24 kHz) — crisp voice clarity, ~11 MB total across 54 tracks
            subprocess.run(
                [
                    ffmpeg_exe,
                    "-y",
                    "-f",
                    "concat",
                    "-safe",
                    "0",
                    "-i",
                    str(concat_list),
                    "-ac",
                    "1",
                    "-ar",
                    "24000",
                    "-c:a",
                    "libmp3lame",
                    "-b:a",
                    "24k",
                    "-write_xing",
                    "1",
                    str(out_mp3),
                ],
                check=True,
                capture_output=True,
            )

            total_dur = round(probe_duration_sec(ffmpeg_exe, out_mp3), 2)
            # Ensure final segment endSec does not exceed total duration
            if seg_timings:
                seg_timings[-1]["endSec"] = total_dur

            return (
                track["key"],
                voice_key,
                {
                    "src": f"/audio/{voice_key}/{track['slug']}.mp3",
                    "durationSec": total_dur,
                    "segments": seg_timings,
                },
            )


async def main() -> None:
    only_missing = "--only-missing" in sys.argv[1:]
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    tracks = load_tour_tracks()
    existing_manifest_tracks: dict[str, dict] = {}
    if only_missing and MANIFEST_PATH.exists():
        existing_manifest_tracks = json.loads(MANIFEST_PATH.read_text(encoding="utf-8")).get(
            "tracks", {}
        )
    print(f"Loaded {len(tracks)} audio tour stops ({len(tracks) * len(VOICES)} tracks total).")

    manifest_tracks: dict[str, dict] = {}
    with tempfile.TemporaryDirectory(prefix="leek962-silence-") as tmp_sil:
        silence_wav = Path(tmp_sil) / "silence.wav"
        subprocess.run(
            [
                ffmpeg_exe,
                "-y",
                "-f",
                "lavfi",
                "-i",
                "anullsrc=r=24000:cl=mono",
                "-t",
                str(SEGMENT_GAP_SEC),
                str(silence_wav),
            ],
            check=True,
            capture_output=True,
        )

        sem = asyncio.Semaphore(4)
        tasks = []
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
                tasks.append(
                    generate_track(
                        ffmpeg_exe,
                        silence_wav,
                        track,
                        voice_key,
                        voice_cfg["edge_voice"],
                        sem,
                    )
                )

        if only_missing:
            print(
                f"Preserving {len(tracks) * len(VOICES) - len(tasks)} existing tracks; "
                f"generating {len(tasks)} missing tracks..."
            )

        completed = 0
        for coro in asyncio.as_completed(tasks):
            track_key, voice_key, entry = await coro
            manifest_tracks.setdefault(track_key, {})[voice_key] = entry
            completed += 1
            if completed % 10 == 0 or completed == len(tasks):
                print(f"Generated {completed}/{len(tasks)} tracks...")

    # Deterministic key ordering for clean diffs
    ordered_tracks = {
        track["key"]: {
            "male": manifest_tracks[track["key"]]["male"],
            "female": manifest_tracks[track["key"]]["female"],
        }
        for track in tracks
    }

    manifest = {
        "version": 1,
        "voices": {
            "male": {"id": "male", "label": "British Male", "engine": "en-GB-RyanNeural"},
            "female": {"id": "female", "label": "British Female", "engine": "en-GB-SoniaNeural"},
        },
        "tracks": ordered_tracks,
    }
    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

    total_bytes = sum(p.stat().st_size for p in AUDIO_DIR.rglob("*.mp3"))
    print(
        f"Done! Wrote {len(ordered_tracks) * 2} MP3 files "
        f"({total_bytes / (1024 * 1024):.2f} MB total) and {MANIFEST_PATH.relative_to(ROOT)}."
    )


if __name__ == "__main__":
    asyncio.run(main())
