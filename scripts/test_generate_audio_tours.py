#!/usr/bin/env python3
"""Unit tests for scripts/generate-audio-tours.py pronunciation, chunking, and metadata."""

from __future__ import annotations

import contextlib
import importlib.util
import io
import json
import sys
import tempfile
import types
import unittest
from pathlib import Path
from unittest import mock

SCRIPT_PATH = Path(__file__).resolve().parent / "generate-audio-tours.py"


def _load_generator_module():
    # Allow running unit tests with system Python even if numpy is not installed
    if "numpy" not in sys.modules:
        try:
            import numpy  # noqa: F401
        except ImportError:
            stub = types.ModuleType("numpy")
            stub.ndarray = object  # type: ignore[attr-defined]
            sys.modules["numpy"] = stub
    spec = importlib.util.spec_from_file_location("generate_audio_tours", SCRIPT_PATH)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


gen = _load_generator_module()


class PronunciationLexiconTests(unittest.TestCase):
    def test_normalizes_north_staffordshire_place_and_proper_names(self) -> None:
        cases = [
            ("Bucknall", "Bucknel"),
            ("Ubberley", "Ubberly"),
            ("Birches Head", "Birchiz Head"),
            ("Carmountside", "Car Mountside"),
            ("Bentilee", "Benti lee"),
            ("Etruria", "Etrooria"),
            ("Biddulph", "Biddulf"),
            ("Botteslow", "Bottislow"),
            ("Werrington", "Werring-ton"),
            ("Bethesda", "Bethezda"),
            ("Beswick", "Bezzick"),
            ("Caldon", "Cawldon"),
            ("Cauldon", "Cawldon"),
            ("Woolliscroft", "Wooliscroft"),
        ]
        for raw, expected in cases:
            with self.subTest(raw=raw):
                self.assertEqual(gen.apply_pronunciation_lexicon(raw), expected)

    def test_normalizes_bucknall_cum_bagnall_and_numeric_possessives(self) -> None:
        self.assertEqual(
            gen.apply_pronunciation_lexicon("Bucknall-cum-Bagnall parish"),
            "Bucknel with Bagnall parish",
        )
        self.assertEqual(
            gen.apply_pronunciation_lexicon("Number 962's front bay"),
            "Number nine sixty-two's front bay",
        )
        self.assertEqual(
            gen.apply_pronunciation_lexicon("962\u2019s history along Leek Road"),
            "nine sixty-two's history along Leek Road",
        )

    def test_normalizes_british_dates_and_ranges(self) -> None:
        self.assertEqual(
            gen.apply_pronunciation_lexicon("On 4 February 1975, the Beswick review ran."),
            "On 4th of February, 1975, the Bezzick review ran.",
        )


class SynthChunkSplittingTests(unittest.TestCase):
    def test_never_splits_after_middle_initials_or_honorifics(self) -> None:
        text = (
            "Beside the canal, John H. Davis ran Trent Pottery while Thomas W. Twyford "
            "designed sanitary ware and G. Meakin ground flint near St. Mary's Church. "
            "Later Mr. Bridgeman, Mrs. Lawton, Dr. Edward Ballard, and No. 16 Bucknall Road "
            "with Nos. 938 to 978 appeared in local records across the valley."
        )
        chunks = gen.split_into_synth_chunks(text, max_words=28)
        self.assertGreaterEqual(len(chunks), 2)
        joined = " ".join(chunks)
        self.assertEqual(joined, text)
        for phrase in (
            "John H. Davis",
            "Thomas W. Twyford",
            "G. Meakin",
            "St. Mary's",
            "Mr. Bridgeman",
            "Mrs. Lawton",
            "Dr. Edward Ballard",
            "No. 16",
            "Nos. 938",
        ):
            with self.subTest(phrase=phrase):
                self.assertTrue(
                    any(phrase in chunk for chunk in chunks),
                    f"Phrase {phrase!r} was split across chunks: {chunks}",
                )

    def test_keeps_full_dates_year_pairs_and_number_ranges_intact(self) -> None:
        text = (
            "Across the post-war corridor, the review on 4th of February, 1975, "
            "followed chapel closures in 1965 and 1968, while earlier miners earned "
            "35 to 40 shillings a week during hard disputes across North Staffordshire."
        )
        chunks = gen.split_into_synth_chunks(text, max_words=18)
        self.assertGreaterEqual(len(chunks), 2)
        for phrase in (
            "4th of February, 1975",
            "1965 and 1968",
            "35 to 40 shillings",
        ):
            with self.subTest(phrase=phrase):
                self.assertTrue(
                    any(phrase in chunk for chunk in chunks),
                    f"Protected span {phrase!r} was split across chunks: {chunks}",
                )


