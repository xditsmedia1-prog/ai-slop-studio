"""Master end-to-end runner wiring talking-head analysis, optional 2.5D segmentation,
Remotion + Anidoodle + GSAP rendering, CC0 SFX audio mastering, and Huashu Film Gate QA.
"""
from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

STUDIO_ROOT = Path(__file__).resolve().parent.parent
PIPELINE_DIR = Path(__file__).resolve().parent
REMOTION_DIR = STUDIO_ROOT / "remotion-engine"


def main() -> None:
    ap = argparse.ArgumentParser(description="Anti-Slop Studio Master Cluster Pipeline")
    ap.add_argument("--video", required=True, help="Input talking-head video path")
    ap.add_argument("--config", default=str(STUDIO_ROOT / "pipeline_config.json"), help="Pipeline configuration JSON")
    ap.add_argument("--transcript", default=None, help="Optional Whisper word-timestamp JSON")
    ap.add_argument("--music", default=None, help="Optional BGM file path")
    ap.add_argument("--out", default=None, help="Output project folder under output/")
    ap.add_argument("--skip-render", action="store_true", help="Only run analysis & emit Remotion props")
    ap.add_argument("--stills-only", action="store_true", help="Render Remotion review stills & cover without full MP4")
    args = ap.parse_args()

    video_path = Path(args.video).resolve()
    cfg_path = Path(args.config).resolve()
    cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
    proj_name = Path(args.out).name if args.out else video_path.stem
    out_dir = Path(args.out).resolve() if args.out else (STUDIO_ROOT / "output" / proj_name)
    out_dir.mkdir(parents=True, exist_ok=True)

    # 1. Stage 1: Talking-head analysis
    an_cmd = [
        sys.executable, str(PIPELINE_DIR / "analyze_talking_head.py"),
        "--video", str(video_path),
        "--config", str(cfg_path),
        "--out", str(out_dir),
    ]
    if args.transcript:
        an_cmd += ["--transcript", str(Path(args.transcript).resolve())]
    subprocess.run(an_cmd, check=True)

    analysis = json.loads((out_dir / "analysis_plan.json").read_text(encoding="utf-8"))

    # 2. Stage 2: Optional 2.5D depth cutout
    alpha_mov = None
    if cfg.get("talkingHead", {}).get("depthCutout", False):
        alpha_mov = out_dir / "speaker_alpha.mov"
        subprocess.run(
            [
                sys.executable, str(PIPELINE_DIR / "segment_speaker.py"),
                "--analysis", str(out_dir / "analysis_plan.json"),
                "--out", str(alpha_mov),
            ],
            check=True,
        )

    # Copy media into remotion-engine/public/projects/<proj>/ so Remotion serves deterministically
    pub_proj = REMOTION_DIR / "public" / "projects" / proj_name
    pub_proj.mkdir(parents=True, exist_ok=True)
    pub_video = pub_proj / ("source" + video_path.suffix.lower())
    if not pub_video.exists() or pub_video.stat().st_size != video_path.stat().st_size:
        shutil.copy2(video_path, pub_video)

    pub_alpha_rel = None
    if alpha_mov and alpha_mov.exists():
        pub_alpha = pub_proj / "speaker_alpha.mov"
        shutil.copy2(alpha_mov, pub_alpha)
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
    props_file.write_text(json.dumps(remotion_props, indent=2), encoding="utf-8")
    print(f"Prepared Remotion timeline props -> {props_file}")

    if args.skip_render:
        return

    # 3. Stage 3 & 4: Render Remotion composition
    raw_render = out_dir / "video_remotion_raw.mp4"
    render_cmd = ["node", str(REMOTION_DIR / "render.mjs"), str(props_file), "--out", str(out_dir)]
    if args.stills_only:
        render_cmd.append("--stills")
    subprocess.run(render_cmd, cwd=str(REMOTION_DIR), check=True)

    if args.stills_only:
        return

    # 4. Stage 4: CC0 SFX + Beat Sync + -16 LUFS Audio Master
    master_mp4 = out_dir / f"{proj_name}_MASTER.mp4"
    music_arg = args.music or cfg.get("audio", {}).get("musicPath")
    au_cmd = [
        sys.executable, str(PIPELINE_DIR / "audio_master.py"),
        "--video", str(raw_render),
        "--voice-source", str(video_path),
        "--cues", str(out_dir / "cues.json"),
        "--out", str(master_mp4),
        "--target-lufs", str(cfg.get("audio", {}).get("targetLufs", -16.0)),
    ]
    if music_arg:
        au_cmd += ["--music", str(music_arg)]
    if not cfg.get("audio", {}).get("enableSfx", True):
        au_cmd.append("--no-sfx")
    subprocess.run(au_cmd, check=True)

    # 5. Stage 5: Automated Quality Gate + Final Contact Sheet
    subprocess.run(
        [
            sys.executable, str(PIPELINE_DIR / "quality_gate.py"),
            "--video", str(master_mp4),
            "--config", str(cfg_path),
            "--out", str(out_dir),
        ],
        check=False,
    )
    subprocess.run(
        [
            "ffmpeg", "-loglevel", "error", "-y", "-i", str(master_mp4),
            "-vf", f"fps=1/{max(0.8, analysis['meta']['duration']/16.0):.2f},scale=360:-1,tile=4x4:padding=4",
            "-frames:v", "1", str(out_dir / "final_contact_sheet.jpg"),
        ],
        check=False,
    )
    print(f"\nPIPELINE COMPLETE -> {master_mp4}")


if __name__ == "__main__":
    main()
