"""Dynamic Vibe-Switching Multi-BGM Director for Anti-Slop Studio.

Replaces single flat BGM beds across 16:9 long-form episodes and 9:16 Shorts with
mood-driven multi-segment scoring:
  - 6 mood buckets (mystery_pulse, lore_wonder, hero_march, dread_doom, combat_surge, twist_drop)
  - Drop-in file resolution (pipeline/bgm/<mood>/*.wav|*.mp3|*.ogg) with deterministic
    zero-dependency NumPy/SciPy musical stereo fallback synthesis (never single-tone drones)
  - 3 transitions: equal-power crossfade, J-cut impact_cut (manifest + onset aligned), silence_drop (-26 dB)
  - Dialogue-aware mixing reusing pipeline/audio_master.py (vocal presence, -5 dB 380-2800 Hz
    vocal pocket EQ, and speech ducking that swells during >= 0.5s pauses)
  - Exports ONE 48 kHz stereo pcm_s16le master WAV plus BOM-free audio_energy.json telemetry
"""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path
from typing import Any, Mapping, Sequence

import numpy as np
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from pipeline import audio_master  # noqa: E402
from pipeline.sync_short_core import write_json_utf8_no_bom  # noqa: E402

SR = audio_master.SR  # 48000
DEFAULT_FPS = 30
DEFAULT_BGM_DIR = Path(__file__).resolve().parent / "bgm"
SFX_DIR = Path(__file__).resolve().parent / "sfx"
SFX_MANIFEST_PATH = SFX_DIR / "manifest.json"
AUDIO_EXTS = (".wav", ".mp3", ".ogg")
SILENCE_FLOOR_DB = -26.0
SILENCE_FLOOR_LIN = float(10.0 ** (SILENCE_FLOOR_DB / 20.0))  # ~0.0501
DEFAULT_BED_DB = -19.0
DEFAULT_CROSSFADE_SEC = 1.8
DEFAULT_DROP_SEC = 0.9
DEFAULT_DROP_RAMP_SEC = 0.12
DEFAULT_JCUT_FRAMES = 5

MOOD_PROFILES: dict[str, dict[str, Any]] = {
    "mystery_pulse": {
        "description": "Low pulsing synth & tension bed for hooks, theories, and setups.",
        "bpm": 74.0,
        "chords": [
            (73.42, 110.00, 146.83, 174.61),  # Dm
            (69.30, 103.83, 138.59, 164.81),  # C#m tension slip
            (65.41, 98.00, 130.81, 164.81),   # Cmaj7/low
            (73.42, 110.00, 155.56, 174.61),  # Dm(b9) feel
        ],
        "motif": (293.66, 329.63, 349.23, 277.18),
        "pulse_hz_mult": 2.0,
        "pad_lp_hz": 580.0,
        "bass_drive": 0.42,
        "perc_level": 0.06,
        "target_rms": 0.22,
        "seed": 1101,
    },
    "lore_wonder": {
        "description": "Warm piano-like harmonics and wide pads for backstory and origin beats.",
        "bpm": 68.0,
        "chords": [
            (116.54, 146.83, 174.61, 220.00),  # Bbmaj7
            (98.00, 146.83, 174.61, 220.00),   # Gm9
            (77.78, 116.54, 155.56, 196.00),   # Ebmaj7
            (87.31, 130.81, 174.61, 196.00),   # Fadd9
        ],
        "motif": (440.00, 392.00, 349.23, 523.25),
        "pulse_hz_mult": 0.5,
        "pad_lp_hz": 1050.0,
        "bass_drive": 0.20,
        "perc_level": 0.0,
        "target_rms": 0.21,
        "seed": 2202,
    },
    "hero_march": {
        "description": "Driving heroic orchestral fifths and steady bass pulse for rallies & entrances.",
        "bpm": 96.0,
        "chords": [
            (65.41, 98.00, 130.81, 196.00),    # C5
            (77.78, 116.54, 155.56, 233.08),   # Eb5
            (87.31, 130.81, 174.61, 261.63),   # F5
            (98.00, 146.83, 196.00, 293.66),   # G5
        ],
        "motif": (392.00, 466.16, 523.25, 587.33),
        "pulse_hz_mult": 2.0,
        "pad_lp_hz": 1250.0,
        "bass_drive": 0.48,
        "perc_level": 0.14,
        "target_rms": 0.25,
        "seed": 3303,
    },
    "dread_doom": {
        "description": "Dark sub-brass and ominous minor/tritone tension for villain reveals.",
        "bpm": 62.0,
        "chords": [
            (55.00, 82.41, 110.00, 130.81),    # Am low
            (51.91, 77.78, 110.00, 123.47),    # Ab/tritone dread
            (49.00, 73.42, 98.00, 116.54),     # Gm deep
            (46.25, 69.30, 103.83, 130.81),    # F# half-dim tension
        ],
        "motif": (220.00, 207.65, 196.00, 155.56),
        "pulse_hz_mult": 1.0,
        "pad_lp_hz": 440.0,
        "bass_drive": 0.56,
        "perc_level": 0.08,
        "target_rms": 0.24,
        "seed": 4404,
    },
    "combat_surge": {
        "description": "Rhythmic percussive drive and aggressive bass ostinato for action sequences.",
        "bpm": 124.0,
        "chords": [
            (73.42, 110.00, 146.83, 174.61),   # Dm
            (87.31, 130.81, 174.61, 207.65),   # Fm
            (65.41, 98.00, 130.81, 155.56),    # Cm
            (82.41, 123.47, 164.81, 196.00),   # Em
        ],
        "motif": (293.66, 349.23, 440.00, 523.25),
        "pulse_hz_mult": 4.0,
        "pad_lp_hz": 1480.0,
        "bass_drive": 0.65,
        "perc_level": 0.24,
        "target_rms": 0.27,
        "seed": 5505,
    },
    "twist_drop": {
        "description": "Deliberate near-silence tension dip (-26 dB floor) right before plot twists.",
        "bpm": 56.0,
        "chords": [
            (55.00, 82.41, 110.00, 130.81),
            (55.00, 82.41, 103.83, 130.81),
        ],
        "motif": (220.00, 196.00),
        "pulse_hz_mult": 0.5,
        "pad_lp_hz": 260.0,
        "bass_drive": 0.20,
        "perc_level": 0.0,
        "target_rms": SILENCE_FLOOR_LIN,  # intentional -26 dB tension floor
        "seed": 6606,
    },
}

