"""Preflight timeline and media validator for Track 7 Flat-Vector Illustrated Hybrid (Tier 2).

Validates hybrid still+video shot timelines before Remotion rendering so
missing assets, aspect-ratio mismatches, interlaced streams, rotation/Display
Matrix metadata, non-square SAR, timeline gaps, and short source windows fail
fast instead of producing silent freeze-padding or warped renders.
"""
from __future__ import annotations

import argparse
import json
import math
import struct
import subprocess
import sys
from pathlib import Path
from typing import Any

SUPPORTED_PROFILES: dict[str, dict[str, tuple[int, int]]] = {
    "16:9": {
        "ratio": (16, 9),
        "exact_unsized_sar_dims": (1920, 1080),
        "min_still_dims": (1280, 720),
    },
    "9:16": {
        "ratio": (9, 16),
        "exact_unsized_sar_dims": (1080, 1920),
        "min_still_dims": (720, 1280),
    },
}

INTERLACED_FIELD_ORDERS = frozenset({"tt", "bb", "tb", "bt"})
UNKNOWN_SAR_VALUES = frozenset({"", "n/a", "0:1", "0:0", "unknown", "none"})


class ClipValidationError(ValueError):
    """Raised when a shot timeline or referenced media asset fails validation."""


def _as_finite_float(value: Any, label: str) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ClipValidationError(f"{label} must be a finite number, got {value!r}")
    num = float(value)
    if not math.isfinite(num):
        raise ClipValidationError(f"{label} must be finite, got {value!r}")
    return num


def _resolve_profile(timeline: dict[str, Any], profile: str | None) -> str:
    candidate = profile if profile is not None else timeline.get("profile")
    if candidate is None:
        return "16:9"
    if not isinstance(candidate, str) or candidate not in SUPPORTED_PROFILES:
        raise ClipValidationError(
            f"Unsupported profile {candidate!r}; expected one of {sorted(SUPPORTED_PROFILES)}"
        )
    return candidate


def _resolve_media_path(file_ref: Any, asset_root: Path, shot_id: str) -> Path:
    if not isinstance(file_ref, str) or not file_ref.strip():
        raise ClipValidationError(f"Shot {shot_id!r} requires a non-empty 'file' path")
    raw = Path(file_ref)
    if raw.is_absolute():
        return raw.resolve()
    return (asset_root / raw).resolve()


def _probe_with_ffprobe(media_path: Path, select_video: bool = True) -> dict[str, Any]:
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-print_format",
        "json",
        "-show_format",
        "-show_streams",
    ]
    if select_video:
        cmd.extend(["-select_streams", "v:0"])
    cmd.append(str(media_path))

    try:
        proc = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            check=False,
            timeout=30,
        )
    except FileNotFoundError as exc:
        raise ClipValidationError(
            f"ffprobe is required to validate {media_path}, but was not found on PATH"
        ) from exc
    except subprocess.TimeoutExpired as exc:
        raise ClipValidationError(f"ffprobe timed out probing {media_path}") from exc

    if proc.returncode != 0:
        detail = (proc.stderr or proc.stdout or "").strip() or f"exit code {proc.returncode}"
        raise ClipValidationError(f"ffprobe failed for {media_path}: {detail}")

    try:
        payload = json.loads(proc.stdout)
    except json.JSONDecodeError as exc:
        raise ClipValidationError(f"ffprobe returned invalid JSON for {media_path}: {exc}") from exc

    if not isinstance(payload, dict):
        raise ClipValidationError(f"ffprobe output must be a JSON object for {media_path}")
    return payload


def _parse_optional_positive_duration(raw: Any) -> float | None:
    if raw is None:
        return None
    if isinstance(raw, str) and raw.strip().upper() in {"", "N/A", "NONE"}:
        return None
    try:
        val = float(raw)
    except (TypeError, ValueError):
        return None
    if not math.isfinite(val) or val <= 0.0:
        return None
    return val


