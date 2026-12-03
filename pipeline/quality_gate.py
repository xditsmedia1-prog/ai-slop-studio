"""Stage 5: Automated Anti-Slop Quality Gate wrapping huashu film_gate.py."""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
from pathlib import Path

GATE_SCRIPT = Path(__file__).resolve().parent / "lib" / "huashu_film_gate.py"


def run_quality_gate(video_path: Path, config: dict, out_dir: Path) -> dict:
    qg = config.get("qualityGate", {})
    if not qg.get("enabled", True):
        return {"skipped": True, "exitCode": 0}

    preset = config.get("visualSystem", {}).get("editorialPreset", "")
    palette = config.get("visualSystem", {}).get("palette", "")
    cmd = [sys.executable, str(GATE_SCRIPT), str(video_path), "--json", "--no-template"]

    # Aubergine palette deliberately uses rich print aubergine (#5B2A86), not AI purple gradient slop.
    if "aubergine" in palette.lower() or "aubergine" in preset.lower():
        cmd += ["--allow-blue-purple", "Deliberate matte Aubergine Cream reference palette selected"]

    proc = subprocess.run(
        cmd,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        env={**os.environ, "PYTHONIOENCODING": "utf-8"},
        check=False,
    )
    report_path = out_dir / "quality_gate_report.json"
    parsed = {"exitCode": proc.returncode, "rawStdout": proc.stdout, "rawStderr": proc.stderr}
    try:
        data = json.loads(proc.stdout)
        parsed = {"exitCode": proc.returncode, "gate": data}
    except Exception:
        pass

    report_path.write_text(json.dumps(parsed, indent=2), encoding="utf-8")
    return parsed


def main() -> None:
    ap = argparse.ArgumentParser(description="Run Anti-Slop Film Gate QA on rendered MP4")
    ap.add_argument("--video", required=True)
    ap.add_argument("--config", default=str(Path(__file__).resolve().parent.parent / "pipeline_config.json"))
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    cfg = json.loads(Path(args.config).read_text(encoding="utf-8"))
    res = run_quality_gate(Path(args.video).resolve(), cfg, Path(args.out).resolve())
    print(json.dumps(res, indent=2))
    sys.exit(int(res.get("exitCode", 0)))


if __name__ == "__main__":
    main()