class RevisionAndProvenanceTests(unittest.TestCase):
    def test_resolve_track_revision_always_returns_positive_integer(self) -> None:
        self.assertEqual(gen.resolve_track_revision(None, bump_revision=False), 2)
        self.assertEqual(gen.resolve_track_revision({}, bump_revision=False), 2)
        self.assertEqual(gen.resolve_track_revision(None, bump_revision=True), 2)
        self.assertEqual(gen.resolve_track_revision({"revision": 2}, bump_revision=False), 2)
        self.assertEqual(gen.resolve_track_revision({"revision": 2}, bump_revision=True), 3)
        self.assertEqual(gen.resolve_track_revision({"revision": True}, bump_revision=False), 2)

    def test_provenance_tag_for_voice(self) -> None:
        self.assertEqual(gen.provenance_tag_for_voice("male"), "chatterbox-turbo:v5:midlands-male")
        self.assertEqual(
            gen.provenance_tag_for_voice("female"), "chatterbox-turbo:v5:midlands-female"
        )


class _FakeArray:
    """Minimal stdlib array stub supporting tensor/ndarray calls without numpy/torch."""

    def __init__(self, data: list[float]) -> None:
        self.data = data

    def __len__(self) -> int:
        return len(self.data)

    def squeeze(self) -> "_FakeArray":
        return self

    def cpu(self) -> "_FakeArray":
        return self

    def numpy(self) -> "_FakeArray":
        return self

    def astype(self, _dtype: object) -> "_FakeArray":
        return self


class _FakeSegment:
    def __init__(self, text: str) -> None:
        self.text = text


class _FakeWhisperModel:
    def __init__(self, texts: list[str]) -> None:
        self._texts = texts

    def transcribe(self, _wav: object, **_kwargs: object):
        return [_FakeSegment(t) for t in self._texts], {}


