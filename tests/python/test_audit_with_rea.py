"""Unit tests for pipeline/audit_with_rea.py (local no-VLM rea-video wrapper)."""
from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path

from pipeline.audit_with_rea import (
    build_rea_command,
    format_summary,
    summarize_rea_output,
)


class TestAuditWithRea(unittest.TestCase):
    def test_build_rea_command_enforces_no_vlm_and_no_survey(self) -> None:
        cmd = build_rea_command(
            Path("rea-video.exe"),
            Path("video.mp4"),
            Path("out/rea"),
            lang="en",
            ocr_lang="en",
        )
        self.assertIn("--no-vlm", cmd)
        self.assertIn("--no-survey", cmd)
        self.assertIn("--lang", cmd)
        self.assertEqual(cmd[cmd.index("--lang") + 1], "en")
        self.assertEqual(cmd[cmd.index("--ocr-lang") + 1], "en")

        cmd_fast = build_rea_command(
            Path("rea-video.exe"),
            Path("video.mp4"),
            Path("out/rea"),
            no_ocr=True,
            no_stems=True,
        )
        self.assertIn("--no-ocr", cmd_fast)
        self.assertIn("--no-stems", cmd_fast)
        self.assertNotIn("--ocr-lang", cmd_fast)

    def test_summarize_flags_static_holds_and_lists_artifacts(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            out = Path(td)
            (out / "VIDEO.md").write_text("# Test VIDEO.md\n", encoding="utf-8")
            (out / "video").mkdir()
            (out / "video" / "timeline.md").write_text("| 1 | 0-2 |\n", encoding="utf-8")
            (out / "storyboard.jpg").write_bytes(b"jpg")
            (out / "audio.png").write_bytes(b"png")
            (out / "shots").mkdir()
            (out / "shots" / "shot_002.jpg").write_bytes(b"sheet")

            breakdown = {
                "shots": [
                    {"id": 1, "start": 0.0, "end": 2.4, "duration": 2.4},
                    {"id": 2, "start": 2.4, "end": 6.6, "duration": 4.2},
                    {"id": 3, "start": 6.6, "end": 9.1, "duration": 2.5},
                ]
            }
            (out / "breakdown.json").write_text(json.dumps(breakdown), encoding="utf-8")

            summary = summarize_rea_output(out, max_hold=3.5)
            self.assertEqual(summary["total_shots"], 3)
            self.assertAlmostEqual(summary["total_duration"], 9.1, places=2)
            self.assertEqual(len(summary["static_holds"]), 1)
            self.assertEqual(summary["static_holds"][0]["id"], "2")
            self.assertTrue(summary["static_holds"][0]["sheet_path"].endswith("shot_002.jpg"))

            text = format_summary(summary)
            self.assertIn("Holds > 3.5s   : 1", text)
            self.assertIn("storyboard.jpg", text)
            self.assertIn("audio.png", text)
            self.assertIn("shot_002.jpg", text)

    def test_summarize_requires_non_empty_video_md(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            out = Path(td)
            with self.assertRaises(FileNotFoundError):
                summarize_rea_output(out)
            (out / "VIDEO.md").write_text("", encoding="utf-8")
            with self.assertRaises(FileNotFoundError):
                summarize_rea_output(out)

    def test_summarize_falls_back_to_timeline_md(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            out = Path(td)
            (out / "VIDEO.md").write_text("# ok\n", encoding="utf-8")
            (out / "video").mkdir()
            (out / "video" / "timeline.md").write_text(
                "- shot 1: 0.00–2.10s intro\n- shot 2: 2.10–6.00s hold\n",
                encoding="utf-8",
            )
            summary = summarize_rea_output(out, max_hold=3.5)
            self.assertEqual(summary["total_shots"], 2)
            self.assertEqual(len(summary["static_holds"]), 1)
            self.assertAlmostEqual(summary["static_holds"][0]["duration"], 3.9, places=2)


if __name__ == "__main__":
    unittest.main()
