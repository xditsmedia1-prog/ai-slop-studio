"""Unit tests for export_secret_wars_srt.py and hardened secondary pipeline scripts."""
from __future__ import annotations

import io
import json
import os
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import numpy as np

REPO_ROOT = Path(__file__).resolve().parents[2]
PIPELINE_DIR = REPO_ROOT / "pipeline"
sys.path.insert(0, str(PIPELINE_DIR))

import export_secret_wars_srt as srt_exporter  # noqa: E402
import local_tts  # noqa: E402
import prep_voiceover  # noqa: E402
import review_video  # noqa: E402
import segment_speaker  # noqa: E402

SRT_TIME_RE = re.compile(r"^(\d{2}):(\d{2}):(\d{2}),(\d{3}) --> (\d{2}):(\d{2}):(\d{2}),(\d{3})$")


def _parse_srt_ms(h: str, m: str, s: str, ms: str) -> int:
    return ((int(h) * 3600) + (int(m) * 60) + int(s)) * 1000 + int(ms)


def _parse_srt_file(path: Path) -> list[tuple[int, int, int, list[str]]]:
    raw = path.read_text(encoding="utf-8").strip()
    blocks = raw.split("\n\n")
    parsed: list[tuple[int, int, int, list[str]]] = []
    for block in blocks:
        lines = block.splitlines()
        idx = int(lines[0])
        m = SRT_TIME_RE.match(lines[1])
        if not m:
            raise AssertionError(f"Malformed SRT timing line: {lines[1]!r}")
        start_ms = _parse_srt_ms(*m.groups()[:4])
        end_ms = _parse_srt_ms(*m.groups()[4:])
        parsed.append((idx, start_ms, end_ms, lines[2:]))
    return parsed


