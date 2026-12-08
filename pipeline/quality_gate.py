"""Stage 5: Automated Anti-Slop Quality Gate wrapping huashu film_gate.py."""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any

GATE_SCRIPT = Path(__file__).resolve().parent / "lib" / "huashu_film_gate.py"


def _atomic_write_json(path: Path, payload: Any) -> None:
    """Write JSON atomically via temp file in destination directory + os.replace."""
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(payload, indent=2)
    fd, tmp_name = tempfile.mkstemp(dir=path.parent, prefix=f".{path.name}.", suffix=".tmp")
    tmp_path = Path(tmp_name)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            fh.write(text)
            fh.flush()
            os.fsync(fh.fileno())
        os.replace(tmp_path, path)
    except BaseException:
        tmp_path.unlink(missing_ok=True)
        raise


def build_gate_command(video_path: Path, config: dict[str, Any]) -> list[str]:
    """Build huashu_film_gate.py CLI command with forwarded qualityGate thresholds."""
    qg = config.get("qualityGate", {})
    preset = config.get("visualSystem", {}).get("editorialPreset", "")
    palette = config.get("visualSystem", {}).get("palette", "")
    cmd = [sys.executable, str(GATE_SCRIPT), str(video_path), "--json", "--no-template"]

    if qg.get("minFastMotionRatio") is not None:
        cmd += ["--min-fast-motion", str(qg["minFastMotionRatio"])]
    if qg.get("maxBlankRunSec") is not None:
        cmd += ["--max-blank-run", str(qg["maxBlankRunSec"])]
    if qg.get("maxSlopBluePurpleShare") is not None:
        cmd += ["--max-blue-purple", str(qg["maxSlopBluePurpleShare"])]

    # Aubergine palette deliberately uses rich print aubergine (#5B2A86), not AI purple gradient slop.
    if "aubergine" in palette.lower() or "aubergine" in preset.lower():
        cmd += ["--allow-blue-purple", "Deliberate matte Aubergine Cream reference palette selected"]
    return cmd


def _resolve_verdict(returncode: int, gate_data: dict[str, Any] | None) -> str:
    if returncode == 2:
        return "RED"
    if returncode != 0:
        return "ERROR"
    if not isinstance(gate_data, dict):
        return "ERROR"
    gl = str(gate_data.get("gate_light", "")).lower()
    if gl == "red" or str(gate_data.get("verdict", "")).lower() == "red":
        return "RED"
    if gl == "yellow":
        return "YELLOW"
    if gl == "green":
        return "GREEN"
    return "GREEN" if str(gate_data.get("verdict", "")).lower() == "pass" else "ERROR"


def run_quality_gate(video_path: Path, config: dict[str, Any], out_dir: Path) -> dict[str, Any]:
    """Execute Huashu Film Gate QA and persist quality_gate_report.json atomically."""
    out_dir.mkdir(parents=True, exist_ok=True)
    report_path = out_dir / "quality_gate_report.json"
    qg = config.get("qualityGate", {})
    if not qg.get("enabled", True):
        skipped_payload: dict[str, Any] = {
            "skipped": True,
            "exitCode": 0,
            "verdict": "SKIPPED",
        }
        _atomic_write_json(report_path, skipped_payload)
        return skipped_payload

    cmd = build_gate_command(video_path, config)
    proc = subprocess.run(
        cmd,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        env={**os.environ, "PYTHONIOENCODING": "utf-8"},
        check=False,
    )

    gate_data: dict[str, Any] | None = None
    try:
        loaded = json.loads(proc.stdout)
        if isinstance(loaded, dict):
            gate_data = loaded
    except Exception:
        gate_data = None

    verdict = _resolve_verdict(proc.returncode, gate_data)
    if gate_data is not None:
        parsed: dict[str, Any] = {
            "exitCode": proc.returncode,
            "verdict": verdict,
            "gate": gate_data,
        }
    else:
        parsed = {
            "exitCode": proc.returncode,
            "verdict": verdict,
            "rawStdout": proc.stdout,
            "rawStderr": proc.stderr,
        }

    _atomic_write_json(report_path, parsed)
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