class WhisperAudioAuditHelperTests(unittest.TestCase):
    def test_normalize_for_audit_handles_punctuation_hyphens_and_small_numbers(self) -> None:
        self.assertEqual(
            gen._normalize_for_audit("Ninety-nine? One, two, three—four’s five-six!"),
            ["ninety", "nine", "1", "2", "3", "four's", "5", "6"],
        )

    def test_find_repeated_ngrams_detects_local_loops_and_ignores_clean_prose(self) -> None:
        clean = gen._normalize_for_audit(
            "In 1864 steam trains ran past Bucknall station towards Milton junction."
        )
        self.assertEqual(gen._find_repeated_ngrams(clean), [])

        looped = gen._normalize_for_audit(
            "Down by the canal bridge by the canal bridge boats waited all morning."
        )
        repeats = gen._find_repeated_ngrams(looped)
        self.assertIn("by the canal bridge", repeats)

    def test_extract_four_digit_years_includes_spelled_out_hints(self) -> None:
        text = "From thirteen oh two and eighteen eighty to 1927 and 2026 (plus house 962)."
        self.assertEqual(gen._extract_four_digit_years(text), ["1302", "1880", "1927", "2026"])

    def test_find_immediate_stutters_catches_two_word_stutters(self) -> None:
        self.assertEqual(
            gen._find_immediate_stutters(["in", "1937", "and", "1937", "and", "1945"]),
            ["1937 and"],
        )
        self.assertEqual(
            gen._find_immediate_stutters(["in", "1937", "and", "1945", "the", "canal"]),
            [],
        )

    def test_verify_chunk_with_whisper_accepts_clean_and_rejects_defects(self) -> None:
        prev_librosa = sys.modules.get("librosa")
        prev_float32 = getattr(sys.modules.get("numpy"), "float32", None)
        fake_librosa = types.ModuleType("librosa")
        fake_librosa.resample = lambda arr, orig_sr, target_sr: arr  # type: ignore[attr-defined]
        sys.modules["librosa"] = fake_librosa
        if not hasattr(sys.modules["numpy"], "float32"):
            sys.modules["numpy"].float32 = float  # type: ignore[attr-defined]

        try:
            arr = _FakeArray([0.0, 0.1, -0.1])
            expected = "In 1927, number 962 stood beside the Caldon Canal near Bucknall."

            ok, transcript = gen._verify_chunk_with_whisper(
                _FakeWhisperModel([expected]), arr, 24000, expected
            )
            self.assertTrue(ok)
            self.assertEqual(transcript, expected)

            # Loop detection
            ok, msg = gen._verify_chunk_with_whisper(
                _FakeWhisperModel(
                    ["In 1927, number 962 stood beside the Caldon Canal beside the Caldon Canal near Bucknall."]
                ),
                arr,
                24000,
                expected,
            )
            self.assertFalse(ok)
            self.assertIn("loop detected", msg)

            # Immediate stutter detection
            ok, msg = gen._verify_chunk_with_whisper(
                _FakeWhisperModel(
                    ["In 1927, in 1927, number 962 stood beside the Caldon Canal near Bucknall."]
                ),
                arr,
                24000,
                expected,
            )
            self.assertFalse(ok)
            self.assertIn("stutter detected", msg)

            # Year mismatch detection
            ok, msg = gen._verify_chunk_with_whisper(
                _FakeWhisperModel(
                    ["In 1956, number 962 stood beside the Caldon Canal near Bucknall."]
                ),
                arr,
                24000,
                expected,
            )
            self.assertFalse(ok)
            self.assertIn("year mismatch", msg)

            # Hallucinated 4-digit year on a yearless chunk must also fail
            yearless_expected = "Boats waited along the Caldon Canal beside the old stone bridge."
            ok, msg = gen._verify_chunk_with_whisper(
                _FakeWhisperModel(
                    ["Boats waited in 1952 along the Caldon Canal beside the old stone bridge."]
                ),
                arr,
                24000,
                yearless_expected,
            )
            self.assertFalse(ok)
            self.assertIn("year mismatch", msg)

            # 3-digit number mismatch detection
            ok, msg = gen._verify_chunk_with_whisper(
                _FakeWhisperModel(
                    ["In 1927, number 964 stood beside the Caldon Canal near Bucknall."]
                ),
                arr,
                24000,
                expected,
            )
            self.assertFalse(ok)
            self.assertIn("number mismatch", msg)

            # Severe truncation detection
            ok, msg = gen._verify_chunk_with_whisper(
                _FakeWhisperModel(["In 1927, 962."]),
                arr,
                24000,
                expected,
            )
            self.assertFalse(ok)
            self.assertIn("length ratio", msg)
        finally:
            if prev_librosa is None:
                sys.modules.pop("librosa", None)
            else:
                sys.modules["librosa"] = prev_librosa
            if prev_float32 is None and hasattr(sys.modules["numpy"], "float32"):
                delattr(sys.modules["numpy"], "float32")


