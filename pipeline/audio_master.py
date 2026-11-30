"""Stage 3: Beat-synced SFX placement + speech-ducked BGM + -16 LUFS mastering.
Clean-room synthesis combining barty sound-effects CC0 bank + brag kick-peak grid + EBU R128 loop.
Zero heavyweight numba dependency: runs natively via FFmpeg PCM + NumPy + SciPy.
"""
from __future__ import annotations

import argparse
import json
import os
import random
import re
import subprocess
import wave
from pathlib import Path
from typing import Any

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from scipy.signal import butter, find_peaks, sosfiltfilt

SR = 48000
SFX_DIR = Path(__file__).resolve().parent / "sfx"
DEFAULT_MANIFEST = SFX_DIR / "manifest.json"


def decode_audio_stereo(path: Path, sr: int = SR) -> np.ndarray:
    """Decode any audio/video audio stream to float32 (N, 2) via FFmpeg."""
    raw = subprocess.check_output(
        [
            "ffmpeg", "-v", "error", "-i", str(path),
            "-vn", "-ac", "2", "-ar", str(sr), "-f", "f32le", "-",
        ]
    )
    if not raw:
        return np.zeros((sr, 2), dtype=np.float32)
    arr = np.frombuffer(raw, dtype=np.float32).copy()
    n = len(arr) // 2
    return arr[: n * 2].reshape(n, 2)


