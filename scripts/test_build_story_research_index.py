#!/usr/bin/env python3
"""Offline stdlib unit tests for scripts/build-story-research-index.py."""

from __future__ import annotations

import importlib.util
import json
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
SCRIPT_PATH = Path(__file__).resolve().parent / "build-story-research-index.py"


def _load_research_index_module():
    spec = importlib.util.spec_from_file_location("build_story_research_index", SCRIPT_PATH)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


idx = _load_research_index_module()


class BuildStoryResearchIndexTests(unittest.TestCase):
    def test_node_extract_script_reads_archival_records_transcriptions(self) -> None:
        self.assertIn("archivalRecords.transcriptions", idx.NODE_EXTRACT_SCRIPT)
        self.assertNotIn("archivalRecords.records", idx.NODE_EXTRACT_SCRIPT)

    def test_extract_repo_data_reports_live_archival_transcriptions_count(self) -> None:
        archival_json = json.loads(
            (REPO_ROOT / "src" / "data" / "archivalRecords.json").read_text(encoding="utf-8")
        )
        expected_count = len(archival_json["transcriptions"])
        self.assertGreater(expected_count, 0)

        data = idx.load_archive_corpora()
        self.assertEqual(data["archivalRecordsCount"], expected_count)

        audit_report = idx.compute_audit(data)
        self.assertEqual(audit_report["corporaCounts"]["archivalRecords"], expected_count)
        self.assertEqual(audit_report["corporaCounts"]["stories"], len(data["stories"]))
        self.assertGreaterEqual(audit_report["corporaCounts"]["verifiedSources"], 4000)

    def test_compute_audit_handles_synthetic_payload(self) -> None:
        synthetic = {
            "sources": [
                {"id": "s1", "label": "Source 1", "category": "Primary", "archiveRef": "", "url": "", "accessNote": ""},
                {"id": "s2", "label": "Source 2", "category": "Primary", "archiveRef": "", "url": "", "accessNote": ""},
            ],
            "archivalRecordsCount": 42,
            "timeline": [{"id": "t1", "year": "1864", "era": "Victorian", "title": "Rail", "detail": "", "landmarkId": "lm1", "sourceIds": ["s1"]}],
            "landmarks": [{"id": "lm1", "title": "Station", "category": "Rail", "era": "1864", "lat": 53.02, "lon": -2.15, "gridRef": "SJ8947", "summary": "", "sourceIds": ["s1"]}],
            "boreholes": [],
            "statutoryHeritage": [],
            "secondaryLeads": [],
            "images": [{"file": "cover.jpg", "caption": "Cover", "category": "Historic Photographs", "source": "Test", "date": "1900", "archiveRef": "", "linkageScope": ""}],
            "videos": [],
            "stories": [
                {
                    "id": "st1",
                    "title": "Story 1",
                    "hook": "Hook",
                    "era": "1864",
                    "landmarkId": "lm1",
                    "heroImageFile": "cover.jpg",
                    "galleryImageFiles": [],
                    "sourceIds": ["s1"],
                    "tone": "dramatic",
                    "openQuestionsCount": 1,
                    "matchedFilmsCount": 1,
                    "inlinePhotos": [],
                }
            ],
            "audioManifestVersion": 5,
            "audioTracksCount": 1,
            "audioTrackKeys": ["story:st1"],
        }
        report = idx.compute_audit(synthetic)
        self.assertEqual(report["corporaCounts"]["archivalRecords"], 42)
        self.assertEqual(report["sourceCoverage"]["storyReferencedSources"], 1)
        self.assertEqual(report["sourceCoverage"]["unreferencedByStories"], 1)
        self.assertEqual(report["mapCoverage"]["storiedLandmarks"], 1)

    def test_extract_populates_source_borehole_heritage_and_archival_record_docs(self) -> None:
        data = idx.load_archive_corpora()
        self.assertTrue(any(s.get("repository") for s in data["sources"]))
        self.assertTrue(any(s.get("sourceTier") for s in data["sources"]))
        self.assertTrue(any(b.get("location") and b.get("depthLabel") for b in data["boreholes"]))
        self.assertTrue(
            any(h.get("reference") and h.get("authority") for h in data["statutoryHeritage"])
        )
        self.assertEqual(len(data["archivalRecords"]), data["archivalRecordsCount"])

        docs = idx.build_documents(data, [])
        archival_docs = [d for d in docs if d["corpus"] == "archival_record"]
        self.assertEqual(len(archival_docs), data["archivalRecordsCount"])
        borehole_docs = [d for d in docs if d["doc_id"].startswith("borehole:")]
        self.assertTrue(any("SJ84NE" in d["text"] and d["text"].strip() for d in borehole_docs))

    def test_query_index_uses_single_where_clause_for_corpus_fts(self) -> None:
        src = SCRIPT_PATH.read_text(encoding="utf-8")
        self.assertIn("WHERE corpus = ? AND score IS NOT NULL", src)
        self.assertNotIn("{where}\n                    WHERE score IS NOT NULL", src)


if __name__ == "__main__":
    unittest.main()
