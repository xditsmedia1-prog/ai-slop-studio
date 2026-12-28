"""Local no-VLM wrapper around `rea-video decompose` for anti-slop-studio QA & reference dissections.

Runs strictly inside the local `.venv-rea` environment with `--no-vlm` (zero paid API keys),
validates `VIDEO.md`, prints a compact shot-duration and static-hold (`> max_hold`) summary,
and lists exact artifacts (`VIDEO.md`, `video/timeline.md`, `storyboard.jpg`, `audio.png`,
plus any flagged `shots/shot_XXX.jpg`) for direct visual inspection via `read_file`.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

DEFAULT_MAX_HOLD_SECONDS = 3.5
DEFAULT_TIMEOUT_SECONDS = 600


def find_rea_executable(repo_root: Path | None = None) -> Path | None:
    """Locate `rea-video` inside `.venv-rea` first, then fall back to PATH."""
    root = repo_root or Path(__file__).resolve().parent.parent
    candidates = [
        root / ".venv-rea" / "Scripts" / "rea-video.exe",
        root / ".venv-rea" / "bin" / "rea-video",
    ]
    for cand in candidates:
        if cand.is_file():
            return cand
    found = shutil.which("rea-video")
    return Path(found) if found else None


def build_rea_command(
    rea_bin: Path,
    input_mp4: Path,
    out_dir: Path,
    *,
    lang: str = "en",
    ocr_lang: str | None = "en",
    no_ocr: bool = False,
    no_stems: bool = False,
) -> list[str]:
    """Build deterministic local no-VLM `rea-video decompose` command."""
    cmd = [
        str(rea_bin),
        "decompose",
        str(input_mp4),
        "-o",
        str(out_dir),
        "--lang",
        lang,
        "--no-vlm",
        "--no-survey",
    ]
    if no_ocr:
        cmd.append("--no-ocr")
    elif ocr_lang:
        cmd.extend(["--ocr-lang", ocr_lang])
    if no_stems:
        cmd.append("--no-stems")
    return cmd


def _coerce_shot_entry(shot: dict[str, Any], idx: int) -> dict[str, Any] | None:
    start = shot.get("start")
    end = shot.get("end")
    duration = shot.get("duration")
    if start is None and "start_sec" in shot:
        start = shot.get("start_sec")
    if end is None and "end_sec" in shot:
        end = shot.get("end_sec")
    if duration is None and start is not None and end is not None:
        try:
            duration = float(end) - float(start)
        except (TypeError, ValueError):
            duration = None
    try:
        s_val = float(start) if start is not None else 0.0
        e_val = float(end) if end is not None else s_val + float(duration or 0.0)
        d_val = float(duration) if duration is not None else max(0.0, e_val - s_val)
    except (TypeError, ValueError):
        return None
    if d_val <= 0:
        return None
    raw_id = shot.get("id", shot.get("shot_id", idx + 1))
    shot_id = str(raw_id)
    label = str(shot.get("label") or shot.get("type") or shot.get("visual_type") or "")
    contact_sheet = shot.get("contact_sheet") or shot.get("sheet") or ""
    return {
        "id": shot_id,
        "index": idx + 1,
        "start": round(s_val, 3),
        "end": round(e_val, 3),
        "duration": round(d_val, 3),
        "label": label,
        "contact_sheet": str(contact_sheet),
    }


def parse_timeline_fallback(timeline_md: Path) -> list[dict[str, Any]]:
    """Fallback parser extracting `start-end` ranges from `video/timeline.md`."""
    if not timeline_md.is_file():
        return []
    text = timeline_md.read_text(encoding="utf-8", errors="replace")
    shots: list[dict[str, Any]] = []
    # Matches patterns like `0.00–2.40s` or `0.0-2.4`
    pattern = re.compile(r"(\d+(?:\.\d+)?)\s*s?\s*[–—-]\s*(\d+(?:\.\d+)?)\s*s")
    for line in text.splitlines():
        m = pattern.search(line)
        if not m:
            continue
        start, end = float(m.group(1)), float(m.group(2))
        if end > start:
            shots.append(
                {
                    "id": str(len(shots) + 1),
                    "index": len(shots) + 1,
                    "start": round(start, 3),
                    "end": round(end, 3),
                    "duration": round(end - start, 3),
                    "label": "",
                    "contact_sheet": "",
                }
            )
    return shots


def summarize_rea_output(
    out_dir: Path,
    *,
    max_hold: float = DEFAULT_MAX_HOLD_SECONDS,
) -> dict[str, Any]:
    """Validate `VIDEO.md` and summarize shots & static holds (`> max_hold`)."""
    video_md = out_dir / "VIDEO.md"
    if not video_md.is_file() or video_md.stat().st_size == 0:
        raise FileNotFoundError(f"Expected non-empty VIDEO.md in {out_dir}")

    shots: list[dict[str, Any]] = []
    breakdown_path = out_dir / "breakdown.json"
    if breakdown_path.is_file():
        data = json.loads(breakdown_path.read_text(encoding="utf-8"))
        raw_shots = data.get("shots") if isinstance(data, dict) else None
        if isinstance(raw_shots, list):
            for idx, item in enumerate(raw_shots):
                if isinstance(item, dict):
                    parsed = _coerce_shot_entry(item, idx)
                    if parsed:
                        shots.append(parsed)

    if not shots:
        shots = parse_timeline_fallback(out_dir / "video" / "timeline.md")

    durations = [s["duration"] for s in shots]
    total_duration = round(sum(durations), 2) if durations else 0.0
    if shots:
        total_duration = round(max(total_duration, max(s["end"] for s in shots)), 2)

    static_holds: list[dict[str, Any]] = []
    for s in shots:
        if s["duration"] > max_hold:
            flagged = dict(s)
            sheet = s.get("contact_sheet")
            if sheet and not Path(sheet).is_absolute():
                cand = out_dir / sheet
            else:
                cand = out_dir / "shots" / f"shot_{s['index']:03d}.jpg"
            flagged["sheet_path"] = str(cand) if cand.is_file() else ""
            static_holds.append(flagged)

    inspect_files = [
        p
        for p in [
            out_dir / "VIDEO.md",
            out_dir / "video" / "timeline.md",
            out_dir / "storyboard.jpg",
            out_dir / "audio.png",
        ]
        if p.is_file()
    ]
    for h in static_holds:
        if h.get("sheet_path"):
            p = Path(h["sheet_path"])
            if p not in inspect_files:
                inspect_files.append(p)

    return {
        "video_md": str(video_md),
        "total_shots": len(shots),
        "total_duration": total_duration,
        "min_duration": round(min(durations), 2) if durations else 0.0,
        "avg_duration": round(sum(durations) / len(durations), 2) if durations else 0.0,
        "max_duration": round(max(durations), 2) if durations else 0.0,
        "max_hold_threshold": max_hold,
        "static_holds": static_holds,
        "inspect_files": [str(p) for p in inspect_files],
    }


def format_summary(summary: dict[str, Any]) -> str:
    """Format compact CLI summary pointing the agent to exact `read_file` targets."""
    lines = [
        "=== rea-video Local Motion QA Summary ===",
        f"VIDEO.md       : {summary['video_md']}",
        f"Total shots    : {summary['total_shots']}",
        f"Total duration : {summary['total_duration']:.2f}s",
        f"Shot lengths   : min {summary['min_duration']:.2f}s | avg {summary['avg_duration']:.2f}s | max {summary['max_duration']:.2f}s",
        f"Holds > {summary['max_hold_threshold']:.1f}s   : {len(summary['static_holds'])}",
    ]
    for h in summary["static_holds"]:
        extra = f" -> {h['sheet_path']}" if h.get("sheet_path") else ""
        lines.append(
            f"  [HOLD] shot {h['id']}: {h['start']:.2f}s-{h['end']:.2f}s ({h['duration']:.2f}s){extra}"
        )
    lines.append("Inspect via read_file:")
    for path_str in summary["inspect_files"]:
        lines.append(f"  - {path_str}")
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Run local no-VLM `rea-video decompose` and summarize pacing / static holds."
    )
    parser.add_argument("input_mp4", type=Path, help="Path to rendered MP4 or reference video.")
    parser.add_argument("-o", "--out-dir", type=Path, required=True, help="Output directory (keep inside output/<project>/qa/rea/).")
    parser.add_argument("--lang", choices=["en", "zh"], default="en", help="Report language (default: en).")
    parser.add_argument("--ocr-lang", choices=["en", "zh", "ja", "ko"], default="en", help="OCR language (default: en).")
    parser.add_argument("--no-ocr", action="store_true", help="Skip OCR pass.")
    parser.add_argument("--no-stems", action="store_true", help="Skip audio stem separation.")
    parser.add_argument("--max-hold", type=float, default=DEFAULT_MAX_HOLD_SECONDS, help="Static-hold threshold in seconds (default: 3.5).")
    parser.add_argument("--timeout", type=int, default=DEFAULT_TIMEOUT_SECONDS, help="Subprocess timeout in seconds (default: 600).")
    parser.add_argument("--fail-on-static", action="store_true", help="Exit 2 if any shot exceeds --max-hold.")
    args = parser.parse_args(argv)

    input_mp4 = args.input_mp4.resolve()
    if not input_mp4.is_file():
        print(f"ERROR: Input video not found: {input_mp4}", file=sys.stderr)
        return 1

    rea_bin = find_rea_executable()
    if rea_bin is None:
        print(
            "ERROR: `rea-video` executable not found in .venv-rea or PATH.",
            file=sys.stderr,
        )
        return 1

    out_dir = args.out_dir.resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    cmd = build_rea_command(
        rea_bin,
        input_mp4,
        out_dir,
        lang=args.lang,
        ocr_lang=args.ocr_lang,
        no_ocr=args.no_ocr,
        no_stems=args.no_stems,
    )

    env = os.environ.copy()
    env.setdefault("PYTHONIOENCODING", "utf-8")
    env.setdefault("PYTHONUTF8", "1")

    print(f"Running: {' '.join(cmd)}")
    try:
        proc = subprocess.run(
            cmd,
            env=env,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            check=False,
            timeout=args.timeout,
        )
    except subprocess.TimeoutExpired:
        print(f"ERROR: rea-video decompose timed out after {args.timeout}s", file=sys.stderr)
        return 1

    if proc.returncode != 0:
        if proc.stdout:
            print(proc.stdout[-2000:])
        if proc.stderr:
            print(proc.stderr[-2000:], file=sys.stderr)
        print(f"ERROR: rea-video decompose exited {proc.returncode}", file=sys.stderr)
        return proc.returncode or 1

    try:
        summary = summarize_rea_output(out_dir, max_hold=args.max_hold)
    except (FileNotFoundError, json.JSONDecodeError, ValueError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1

    print(format_summary(summary))
    if args.fail_on_static and summary["static_holds"]:
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