class TestSecretWarsSrtExport(unittest.TestCase):
    def test_exports_frame_synced_non_overlapping_srts_within_bounds(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            p1_path, p2_path, summary = srt_exporter.export_secret_wars_srt(
                alignment_path=REPO_ROOT / "remotion-engine" / "src" / "explainer25d" / "secretWarsAlignment.json",
                out_dir=Path(td),
            )
            self.assertTrue(p1_path.exists())
            self.assertTrue(p2_path.exists())

            p1_cues = _parse_srt_file(p1_path)
            p2_cues = _parse_srt_file(p2_path)
            self.assertGreater(len(p1_cues), 200)
            self.assertGreater(len(p2_cues), 150)

            for cues, max_ms in [(p1_cues, 778_670), (p2_cues, 592_000)]:
                prev_end = 0
                for expected_idx, (idx, start_ms, end_ms, text_lines) in enumerate(cues, start=1):
                    self.assertEqual(idx, expected_idx)
                    self.assertGreaterEqual(start_ms, prev_end)
                    self.assertGreater(end_ms, start_ms)
                    self.assertLessEqual(end_ms, max_ms)
                    self.assertEqual(len(text_lines), 2)
                    word_count = len(" ".join(text_lines).split())
                    self.assertLessEqual(word_count, 8)
                    self.assertGreaterEqual(word_count, 1)
                    prev_end = end_ms

            p1_text = p1_path.read_text(encoding="utf-8")
            self.assertNotIn("Hold everything right here", p1_text)
            self.assertNotIn("Avengers Doomsday", p1_text)
            self.assertIn("Now let the", p1_text)
            self.assertLessEqual(summary["part1"]["last_end_s"], 778.67)

            # Part 2 starts with Beat27 recap at 0.000s and keeps 2s title gap before Act 6
            self.assertEqual(p2_cues[0][1], 0)
            self.assertIn("Blinding white fire", "\n".join(p2_cues[0][3]))
            act6_cue = next(c for c in p2_cues if "Days before the" in " ".join(c[3]))
            self.assertGreaterEqual(act6_cue[1], 33_200)
            self.assertLessEqual(summary["part2"]["last_end_s"], 592.00)


class TestSegmentSpeaker(unittest.TestCase):
    def test_raises_if_video_cannot_open(self) -> None:
        fake_cap = mock.Mock()
        fake_cap.isOpened.return_value = False
        analysis = {"meta": {"fps": 30, "width": 64, "height": 64}, "visual": {}}

        with (
            mock.patch.object(segment_speaker.cv2, "VideoCapture", return_value=fake_cap),
            mock.patch.object(segment_speaker.subprocess, "Popen") as popen_mock,
        ):
            with self.assertRaises(RuntimeError):
                segment_speaker._make_grabcut_matte(Path("missing.mp4"), analysis, Path("out.mov"))
        popen_mock.assert_not_called()

    def test_streams_bgra_rawvideo_to_ffmpeg_stdin_and_surfaces_stderr_on_error(self) -> None:
        frame = np.full((64, 64, 3), 128, dtype=np.uint8)
        fake_cap = mock.Mock()
        fake_cap.isOpened.return_value = True
        fake_cap.read.side_effect = [(True, frame), (True, frame), (False, None)]

        stdin_buf = io.BytesIO()
        fake_proc = mock.Mock()
        fake_proc.stdin = mock.Mock()
        fake_proc.stdin.write.side_effect = stdin_buf.write
        fake_proc.stderr = io.BytesIO(b"")
        fake_proc.wait.return_value = 0

        analysis = {"meta": {"fps": 30, "width": 64, "height": 64}, "visual": {"medianFaceBoxNorm": [0.3, 0.2, 0.3, 0.2]}}

        with tempfile.TemporaryDirectory() as td:
            out_mov = Path(td) / "matte.mov"
            with (
                mock.patch.object(segment_speaker.cv2, "VideoCapture", return_value=fake_cap),
                mock.patch.object(segment_speaker.cv2, "grabCut"),
                mock.patch.object(segment_speaker.subprocess, "Popen", return_value=fake_proc) as popen_mock,
            ):
                res = segment_speaker._make_grabcut_matte(Path("in.mp4"), analysis, out_mov)

            self.assertEqual(res, out_mov)
            cmd = popen_mock.call_args[0][0]
            self.assertIn("rawvideo", cmd)
            self.assertIn("bgra", cmd)
            self.assertIn("-", cmd)
            self.assertEqual(len(stdin_buf.getvalue()), 64 * 64 * 4 * 2)

            # Error path surfaces FFmpeg stderr
            fake_cap2 = mock.Mock()
            fake_cap2.isOpened.return_value = True
            fake_cap2.read.side_effect = [(True, frame), (False, None)]
            bad_proc = mock.Mock()
            bad_proc.stdin = io.BytesIO()
            bad_proc.stderr = io.BytesIO(b"encoder prores_ks exploded")
            bad_proc.wait.return_value = 1
            with (
                mock.patch.object(segment_speaker.cv2, "VideoCapture", return_value=fake_cap2),
                mock.patch.object(segment_speaker.cv2, "grabCut"),
                mock.patch.object(segment_speaker.subprocess, "Popen", return_value=bad_proc),
            ):
                with self.assertRaises(RuntimeError) as ctx:
                    segment_speaker._make_grabcut_matte(Path("in.mp4"), analysis, out_mov)
            self.assertIn("encoder prores_ks exploded", str(ctx.exception))


class TestLocalTts(unittest.TestCase):
    def test_indextts_dir_env_configurable_and_slugifies_sections(self) -> None:
        with mock.patch.dict(os.environ, {"INDEXTTS_DIR": r"C:\custom\indextts"}):
            self.assertEqual(local_tts.get_indextts_dir(), Path(r"C:\custom\indextts"))

        script = (
            "=== Act 1: Doom's Plan / v2! ===\n"
            "[tense] Stand ready.\n"
            "=== !!! ===\n"
            "Quiet now.\n"
        )
        sections = local_tts.parse_tagged_script(script)
        self.assertEqual(len(sections), 2)
        for sec in sections:
            self.assertRegex(sec["title"], r"^[a-z0-9_-]+$")
        self.assertEqual(sections[0]["title"], "01_act_1_doom_s_plan_v2")
        self.assertEqual(sections[1]["title"], "02_section")

    def test_worker_failure_surfaces_stderr(self) -> None:
        proc = subprocess.CompletedProcess(args=["uv"], returncode=2, stdout="", stderr="CUDA OOM in IndexTTS")
        with mock.patch.object(local_tts.subprocess, "run", return_value=proc):
            with self.assertRaises(RuntimeError) as ctx:
                local_tts.run_worker_command(["uv", "run", "worker.py"], Path("."))
        self.assertIn("CUDA OOM in IndexTTS", str(ctx.exception))


class TestPrepVoiceover(unittest.TestCase):
    def test_env_configurable_skills_and_dedup_multi_tag_cues(self) -> None:
        skills_base = Path(tempfile.gettempdir()) / "skills-pack"
        with mock.patch.dict(os.environ, {"EXTERNAL_SKILLS_DIR": str(skills_base)}, clear=False):
            env_without_vr = {k: v for k, v in os.environ.items() if k != "VIRAL_RADAR_DIR"}
            with mock.patch.dict(os.environ, {**env_without_vr, "EXTERNAL_SKILLS_DIR": str(skills_base)}, clear=True):
                h_py, d_py, k_py = prep_voiceover.resolve_skill_scripts()
                self.assertEqual(h_py, skills_base / "ig-human" / "humanize.py")
                self.assertEqual(d_py, skills_base / "ig-human" / "detect.py")
                self.assertEqual(k_py, skills_base / "ig-reel" / "hookscore.py")

        raw = "[CUE: ZOOM] [sfx: boom] [cue: zoom] Hello [PAUSE 0.5s] world.\n"
        voice, cues = prep_voiceover.split_script(raw)
        self.assertEqual(voice, "Hello ... world.\n")
        self.assertEqual([c["cue"] for c in cues], ["CUE: ZOOM", "sfx: boom"])
        self.assertEqual(cues[0]["context"], "Hello world.")

    def test_run_tool_checks_returncode(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            tool = Path(td) / "dummy_tool.py"
            tool.write_text("import sys; sys.stderr.write('bad input'); sys.exit(3)\n", encoding="utf-8")
            with self.assertRaises(RuntimeError) as ctx:
                prep_voiceover.run_tool(tool, [])
            self.assertIn("bad input", str(ctx.exception))


class TestReviewVideo(unittest.TestCase):
    def test_analyze_audio_events_guards_empty_and_1d_arrays(self) -> None:
        for arr in [np.zeros((0, 2), dtype=np.float32), np.zeros(4800, dtype=np.float32)]:
            with mock.patch.object(review_video.audio_master, "decode_audio_stereo", return_value=arr):
                res = review_video.analyze_audio_events(Path("dummy.mp4"), run_whisper=False)
            self.assertFalse(res["has_audio"])
            self.assertEqual(res["kicks_s"], [])
            self.assertEqual(res["word_count"], 0)

        t = np.linspace(0, 1.0, 48000, endpoint=False, dtype=np.float32)
        mono_wave = 0.2 * np.sin(2 * np.pi * 220.0 * t)
        with (
            mock.patch.object(review_video.audio_master, "decode_audio_stereo", return_value=mono_wave),
            mock.patch.object(review_video.audio_master, "detect_kick_beats", return_value=(120.0, np.array([0.5]), np.array([]))),
        ):
            res = review_video.analyze_audio_events(Path("dummy.mp4"), run_whisper=False)
        self.assertTrue(res["has_audio"])
        self.assertEqual(res["bpm"], 120.0)

    def test_main_accepts_optional_config(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            video = tmp / "clip.mp4"
            video.write_bytes(b"mp4")
            cfg_path = tmp / "cfg.json"
            cfg_path.write_text(
                json.dumps(
                    {
                        "talkingHead": {"whisperModel": "small.en"},
                        "audio": {"deliveryPreset": "broadcast_safe", "targetLufs": -16.0, "truePeakLimit": -2.0},
                        "qualityGate": {"minFastMotionRatio": 0.05, "maxBlankRunSec": 0.25, "maxSlopBluePurpleShare": 0.2},
                    }
                ),
                encoding="utf-8",
            )
            out_path = tmp / "review.json"
            fake_gate = {
                "orientation": "landscape",
                "duration_s": 5.0,
                "shots": 2,
                "hard_cuts": 1,
                "dissolves": 0,
                "asl_s": 2.5,
                "fast_ratio": 0.1,
                "slow_zoom_share": 0.2,
                "push_in_per_min": 6.0,
                "fast_push_per_min": 0.0,
                "blue_purple_share": 0.01,
            }
            with (
                mock.patch.object(review_video.film_gate, "measure", return_value=(fake_gate, [])) as measure_mock,
                mock.patch.object(review_video, "analyze_motion_and_flashes", return_value={"motion_bursts": [], "flashes_s": [], "peak_frames_s": []}),
                mock.patch.object(review_video, "analyze_face_and_luma", return_value={"clipped_face_frames": 0, "p5_luma_median": 0.2, "crushed_blacks": False}),
                mock.patch.object(review_video, "analyze_audio_events", return_value={"has_audio": False, "bpm": None, "kicks_s": [], "onsets_s": [], "silence_gaps_s": [], "word_count": 0, "words": []}) as audio_mock,
                mock.patch.object(review_video.audio_master, "measure_lufs", return_value=(-15.8, -2.2)),
                mock.patch.object(sys, "argv", ["review_video.py", "--video", str(video), "--out", str(out_path), "--config", str(cfg_path), "--no-whisper"]),
            ):
                review_video.main()

            measure_mock.assert_called_once_with(
                str(video.resolve()),
                template=None,
                min_fast_motion=0.05,
                max_blank_run=0.25,
                max_blue_purple=0.2,
            )
            audio_mock.assert_called_once_with(video.resolve(), run_whisper=False, whisper_model="small.en")
            report = json.loads(out_path.read_text(encoding="utf-8"))
            self.assertEqual(report["config"], str(cfg_path.resolve()))
            self.assertTrue(report["loudness"]["within_config_targets"])


class TestCopyStyleMjs(unittest.TestCase):
    def test_read_json_safe_and_ffprobe_dimension_guards(self) -> None:
        script = REPO_ROOT / "pipeline" / "copy_style.mjs"
        with tempfile.TemporaryDirectory() as td:
            proj = Path(td) / "study dir with spaces"
            (proj / "reference").mkdir(parents=True)
            (proj / "study").mkdir(parents=True)
            (proj / "reference" / "info.json").write_text("{corrupt json", encoding="utf-8")

            res = subprocess.run(
                ["node", str(script), "cuts"],
                cwd=str(proj),
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertNotEqual(res.returncode, 0)
            self.assertIn("Invalid JSON", res.stderr)
            self.assertNotIn("SyntaxError", res.stderr)

            # Test ffprobe zero-dimension guard directly via exported probe()
            mod_url = script.resolve().as_uri()
            js_check = (
                f"import {{ probe }} from '{mod_url}'; "
                "probe('sample.mp4', () => ({ code: 0, out: JSON.stringify({ streams: [{ codec_type: 'video', width: 0, height: 1080, r_frame_rate: '30/1' }], format: { duration: '5.0' } }), err: '' }));"
            )
            res2 = subprocess.run(
                ["node", "--input-type=module", "-e", js_check],
                cwd=str(proj),
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertNotEqual(res2.returncode, 0)
            self.assertIn("invalid video dimensions", res2.stderr)

            # Test init quotes paths with spaces safely
            init_target = Path(td) / "project with spaces"
            res3 = subprocess.run(
                ["node", str(script), "init", str(init_target)],
                cwd=str(REPO_ROOT),
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertEqual(res3.returncode, 0)
            self.assertIn(f'cd "{init_target}"', res3.stdout)


if __name__ == "__main__":
    unittest.main()
