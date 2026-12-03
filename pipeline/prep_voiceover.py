"""Prepare a storyboarded script for ElevenLabs voiceover + Remotion production.

Reuses H:\viral radar's ig-human (humanize.py / detect.py) and ig-reel (hookscore.py)
when available—without duplicating their logic—and emits:
  1. <stem>_voiceover.txt   Clean natural spoken text ready to paste into ElevenLabs web app
  2. <stem>_storyboard.md   Extracted visual, stickman, 3D, B-roll, and SFX cue sheet
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path

VIRAL_RADAR_IG = Path(os.environ.get("VIRAL_RADAR_DIR", r"H:\viral radar\repos\instagram-agent-skill\skills"))
HUMANIZE_PY = VIRAL_RADAR_IG / "ig-human" / "humanize.py"
DETECT_PY = VIRAL_RADAR_IG / "ig-human" / "detect.py"
HOOKSCORE_PY = VIRAL_RADAR_IG / "ig-reel" / "hookscore.py"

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

        for m in TAG_RE.finditer(line):
            tag = m.group(1).strip()
            if not tag.upper().startswith("PAUSE"):
                cues.append({"line": str(line_no), "cue": tag, "context": TAG_RE.sub("", line).strip()})

        # Convert [PAUSE 0.5s] -> ellipsis pause for ElevenLabs web app, strip all visual/SFX tags
        spoken = PAUSE_RE.sub(" ... ", line)
        spoken = TAG_RE.sub("", spoken)
        spoken = re.sub(r"\s+", " ", spoken).strip()
        if spoken:
            voice_lines.append(spoken)

    return "\n\n".join(voice_lines) + "\n", cues


def run_tool(script_path: Path, args: list[str]) -> str | None:
    if not script_path.exists():
        return None
    proc = subprocess.run([sys.executable, str(script_path), *args], capture_output=True, text=True)
    out = (proc.stdout or "").strip()
    err = (proc.stderr or "").strip()
    return out or err or None


def main() -> None:
    ap = argparse.ArgumentParser(description="Clean script via viral-radar humanizer & prep for ElevenLabs")
    ap.add_argument("--script", required=True, help="Input script/storyboard markdown or txt file")
    ap.add_argument("--out-dir", default=None, help="Output directory (defaults to input file's directory)")
    ap.add_argument("--no-humanize", action="store_true", help="Skip H:\\viral radar ig-human pass")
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

    # Run H:\viral radar humanize.py + detect.py on the clean spoken text
    if not args.no_humanize and HUMANIZE_PY.exists():
        run_tool(HUMANIZE_PY, [str(vo_path), "-o", str(vo_path)])
        detect_out = run_tool(DETECT_PY, [str(vo_path)])
        if detect_out:
            print("\n[ig-human score]\n" + detect_out)

    # Score opening hook line via H:\viral radar hookscore.py
    first_line = next((l.strip() for l in vo_path.read_text(encoding="utf-8").splitlines() if l.strip()), "")
    if first_line and HOOKSCORE_PY.exists():
        hook_out = run_tool(HOOKSCORE_PY, ["--hook", first_line])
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