def detect_kick_beats(mono: np.ndarray, sr: int = SR) -> tuple[float, np.ndarray, np.ndarray]:
    """Sub-120 Hz kick-drum peak detector + tempo estimation using SciPy."""
    if len(mono) < sr * 2:
        return 120.0, np.arange(0, len(mono) / sr, 0.5), np.zeros(max(1, len(mono) // 240))
    sos = butter(4, 120.0, btype="low", fs=sr, output="sos")
    low = sosfiltfilt(sos, mono)
    env = np.abs(low)
    hop = 240  # 5ms frames at 48kHz
    n_hops = len(env) // hop
    envd = env[: n_hops * hop].reshape(n_hops, hop).max(axis=1)
    min_dist = int(0.32 * sr / hop)  # cap at ~187 BPM
    thresh = max(float(envd.max()) * 0.42, float(np.percentile(envd, 85)))
    peaks, _ = find_peaks(envd, height=thresh, distance=min_dist)
    kicks = peaks * (hop / sr)
    if len(kicks) >= 4:
        diffs = np.diff(kicks)
        valid_diffs = diffs[(diffs >= 0.30) & (diffs <= 1.2)]
        period = float(np.median(valid_diffs)) if len(valid_diffs) else 0.5
    else:
        period = 0.5
    bpm = round(60.0 / max(0.25, period), 1)
    return bpm, kicks, envd


def compute_speech_duck_curve(voice_stereo: np.ndarray, target_len: int, duck_db: float = -14.0, sr: int = SR) -> np.ndarray:
    """Compute smooth linear gain envelope (N, 1) that attenuates music when speech exceeds room tone."""
    mono = np.abs(voice_stereo.mean(axis=1))
    hop = 480  # 10ms buckets
    n_b = max(1, len(mono) // hop)
    rms = np.sqrt(np.mean(mono[: n_b * hop].reshape(n_b, hop) ** 2, axis=1))
    noise_floor = max(1e-4, float(np.percentile(rms, 18)) * 2.2)
    speaking = (rms > noise_floor).astype(np.float32)

    # Smooth attack (60ms) and slower release (260ms)
    smoothed = np.zeros_like(speaking)
    cur = 0.0
    for i, sp in enumerate(speaking):
        alpha = 0.32 if sp > cur else 0.07
        cur = cur * (1.0 - alpha) + sp * alpha
        smoothed[i] = cur

    duck_lin = 10.0 ** (duck_db / 20.0)
    gain_b = 1.0 - smoothed * (1.0 - duck_lin)
    gain = np.repeat(gain_b, hop)
    if len(gain) < target_len:
        gain = np.pad(gain, (0, target_len - len(gain)), mode="edge")
    return gain[:target_len, None]


def write_wav_float32_as_16(path: Path, stereo: np.ndarray, sr: int = SR) -> None:
    clipped = np.clip(stereo, -0.99, 0.99)
    pcm16 = (clipped * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm16.tobytes())


def measure_lufs(video_path: Path) -> tuple[float, float]:
    r = subprocess.run(
        ["ffmpeg", "-nostats", "-i", str(video_path), "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True, check=False,
    )
    i_matches = re.findall(r"I:\s+([-\d.]+)\s+LUFS", r.stderr)
    p_matches = re.findall(r"Peak:\s+([-\d.]+)\s+dBFS", r.stderr)
    integrated = float(i_matches[-1]) if i_matches else -23.0
    peak = float(p_matches[-1]) if p_matches else -6.0
    return integrated, peak


def run_master(
    video_path: Path,
    cues_path: Path | None,
    source_voice_video: Path | None,
    music_path: Path | None,
    out_mp4: Path,
    target_lufs: float = -16.0,
    true_peak_limit: float = -4.0,
    music_duck_db: float = -14.0,
    enable_sfx: bool = True,
) -> dict[str, Any]:
    out_dir = out_mp4.parent
    out_dir.mkdir(parents=True, exist_ok=True)
    probe = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(video_path)],
        text=True,
    )
    dur = max(1.0, float(probe.strip() or 10.0))
    total_samples = int(dur * SR)
    mix = np.zeros((total_samples, 2), dtype=np.float32)

    # 1. Voice track (prefer clean source audio stream if Remotion render didn't carry audio or mix directly)
    voice = decode_audio_stereo(source_voice_video or video_path, SR)
    v_n = min(len(voice), total_samples)
    mix[:v_n] += voice[:v_n]

    # 2. SFX Placement from manifest.json
    cues = json.loads(cues_path.read_text(encoding="utf-8")) if (cues_path and cues_path.exists()) else []
    manifest = json.loads(DEFAULT_MANIFEST.read_text(encoding="utf-8"))
    kit = {e["category"]: e for e in manifest.get("default_kit", [])}
    cmap = manifest.get("category_map", {})
    sfx_log: list[dict[str, Any]] = []

    if enable_sfx and cues:
        sfx_cache: dict[str, np.ndarray] = {}
        for idx, c in enumerate(cues):
            ctype = c.get("type", "appear")
            cat = cmap.get(ctype, "pop")
            entry = kit.get(cat) or kit.get("pop")
            if not entry or not entry.get("file"):
                continue
            sfx_file = SFX_DIR / entry["file"]
            if not sfx_file.exists():
                continue
            key = str(sfx_file)
            if key not in sfx_cache:
                sfx_cache[key] = decode_audio_stereo(sfx_file, SR)
            clip = sfx_cache[key]
            gain_db = -8.0 if ctype in ("appear", "click", "hover_or_small_ui") else -6.0
            start_sample = max(0, int((float(c["t"]) - 0.03) * SR))
            avail = min(len(clip), total_samples - start_sample)
            if avail > 0:
                mix[start_sample : start_sample + avail] += clip[:avail] * (10.0 ** (gain_db / 20.0))
                sfx_log.append({"t": c["t"], "type": ctype, "file": entry["file"], "gain_db": gain_db})

    # 3. Music Bed + Beat Detection + Speech Ducking
    music_info: dict[str, Any] = {"enabled": False}
    if music_path and music_path.exists():
        bgm = decode_audio_stereo(music_path, SR)
        bpm, kicks, _ = detect_kick_beats(bgm.mean(axis=1), SR)
        m_start = 0.0
        hard_cues = [float(c["t"]) for c in cues if c.get("type") in ("reveal", "scene_cut", "movement")]
        if len(kicks) and hard_cues:
            best = None
            for offset in np.arange(0.0, min(6.0, max(0.5, len(bgm) / SR - dur)), 0.02):
                err = sum(float(np.min(np.abs((kicks - offset) - t))) for t in hard_cues)
                if best is None or err < best[0]:
                    best = (err, float(offset))
            if best:
                m_start = best[1]
        s0 = int(m_start * SR)
        if len(bgm) - s0 < total_samples:
            reps = int(np.ceil((total_samples + s0) / max(1, len(bgm))))
            bgm = np.tile(bgm, (reps, 1))
        seg = bgm[s0 : s0 + total_samples].copy()
        duck_curve = compute_speech_duck_curve(voice[:v_n], total_samples, duck_db=music_duck_db, sr=SR)
        # Base bed at -10dB then ducked under speech
        seg *= (10.0 ** (-10.0 / 20.0)) * duck_curve
        fade_len = min(int(0.6 * SR), total_samples)
        seg[-fade_len:] *= np.linspace(1.0, 0.0, fade_len)[:, None]
        mix += seg
        music_info = {"enabled": True, "bpm": bpm, "offset_s": round(m_start, 3), "duck_db": music_duck_db}

    raw_wav = out_dir / "mix_raw.wav"
    write_wav_float32_as_16(raw_wav, mix, SR)

    # 4. Iterative EBU R128 normalization loop (-16 LUFS, true peak < -4 dBFS)
    gain_db = 0.0
    lim = round(10.0 ** (true_peak_limit / 20.0), 3)
    history: list[dict[str, Any]] = []
    for pass_num in range(6):
        af = f"volume={gain_db:.2f}dB,alimiter=limit={lim}:level=false"
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-i", str(video_path), "-i", str(raw_wav),
                "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                "-af", af, "-c:a", "aac", "-b:a", "256k", "-shortest", str(out_mp4),
            ],
            check=True,
        )
        i_lufs, peak_db = measure_lufs(out_mp4)
        history.append({"pass": pass_num + 1, "gain_db": round(gain_db, 2), "lufs": i_lufs, "peak_dbfs": peak_db})
        if abs(i_lufs - target_lufs) <= 0.6 and peak_db <= true_peak_limit:
            break
        delta = max(-8.0, min(8.0, target_lufs - i_lufs))
        gain_db += delta
        if peak_db > true_peak_limit:
            lim = round(lim * (10.0 ** ((true_peak_limit - peak_db - 0.3) / 20.0)), 3)

    # Save waveform proof plot
    fig, ax = plt.subplots(figsize=(10, 2.5))
    step = max(1, len(mix) // 1600)
    mono_ds = mix[::step].mean(axis=1)
    t_axis = np.linspace(0, dur, len(mono_ds))
    ax.plot(t_axis, mono_ds, color="#5B2A86", lw=0.7)
    for ev in sfx_log:
        ax.axvline(ev["t"], color="#D92D20", lw=0.8, alpha=0.75)
    ax.set_title(f"Master Mix Waveform | SFX cues: {len(sfx_log)} | Target: {target_lufs} LUFS")
    ax.set_xlabel("Seconds")
    plt.tight_layout()
    plt.savefig(out_dir / "audio_mix_waveform.png", dpi=100)
    plt.close()

    report = {
        "output": str(out_mp4),
        "sfxPlaced": sfx_log,
        "music": music_info,
        "loudnessPasses": history,
        "final": history[-1] if history else {},
    }
    (out_dir / "audio_report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    return report


def main() -> None:
    ap = argparse.ArgumentParser(description="Beat-sync SFX + Speech Ducking + EBU R128 Audio Master")
    ap.add_argument("--video", required=True, help="Rendered Remotion video MP4")
    ap.add_argument("--voice-source", default=None, help="Original talking-head MP4 for clean dialogue audio")
    ap.add_argument("--cues", default=None, help="JSON list of cues [{t, type}]")
    ap.add_argument("--music", default=None, help="Optional background music track")
    ap.add_argument("--out", required=True, help="Final mastered MP4 output path")
    ap.add_argument("--target-lufs", type=float, default=-16.0)
    ap.add_argument("--no-sfx", action="store_true")
    args = ap.parse_args()

    rep = run_master(
        video_path=Path(args.video).resolve(),
        cues_path=Path(args.cues).resolve() if args.cues else None,
        source_voice_video=Path(args.voice_source).resolve() if args.voice_source else None,
        music_path=Path(args.music).resolve() if args.music else None,
        out_mp4=Path(args.out).resolve(),
        target_lufs=args.target_lufs,
        enable_sfx=not args.no_sfx,
    )
    print("Audio mastering complete:", json.dumps(rep["final"]))


if __name__ == "__main__":
    main()
