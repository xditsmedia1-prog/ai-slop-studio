"""Prepare a storyboarded script for voiceover + Remotion production.

Optionally reuses external ig-human (humanize.py / detect.py) and ig-reel
(hookscore.py) skills when configured via VIRAL_RADAR_DIR / EXTERNAL_SKILLS_DIR
or --skills-dir, and emits:
  1. <stem>_voiceover.txt   Clean natural spoken text for voiceover synthesis
  2. <stem>_storyboard.md   Extracted visual, stickman, 3D, B-roll, and SFX cue sheet
"""
from __future__ import annotations

import argparse
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from pipeline.brand_config import get_env_setting  # noqa: E402


def get_skills_dir(cli_dir: str | Path | None = None) -> Path | None:
    """Resolve optional external skills directory from CLI arg, process env, or ``.env``."""
    raw = (
        cli_dir
        or os.environ.get("VIRAL_RADAR_DIR")
        or os.environ.get("VIRAL_RADAR_SKILLS_DIR")
        or os.environ.get("EXTERNAL_SKILLS_DIR")
        or get_env_setting("VIRAL_RADAR_DIR")
        or get_env_setting("VIRAL_RADAR_SKILLS_DIR")
        or get_env_setting("EXTERNAL_SKILLS_DIR")
    )
    if raw:
        return Path(raw)
    return None


def resolve_skill_scripts(cli_dir: str | Path | None = None) -> tuple[Path | None, Path | None, Path | None]:
    """Return (humanize_py, detect_py, hookscore_py) when an external skills dir is available."""
    skills_dir = get_skills_dir(cli_dir)
    if skills_dir is None:
        return None, None, None
    return (
        skills_dir / "ig-human" / "humanize.py",
        skills_dir / "ig-human" / "detect.py",
        skills_dir / "ig-reel" / "hookscore.py",
    )


VIRAL_RADAR_IG = get_skills_dir()
HUMANIZE_PY, DETECT_PY, HOOKSCORE_PY = resolve_skill_scripts()

TAG_RE = re.compile(r"\[([^\[\]]+)\]")
PAUSE_RE = re.compile(r"\[PAUSE(?:\s+([\d.]+)s?)?\]", re.IGNORECASE)


def split_script(raw_text: str) -> tuple[str, list[dict[str, str]]]:
    """Separate spoken narration from inline [CUE: ...] storyboard tags."""
    cues: list[dict[str, str]] = []
    voice_lines: list[str] = []

    for line_no, raw_line in enumerate(raw_text.splitlines(), start=1):
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue

        context = re.sub(r"\s+", " ", TAG_RE.sub("", line)).strip()
        seen_tags: set[str] = set()
        for m in TAG_RE.finditer(line):
            tag = re.sub(r"\s+", " ", m.group(1)).strip()
            if not tag or tag.upper().startswith("PAUSE"):
                continue
            tag_key = tag.casefold()
            if tag_key in seen_tags:
                continue
            seen_tags.add(tag_key)
            cues.append({"line": str(line_no), "cue": tag, "context": context})

        # Convert [PAUSE 0.5s] -> ellipsis pause for voiceover, strip all visual/SFX tags
        spoken = PAUSE_RE.sub(" ... ", line)
        spoken = TAG_RE.sub("", spoken)
        spoken = re.sub(r"\s+", " ", spoken).strip()
        if spoken:
            voice_lines.append(spoken)

    voice_text = ("\n\n".join(voice_lines) + "\n") if voice_lines else ""
    return voice_text, cues


def run_tool(script_path: Path | None, args: list[str]) -> str | None:
    if script_path is None or not script_path.exists():
        return None
    proc = subprocess.run(
        [sys.executable, str(script_path), *args],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=False,
    )
    out = (proc.stdout or "").strip()
    err = (proc.stderr or "").strip()
    if proc.returncode != 0:
        detail = err or out or f"exit code {proc.returncode}"
        raise RuntimeError(f"External skill {script_path.name} failed (exit {proc.returncode}): {detail}")
    return out or err or None


def main() -> None:
    ap = argparse.ArgumentParser(description="Clean script via optional external humanizer & prep for voiceover")
    ap.add_argument("--script", required=True, help="Input script/storyboard markdown or txt file")
    ap.add_argument("--out-dir", default=None, help="Output directory (defaults to input file's directory)")
    ap.add_argument("--skills-dir", default=None, help="Optional external skills dir (or set VIRAL_RADAR_DIR / EXTERNAL_SKILLS_DIR)")
    ap.add_argument("--no-humanize", action="store_true", help="Skip external ig-human pass")
    args = ap.parse_args()

    in_path = Path(args.script).resolve()
    if not in_path.exists():
        raise SystemExit(f"Script not found: {in_path}")

    out_dir = Path(args.out_dir).resolve() if args.out_dir else in_path.parent
    out_dir.mkdir(parents=True, exist_ok=True)
    stem = re.sub(r"_(storyboard|draft)$", "", in_path.stem)

    raw_text = in_path.read_text(encoding="utf-8")
    voice_text, cues = split_script(raw_text)

    vo_path = out_dir / f"{stem}_voiceover.txt"
    vo_path.write_text(voice_text, encoding="utf-8")

    humanize_py, detect_py, hookscore_py = resolve_skill_scripts(args.skills_dir)

    # Run optional humanize.py + detect.py on the clean spoken text
    if not args.no_humanize and humanize_py is not None and humanize_py.exists():
        run_tool(humanize_py, [str(vo_path), "-o", str(vo_path)])
        detect_out = run_tool(detect_py, [str(vo_path)])
        if detect_out:
            print("\n[ig-human score]\n" + detect_out)

    # Score opening hook line via optional hookscore.py
    first_line = next((l.strip() for l in vo_path.read_text(encoding="utf-8").splitlines() if l.strip()), "")
    if first_line and hookscore_py is not None and hookscore_py.exists():
        hook_out = run_tool(hookscore_py, ["--hook", first_line])
        if hook_out:
            print("\n[ig-reel hookscore]\n" + hook_out)

    # Write storyboard table for Remotion + SFX assembly
    sb_path = out_dir / f"{stem}_storyboard.md"
    lines = [f"# Storyboard & Cue Sheet: {stem}", "", f"Voiceover file (paste into ElevenLabs): `{vo_path.name}`", "", "| Line | Visual / Audio Cue | Spoken Line Context |", "| :--- | :--- | :--- |"]
    for c in cues:
        lines.append(f"| {c['line']} | `{c['cue']}` | {c['context']} |")
    sb_path.write_text("\n".join(lines) + "\n", encoding="utf-8")

    print(f"\nPrepared ElevenLabs voiceover -> {vo_path}")
    print(f"Prepared Remotion storyboard  -> {sb_path} ({len(cues)} cue tags)")


if __name__ == "__main__":
    main()