def _extract_rotation_degrees(stream: dict[str, Any], media_path: Path, shot_id: str) -> None:
    tags = stream.get("tags")
    if isinstance(tags, dict):
        for key, value in tags.items():
            if str(key).lower() == "rotate" and value is not None and str(value).strip() != "":
                try:
                    rot = float(value)
                except (TypeError, ValueError) as exc:
                    raise ClipValidationError(
                        f"Shot {shot_id!r} ({media_path}) has unparseable tags.rotate={value!r}"
                    ) from exc
                if not math.isfinite(rot) or abs(rot) > 1e-6:
                    raise ClipValidationError(
                        f"Shot {shot_id!r} ({media_path}) has non-zero rotation metadata tags.rotate={value!r}"
                    )

    side_data = stream.get("side_data_list")
    if isinstance(side_data, list):
        for entry in side_data:
            if not isinstance(entry, dict):
                continue
            sd_type = str(entry.get("side_data_type", "")).lower()
            if "display matrix" in sd_type and "rotation" in entry:
                raw_rot = entry.get("rotation")
                if raw_rot is not None and str(raw_rot).strip() != "":
                    try:
                        rot = float(raw_rot)
                    except (TypeError, ValueError) as exc:
                        raise ClipValidationError(
                            f"Shot {shot_id!r} ({media_path}) has unparseable Display Matrix rotation={raw_rot!r}"
                        ) from exc
                    if not math.isfinite(rot) or abs(rot) > 1e-6:
                        raise ClipValidationError(
                            f"Shot {shot_id!r} ({media_path}) has non-zero Display Matrix rotation={raw_rot!r}"
                        )


def _validate_video_shot(
    shot: dict[str, Any],
    shot_id: str,
    media_path: Path,
    profile: str,
    fps: float,
    required_frames: int,
) -> dict[str, Any]:
    if not media_path.exists() or not media_path.is_file():
        raise ClipValidationError(f"Video shot {shot_id!r} file not found: {media_path}")

    if shot.get("sourceStart") is None or shot.get("sourceEnd") is None:
        raise ClipValidationError(
            f"Video shot {shot_id!r} requires numeric 'sourceStart' and 'sourceEnd'"
        )
    source_start = _as_finite_float(shot["sourceStart"], f"shot {shot_id!r} sourceStart")
    source_end = _as_finite_float(shot["sourceEnd"], f"shot {shot_id!r} sourceEnd")

    if source_start < 0.0:
        raise ClipValidationError(
            f"Video shot {shot_id!r} sourceStart must be >= 0, got {source_start}"
        )
    if source_end <= source_start:
        raise ClipValidationError(
            f"Video shot {shot_id!r} sourceEnd ({source_end}) must be > sourceStart ({source_start})"
        )
    needed_window = required_frames / fps
    if source_start + needed_window > source_end + 1e-6:
        raise ClipValidationError(
            f"Video shot {shot_id!r} source window [{source_start}, {source_end}] is too short "
            f"for {required_frames} frames at {fps} fps (needs {needed_window:.6f}s)"
        )

    probe = _probe_with_ffprobe(media_path, select_video=True)
    streams = probe.get("streams")
    if not isinstance(streams, list) or not streams or not isinstance(streams[0], dict):
        raise ClipValidationError(f"Video shot {shot_id!r} ({media_path}) has no video stream")

    stream = streams[0]
    fmt = probe.get("format") if isinstance(probe.get("format"), dict) else {}

    try:
        width = int(stream["width"])
        height = int(stream["height"])
    except (KeyError, TypeError, ValueError) as exc:
        raise ClipValidationError(
            f"Video shot {shot_id!r} ({media_path}) missing valid width/height"
        ) from exc

    if width <= 0 or height <= 0:
        raise ClipValidationError(
            f"Video shot {shot_id!r} ({media_path}) has invalid dimensions {width}x{height}"
        )

    ratio_w, ratio_h = SUPPORTED_PROFILES[profile]["ratio"]
    if width * ratio_h != height * ratio_w:
        raise ClipValidationError(
            f"Video shot {shot_id!r} ({media_path}) dimensions {width}x{height} do not match "
            f"exact {profile} aspect ratio"
        )

    field_order = stream.get("field_order")
    if isinstance(field_order, str) and field_order.strip().lower() in INTERLACED_FIELD_ORDERS:
        raise ClipValidationError(
            f"Video shot {shot_id!r} ({media_path}) is interlaced (field_order={field_order!r}); "
            "progressive frames required"
        )

    _extract_rotation_degrees(stream, media_path, shot_id)

    sar_raw = stream.get("sample_aspect_ratio")
    sar_str = "" if sar_raw is None else str(sar_raw).strip()
    if sar_str != "1:1":
        expected_dims = SUPPORTED_PROFILES[profile]["exact_unsized_sar_dims"]
        if sar_str.lower() in UNKNOWN_SAR_VALUES and (width, height) == expected_dims:
            pass
        else:
            raise ClipValidationError(
                f"Video shot {shot_id!r} ({media_path}) requires SAR 1:1 (got {sar_raw!r} at {width}x{height})"
            )

    durations = [
        d
        for d in (
            _parse_optional_positive_duration(stream.get("duration")),
            _parse_optional_positive_duration(fmt.get("duration")),
        )
        if d is not None
    ]
    probed_duration = min(durations) if durations else None
    if probed_duration is not None and source_end > probed_duration + 1e-3:
        raise ClipValidationError(
            f"Video shot {shot_id!r} ({media_path}) sourceEnd ({source_end}s) exceeds "
            f"probed duration ({probed_duration}s); freeze padding disallowed"
        )

    return {
        "width": width,
        "height": height,
        "sar": sar_str or "unknown",
        "sourceStart": source_start,
        "sourceEnd": source_end,
        "probedDurationSec": probed_duration,
    }


