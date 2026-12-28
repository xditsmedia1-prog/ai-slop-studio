"""Master Avengers: Doomsday VO & BGM (-14.0 LUFS / <= -1.0 dBTP, 0.15s lead-in, 48 kHz stereo),
align CPU int8 Faster-Whisper word timestamps with 100% spoken-word coverage,
auto-align the 6 beat boundaries from spoken phrases, wire dramatic SFX cues,
and emit output/doomsday_short/doomsday_props.json for DoomsdaySecretsVerticalShort."""
from __future__ import annotations

import difflib
import json
import re
import shutil
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

from typing import Any

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from pipeline.brand_config import get_brand_watermark  # noqa: E402
from pipeline import audio_master  # noqa: E402

DOOMSDAY_AUDIO_DIR = ROOT / "remotion-engine" / "public" / "audio" / "doomsday_short"
MASTER_VO_PATH = DOOMSDAY_AUDIO_DIR / "doomsday_vo_master.wav"
MASTER_BGM_PATH = DOOMSDAY_AUDIO_DIR / "doomsday_bgm.wav"
DOOMSDAY_SFX_DIR = DOOMSDAY_AUDIO_DIR / "sfx"
PIPELINE_SFX_DIR = ROOT / "pipeline" / "sfx"

OUT_DIR = ROOT / "output" / "doomsday_short"
OUT_PROPS_PATH = OUT_DIR / "doomsday_props.json"
OUT_WHISPER_PATH = OUT_DIR / "doomsday_whisper_words.json"

FPS = 30
SR = 48000
CAPTION_Y = 1324
LEAD_IN_SEC = 0.15
TAIL_HOLD_SEC = 0.45  # 13-14f clean hold after final spoken word

SCENE_ORDER = [
    "hook_double_shock",
    "end_of_time",
    "world_heart_ripped",
    "odinforce_mask_rip",
    "buried_thousands",
    "one_stark_missed",
]

BEAT_ANCHOR_PHRASES: list[tuple[str, list[str], float]] = [
    ("end_of_time", ["when", "thor"], 0.14),
    ("world_heart_ripped", ["because", "doom"], 0.30),
    ("odinforce_mask_rip", ["so", "thor"], 0.48),
    ("buried_thousands", ["before", "thor"], 0.66),
    ("one_stark_missed", ["wait"], 0.84),
]

ACCENT_PRIORITY_WORDS = {
    "DOOM", "STARK", "STARK'S", "TONY", "LOKI", "WOOD", "THOR", "STEVE",
    "YGGDRASIL", "MULTIVERSE", "HEART", "ODINFORCE", "FREEZES", "SCARRED",
    "BLASTS", "THOUSANDS", "BURIED", "WAIT", "SURVIVOR", "LEFT", "LEFT?",
    "FACE", "FACE?", "HUNTED", "SWING", "RIPPED",
}

ACCENT_COLORS_BY_SCENE: dict[str, list[str]] = {
    "hook_double_shock": ["#35FF6A", "#FF9524", "#A78BFA"],
    "end_of_time": ["#FFD45C", "#38BDF8", "#2AF598"],
    "world_heart_ripped": ["#2AF598", "#A78BFA", "#35FF6A"],
    "odinforce_mask_rip": ["#FFD45C", "#38BDF8", "#FF9524"],
    "buried_thousands": ["#EF4444", "#F97316", "#FFD45C"],
    "one_stark_missed": ["#38BDF8", "#EF4444", "#35FF6A"],
}


def sanitize_caption_word(word: str) -> str:
    """Strip trailing periods, commas, semicolons, and exclamation marks (keep ? for questions)."""
    return re.sub(r"[.,;!]+$", "", word.strip()).upper()


def _norm_tok(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower())


