"""Unit tests for Track 7 preflight clip & timeline validator (pipeline/validate_clips.py)."""
from __future__ import annotations

import io
import json
import struct
import subprocess
import sys
import tempfile
import unittest
import zlib
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path
from unittest import mock

REPO_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO_ROOT / "pipeline"))

import validate_clips  # noqa: E402


def _make_png_bytes(width: int, height: int) -> bytes:
    """Create a minimal valid 1x1-pixel-payload PNG header/image with arbitrary IHDR dimensions."""
    sig = b"\x89PNG\r\n\x1a\n"

    def _chunk(tag: bytes, data: bytes) -> bytes:
        crc = zlib.crc32(tag + data) & 0xFFFFFFFF
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", crc)

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    # Minimal IDAT payload (Pillow only reads IHDR for .size; valid zlib stream keeps decoders happy)
    idat = zlib.compress(b"\x00\x00\x00\x00")
    return sig + _chunk(b"IHDR", ihdr) + _chunk(b"IDAT", idat) + _chunk(b"IEND", b"")


def _ffprobe_result(
    *,
    width: int = 1920,
    height: int = 1080,
    sar: str | None = "1:1",
    field_order: str | None = "progressive",
    duration: float | None = 10.0,
    tags: dict | None = None,
    side_data_list: list | None = None,
) -> subprocess.CompletedProcess[str]:
    stream: dict = {
        "index": 0,
        "codec_type": "video",
        "width": width,
        "height": height,
    }
    if sar is not None:
        stream["sample_aspect_ratio"] = sar
    if field_order is not None:
        stream["field_order"] = field_order
    if duration is not None:
        stream["duration"] = str(duration)
    if tags is not None:
        stream["tags"] = tags
    if side_data_list is not None:
        stream["side_data_list"] = side_data_list

    payload = {
        "streams": [stream],
        "format": {"duration": str(duration)} if duration is not None else {},
    }
    return subprocess.CompletedProcess(
        args=["ffprobe"],
        returncode=0,
        stdout=json.dumps(payload),
        stderr="",
    )


