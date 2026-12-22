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


if __name__ == "__main__":
    unittest.main()