VALID_TRANSITIONS = ("crossfade", "impact_cut", "silence_drop")


def _safe_mood(mood: str) -> str:
    key = str(mood or "").strip().lower()
    if key not in MOOD_PROFILES:
        raise ValueError(f"Unknown mood bucket {mood!r}; expected one of {sorted(MOOD_PROFILES)}")
    return key


def _safe_rms_normalize(stereo: np.ndarray, target_rms: float) -> np.ndarray:
    arr = np.asarray(stereo, dtype=np.float32)
    cur_rms = float(np.sqrt(np.mean(arr ** 2) + 1e-12))
    if cur_rms < 1e-6:
        return np.zeros_like(arr, dtype=np.float32)
    scaled = arr * (float(target_rms) / cur_rms)
    peak = float(np.max(np.abs(scaled)))
    if peak > 0.94:
        scaled *= 0.94 / peak
    return np.nan_to_num(scaled, nan=0.0, posinf=0.0, neginf=0.0).astype(np.float32)


def synthesize_mood_stem(
    mood: str,
    duration_sec: float,
    sr: int = SR,
    seed: int | None = None,
) -> np.ndarray:
    """Deterministically synthesize a musical stereo float32 (N, 2) bed for ``mood``.

    Uses chord progressions, tempo-locked bass pulses, detuned harmonic pads, sparse
    melodic motifs, and optional percussive transients (never a flat single-tone drone).
    """
    mood_key = _safe_mood(mood)
    profile = MOOD_PROFILES[mood_key]
    n_samples = max(sr // 4, int(round(max(0.25, float(duration_sec)) * sr)))
    t = np.arange(n_samples, dtype=np.float64) / sr

    bpm = float(profile["bpm"])
    beat_sec = 60.0 / bpm
    bar_sec = beat_sec * 4.0
    chords: Sequence[tuple[float, ...]] = profile["chords"]
    motif: Sequence[float] = profile["motif"]
    rng = np.random.default_rng(int(profile["seed"] if seed is None else seed))

    pad_l = np.zeros(n_samples, dtype=np.float64)
    pad_r = np.zeros(n_samples, dtype=np.float64)

    # Chord progression: rich orchestral fifths + detuned low-passed sub-brass swells
    n_bars = max(1, int(np.ceil((n_samples / sr) / bar_sec)))
    xfade_n = min(int(0.45 * sr), int(bar_sec * sr * 0.28))
    is_cinematic_brass = mood_key in ("dread_doom", "combat_surge", "hero_march")
    for bar_i in range(n_bars):
        chord = chords[bar_i % len(chords)]
        s0 = int(round(bar_i * bar_sec * sr))
        s1 = min(n_samples, int(round((bar_i + 1) * bar_sec * sr)))
        if s1 <= s0:
            continue
        tb = t[s0:s1]
        tb_rel = tb - tb[0]
        bar_dur = max(0.25, tb_rel[-1] + 1.0 / sr)
        env = np.ones(s1 - s0, dtype=np.float64)
        if xfade_n > 1 and (s1 - s0) > 2 * xfade_n:
            env[:xfade_n] = np.sin(np.linspace(0.0, np.pi * 0.5, xfade_n))
            env[-xfade_n:] = np.cos(np.linspace(0.0, np.pi * 0.5, xfade_n))
        # Slow brassy swell envelope peaking ~55% through each bar
        swell = 0.58 + 0.42 * np.sin(np.pi * np.clip(tb_rel / bar_dur, 0.0, 1.0)) if is_cinematic_brass else 1.0
        cl = np.zeros(s1 - s0, dtype=np.float64)
        cr = np.zeros(s1 - s0, dtype=np.float64)
        root = chord[0]
        # Deep sub-octave + orchestral perfect fifth foundation
        fifth = root * 1.498307  # equal-tempered P5
        if is_cinematic_brass:
            cl += 0.56 * np.sin(2.0 * np.pi * (root * 0.5) * tb) + 0.34 * np.sin(2.0 * np.pi * (fifth * 0.997) * tb + 0.3)
            cr += 0.56 * np.sin(2.0 * np.pi * (root * 0.5) * tb + 0.15) + 0.34 * np.sin(2.0 * np.pi * (fifth * 1.003) * tb + 0.7)
        for v_i, freq in enumerate(chord):
            ph = 0.4 * v_i
            if is_cinematic_brass:
                # Band-limited warm brass additive stack (harmonics 1..6, rolloff 1/k^1.2)
                br_l = np.zeros(s1 - s0, dtype=np.float64)
                br_r = np.zeros(s1 - s0, dtype=np.float64)
                for h_k in range(1, 7):
                    if freq * h_k > 2400.0:
                        break
                    amp = 0.32 / (h_k ** 1.18)
                    br_l += amp * np.sin(2.0 * np.pi * (freq * 0.9955 * h_k) * tb + ph * h_k)
                    br_r += amp * np.sin(2.0 * np.pi * (freq * 1.0045 * h_k) * tb + ph * h_k + 0.55)
                cl += br_l * 0.72
                cr += br_r * 0.72
            else:
                cl += (
                    0.46 * np.sin(2.0 * np.pi * (freq * 0.996) * tb + ph)
                    + 0.22 * np.sin(2.0 * np.pi * (freq * 1.004) * tb + ph * 0.5)
                    + 0.11 * np.sin(2.0 * np.pi * (freq * 2.0) * tb)
                )
                cr += (
                    0.46 * np.sin(2.0 * np.pi * (freq * 1.004) * tb + ph + 0.6)
                    + 0.22 * np.sin(2.0 * np.pi * (freq * 0.996) * tb + ph + 1.1)
                    + 0.11 * np.sin(2.0 * np.pi * (freq * 2.002) * tb + 0.3)
                )
        pad_l[s0:s1] += cl * env * swell
        pad_r[s0:s1] += cr * env * swell

    # Tempo-locked sub-bass pulse
    pulse_freq = (bpm / 60.0) * float(profile["pulse_hz_mult"])
    pulse_env = 0.55 + 0.45 * np.power(0.5 + 0.5 * np.sin(2.0 * np.pi * pulse_freq * t), 2.0)
    bass_root = chords[0][0]
    bass_raw = np.tanh(
        1.85 * (
            np.sin(2.0 * np.pi * bass_root * t)
            + 0.42 * np.sin(2.0 * np.pi * (bass_root * 1.498307) * t)
            + 0.26 * np.sin(2.0 * np.pi * (bass_root * 2.0) * t)
        )
    )
    bass = bass_raw * pulse_env * float(profile["bass_drive"])

    # Melodic motif: low-passed brassy French-horn swells for combat_surge/dread_doom (NO thin plucks!)
    motif_l = np.zeros(n_samples, dtype=np.float64)
    motif_r = np.zeros(n_samples, dtype=np.float64)
    if is_cinematic_brass:
        swell_step = max(beat_sec * 2.0, bar_sec * (0.5 if mood_key == "combat_surge" else 1.0))
        n_swells = max(1, int((n_samples / sr) / swell_step))
        for ni in range(n_swells):
            idx0 = int(round(ni * swell_step * sr))
            note_len = min(n_samples - idx0, int(round(swell_step * 1.18 * sr)))
            if note_len < 64:
                continue
            tn = np.arange(note_len, dtype=np.float64) / sr
            f = motif[ni % len(motif)] * (0.5 if mood_key in ("dread_doom", "combat_surge") else 1.0)
            dur_n = max(0.1, tn[-1])
            horn_env = (1.0 - np.exp(-tn / 0.16)) * np.exp(-tn * 0.9) * np.sin(np.pi * np.clip(tn / dur_n, 0.0, 1.0))
            horn = (
                0.55 * np.sin(2.0 * np.pi * f * tn)
                + 0.36 * np.sin(2.0 * np.pi * (f * 1.498307) * tn + 0.2)
                + 0.22 * np.sin(2.0 * np.pi * (f * 2.0) * tn)
                + 0.10 * np.sin(2.0 * np.pi * (f * 3.0) * tn)
            ) * horn_env * 0.56
            pan = 0.36 + 0.28 * (ni % 2)
            motif_l[idx0 : idx0 + note_len] += horn * (1.0 - pan * 0.35)
            motif_r[idx0 : idx0 + note_len] += horn * (0.65 + pan * 0.35)
        horn_sos = butter(3, min(520.0 if mood_key == "dread_doom" else 880.0, sr * 0.4), btype="low", fs=sr, output="sos")
        motif_l = sosfilt(horn_sos, motif_l)
        motif_r = sosfilt(horn_sos, motif_r)
    else:
        note_step = max(0.35, beat_sec * 2.0)
        n_notes = max(1, int((n_samples / sr) / note_step))
        for ni in range(n_notes):
            idx0 = int(round(ni * note_step * sr))
            note_len = min(n_samples - idx0, int(round(note_step * 1.35 * sr)))
            if note_len < 32:
                continue
            tn = np.arange(note_len, dtype=np.float64) / sr
            f = motif[ni % len(motif)]
            n_env = (1.0 - np.exp(-tn / 0.02)) * np.exp(-tn * 1.85)
            tone = (np.sin(2.0 * np.pi * f * tn) + 0.28 * np.sin(2.0 * np.pi * (f * 2.0) * tn)) * n_env * 0.40
            pan = 0.38 + 0.24 * (ni % 2)
            motif_l[idx0 : idx0 + note_len] += tone * (1.0 - pan * 0.45)
            motif_r[idx0 : idx0 + note_len] += tone * (0.55 + pan * 0.45)

    # Heavy filtered war-drum pulses (taiko body + sub boom + stereo tom accents)
    perc_l = np.zeros(n_samples, dtype=np.float64)
    perc_r = np.zeros(n_samples, dtype=np.float64)
    perc_lvl = float(profile["perc_level"])
    if perc_lvl > 0.0:
        hit_step = beat_sec * (0.5 if mood_key == "combat_surge" else 1.0)
        n_hits = max(1, int((n_samples / sr) / hit_step))
        hit_len = min(int(0.34 * sr), n_samples)
        th = np.arange(hit_len, dtype=np.float64) / sr
        taiko_sub = np.sin(2.0 * np.pi * (96.0 * np.exp(-th * 13.0) + 36.0) * th) * np.exp(-th * 9.5)
        taiko_skin_raw = rng.normal(0.0, 1.0, size=hit_len) * np.exp(-th * 28.0)
        taiko_sos = butter(3, [90.0, min(420.0, sr * 0.4)], btype="band", fs=sr, output="sos")
        taiko_skin = sosfilt(taiko_sos, taiko_skin_raw) * 0.65
        war_drum = np.tanh(1.5 * (taiko_sub + taiko_skin))
        for hi in range(n_hits):
            p0 = int(round(hi * hit_step * sr))
            avail = min(hit_len, n_samples - p0)
            if avail < 16:
                continue
            if mood_key == "dread_doom":
                accent = 1.0 if hi % 4 == 0 else (0.72 if hi % 4 == 3 else 0.22)
            elif mood_key == "combat_surge":
                accent = 1.0 if hi % 4 == 0 else (0.78 if hi % 2 == 0 else 0.45)
            else:
                accent = 1.0 if hi % 2 == 0 else 0.58
            stereo_bal = 0.85 + 0.15 * (1 if hi % 2 == 0 else -1)
            perc_l[p0 : p0 + avail] += war_drum[:avail] * accent * perc_lvl * 2.5 * stereo_bal
            perc_r[p0 : p0 + avail] += war_drum[:avail] * accent * perc_lvl * 2.5 * (2.0 - stereo_bal)
        if mood_key == "combat_surge":
            # Low-passed marching snare/tom pulse instead of thin high-hat fizz
            tom_n = min(int(0.14 * sr), n_samples)
            tt = np.arange(tom_n, dtype=np.float64) / sr
            tom = np.sin(2.0 * np.pi * (148.0 * np.exp(-tt * 19.0) + 64.0) * tt) * np.exp(-tt * 16.0)
            tom_step = beat_sec * 0.25
            for ti in range(max(1, int((n_samples / sr) / tom_step))):
                if ti % 4 in (1, 3):
                    p0 = int(round(ti * tom_step * sr))
                    avail = min(tom_n, n_samples - p0)
                    if avail >= 16:
                        perc_l[p0 : p0 + avail] += tom[:avail] * (0.14 if ti % 4 == 1 else 0.08)
                        perc_r[p0 : p0 + avail] += tom[:avail] * (0.08 if ti % 4 == 1 else 0.14)

    # Filter pad warmly (keep low-brass weight, zero harsh digital fizz)
    lp_hz = min(float(profile["pad_lp_hz"]) * (0.85 if mood_key == "combat_surge" else 1.0), sr * 0.42)
    pad_sos = butter(4 if is_cinematic_brass else 3, lp_hz, btype="low", fs=sr, output="sos")
    pad_l_f = sosfilt(pad_sos, pad_l)
    pad_r_f = sosfilt(pad_sos, pad_r)

    stereo = np.stack(
        [
            pad_l_f * 0.52 + bass + motif_l + perc_l,
            pad_r_f * 0.52 + bass + motif_r + perc_r,
        ],
        axis=1,
    ).astype(np.float32)

    return _safe_rms_normalize(stereo, float(profile["target_rms"]))


def resolve_mood_stem(
    mood: str,
    duration_sec: float,
    bgm_dir: Path | str = DEFAULT_BGM_DIR,
    track: str | None = None,
    track_index: int = 0,
    cache_dir: Path | str | None = None,
    sr: int = SR,
) -> tuple[np.ndarray, str]:
    """Resolve user drop-in BGM file first, falling back to deterministic local synthesis."""
    mood_key = _safe_mood(mood)
    base_dir = Path(bgm_dir)

    # 1. Explicit track override path
    if track:
        cand = Path(track)
        if not cand.is_absolute():
            alt = base_dir / track
            cand = alt if alt.exists() else (ROOT / track)
        if cand.exists() and cand.is_file():
            decoded = audio_master.decode_audio_stereo(cand, sr=sr)
            return _loop_or_trim(decoded, duration_sec, sr), f"file:{cand.name}"

    # 2. Drop-in folder: <bgm_dir>/<mood>/*.wav|*.mp3|*.ogg
    mood_folder = base_dir / mood_key
    if mood_folder.exists() and mood_folder.is_dir():
        files = sorted(
            p for p in mood_folder.iterdir()
            if p.is_file() and p.suffix.lower() in AUDIO_EXTS
        )
        if files:
            chosen = files[int(track_index) % len(files)]
            decoded = audio_master.decode_audio_stereo(chosen, sr=sr)
            return _loop_or_trim(decoded, duration_sec, sr), f"dropin:{mood_key}/{chosen.name}"

    # 3. Deterministic local synthesis (+ optional disk cache)
    if cache_dir is not None:
        cdir = Path(cache_dir)
        cdir.mkdir(parents=True, exist_ok=True)
        h = hashlib.sha256(f"{mood_key}:{round(duration_sec, 2)}:{sr}".encode("utf-8")).hexdigest()[:10]
        cached_wav = cdir / f"_synth_{mood_key}_{h}.wav"
        if cached_wav.exists():
            return audio_master.decode_audio_stereo(cached_wav, sr=sr), f"cache:{cached_wav.name}"
        stem = synthesize_mood_stem(mood_key, duration_sec, sr=sr)
        audio_master.write_wav_float32_as_16(cached_wav, stem, sr=sr)
        return stem, f"synth:{mood_key}"

    return synthesize_mood_stem(mood_key, duration_sec, sr=sr), f"synth:{mood_key}"


def _loop_or_trim(clip: np.ndarray, duration_sec: float, sr: int = SR) -> np.ndarray:
    target_n = max(1, int(round(max(0.1, duration_sec) * sr)))
    if len(clip) == 0:
        return np.zeros((target_n, 2), dtype=np.float32)
    if len(clip) >= target_n:
        return clip[:target_n].astype(np.float32, copy=True)
    reps = int(np.ceil(target_n / len(clip)))
    tiled = np.tile(clip, (reps, 1))[:target_n]
    return tiled.astype(np.float32, copy=True)


def _resolve_impact_cut_sfx(sr: int = SR) -> tuple[np.ndarray | None, str]:
    """Resolve a riser or impact SFX from pipeline/sfx/manifest.json for impact_cut transitions."""
    candidates: list[Path] = []
    if SFX_MANIFEST_PATH.exists():
        try:
            manifest = json.loads(SFX_MANIFEST_PATH.read_text(encoding="utf-8"))
            for cat in ("impact", "riser"):
                for item in manifest.get("bundled", []):
                    if item.get("category") == cat:
                        rel = str(item.get("file", "")).replace("\\", "/")
                        p = SFX_DIR / rel
                        if p.exists():
                            candidates.append(p)
                            break
        except Exception:
            pass

    for p in candidates:
        try:
            clip = audio_master.decode_audio_stereo(p, sr=sr)
            if len(clip) > 64:
                return clip, p.relative_to(SFX_DIR).as_posix()
        except Exception:
            continue

    # Zero-dependency fallback impact hit
    dur_n = int(0.42 * sr)
    t = np.arange(dur_n, dtype=np.float64) / sr
    hit = np.sin(2.0 * np.pi * (120.0 * np.exp(-t * 14.0) + 42.0) * t) * np.exp(-t * 9.0)
    return np.stack([hit, hit], axis=1).astype(np.float32) * 0.55, "synth:impact_cut_fallback"


def _compute_energy_telemetry(
    stereo: np.ndarray,
    total_frames: int,
    fps: int,
    active_moods: list[str],
    segments_meta: list[dict[str, Any]],
    sr: int = SR,
) -> dict[str, Any]:
    """Extract normalized per-frame [0..1] rms, bass (<150 Hz), and presence (300-3400 Hz) curves."""
    mono = np.nan_to_num(stereo.mean(axis=1).astype(np.float64), nan=0.0)
    n = len(mono)

    if n >= 64:
        bass_sos = butter(3, min(150.0, sr * 0.4), btype="low", fs=sr, output="sos")
        pres_sos = butter(2, [300.0, min(3400.0, sr * 0.42)], btype="band", fs=sr, output="sos")
        bass_sig = sosfilt(bass_sos, mono)
        pres_sig = sosfilt(pres_sos, mono)
    else:
        bass_sig = mono
        pres_sig = mono

    spf = max(1, int(round(sr / max(1, fps))))
    rms_raw = np.zeros(total_frames, dtype=np.float64)
    bass_raw = np.zeros(total_frames, dtype=np.float64)
    pres_raw = np.zeros(total_frames, dtype=np.float64)

    for f in range(total_frames):
        s0 = f * spf
        s1 = min(n, s0 + spf)
        if s0 >= n or s1 <= s0:
            break
        seg = mono[s0:s1]
        rms_raw[f] = float(np.sqrt(np.mean(seg ** 2) + 1e-12))
        bass_raw[f] = float(np.sqrt(np.mean(bass_sig[s0:s1] ** 2) + 1e-12))
        pres_raw[f] = float(np.sqrt(np.mean(pres_sig[s0:s1] ** 2) + 1e-12))

    def _norm01(arr: np.ndarray) -> list[float]:
        peak = float(np.max(arr)) if len(arr) else 0.0
        if peak <= 1e-9:
            return [0.0] * len(arr)
        return [round(float(np.clip(v / peak, 0.0, 1.0)), 4) for v in arr]

    return {
        "fps": int(fps),
        "totalFrames": int(total_frames),
        "rms": _norm01(rms_raw),
        "bass": _norm01(bass_raw),
        "presence": _norm01(pres_raw),
        "activeMoodByFrame": active_moods[:total_frames],
        "segments": segments_meta,
    }


def render_dynamic_bgm(
    timeline_cues: Sequence[Mapping[str, Any]],
    total_duration_sec: float,
    vo_stereo: np.ndarray | None = None,
    bgm_dir: Path | str = DEFAULT_BGM_DIR,
    fps: int = DEFAULT_FPS,
    sr: int = SR,
    bed_db: float = DEFAULT_BED_DB,
    cache_dir: Path | str | None = None,
    duck_db: float = -10.0,
    pocket_db: float = -5.0,
) -> tuple[np.ndarray, dict[str, Any]]:
    """Assemble a dynamic multi-mood stereo BGM bed with crossfade/impact_cut/silence_drop
    transitions, optional dialogue-aware ducking + vocal pocket EQ, and per-frame telemetry."""
    if not timeline_cues:
        raise ValueError("timeline_cues must contain at least one mood cue")

    safe_dur = max(0.5, float(total_duration_sec))
    total_samples = int(round(safe_dur * sr))
    total_frames = max(1, int(round(safe_dur * fps)))

    sorted_cues = sorted(timeline_cues, key=lambda c: float(c.get("startSec", 0.0)))
    mix = np.zeros((total_samples, 2), dtype=np.float32)
    active_moods: list[str] = [_safe_mood(str(sorted_cues[0].get("mood", "mystery_pulse")))] * total_frames
    segments_meta: list[dict[str, Any]] = []

    impact_clip: np.ndarray | None = None
    impact_source = ""

    for idx, cue in enumerate(sorted_cues):
        mood = _safe_mood(str(cue.get("mood", "mystery_pulse")))
        start_s = max(0.0, min(safe_dur, float(cue.get("startSec", 0.0))))
        if "endSec" in cue and cue["endSec"] is not None:
            end_s = max(start_s, min(safe_dur, float(cue["endSec"])))
        elif idx + 1 < len(sorted_cues):
            end_s = max(start_s, min(safe_dur, float(sorted_cues[idx + 1].get("startSec", safe_dur))))
        else:
            end_s = safe_dur

        transition = str(cue.get("transition", "crossfade" if idx > 0 else "none")).strip().lower()
        if idx > 0 and transition not in VALID_TRANSITIONS:
            raise ValueError(f"Invalid transition {transition!r}; expected one of {VALID_TRANSITIONS}")

        fade_sec = max(0.05, float(cue.get("transitionSec", DEFAULT_CROSSFADE_SEC)))
        drop_sec = max(0.15, float(cue.get("dropSec", DEFAULT_DROP_SEC)))
        cue_gain = float(cue.get("gain", 1.0))

        seg_start_i = int(round(start_s * sr))
        seg_end_i = int(round(end_s * sr))
        seg_len = seg_end_i - seg_start_i
        if seg_len <= 0:
            continue

        # Extend incoming stem slightly for overlap on crossfades
        pad_pre = int(round(fade_sec * 0.5 * sr)) if (idx > 0 and transition == "crossfade") else 0
        pad_post = (
            int(round(float(sorted_cues[idx + 1].get("transitionSec", DEFAULT_CROSSFADE_SEC)) * 0.5 * sr))
            if (idx + 1 < len(sorted_cues) and str(sorted_cues[idx + 1].get("transition", "crossfade")).lower() == "crossfade")
            else 0
        )
        place_start = max(0, seg_start_i - pad_pre)
        place_end = min(total_samples, seg_end_i + pad_post)
        place_len = place_end - place_start

        stem, source_label = resolve_mood_stem(
            mood=mood,
            duration_sec=place_len / sr,
            bgm_dir=bgm_dir,
            track=cue.get("track"),
            track_index=int(cue.get("trackIndex", 0)),
            cache_dir=cache_dir,
            sr=sr,
        )
        seg = stem[:place_len].astype(np.float32, copy=True) * cue_gain

        # Apply transition envelope shaping
        if idx > 0 and transition == "crossfade":
            ov = min(place_len, max(16, int(round(fade_sec * sr))))
            fi = np.sin(np.linspace(0.0, np.pi * 0.5, ov, dtype=np.float32))
            seg[:ov] *= fi[:, None]
            # Equal-power fade-out of existing bed across the overlap window
            mix_ov_end = min(total_samples, place_start + ov)
            actual_ov = mix_ov_end - place_start
            if actual_ov > 0:
                fo = np.cos(np.linspace(0.0, np.pi * 0.5, actual_ov, dtype=np.float32))
                mix[place_start:mix_ov_end] *= fo[:, None]
        elif idx > 0 and transition == "silence_drop":
            # Fast 0.12s dip on existing bed to -26 dB floor, hold dropSec, then slam in
            ramp_n = max(16, int(round(DEFAULT_DROP_RAMP_SEC * sr)))
            hold_n = max(16, int(round(drop_sec * sr)))
            dip_start = max(0, seg_start_i - hold_n)
            ramp_start = max(0, dip_start - ramp_n)
            if dip_start > ramp_start:
                r_env = np.linspace(1.0, SILENCE_FLOOR_LIN, dip_start - ramp_start, dtype=np.float32)
                mix[ramp_start:dip_start] *= r_env[:, None]
            if seg_start_i > dip_start:
                mix[dip_start:seg_start_i] *= SILENCE_FLOOR_LIN
            atk_n = min(place_len, int(0.04 * sr))
            if atk_n > 1:
                seg[:atk_n] *= np.linspace(SILENCE_FLOOR_LIN, 1.0, atk_n, dtype=np.float32)[:, None]
        elif idx > 0 and transition == "impact_cut":
            # Crisp cut masked by J-cut 4-6f transition hit aligned to transient onset
            cut_fo = min(seg_start_i, int(0.03 * sr))
            if cut_fo > 1:
                mix[seg_start_i - cut_fo : seg_start_i] *= np.linspace(1.0, 0.0, cut_fo, dtype=np.float32)[:, None]
            if impact_clip is None:
                impact_clip, impact_source = _resolve_impact_cut_sfx(sr=sr)
            if impact_clip is not None and len(impact_clip) > 16:
                onset = audio_master.align_sfx_onset(impact_clip, sr=sr)
                jcut_samples = int(round((DEFAULT_JCUT_FRAMES / max(1, fps)) * sr))
                sfx_start = max(0, seg_start_i - jcut_samples - onset)
                avail = min(len(impact_clip), total_samples - sfx_start)
                if avail > 0:
                    mix[sfx_start : sfx_start + avail] += impact_clip[:avail] * 0.42
        else:
            # First cue clean 0.25s fade-in
            fi_n = min(place_len, int(0.25 * sr))
            if fi_n > 1:
                seg[:fi_n] *= np.linspace(0.0, 1.0, fi_n, dtype=np.float32)[:, None]

        # Clean tail fade-out on final segment
        if idx == len(sorted_cues) - 1:
            fo_n = min(place_len, int(0.45 * sr))
            if fo_n > 1:
                seg[-fo_n:] *= np.linspace(1.0, 0.0, fo_n, dtype=np.float32)[:, None]

        mix[place_start:place_end] += seg

        # Record frame-level mood label & metadata
        f0 = max(0, min(total_frames, int(round(start_s * fps))))
        f1 = max(f0, min(total_frames, int(round(end_s * fps))))
        for f in range(f0, f1):
            active_moods[f] = mood

        meta_entry: dict[str, Any] = {
            "mood": mood,
            "source": source_label,
            "startSec": round(start_s, 3),
            "endSec": round(end_s, 3),
            "startFrame": f0,
            "endFrame": f1,
            "transition": transition,
        }
        if idx > 0 and transition == "impact_cut":
            meta_entry["impactSfx"] = impact_source
        segments_meta.append(meta_entry)

    # Apply dialogue-aware vocal pocket EQ (-5 dB 380-2800 Hz) + speech ducking
    if vo_stereo is not None and len(vo_stereo) > 0:
        presence = audio_master.compute_vocal_presence(vo_stereo, total_samples, sr=sr)
        mix = audio_master.apply_vocal_pocket_eq(mix, presence, extra_duck_db=pocket_db, sr=sr)
        duck_curve = audio_master.compute_speech_duck_curve(
            vo_stereo, total_samples, duck_db=duck_db, sr=sr, presence=presence
        )
        mix *= duck_curve

    # Final target bed level (-18..-20 dB RMS) and anti-clip ceiling
    target_lin = float(10.0 ** (float(bed_db) / 20.0))
    cur_rms = float(np.sqrt(np.mean(mix ** 2) + 1e-12))
    if cur_rms > 1e-6:
        mix *= target_lin / cur_rms
    peak = float(np.max(np.abs(mix)))
    if peak > 0.94:
        mix *= 0.94 / peak
    mix = np.nan_to_num(mix, nan=0.0, posinf=0.0, neginf=0.0).astype(np.float32)

    energy = _compute_energy_telemetry(mix, total_frames, fps, active_moods, segments_meta, sr=sr)
    return mix, energy


def build_dynamic_bgm_from_file(
    timeline_path: Path | str,
    out_wav: Path | str,
    out_energy: Path | str | None = None,
    duration_sec: float | None = None,
    vo_path: Path | str | None = None,
    bgm_dir: Path | str = DEFAULT_BGM_DIR,
    fps: int = DEFAULT_FPS,
    bed_db: float = DEFAULT_BED_DB,
    cache_dir: Path | str | None = None,
) -> dict[str, Any]:
    """Load ``bgm_timeline.json``, render dynamic stereo WAV, and export BOM-free ``audio_energy.json``."""
    t_path = Path(timeline_path)
    raw = json.loads(t_path.read_text(encoding="utf-8"))
    cues = raw["segments"] if isinstance(raw, dict) and "segments" in raw else raw
    if not isinstance(cues, list) or not cues:
        raise ValueError(f"Invalid bgm_timeline.json (expected non-empty list or {{'segments': [...]}}): {t_path}")

    inferred_dur = max(float(c.get("endSec", c.get("startSec", 0.0))) for c in cues)
    vo_stereo: np.ndarray | None = None
    if vo_path:
        vp = Path(vo_path)
        if not vp.exists():
            raise FileNotFoundError(f"VO file not found: {vp}")
        vo_stereo = audio_master.decode_audio_stereo(vp, sr=SR)
        if duration_sec is None:
            inferred_dur = max(inferred_dur, len(vo_stereo) / SR)

    final_dur = float(duration_sec) if duration_sec is not None else max(1.0, inferred_dur)
    mix, energy = render_dynamic_bgm(
        timeline_cues=cues,
        total_duration_sec=final_dur,
        vo_stereo=vo_stereo,
        bgm_dir=bgm_dir,
        fps=fps,
        bed_db=bed_db,
        cache_dir=cache_dir,
    )

    wav_dst = Path(out_wav)
    wav_dst.parent.mkdir(parents=True, exist_ok=True)
    audio_master.write_wav_float32_as_16(wav_dst, mix, sr=SR)

    if out_energy is not None:
        write_json_utf8_no_bom(out_energy, energy)

    return energy


def main() -> None:
    ap = argparse.ArgumentParser(description="Build dynamic vibe-switching multi-BGM master WAV & audio_energy.json.")
    ap.add_argument("--timeline", required=True, help="Path to bgm_timeline.json")
    ap.add_argument("--duration", type=float, default=None, help="Total duration in seconds (optional; auto-inferred)")
    ap.add_argument("--vo", default=None, help="Optional mastered VO WAV for dialogue-aware ducking & pocket EQ")
    ap.add_argument("--out-wav", required=True, help="Output 48 kHz stereo pcm_s16le WAV path")
    ap.add_argument("--out-energy", default=None, help="Output BOM-free audio_energy.json path")
    ap.add_argument("--fps", type=int, default=DEFAULT_FPS)
    ap.add_argument("--bgm-dir", default=str(DEFAULT_BGM_DIR))
    ap.add_argument("--cache-dir", default=None, help="Optional folder for caching synthesized mood stems")
    ap.add_argument("--bed-db", type=float, default=DEFAULT_BED_DB, help="Target RMS bed level in dBFS (-18..-20)")
    args = ap.parse_args()

    energy = build_dynamic_bgm_from_file(
        timeline_path=args.timeline,
        out_wav=args.out_wav,
        out_energy=args.out_energy,
        duration_sec=args.duration,
        vo_path=args.vo,
        bgm_dir=args.bgm_dir,
        fps=args.fps,
        bed_db=args.bed_db,
        cache_dir=args.cache_dir,
    )
    print(
        f"BGM Director Ready -> {args.out_wav} | "
        f"{energy['totalFrames']}f @ {energy['fps']}fps | {len(energy['segments'])} segments"
    )
    if args.out_energy:
        print(f"Audio Energy JSON -> {args.out_energy}")


if __name__ == "__main__":
    main()