def normalize_whisper_asr_words(whisper_words: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Repair known Whisper base.en homophones (e.g. '-star key for God' -> 'Stark he forgot') cleanly."""
    out: list[dict[str, Any]] = []
    i = 0
    while i < len(whisper_words):
        cur = whisper_words[i]
        c_norm = _norm_tok(cur["word"])
        if i + 1 < len(whisper_words):
            nxt = whisper_words[i + 1]
            n_norm = _norm_tok(nxt["word"])
            if c_norm == "star" and n_norm == "key":
                out.append({"word": "Stark", "start": cur["start"], "end": cur["end"]})
                out.append({"word": "he", "start": nxt["start"], "end": nxt["end"]})
                i += 2
                continue
            if c_norm == "for" and n_norm == "god" and i + 2 < len(whisper_words) and _norm_tok(whisper_words[i + 2]["word"]) == "to":
                out.append({"word": "forgot", "start": cur["start"], "end": nxt["end"]})
                i += 2
                continue
        out.append(dict(cur))
        i += 1
    return out


def _run(cmd: list[str], cwd: Path | None = None) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        cmd,
        cwd=str(cwd) if cwd else None,
        check=True,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )


def discover_raw_vo(search_dir: Path = OUT_DIR) -> Path:
    """Auto-discover output/doomsday_short/doomsday_vo_raw.wav or .mp3."""
    for ext in (".wav", ".mp3", ".m4a", ".flac"):
        cand = search_dir / f"doomsday_vo_raw{ext}"
        if cand.exists():
            return cand
    raise FileNotFoundError(
        f"Missing raw voiceover in {search_dir}: expected doomsday_vo_raw.wav or doomsday_vo_raw.mp3"
    )


def probe_duration(path: Path) -> float:
    out = _run([
        "ffprobe",
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        str(path),
    ]).stdout.strip()
    return float(out)


def measure_ebur128(path: Path) -> tuple[float, float]:
    return audio_master.measure_lufs(path)


def master_voiceover(raw_vo: Path, out_vo: Path) -> float:
    """Master VO via pipeline/audio_master.py DSP + 0.15s lead-in, 0.45s tail pad,
    48 kHz stereo PCM WAV, 2-pass loudnorm to -14.0 LUFS / <= -1.0 dBTP."""
    if not raw_vo.exists():
        raise FileNotFoundError(f"Missing raw voiceover: {raw_vo}")
    out_vo.parent.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix="doomsday_vo_") as td:
        tmp_dir = Path(td)
        raw_stereo = audio_master.decode_audio_stereo_memmap(raw_vo, tmp_dir / "raw.f32le", SR)
        hp_stereo = audio_master._create_memmap(tmp_dir / "hp.f32le", raw_stereo.shape, dtype=np.float32)
        try:
            audio_master.highpass_dialogue(raw_stereo, cutoff_hz=75.0, sr=SR, out=hp_stereo)
            hp_wav = tmp_dir / "hp.wav"
            audio_master.write_wav_float32_as_16(hp_wav, np.asarray(hp_stereo), SR)
        finally:
            audio_master._close_memmaps([raw_stereo, hp_stereo])

        pre_wav = tmp_dir / "pre.wav"
        base_af = (
            "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-55dB,"
            "areverse,silenceremove=start_periods=1:start_duration=0.04:start_threshold=-55dB,areverse,"
            "acompressor=threshold=-20dB:ratio=1.8:attack=12:release=120:makeup=1.5,"
            f"adelay={int(round(LEAD_IN_SEC * 1000))}|{int(round(LEAD_IN_SEC * 1000))},"
            f"apad=pad_dur={TAIL_HOLD_SEC:.2f},"
            "aresample=48000,aformat=channel_layouts=stereo"
        )
        _run([
            "ffmpeg", "-y", "-i", str(hp_wav), "-af", base_af,
            "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(pre_wav),
        ])

        p1 = subprocess.run(
            ["ffmpeg", "-y", "-i", str(pre_wav), "-af", "loudnorm=I=-14.0:TP=-1.0:LRA=7:print_format=json", "-f", "null", "-"],
            capture_output=True, text=True, encoding="utf-8", errors="replace", check=True,
        )
        m = re.search(r"\{[\s\S]*?\}", p1.stderr)
        if not m:
            raise RuntimeError(f"Failed to parse loudnorm pass-1 JSON:\n{p1.stderr}")
        stats = json.loads(m.group(0))

        pass2_af = (
            f"loudnorm=I=-14.0:TP=-1.0:LRA=7:linear=true:"
            f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
            f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
            f"offset={stats['target_offset']}"
        )
        _run([
            "ffmpeg", "-y", "-i", str(pre_wav), "-af", pass2_af,
            "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(out_vo),
        ])

    return probe_duration(out_vo)


def run_whisper_cpu_int8(audio_path: Path) -> list[dict[str, Any]]:
    from faster_whisper import WhisperModel  # type: ignore

    pcm = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(audio_path),
        "-f", "f32le", "-ac", "1", "-ar", "16000", "pipe:1",
    ])
    audio_np = np.frombuffer(pcm, dtype=np.float32).copy()
    model = WhisperModel("base.en", device="cpu", compute_type="int8")
    segments_gen, _ = model.transcribe(audio_np, word_timestamps=True)
    words: list[dict[str, Any]] = []
    for seg in segments_gen:
        for w in seg.words or []:
            tok = w.word.strip()
            if tok:
                words.append({
                    "word": tok,
                    "start": round(float(w.start), 3),
                    "end": round(float(w.end), 3),
                })
    return words


def find_phrase_start_sec(
    whisper_words: list[dict[str, Any]],
    phrase_tokens: list[str],
    min_sec: float = 0.0,
) -> float | None:
    """Locate the first occurrence of `phrase_tokens` after `min_sec` in Whisper words."""
    norms = [_norm_tok(w["word"]) for w in whisper_words]
    n_len = len(phrase_tokens)
    for i in range(len(norms) - n_len + 1):
        if whisper_words[i]["start"] < min_sec:
            continue
        if norms[i : i + n_len] == phrase_tokens:
            return float(whisper_words[i]["start"])
    return None


def compute_beat_boundaries(
    whisper_words: list[dict[str, Any]],
    total_sec: float,
) -> tuple[dict[str, int], dict[str, tuple[int, int]], int, float]:
    """Auto-align the 6 beat boundaries from spoken phrases with clean fallback ratios."""
    total_frames = max(180, int(round(total_sec * FPS)))
    cut_frames: list[int] = [0]
    last_sec = 0.0

    for idx, (_scene_id, phrase, fallback_ratio) in enumerate(BEAT_ANCHOR_PHRASES):
        found_sec = find_phrase_start_sec(whisper_words, phrase, min_sec=last_sec + 0.5)
        if found_sec is None and len(phrase) > 1:
            found_sec = find_phrase_start_sec(whisper_words, [phrase[0]], min_sec=last_sec + 0.8)
        if found_sec is None:
            found_sec = total_sec * fallback_ratio
        last_sec = found_sec
        remaining_beats = len(BEAT_ANCHOR_PHRASES) - idx
        min_f = cut_frames[-1] + 45
        max_f = total_frames - remaining_beats * 45
        cut_f = max(min_f, min(max_f, int(round(found_sec * FPS)) - 2))
        cut_frames.append(cut_f)

    cut_frames.append(total_frames)

    beat_frames: dict[str, int] = {}
    scene_windows: dict[str, tuple[int, int]] = {}
    for idx, scene_id in enumerate(SCENE_ORDER):
        sf = cut_frames[idx]
        ef = cut_frames[idx + 1]
        beat_frames[scene_id] = ef - sf
        scene_windows[scene_id] = (sf, ef)
    beat_frames["cta"] = 0

    b4_start, b4_end = scene_windows["odinforce_mask_rip"]
    freeze_sec = find_phrase_start_sec(whisper_words, ["thor", "freezes"], min_sec=b4_start / FPS)
    if freeze_sec is None:
        freeze_sec = find_phrase_start_sec(whisper_words, ["freezes"], min_sec=b4_start / FPS)
    freeze_local = (
        max(45, min(b4_end - b4_start - 45, int(round(freeze_sec * FPS)) - b4_start))
        if freeze_sec is not None
        else (b4_end - b4_start) // 2
    )

    wait_sec = scene_windows["one_stark_missed"][0] / FPS
    return beat_frames, scene_windows, freeze_local, wait_sec


def _pick_accent_index(words: list[str]) -> int:
    for i, w in enumerate(words):
        if w in ACCENT_PRIORITY_WORDS or w.rstrip("?") in ACCENT_PRIORITY_WORDS:
            return i
    best_i = 0
    best_len = -1
    for i, w in enumerate(words):
        clean_len = len(_norm_tok(w))
        if clean_len > best_len:
            best_len = clean_len
            best_i = i
    return best_i


def build_captions_from_whisper(
    whisper_words: list[dict[str, Any]],
    scene_windows: dict[str, tuple[int, int]],
) -> list[dict[str, Any]]:
    """Group 100% of spoken Whisper words into clean 2-4 word uppercase caption chunks (y=1324)."""
    if not whisper_words:
        raise ValueError("Whisper returned zero words")

    # Assign each spoken word to its active beat
    by_scene: dict[str, list[dict[str, Any]]] = {sid: [] for sid in SCENE_ORDER}
    for w in whisper_words:
        cleaned = sanitize_caption_word(w["word"])
        if not cleaned or not _norm_tok(cleaned):
            continue
        wf = int(round(float(w["start"]) * FPS))
        assigned = SCENE_ORDER[-1]
        for sid in SCENE_ORDER:
            sf, ef = scene_windows[sid]
            if sf <= wf < ef:
                assigned = sid
                break
            if wf < sf:
                assigned = sid
                break
        by_scene[assigned].append({
            "word": cleaned,
            "start": float(w["start"]),
            "end": float(w["end"]),
        })

    captions_out: list[dict[str, Any]] = []
    prev_end = 0
    for sid in SCENE_ORDER:
        items = by_scene[sid]
        if not items:
            continue
        sf_win, ef_win = scene_windows[sid]
        palette = ACCENT_COLORS_BY_SCENE[sid]
        idx = 0
        chunk_idx = 0
        while idx < len(items):
            remaining = len(items) - idx
            if remaining <= 4:
                take = remaining
            elif remaining == 5:
                take = 3
            else:
                take = 3
            group = items[idx : idx + take]
            idx += take

            c_start = max(prev_end, sf_win, int(round(group[0]["start"] * FPS)))
            c_end_raw = int(round(group[-1]["end"] * FPS)) + 3
            next_start = int(round(items[idx]["start"] * FPS)) if idx < len(items) else ef_win
            c_end = max(c_start + 8, min(ef_win, max(c_end_raw, next_start)))
            if c_start >= ef_win:
                c_start = max(prev_end, ef_win - 8)
                c_end = ef_win

            words_list = [g["word"] for g in group]
            captions_out.append({
                "startFrame": c_start,
                "endFrame": c_end,
                "words": words_list,
                "accentWordIndex": _pick_accent_index(words_list),
                "accentColor": palette[chunk_idx % len(palette)],
                "y": CAPTION_Y,
            })
            prev_end = c_end
            chunk_idx += 1

    return captions_out


def assert_full_whisper_coverage(
    whisper_words: list[dict[str, Any]],
    captions_out: list[dict[str, Any]],
) -> None:
    """Assert 100% of spoken Faster-Whisper words map into emitted captions with zero dropped phrases."""
    normalized = normalize_whisper_asr_words(whisper_words)
    w_norms = [_norm_tok(w["word"]) for w in normalized if _norm_tok(w["word"])]
    c_norms: list[str] = []
    for cap in captions_out:
        for w in cap["words"]:
            n = _norm_tok(w)
            if n:
                c_norms.append(n)

    if w_norms != c_norms:
        diff = list(difflib.unified_diff(w_norms, c_norms, fromfile="whisper", tofile="captions", lineterm=""))
        raise AssertionError("Caption coverage mismatch — skipped or altered spoken phrase:\n" + "\n".join(diff))

    for cap in captions_out:
        if not (1 <= len(cap["words"]) <= 4):
            raise AssertionError(f"Caption chunk word count out of 1..4 range: {cap['words']}")
        for w in cap["words"]:
            if re.search(r"[.,;!]$", w):
                raise AssertionError(f"Stray trailing punctuation in caption word: {w!r}")


def prepare_sfx_bank() -> dict[str, str]:
    """Copy word-locked CC0 SFX files into remotion-engine/public/audio/doomsday_short/sfx/."""
    DOOMSDAY_SFX_DIR.mkdir(parents=True, exist_ok=True)
    sources = {
        "hook_slam": PIPELINE_SFX_DIR / "impact" / "fs-177242-cinematic-impact.ogg",
        "glitch_cut": PIPELINE_SFX_DIR / "glitch" / "kenney-interface-glitch-002.ogg",
        "world_heart_rip": PIPELINE_SFX_DIR / "impact" / "fs-222517-dramatic-hit.ogg",
        "odinforce_thunder": PIPELINE_SFX_DIR / "cinematic" / "_synth_force_lightning.wav",
        "mask_rip_hit": PIPELINE_SFX_DIR / "cinematic" / "_synth_mask_seal.wav",
        "crimson_blast": PIPELINE_SFX_DIR / "impact" / "kenney-sci-lowfrequency-explosion-000.ogg",
        "pod_streak": PIPELINE_SFX_DIR / "cinematic" / "_synth_podracer_pass.wav",
        "swoosh_cut": PIPELINE_SFX_DIR / "whoosh" / "fs-264777-swoosh.ogg",
    }
    rel_map: dict[str, str] = {}
    for key, src in sources.items():
        if not src.exists():
            raise FileNotFoundError(f"Missing SFX asset: {src}")
        dst = DOOMSDAY_SFX_DIR / src.name
        shutil.copy2(src, dst)
        rel_map[key] = f"audio/doomsday_short/sfx/{src.name}"
    return rel_map


def synthesize_and_shape_bgm(
    out_bgm: Path,
    total_sec: float,
    world_heart_sec: float,
    odinforce_sec: float,
    wait_sec: float,
) -> None:
    """Synthesize tense cinematic BGM (48 kHz stereo) with sharp 0.02 duck right before Beat 6 'Wait.'."""
    raw_bgm = OUT_DIR / "_tmp_doomsday_bgm_raw.wav"
    render_script = ROOT / "remotion-engine" / "render_anidoodle_bgm.mjs"
    _run([
        "node",
        str(render_script),
        "--style",
        "cinematic",
        "--duration",
        f"{total_sec + 0.5:.2f}",
        "--seed",
        "917",
        "--out",
        str(raw_bgm),
    ])

    with wave.open(str(raw_bgm), "rb") as wf:
        sr = wf.getframerate()
        n_ch = wf.getnchannels()
        frames = wf.readframes(wf.getnframes())
    pcm = np.frombuffer(frames, dtype=np.int16).astype(np.float64)
    stereo = pcm.reshape(-1, 2) if n_ch == 2 else np.stack([pcm, pcm], axis=1)

    target_samples = int(round(total_sec * sr))
    if len(stereo) < target_samples:
        pad = np.zeros((target_samples - len(stereo), 2), dtype=np.float64)
        stereo = np.vstack([stereo, pad])
    else:
        stereo = stereo[:target_samples]

    rms = np.sqrt(np.mean((stereo / 32768.0) ** 2)) + 1e-9
    stereo = (stereo / 32768.0) * (0.14 / rms)

    t = np.arange(target_samples, dtype=np.float64) / sr
    env = np.ones(target_samples, dtype=np.float64)

    for center, width, depth in [
        (world_heart_sec, 0.22, 0.65),
        (odinforce_sec, 0.24, 0.68),
        (max(0.5, wait_sec - 0.12), 0.34, 0.90),  # sharp drop before Beat 6 "Wait."
    ]:
        env *= 1.0 - depth * np.exp(-0.5 * ((t - center) / width) ** 2)

    fade_out = np.clip((total_sec - t) / 0.45, 0.0, 1.0)
    env *= fade_out

    shaped = np.clip(stereo * env[:, None], -0.92, 0.92)
    out_i16 = (shaped * 32767.0).astype(np.int16)

    out_bgm.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_bgm), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(out_i16.tobytes())

    raw_bgm.unlink(missing_ok=True)


def main() -> None:
    raw_vo = discover_raw_vo()
    vo_dur = master_voiceover(raw_vo, MASTER_VO_PATH)
    vo_lufs, vo_peak = measure_ebur128(MASTER_VO_PATH)
    print(f"Mastered VO: {MASTER_VO_PATH} ({vo_dur:.2f}s | {vo_lufs:.1f} LUFS | {vo_peak:.1f} dBFS)")

    whisper_words = run_whisper_cpu_int8(MASTER_VO_PATH)
    OUT_WHISPER_PATH.write_text(json.dumps(whisper_words, indent=2) + "\n", encoding="utf-8")
    print(f"Whisper CPU int8 words: {len(whisper_words)} -> {OUT_WHISPER_PATH}")

    clean_words = normalize_whisper_asr_words(whisper_words)
    beat_frames, scene_windows, freeze_local, wait_sec = compute_beat_boundaries(clean_words, vo_dur)
    captions_out = build_captions_from_whisper(clean_words, scene_windows)
    assert_full_whisper_coverage(whisper_words, captions_out)

    total_frames = sum(beat_frames[sid] for sid in SCENE_ORDER)
    total_sec = total_frames / FPS
    world_heart_sec = scene_windows["world_heart_ripped"][0] / FPS
    odinforce_sec = scene_windows["odinforce_mask_rip"][0] / FPS

    synthesize_and_shape_bgm(MASTER_BGM_PATH, total_sec, world_heart_sec, odinforce_sec, wait_sec)
    bgm_lufs, bgm_peak = measure_ebur128(MASTER_BGM_PATH)
    print(f"Shaped BGM: {MASTER_BGM_PATH} ({total_sec:.2f}s | {bgm_lufs:.1f} LUFS | {bgm_peak:.1f} dBFS)")

    sfx = prepare_sfx_bank()
    b1_s, b1_e = scene_windows["hook_double_shock"]
    b2_s, _ = scene_windows["end_of_time"]
    b3_s, _ = scene_windows["world_heart_ripped"]
    b4_s, _ = scene_windows["odinforce_mask_rip"]
    b5_s, _ = scene_windows["buried_thousands"]
    b6_s, _ = scene_windows["one_stark_missed"]

    and_loki_sec = find_phrase_start_sec(clean_words, ["and", "turned", "loki"])
    ripped_sec = find_phrase_start_sec(clean_words, ["ripped"], min_sec=b3_s / FPS)
    blasts_sec = find_phrase_start_sec(clean_words, ["blasts"], min_sec=b5_s / FPS)

    sfx_cues = [
        {"src": sfx["hook_slam"], "startFrame": 0, "volume": 0.46},
        {"src": sfx["glitch_cut"], "startFrame": int(round(and_loki_sec * FPS)) if and_loki_sec is not None else b1_s + max(12, (b1_e - b1_s) // 2), "volume": 0.42},
        {"src": sfx["swoosh_cut"], "startFrame": b2_s, "volume": 0.36},
        {"src": sfx["world_heart_rip"], "startFrame": int(round(ripped_sec * FPS)) if ripped_sec is not None else b3_s + 14, "volume": 0.46},
        {"src": sfx["odinforce_thunder"], "startFrame": b4_s + 6, "volume": 0.44},
        {"src": sfx["mask_rip_hit"], "startFrame": b4_s + freeze_local, "volume": 0.48},
        {"src": sfx["crimson_blast"], "startFrame": int(round(blasts_sec * FPS)) if blasts_sec is not None else b5_s + 10, "volume": 0.46},
        {"src": sfx["pod_streak"], "startFrame": b6_s + 8, "volume": 0.40},
    ]

    bgm_duck_frame = max(0, b6_s - 4)

    props = {
        "fps": FPS,
        "includeEndCard": False,
        "chapterBadge": "AVENGERS: DOOMSDAY",
        "watermark": {"text": get_brand_watermark(), "opacity": 0.34, "y": 148},
        "audioSrc": "audio/doomsday_short/doomsday_vo_master.wav",
        "bgmSrc": "audio/doomsday_short/doomsday_bgm.wav",
        "bgmVolume": 0.16,
        "bgmDuckFrame": bgm_duck_frame,
        "freezeLocalFrame": freeze_local,
        "sfxCues": sfx_cues,
        "beatFrames": beat_frames,
        "captions": captions_out,
        "ctaHeadline": "ONE STARK LEFT",
        "ctaSubtitle": "WHO SURVIVED DOOM?",
        "ctaAccentColor": "#35FF6A",
    }
    OUT_PROPS_PATH.write_text(json.dumps(props, indent=2) + "\n", encoding="utf-8")
    print(f"Synced Props -> {OUT_PROPS_PATH} | Total: {total_frames}f ({total_sec:.2f}s) | bgmDuckFrame={bgm_duck_frame}")
    print("Beat Frames:", json.dumps(beat_frames))


if __name__ == "__main__":
    main()
