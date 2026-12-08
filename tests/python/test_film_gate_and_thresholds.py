"""Unit tests for QA threshold forwarding and flash-resistant cut detection."""
from __future__ import annotations

import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import numpy as np

REPO_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO_ROOT / "pipeline"))
sys.path.insert(0, str(REPO_ROOT / "pipeline" / "lib"))

import huashu_film_gate as film_gate  # noqa: E402
import quality_gate  # noqa: E402


def _make_seq_diffs(frames_u8: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    f16 = frames_u8.astype(np.int16)
    d = np.array([float(np.abs(f16[i + 1] - f16[i]).mean()) for i in range(len(f16) - 1)])
    loc = d.copy()
    return f16, d, loc


class TestFilmGateAndThresholds(unittest.TestCase):
    def test_quality_gate_forwards_exact_config_thresholds(self) -> None:
        cfg = {
            "visualSystem": {"editorialPreset": "agency-paper", "palette": "agency-cream"},
            "qualityGate": {
                "enabled": True,
                "minFastMotionRatio": 0.052,
                "maxBlankRunSec": 0.45,
                "maxSlopBluePurpleShare": 0.18,
            },
        }
        cmd = quality_gate.build_gate_command(Path("video.mp4"), cfg)
        self.assertIn("--min-fast-motion", cmd)
        self.assertEqual(cmd[cmd.index("--min-fast-motion") + 1], "0.052")
        self.assertIn("--max-blank-run", cmd)
        self.assertEqual(cmd[cmd.index("--max-blank-run") + 1], "0.45")
        self.assertIn("--max-blue-purple", cmd)
        self.assertEqual(cmd[cmd.index("--max-blue-purple") + 1], "0.18")

    def test_grade_applies_custom_thresholds_without_mutating_defaults(self) -> None:
        base_res = {
            "duration_s": 60.0,
            "fast_ratio": 0.04,
            "blank_run_s": 0.25,
            "blue_purple_share": 0.20,
        }
        # Default thresholds: fast_ratio 0.04 >= 0.035 (yellow), blank 0.25 < 0.3 (green), bp 0.20 < 0.30 (yellow)
        _, red_default = film_gate.grade(dict(base_res))
        self.assertFalse(red_default)

        # Stricter thresholds trigger red on fast_ratio (< 0.05), blank_run (>= 0.2), blue_purple (>= 0.15)
        rows_strict, red_strict = film_gate.grade(
            dict(base_res),
            min_fast_motion=0.05,
            max_blank_run=0.20,
            max_blue_purple=0.15,
        )
        self.assertTrue(red_strict)
        lights = {k: lv for k, _, _, lv, _, _ in rows_strict}
        self.assertEqual(lights["fast_ratio"], "red")
        self.assertEqual(lights["blank_run_s"], "red")
        self.assertEqual(lights["blue_purple_share"], "red")

    def test_single_frame_flash_rejected_by_temporal_persistence(self) -> None:
        h, w = 48, 64
        rng = np.random.default_rng(10)
        scene_a = rng.integers(30, 60, size=(h, w), dtype=np.uint8)
        flash = np.full((h, w), 240, dtype=np.uint8)
        frames = np.stack([scene_a] * 8 + [flash] + [scene_a] * 8, axis=0)
        f16, d, loc = _make_seq_diffs(frames)

        cut_like, cut = film_gate.detect_cuts(f16, d, loc)
        self.assertFalse(cut_like.any())
        self.assertEqual(int(cut.sum()), 0)

    def test_multi_frame_strobe_rejected_by_6_frame_guard(self) -> None:
        h, w = 48, 64
        scene_a = np.full((h, w), 25, dtype=np.uint8)
        scene_b = np.full((h, w), 210, dtype=np.uint8)
        # 3-frame strobe returning to scene_a (previously could trigger on exit if pre_idxs < 6)
        frames_3 = np.stack([scene_a] * 8 + [scene_b] * 3 + [scene_a] * 8, axis=0)
        f16_3, d_3, loc_3 = _make_seq_diffs(frames_3)
        cut_like_3, cut_3 = film_gate.detect_cuts(f16_3, d_3, loc_3)
        self.assertFalse(cut_like_3.any())
        self.assertEqual(int(cut_3.sum()), 0)

        # Alternating strobe A, B, A, B...
        frames_alt = np.stack([scene_a if i % 2 == 0 else scene_b for i in range(16)], axis=0)
        f16_a, d_a, loc_a = _make_seq_diffs(frames_alt)
        cut_like_a, cut_a = film_gate.detect_cuts(f16_a, d_a, loc_a)
        self.assertFalse(cut_like_a.any())
        self.assertEqual(int(cut_a.sum()), 0)

    def test_genuine_hard_cut_accepted(self) -> None:
        h, w = 48, 64
        scene_a = np.full((h, w), 30, dtype=np.uint8)
        scene_b = np.full((h, w), 190, dtype=np.uint8)
        frames = np.stack([scene_a] * 10 + [scene_b] * 10, axis=0)
        f16, d, loc = _make_seq_diffs(frames)

        cut_like, cut = film_gate.detect_cuts(f16, d, loc)
        self.assertEqual(int(cut.sum()), 1)
        self.assertEqual(int(np.where(cut)[0][0]), 9)
        self.assertTrue(cut_like[9])


if __name__ == "__main__":
    unittest.main()