class TestValidateClips(unittest.TestCase):
    def test_valid_hybrid_timeline_16x9_and_9x16(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            assets = root / "assets"
            assets.mkdir()

            still_16x9 = assets / "bg_wide.png"
            still_16x9.write_bytes(_make_png_bytes(1920, 1080))
            vid_16x9 = assets / "action.mp4"
            vid_16x9.write_bytes(b"fake-mp4-16x9")

            timeline_16x9 = {
                "fps": 30,
                "audioDurationSec": 5.0,
                "shots": [
                    {
                        "id": "s1_intro",
                        "kind": "still",
                        "file": "assets/bg_wide.png",
                        "end": 2.5,
                        "scale": "wide",
                        "motion": "fire_embers",
                    },
                    {
                        "id": "s2_clip",
                        "kind": "video",
                        "file": "assets/action.mp4",
                        "end": 5.0,
                        "sourceStart": 1.0,
                        "sourceEnd": 4.0,
                        "scale": "presenter",
                        "callout": "Key Frame",
                    },
                ],
            }

            with mock.patch("subprocess.run", return_value=_ffprobe_result(width=1920, height=1080, duration=6.0)) as run_mock:
                report = validate_clips.validate_timeline(timeline_16x9, asset_root=root)

            self.assertTrue(report["valid"])
            self.assertEqual(report["profile"], "16:9")
            self.assertEqual(report["shotCount"], 2)
            self.assertEqual(report["totalFrames"], 150)
            self.assertEqual(report["shots"][1]["width"], 1920)
            cmd = run_mock.call_args.args[0]
            self.assertEqual(cmd[:7], ["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams"])
            self.assertIn("-select_streams", cmd)

            # 9:16 vertical profile via JSON "profile" field + validate_timeline_file
            still_9x16 = assets / "bg_vert.png"
            still_9x16.write_bytes(_make_png_bytes(1080, 1920))
            vid_9x16 = assets / "vert.mp4"
            vid_9x16.write_bytes(b"fake-mp4-9x16")

            timeline_path = root / "timeline_vert.json"
            timeline_path.write_text(
                json.dumps(
                    {
                        "profile": "9:16",
                        "fps": 30,
                        "audioDurationSec": 4.02,  # within 1 frame (0.0333s) of 4.0
                        "shots": [
                            {"id": "v_still", "kind": "still", "file": "assets/bg_vert.png", "end": 1.5},
                            {
                                "id": "v_clip",
                                "kind": "video",
                                "file": "assets/vert.mp4",
                                "end": 4.0,
                                "sourceStart": 0.0,
                                "sourceEnd": 2.5,
                            },
                        ],
                    }
                ),
                encoding="utf-8",
            )
            with mock.patch("subprocess.run", return_value=_ffprobe_result(width=1080, height=1920, duration=3.0)):
                vert_report = validate_clips.validate_timeline_file(timeline_path)
            self.assertEqual(vert_report["profile"], "9:16")
            self.assertEqual(vert_report["totalFrames"], 120)

    def test_rejects_rotated_video_tags_and_display_matrix(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            clip = root / "rot.mp4"
            clip.write_bytes(b"mp4")
            timeline = {
                "fps": 30,
                "audioDurationSec": 2.0,
                "shots": [
                    {
                        "id": "rot_shot",
                        "kind": "video",
                        "file": "rot.mp4",
                        "end": 2.0,
                        "sourceStart": 0.0,
                        "sourceEnd": 3.0,
                    }
                ],
            }

            with mock.patch("subprocess.run", return_value=_ffprobe_result(tags={"rotate": "90"})):
                with self.assertRaisesRegex(validate_clips.ClipValidationError, "tags.rotate"):
                    validate_clips.validate_timeline(timeline, asset_root=root)

            side_data = [{"side_data_type": "Display Matrix", "rotation": -90}]
            with mock.patch("subprocess.run", return_value=_ffprobe_result(side_data_list=side_data)):
                with self.assertRaisesRegex(validate_clips.ClipValidationError, "Display Matrix"):
                    validate_clips.validate_timeline(timeline, asset_root=root)

    def test_sar_rules_and_unknown_sar_exception(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            clip = root / "sar.mp4"
            clip.write_bytes(b"mp4")
            timeline = {
                "fps": 30,
                "audioDurationSec": 2.0,
                "shots": [
                    {
                        "id": "sar_shot",
                        "kind": "video",
                        "file": "sar.mp4",
                        "end": 2.0,
                        "sourceStart": 0.0,
                        "sourceEnd": 3.0,
                    }
                ],
            }

            # Non-square SAR rejected even at 1920x1080
            with mock.patch("subprocess.run", return_value=_ffprobe_result(width=1920, height=1080, sar="4:3")):
                with self.assertRaisesRegex(validate_clips.ClipValidationError, "SAR 1:1"):
                    validate_clips.validate_timeline(timeline, asset_root=root)

            # Unknown/N/A/0:1 SAR allowed ONLY on exact 1920x1080 (16:9) or 1080x1920 (9:16)
            for sar_val in (None, "N/A", "0:1"):
                with mock.patch("subprocess.run", return_value=_ffprobe_result(width=1920, height=1080, sar=sar_val)):
                    res = validate_clips.validate_timeline(timeline, profile="16:9", asset_root=root)
                    self.assertTrue(res["valid"])

                with mock.patch("subprocess.run", return_value=_ffprobe_result(width=1080, height=1920, sar=sar_val)):
                    res_v = validate_clips.validate_timeline(timeline, profile="9:16", asset_root=root)
                    self.assertTrue(res_v["valid"])

            # Unknown SAR rejected on 1280x720 (16:9) or 720x1280 (9:16)
            with mock.patch("subprocess.run", return_value=_ffprobe_result(width=1280, height=720, sar="N/A")):
                with self.assertRaisesRegex(validate_clips.ClipValidationError, "SAR 1:1"):
                    validate_clips.validate_timeline(timeline, profile="16:9", asset_root=root)

            with mock.patch("subprocess.run", return_value=_ffprobe_result(width=720, height=1280, sar="0:1")):
                with self.assertRaisesRegex(validate_clips.ClipValidationError, "SAR 1:1"):
                    validate_clips.validate_timeline(timeline, profile="9:16", asset_root=root)

    def test_rejects_interlaced_and_aspect_mismatch(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            (root / "clip.mp4").write_bytes(b"mp4")
            timeline = {
                "fps": 30,
                "audioDurationSec": 2.0,
                "shots": [
                    {
                        "id": "v1",
                        "kind": "video",
                        "file": "clip.mp4",
                        "end": 2.0,
                        "sourceStart": 0.0,
                        "sourceEnd": 3.0,
                    }
                ],
            }

            with mock.patch("subprocess.run", return_value=_ffprobe_result(field_order="tt")):
                with self.assertRaisesRegex(validate_clips.ClipValidationError, "interlaced"):
                    validate_clips.validate_timeline(timeline, asset_root=root)

            with mock.patch("subprocess.run", return_value=_ffprobe_result(width=1920, height=1200)):
                with self.assertRaisesRegex(validate_clips.ClipValidationError, "aspect ratio"):
                    validate_clips.validate_timeline(timeline, profile="16:9", asset_root=root)

    def test_rejects_short_source_window_and_freeze_padding(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            (root / "clip.mp4").write_bytes(b"mp4")

            # Needs 3.0s (90 frames @ 30fps), source window only 2.0s [0.5, 2.5]
            short_window_timeline = {
                "fps": 30,
                "audioDurationSec": 3.0,
                "shots": [
                    {
                        "id": "short_win",
                        "kind": "video",
                        "file": "clip.mp4",
                        "end": 3.0,
                        "sourceStart": 0.5,
                        "sourceEnd": 2.5,
                    }
                ],
            }
            with self.assertRaisesRegex(validate_clips.ClipValidationError, "source window"):
                validate_clips.validate_timeline(short_window_timeline, asset_root=root)

            # sourceEnd exceeds probed video duration (4.0s > 3.5s) -> would freeze-pad
            exceeds_probed = {
                "fps": 30,
                "audioDurationSec": 3.0,
                "shots": [
                    {
                        "id": "freeze_pad",
                        "kind": "video",
                        "file": "clip.mp4",
                        "end": 3.0,
                        "sourceStart": 0.0,
                        "sourceEnd": 4.0,
                    }
                ],
            }
            with mock.patch("subprocess.run", return_value=_ffprobe_result(duration=3.5)):
                with self.assertRaisesRegex(validate_clips.ClipValidationError, "probed duration"):
                    validate_clips.validate_timeline(exceeds_probed, asset_root=root)

    def test_rejects_missing_and_undersized_still_and_timeline_gaps(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            missing_timeline = {
                "fps": 30,
                "audioDurationSec": 2.0,
                "shots": [{"id": "s1", "kind": "still", "file": "does_not_exist.png", "end": 2.0}],
            }
            with self.assertRaisesRegex(validate_clips.ClipValidationError, "not found"):
                validate_clips.validate_timeline(missing_timeline, asset_root=root)

            small_png = root / "small.png"
            small_png.write_bytes(_make_png_bytes(640, 360))
            small_timeline = {
                "fps": 30,
                "audioDurationSec": 2.0,
                "shots": [{"id": "s1", "kind": "still", "file": "small.png", "end": 2.0}],
            }
            with self.assertRaisesRegex(validate_clips.ClipValidationError, "below minimum 1280x720"):
                validate_clips.validate_timeline(small_timeline, profile="16:9", asset_root=root)

            valid_png = root / "ok.png"
            valid_png.write_bytes(_make_png_bytes(1280, 720))

            # Non-increasing end timestamp
            overlap_timeline = {
                "fps": 30,
                "audioDurationSec": 3.0,
                "shots": [
                    {"id": "s1", "kind": "still", "file": "ok.png", "end": 2.0},
                    {"id": "s2", "kind": "still", "file": "ok.png", "end": 2.0},
                ],
            }
            with self.assertRaisesRegex(validate_clips.ClipValidationError, "strictly greater"):
                validate_clips.validate_timeline(overlap_timeline, asset_root=root)

            # Final end differs from audioDurationSec by > 1 frame
            mismatch_timeline = {
                "fps": 30,
                "audioDurationSec": 2.5,
                "shots": [{"id": "s1", "kind": "still", "file": "ok.png", "end": 2.0}],
            }
            with self.assertRaisesRegex(validate_clips.ClipValidationError, "audioDurationSec"):
                validate_clips.validate_timeline(mismatch_timeline, asset_root=root)

            # Stdlib PNG dimension reader works directly without Pillow
            self.assertEqual(validate_clips._read_image_dimensions_stdlib(valid_png), (1280, 720))

    def test_cli_exit_codes(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            (root / "bg.png").write_bytes(_make_png_bytes(1280, 720))
            tl = root / "tl.json"
            tl.write_text(
                json.dumps(
                    {
                        "fps": 30,
                        "audioDurationSec": 2.0,
                        "shots": [{"id": "s1", "kind": "still", "file": "bg.png", "end": 2.0}],
                    }
                ),
                encoding="utf-8",
            )

            out = io.StringIO()
            with redirect_stdout(out):
                rc = validate_clips.main([str(tl), "--profile", "16:9", "--json"])
            self.assertEqual(rc, 0)
            parsed = json.loads(out.getvalue())
            self.assertTrue(parsed["valid"])

            err = io.StringIO()
            with redirect_stderr(err):
                bad_rc = validate_clips.main([str(tl), "--profile", "9:16"])
            self.assertEqual(bad_rc, 1)
            self.assertIn("FAILED", err.getvalue())


if __name__ == "__main__":
    unittest.main()