class GeneralizedYearExtractionTests(unittest.TestCase):
    def test_extracts_spelled_out_and_numeric_years_across_1000_to_2099(self) -> None:
        cases = [
            ("In ten hundred the manor stood.", ["1000"]),
            ("In one thousand the road was a track.", ["1000"]),
            ("Domesday recorded Bucknall in ten eighty-six.", ["1086"]),
            ("Recorded in one thousand and eighty-six.", ["1086"]),
            ("In ten oh six a boundary stone was laid.", ["1006"]),
            ("In eleven fifty-four the abbey held the land.", ["1154"]),
            ("In thirteen oh two a dispute reached court.", ["1302"]),
            ("In thirteen o two and thirteen zero two.", ["1302", "1302"]),
            ("From eighteen eighty to eighteen ninety-eight.", ["1880", "1898"]),
            ("Built in one thousand eight hundred and ninety-eight.", ["1898"]),
            ("By nineteen hundred the terrace was finished.", ["1900"]),
            ("In nineteen hundred and five a shop opened.", ["1905"]),
            ("In nineteen oh four and nineteen fourteen.", ["1904", "1914"]),
            ("Between nineteen twenty-two and 1927.", ["1922", "1927"]),
            ("From nineteen ninety-nine to two thousand.", ["1999", "2000"]),
            ("In two thousand and six, repairs began.", ["2006"]),
            ("In two thousand six and two thousand nineteen.", ["2006", "2019"]),
            ("In two thousand and twenty-four, records synced.", ["2024"]),
            ("In twenty oh eight and twenty ten.", ["2008", "2010"]),
            ("In twenty twenty-four through twenty ninety-nine.", ["2024", "2099"]),
            ("Numeric boundary years 1000, 1086, 1999, 2000, and 2099.", ["1000", "1086", "1999", "2000", "2099"]),
        ]
        for text, expected in cases:
            with self.subTest(text=text):
                self.assertEqual(gen._extract_four_digit_years(text), expected)

    def test_guards_against_non_year_numbers_and_out_of_range_values(self) -> None:
        non_year_cases = [
            "Number 962 Leek Road stood by the bridge.",
            "Nine sixty-two Leek Road had a bay window.",
            "Nine hundred and sixty-two bricks were counted.",
            "About 279 miners worked the pit.",
            "Two hundred and seventy-nine cottages lined the lane.",
            "Workers earned twenty-five shillings a week.",
            "Over twenty-two thousand tons moved along the canal.",
            "Roughly two thousand five hundred bricks arrived.",
            "Almost two thousand and five hundred yards away.",
            "Out of range numbers 999, 2100, twenty-one hundred, and three thousand.",
        ]
        for text in non_year_cases:
            with self.subTest(text=text):
                self.assertEqual(gen._extract_four_digit_years(text), [])

    def test_verify_chunk_matches_spelled_out_and_numeric_years(self) -> None:
        prev_librosa = sys.modules.get("librosa")
        prev_float32 = getattr(sys.modules.get("numpy"), "float32", None)
        fake_librosa = types.ModuleType("librosa")
        fake_librosa.resample = lambda arr, orig_sr, target_sr: arr  # type: ignore[attr-defined]
        sys.modules["librosa"] = fake_librosa
        if not hasattr(sys.modules["numpy"], "float32"):
            sys.modules["numpy"].float32 = float  # type: ignore[attr-defined]
        try:
            arr = _FakeArray([0.0, 0.1, -0.1])
            expected = (
                "Between 1898 and 1922, house 962 stood beside the Caldon Canal "
                "along Leek Road near Bucknall station."
            )
            ok, msg = gen._verify_chunk_with_whisper(
                _FakeWhisperModel(
                    [
                        "Between eighteen ninety-eight and nineteen twenty-two, house 962 "
                        "stood beside the Caldon Canal along Leek Road near Bucknall station."
                    ]
                ),
                arr,
                24000,
                expected,
            )
            self.assertTrue(ok, msg)
        finally:
            if prev_librosa is None:
                sys.modules.pop("librosa", None)
            else:
                sys.modules["librosa"] = prev_librosa
            if prev_float32 is None and hasattr(sys.modules["numpy"], "float32"):
                delattr(sys.modules["numpy"], "float32")


