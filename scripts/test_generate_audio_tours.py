#!/usr/bin/env python3
"""Unit tests for scripts/generate-audio-tours.py pronunciation, chunking, and metadata."""

from __future__ import annotations

import importlib.util
import sys
import types
import unittest
from pathlib import Path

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
    """Minimal stdlib array stub supporting .astype(...) without numpy."""

    def __init__(self, data: list[float]) -> None:
        self.data = data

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


if __name__ == "__main__":
    unittest.main()
