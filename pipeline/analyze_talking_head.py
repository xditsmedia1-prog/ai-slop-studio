"""Stage 1: Talking-head video analyzer combining YuNet face tracking, EMA camera smoothing,
quiet-zone safe-space mapping, split-speaker eligibility check, faster-whisper transcription,
and anti-slop editorial graphic cue planning.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path
from typing import Any

import cv2
import numpy as np

LIB_DIR = Path(__file__).resolve().parent / "lib"
sys.path.insert(0, str(LIB_DIR))

from yunet_face_detector import YuNetFaceTracker  # noqa: E402
import openshorts_split_layout as split_layout  # noqa: E402


STOP_WORDS = {
    "the", "and", "you", "your", "that", "this", "with", "from", "have",
    "what", "when", "they", "them", "just", "will", "been", "into", "more",
    "each", "other", "about", "before", "after", "while", "some", "are", "but",
}
CONTRAST_WORDS = {
    "however", "stop", "never", "instead", "mistake", "wrong",
    "secret", "actually", "problem", "truth", "warning", "always", "fighting", "boring",
}
ACTION_WORDS = {
    "first", "second", "third", "step", "steps", "things", "rule",
    "system", "framework", "method", "why", "because", "how",
}
STAT_RE = re.compile(r"(\$?\d[\d,.]*%?|\d+x\b)", re.IGNORECASE)


def probe_video(video_path: Path) -> dict[str, Any]:
    cmd = [
        "ffprobe", "-v", "error", "-print_format", "json",
        "-show_streams", "-show_format", str(video_path),
    ]
    out = subprocess.check_output(cmd, text=True)
    meta = json.loads(out)
    vs = next(s for s in meta["streams"] if s["codec_type"] == "video")
    has_audio = any(s["codec_type"] == "audio" for s in meta["streams"])
    num, den = vs.get("r_frame_rate", "30/1").split("/")
    fps = float(num) / max(1.0, float(den))
    dur = float(meta["format"].get("duration") or vs.get("duration") or 0)
    return {
        "width": int(vs["width"]),
        "height": int(vs["height"]),
        "fps": round(fps, 4),
        "r_frame_rate": vs.get("r_frame_rate", "30/1"),
        "duration": round(dur, 3),
        "has_audio": has_audio,
    }


def make_contact_sheet(video_path: Path, out_path: Path, duration: float) -> None:
    interval = max(0.5, duration / 16.0)
    subprocess.run(
        [
            "ffmpeg", "-loglevel", "error", "-y", "-i", str(video_path),
            "-vf", f"fps=1/{interval:.3f},scale=360:-1,tile=4x4:padding=4",
            "-frames:v", "1", str(out_path),
        ],
        check=False,
    )


def analyze_visual_space(
    video_path: Path,
    meta: dict[str, Any],
    sample_fps: float = 3.0,
    smooth_alpha: float = 0.18,
    batch_frames: int = 16,
) -> dict[str, Any]:
    """Streaming downscaled ffmpeg decode pass feeding YuNet + quadrant stillness & empty space analysis."""
    src_w, src_h, _dur = meta["width"], meta["height"], meta["duration"]
    aw = 480
    ah = max(2, int(round(src_h * aw / src_w / 2) * 2))

    frame_bytes = aw * ah * 3
    read_chunk_bytes = frame_bytes * max(1, batch_frames)
    proc = subprocess.Popen(
        [
            "ffmpeg", "-v", "error", "-i", str(video_path),
            "-vf", f"fps={sample_fps},scale={aw}:{ah}",
            "-pix_fmt", "bgr24", "-f", "rawvideo", "-",
        ],
        stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL,
        bufsize=read_chunk_bytes,
    )

    tracker = YuNetFaceTracker()
    face_track: list[dict[str, Any]] = []
    candidate_frames: list[list[dict[str, Any]]] = []
    sm_cx, sm_cy = 0.5, 0.42
    has_seen_face = False

    # Spatial motion accumulation for free-zone placement
    motion_acc = np.zeros((ah, aw), dtype=np.float32)
    prev_gray: np.ndarray | None = None
    idx = 0
    buf = bytearray()

    def _process_frame(frame_raw: bytes | memoryview) -> None:
        nonlocal idx, prev_gray, sm_cx, sm_cy, has_seen_face
        t = round(idx / sample_fps, 3)
        bgr = np.frombuffer(frame_raw, dtype=np.uint8).reshape(ah, aw, 3)
        gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY).astype(np.float32)
        if prev_gray is not None:
            np.add(motion_acc, np.abs(gray - prev_gray), out=motion_acc)
        prev_gray = gray

        detected = tracker.detect(bgr)
        # Convert to OpenShorts candidate shape for split-layout evaluation
        candidate_frames.append([{"box": d["box"], "score": d["score"]} for d in detected])

        if detected:
            primary = detected[0]
            cx, cy = primary["center_norm"]
            if not has_seen_face:
                sm_cx, sm_cy = cx, cy
                has_seen_face = True
            else:
                # Deadband ignores tiny micro-sway under 1.5% width
                if abs(cx - sm_cx) > 0.015:
                    sm_cx = sm_cx * (1.0 - smooth_alpha) + cx * smooth_alpha
                if abs(cy - sm_cy) > 0.015:
                    sm_cy = sm_cy * (1.0 - smooth_alpha) + cy * smooth_alpha
            face_track.append({
                "t": t,
                "cx": round(sm_cx, 4),
                "cy": round(sm_cy, 4),
                "eyeY": round(primary["eye_y_norm"], 4),
                "box": [round(v, 4) for v in primary["box_norm"]],
                "faceCount": len(detected),
            })
        else:
            face_track.append({
                "t": t,
                "cx": round(sm_cx, 4),
                "cy": round(sm_cy, 4),
                "eyeY": round(max(0.2, sm_cy - 0.06), 4),
                "box": None,
                "faceCount": 0,
            })
        idx += 1

    try:
        stdout = proc.stdout
        if stdout is None:
            raise RuntimeError(f"FFmpeg stdout pipe unavailable for {video_path}")
        while True:
            chunk = stdout.read(read_chunk_bytes)
            if not chunk:
                break
            buf.extend(chunk)
            offset = 0
            limit = len(buf)
            while offset + frame_bytes <= limit:
                _process_frame(memoryview(buf)[offset : offset + frame_bytes])
                offset += frame_bytes
            if offset:
                del buf[:offset]
    except BaseException:
        proc.kill()
        raise
    finally:
        if proc.stdout is not None:
            proc.stdout.close()
        proc.wait()

    n_frames = idx
    if n_frames == 0:
        raise RuntimeError(f"Could not decode video frames from {video_path}")

    # Compute normalized motion map + quiet quadrants
    motion_norm = motion_acc / max(1, n_frames - 1)
    q_h, q_w = ah // 3, aw // 2
    quadrants = {
        "top_left": float(motion_norm[:q_h, :q_w].mean()),
        "top_right": float(motion_norm[:q_h, q_w:].mean()),
        "top_full": float(motion_norm[:q_h, :].mean()),
        "lower_third": float(motion_norm[int(ah * 0.62) : int(ah * 0.85), :].mean()),
    }
    valid_boxes = [f["box"] for f in face_track if f["box"]]
    avg_face = (
        [round(float(np.median([b[k] for b in valid_boxes])), 4) for k in range(4)]
        if valid_boxes else [0.35, 0.22, 0.30, 0.22]
    )
    split_res = split_layout.analyze_scene(candidate_frames, aw)

    # Recommend overlay placement away from median face box
    face_top = avg_face[1]
    face_bottom = avg_face[1] + avg_face[3]
    preferred_overlay_zone = "top_banner" if face_top > 0.28 else "lower_third"
    caption_y_norm = 0.72 if face_bottom < 0.66 else 0.79

    return {
        "faceDetectedRatio": round(len(valid_boxes) / max(1, n_frames), 3),
        "medianFaceBoxNorm": avg_face,
        "recommendedLayout": "split_dual" if split_res else ("portrait_direct" if src_w <= src_h else "reframe_track"),
        "splitDualEligible": bool(split_res),
        "preferredOverlayZone": preferred_overlay_zone,
        "captionYNorm": caption_y_norm,
        "quadrantActivity": {k: round(v, 2) for k, v in quadrants.items()},
        "faceTrack": face_track,
    }


def _normalize_words(raw_words: list[dict[str, Any]], max_dur: float) -> list[dict[str, Any]]:
    cleaned: list[dict[str, Any]] = []
    for w in raw_words:
        tok = str(w["word"]).strip()
        st = round(float(w["start"]), 3)
        en = round(min(max_dur, float(w["end"])), 3)
        if not tok or st >= max_dur - 0.08:
            continue
        if cleaned and tok in ("%", ".", ",", "!", "?", ":", ";"):
            cleaned[-1]["word"] += tok
            cleaned[-1]["end"] = max(cleaned[-1]["end"], en)
        else:
            cleaned.append({"word": tok, "start": st, "end": en})
    return cleaned


def transcribe_words(
    video_path: Path,
    transcript_json: Path | None,
    max_duration: float,
    model_size: str = "base.en",
) -> dict[str, Any]:
    """Load precomputed word timestamps JSON or run local faster-whisper."""
    if transcript_json and transcript_json.exists():
        data = json.loads(transcript_json.read_text(encoding="utf-8"))
        words: list[dict[str, Any]] = []
        if "segments" in data:
            for seg in data["segments"]:
                for w in seg.get("words", []):
                    words.append({
                        "word": str(w["word"]).strip(),
                        "start": float(w["start"]),
                        "end": float(w["end"]),
                    })
        elif "words" in data:
            words = data["words"]
        norm = _normalize_words(words, max_duration)
        if norm:
            return {"text": " ".join(w["word"] for w in norm), "words": norm}

    from faster_whisper import WhisperModel  # noqa: WPS433

    model = WhisperModel(model_size, device="cpu", compute_type="int8")
    segments, _ = model.transcribe(str(video_path), word_timestamps=True, vad_filter=True)
    words = []
    for seg in segments:
        for w in seg.words or []:
            words.append({"word": w.word.strip(), "start": float(w.start), "end": float(w.end)})
    norm = _normalize_words(words, max_duration)
    return {"text": " ".join(w["word"] for w in norm), "words": norm}


def build_editorial_plan(
    words: list[dict[str, Any]],
    duration: float,
    visual: dict[str, Any],
    config: dict[str, Any],
) -> dict[str, Any]:
    """Convert word timestamps + visual zones into anti-slop motion & typography cues."""
    editorial_preset = config.get("visualSystem", {}).get("editorialPreset", "agency-paper")
    procedural_style = config.get("motionAndArt", {}).get("proceduralEngine", "blueprint")

    # Group words into natural phrase beats (3-7 words or 0.65s pause boundaries)
    phrases: list[dict[str, Any]] = []
    cur: list[dict[str, Any]] = []
    for i, w in enumerate(words):
        gap = (w["start"] - cur[-1]["end"]) if cur else 0.0
        clean_tok = w["word"].strip()
        cur.append(w)
        ends_sent = clean_tok.endswith((".", "!", "?", ","))
        if len(cur) >= 5 or (ends_sent and len(cur) >= 3) or (i + 1 < len(words) and words[i + 1]["start"] - w["end"] > 0.55):
            # Pick highlight hero word cleanly (numbers/stats or contrast words)
            hero_idx = 0
            best_score = -1
            for j, cw in enumerate(cur):
                low = re.sub(r"[^a-z0-9%$]", "", cw["word"].lower())
                sc = 0
                if low in STOP_WORDS:
                    sc -= 4
                if STAT_RE.search(cw["word"]):
                    sc += 6
                if low in CONTRAST_WORDS:
                    sc += 4
                if low in ACTION_WORDS:
                    sc += 3
                sc += min(3, len(low) // 4)
                if sc > best_score:
                    best_score = sc
                    hero_idx = j
            phrases.append({
                "start": cur[0]["start"],
                "end": cur[-1]["end"],
                "text": " ".join(x["word"] for x in cur),
                "heroWord": cur[hero_idx]["word"],
                "heroIndex": hero_idx,
                "words": cur,
            })
            cur = []
    if cur:
        phrases.append({
            "start": cur[0]["start"],
            "end": cur[-1]["end"],
            "text": " ".join(x["word"] for x in cur),
            "heroWord": cur[-1]["word"],
            "heroIndex": len(cur) - 1,
            "words": cur,
        })

    # Plan beat-spaced editorial visual moments (B-roll cards, Anidoodle cutouts, Callouts)
    # Anti-slop discipline: space full-card cutaways >= 6s apart, overlay callouts smoothly in quiet zones
    cues: list[dict[str, Any]] = []
    sfx_events: list[dict[str, Any]] = []
    last_visual_end = -4.0

    # Opening editorial hook card or callout at 0.3s
    if phrases:
        first_p = phrases[0]
        stat_m = STAT_RE.search(first_p["text"])
        hook_dur = min(3.4, max(2.0, first_p["end"] - 0.1))
        cues.append({
            "id": "cue_hook",
            "t": 0.2,
            "dur": round(hook_dur, 2),
            "kind": "editorial_callout",
            "preset": editorial_preset,
            "layerMode": "overlay_top" if visual["preferredOverlayZone"] == "top_banner" else "split_card",
            "headline": stat_m.group(1) if stat_m else first_p["heroWord"].upper(),
            "subtext": first_p["text"],
            "badgeText": "VISUAL PROOF" if editorial_preset == "agency-paper" else "NOTE 01",
            "noteText": "KEY INSIGHT",
        })
        sfx_events.append({"t": 0.2, "type": "appear"})
        last_visual_end = hook_dur + 0.5

    toggle_mode = 0
    min_gap = 2.4 if duration <= 15.0 else 3.8
    for idx, ph in enumerate(phrases[1:], start=1):
        if ph["start"] < last_visual_end + min_gap:
            continue
        if ph["start"] + 1.8 > duration:
            continue
        low_text = ph["text"].lower()
        has_stat = bool(STAT_RE.search(ph["text"]))
        has_contrast = any(w in low_text for w in CONTRAST_WORDS)
        if not (has_stat or has_contrast or idx % 3 == 0):
            continue

        dur_c = min(4.2, max(2.4, ph["end"] - ph["start"] + 0.6))
        if has_stat:
            kind = "editorial_chart"
            stat_val = STAT_RE.search(ph["text"]).group(1)
            sfx_type = "reveal"
        elif toggle_mode % 2 == 0 and procedural_style != "none":
            kind = "anidoodle_cutaway"
            stat_val = ph["heroWord"]
            sfx_type = "movement"
        else:
            kind = "editorial_callout"
            stat_val = ph["heroWord"]
            sfx_type = "click"
        toggle_mode += 1

        cues.append({
            "id": f"cue_{idx:02d}",
            "t": round(ph["start"], 2),
            "dur": round(dur_c, 2),
            "kind": kind,
            "preset": editorial_preset if toggle_mode % 2 == 1 else "periwinkle-tape",
            "proceduralStyle": procedural_style,
            "layerMode": "behind_speaker" if config.get("talkingHead", {}).get("depthCutout") else "split_card",
            "headline": stat_val,
            "subtext": ph["text"],
            "badgeText": f"0{min(9, len(cues) + 1)} / EVIDENCE",
            "noteText": "WATCH THIS",
        })
        sfx_events.append({"t": round(ph["start"], 2), "type": sfx_type})
        last_visual_end = ph["start"] + dur_c

    return {
        "phrases": phrases,
        "cues": cues,
        "sfxEvents": sfx_events,
    }


def main() -> None:
    ap = argparse.ArgumentParser(description="Analyze talking-head video for Anti-Slop Studio pipeline")
    ap.add_argument("--video", required=True, help="Input talking-head video path")
    ap.add_argument("--config", default=str(Path(__file__).resolve().parent.parent / "pipeline_config.json"))
    ap.add_argument("--transcript", default=None, help="Optional pre-computed Whisper JSON (e.g. audio.json)")
    ap.add_argument("--out", required=True, help="Output project directory")
    args = ap.parse_args()

    video_path = Path(args.video).resolve()
    out_dir = Path(args.out).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    config = json.loads(Path(args.config).read_text(encoding="utf-8"))

    print(f"[1/4] Probing media: {video_path.name}")
    meta = probe_video(video_path)
    make_contact_sheet(video_path, out_dir / "source_contact_sheet.jpg", meta["duration"])

    print("[2/4] Running YuNet face tracking & empty-space analysis...")
    visual = analyze_visual_space(
        video_path,
        meta,
        smooth_alpha=float(config.get("talkingHead", {}).get("smoothEma", 0.18)),
    )

    print("[3/4] Loading / transcribing word timestamps...")
    tr_path = Path(args.transcript).resolve() if args.transcript else None
    whisper_model = config.get("talkingHead", {}).get("whisperModel", "base.en")
    transcript = transcribe_words(video_path, tr_path, meta["duration"], model_size=whisper_model)

    print("[4/4] Planning anti-slop editorial graphic & SFX cues...")
    plan = build_editorial_plan(transcript["words"], meta["duration"], visual, config)

    result = {
        "sourceVideo": str(video_path),
        "meta": meta,
        "visual": visual,
        "transcriptText": transcript["text"],
        "words": transcript["words"],
        "phrases": plan["phrases"],
        "cues": plan["cues"],
        "sfxEvents": plan["sfxEvents"],
        "configSnapshot": config,
    }
    plan_file = out_dir / "analysis_plan.json"
    plan_file.write_text(json.dumps(result, indent=2), encoding="utf-8")
    cues_file = out_dir / "cues.json"
    cues_file.write_text(json.dumps(plan["sfxEvents"], indent=2), encoding="utf-8")
    print(f"Wrote analysis plan -> {plan_file}")
    print(f"  Face detected in {visual['faceDetectedRatio']*100:.1f}% frames | Layout: {visual['recommendedLayout']} | Cues planned: {len(plan['cues'])}")


if __name__ == "__main__":
    main()