def _read_image_dimensions_stdlib(media_path: Path) -> tuple[int, int] | None:
    """Lightweight header parser for PNG, GIF, BMP, and JPEG when Pillow is unavailable."""
    with open(media_path, "rb") as fh:
        head = fh.read(32)
        if len(head) >= 24 and head[:8] == b"\x89PNG\r\n\x1a\n" and head[12:16] == b"IHDR":
            w, h = struct.unpack(">II", head[16:24])
            return (w, h)
        if len(head) >= 10 and head[:6] in (b"GIF87a", b"GIF89a"):
            w, h = struct.unpack("<HH", head[6:10])
            return (w, h)
        if len(head) >= 26 and head[:2] == b"BM":
            dib_size = struct.unpack("<I", head[14:18])[0]
            if dib_size >= 12:
                w, h = struct.unpack("<ii", head[18:26])
                return (abs(w), abs(h))
        if len(head) >= 2 and head[:2] == b"\xff\xd8":
            fh.seek(2)
            while True:
                marker_prefix = fh.read(1)
                if not marker_prefix:
                    break
                if marker_prefix != b"\xff":
                    continue
                marker = fh.read(1)
                while marker == b"\xff":
                    marker = fh.read(1)
                if not marker or marker in (b"\xd8", b"\xd9"):
                    break
                marker_byte = marker[0]
                if 0xD0 <= marker_byte <= 0xD7 or marker_byte == 0x01:
                    continue
                seg_len_bytes = fh.read(2)
                if len(seg_len_bytes) < 2:
                    break
                seg_len = struct.unpack(">H", seg_len_bytes)[0]
                if seg_len < 2:
                    break
                if marker_byte in {
                    0xC0, 0xC1, 0xC2, 0xC3,
                    0xC5, 0xC6, 0xC7,
                    0xC9, 0xCA, 0xCB,
                    0xCD, 0xCE, 0xCF,
                }:
                    sof = fh.read(5)
                    if len(sof) == 5:
                        h, w = struct.unpack(">HH", sof[1:5])
                        return (w, h)
                    break
                fh.seek(seg_len - 2, 1)
    return None


