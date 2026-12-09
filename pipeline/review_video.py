"""Analytical Video + Audio Review Pack for anti-slop-studio.

Reuses huashu_film_gate (visual motion/camera telemetry) and audio_master
(FFmpeg stereo PCM decode + SciPy kick/beat grid), adding:
  - Per-frame motion burst windows (animation entry/exit timing)
  - Luma flash / effect transition spikes
  - Full-spectrum audio onset & silence-gap detection
  - Optional faster-whisper word-level transcript timestamps
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

import cv2
import numpy as np
from scipy.signal import find_peaks

PIPELINE_DIR = Path(__file__).resolve().parent
LIB_DIR = PIPELINE_DIR / "lib"
sys.path.insert(0, str(PIPELINE_DIR))
sys.path.insert(0, str(LIB_DIR))

import audio_master  # noqa: E402
import huashu_film_gate as film_gate  # noqa: E402
from yunet_face_detector import YuNetFaceTracker  # noqa: E402


def analyze_face_and_luma(video_path: Path, sample_fps: float = 1.0) -> dict[str, Any]:
    """Sample frames at 1 fps to audit YuNet facial headroom (eye_y_norm < 0.08) and crushed blacks (p5 luma)."""
    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        raise RuntimeError(f"Could not open video: {video_path}")

    src_fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    step = max(1, int(round(src_fps / max(0.5, sample_fps))))

    tracker: YuNetFaceTracker | None = None
    try:
        tracker = YuNetFaceTracker()
    except Exception:
        tracker = None

    p5_vals: list[float] = []
    clipped_face_frames: list[float] = []
    sampled = 0
    faces_seen = 0
    idx = 0

    while True:
        ok, frame = cap.read()
        if not ok:
            break
        if idx % step == 0:
            sampled += 1
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            p5_vals.append(float(np.percentile(gray, 5)) / 255.0)
            if tracker is not None:
                try:
                    faces = tracker.detect(frame)
                except Exception:
                    faces = []
                if faces:
                    faces_seen += 1
                    if float(faces[0]["eye_y_norm"]) < 0.08:
                        clipped_face_frames.append(round(idx / src_fps, 2))
        idx += 1
    cap.release()

    p5_median = round(float(np.median(p5_vals)), 4) if p5_vals else 0.0
    return {
        "sampled_frames": sampled,
        "faces_detected_frames": faces_seen,
        "clipped_face_frames": len(clipped_face_frames),
        "clipped_timestamps_s": clipped_face_frames[:20],
        "p5_luma_median": p5_median,
        "crushed_blacks": p5_median < 0.08,
    }


def analyze_motion_and_flashes(video_path: Path, sample_fps: float = 12.0, max_bursts: int = 5) -> dict[str, Any]:
    """Scan frames at 12fps to detect animation burst windows and luma/flash effect spikes."""
    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        raise RuntimeError(f"Could not open video: {video_path}")

    src_fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    duration = total_frames / max(1.0, src_fps)
    step = max(1, int(round(src_fps / sample_fps)))
    eff_fps = src_fps / step

    prev_gray = None
    prev_luma = None
    times: list[float] = []
    motion_scores: list[float] = []
    luma_deltas: list[float] = []

    idx = 0
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        if idx % step == 0:
            small = cv2.resize(frame, (240, 135), interpolation=cv2.INTER_AREA)
            gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY).astype(np.float32)
            mean_luma = float(gray.mean())
            t = round(idx / src_fps, 3)
            times.append(t)
            if prev_gray is None:
                motion_scores.append(0.0)
                luma_deltas.append(0.0)
            else:
                motion_scores.append(float(np.abs(gray - prev_gray).mean()))
                luma_deltas.append(abs(mean_luma - prev_luma))
            prev_gray = gray
            prev_luma = mean_luma
        idx += 1
    cap.release()

    if len(motion_scores) < 3:
        return {"duration_s": round(duration, 2), "flashes_s": [], "motion_bursts": [], "peak_frames_s": []}

    m_arr = np.array(motion_scores, dtype=np.float32)
    l_arr = np.array(luma_deltas, dtype=np.float32)

    # Flash / effect transition spikes (sudden luma jump)
    l_thresh = max(14.0, float(np.percentile(l_arr, 96)) * 1.15)
    l_peaks, _ = find_peaks(l_arr, height=l_thresh, distance=max(2, int(eff_fps * 0.4)))
    flashes = [round(times[i], 2) for i in l_peaks]

    # Animation entry/exit & visual burst windows
    m_thresh = max(4.5, float(np.percentile(m_arr, 80)))
    m_peaks, props = find_peaks(m_arr, height=m_thresh, distance=max(3, int(eff_fps * 1.0)))
    order = np.argsort(props["peak_heights"])[::-1][:max_bursts]

    bursts: list[dict[str, Any]] = []
    for k in order:
        p = int(m_peaks[k])
        peak_t = times[p]
        start_t = max(0.0, round(peak_t - 0.65, 2))
        end_t = min(round(duration, 2), round(peak_t + 0.85, 2))
        bursts.append({
            "peak_s": round(peak_t, 2),
            "from_s": start_t,
            "to_s": end_t,
            "intensity": round(float(m_arr[p]), 2),
        })
    bursts.sort(key=lambda b: b["peak_s"])

    peak_frames = sorted({b["peak_s"] for b in bursts} | set(flashes[:4]))
    return {
        "duration_s": round(duration, 2),
        "sample_fps": round(eff_fps, 2),
        "mean_motion": round(float(m_arr.mean()), 2),
        "flashes_s": flashes,
        "motion_bursts": bursts,
        "peak_frames_s": peak_frames[:8],
    }


def analyze_audio_events(
    video_path: Path,
    run_whisper: bool = True,
    whisper_model: str = "base.en",
) -> dict[str, Any]:
    """Extract BPM, kick beats, full-spectrum onset spikes, silence gaps, and optional Whisper words."""
    stereo = audio_master.decode_audio_stereo(video_path)
    sr = audio_master.SR
    arr = np.asarray(stereo, dtype=np.float32)
    if arr.size == 0:
        return {"has_audio": False, "bpm": None, "kicks_s": [], "onsets_s": [], "silence_gaps_s": [], "word_count": 0, "words": []}
    if arr.ndim == 1:
        mono = arr
    elif arr.ndim == 2:
        mono = arr.mean(axis=1)
    else:
        mono = arr.reshape(arr.shape[0], -1).mean(axis=1)

    if mono.size == 0 or float(np.abs(mono).max()) < 1e-5:
        return {"has_audio": False, "bpm": None, "kicks_s": [], "onsets_s": [], "silence_gaps_s": [], "word_count": 0, "words": []}

    bpm, kicks, _ = audio_master.detect_kick_beats(mono, sr=sr)

    # Full-spectrum RMS energy flux (catches SFX impacts, whooshes, snares, vocal hits)
    hop = 480  # 10ms
    n_hops = len(mono) // hop
    if n_hops > 4:
        rms = np.sqrt((mono[: n_hops * hop].reshape(n_hops, hop) ** 2).mean(axis=1) + 1e-12)
        flux = np.maximum(0.0, np.diff(rms, prepend=rms[0]))
        onset_thresh = max(float(np.percentile(flux, 93)), float(flux.max()) * 0.25)
        o_peaks, _ = find_peaks(flux, height=onset_thresh, distance=25)  # >= 0.25s apart
        onsets = [round(float(p * hop / sr), 2) for p in o_peaks]

        # Silence gaps (>= 0.45s below 10% median speech/signal RMS)
        sil_thresh = max(1e-4, float(np.percentile(rms, 35)) * 1.4)
        quiet = rms < sil_thresh
        gaps: list[list[float]] = []
        start_i = None
        for i, q in enumerate(quiet):
            if q and start_i is None:
                start_i = i
            elif not q and start_i is not None:
                dur = (i - start_i) * (hop / sr)
                if dur >= 0.45:
                    gaps.append([round(start_i * hop / sr, 2), round(i * hop / sr, 2)])
                start_i = None
        if start_i is not None:
            dur = (len(quiet) - start_i) * (hop / sr)
            if dur >= 0.45:
                gaps.append([round(start_i * hop / sr, 2), round(len(quiet) * hop / sr, 2)])
    else:
        onsets, gaps = [], []

    words: list[dict[str, Any]] = []
    if run_whisper:
        try:
            from faster_whisper import WhisperModel  # type: ignore
            model = WhisperModel(whisper_model, device="cpu", compute_type="int8")
            segs, _ = model.transcribe(str(video_path), word_timestamps=True)
            for seg in segs:
                for w in (seg.words or []):
                    words.append({
                        "word": w.word.strip(),
                        "start": round(float(w.start), 2),
                        "end": round(float(w.end), 2),
                    })
        except Exception as exc:
            words = [{"error": f"whisper skipped: {exc}"}]

    return {
        "has_audio": True,
        "bpm": bpm,
        "kicks_s": [round(float(x), 2) for x in kicks[:40]],
        "onsets_s": onsets[:60],
        "silence_gaps_s": gaps[:20],
        "word_count": len([w for w in words if "word" in w]),
        "words": words[:250],
    }


def _resolve_review_config(config_path: str | None) -> tuple[dict[str, Any], Path | None]:
    if not config_path:
        return {}, None
    cfg_path = Path(config_path).resolve()
    if not cfg_path.exists():
        raise SystemExit(f"Config not found: {cfg_path}")
    try:
        loaded = json.loads(cfg_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        raise SystemExit(f"Invalid config JSON in {cfg_path}: {exc}") from exc
    if not isinstance(loaded, dict):
        raise SystemExit(f"Config root must be a JSON object: {cfg_path}")
    return loaded, cfg_path


def main() -> None:
    ap = argparse.ArgumentParser(description="Deep visual + audio telemetry for video review")
    ap.add_argument("--video", required=True, help="Video file to analyze")
    ap.add_argument("--out", required=True, help="Output JSON path (e.g. study/review.json)")
    ap.add_argument("--config", default=None, help="Optional pipeline_config.json path")
    ap.add_argument("--max-bursts", type=int, default=4, help="Top motion bursts to flag for 12fps inspection")
    ap.add_argument("--no-whisper", action="store_true", help="Skip Whisper word transcription")
    args = ap.parse_args()

    video_path = Path(args.video).resolve()
    if not video_path.exists():
        raise SystemExit(f"Video not found: {video_path}")

    cfg, cfg_path = _resolve_review_config(args.config)
    qg = cfg.get("qualityGate", {})
    th = cfg.get("talkingHead", {})
    audio_cfg = cfg.get("audio", {})

    measure_kwargs: dict[str, Any] = {"template": None}
    if qg.get("minFastMotionRatio") is not None:
        measure_kwargs["min_fast_motion"] = float(qg["minFastMotionRatio"])
    if qg.get("maxBlankRunSec") is not None:
        measure_kwargs["max_blank_run"] = float(qg["maxBlankRunSec"])
    if qg.get("maxSlopBluePurpleShare") is not None:
        measure_kwargs["max_blue_purple"] = float(qg["maxSlopBluePurpleShare"])

    whisper_model = str(th.get("whisperModel") or "base.en")
    preset_name = audio_cfg.get("deliveryPreset")
    preset_map = audio_cfg.get("deliveryPresets", {}) if isinstance(audio_cfg.get("deliveryPresets"), dict) else {}
    preset_vals = preset_map.get(preset_name) or audio_master.AUDIO_DELIVERY_PRESETS.get(preset_name or "", {})
    target_lufs = float(audio_cfg.get("targetLufs", preset_vals.get("targetLufs", -14.0)))
    true_peak_limit = float(audio_cfg.get("truePeakLimit", preset_vals.get("truePeakLimit", -1.0)))

    gate_res, _ = film_gate.measure(str(video_path), **measure_kwargs)
    motion_res = analyze_motion_and_flashes(video_path, max_bursts=args.max_bursts)
    face_luma_res = analyze_face_and_luma(video_path, sample_fps=1.0)
    audio_res = analyze_audio_events(video_path, run_whisper=not args.no_whisper, whisper_model=whisper_model)
    lufs, true_peak_db = audio_master.measure_lufs(video_path)
    loudness_res: dict[str, Any] = {
        "lufs": round(float(lufs), 2),
        "true_peak_db": round(float(true_peak_db), 2),
        "youtube_compliant": bool(-16.0 <= lufs <= -12.5 and true_peak_db <= -1.0),
    }
    if cfg_path is not None:
        loudness_res["target_lufs"] = target_lufs
        loudness_res["true_peak_limit"] = true_peak_limit
        loudness_res["within_config_targets"] = bool(
            (target_lufs - 1.5) <= lufs <= (target_lufs + 1.5) and true_peak_db <= true_peak_limit
        )

    report = {
        "video": str(video_path),
        **({"config": str(cfg_path)} if cfg_path is not None else {}),
        "camera_and_rhythm": {
            "orientation": gate_res.get("orientation"),
            "duration_s": gate_res.get("duration_s"),
            "shots": gate_res.get("shots"),
            "hard_cuts": gate_res.get("hard_cuts"),
            "dissolves": gate_res.get("dissolves"),
            "avg_shot_s": gate_res.get("asl_s"),
            "fast_motion_ratio": gate_res.get("fast_ratio"),
            "slow_zoom_share": gate_res.get("slow_zoom_share"),
            "push_in_per_min": gate_res.get("push_in_per_min"),
            "fast_push_per_min": gate_res.get("fast_push_per_min"),
            "blue_purple_share": gate_res.get("blue_purple_share"),
        },
        "framing_and_exposure": face_luma_res,
        "loudness": loudness_res,
        "visual_bursts": motion_res,
        "audio": audio_res,
    }

    out_path = Path(args.out).resolve()
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"Wrote review telemetry -> {out_path}")
    print(
        f"  Shots: {report['camera_and_rhythm']['shots']} "
        f"(hard={report['camera_and_rhythm']['hard_cuts']}, dissolves={report['camera_and_rhythm']['dissolves']}) | "
        f"Push-ins/min: {report['camera_and_rhythm']['push_in_per_min']}"
    )
    print(
        f"  Motion bursts: {len(motion_res['motion_bursts'])} | "
        f"Flash spikes: {len(motion_res['flashes_s'])} | "
        f"Audio BPM: {audio_res.get('bpm')} | Onsets: {len(audio_res.get('onsets_s', []))}"
    )
    print(
        f"  Framing: clipped_faces={face_luma_res['clipped_face_frames']} | "
        f"p5_luma_median={face_luma_res['p5_luma_median']} (crushed={face_luma_res['crushed_blacks']}) | "
        f"Loudness: {loudness_res['lufs']} LUFS, {loudness_res['true_peak_db']} dBTP "
        f"(youtube_compliant={loudness_res['youtube_compliant']})"
    )


if __name__ == "__main__":
    main()
