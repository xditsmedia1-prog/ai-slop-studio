"""Stage 2: Optional 2.5D foreground speaker cutout generator.

Generates a ProRes 4444 alpha matte using a zero-download YuNet-seeded GrabCut
foreground segmentation pass for behind-speaker depth graphics.
"""
from __future__ import annotations

import argparse
import json
import subprocess
from pathlib import Path

import cv2
import numpy as np


def _make_grabcut_matte(video_path: Path, analysis: dict, out_mov: Path, max_frames: int | None = None) -> Path:
    meta = analysis["meta"]
    fps = float(meta["fps"])
    src_w, src_h = int(meta["width"]), int(meta["height"])
    target_w = 540
    target_h = max(2, int(round(src_h * target_w / src_w / 2) * 2))

    box_norm = analysis["visual"].get("medianFaceBoxNorm") or [0.35, 0.22, 0.30, 0.22]
    fx, fy, fw, fh = box_norm
    # Expand face rectangle downward to include shoulders/torso
    fg_rect = (
        max(2, int((fx - fw * 0.75) * target_w)),
        max(2, int((fy - fh * 0.45) * target_h)),
        min(target_w - 4, int(fw * 2.5 * target_w)),
        min(target_h - 4, int((fh * 4.5) * target_h)),
    )

    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        raise RuntimeError(f"Could not open video: {video_path}")

    bg_model = np.zeros((1, 65), np.float64)
    fg_model = np.zeros((1, 65), np.float64)
    mask = np.zeros((target_h, target_w), np.uint8)
    idx = 0
    prev_alpha = None
    out_mov.parent.mkdir(parents=True, exist_ok=True)

    proc = subprocess.Popen(
        [
            "ffmpeg", "-y", "-v", "error",
            "-f", "rawvideo", "-pix_fmt", "bgra",
            "-s", f"{src_w}x{src_h}", "-r", f"{fps}", "-i", "-",
            "-c:v", "prores_ks", "-profile:v", "4444", "-pix_fmt", "yuva444p10le",
            str(out_mov),
        ],
        stdin=subprocess.PIPE,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.PIPE,
    )

    broken_pipe = False
    try:
        if proc.stdin is None:
            raise RuntimeError("FFmpeg stdin pipe unavailable")

        while True:
            ok, frame = cap.read()
            if not ok or (max_frames is not None and idx >= max_frames):
                break
            if frame.shape[1] != src_w or frame.shape[0] != src_h:
                frame = cv2.resize(frame, (src_w, src_h), interpolation=cv2.INTER_AREA)

            small = cv2.resize(frame, (target_w, target_h), interpolation=cv2.INTER_AREA)
            if idx % 3 == 0:
                mask[:] = cv2.GC_PR_BGD
                x0, y0, rw, rh = fg_rect
                mask[y0 : min(target_h, y0 + rh), x0 : min(target_w, x0 + rw)] = cv2.GC_PR_FGD
                # Core face box is definite foreground
                cx0 = max(0, int(fx * target_w + fw * 0.2 * target_w))
                cy0 = max(0, int(fy * target_h + fh * 0.15 * target_h))
                cx1 = min(target_w, int((fx + fw * 0.8) * target_w))
                cy1 = min(target_h, int((fy + fh * 0.9) * target_h))
                mask[cy0:cy1, cx0:cx1] = cv2.GC_FGD
                cv2.grabCut(small, mask, None, bg_model, fg_model, 2, cv2.GC_INIT_WITH_MASK)
                bin_mask = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
                bin_mask = cv2.morphologyEx(bin_mask, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
                alpha = cv2.GaussianBlur(bin_mask, (9, 9), 0)
                prev_alpha = alpha if prev_alpha is None else (prev_alpha * 0.35 + alpha * 0.65).astype(np.uint8)
            else:
                alpha = prev_alpha if prev_alpha is not None else np.zeros((target_h, target_w), np.uint8)

            full_alpha = cv2.resize(alpha, (src_w, src_h), interpolation=cv2.INTER_LINEAR)
            bgra = cv2.cvtColor(frame, cv2.COLOR_BGR2BGRA)
            bgra[:, :, 3] = full_alpha
            try:
                proc.stdin.write(bgra.tobytes())
            except BrokenPipeError:
                broken_pipe = True
                break
            idx += 1
    except BaseException:
        proc.kill()
        raise
    finally:
        cap.release()
        if proc.stdin is not None:
            try:
                proc.stdin.close()
            except BrokenPipeError:
                broken_pipe = True
        stderr_bytes = proc.stderr.read() if proc.stderr is not None else b""
        if proc.stderr is not None:
            proc.stderr.close()
        rc = proc.wait()

    stderr_text = stderr_bytes.decode("utf-8", errors="replace").strip()
    if rc != 0 or broken_pipe:
        raise RuntimeError(f"FFmpeg matte encode failed (exit {rc}): {stderr_text or 'pipe closed'}")
    if idx == 0:
        raise RuntimeError(f"No frames read from video: {video_path}")
    return out_mov


def main() -> None:
    ap = argparse.ArgumentParser(description="Generate 2.5D foreground speaker alpha matte")
    ap.add_argument("--analysis", required=True, help="Path to analysis_plan.json")
    ap.add_argument("--out", required=True, help="Output .mov alpha path")
    ap.add_argument("--max-frames", type=int, default=None, help="Optional cap for quick tests")
    args = ap.parse_args()

    analysis = json.loads(Path(args.analysis).read_text(encoding="utf-8"))
    video_path = Path(analysis["sourceVideo"])
    out_mov = Path(args.out).resolve()
    out_mov.parent.mkdir(parents=True, exist_ok=True)
    print(f"Generating 2.5D foreground speaker alpha matte -> {out_mov}")
    _make_grabcut_matte(video_path, analysis, out_mov, max_frames=args.max_frames)
    print("Foreground matte completed.")


if __name__ == "__main__":
    main()