def _read_still_dimensions(media_path: Path, shot_id: str) -> tuple[int, int]:
    try:
        from PIL import Image  # type: ignore import-not-found
    except ImportError:
        Image = None

    if Image is not None:
        try:
            with Image.open(media_path) as img:
                width, height = img.size
            if width > 0 and height > 0:
                return int(width), int(height)
        except Exception as exc:
            raise ClipValidationError(
                f"Still shot {shot_id!r} ({media_path}) is unreadable or not a valid image: {exc}"
            ) from exc

    dims = _read_image_dimensions_stdlib(media_path)
    if dims is not None and dims[0] > 0 and dims[1] > 0:
        return dims

    probe = _probe_with_ffprobe(media_path, select_video=True)
    streams = probe.get("streams")
    if isinstance(streams, list) and streams and isinstance(streams[0], dict):
        try:
            width = int(streams[0]["width"])
            height = int(streams[0]["height"])
            if width > 0 and height > 0:
                return width, height
        except (KeyError, TypeError, ValueError):
            pass

    raise ClipValidationError(
        f"Still shot {shot_id!r} ({media_path}) could not determine readable image dimensions"
    )


def _validate_still_shot(media_path: Path, shot_id: str, profile: str) -> dict[str, Any]:
    if not media_path.exists() or not media_path.is_file():
        raise ClipValidationError(f"Still shot {shot_id!r} file not found: {media_path}")

    width, height = _read_still_dimensions(media_path, shot_id)
    min_w, min_h = SUPPORTED_PROFILES[profile]["min_still_dims"]
    if width < min_w or height < min_h:
        raise ClipValidationError(
            f"Still shot {shot_id!r} ({media_path}) dimensions {width}x{height} are below "
            f"minimum {min_w}x{min_h} for {profile}"
        )
    return {"width": width, "height": height}


def validate_timeline(
    timeline: dict[str, Any],
    *,
    profile: str | None = None,
    asset_root: str | Path | None = None,
) -> dict[str, Any]:
    """Validate a parsed hybrid shot timeline dict and return a normalized summary."""
    if not isinstance(timeline, dict):
        raise ClipValidationError("Timeline root must be a JSON object")

    resolved_profile = _resolve_profile(timeline, profile)
    root_path = Path(asset_root).resolve() if asset_root is not None else Path.cwd().resolve()

    if "fps" not in timeline:
        raise ClipValidationError("Timeline missing required 'fps' field")
    fps = _as_finite_float(timeline["fps"], "fps")
    if fps <= 0.0:
        raise ClipValidationError(f"fps must be > 0, got {fps}")

    if "audioDurationSec" not in timeline:
        raise ClipValidationError("Timeline missing required 'audioDurationSec' field")
    audio_duration_sec = _as_finite_float(timeline["audioDurationSec"], "audioDurationSec")
    if audio_duration_sec <= 0.0:
        raise ClipValidationError(f"audioDurationSec must be > 0, got {audio_duration_sec}")

    shots = timeline.get("shots")
    if not isinstance(shots, list) or not shots:
        raise ClipValidationError("Timeline 'shots' must be a non-empty list")

    prev_end = 0.0
    total_frames = 0
    seen_ids: set[str] = set()
    validated_shots: list[dict[str, Any]] = []

    for idx, shot in enumerate(shots):
        if not isinstance(shot, dict):
            raise ClipValidationError(f"Shot at index {idx} must be an object")

        shot_id = shot.get("id")
        if not isinstance(shot_id, str) or not shot_id.strip():
            raise ClipValidationError(f"Shot at index {idx} requires a non-empty string 'id'")
        if shot_id in seen_ids:
            raise ClipValidationError(f"Duplicate shot id {shot_id!r}")
        seen_ids.add(shot_id)

        kind = shot.get("kind")
        if kind not in ("still", "video"):
            raise ClipValidationError(
                f"Shot {shot_id!r} has invalid kind {kind!r}; expected 'still' or 'video'"
            )

        if "end" not in shot:
            raise ClipValidationError(f"Shot {shot_id!r} missing required 'end' timestamp")
        end_sec = _as_finite_float(shot["end"], f"shot {shot_id!r} end")
        if end_sec <= prev_end:
            raise ClipValidationError(
                f"Shot {shot_id!r} end ({end_sec}) must be strictly greater than previous end ({prev_end})"
            )

        required_frames = round((end_sec - prev_end) * fps)
        if required_frames <= 0:
            raise ClipValidationError(
                f"Shot {shot_id!r} duration ({end_sec - prev_end:.6f}s) rounds to {required_frames} frames at {fps} fps"
            )

        media_path = _resolve_media_path(shot.get("file"), root_path, shot_id)
        if kind == "video":
            media_meta = _validate_video_shot(
                shot, shot_id, media_path, resolved_profile, fps, required_frames
            )
        else:
            media_meta = _validate_still_shot(media_path, shot_id, resolved_profile)

        entry: dict[str, Any] = {
            "id": shot_id,
            "kind": kind,
            "file": str(media_path),
            "start": prev_end,
            "end": end_sec,
            "durationSec": round(end_sec - prev_end, 6),
            "requiredFrames": required_frames,
            **media_meta,
        }
        for opt_key in ("scale", "motion", "callout"):
            if opt_key in shot and shot[opt_key] is not None:
                entry[opt_key] = shot[opt_key]

        validated_shots.append(entry)
        prev_end = end_sec
        total_frames += required_frames

    frame_tol = 1.0 / fps + 1e-9
    if abs(prev_end - audio_duration_sec) > frame_tol:
        raise ClipValidationError(
            f"Final shot end ({prev_end:.6f}s) differs from audioDurationSec ({audio_duration_sec:.6f}s) "
            f"by more than 1 frame ({1.0 / fps:.6f}s)"
        )

    return {
        "valid": True,
        "profile": resolved_profile,
        "fps": fps,
        "audioDurationSec": audio_duration_sec,
        "timelineEndSec": round(prev_end, 6),
        "totalFrames": total_frames,
        "shotCount": len(validated_shots),
        "shots": validated_shots,
    }


