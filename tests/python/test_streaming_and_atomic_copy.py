"""Unit tests for streaming FFmpeg video analysis and SHA-256 atomic source copy."""
from __future__ import annotations

import hashlib
import io
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import numpy as np

REPO_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO_ROOT / "pipeline"))

import analyze_talking_head  # noqa: E402
import run_pipeline  # noqa: E402


class _ChunkedPipe(io.RawIOBase):
    """Simulates irregular OS pipe reads (partial frames across read boundaries)."""

    def __init__(self, payload: bytes, max_read: int = 50000) -> None:
        self._data = payload
        self._pos = 0
        self._max_read = max_read

    def readable(self) -> bool:
        return True

    def read(self, size: int = -1) -> bytes:
        if self._pos >= len(self._data):
            return b""
        take = self._max_read if size < 0 else min(size, self._max_read)
        chunk = self._data[self._pos : self._pos + take]
        self._pos += len(chunk)
        return chunk


class TestStreamingAnalysisAndAtomicCopy(unittest.TestCase):
    def test_analyze_visual_space_streams_via_popen_with_partial_reads(self) -> None:
        meta = {"width": 1920, "height": 1080, "duration": 2.0}
        aw = 480
        ah = 270
        n_frames = 6
        rng = np.random.default_rng(7)
        frames = rng.integers(20, 200, size=(n_frames, ah, aw, 3), dtype=np.uint8)
        raw_bytes = frames.tobytes()

        class FakeTracker:
            def detect(self, bgr: np.ndarray):
                return [
                    {
                        "box": [120.0, 40.0, 100.0, 100.0],
                        "box_norm": [120.0 / aw, 40.0 / ah, 100.0 / aw, 100.0 / ah],
                        "center_norm": [170.0 / aw, 90.0 / ah],
                        "eye_y_norm": 75.0 / ah,
                        "score": 0.95,
                    }
                ]

        fake_proc = mock.Mock()
        fake_proc.stdout = _ChunkedPipe(raw_bytes, max_read=77777)  # intentionally unaligned to frame_bytes
        fake_proc.wait.return_value = 0

        with (
            mock.patch("subprocess.Popen", return_value=fake_proc) as popen_mock,
            mock.patch.object(analyze_talking_head, "YuNetFaceTracker", return_value=FakeTracker()),
        ):
            res = analyze_talking_head.analyze_visual_space(Path("dummy.mp4"), meta, sample_fps=3.0, smooth_alpha=0.18)

        popen_mock.assert_called_once()
        _, kwargs = popen_mock.call_args
        self.assertEqual(kwargs["stdout"], analyze_talking_head.subprocess.PIPE)
        self.assertEqual(kwargs["stderr"], analyze_talking_head.subprocess.DEVNULL)
        self.assertEqual(len(res["faceTrack"]), n_frames)
        self.assertEqual(res["faceDetectedRatio"], 1.0)
        self.assertEqual(res["recommendedLayout"], "reframe_track")
        self.assertIn("lower_third", res["quadrantActivity"])
        fake_proc.wait.assert_called_once()

    def test_analyze_visual_space_raises_on_empty_stream(self) -> None:
        meta = {"width": 1080, "height": 1920, "duration": 1.0}
        fake_proc = mock.Mock()
        fake_proc.stdout = _ChunkedPipe(b"")
        fake_proc.wait.return_value = 0

        with (
            mock.patch("subprocess.Popen", return_value=fake_proc),
            mock.patch.object(analyze_talking_head, "YuNetFaceTracker"),
        ):
            with self.assertRaises(RuntimeError):
                analyze_talking_head.analyze_visual_space(Path("empty.mp4"), meta)

    def test_atomic_copy_uses_sha256_not_st_size_only(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            src = tmp / "src.bin"
            dst = tmp / "pub" / "source.bin"

            src.write_bytes(b"AAAA_BBBB_CCCC_1234")
            self.assertTrue(run_pipeline.atomic_copy_if_changed(src, dst))
            self.assertEqual(dst.read_bytes(), b"AAAA_BBBB_CCCC_1234")

            # Identical content & size -> skips copy
            self.assertFalse(run_pipeline.atomic_copy_if_changed(src, dst))

            # Same st_size (19 bytes) but DIFFERENT content -> MUST copy!
            src.write_bytes(b"XXXX_YYYY_ZZZZ_9999")
            self.assertEqual(src.stat().st_size, dst.stat().st_size)
            self.assertTrue(run_pipeline.atomic_copy_if_changed(src, dst))
            self.assertEqual(dst.read_bytes(), b"XXXX_YYYY_ZZZZ_9999")
            self.assertEqual(run_pipeline.sha256_file(dst), hashlib.sha256(b"XXXX_YYYY_ZZZZ_9999").hexdigest())

    def test_atomic_copy_cleans_up_temp_file_on_replace_error(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            src = tmp / "src.bin"
            dst = tmp / "pub" / "source.bin"
            src.write_bytes(b"new-payload")
            dst.parent.mkdir(parents=True, exist_ok=True)
            dst.write_bytes(b"old-payload-keep")

            with mock.patch("os.replace", side_effect=OSError("disk full")):
                with self.assertRaises(OSError):
                    run_pipeline.atomic_copy_if_changed(src, dst)

            # Original file untouched and no leftover .tmp files
            self.assertEqual(dst.read_bytes(), b"old-payload-keep")
            leftovers = [p for p in dst.parent.iterdir() if p.name.endswith(".tmp")]
            self.assertEqual(leftovers, [])


if __name__ == "__main__":
    unittest.main()
