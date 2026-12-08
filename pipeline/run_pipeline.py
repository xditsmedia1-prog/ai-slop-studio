"""Master end-to-end runner wiring talking-head analysis, optional 2.5D segmentation,
Remotion + Anidoodle + GSAP rendering, CC0 SFX audio mastering, and Huashu Film Gate QA.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from typing import Any

STUDIO_ROOT = Path(__file__).resolve().parent.parent
PIPELINE_DIR = Path(__file__).resolve().parent
REMOTION_DIR = STUDIO_ROOT / "remotion-engine"

PIPELINE_STAGES = (
    "analysis",
    "segmentation",
    "render",
    "audio_master",
    "quality_gate",
    "contact_sheet",
)

DEFAULT_DELIVERY_PRESETS: dict[str, dict[str, float]] = {
    "youtube_longform": {"targetLufs": -14.0, "truePeakLimit": -1.0},
    "reels_shortform": {"targetLufs": -14.0, "truePeakLimit": -1.0},
    "broadcast_safe": {"targetLufs": -16.0, "truePeakLimit": -2.0},
}


def sha256_file(path: Path, chunk_size: int = 1024 * 1024) -> str:
    """Compute SHA-256 hex digest of a file in bounded streaming chunks."""
    digest = hashlib.sha256()
    with open(path, "rb") as fh:
        while True:
            chunk = fh.read(chunk_size)
            if not chunk:
                break
            digest.update(chunk)
    return digest.hexdigest()


def atomic_copy_if_changed(src: Path, dst: Path) -> bool:
    """Copy src to dst atomically via temp file + os.replace only if content SHA-256 differs."""
    dst.parent.mkdir(parents=True, exist_ok=True)
    if dst.exists() and dst.stat().st_size == src.stat().st_size:
        if sha256_file(dst) == sha256_file(src):
            return False

    fd, tmp_name = tempfile.mkstemp(dir=dst.parent, prefix=f".{dst.name}.", suffix=".tmp")
    tmp_path = Path(tmp_name)
    try:
        with os.fdopen(fd, "wb") as out_fh, open(src, "rb") as in_fh:
            shutil.copyfileobj(in_fh, out_fh, length=1024 * 1024)
            out_fh.flush()
            os.fsync(out_fh.fileno())
        shutil.copystat(src, tmp_path)
        os.replace(tmp_path, dst)
        return True
    except BaseException:
        tmp_path.unlink(missing_ok=True)
        raise


def atomic_write_json(path: Path, payload: Any) -> None:
    """Persist JSON atomically via temp file in target directory + os.replace."""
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


def has_valid_timeline_props(path: Path | None) -> bool:
    """Return True only if path is a readable JSON dict with non-empty 'shots' or 'acts'."""
    if path is None or not path.exists():
        return False
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return False
    if not isinstance(data, dict):
        return False
    return bool(data.get("shots")) or bool(data.get("acts"))


def resolve_audio_settings(cfg: dict[str, Any], cli_music: str | None = None) -> dict[str, Any]:
    """Resolve active audio settings and delivery preset from pipeline_config.json."""
    audio_cfg = cfg.get("audio", {})
    presets = dict(DEFAULT_DELIVERY_PRESETS)
    cfg_presets = audio_cfg.get("deliveryPresets")
    if isinstance(cfg_presets, dict):
        for k, v in cfg_presets.items():
            if isinstance(v, dict):
                presets[k] = v

    preset_name = audio_cfg.get("deliveryPreset")
    active_preset = presets.get(preset_name) if isinstance(preset_name, str) else None

    target_lufs = float(
        active_preset["targetLufs"]
        if active_preset and active_preset.get("targetLufs") is not None
        else audio_cfg.get("targetLufs", -14.0)
    )
    true_peak = float(
        active_preset["truePeakLimit"]
        if active_preset and active_preset.get("truePeakLimit") is not None
        else audio_cfg.get("truePeakLimit", -1.0)
    )
    return {
        "deliveryPreset": preset_name,
        "targetLufs": target_lufs,
        "truePeakLimit": true_peak,
        "musicDuckDb": float(audio_cfg.get("musicDuckDb", -14.0)),
        "beatSync": bool(audio_cfg.get("beatSync", True)),
        "enableSfx": bool(audio_cfg.get("enableSfx", True)),
        "sfxKit": str(audio_cfg.get("sfxKit", "kit") or "kit"),
        "musicPath": cli_music or audio_cfg.get("musicPath"),
    }


def build_audio_master_command(
    raw_render: Path,
    video_path: Path,
    cues_path: Path,
    master_mp4: Path,
    audio_settings: dict[str, Any],
    timeline_props: Path | None = None,
) -> list[str]:
    """Build audio_master.py CLI command with all configured flags wired."""
    cmd = [
        sys.executable,
        str(PIPELINE_DIR / "audio_master.py"),
        "--video", str(raw_render),
        "--voice-source", str(video_path),
        "--cues", str(cues_path),
        "--out", str(master_mp4),
        "--target-lufs", str(audio_settings["targetLufs"]),
        "--true-peak", str(audio_settings["truePeakLimit"]),
        "--music-duck-db", str(audio_settings["musicDuckDb"]),
        "--sfx-kit", str(audio_settings["sfxKit"]),
        "--beat-sync" if audio_settings["beatSync"] else "--no-beat-sync",
    ]
    if audio_settings.get("musicPath"):
        cmd += ["--music", str(audio_settings["musicPath"])]
    if not audio_settings.get("enableSfx", True):
        cmd.append("--no-sfx")
    if timeline_props is not None and has_valid_timeline_props(timeline_props):
        cmd += ["--props", str(timeline_props)]
    return cmd


class PipelineStatusTracker:
    """Tracks per-stage execution and writes pipeline_status.json atomically."""

    def __init__(self, out_dir: Path) -> None:
        self.out_dir = out_dir
        self.status_path = out_dir / "pipeline_status.json"
        self.started_at = time.monotonic()
        self.outputs: dict[str, str] = {}
        self.quality_gate_verdict: str | None = None
        self.stages: dict[str, dict[str, Any]] = {
            stage: {
                "stage": stage,
                "status": "SKIPPED",
                "returncode": None,
                "error": None,
                "outputs": {},
                "durationSec": 0.0,
            }
            for stage in PIPELINE_STAGES
        }

    def record_stage(
        self,
        stage: str,
        status: str,
        returncode: int | None = 0,
        error: str | None = None,
        outputs: dict[str, str] | None = None,
        duration_sec: float = 0.0,
        quality_gate_verdict: str | None = None,
    ) -> None:
        if outputs:
            self.outputs.update(outputs)
        if quality_gate_verdict is not None:
            self.quality_gate_verdict = quality_gate_verdict
        entry: dict[str, Any] = {
            "stage": stage,
            "status": status,
            "returncode": returncode,
            "error": error,
            "outputs": dict(outputs or {}),
            "durationSec": round(duration_sec, 3),
        }
        if stage == "quality_gate" or quality_gate_verdict is not None:
            entry["qualityGateVerdict"] = self.quality_gate_verdict
        self.stages[stage] = entry
        self.flush(
            stage=stage,
            overall_status=status if status == "FAIL" else self._compute_overall_status(),
            returncode=returncode if returncode is not None else 0,
            error=error,
        )

    def _compute_overall_status(self) -> str:
        statuses = [s["status"] for s in self.stages.values()]
        if "FAIL" in statuses:
            return "FAIL"
        if "WARNING" in statuses:
            return "WARNING"
        if any(st == "PASS" for st in statuses):
            return "PASS"
        return "SKIPPED"

    def finalize(self, last_stage: str, returncode: int, error: str | None = None) -> dict[str, Any]:
        overall = "FAIL" if returncode != 0 else self._compute_overall_status()
        return self.flush(
            stage=last_stage,
            overall_status=overall,
            returncode=returncode,
            error=error,
        )

    def flush(
        self,
        stage: str,
        overall_status: str,
        returncode: int,
        error: str | None = None,
    ) -> dict[str, Any]:
        payload = {
            "stage": stage,
            "status": overall_status,
            "returncode": returncode,
            "error": error,
            "outputs": dict(self.outputs),
            "durationSec": round(time.monotonic() - self.started_at, 3),
            "qualityGateVerdict": self.quality_gate_verdict,
            "stages": self.stages,
        }
        atomic_write_json(self.status_path, payload)
        return payload


def _read_quality_gate_report(out_dir: Path) -> dict[str, Any]:
    report_path = out_dir / "quality_gate_report.json"
    if not report_path.exists():
        return {}
    try:
        data = json.loads(report_path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except Exception:
        return {}


def _resolve_qa_outcome(returncode: int, report: dict[str, Any]) -> tuple[str, str, str | None]:
    """Return (stage_status, qualityGateVerdict, error_msg) from quality_gate exit code & report."""
    if report.get("skipped") is True and returncode == 0:
        return "SKIPPED", "SKIPPED", None
    if returncode == 2 or str(report.get("verdict", "")).upper() == "RED":
        return "FAIL", "RED", "Quality gate rejected video (red verdict)"
    if returncode != 0:
        return "FAIL", "ERROR", f"quality_gate.py exited with code {returncode}"

    gate = report.get("gate") if isinstance(report.get("gate"), dict) else {}
    gate_light = str(gate.get("gate_light", "")).lower()
    verdict = str(report.get("verdict", "")).upper()
    if gate_light == "yellow" or verdict == "YELLOW":
        return "WARNING", "YELLOW", None
    if gate_light == "red":
        return "FAIL", "RED", "Quality gate rejected video (red verdict)"
    return "PASS", "GREEN", None


def run_pipeline(args: argparse.Namespace) -> int:
    video_path = Path(args.video).resolve()
    cfg_path = Path(args.config).resolve()
    cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
    proj_name = Path(args.out).name if args.out else video_path.stem
    out_dir = Path(args.out).resolve() if args.out else (STUDIO_ROOT / "output" / proj_name)
    out_dir.mkdir(parents=True, exist_ok=True)

    tracker = PipelineStatusTracker(out_dir)

    # 1. Stage 1: Talking-head analysis
    t0 = time.monotonic()
    an_cmd = [
        sys.executable, str(PIPELINE_DIR / "analyze_talking_head.py"),
        "--video", str(video_path),
        "--config", str(cfg_path),
        "--out", str(out_dir),
    ]
    if args.transcript:
        an_cmd += ["--transcript", str(Path(args.transcript).resolve())]

    an_proc = subprocess.run(an_cmd, check=False)
    if an_proc.returncode != 0:
        err = f"Stage 'analysis' failed with exit code {an_proc.returncode}"
        tracker.record_stage("analysis", "FAIL", returncode=an_proc.returncode, error=err, duration_sec=time.monotonic() - t0)
        tracker.finalize("analysis", an_proc.returncode, error=err)
        print(f"PIPELINE FAILED — {err}", file=sys.stderr)
        return an_proc.returncode

    analysis_path = out_dir / "analysis_plan.json"
    analysis = json.loads(analysis_path.read_text(encoding="utf-8"))
    tracker.record_stage(
        "analysis",
        "PASS",
        returncode=0,
        outputs={"analysisPlan": str(analysis_path), "cues": str(out_dir / "cues.json")},
        duration_sec=time.monotonic() - t0,
    )

    # 2. Stage 2: Optional 2.5D depth cutout
    alpha_mov: Path | None = None
    if cfg.get("talkingHead", {}).get("depthCutout", False):
        t0 = time.monotonic()
        alpha_mov = out_dir / "speaker_alpha.mov"
        seg_proc = subprocess.run(
            [
                sys.executable, str(PIPELINE_DIR / "segment_speaker.py"),
                "--analysis", str(analysis_path),
                "--out", str(alpha_mov),
            ],
            check=False,
        )
        if seg_proc.returncode != 0:
            err = f"Stage 'segmentation' failed with exit code {seg_proc.returncode}"
            tracker.record_stage("segmentation", "FAIL", returncode=seg_proc.returncode, error=err, duration_sec=time.monotonic() - t0)
            tracker.finalize("segmentation", seg_proc.returncode, error=err)
            print(f"PIPELINE FAILED — {err}", file=sys.stderr)
            return seg_proc.returncode
        tracker.record_stage(
            "segmentation",
            "PASS",
            returncode=0,
            outputs={"speakerAlpha": str(alpha_mov)},
            duration_sec=time.monotonic() - t0,
        )
    else:
        tracker.record_stage("segmentation", "SKIPPED", returncode=0)

    # Copy media into remotion-engine/public/projects/<proj>/ via SHA-256 atomic copy
    pub_proj = REMOTION_DIR / "public" / "projects" / proj_name
    pub_proj.mkdir(parents=True, exist_ok=True)
    pub_video = pub_proj / ("source" + video_path.suffix.lower())
    atomic_copy_if_changed(video_path, pub_video)

    pub_alpha_rel = None
    if alpha_mov and alpha_mov.exists():
        pub_alpha = pub_proj / "speaker_alpha.mov"
        atomic_copy_if_changed(alpha_mov, pub_alpha)
        pub_alpha_rel = f"projects/{proj_name}/speaker_alpha.mov"

    remotion_props = {
        "projectTitle": proj_name,
        "videoSrc": f"projects/{proj_name}/{pub_video.name}",
        "speakerAlphaSrc": pub_alpha_rel,
        "fps": int(cfg.get("project", {}).get("fps", 30)),
        "width": int(cfg.get("project", {}).get("width", 1080)),
        "height": int(cfg.get("project", {}).get("height", 1920)),
        "durationInSeconds": float(analysis["meta"]["duration"]),
        "sourceWidth": int(analysis["meta"]["width"]),
        "sourceHeight": int(analysis["meta"]["height"]),
        "faceTrack": analysis["visual"]["faceTrack"],
        "captionYNorm": float(analysis["visual"]["captionYNorm"]),
        "preferredOverlayZone": analysis["visual"]["preferredOverlayZone"],
        "words": analysis["words"],
        "phrases": analysis["phrases"],
        "cues": analysis["cues"],
        "config": cfg,
    }
    props_file = out_dir / "remotion_props.json"
    atomic_write_json(props_file, remotion_props)
    tracker.outputs["remotionProps"] = str(props_file)
    print(f"Prepared Remotion timeline props -> {props_file}")

    if args.skip_render:
        tracker.finalize("analysis", 0)
        return 0

    # 3. Stage 3: Render Remotion composition
    t0 = time.monotonic()
    raw_render = out_dir / "video_remotion_raw.mp4"
    render_cmd = ["node", str(REMOTION_DIR / "render.mjs"), str(props_file), "--out", str(out_dir)]
    if args.stills_only:
        render_cmd.append("--stills")
    render_proc = subprocess.run(render_cmd, cwd=str(REMOTION_DIR), check=False)
    if render_proc.returncode != 0:
        err = f"Stage 'render' failed with exit code {render_proc.returncode}"
        tracker.record_stage("render", "FAIL", returncode=render_proc.returncode, error=err, duration_sec=time.monotonic() - t0)
        tracker.finalize("render", render_proc.returncode, error=err)
        print(f"PIPELINE FAILED — {err}", file=sys.stderr)
        return render_proc.returncode
    tracker.record_stage(
        "render",
        "PASS",
        returncode=0,
        outputs={"rawRender": str(raw_render)},
        duration_sec=time.monotonic() - t0,
    )

    if args.stills_only:
        tracker.finalize("render", 0)
        return 0

    # 4. Stage 4: Audio Mastering
    t0 = time.monotonic()
    master_mp4 = out_dir / f"{proj_name}_MASTER.mp4"
    audio_settings = resolve_audio_settings(cfg, cli_music=args.music)

    # Check if a validated timeline props JSON with shots/acts exists before forwarding --props
    timeline_candidate = out_dir / "timeline.json"
    if not has_valid_timeline_props(timeline_candidate):
        timeline_candidate = props_file if has_valid_timeline_props(props_file) else None

    au_cmd = build_audio_master_command(
        raw_render=raw_render,
        video_path=video_path,
        cues_path=out_dir / "cues.json",
        master_mp4=master_mp4,
        audio_settings=audio_settings,
        timeline_props=timeline_candidate,
    )
    au_proc = subprocess.run(au_cmd, check=False)
    if au_proc.returncode != 0:
        err = f"Stage 'audio_master' failed with exit code {au_proc.returncode}"
        tracker.record_stage("audio_master", "FAIL", returncode=au_proc.returncode, error=err, duration_sec=time.monotonic() - t0)
        tracker.finalize("audio_master", au_proc.returncode, error=err)
        print(f"PIPELINE FAILED — {err}", file=sys.stderr)
        return au_proc.returncode
    tracker.record_stage(
        "audio_master",
        "PASS",
        returncode=0,
        outputs={"masterVideo": str(master_mp4), "audioReport": str(out_dir / "audio_report.json")},
        duration_sec=time.monotonic() - t0,
    )

    # 5. Stage 5: Automated Quality Gate
    t0 = time.monotonic()
    qg_enabled = bool(cfg.get("qualityGate", {}).get("enabled", True))
    if not qg_enabled:
        qg_report_path = out_dir / "quality_gate_report.json"
        atomic_write_json(qg_report_path, {"skipped": True, "exitCode": 0, "verdict": "SKIPPED"})
        tracker.record_stage(
            "quality_gate",
            "SKIPPED",
            returncode=0,
            outputs={"qualityGateReport": str(qg_report_path)},
            duration_sec=time.monotonic() - t0,
            quality_gate_verdict="SKIPPED",
        )
    else:
        qg_proc = subprocess.run(
            [
                sys.executable, str(PIPELINE_DIR / "quality_gate.py"),
                "--video", str(master_mp4),
                "--config", str(cfg_path),
                "--out", str(out_dir),
            ],
            check=False,
        )
        qg_report = _read_quality_gate_report(out_dir)
        qg_status, qg_verdict, qg_err = _resolve_qa_outcome(qg_proc.returncode, qg_report)
        qg_outputs = {"qualityGateReport": str(out_dir / "quality_gate_report.json")}
        tracker.record_stage(
            "quality_gate",
            qg_status,
            returncode=qg_proc.returncode,
            error=qg_err,
            outputs=qg_outputs,
            duration_sec=time.monotonic() - t0,
            quality_gate_verdict=qg_verdict,
        )
        if qg_status == "FAIL":
            exit_code = qg_proc.returncode if qg_proc.returncode != 0 else 2
            tracker.finalize("quality_gate", exit_code, error=qg_err)
            if qg_verdict == "RED" or exit_code == 2:
                print(f"PIPELINE FAILED — QA REJECTED -> {master_mp4}")
            else:
                print(f"PIPELINE FAILED — QA ERROR -> {master_mp4}")
            return exit_code

    # 6. Stage 6: Final Contact Sheet
    t0 = time.monotonic()
    contact_sheet = out_dir / "final_contact_sheet.jpg"
    cs_proc = subprocess.run(
        [
            "ffmpeg", "-loglevel", "error", "-y", "-i", str(master_mp4),
            "-vf", f"fps=1/{max(0.8, analysis['meta']['duration']/16.0):.2f},scale=360:-1,tile=4x4:padding=4",
            "-frames:v", "1", str(contact_sheet),
        ],
        check=False,
    )
    if cs_proc.returncode != 0:
        cs_err = f"Contact sheet FFmpeg exited with code {cs_proc.returncode}"
        tracker.record_stage(
            "contact_sheet",
            "WARNING",
            returncode=cs_proc.returncode,
            error=cs_err,
            duration_sec=time.monotonic() - t0,
        )
    else:
        tracker.record_stage(
            "contact_sheet",
            "PASS",
            returncode=0,
            outputs={"contactSheet": str(contact_sheet)},
            duration_sec=time.monotonic() - t0,
        )

    final_status = tracker.finalize("contact_sheet", 0)
    if final_status["status"] == "WARNING":
        print(f"\nPIPELINE COMPLETE — QA PASS WITH WARNINGS -> {master_mp4}")
    else:
        print(f"\nPIPELINE COMPLETE -> {master_mp4}")
    return 0


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    ap = argparse.ArgumentParser(description="Anti-Slop Studio Master Cluster Pipeline")
    ap.add_argument("--video", required=True, help="Input talking-head video path")
    ap.add_argument("--config", default=str(STUDIO_ROOT / "pipeline_config.json"), help="Pipeline configuration JSON")
    ap.add_argument("--transcript", default=None, help="Optional Whisper word-timestamp JSON")
    ap.add_argument("--music", default=None, help="Optional BGM file path")
    ap.add_argument("--out", default=None, help="Output project folder under output/")
    ap.add_argument("--skip-render", action="store_true", help="Only run analysis & emit Remotion props")
    ap.add_argument("--stills-only", action="store_true", help="Render Remotion review stills & cover without full MP4")
    return ap.parse_args(argv)


def main(argv: list[str] | None = None) -> None:
    args = parse_args(argv)
    sys.exit(run_pipeline(args))


if __name__ == "__main__":
    main()