def validate_timeline_file(
    timeline_path: str | Path,
    *,
    profile: str | None = None,
    asset_root: str | Path | None = None,
) -> dict[str, Any]:
    """Load a timeline JSON file and validate all shots and referenced media clips."""
    path = Path(timeline_path).resolve()
    if not path.exists() or not path.is_file():
        raise ClipValidationError(f"Timeline file not found: {path}")

    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise ClipValidationError(f"Failed to read timeline JSON {path}: {exc}") from exc

    resolved_root = Path(asset_root).resolve() if asset_root is not None else path.parent
    return validate_timeline(data, profile=profile, asset_root=resolved_root)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Validate Track 7 hybrid still+video shot timelines before Remotion render."
    )
    parser.add_argument("timeline", help="Path to shot timeline JSON file")
    parser.add_argument(
        "--profile",
        choices=sorted(SUPPORTED_PROFILES),
        default=None,
        help="Target aspect profile (overrides timeline JSON 'profile'; defaults to 16:9)",
    )
    parser.add_argument(
        "--asset-root",
        default=None,
        help="Base directory for resolving relative shot 'file' paths (defaults to timeline directory)",
    )
    parser.add_argument(
        "--json",
        action="store_true",
        help="Print full JSON validation report on success",
    )
    args = parser.parse_args(argv)

    try:
        report = validate_timeline_file(
            args.timeline,
            profile=args.profile,
            asset_root=args.asset_root,
        )
    except ClipValidationError as exc:
        print(f"[validate_clips] FAILED: {exc}", file=sys.stderr)
        return 1

    if args.json:
        print(json.dumps(report, indent=2))
    else:
        print(
            f"[validate_clips] OK: {report['shotCount']} shots "
            f"({report['profile']} @ {report['fps']}fps, "
            f"{report['timelineEndSec']}s / {report['totalFrames']} frames)"
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
