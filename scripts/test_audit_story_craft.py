#!/usr/bin/env python3
"""Offline stdlib unit tests for scripts/audit-story-craft.py."""

from __future__ import annotations

import importlib.util
import unittest
from pathlib import Path

SCRIPT_PATH = Path(__file__).resolve().parent / "audit-story-craft.py"


def _load_audit_module():
    spec = importlib.util.spec_from_file_location("audit_story_craft", SCRIPT_PATH)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


audit = _load_audit_module()


def _sample_story(**overrides):
    base = {
        "id": "sample-story",
        "title": "Steam Trains Past Bucknall",
        "hook": "Engines once puffed along the valley floor beside the canal.",
        "paragraphs": [
            "Steam trains first linked Bucknall to Stoke in 1864.",
            "Miners and pottery workers stepped onto the platform every morning.",
            "Coal wagons rumbled north toward Milton and the moorlands.",
            "Today only the quiet embankment marks where the tracks once ran.",
        ],
        "spotToday": "Walk along the old railway path behind the park.",
        "didYouKnow": "Passenger trains on the Biddulph branch ended in 1927.",
        "tone": "dramatic",
        "heroImageFile": "sample_cover.jpg",
        "inlinePhotos": [{"file": "sample_inline.jpg", "paragraphIndex": 1}],
        "openQuestions": [
            {
                "question": "Where did the original station bell end up after closure?",
                "clue": "Check TNA MT 6/457/16 and SRO D5102 for railway transfer records.",
            }
        ],
        "matchedFilms": [
            {
                "kind": "youtube",
                "youtubeId": "abcDEF12345",
                "title": "Sample Film",
            }
        ],
    }
    base.update(overrides)
    return base


