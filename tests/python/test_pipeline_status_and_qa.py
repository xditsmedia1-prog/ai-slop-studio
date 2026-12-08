"""Unit tests for Stage 1-6 pipeline_status.json tracking and QA exit-code enforcement."""
from __future__ import annotations

import contextlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

REPO_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO_ROOT / "pipeline"))

import quality_gate  # noqa: E402
import run_pipeline  # noqa: E402


class TestPipelineStatusAndQA(unittest.TestCase):
    def _setup_project(self, tmp: Path, qa_enabled: bool = True, depth_cutout: bool = False) -> tuple[Path, Path, Path]:
        video = tmp / "talk.mp4"
        video.write_bytes(b"fake-mp4-data")
        out_dir = tmp / "out" / "proj"
        out_dir.mkdir(parents=True, exist_ok=True)
        cfg = json.loads((REPO_ROOT / "pipeline_config.json").read_text(encoding="utf-8"))
        cfg["talkingHead"]["depthCutout"] = depth_cutout
        cfg["qualityGate"]["enabled"] = qa_enabled
        cfg_path = tmp / "config.json"
        cfg_path.write_text(json.dumps(cfg), encoding="utf-8")
        return video, cfg_path, out_dir

    def _write_dummy_analysis(self, out_dir: Path) -> None:
        analysis = {
            "meta": {"duration": 12.0, "width": 1080, "height": 1920, "fps": 30.0},
            "visual": {
                "faceTrack": [{"t": 0.0, "cx": 0.5, "cy": 0.4, "eyeY": 0.35, "box": [0.3, 0.2, 0.4, 0.4], "faceCount": 1}],
                "captionYNorm": 0.72,
                "preferredOverlayZone": "top_banner",
            },
            "words": [{"word": "hello", "start": 0.1, "end": 0.4}],
            "phrases": [],
            "cues": [],
        }
        (out_dir / "analysis_plan.json").write_text(json.dumps(analysis), encoding="utf-8")
        (out_dir / "cues.json").write_text("[]", encoding="utf-8")

    def _run_with_mocked_subprocesses(
        self,
        video: Path,
        cfg_path: Path,
        out_dir: Path,
        qa_rc: int = 0,
        qa_light: str = "green",
        cs_rc: int = 0,
        fail_stage: str | None = None,
    ) -> tuple[int, str, list[list[str]]]:
        seen_cmds: list[list[str]] = []

        def fake_run(cmd, *args, **kwargs):
            cmd_list = [str(c) for c in cmd]
            seen_cmds.append(cmd_list)
            joined = " ".join(cmd_list)

            if "analyze_talking_head.py" in joined:
                if fail_stage == "analysis":
                    return mock.Mock(returncode=1)
                self._write_dummy_analysis(out_dir)
                return mock.Mock(returncode=0)

            if "segment_speaker.py" in joined:
                if fail_stage == "segmentation":
                    return mock.Mock(returncode=1)
                (out_dir / "speaker_alpha.mov").write_bytes(b"alpha")
                return mock.Mock(returncode=0)

            if "render.mjs" in joined:
                if fail_stage == "render":
                    return mock.Mock(returncode=1)
                (out_dir / "video_remotion_raw.mp4").write_bytes(b"raw")
                return mock.Mock(returncode=0)

            if "audio_master.py" in joined:
                if fail_stage == "audio_master":
                    return mock.Mock(returncode=1)
                (out_dir / "proj_MASTER.mp4").write_bytes(b"master")
                (out_dir / "audio_report.json").write_text("{}", encoding="utf-8")
                return mock.Mock(returncode=0)

            if "quality_gate.py" in joined:
                verdict = "RED" if qa_rc == 2 else ("YELLOW" if qa_light == "yellow" else "GREEN")
                report = {
                    "exitCode": qa_rc,
                    "verdict": verdict,
                    "gate": {"gate_light": qa_light, "verdict": "red" if qa_rc == 2 else "pass"},
                }
                (out_dir / "quality_gate_report.json").write_text(json.dumps(report), encoding="utf-8")
                return mock.Mock(returncode=qa_rc)

            if cmd_list[0] == "ffmpeg":
                if cs_rc == 0:
                    (out_dir / "final_contact_sheet.jpg").write_bytes(b"jpg")
                return mock.Mock(returncode=cs_rc)

            return mock.Mock(returncode=0)

        stdout_buf = io.StringIO()
        stderr_buf = io.StringIO()
        args = run_pipeline.parse_args(["--video", str(video), "--config", str(cfg_path), "--out", str(out_dir)])
        with (
            mock.patch.object(run_pipeline, "atomic_copy_if_changed", return_value=True),
            mock.patch("subprocess.run", side_effect=fake_run),
            contextlib.redirect_stdout(stdout_buf),
            contextlib.redirect_stderr(stderr_buf),
        ):
            rc = run_pipeline.run_pipeline(args)
        return rc, stdout_buf.getvalue() + stderr_buf.getvalue(), seen_cmds

    def test_qa_red_rejection_stops_pipeline_and_preserves_report(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            video, cfg_path, out_dir = self._setup_project(Path(td), qa_enabled=True)
            rc, output, cmds = self._run_with_mocked_subprocesses(video, cfg_path, out_dir, qa_rc=2, qa_light="red")

            self.assertEqual(rc, 2)
            self.assertIn("PIPELINE FAILED — QA REJECTED", output)
            self.assertNotIn("PIPELINE COMPLETE", output)
            self.assertTrue((out_dir / "quality_gate_report.json").exists())
            self.assertFalse(any(c[0] == "ffmpeg" for c in cmds))

            status = json.loads((out_dir / "pipeline_status.json").read_text(encoding="utf-8"))
            self.assertEqual(status["status"], "FAIL")
            self.assertEqual(status["stage"], "quality_gate")
            self.assertEqual(status["returncode"], 2)
            self.assertEqual(status["qualityGateVerdict"], "RED")
            self.assertEqual(status["stages"]["quality_gate"]["status"], "FAIL")

    def test_qa_yellow_exits_zero_with_warning_banner(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            video, cfg_path, out_dir = self._setup_project(Path(td), qa_enabled=True)
            rc, output, _ = self._run_with_mocked_subprocesses(video, cfg_path, out_dir, qa_rc=0, qa_light="yellow")

            self.assertEqual(rc, 0)
            self.assertIn("PIPELINE COMPLETE — QA PASS WITH WARNINGS", output)
            status = json.loads((out_dir / "pipeline_status.json").read_text(encoding="utf-8"))
            self.assertEqual(status["status"], "WARNING")
            self.assertEqual(status["qualityGateVerdict"], "YELLOW")
            self.assertEqual(status["stages"]["quality_gate"]["status"], "WARNING")
            self.assertEqual(status["stages"]["contact_sheet"]["status"], "PASS")

    def test_qa_green_passes_cleanly(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            video, cfg_path, out_dir = self._setup_project(Path(td), qa_enabled=True)
            rc, output, _ = self._run_with_mocked_subprocesses(video, cfg_path, out_dir, qa_rc=0, qa_light="green")

            self.assertEqual(rc, 0)
            self.assertIn("PIPELINE COMPLETE ->", output)
            status = json.loads((out_dir / "pipeline_status.json").read_text(encoding="utf-8"))
            self.assertEqual(status["status"], "PASS")
            self.assertEqual(status["qualityGateVerdict"], "GREEN")
            self.assertEqual(status["stages"]["quality_gate"]["status"], "PASS")

    def test_qa_disabled_records_skipped(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            video, cfg_path, out_dir = self._setup_project(Path(td), qa_enabled=False)
            rc, output, cmds = self._run_with_mocked_subprocesses(video, cfg_path, out_dir)

            self.assertEqual(rc, 0)
            self.assertFalse(any("quality_gate.py" in " ".join(c) for c in cmds))
            status = json.loads((out_dir / "pipeline_status.json").read_text(encoding="utf-8"))
            self.assertEqual(status["status"], "PASS")
            self.assertEqual(status["qualityGateVerdict"], "SKIPPED")
            self.assertEqual(status["stages"]["quality_gate"]["status"], "SKIPPED")
            qg_report = json.loads((out_dir / "quality_gate_report.json").read_text(encoding="utf-8"))
            self.assertTrue(qg_report["skipped"])

    def test_contact_sheet_failure_recorded_as_warning(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            video, cfg_path, out_dir = self._setup_project(Path(td), qa_enabled=True)
            rc, output, _ = self._run_with_mocked_subprocesses(video, cfg_path, out_dir, qa_rc=0, qa_light="green", cs_rc=1)

            self.assertEqual(rc, 0)
            self.assertIn("PIPELINE COMPLETE — QA PASS WITH WARNINGS", output)
            status = json.loads((out_dir / "pipeline_status.json").read_text(encoding="utf-8"))
            self.assertEqual(status["status"], "WARNING")
            self.assertEqual(status["stages"]["contact_sheet"]["status"], "WARNING")
            self.assertEqual(status["stages"]["contact_sheet"]["returncode"], 1)

    def test_mandatory_stage_failure_stops_immediately(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            video, cfg_path, out_dir = self._setup_project(Path(td), qa_enabled=True)
            rc, output, cmds = self._run_with_mocked_subprocesses(video, cfg_path, out_dir, fail_stage="render")

            self.assertEqual(rc, 1)
            self.assertIn("PIPELINE FAILED", output)
            self.assertFalse(any("audio_master.py" in " ".join(c) for c in cmds))
            status = json.loads((out_dir / "pipeline_status.json").read_text(encoding="utf-8"))
            self.assertEqual(status["status"], "FAIL")
            self.assertEqual(status["stage"], "render")
            self.assertEqual(status["stages"]["analysis"]["status"], "PASS")
            self.assertEqual(status["stages"]["render"]["status"], "FAIL")


if __name__ == "__main__":
    unittest.main()