class _FakeTTSModel:
    sr = 100

    def __init__(self, length_samples: int = 200) -> None:
        self.length_samples = length_samples
        self.calls = 0

    def prepare_conditionals(self, _ref_wav: str) -> None:
        pass

    def generate(self, _text: str) -> _FakeArray:
        self.calls += 1
        return _FakeArray([0.0] * self.length_samples)


class _FakeTorch(types.ModuleType):
    def __init__(self) -> None:
        super().__init__("torch")
        self.threads = None

    def manual_seed(self, _seed: int) -> None:
        pass

    def set_num_threads(self, n: int) -> None:
        self.threads = n

    @contextlib.contextmanager
    def inference_mode(self):
        yield


class WhisperFailClosedAndCLITests(unittest.TestCase):
    def _patch_numpy_helpers(self):
        np_mod = sys.modules["numpy"]
        originals = {
            name: getattr(np_mod, name, None)
            for name in ("float32", "zeros", "concatenate")
        }
        if not hasattr(np_mod, "float32"):
            np_mod.float32 = float  # type: ignore[attr-defined]
        if not hasattr(np_mod, "zeros"):
            np_mod.zeros = lambda n, dtype=None: _FakeArray([0.0] * int(n))  # type: ignore[attr-defined]
        if not hasattr(np_mod, "concatenate"):
            def _concat(parts):
                out = []
                for p in parts:
                    out.extend(p.data if isinstance(p, _FakeArray) else list(p))
                return _FakeArray(out)

            np_mod.concatenate = _concat  # type: ignore[attr-defined]
        return np_mod, originals

    def _restore_numpy_helpers(self, np_mod, originals) -> None:
        for name, prev in originals.items():
            if prev is None:
                if hasattr(np_mod, name):
                    delattr(np_mod, name)
            else:
                setattr(np_mod, name, prev)

    def test_synthesize_chunk_safe_tracks_whisper_pass_and_failure_reason(self) -> None:
        fake_torch = _FakeTorch()
        np_mod, originals = self._patch_numpy_helpers()
        try:
            with (
                mock.patch.dict(sys.modules, {"torch": fake_torch}),
                mock.patch.object(gen, "trim_silence_edges", side_effect=lambda arr, sr: arr),
                mock.patch.object(gen, "release_unused_memory"),
                mock.patch.object(
                    gen,
                    "_verify_chunk_with_whisper",
                    return_value=(False, "year mismatch (expected=['1922'], got=[]) in: bad"),
                ),
            ):
                model = _FakeTTSModel(length_samples=200)  # 2.0s for 5 words -> 2.5 wps (valid)
                buf = io.StringIO()
                with contextlib.redirect_stdout(buf):
                    arr, passed, reason = gen.synthesize_chunk_safe(
                        model,
                        "In 1922 trains passed Bucknall.",
                        max_attempts=3,
                        whisper_model=object(),
                    )
                self.assertIsNotNone(arr)
                self.assertFalse(passed)
                self.assertEqual(model.calls, 6)
                self.assertIn("year mismatch", reason or "")

            # Also verify passing case returns (arr, True, None)
            with (
                mock.patch.dict(sys.modules, {"torch": fake_torch}),
                mock.patch.object(gen, "trim_silence_edges", side_effect=lambda arr, sr: arr),
                mock.patch.object(gen, "release_unused_memory"),
                mock.patch.object(
                    gen,
                    "_verify_chunk_with_whisper",
                    return_value=(True, "In 1922 trains passed Bucknall."),
                ),
            ):
                model = _FakeTTSModel(length_samples=200)
                arr, passed, reason = gen.synthesize_chunk_safe(
                    model,
                    "In 1922 trains passed Bucknall.",
                    whisper_model=object(),
                )
                self.assertIsNotNone(arr)
                self.assertTrue(passed)
                self.assertIsNone(reason)
                self.assertEqual(model.calls, 1)

            # Speech-rate failures on all attempts while whisper_model is active still fail closed
            with (
                mock.patch.dict(sys.modules, {"torch": fake_torch}),
                mock.patch.object(gen, "trim_silence_edges", side_effect=lambda arr, sr: arr),
                mock.patch.object(gen, "release_unused_memory"),
            ):
                model = _FakeTTSModel(length_samples=10)  # 0.1s -> fails dur > 0.3
                buf = io.StringIO()
                with contextlib.redirect_stdout(buf):
                    arr, passed, reason = gen.synthesize_chunk_safe(
                        model,
                        "In 1922 trains passed Bucknall.",
                        max_attempts=3,
                        whisper_model=object(),
                    )
                self.assertIsNotNone(arr)
                self.assertFalse(passed)
                self.assertIn("speech-rate check failed", reason or "")
                self.assertEqual(model.calls, 6)

            # Without whisper_model, behavior stays unchanged even if speech-rate retries exhaust
            with (
                mock.patch.dict(sys.modules, {"torch": fake_torch}),
                mock.patch.object(gen, "trim_silence_edges", side_effect=lambda arr, sr: arr),
                mock.patch.object(gen, "release_unused_memory"),
            ):
                model = _FakeTTSModel(length_samples=10)  # 0.1s -> fails dur > 0.3
                buf = io.StringIO()
                with contextlib.redirect_stdout(buf):
                    arr, passed, reason = gen.synthesize_chunk_safe(
                        model,
                        "In 1922 trains passed Bucknall.",
                        max_attempts=2,
                        whisper_model=None,
                    )
                self.assertIsNotNone(arr)
                self.assertTrue(passed)
                self.assertIsNone(reason)
                self.assertEqual(model.calls, 2)
        finally:
            self._restore_numpy_helpers(np_mod, originals)

    def _run_main_with_stubs(
        self,
        argv: list[str],
        *,
        whisper_ok: bool,
        whisper_reason: str = "year mismatch (expected=['1898'], got=[]) in: bad",
        track_count: int = 2,
    ) -> tuple[int, str, Path, Path, list[str]]:
        np_mod, originals = self._patch_numpy_helpers()
        loaded_whisper_models: list[str] = []

        fake_torch = _FakeTorch()
        fake_perth = types.ModuleType("perth")
        fake_perth.PerthImplicitWatermarker = object()  # type: ignore[attr-defined]
        fake_perth.DummyWatermarker = object()  # type: ignore[attr-defined]

        fake_chatterbox_pkg = types.ModuleType("chatterbox")
        fake_chatterbox_tts = types.ModuleType("chatterbox.tts_turbo")

        class _FakeChatterboxTurboTTS:
            @staticmethod
            def from_pretrained(device: str = "cpu") -> _FakeTTSModel:
                return _FakeTTSModel(length_samples=200)

        fake_chatterbox_tts.ChatterboxTurboTTS = _FakeChatterboxTurboTTS  # type: ignore[attr-defined]

        fake_faster_whisper = types.ModuleType("faster_whisper")

        class _RecordingWhisperModel:
            def __init__(self, model_name: str, **_kwargs: object) -> None:
                loaded_whisper_models.append(model_name)

        fake_faster_whisper.WhisperModel = _RecordingWhisperModel  # type: ignore[attr-defined]

        fake_sf = types.ModuleType("soundfile")
        fake_sf.write = lambda path, data, sr, subtype=None: Path(path).write_bytes(b"WAV")  # type: ignore[attr-defined]

        def _fake_subprocess_run(cmd, **_kwargs):
            # Last arg is tmp_mp3 path
            Path(cmd[-1]).write_bytes(b"MP3DATA" * 2000)
            return mock.Mock(returncode=0, stderr="")

        with tempfile.TemporaryDirectory() as tmp:
            tmp_root = Path(tmp)
            audio_dir = tmp_root / "audio"
            manifest_path = tmp_root / "audioManifest.json"
            scripts_path = tmp_root / "audioNarrationScripts.json"
            tracks_spec = {
                f"story:sample-{i}": {
                    "slug": f"story-sample-{i}",
                    "segments": ["In 1898 Bucknall stood beside the canal."],
                }
                for i in range(1, track_count + 1)
            }
            scripts_path.write_text(json.dumps({"tracks": tracks_spec}), encoding="utf-8")

            stdout_buf = io.StringIO()
            exit_code = 0
            try:
                with (
                    mock.patch.dict(
                        sys.modules,
                        {
                            "torch": fake_torch,
                            "perth": fake_perth,
                            "chatterbox": fake_chatterbox_pkg,
                            "chatterbox.tts_turbo": fake_chatterbox_tts,
                            "faster_whisper": fake_faster_whisper,
                            "soundfile": fake_sf,
                        },
                    ),
                    mock.patch.object(gen, "AUDIO_DIR", audio_dir),
                    mock.patch.object(gen, "MANIFEST_PATH", manifest_path),
                    mock.patch.object(gen, "SCRIPTS_PATH", scripts_path),
                    mock.patch.object(gen, "resolve_ffmpeg_exe", return_value="ffmpeg"),
                    mock.patch.object(
                        gen,
                        "ensure_reference_wavs",
                        return_value={"male": tmp_root / "m.wav", "female": tmp_root / "f.wav"},
                    ),
                    mock.patch.object(gen, "trim_silence_edges", side_effect=lambda arr, sr: arr),
                    mock.patch.object(gen, "apply_cosine_edge_fades", side_effect=lambda arr, sr: arr),
                    mock.patch.object(gen, "normalize_and_limit", side_effect=lambda arr, sr: arr),
                    mock.patch.object(gen, "release_unused_memory"),
                    mock.patch.object(gen, "probe_duration_sec", return_value=2.0),
                    mock.patch.object(gen.subprocess, "run", side_effect=_fake_subprocess_run),
                    mock.patch.object(
                        gen,
                        "_verify_chunk_with_whisper",
                        return_value=(whisper_ok, "ok" if whisper_ok else whisper_reason),
                    ),
                    contextlib.redirect_stdout(stdout_buf),
                ):
                    try:
                        gen.main(argv)
                    except SystemExit as exc:
                        exit_code = int(exc.code) if isinstance(exc.code, int) else 1
            finally:
                self._restore_numpy_helpers(np_mod, originals)

            # Copy state before tmpdir cleanup by returning snapshots
            manifest_exists = manifest_path.exists()
            manifest_data = (
                json.loads(manifest_path.read_text(encoding="utf-8")) if manifest_exists else None
            )
            mp3_files = sorted(
                str(p.relative_to(audio_dir)) for p in audio_dir.rglob("*.mp3")
            ) if audio_dir.exists() else []
            return exit_code, stdout_buf.getvalue(), manifest_data, mp3_files, loaded_whisper_models

    def test_strict_whisper_verify_fails_closed_without_committing_track_or_manifest(self) -> None:
        exit_code, output, manifest_data, mp3_files, models = self._run_main_with_stubs(
            ["--voice", "male", "--whisper-verify"],
            whisper_ok=False,
            track_count=1,
        )
        self.assertEqual(exit_code, 1)
        self.assertEqual(models, ["small.en"])
        self.assertEqual(mp3_files, [])
        self.assertIsNone(manifest_data)
        self.assertIn("Whisper verification summary [FAILED CLOSED (not committed)]", output)
        self.assertIn("story:sample-1 (male) seg 0 chunk 0", output)
        self.assertIn("year mismatch", output)

    def test_strict_whisper_verify_with_max_tracks_still_prints_summary_and_exits_nonzero(self) -> None:
        exit_code, output, manifest_data, mp3_files, models = self._run_main_with_stubs(
            ["--voice", "male", "--whisper-verify", "--max-tracks", "1"],
            whisper_ok=False,
            track_count=2,
        )
        self.assertEqual(exit_code, 1)
        self.assertEqual(models, ["small.en"])
        self.assertEqual(mp3_files, [])
        self.assertIsNone(manifest_data)
        self.assertIn("Whisper verification summary [FAILED CLOSED (not committed)]", output)
        self.assertIn("story:sample-1 (male)", output)
        self.assertNotIn("story:sample-2", output)

    def test_allow_unverified_whisper_commits_track_prints_summary_and_exits_zero(self) -> None:
        exit_code, output, manifest_data, mp3_files, models = self._run_main_with_stubs(
            ["--voice", "male", "--whisper-verify", "--allow-unverified-whisper"],
            whisper_ok=False,
            track_count=1,
        )
        self.assertEqual(exit_code, 0)
        self.assertEqual(models, ["small.en"])
        self.assertEqual(mp3_files, ["male/story-sample-1.mp3"])
        self.assertIsNotNone(manifest_data)
        self.assertEqual(manifest_data["version"], 5)
        self.assertIn("story:sample-1", manifest_data["tracks"])
        self.assertIn("Whisper verification summary [ALLOWED (--allow-unverified-whisper)]", output)
        self.assertIn("story:sample-1 (male) seg 0 chunk 0", output)

    def test_whisper_model_cli_default_and_override(self) -> None:
        parser = gen.build_arg_parser()
        default_args = parser.parse_args([])
        self.assertEqual(default_args.whisper_model, "small.en")
        self.assertFalse(default_args.allow_unverified_whisper)

        override_args = parser.parse_args(["--whisper-verify", "--whisper-model", "base.en"])
        self.assertEqual(override_args.whisper_model, "base.en")

        exit_code, output, manifest_data, mp3_files, models = self._run_main_with_stubs(
            ["--voice", "male", "--whisper-verify", "--whisper-model", "base.en"],
            whisper_ok=True,
            track_count=1,
        )
        self.assertEqual(exit_code, 0)
        self.assertEqual(models, ["base.en"])
        self.assertEqual(mp3_files, ["male/story-sample-1.mp3"])
        self.assertIsNotNone(manifest_data)
        self.assertNotIn("Whisper verification summary", output)

    def test_without_whisper_verify_preserves_existing_behavior(self) -> None:
        exit_code, output, manifest_data, mp3_files, models = self._run_main_with_stubs(
            ["--voice", "male"],
            whisper_ok=False,
            track_count=1,
        )
        self.assertEqual(exit_code, 0)
        self.assertEqual(models, [])
        self.assertEqual(mp3_files, ["male/story-sample-1.mp3"])
        self.assertIsNotNone(manifest_data)
        self.assertIn("story:sample-1", manifest_data["tracks"])
        self.assertNotIn("Whisper verification summary", output)

    def test_v5_docstring_and_cli_help_match_live_constants(self) -> None:
        self.assertEqual(gen.MANIFEST_VERSION, 5)
        self.assertEqual(gen.OUTPUT_SAMPLE_RATE, 24000)
        self.assertEqual(gen.TARGET_BITRATE, "64k")
        self.assertEqual(gen.DEFAULT_WHISPER_MODEL, "small.en")

        doc = gen.__doc__ or ""
        self.assertIn("64 kbps", doc)
        self.assertIn("24 kHz", doc)
        self.assertIn("version 5", doc)
        self.assertNotIn("160 kbps", doc)
        self.assertNotIn("44.1 kHz", doc)
        self.assertNotIn("version 4", doc)

        help_text = gen.build_arg_parser().format_help()
        self.assertIn("v5 audioManifest.json", help_text)
        self.assertIn("--whisper-model", help_text)
        self.assertIn("small.en", help_text)
        self.assertIn("--allow-unverified-whisper", help_text)


if __name__ == "__main__":
    unittest.main()