class AuditStoryCraftTests(unittest.TestCase):
    def test_readability_stdlib_fallback_computes_metrics(self) -> None:
        metrics = audit.compute_readability(
            "Steam trains ran through Bucknall in 1864. Miners rode to work every day.",
            use_textstat=False,
        )
        self.assertGreater(metrics["words"], 0)
        self.assertEqual(metrics["sentences"], 2)
        self.assertLessEqual(metrics["fkGrade"], 9.5)

    def test_check_catalogue_clutter_scans_spot_today_and_open_question_but_not_clue(self) -> None:
        # Intentional archive pointers in openQuestions[].clue must NOT be flagged
        clean_story = _sample_story()
        self.assertEqual(audit.check_catalogue_clutter(clean_story), [])

        # Clutter in spotToday MUST be flagged
        bad_spot = _sample_story(spotToday="See NHLE 1234567 near the lock gate.")
        spot_hits = audit.check_catalogue_clutter(bad_spot)
        self.assertTrue(any(h.startswith("spotToday:") for h in spot_hits), spot_hits)

        # Clutter in openQuestions[].question MUST be flagged
        bad_q = _sample_story(
            openQuestions=[
                {
                    "question": "Does TNA MT 6/457/16 list the bridge width?",
                    "clue": "Check SRO D5102.",
                }
            ]
        )
        q_hits = audit.check_catalogue_clutter(bad_q)
        self.assertTrue(any(h.startswith("openQuestions[0].question:") for h in q_hits), q_hits)

    def test_audit_films_rejects_unknown_kind_and_unverified_start_seconds(self) -> None:
        videos = [
            {
                "url": "https://www.youtube.com/watch?v=abcDEF12345",
                "description": "Drone film with chapter 8:40 over Bucknall.",
            },
            {
                "url": "https://www.macearchive.org/films/sample-1964",
                "description": "1964 archive reel.",
            },
        ]
        ok_story = _sample_story(
            matchedFilms=[
                {"kind": "youtube", "youtubeId": "abcDEF12345", "startSeconds": 520},
                {"kind": "archive", "url": "https://www.macearchive.org/films/sample-1964"},
            ]
        )
        self.assertEqual(audit.audit_films([ok_story], videos)["issues"], [])

        bad_kind_story = _sample_story(
            matchedFilms=[{"kind": "vimeo", "url": "https://vimeo.com/12345"}]
        )
        issues = audit.audit_films([bad_kind_story], videos)["issues"]
        self.assertTrue(any("unknown matchedFilms kind" in iss for iss in issues), issues)

        bad_ts_story = _sample_story(
            matchedFilms=[{"kind": "youtube", "youtubeId": "abcDEF12345", "startSeconds": 999}]
        )
        ts_issues = audit.audit_films([bad_ts_story], videos)["issues"]
        self.assertTrue(any("unverified startSeconds" in iss for iss in ts_issues), ts_issues)

    def test_collect_hard_failures_enforces_all_gates(self) -> None:
        clean_dedup = {
            "duplicateCovers": {},
            "sharedAcrossStories": {},
            "missingFiles": [],
            "nearDuplicates": [],
        }
        clean_films = {"issues": []}
        clean_stories = [_sample_story()]

        self.assertFalse(
            audit.has_hard_failures(clean_stories, 0, 0, clean_dedup, clean_films)
        )

        # Audio failures
        self.assertTrue(audit.has_hard_failures(clean_stories, 0, 1, clean_dedup, clean_films))

        # Photo dedup issues (duplicateCovers, sharedAcrossStories, missingFiles, nearDuplicates)
        for key, bad_val in [
            ("duplicateCovers", {"a.jpg": ["s1", "s2"]}),
            ("sharedAcrossStories", {"a.jpg": ["s1:cover", "s2:inline[0]"]}),
            ("missingFiles", ["missing.jpg"]),
            ("nearDuplicates", [{"fileA": "a.jpg", "fileB": "b.jpg"}]),
        ]:
            with self.subTest(dedup_key=key):
                bad_dedup = {**clean_dedup, key: bad_val}
                self.assertTrue(
                    audit.has_hard_failures(clean_stories, 0, 0, bad_dedup, clean_films)
                )

        # Invalid or missing tone
        self.assertTrue(
            audit.has_hard_failures(
                [_sample_story(tone="whimsical")], 0, 0, clean_dedup, clean_films
            )
        )
        self.assertTrue(
            audit.has_hard_failures([_sample_story(tone=None)], 0, 0, clean_dedup, clean_films)
        )

        # Missing openQuestions or matchedFilms
        self.assertTrue(
            audit.has_hard_failures(
                [_sample_story(openQuestions=[])], 0, 0, clean_dedup, clean_films
            )
        )
        self.assertTrue(
            audit.has_hard_failures(
                [_sample_story(matchedFilms=[])], 0, 0, clean_dedup, clean_films
            )
        )

    def test_run_perceptual_dedup_stdlib_fallback_reports_missing_and_shared_files(self) -> None:
        s1 = _sample_story(id="s1", heroImageFile="__nonexistent_test_cover_1.jpg", inlinePhotos=[])
        s2 = _sample_story(id="s2", heroImageFile="__nonexistent_test_cover_1.jpg", inlinePhotos=[])
        dedup = audit.run_perceptual_dedup([s1, s2], threshold=6, has_imagehash=False, has_pil=False)
        self.assertEqual(dedup["backend"], "stdlib-fallback")
        self.assertIn("__nonexistent_test_cover_1.jpg", dedup["duplicateCovers"])
        self.assertIn("__nonexistent_test_cover_1.jpg", dedup["sharedAcrossStories"])
        self.assertIn("__nonexistent_test_cover_1.jpg", dedup["missingFiles"])

    def test_evaluate_craft_gates_rejects_dense_inline_stack_and_duplicate_why_it_matters(self) -> None:
        readability = {
            "fkGrade": 7.5,
            "avgSentenceWords": 14.0,
            "maxSentenceWords": 20,
        }
        dense_story = _sample_story(
            inlinePhotos=[
                {"file": "a.jpg", "paragraphIndex": 0, "whatItShows": "A", "whyItMatters": "Same text."},
                {"file": "b.jpg", "paragraphIndex": 0, "whatItShows": "B", "whyItMatters": "  same   text. "},
                {"file": "c.jpg", "paragraphIndex": 0, "whatItShows": "C", "whyItMatters": "Third note."},
                {"file": "d.jpg", "paragraphIndex": 0, "whatItShows": "D", "whyItMatters": "Fourth note."},
            ]
        )
        failures = audit.evaluate_craft_gates(dense_story, readability, [], [])
        self.assertTrue(
            any("paragraphIndex 0 has 4 inline photo cues (> 1)" in f for f in failures),
            failures,
        )
        self.assertTrue(
            any("duplicate whyItMatters on b.jpg" in f for f in failures),
            failures,
        )

    def test_evaluate_craft_gates_rejects_boilerplate_why_it_matters_and_duplicate_what_it_shows(
        self,
    ) -> None:
        readability = {
            "fkGrade": 7.5,
            "avgSentenceWords": 14.0,
            "maxSentenceWords": 20,
        }
        story = _sample_story(
            inlinePhotos=[
                {
                    "file": "a.jpg",
                    "paragraphIndex": 0,
                    "whatItShows": "Caldon Canal towpath in Bucknall.",
                    "whyItMatters": (
                        "Adds a verified 7 June 2009 visual record directly connected to the "
                        "local landmark and history described in this story."
                    ),
                },
                {
                    "file": "b.jpg",
                    "paragraphIndex": 1,
                    "whatItShows": "  caldon  canal towpath in bucknall. ",
                    "whyItMatters": "Shows the lock brickwork surviving along the eastern reach.",
                },
            ]
        )
        failures = audit.evaluate_craft_gates(story, readability, [], [])
        self.assertTrue(
            any("boilerplate whyItMatters on a.jpg" in f for f in failures),
            failures,
        )
        self.assertTrue(
            any("duplicate whatItShows on b.jpg" in f for f in failures),
            failures,
        )

    def test_cross_story_inline_cue_duplicates_detected(self) -> None:
        s1 = _sample_story(
            id="story-one",
            inlinePhotos=[
                {
                    "file": "a.jpg",
                    "paragraphIndex": 0,
                    "whatItShows": "Shared caption across two stories.",
                    "whyItMatters": "Shared significance across two stories.",
                }
            ],
        )
        s2 = _sample_story(
            id="story-two",
            inlinePhotos=[
                {
                    "file": "b.jpg",
                    "paragraphIndex": 0,
                    "whatItShows": "  shared   caption across two stories. ",
                    "whyItMatters": "  shared   significance across two stories. ",
                }
            ],
        )
        dup_map = audit.find_cross_story_inline_cue_duplicates([s1, s2])
        self.assertNotIn("story-one", dup_map)
        self.assertIn("story-two", dup_map)
        failures = dup_map["story-two"]
        self.assertTrue(
            any("cross-story duplicate whatItShows on b.jpg" in f and "story-one" in f for f in failures),
            failures,
        )
        self.assertTrue(
            any("cross-story duplicate whyItMatters on b.jpg" in f and "story-one" in f for f in failures),
            failures,
        )

    def test_check_audio_alignment_enforces_reverse_recall_and_phantom_years(self) -> None:
        story = _sample_story(
            id="alignment-demo",
            title="Steam Trains at Bucknall Station",
            paragraphs=[
                "In 1864 the North Staffordshire Railway opened Bucknall station for passengers and coal trains.",
                "Miners and pottery workers crossed the footbridge beside Leek Road every morning.",
                "Freight wagons carried timber, clay, and ironstone down the valley toward Hanley.",
                "The passenger platform closed in 1956 though goods trains kept rolling past.",
            ],
            spotToday="Look for the stone abutment beside the old trackbed.",
            didYouKnow="Bucknall station served both passengers and deep coal pits.",
        )

        aligned_tracks = {
            "story:alignment-demo": {
                "segments": [
                    "Steam Trains at Bucknall Station.",
                    "In 1864 the North Staffordshire Railway opened Bucknall station for passengers and coal trains.",
                    "Miners and pottery workers crossed the footbridge beside Leek Road every morning.",
                    "Freight wagons carried timber, clay, and ironstone down the valley toward Hanley.",
                    "The passenger platform closed in 1956 though goods trains kept rolling past.",
                ]
            }
        }
        good = audit.check_audio_alignment(story, aligned_tracks)
        self.assertTrue(good["ok"], good)
        self.assertGreaterEqual(good["reverseRecall"], 0.7)
        self.assertEqual(good["phantomYears"], [])

        # Phantom year absent from displayed story prose must fail
        phantom_tracks = {
            "story:alignment-demo": {
                "segments": [
                    "Steam Trains at Bucknall Station.",
                    "In 1864 and 1912 the North Staffordshire Railway opened Bucknall station for passengers and coal trains.",
                    "Miners and pottery workers crossed the footbridge beside Leek Road every morning.",
                    "Freight wagons carried timber, clay, and ironstone down the valley toward Hanley.",
                    "The passenger platform closed in 1956 though goods trains kept rolling past.",
                ]
            }
        }
        phantom_res = audit.check_audio_alignment(story, phantom_tracks)
        self.assertFalse(phantom_res["ok"])
        self.assertIn("1912", phantom_res["phantomYears"])

        # Low reverseRecall (< 0.7) must fail even if forward overlap is high
        sparse_tracks = {
            "story:alignment-demo": {
                "segments": [
                    "Steam Trains at Bucknall Station.",
                    "Bucknall station opened in 1864.",
                    "Miners crossed Leek Road.",
                    "Freight wagons rolled down.",
                    "Platform closed in 1956.",
                ]
            }
        }
        sparse_res = audit.check_audio_alignment(story, sparse_tracks)
        self.assertFalse(sparse_res["ok"])
        self.assertLess(sparse_res["reverseRecall"], 0.7)

    def test_global_expanded_story_craft_and_photo_cohesion_gate(self) -> None:
        self.assertFalse(hasattr(audit, "EXPANDED_STORY_IDS"))
        readability = {
            "fkGrade": 7.8,
            "avgSentenceWords": 15.0,
            "maxSentenceWords": 22,
        }
        long_para = (
            "In 1933 the Sutton Dwellings Trust began building brick homes along Greasley Road in Abbey Hulton. "
            "Families moving from crowded Hanley courts gained sunny front gardens, indoor baths, and clean air on the hillside. "
            "By 1938 hundreds of families had settled into the new streets beside Whitehouse Road and Barratt Gardens."
        )
        # Global gate applies to any Story ID: 8..20 paragraphs, >= 450 body words, <= 4 em-dashes, <= 1 photo per paragraph + topic cohesion
        good_story = _sample_story(
            id="any-arbitrary-story-id",
            hook="A bright new hilltop estate — built for working families — reshaped Abbey Hulton.",
            paragraphs=[long_para for _ in range(10)],
            spotToday="Look along Greasley Road — the stonework still marks the estate.",
            didYouKnow="Four hundred and three homes opened on the trust estate — separate from Trent Vale.",
            inlinePhotos=[
                {
                    "file": "greasley.jpg",
                    "paragraphIndex": 0,
                    "whatItShows": "Greasley Road and the Sutton Dwellings Trust stone panel in Abbey Hulton.",
                    "whyItMatters": "Marks the 1933 hillside brick homes built for families moving from Hanley.",
                },
                {
                    "file": "whitehouse.jpg",
                    "paragraphIndex": 1,
                    "whatItShows": "Whitehouse Road and Barratt Gardens in Abbey Hulton.",
                    "whyItMatters": "Shows the wide front gardens laid out for families in the 1930s.",
                },
            ],
        )
        self.assertEqual(audit.evaluate_craft_gates(good_story, readability, [], []), [])

        # Too few paragraphs + too few words + stacked 2 photos + off-topic photo + out-of-range index
        bad_story = _sample_story(
            id="any-arbitrary-story-id",
            paragraphs=["Short paragraph about Bucknall station." for _ in range(5)],
            inlinePhotos=[
                {
                    "file": "a.jpg",
                    "paragraphIndex": 0,
                    "whatItShows": "UFO sightings broadcast on television.",
                    "whyItMatters": "Completely unrelated 1969 news clip.",
                },
                {
                    "file": "b.jpg",
                    "paragraphIndex": 0,
                    "whatItShows": "Bucknall station platform.",
                    "whyItMatters": "Second photo stacked under paragraph zero.",
                },
                {
                    "file": "c.jpg",
                    "paragraphIndex": 9,
                    "whatItShows": "Out of range.",
                    "whyItMatters": "Index exceeds paragraph count.",
                },
            ],
        )
        failures = audit.evaluate_craft_gates(bad_story, readability, [], [])
        self.assertTrue(any("paragraphs.length=5 (must be 8..20)" in f for f in failures), failures)
        self.assertTrue(any("bodyWords=" in f and "< 450" in f for f in failures), failures)
        self.assertTrue(any("lacks topic cohesion with paragraphs[0]" in f for f in failures), failures)
        self.assertTrue(any("paragraphIndex 0 has 2 inline photo cues (> 1)" in f for f in failures), failures)
        self.assertTrue(any("out-of-range paragraphIndex=9" in f for f in failures), failures)

    def test_single_open_hashes_parity_threaded_dedup_and_corrupt_file_failure(self) -> None:
        import tempfile
        from unittest import mock

        try:
            from PIL import Image  # type: ignore
        except ImportError:
            self.skipTest("Pillow not installed")

        with tempfile.TemporaryDirectory() as tmpdir:
            tmp = Path(tmpdir)
            img_a = tmp / "a.png"
            img_b = tmp / "b.png"
            img_corrupt = tmp / "corrupt.png"

            # Create two distinct synthetic images (horizontal gradient vs vertical gradient)
            im_a = Image.new("RGB", (64, 64))
            im_b = Image.new("RGB", (64, 64))
            for y in range(64):
                for x in range(64):
                    im_a.putpixel((x, y), (x * 4, y * 2, 80))
                    im_b.putpixel((x, y), (255 - y * 4, x * 2, 200))
            im_a.save(img_a)
            im_b.save(img_b)
            img_corrupt.write_bytes(b"not-a-valid-image-bytes")

            pair_a = audit.compute_hashes_pil(img_a)
            self.assertIsNotNone(pair_a)
            self.assertEqual(pair_a, (audit.compute_dhash_pil(img_a), audit.compute_ahash_pil(img_a)))
            self.assertIsNone(audit.compute_hashes_pil(img_corrupt))

            s1 = _sample_story(id="s1", heroImageFile="a.png", inlinePhotos=[])
            s2 = _sample_story(id="s2", heroImageFile="b.png", inlinePhotos=[{"file": "corrupt.png", "paragraphIndex": 0}])

            with mock.patch.object(audit, "IMAGES_DIR", tmp):
                dedup1 = audit.run_perceptual_dedup([s1, s2], threshold=6, has_imagehash=False, has_pil=True)
                dedup2 = audit.run_perceptual_dedup([s1, s2], threshold=6, has_imagehash=False, has_pil=True)

            self.assertEqual(dedup1, dedup2)
            self.assertEqual(dedup1["corruptFiles"], ["corrupt.png"])
            self.assertEqual(dedup1["uniqueFilesChecked"], 2)

            reasons = audit.collect_hard_failures([s1], 0, 0, dedup1, {"issues": []})
            self.assertTrue(any("corruptFiles=1" in r for r in reasons), reasons)


if __name__ == "__main__":
    unittest.main()
