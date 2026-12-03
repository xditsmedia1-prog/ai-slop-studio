"""Stage 3: 4-Stem Cinema Audio Engine — Dialogue + Env Ambience + Sci-Fi Foley + Vocal-Pocket Score.

Runs natively via FFmpeg PCM + NumPy + SciPy STFT/SOS filters (zero librosa/numba dependency
issues on Python 3.14), while remaining 100% backward-compatible with talking-head CLI calls.
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import re
import subprocess
import wave
from pathlib import Path
from typing import Any

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from scipy.signal import butter, find_peaks, sosfiltfilt, stft

SR = 48000
SFX_DIR = Path(__file__).resolve().parent / "sfx"
CINEMATIC_SFX_DIR = SFX_DIR / "cinematic"
AMBIENCE_SFX_DIR = SFX_DIR / "ambience"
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


def highpass_dialogue(voice_stereo: np.ndarray, cutoff_hz: float = 75.0, sr: int = SR) -> np.ndarray:
    """Remove sub-75Hz room rumble and mic thumps cleanly from Dialogue stem."""
    if len(voice_stereo) < 64:
        return voice_stereo.astype(np.float32, copy=True)
    sos = butter(4, cutoff_hz, btype="high", fs=sr, output="sos")
    return sosfiltfilt(sos, voice_stereo.astype(np.float64), axis=0).astype(np.float32)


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


def compute_vocal_presence(voice_stereo: np.ndarray, target_len: int, sr: int = SR) -> np.ndarray:
    """Compute smooth 0..1 vocal presence curve via SciPy STFT (300-3400 Hz) with 50ms attack / 280ms release."""
    mono = voice_stereo.mean(axis=1).astype(np.float32)
    if len(mono) < 2048 or float(np.abs(mono).max()) < 1e-6:
        return np.zeros((target_len, 1), dtype=np.float32)

    nperseg = 1024
    noverlap = 512
    hop = nperseg - noverlap  # 512 samples (~10.67ms @ 48kHz)

    if importlib.util.find_spec("librosa") is not None:
        import librosa  # type: ignore
        S = np.abs(librosa.stft(mono, n_fft=nperseg, hop_length=hop))
        freqs = librosa.fft_frequencies(sr=sr, n_fft=nperseg)
        t_frames = librosa.frames_to_samples(np.arange(S.shape[1]), hop_length=hop) / sr
    else:
        freqs, t_frames, Zxx = stft(mono, fs=sr, nperseg=nperseg, noverlap=noverlap, boundary="zeros")
        S = np.abs(Zxx)

    band_mask = (freqs >= 300.0) & (freqs <= 3400.0)
    band_rms = np.sqrt(np.mean(S[band_mask, :] ** 2, axis=0) + 1e-12)
    noise_floor = max(1e-5, float(np.percentile(band_rms, 18)) * 2.2)
    speaking = np.clip((band_rms - noise_floor) / max(noise_floor * 1.8, 1e-5), 0.0, 1.0).astype(np.float32)

    dt = hop / sr
    alpha_att = float(1.0 - np.exp(-dt / 0.050))
    alpha_rel = float(1.0 - np.exp(-dt / 0.280))
    smoothed = np.zeros_like(speaking)
    cur = 0.0
    for i, sp in enumerate(speaking):
        alpha = alpha_att if sp > cur else alpha_rel
        cur = cur + alpha * (float(sp) - cur)
        smoothed[i] = cur

    sample_idx = np.arange(target_len, dtype=np.float64) / sr
    presence = np.interp(sample_idx, t_frames, smoothed, left=float(smoothed[0]), right=float(smoothed[-1]))
    return np.clip(presence, 0.0, 1.0).astype(np.float32)[:, None]


def compute_speech_duck_curve(
    voice_stereo: np.ndarray,
    target_len: int,
    duck_db: float = -14.0,
    sr: int = SR,
    presence: np.ndarray | None = None,
) -> np.ndarray:
    """Compute smooth linear gain envelope (N, 1) attenuating music based on 300-3400Hz vocal presence."""
    pres = presence if presence is not None else compute_vocal_presence(voice_stereo, target_len, sr=sr)
    duck_lin = 10.0 ** (duck_db / 20.0)
    return (1.0 - pres * (1.0 - duck_lin)).astype(np.float32)


def apply_vocal_pocket_eq(bgm_stereo: np.ndarray, vocal_presence: np.ndarray, extra_duck_db: float = -5.0, sr: int = SR) -> np.ndarray:
    """Carve dynamic 380-2800 Hz vocal pocket inside BGM while keeping lows & shimmer steady."""
    if len(bgm_stereo) < 64:
        return bgm_stereo
    bp_sos = butter(4, [380.0, 2800.0], btype="band", fs=sr, output="sos")
    band = sosfiltfilt(bp_sos, bgm_stereo.astype(np.float64), axis=0).astype(np.float32)
    outer = bgm_stereo - band
    pocket_lin = 10.0 ** (extra_duck_db / 20.0)
    pocket_gain = 1.0 - vocal_presence * (1.0 - pocket_lin)
    return (outer + band * pocket_gain).astype(np.float32)


def _pink_noise(n: int, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    white = rng.normal(0.0, 1.0, size=n)
    # Paul Kellet pinking approximation via 3 first-order poles
    b0 = b1 = b2 = 0.0
    out = np.empty(n, dtype=np.float64)
    for i in range(n):
        w = white[i]
        b0 = 0.99765 * b0 + w * 0.099046
        b1 = 0.96300 * b1 + w * 0.2965164
        b2 = 0.57000 * b2 + w * 1.0526913
        out[i] = b0 + b1 + b2 + w * 0.1848
    out /= max(1e-6, float(np.std(out)))
    return out


def _synthesize_env_bed(env: str, n: int, sr: int = SR) -> np.ndarray:
    """Synthesize sterile/sci-fi/natural stereo ambient bed when no recorded ambience file is present."""
    t = np.arange(n, dtype=np.float64) / sr
    seed = sum(ord(ch) for ch in env) + 17
    noise_l = _pink_noise(n, seed)
    noise_r = _pink_noise(n, seed + 101)

    if env in ("imperial_corridor", "death_star_throne"):
        bp = butter(4, [55.0, 180.0], btype="band", fs=sr, output="sos")
        res = butter(2, [105.0, 122.0], btype="band", fs=sr, output="sos")
        l = sosfiltfilt(bp, noise_l) + 0.35 * sosfiltfilt(res, noise_l) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.14 * t))
        r = sosfiltfilt(bp, noise_r) + 0.35 * sosfiltfilt(res, noise_r) * (0.75 + 0.25 * np.cos(2 * np.pi * 0.14 * t))
    elif env == "tatooine_dunes":
        bp_low = butter(3, [280.0, 620.0], btype="band", fs=sr, output="sos")
        bp_hi = butter(3, [520.0, 900.0], btype="band", fs=sr, output="sos")
        gust_l = 0.65 + 0.35 * np.sin(2 * np.pi * 0.11 * t)
        gust_r = 0.65 + 0.35 * np.sin(2 * np.pi * 0.16 * t + 1.2)
        l = (0.7 * sosfiltfilt(bp_low, noise_l) + 0.45 * sosfiltfilt(bp_hi, noise_r)) * gust_l
        r = (0.7 * sosfiltfilt(bp_low, noise_r) + 0.45 * sosfiltfilt(bp_hi, noise_l)) * gust_r
    elif env == "mustafar_ridge":
        bp = butter(4, [45.0, 130.0], btype="band", fs=sr, output="sos")
        l = sosfiltfilt(bp, noise_l)
        r = sosfiltfilt(bp, noise_r)
        # Sparse micro ember crackles
        rng = np.random.default_rng(seed + 505)
        crackle_in = np.zeros(n, dtype=np.float64)
        crackle_r = np.zeros(n, dtype=np.float64)
        n_pops = max(4, int(14 * (n / sr)))
        idx_l = rng.integers(0, max(1, n - 400), size=n_pops)
        idx_r = rng.integers(0, max(1, n - 400), size=n_pops)
        crackle_in[idx_l] = rng.uniform(0.6, 1.4, size=n_pops)
        crackle_r[idx_r] = rng.uniform(0.6, 1.4, size=n_pops)
        cr_bp = butter(3, [2200.0, 6200.0], btype="band", fs=sr, output="sos")
        l += 0.22 * sosfiltfilt(cr_bp, crackle_in)
        r += 0.22 * sosfiltfilt(cr_bp, crackle_r)
    elif env == "med_bay_slab":
        bp = butter(3, [120.0, 400.0], btype="band", fs=sr, output="sos")
        l = sosfiltfilt(bp, noise_l) * 0.85
        r = sosfiltfilt(bp, noise_r) * 0.85
    else:
        # jedi_council / coruscant_opera / tusken_camp warm spacious air
        bp = butter(3, [90.0, 520.0], btype="band", fs=sr, output="sos")
        sw_l = 0.85 + 0.15 * np.sin(2 * np.pi * 0.09 * t)
        sw_r = 0.85 + 0.15 * np.cos(2 * np.pi * 0.09 * t)
        l = sosfiltfilt(bp, noise_l) * sw_l
        r = sosfiltfilt(bp, noise_r) * sw_r

    stereo = np.stack([l, r], axis=1).astype(np.float32)
    rms = max(1e-6, float(np.sqrt(np.mean(stereo ** 2))))
    return stereo * (1.0 / rms)


def render_environment_ambience(
    shots: list[dict[str, Any]],
    total_samples: int,
    vocal_presence: np.ndarray,
    sr: int = SR,
    level_db: float = -28.0,
    duck_db: float = -4.0,
) -> tuple[np.ndarray, list[dict[str, Any]]]:
    """Build Stem 2 seamless crossfaded stereo ambient beds per shot environment."""
    bed = np.zeros((total_samples, 2), dtype=np.float32)
    if not shots:
        return bed, []

    spans: list[tuple[float, float, str]] = []
    for sh in shots:
        env = str(sh.get("environment") or "imperial_corridor")
        t0 = float(sh.get("t", 0.0))
        t1 = t0 + float(sh.get("dur", 3.0))
        if spans and spans[-1][2] == env:
            spans[-1] = (spans[-1][0], t1, env)
        else:
            spans.append((t0, t1, env))

    xfade = int(0.40 * sr)
    cache: dict[str, tuple[np.ndarray, str]] = {}
    log: list[dict[str, Any]] = []

    for idx, (t0, t1, env) in enumerate(spans):
        s0 = max(0, int(t0 * sr) - (xfade // 2 if idx > 0 else 0))
        s1 = min(total_samples, int(t1 * sr) + (xfade // 2 if idx < len(spans) - 1 else 0))
        seg_len = max(0, s1 - s0)
        if seg_len < 64:
            continue

        if env not in cache:
            rec_path: Path | None = None
            for ext in (".ogg", ".wav", ".mp3"):
                cand = AMBIENCE_SFX_DIR / f"{env}{ext}"
                if cand.exists():
                    rec_path = cand
                    break
            if rec_path is not None:
                raw_clip = decode_audio_stereo(rec_path, sr)
                rms = max(1e-6, float(np.sqrt(np.mean(raw_clip ** 2))))
                cache[env] = (raw_clip * (1.0 / rms), f"ambience/{rec_path.name}")
            else:
                # 16s tileable bed if >16s, or exact synth length
                tile_n = min(max(seg_len, int(12.0 * sr)), int(24.0 * sr))
                cache[env] = (_synthesize_env_bed(env, tile_n, sr), f"synth:{env}")

        src_clip, source_label = cache[env]
        if len(src_clip) < seg_len:
            reps = int(np.ceil(seg_len / max(1, len(src_clip))))
            seg = np.tile(src_clip, (reps, 1))[:seg_len].copy()
        else:
            seg = src_clip[:seg_len].copy()

        # Equal-power fade in/out across 0.4s transitions
        if idx > 0:
            fi = min(xfade, seg_len)
            seg[:fi] *= np.sin(np.linspace(0.0, np.pi * 0.5, fi))[:, None]
        if idx < len(spans) - 1:
            fo = min(xfade, seg_len)
            seg[-fo:] *= np.cos(np.linspace(0.0, np.pi * 0.5, fo))[:, None]

        bed[s0:s1] += seg
        log.append({"t": round(t0, 2), "end": round(t1, 2), "environment": env, "source": source_label})

    target_lin = 10.0 ** (level_db / 20.0)
    duck_curve = compute_speech_duck_curve(bed, total_samples, duck_db=duck_db, sr=sr, presence=vocal_presence)
    bed *= target_lin * duck_curve
    return bed, log


def align_sfx_onset(wav: np.ndarray, sr: int = SR) -> int:
    """Return sample offset of first acoustic transient exceeding 15% of peak RMS flux within first 0.5s."""
    if len(wav) == 0:
        return 0
    mono = wav.mean(axis=1) if wav.ndim == 2 else wav
    win_n = min(len(mono), int(0.5 * sr))
    hop = max(1, int(0.005 * sr))  # 5ms RMS windows
    n_hops = win_n // hop
    if n_hops < 2:
        return 0
    rms = np.sqrt((mono[: n_hops * hop].reshape(n_hops, hop) ** 2).mean(axis=1) + 1e-12)
    flux = np.maximum(0.0, np.diff(rms, prepend=0.0))
    peak_flux = float(flux.max())
    if peak_flux <= 1e-7:
        return 0
    hits = np.where(flux >= 0.15 * peak_flux)[0]
    if len(hits) == 0:
        return 0
    return int(hits[0] * hop)


def write_wav_float32_as_16(path: Path, stereo: np.ndarray, sr: int = SR) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    clipped = np.clip(stereo, -0.99, 0.99)
    pcm16 = (clipped * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm16.tobytes())


def _synthesize_cinematic_foley(name: str, sr: int = SR) -> np.ndarray:
    """Synthesize crisp procedural sci-fi foley one-shots cached cleanly into pipeline/sfx/cinematic/."""
    stem = name.lower().replace(".wav", "").replace(".ogg", "")
    rng = np.random.default_rng(1138)

    if "blaster_ricochet" in stem:
        # 0.16s downward laser chirp (2600->280 Hz) + 0.22s bright resonant metallic ricochet ping
        dur_zip = 0.16
        n_zip = int(dur_zip * sr)
        tz = np.arange(n_zip, dtype=np.float64) / sr
        freqs = 2600.0 * np.exp(np.log(280.0 / 2600.0) * (tz / dur_zip))
        phase = 2.0 * np.pi * np.cumsum(freqs) / sr
        zip_sig = (np.sin(phase) + 0.35 * np.tanh(2.5 * np.sin(phase * 2.0))) * np.exp(-tz * 11.0)

        dur_ping = 0.24
        n_ping = int(dur_ping * sr)
        tp = np.arange(n_ping, dtype=np.float64) / sr
        ping_f = 1850.0 + 750.0 * np.exp(-tp * 22.0)
        ping_sig = (
            0.7 * np.sin(2.0 * np.pi * ping_f * tp)
            + 0.45 * np.sin(2.0 * np.pi * 3140.0 * tp)
        ) * np.exp(-tp * 15.5)

        total_n = int(0.38 * sr)
        l = np.zeros(total_n, dtype=np.float64)
        r = np.zeros(total_n, dtype=np.float64)
        l[:n_zip] += zip_sig * 0.85
        r[:n_zip] += zip_sig * 0.72
        off = int(0.11 * sr)
        avail = min(n_ping, total_n - off)
        l[off : off + avail] += ping_sig[:avail] * 0.65
        r[off : off + avail] += ping_sig[:avail] * 0.95
        stereo = np.stack([l, r], axis=1).astype(np.float32)

    elif "saber_ignite" in stem:
        # 0.14s plasma snap-hiss burst (1200-6000 Hz) blooming into dual-detuned 92 + 96.5 Hz filtered saw/pulse hum (2.0s)
        total_n = int(2.0 * sr)
        t = np.arange(total_n, dtype=np.float64) / sr

        snap_n = int(0.16 * sr)
        noise = rng.normal(0.0, 1.0, size=snap_n)
        bp = butter(4, [1200.0, 6000.0], btype="band", fs=sr, output="sos")
        ts = np.arange(snap_n, dtype=np.float64) / sr
        snap = sosfiltfilt(bp, noise) * np.exp(-ts * 19.0) * 1.4
        snap_crack = np.sin(2.0 * np.pi * (950.0 * np.exp(-ts * 14.0)) * ts) * np.exp(-ts * 24.0)

        # Dual-detuned saw/pulse harmonic hum
        saw1 = 2.0 * ((92.0 * t) % 1.0) - 1.0
        saw2 = 2.0 * ((96.5 * t) % 1.0) - 1.0
        sub = 0.55 * np.sin(2.0 * np.pi * 46.0 * t)
        hum_raw = 0.5 * saw1 + 0.5 * saw2 + sub
        lp = butter(4, 620.0, btype="low", fs=sr, output="sos")
        hum_env = (1.0 - np.exp(-t / 0.09)) * np.exp(-np.maximum(0.0, t - 0.8) * 1.9)
        hum_l = sosfiltfilt(lp, hum_raw + 0.15 * saw1) * hum_env * 0.72
        hum_r = sosfiltfilt(lp, hum_raw + 0.15 * saw2) * hum_env * 0.72

        l = hum_l.copy()
        r = hum_r.copy()
        l[:snap_n] += (snap + 0.6 * snap_crack) * 0.85
        r[:snap_n] += (snap * 0.92 + 0.6 * snap_crack) * 0.85
        stereo = np.stack([l, r], axis=1).astype(np.float32)

    elif "iron_clank" in stem:
        total_n = int(0.45 * sr)
        t = np.arange(total_n, dtype=np.float64) / sr
        body = np.sin(2.0 * np.pi * (85.0 * np.exp(-t * 10.0) + 42.0) * t) * np.exp(-t * 14.0)
        modes = [218.0, 392.0, 615.0, 980.0, 1440.0]
        ring_l = sum(0.35 * np.sin(2.0 * np.pi * f * t + i * 0.4) * np.exp(-t * (6.5 + i * 1.4)) for i, f in enumerate(modes))
        ring_r = sum(0.35 * np.sin(2.0 * np.pi * (f * 1.012) * t + i * 0.9) * np.exp(-t * (6.5 + i * 1.4)) for i, f in enumerate(modes))
        sig_l = 0.75 * body + ring_l
        sig_r = 0.75 * body + ring_r
        stereo = np.stack([sig_l, sig_r], axis=1).astype(np.float32)

    elif "force_lightning" in stem:
        # Crackling high-voltage arc bursts over 1.2s
        total_n = int(1.2 * sr)
        t = np.arange(total_n, dtype=np.float64) / sr
        buzz = 0.35 * (2.0 * ((115.0 * t) % 1.0) - 1.0) + 0.25 * (2.0 * ((233.0 * t) % 1.0) - 1.0)
        bp_arc = butter(4, [1800.0, 7500.0], btype="band", fs=sr, output="sos")
        raw_l = rng.normal(0.0, 1.0, size=total_n)
        raw_r = rng.normal(0.0, 1.0, size=total_n)
        # Sparse random electrical crackle spikes + macro burst gating
        gate = np.zeros(total_n, dtype=np.float64)
        for burst_t in (0.04, 0.28, 0.56, 0.85):
            idx0 = int(burst_t * sr)
            burst_len = min(total_n - idx0, int(0.24 * sr))
            tb = np.arange(burst_len, dtype=np.float64) / sr
            gate[idx0 : idx0 + burst_len] = np.maximum(
                gate[idx0 : idx0 + burst_len],
                np.exp(-tb * 9.5) * (0.65 + 0.35 * np.sin(2.0 * np.pi * 42.0 * tb)),
            )
        crackle_l = sosfiltfilt(bp_arc, raw_l * (np.abs(raw_l) > 1.35)) * 1.8
        crackle_r = sosfiltfilt(bp_arc, raw_r * (np.abs(raw_r) > 1.35)) * 1.8
        env = np.sin(np.pi * np.clip(t / 1.2, 0.0, 1.0)) ** 0.35 * gate
        stereo = np.stack([(buzz + crackle_l) * env, (buzz * 0.92 + crackle_r) * env], axis=1).astype(np.float32)

    elif "mask_seal" in stem:
        # Pneumatic hydraulic hiss -> heavy metallic latch clunk -> pressurized lock (0.9s)
        total_n = int(0.9 * sr)
        t = np.arange(total_n, dtype=np.float64) / sr
        bp_hiss = butter(4, [1500.0, 5200.0], btype="band", fs=sr, output="sos")
        hiss_l = sosfiltfilt(bp_hiss, rng.normal(0.0, 1.0, size=total_n))
        hiss_r = sosfiltfilt(bp_hiss, rng.normal(0.0, 1.0, size=total_n))
        hiss_env = np.exp(-((t - 0.24) / 0.16) ** 2) * 0.55 + np.exp(-np.maximum(0.0, t - 0.48) * 10.0) * (t >= 0.48) * 0.72

        tl = np.maximum(0.0, t - 0.46)
        latch_on = (t >= 0.46).astype(np.float64)
        clunk = latch_on * (
            0.85 * np.sin(2.0 * np.pi * (190.0 * np.exp(-tl * 18.0) + 52.0) * tl) * np.exp(-tl * 15.0)
            + 0.32 * np.sin(2.0 * np.pi * 510.0 * tl) * np.exp(-tl * 22.0)
            + 0.22 * np.sin(2.0 * np.pi * 1180.0 * tl) * np.exp(-tl * 28.0)
        )
        stereo = np.stack([clunk + hiss_l * hiss_env, clunk + hiss_r * hiss_env], axis=1).astype(np.float32)

    elif "heartbeat_thump" in stem:
        # Deep double lub-dub chest thump (0.8s)
        total_n = int(0.8 * sr)
        t = np.arange(total_n, dtype=np.float64) / sr
        sig = np.zeros(total_n, dtype=np.float64)
        for pulse_t, amp in ((0.04, 1.0), (0.29, 0.72)):
            tp = np.maximum(0.0, t - pulse_t)
            active = (t >= pulse_t).astype(np.float64)
            sig += active * amp * np.sin(2.0 * np.pi * (76.0 * np.exp(-tp * 14.0) + 34.0) * tp) * np.exp(-tp * 13.5)
        lp = butter(4, 145.0, btype="low", fs=sr, output="sos")
        low_thump = sosfiltfilt(lp, sig)
        stereo = np.stack([low_thump, low_thump], axis=1).astype(np.float32)

    elif "bomb_tick" in stem:
        # Metallic proximity double-tick (0.45s) for Act 1 "50 yards"
        total_n = int(0.45 * sr)
        t = np.arange(total_n, dtype=np.float64) / sr
        sig_l = np.zeros(total_n, dtype=np.float64)
        sig_r = np.zeros(total_n, dtype=np.float64)
        for tk_t, f1, pan in ((0.03, 1980.0, 0.8), (0.23, 2240.0, 1.0)):
            tp = np.maximum(0.0, t - tk_t)
            on = (t >= tk_t).astype(np.float64)
            ping = on * (
                np.sin(2.0 * np.pi * f1 * tp) * np.exp(-tp * 26.0)
                + 0.45 * np.sin(2.0 * np.pi * (f1 * 1.48) * tp) * np.exp(-tp * 34.0)
            )
            sig_l += ping * pan
            sig_r += ping * (1.3 - 0.5 * pan)
        stereo = np.stack([sig_l, sig_r], axis=1).astype(np.float32)

    elif "podracer_pass" in stem:
        # Twin turbine Doppler whoosh passing L->R over 0.95s
        total_n = int(0.95 * sr)
        t = np.arange(total_n, dtype=np.float64) / sr
        doppler_f = 195.0 * np.exp(-1.1 * t) + 75.0
        phase = 2.0 * np.pi * np.cumsum(doppler_f) / sr
        turbine = 0.65 * np.sin(phase) + 0.35 * np.sin(phase * 1.98) + 0.18 * np.tanh(1.8 * np.sin(phase * 3.0))
        air_bp = butter(3, [420.0, 2600.0], btype="band", fs=sr, output="sos")
        wind = sosfiltfilt(air_bp, rng.normal(0.0, 1.0, size=total_n)) * 0.55
        env = np.exp(-((t - 0.42) / 0.22) ** 2)
        pan_r = np.clip(t / 0.95, 0.15, 0.95)
        pan_l = 1.0 - 0.85 * (t / 0.95)
        core = (turbine + wind) * env
        stereo = np.stack([core * pan_l, core * pan_r], axis=1).astype(np.float32)

    elif "act_chime_warm" in stem:
        # Soft felt warm bell harmonic chime (2.2s) for nuanced Act transitions
        total_n = int(2.2 * sr)
        t = np.arange(total_n, dtype=np.float64) / sr
        attack = 1.0 - np.exp(-t / 0.022)
        tone_l = attack * (0.65 * np.sin(2.0 * np.pi * 293.66 * t) * np.exp(-t * 1.45) + 0.35 * np.sin(2.0 * np.pi * 440.0 * t) * np.exp(-t * 1.85))
        tone_r = attack * (0.65 * np.sin(2.0 * np.pi * 294.2 * t) * np.exp(-t * 1.45) + 0.35 * np.sin(2.0 * np.pi * 440.8 * t) * np.exp(-t * 1.85))
        stereo = np.stack([tone_l, tone_r], axis=1).astype(np.float32)

    elif "act_swell_dark" in stem:
        # Soft breathing sub/string swell (1.8s) replacing harsh metal booms
        total_n = int(1.8 * sr)
        t = np.arange(total_n, dtype=np.float64) / sr
        env = np.exp(-((t - 0.55) / 0.42) ** 2)
        swell_l = env * (0.7 * np.sin(2.0 * np.pi * 110.0 * t) + 0.38 * np.sin(2.0 * np.pi * 164.81 * t))
        swell_r = env * (0.7 * np.sin(2.0 * np.pi * 110.5 * t) + 0.38 * np.sin(2.0 * np.pi * 165.4 * t))
        stereo = np.stack([swell_l, swell_r], axis=1).astype(np.float32)

    else:
        # medical_pip: clean sterile 1850 Hz beep (0.08s, 8ms raised-cosine envelope)
        total_n = int(0.085 * sr)
        t = np.arange(total_n, dtype=np.float64) / sr
        tone = np.sin(2.0 * np.pi * 1850.0 * t)
        env = np.ones(total_n, dtype=np.float64)
        fade = int(0.008 * sr)
        env[:fade] = 0.5 * (1.0 - np.cos(np.pi * np.arange(fade) / fade))
        env[-fade:] = 0.5 * (1.0 + np.cos(np.pi * np.arange(fade) / fade))
        sig = (tone * env * 0.78).astype(np.float32)
        stereo = np.stack([sig, sig], axis=1)

    peak = max(1e-5, float(np.abs(stereo).max()))
    return (stereo * (0.78 / peak)).astype(np.float32)


def resolve_cinematic_foley(rel_file: str, sr: int = SR) -> tuple[np.ndarray, str]:
    """Load real override in pipeline/sfx/cinematic/ or synthesize & cache _synth_*.wav."""
    cand = SFX_DIR / rel_file
    if cand.exists():
        return decode_audio_stereo(cand, sr), rel_file

    stem = Path(rel_file).stem
    cached = CINEMATIC_SFX_DIR / f"_synth_{stem}.wav"
    if cached.exists():
        return decode_audio_stereo(cached, sr), f"cinematic/{cached.name}"

    clip = _synthesize_cinematic_foley(stem, sr=sr)
    write_wav_float32_as_16(cached, clip, sr)
    return clip, f"cinematic/{cached.name}"


def synthesize_cinematic_score(
    total_samples: int,
    acts: list[dict[str, Any]] | None = None,
    sr: int = SR,
    level_db: float = -20.5,
    silence_drops: list[float] | None = None,
) -> np.ndarray:
    """Synthesize an evolving 10-minute cinematic score:
    - Gentle 65 Hz high-pass removing low-mid drone mud
    - Moody felt-piano arpeggios layered over breathing strings (D min -> Bb maj7 -> C min)
    - Warm major-key resolution (Eb maj7 -> Ab maj9 -> Bb) over the final 28s Climax redemption
    - Smooth -22 dB silence-before-impact cutouts on key gut-punch lines
    """
    t = np.arange(total_samples, dtype=np.float64) / sr
    dur_s = total_samples / sr
    climax_resolve_t = max(0.0, dur_s - 28.0)

    # Chord spans with warm major-key resolution across the final 28s
    chords_progression = [
        [73.42, 110.00, 146.83, 174.61],   # D minor (Cold Open / Act 1: tension)
        [116.54, 146.83, 174.61, 220.00],  # Bb major7 (Act 2 / Act 3: somber grief)
        [65.41, 98.00, 130.81, 155.56],    # C minor (Act 4 / Early Climax: tragic iron)
        [77.78, 116.54, 155.56, 196.00],   # Eb major7 (Climax Luke tosses saber)
        [103.83, 130.81, 155.56, 233.08],  # Ab major9 -> warm resolution
    ]

    if acts and len(acts) >= 4:
        spans = [
            (0.0, float(acts[1]["end"]), chords_progression[0]),
            (float(acts[1]["end"]), float(acts[3]["end"]), chords_progression[1]),
            (float(acts[3]["end"]), climax_resolve_t, chords_progression[2]),
            (climax_resolve_t, dur_s - 12.0, chords_progression[3]),
            (max(climax_resolve_t + 1.0, dur_s - 12.0), dur_s, chords_progression[4]),
        ]
    else:
        spans = [
            (0.0, dur_s * 0.34, chords_progression[0]),
            (dur_s * 0.34, dur_s * 0.68, chords_progression[1]),
            (dur_s * 0.68, climax_resolve_t, chords_progression[2]),
            (climax_resolve_t, max(climax_resolve_t + 1.0, dur_s - 10.0), chords_progression[3]),
            (max(climax_resolve_t + 1.0, dur_s - 10.0), dur_s, chords_progression[4]),
        ]

    pad_l = np.zeros(total_samples, dtype=np.float64)
    pad_r = np.zeros(total_samples, dtype=np.float64)
    piano_l = np.zeros(total_samples, dtype=np.float64)
    piano_r = np.zeros(total_samples, dtype=np.float64)
    xfade = int(2.6 * sr)

    for idx, (t0, t1, notes) in enumerate(spans):
        if t1 <= t0 + 0.1:
            continue
        s0 = max(0, int(t0 * sr) - (xfade // 2 if idx > 0 else 0))
        s1 = min(total_samples, int(t1 * sr) + (xfade // 2 if idx < len(spans) - 1 else 0))
        seg_n = max(0, s1 - s0)
        if seg_n < 64:
            continue

        tl = t[s0:s1]
        vl = np.zeros(seg_n, dtype=np.float64)
        vr = np.zeros(seg_n, dtype=np.float64)
        for v_i, freq in enumerate(notes):
            vl += (0.48 * np.sin(2.0 * np.pi * (freq * 0.997) * tl + v_i)
                   + 0.24 * np.sin(2.0 * np.pi * (freq * 1.003) * tl + 0.5)
                   + 0.10 * np.sin(2.0 * np.pi * (freq * 2.0) * tl + v_i * 0.8))
            vr += (0.48 * np.sin(2.0 * np.pi * (freq * 1.003) * tl + v_i + 0.7)
                   + 0.24 * np.sin(2.0 * np.pi * (freq * 0.997) * tl + 1.1)
                   + 0.10 * np.sin(2.0 * np.pi * (freq * 2.002) * tl + v_i * 1.3))

        if idx > 0:
            fi = min(xfade, seg_n)
            w = np.sin(np.linspace(0.0, np.pi * 0.5, fi))
            vl[:fi] *= w
            vr[:fi] *= w
        if idx < len(spans) - 1:
            fo = min(xfade, seg_n)
            w = np.cos(np.linspace(0.0, np.pi * 0.5, fo))
            vl[-fo:] *= w
            vr[-fo:] *= w

        pad_l[s0:s1] += vl
        pad_r[s0:s1] += vr

        # Sparse felt-piano motif notes every ~2.6s inside this harmonic span
        note_step = 2.6 if idx < 3 else 1.85
        motif_t = t0 + 1.2
        m_i = 0
        while motif_t < t1 - 0.6:
            f_note = notes[m_i % len(notes)] * (2.0 if m_i % 4 == 3 else 4.0)
            p0 = int(motif_t * sr)
            note_len = min(total_samples - p0, int(2.4 * sr))
            if note_len > 64:
                tn = np.arange(note_len, dtype=np.float64) / sr
                env = (1.0 - np.exp(-tn / 0.025)) * np.exp(-tn * 1.35)
                felt = env * (0.72 * np.sin(2.0 * np.pi * f_note * tn) + 0.18 * np.sin(2.0 * np.pi * f_note * 2.0 * tn))
                pan = 0.5 + 0.24 * np.sin(m_i * 1.3)
                piano_l[p0 : p0 + note_len] += felt * (1.0 - pan * 0.4) * 0.42
                piano_r[p0 : p0 + note_len] += felt * (0.6 + pan * 0.4) * 0.42
            motif_t += note_step
            m_i += 1

    # Gentle 65 Hz high-pass to eliminate low-mid mud + warm 780 Hz low-pass + breathing swell
    hp65 = butter(3, 65.0, btype="high", fs=sr, output="sos")
    lp780 = butter(4, 780.0, btype="low", fs=sr, output="sos")
    swell = 0.72 + 0.28 * np.sin(2.0 * np.pi * (1.0 / 6.0) * t)
    sig_l = sosfiltfilt(lp780, sosfiltfilt(hp65, pad_l) * swell) + piano_l
    sig_r = sosfiltfilt(lp780, sosfiltfilt(hp65, pad_r) * (0.72 + 0.28 * np.sin(2.0 * np.pi * (1.0 / 6.0) * t + 0.85))) + piano_r
    stereo = np.stack([sig_l, sig_r], axis=1).astype(np.float32)

    rms = max(1e-6, float(np.sqrt(np.mean(stereo ** 2))))
    target_lin = 10.0 ** (level_db / 20.0)
    stereo *= target_lin / rms

    # Apply silence-before-impact cutouts (-22 dB dip across ~1.0s on gut-punch lines)
    if silence_drops:
        drop_env = np.ones(total_samples, dtype=np.float32)
        min_gain = 10.0 ** (-22.0 / 20.0)
        for dt in silence_drops:
            c0 = max(0, int((dt - 0.15) * sr))
            c1 = min(total_samples, int((dt + 1.05) * sr))
            seg_len = c1 - c0
            if seg_len > 64:
                window = np.sin(np.linspace(0.0, np.pi, seg_len)).astype(np.float32)
                dip = 1.0 - (1.0 - min_gain) * window
                drop_env[c0:c1] = np.minimum(drop_env[c0:c1], dip)
        stereo *= drop_env[:, None]

    fade_n = min(int(1.4 * sr), total_samples // 4)
    if fade_n > 1:
        stereo[:fade_n] *= np.linspace(0.0, 1.0, fade_n)[:, None]
        stereo[-fade_n:] *= np.linspace(1.0, 0.0, fade_n)[:, None]
    return stereo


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
    target_lufs: float = -14.0,
    true_peak_limit: float = -1.0,
    music_duck_db: float = -14.0,
    enable_sfx: bool = True,
    enable_cinematic_score: bool = False,
    props_path: Path | None = None,
    keep_raw: bool = False,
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

    # Stem 1: Clean 75Hz high-passed Dialogue track + SciPy STFT 300-3400Hz Vocal Ears
    voice_raw = decode_audio_stereo(source_voice_video or video_path, SR)
    voice = highpass_dialogue(voice_raw, cutoff_hz=75.0, sr=SR)
    v_n = min(len(voice), total_samples)
    mix[:v_n] += voice[:v_n]
    vocal_presence = compute_vocal_presence(voice[:v_n], total_samples, sr=SR)

    # Load optional --props timeline (for Stem 2 environment beds & Stem 4 Act harmony progression)
    props_data: dict[str, Any] = {}
    if props_path and props_path.exists():
        props_data = json.loads(props_path.read_text(encoding="utf-8"))

    # Stem 2: Per-Environment Stereo Ambience (-28dB base, -4dB speech duck, 0.4s equal-power xfade)
    ambience_log: list[dict[str, Any]] = []
    if props_data.get("shots"):
        amb_stem, ambience_log = render_environment_ambience(
            props_data["shots"],
            total_samples,
            vocal_presence=vocal_presence,
            sr=SR,
            level_db=-28.0,
            duck_db=-4.0,
        )
        mix += amb_stem

    # Stem 3: Action & Sci-Fi Foley SFX (manifest + explicit file + cinematic/ resolver)
    cues = json.loads(cues_path.read_text(encoding="utf-8")) if (cues_path and cues_path.exists()) else []
    manifest = json.loads(DEFAULT_MANIFEST.read_text(encoding="utf-8"))
    kit = {e["category"]: e for e in manifest.get("default_kit", [])}
    cmap = manifest.get("category_map", {})
    sfx_log: list[dict[str, Any]] = []

    if enable_sfx and cues:
        sfx_cache: dict[tuple[str, float | None], np.ndarray] = {}
        for c in cues:
            ctype = c.get("type", "appear")
            if ctype == "silence_drop":
                continue
            rel_file = c.get("file")
            max_dur_val = float(c["max_dur_s"]) if c.get("max_dur_s") is not None else None

            clip: np.ndarray | None = None
            used_rel = ""

            if rel_file and str(rel_file).startswith("cinematic/"):
                cache_key = (str(rel_file), max_dur_val)
                if cache_key not in sfx_cache:
                    raw_c, used = resolve_cinematic_foley(str(rel_file), sr=SR)
                    sfx_cache[cache_key] = raw_c
                    used_rel = used
                else:
                    used_rel = str(rel_file)
                clip = sfx_cache[cache_key]
            else:
                sfx_file: Path | None = None
                if rel_file:
                    cand = SFX_DIR / str(rel_file)
                    if cand.exists():
                        sfx_file = cand
                        used_rel = str(rel_file)

                if sfx_file is None:
                    cat = cmap.get(ctype, "pop")
                    entry = kit.get(cat) or kit.get("pop")
                    if not entry or not entry.get("file"):
                        continue
                    cand = SFX_DIR / entry["file"]
                    if not cand.exists():
                        continue
                    sfx_file = cand
                    used_rel = entry["file"]

                cache_key = (str(sfx_file), max_dur_val)
                if cache_key not in sfx_cache:
                    sfx_cache[cache_key] = decode_audio_stereo(sfx_file, SR)
                clip = sfx_cache[cache_key]

            if max_dur_val is not None and max_dur_val > 0 and len(clip) > int(max_dur_val * SR):
                max_samples = max(1, int(max_dur_val * SR))
                clip = clip[:max_samples].copy()
                fade_n = min(int(0.030 * SR), len(clip))
                if fade_n > 1:
                    clip[-fade_n:] *= np.linspace(1.0, 0.0, fade_n)[:, None]

            gain_db = float(c["gain_db"]) if c.get("gain_db") is not None else (-8.0 if ctype in ("appear", "click", "hover_or_small_ui") else -6.0)
            onset_sample = align_sfx_onset(clip, sr=SR)
            target_sample = int(round(float(c["t"]) * SR)) - onset_sample
            placed_clip = clip
            if target_sample < 0:
                trim_n = -target_sample
                if trim_n >= len(placed_clip):
                    continue
                placed_clip = placed_clip[trim_n:]
                start_sample = 0
            else:
                start_sample = target_sample
            avail = min(len(placed_clip), total_samples - start_sample)
            if avail > 0:
                mix[start_sample : start_sample + avail] += placed_clip[:avail] * (10.0 ** (gain_db / 20.0))
                sfx_log.append({
                    "t": c["t"],
                    "type": ctype,
                    "file": used_rel,
                    "gain_db": gain_db,
                    "onset_ms": round(onset_sample * 1000.0 / SR, 1),
                })

    # Stem 4: Music Bed or Evolving Cinematic Dark Score + Dynamic Vocal-Pocket EQ + Speech Ducking
    music_info: dict[str, Any] = {"enabled": False}
    duck_curve = compute_speech_duck_curve(voice[:v_n], total_samples, duck_db=music_duck_db, sr=SR, presence=vocal_presence)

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
        seg = apply_vocal_pocket_eq(seg, vocal_presence, extra_duck_db=-5.0, sr=SR)
        seg *= (10.0 ** (-10.0 / 20.0)) * duck_curve
        fade_len = min(int(0.6 * SR), total_samples)
        seg[-fade_len:] *= np.linspace(1.0, 0.0, fade_len)[:, None]
        mix += seg
        music_info = {"enabled": True, "mode": "music_track", "bpm": bpm, "offset_s": round(m_start, 3), "duck_db": music_duck_db, "vocal_pocket_db": -5.0}
    elif enable_cinematic_score:
        silence_drops = [float(c["t"]) for c in cues if c.get("silenceDrop") or c.get("type") == "silence_drop"]
        score = synthesize_cinematic_score(
            total_samples,
            acts=props_data.get("acts"),
            sr=SR,
            level_db=-20.5,
            silence_drops=silence_drops,
        )
        score = apply_vocal_pocket_eq(score, vocal_presence, extra_duck_db=-5.0, sr=SR)
        mix += score * duck_curve
        music_info = {
            "enabled": True,
            "mode": "cinematic_score",
            "level_db": -20.5,
            "duck_db": music_duck_db,
            "vocal_pocket_db": -5.0,
            "silence_drops": silence_drops,
        }

    raw_wav = out_dir / "mix_raw.wav"
    write_wav_float32_as_16(raw_wav, mix, SR)

    # Iterative EBU R128 normalization loop (-16 LUFS, true peak <= -4 dBFS)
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

    if not keep_raw:
        raw_wav.unlink(missing_ok=True)

    # Save waveform proof plot
    fig, ax = plt.subplots(figsize=(10, 2.5))
    step = max(1, len(mix) // 1600)
    mono_ds = mix[::step].mean(axis=1)
    t_axis = np.linspace(0, dur, len(mono_ds))
    ax.plot(t_axis, mono_ds, color="#5B2A86", lw=0.7)
    for ev in sfx_log:
        ax.axvline(ev["t"], color="#D92D20", lw=0.8, alpha=0.75)
    ax.set_title(f"4-Stem Master Waveform | SFX: {len(sfx_log)} | Env Spans: {len(ambience_log)} | Target: {target_lufs} LUFS")
    ax.set_xlabel("Seconds")
    plt.tight_layout()
    plt.savefig(out_dir / "audio_mix_waveform.png", dpi=100)
    plt.close()

    report = {
        "output": str(out_mp4),
        "sfxPlaced": sfx_log,
        "ambienceSpans": ambience_log,
        "music": music_info,
        "loudnessPasses": history,
        "final": history[-1] if history else {},
    }
    (out_dir / "audio_report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    return report


def main() -> None:
    ap = argparse.ArgumentParser(description="4-Stem Cinema Audio Engine: Dialogue + Ambience + SFX + Vocal-Pocket Score")
    ap.add_argument("--video", required=True, help="Rendered Remotion video MP4")
    ap.add_argument("--voice-source", default=None, help="Clean voiceover audio/video path")
    ap.add_argument("--cues", default=None, help="JSON list of cues [{t, type, file, gain_db, max_dur_s}]")
    ap.add_argument("--props", default=None, help="Optional timeline props JSON (reads shots[].environment & acts)")
    ap.add_argument("--music", default=None, help="Optional external background music track")
    ap.add_argument("--out", required=True, help="Final mastered MP4 output path")
    ap.add_argument("--target-lufs", type=float, default=-14.0)
    ap.add_argument("--true-peak", type=float, default=-1.0, help="Maximum true peak ceiling in dBTP")
    ap.add_argument("--keep-raw", action="store_true", help="Keep intermediate mix_raw.wav after muxing")
    ap.add_argument("--no-sfx", action="store_true")
    ap.add_argument("--cinematic-score", action="store_true", help="Synthesize evolving minor chord pad with vocal-pocket EQ when no --music")
    ap.add_argument("--ambient-drone", action="store_true", help="Alias for --cinematic-score")
    args = ap.parse_args()

    rep = run_master(
        video_path=Path(args.video).resolve(),
        cues_path=Path(args.cues).resolve() if args.cues else None,
        source_voice_video=Path(args.voice_source).resolve() if args.voice_source else None,
        music_path=Path(args.music).resolve() if args.music else None,
        out_mp4=Path(args.out).resolve(),
        target_lufs=args.target_lufs,
        true_peak_limit=args.true_peak,
        enable_sfx=not args.no_sfx,
        enable_cinematic_score=bool(args.cinematic_score or args.ambient_drone),
        props_path=Path(args.props).resolve() if args.props else None,
        keep_raw=args.keep_raw,
    )
    print("Audio mastering complete:", json.dumps(rep["final"]))


if __name__ == "__main__":
    main()
