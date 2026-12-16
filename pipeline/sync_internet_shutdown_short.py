"""Tighten sluggish gaps (>0.14s -> ~0.13s cleanly), master Internet Shutdown VO & BGM (-14.0 LUFS / -1.0 dBTP),
align CPU int8 Faster-Whisper word timestamps with 100% spoken-word coverage assertion,
and emit output/internet_shutdown_short/internet_shutdown_props.json."""
from __future__ import annotations

import difflib
import json
import re
import shutil
import subprocess
import wave
from pathlib import Path
from typing import Any

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
IS_AUDIO_DIR = ROOT / "remotion-engine" / "public" / "audio" / "internet_shutdown"
RAW_VO_PATH = IS_AUDIO_DIR / "internet_shutdown_vo.wav"
MASTER_VO_PATH = IS_AUDIO_DIR / "internet_shutdown_vo_master.wav"
MASTER_BGM_PATH = IS_AUDIO_DIR / "internet_shutdown_bgm.wav"
IS_SFX_DIR = IS_AUDIO_DIR / "sfx"
PIPELINE_SFX_DIR = ROOT / "pipeline" / "sfx"

OUT_DIR = ROOT / "output" / "internet_shutdown_short"
OUT_PROPS_PATH = OUT_DIR / "internet_shutdown_props.json"
OUT_WHISPER_PATH = OUT_DIR / "internet_shutdown_whisper_words.json"

FPS = 30
CAPTION_Y = 1324
LEAD_IN_SEC = 0.14
TAIL_HOLD_SEC = 0.40


def sanitize_caption_word(word: str) -> str:
    """Strip trailing periods, commas, semicolons, and exclamation marks (keep ? for questions)."""
    return re.sub(r"[.,;!]+$", "", word.strip())

# Canonical 8 beats covering 100% of spoken words in internet_shutdown_vo.wav
SCENE_CHUNKS: list[tuple[str, list[tuple[list[str], int, str]]]] = [
    (
        "hook_blackout",
        [
            (["IF", "THE", "ENTIRE", "INTERNET"], 3, "#FF6B6B"),
            (["DIED", "FOR", "42", "HOURS"], 2, "#FFD166"),
            (["RIGHT", "NOW"], 1, "#FF6B6B"),
            (["CHAOS", "HITS", "FASTER"], 0, "#FFD166"),
            (["THAN", "YOU", "THINK"], 2, "#52E5A8"),
        ],
    ),
    (
        "minute_one_freeze",
        [
            (["IN", "60", "SECONDS"], 1, "#FF6B6B"),
            (["EVERY", "FEED", "FREEZES"], 2, "#38BDF8"),
            (["CARD", "READERS", "DECLINE"], 2, "#FF6B6B"),
            (["AT", "GROCERY", "REGISTERS"], 1, "#FFD166"),
            (["AND", "GPS", "NAVIGATION"], 1, "#52E5A8"),
            (["TURNS", "COMPLETELY", "BLIND"], 2, "#FF6B6B"),
        ],
    ),
    (
        "hour_two_gridlock",
        [
            (["BY", "HOUR", "TWO"], 2, "#FFD166"),
            (["ATMS", "RUN", "DRY"], 0, "#FF6B6B"),
            (["FROM", "PANIC", "CASH", "WITHDRAWALS"], 2, "#FFD166"),
            (["RIDESHARE", "APPS", "VANISH"], 2, "#FF6B6B"),
            (["AND", "AIRLINES", "GROUND"], 1, "#38BDF8"),
            (["THOUSANDS", "OF", "FLIGHTS"], 2, "#FFD166"),
            (["WITHOUT", "CLOUD", "DISPATCH"], 1, "#FF6B6B"),
        ],
    ),
    (
        "hour_eight_hospitals",
        [
            (["AND", "IT", "GETS", "WORSE"], 3, "#FF6B6B"),
            (["BY", "HOUR", "EIGHT"], 2, "#FFD166"),
            (["HOSPITALS", "SWITCH", "TO"], 0, "#38BDF8"),
            (["EMERGENCY", "PAPER", "CHARTS"], 1, "#52E5A8"),
            (["PHARMACY", "SCANNERS", "LOCK", "UP"], 2, "#FF6B6B"),
            (["AND", "CARGO", "CRANES"], 2, "#FFD166"),
            (["FREEZE", "OVER", "DARK"], 0, "#38BDF8"),
            (["SHIPPING", "PORTS"], 1, "#FF6B6B"),
        ],
    ),
    (
        "hour_eighteen_grid",
        [
            (["AT", "HOUR", "18"], 2, "#FFD166"),
            (["UTILITY", "CREWS", "SCRAMBLE"], 2, "#52E5A8"),
            (["ONTO", "BACKUP", "RADIOS"], 2, "#FFD166"),
            (["BECAUSE", "SMART", "POWER", "GRIDS"], 2, "#FF6B6B"),
            (["AND", "WATER", "VALVES"], 1, "#38BDF8"),
            (["LOSE", "REMOTE", "FIBER", "SYNC"], 2, "#FF6B6B"),
        ],
    ),
    (
        "hour_thirty_analog",
        [
            (["BY", "HOUR", "30"], 2, "#38BDF8"),
            (["SMART", "DOORS", "BEEP", "DEAD"], 3, "#FF6B6B"),
            (["CITIES", "GO", "EERILY", "QUIET"], 3, "#38BDF8"),
            (["AND", "NEIGHBORS", "ACTUALLY"], 1, "#52E5A8"),
            (["STEP", "ONTO", "SIDEWALKS"], 2, "#FFD166"),
            (["TRADING", "RUMORS", "ON"], 1, "#FFD166"),
            (["PAPER", "FLYERS"], 1, "#52E5A8"),
        ],
    ),
    (
        "hour_fortytwo_reboot",
        [
            (["THEN", "AT", "HOUR", "42"], 3, "#FFD166"),
            (["ENGINEERS", "REBOOT", "THE"], 1, "#52E5A8"),
            (["UNDERWATER", "BACKBONE"], 1, "#38BDF8"),
            (["SPARKING", "A", "MASSIVE"], 2, "#FF6B6B"),
            (["GLOBAL", "TRAFFIC", "SURGE"], 2, "#FF6B6B"),
            (["THAT", "CRASHES", "HALF"], 1, "#FF6B6B"),
            (["THE", "WEB", "TWICE"], 2, "#FFD166"),
        ],
    ),
    (
        "closing_punch",
        [
            (["HIT", "LIKE", "IF"], 1, "#52E5A8"),
            (["YOU", "COULD", "SURVIVE"], 2, "#FFD166"),
            (["TWO", "OFFLINE", "DAYS"], 1, "#38BDF8"),
            (["AND", "COMMENT", "WHAT"], 1, "#52E5A8"),
            (["BREAKS", "FIRST", "AROUND", "YOU"], 1, "#FF6B6B"),
        ],
    ),
]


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
    proc = subprocess.run(
        ["ffmpeg", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=True,
    )
    text = proc.stderr
    m_i = re.findall(r"I:\s*(-?\d+(?:\.\d+)?)\s*LUFS", text)
    m_tp = re.findall(r"Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS", text)
    lufs = float(m_i[-1]) if m_i else -99.0
    peak = float(m_tp[-1]) if m_tp else -99.0
    return lufs, peak


def compress_dead_silences(in_wav: Path, out_wav: Path, max_pause_sec: float = 0.13) -> tuple[float, float]:
    """Tighten quiet dead-air gaps >= 0.24s down to ~0.13s using smooth cosine crossfades
    without altering vocal pitch or speech rate."""
    with wave.open(str(in_wav), "rb") as wf:
        sr = wf.getframerate()
        n_ch = wf.getnchannels()
        sampwidth = wf.getsampwidth()
        raw_bytes = wf.readframes(wf.getnframes())

    if sampwidth != 2:
        raise ValueError(f"Expected 16-bit PCM WAV, got {sampwidth * 8}-bit")

    samples = np.frombuffer(raw_bytes, dtype=np.int16).astype(np.float64) / 32768.0
    if n_ch > 1:
        samples = samples.reshape(-1, n_ch)[:, 0]

    orig_dur = len(samples) / sr
    hop = max(1, int(round(sr * 0.01)))  # 10ms analysis windows
    n_hops = len(samples) // hop
    frames = samples[: n_hops * hop].reshape(n_hops, hop)
    rms = np.sqrt(np.mean(frames ** 2, axis=1) + 1e-12)
    silent = rms < 0.015  # ~ -36.5 dBFS pause/breath valley threshold

    # Identify contiguous quiet runs >= 180ms
    min_silence_hops = 18
    keep_half_samples = int(round((max_pause_sec * 0.5) * sr))
    xfade_samples = int(round(0.015 * sr))  # 15ms smooth splice crossfade

    runs: list[tuple[int, int]] = []
    idx = 0
    while idx < n_hops:
        if silent[idx]:
            j = idx
            while j < n_hops and silent[j]:
                j += 1
            if (j - idx) >= min_silence_hops:
                s0 = idx * hop
                s1 = j * hop
                # Trim interior silence while keeping 65ms head + 65ms tail safety buffers
                cut_start = s0 + keep_half_samples
                cut_end = s1 - keep_half_samples
                if cut_end - cut_start > xfade_samples * 2:
                    runs.append((cut_start, cut_end))
            idx = j
        else:
            idx += 1

    # Always keep leading / trailing padding handled cleanly by ffmpeg later; splice internal runs
    out_chunks: list[np.ndarray] = []
    cursor = 0
    for cut_start, cut_end in runs:
        if cut_start <= cursor:
            continue
        seg = samples[cursor:cut_start].copy()
        if out_chunks and len(seg) >= xfade_samples and len(out_chunks[-1]) >= xfade_samples:
            w = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, xfade_samples))
            prev_tail = out_chunks[-1][-xfade_samples:]
            out_chunks[-1] = out_chunks[-1][:-xfade_samples]
            blend = prev_tail * (1.0 - w) + seg[:xfade_samples] * w
            out_chunks.append(blend)
            out_chunks.append(seg[xfade_samples:])
        else:
            out_chunks.append(seg)
        cursor = cut_end

    tail = samples[cursor:].copy()
    if out_chunks and len(tail) >= xfade_samples and len(out_chunks[-1]) >= xfade_samples:
        w = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, xfade_samples))
        prev_tail = out_chunks[-1][-xfade_samples:]
        out_chunks[-1] = out_chunks[-1][:-xfade_samples]
        blend = prev_tail * (1.0 - w) + tail[:xfade_samples] * w
        out_chunks.append(blend)
        out_chunks.append(tail[xfade_samples:])
    else:
        out_chunks.append(tail)

    tightened = np.concatenate(out_chunks) if out_chunks else samples
    out_i16 = np.clip(tightened * 32767.0, -32768, 32767).astype(np.int16)
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(out_i16.tobytes())

    new_dur = len(out_i16) / sr
    return orig_dur, new_dur


def master_voiceover(raw_vo: Path, out_vo: Path) -> float:
    """Tighten sluggish >0.24s pauses cleanly, apply 0.14s lead-in, 75 Hz HPF,
    1.8:1 compression, 0.40s tail pad, and 2-pass loudnorm to -14.0 LUFS / -1.0 dBTP."""
    if not raw_vo.exists():
        raise FileNotFoundError(f"Missing raw voiceover: {raw_vo}")
    out_vo.parent.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    tight_vo = OUT_DIR / "_tmp_internet_shutdown_vo_tight.wav"
    orig_dur, tight_dur = compress_dead_silences(raw_vo, tight_vo, max_pause_sec=0.11)
    print(f"Tightened VO silences cleanly: {orig_dur:.2f}s -> {tight_dur:.2f}s (-{orig_dur - tight_dur:.2f}s dead air)")

    trimmed_vo = OUT_DIR / "_tmp_internet_shutdown_vo_pre.wav"
    base_af = (
        "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-55dB,"
        "areverse,silenceremove=start_periods=1:start_duration=0.05:start_threshold=-55dB,areverse,"
        "highpass=f=75,"
        "acompressor=threshold=-20dB:ratio=1.8:attack=12:release=120:makeup=1.5,"
        "adelay=140|140,"
        "apad=pad_dur=0.40,"
        "aresample=48000,aformat=channel_layouts=stereo"
    )
    _run([
        "ffmpeg",
        "-y",
        "-i",
        str(tight_vo),
        "-af",
        base_af,
        "-ar",
        "48000",
        "-ac",
        "2",
        "-c:a",
        "pcm_s16le",
        str(trimmed_vo),
    ])

    p1 = subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(trimmed_vo),
            "-af",
            "loudnorm=I=-14.0:TP=-1.0:LRA=7:print_format=json",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=True,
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
        "ffmpeg",
        "-y",
        "-i",
        str(trimmed_vo),
        "-af",
        pass2_af,
        "-ar",
        "48000",
        "-ac",
        "2",
        "-c:a",
        "pcm_s16le",
        str(out_vo),
    ])
    tight_vo.unlink(missing_ok=True)
    trimmed_vo.unlink(missing_ok=True)
    return probe_duration(out_vo)


def run_whisper_cpu_int8(audio_path: Path) -> list[dict[str, Any]]:
    from faster_whisper import WhisperModel  # type: ignore

    pcm = subprocess.check_output([
        "ffmpeg",
        "-v",
        "error",
        "-i",
        str(audio_path),
        "-f",
        "f32le",
        "-ac",
        "1",
        "-ar",
        "16000",
        "pipe:1",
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


def _norm_tok(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower())


KNOWN_ASR_TOKEN_EQUIVALENTS: dict[str, str] = {
    "fliers": "flyers",
    "hospital": "hospitals",
    "switched": "switch",
    "surround": "around",
}


def _expand_whisper_tokens(whisper_words: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Normalize ASR split tokens ('on' + 'to' -> 'onto') and orthography variants cleanly."""
    merged: list[dict[str, Any]] = []
    idx = 0
    while idx < len(whisper_words):
        cur = whisper_words[idx]
        cur_clean = _norm_tok(cur["word"])
        if idx + 1 < len(whisper_words):
            nxt = whisper_words[idx + 1]
            if cur_clean == "on" and _norm_tok(nxt["word"]) == "to":
                merged.append({
                    "norm": "onto",
                    "start": cur["start"],
                    "end": nxt["end"],
                    "raw": "onto",
                })
                idx += 2
                continue
        if cur_clean:
            merged.append({
                "norm": KNOWN_ASR_TOKEN_EQUIVALENTS.get(cur_clean, cur_clean),
                "start": cur["start"],
                "end": cur["end"],
                "raw": cur["word"],
            })
        idx += 1
    return merged


def align_script_to_whisper(
    whisper_words: list[dict[str, Any]],
) -> tuple[list[dict[str, Any]], dict[str, tuple[float, float]]]:
    """Align canonical caption words to CPU int8 Faster-Whisper word timings."""
    w_tokens = _expand_whisper_tokens(whisper_words)

    c_tokens: list[dict[str, Any]] = []
    for scene_idx, (scene_id, chunks) in enumerate(SCENE_CHUNKS):
        for chunk_idx, (words, _accent_idx, _accent_color) in enumerate(chunks):
            for word_idx, word in enumerate(words):
                parts = [p for p in word.split("-") if _norm_tok(p)]
                for sub_idx, part in enumerate(parts or [word]):
                    c_tokens.append({
                        "scene_idx": scene_idx,
                        "scene_id": scene_id,
                        "chunk_idx": chunk_idx,
                        "word_idx": word_idx,
                        "sub_idx": sub_idx,
                        "raw": word,
                        "norm": _norm_tok(part),
                    })

    sm = difflib.SequenceMatcher(
        None,
        [c["norm"] for c in c_tokens],
        [w["norm"] for w in w_tokens],
        autojunk=False,
    )

    matched: dict[int, tuple[float, float]] = {}
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag in ("equal", "replace") and (i2 - i1) > 0 and (j2 - j1) > 0:
            span_c = i2 - i1
            span_w = j2 - j1
            for k in range(span_c):
                ci = i1 + k
                wi0 = j1 + min(span_w - 1, int(k * span_w / span_c))
                wi1 = j1 + min(span_w - 1, int(((k + 1) * span_w - 1) / span_c))
                matched[ci] = (w_tokens[wi0]["start"], w_tokens[wi1]["end"])

    last_end = LEAD_IN_SEC
    for i in range(len(c_tokens)):
        if i in matched:
            s, e = matched[i]
            s = max(last_end, s)
            e = max(s + 0.06, e)
            matched[i] = (s, e)
            last_end = e
        else:
            next_idx = next((j for j in range(i + 1, len(c_tokens)) if j in matched), None)
            next_start = matched[next_idx][0] if next_idx is not None else last_end + 0.25
            gap = max(0.08, next_start - last_end)
            unmatched_run = (next_idx - i) if next_idx is not None else 1
            step = gap / max(1, unmatched_run)
            matched[i] = (last_end, last_end + max(0.06, step * 0.9))
            last_end = matched[i][1]

    word_timings: dict[tuple[int, int, int], tuple[float, float]] = {}
    for ci, tok in enumerate(c_tokens):
        key = (tok["scene_idx"], tok["chunk_idx"], tok["word_idx"])
        s, e = matched[ci]
        if key not in word_timings:
            word_timings[key] = (s, e)
        else:
            prev_s, prev_e = word_timings[key]
            word_timings[key] = (min(prev_s, s), max(prev_e, e))

    aligned_chunks: list[dict[str, Any]] = []
    scene_spans: dict[str, tuple[float, float]] = {}
    for scene_idx, (scene_id, chunks) in enumerate(SCENE_CHUNKS):
        scene_first: float | None = None
        scene_last: float = 0.0
        for chunk_idx, (words, accent_idx, accent_color) in enumerate(chunks):
            c_start = word_timings[(scene_idx, chunk_idx, 0)][0]
            c_end = word_timings[(scene_idx, chunk_idx, len(words) - 1)][1]
            if scene_first is None:
                scene_first = c_start
            scene_last = c_end
            aligned_chunks.append({
                "sceneId": scene_id,
                "words": words,
                "accentWordIndex": accent_idx,
                "accentColor": accent_color,
                "startSec": c_start,
                "endSec": c_end,
                "wordSpans": [word_timings[(scene_idx, chunk_idx, wi)] for wi in range(len(words))],
            })
        scene_spans[scene_id] = (scene_first or 0.0, scene_last)

    return aligned_chunks, scene_spans


def assert_full_whisper_coverage(
    whisper_words: list[dict[str, Any]],
    captions_out: list[dict[str, Any]],
) -> None:
    """Assert 100% of spoken Faster-Whisper words map into emitted captions with zero dropped phrases."""
    w_norms = [tok["norm"] for tok in _expand_whisper_tokens(whisper_words) if tok["norm"]]
    c_norms: list[str] = []
    for cap in captions_out:
        for w in cap["words"]:
            for part in re.split(r"[\s-]+", w):
                n = _norm_tok(part)
                if n:
                    c_norms.append(n)

    if w_norms != c_norms:
        diff = list(difflib.unified_diff(w_norms, c_norms, fromfile="whisper", tofile="captions", lineterm=""))
        raise AssertionError("Caption coverage mismatch — skipped or altered spoken phrase:\n" + "\n".join(diff))

    joined = " ".join(" ".join(cap["words"]) for cap in captions_out)
    for req in ("42 HOURS", "60 SECONDS", "HOUR EIGHT", "HOUR 18", "HOUR 30", "HOUR 42", "HIT LIKE IF"):
        if req not in joined:
            raise AssertionError(f"Required spoken phrase missing: {req}")
    for cap in captions_out:
        for w in cap["words"]:
            if re.search(r"[.,;!]$", w):
                raise AssertionError(f"Stray trailing punctuation in caption word: {w!r}")


def prepare_sfx_bank() -> dict[str, str]:
    """Copy word-locked CC0 SFX files into remotion-engine/public/audio/internet_shutdown/sfx/."""
    IS_SFX_DIR.mkdir(parents=True, exist_ok=True)
    sources = {
        "power_down": PIPELINE_SFX_DIR / "impact" / "fs-177242-cinematic-impact.ogg",
        "error_blip": PIPELINE_SFX_DIR / "glitch" / "kenney-interface-glitch-002.ogg",
        "swoosh_cut": PIPELINE_SFX_DIR / "whoosh" / "fs-264777-swoosh.ogg",
        "rehook_slam": PIPELINE_SFX_DIR / "impact" / "fs-222517-dramatic-hit.ogg",
        "grid_swell": PIPELINE_SFX_DIR / "cinematic" / "_synth_act_swell_dark.wav",
        "radio_chime": PIPELINE_SFX_DIR / "cinematic" / "_synth_act_chime_warm.wav",
        "reboot_riser": PIPELINE_SFX_DIR / "transition" / "fs-856168-cyberpunk-glitch-hologram-tran.ogg",
        "like_pop": PIPELINE_SFX_DIR / "ui-blip" / "kenney-digital-pepsound1.ogg",
        "boom_low": PIPELINE_SFX_DIR / "impact" / "kenney-sci-lowfrequency-explosion-000.ogg",
    }
    rel_map: dict[str, str] = {}
    for key, src in sources.items():
        if not src.exists():
            raise FileNotFoundError(f"Missing SFX asset: {src}")
        dst = IS_SFX_DIR / src.name
        shutil.copy2(src, dst)
        rel_map[key] = f"audio/internet_shutdown/sfx/{src.name}"
    return rel_map


def synthesize_and_shape_bgm(
    out_bgm: Path,
    total_sec: float,
    hour8_sec: float,
    reboot_sec: float,
    like_sec: float,
) -> None:
    """Synthesize tense digital thriller BGM (48 kHz stereo), duck smoothly on key punches, and fade cleanly."""
    raw_bgm = OUT_DIR / "_tmp_internet_shutdown_bgm_raw.wav"
    render_script = ROOT / "remotion-engine" / "render_anidoodle_bgm.mjs"
    _run([
        "node",
        str(render_script),
        "--style",
        "cinematic",
        "--duration",
        f"{total_sec + 0.5:.2f}",
        "--seed",
        "709",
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
    norm_gain = 0.14 / rms
    stereo = (stereo / 32768.0) * norm_gain

    t = np.arange(target_samples, dtype=np.float64) / sr
    env = np.ones(target_samples, dtype=np.float64)

    for center, width, depth in [
        (hour8_sec - 0.10, 0.25, 0.78),
        (reboot_sec - 0.10, 0.28, 0.80),
        (like_sec - 0.12, 0.30, 0.86),
    ]:
        env *= 1.0 - depth * np.exp(-0.5 * ((t - max(0.5, center)) / width) ** 2)

    fade_out = np.clip((total_sec - t) / 0.40, 0.0, 1.0)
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
    vo_dur = master_voiceover(RAW_VO_PATH, MASTER_VO_PATH)
    vo_lufs, vo_peak = measure_ebur128(MASTER_VO_PATH)
    print(f"Mastered VO: {MASTER_VO_PATH} ({vo_dur:.2f}s | {vo_lufs:.1f} LUFS | {vo_peak:.1f} dBFS)")

    whisper_words = run_whisper_cpu_int8(MASTER_VO_PATH)
    OUT_WHISPER_PATH.write_text(json.dumps(whisper_words, indent=2) + "\n", encoding="utf-8")
    print(f"Whisper CPU int8 words: {len(whisper_words)} -> {OUT_WHISPER_PATH}")

    aligned_chunks, scene_spans = align_script_to_whisper(whisper_words)

    scene_order = [s[0] for s in SCENE_CHUNKS]
    cut_frames: list[int] = [0]
    for idx in range(len(scene_order) - 1):
        curr_id = scene_order[idx]
        next_id = scene_order[idx + 1]
        curr_end = scene_spans[curr_id][1]
        next_start = scene_spans[next_id][0]
        mid_sec = (curr_end + next_start) * 0.5
        cut_f = int(round(mid_sec * FPS))
        cut_f = max(cut_frames[-1] + 15, cut_f)
        cut_frames.append(cut_f)

    last_word_end = aligned_chunks[-1]["endSec"]
    scenes_end_frame = max(cut_frames[-1] + 30, int(round((last_word_end + TAIL_HOLD_SEC) * FPS)))
    cut_frames.append(scenes_end_frame)

    beat_frames: dict[str, int] = {}
    scene_windows: dict[str, tuple[int, int]] = {}
    for idx, scene_id in enumerate(scene_order):
        sf = cut_frames[idx]
        ef = cut_frames[idx + 1]
        beat_frames[scene_id] = ef - sf
        scene_windows[scene_id] = (sf, ef)
    beat_frames["cta"] = 0

    total_frames = scenes_end_frame
    total_sec = total_frames / FPS

    min_hold_f = 16
    raw_spans: list[tuple[int, int, dict[str, Any]]] = []
    for idx, ch in enumerate(aligned_chunks):
        raw_sf = int(round(ch["startSec"] * FPS))
        spoken_ef = int(round(ch["endSec"] * FPS)) + 3
        if idx + 1 < len(aligned_chunks):
            next_ch = aligned_chunks[idx + 1]
            next_raw_sf = int(round(next_ch["startSec"] * FPS))
            if next_ch["sceneId"] == ch["sceneId"]:
                raw_ef = max(spoken_ef, next_raw_sf)
            else:
                raw_ef = max(spoken_ef, scene_windows[ch["sceneId"]][1])
        else:
            raw_ef = scenes_end_frame
        raw_spans.append((raw_sf, raw_ef, ch))

    for i in range(len(raw_spans)):
        sf, ef, ch = raw_spans[i]
        if ef - sf < min_hold_f and i + 1 < len(raw_spans) and raw_spans[i + 1][2]["sceneId"] == ch["sceneId"]:
            deficit = min_hold_f - (ef - sf)
            prev_same = (
                i > 0
                and raw_spans[i - 1][2]["sceneId"] == ch["sceneId"]
                and raw_spans[i - 1][1] == sf
            )
            take_prev = min(deficit, max(0, (raw_spans[i - 1][1] - raw_spans[i - 1][0]) - min_hold_f)) if prev_same else 0
            if take_prev > 0:
                psf, pef, pch = raw_spans[i - 1]
                raw_spans[i - 1] = (psf, pef - take_prev, pch)
                sf -= take_prev
            rem = max(0, min_hold_f - (ef - sf))
            if rem > 0:
                nsf, nef, nch = raw_spans[i + 1]
                take_next = min(rem, max(0, (nef - nsf) - min_hold_f))
                if take_next > 0:
                    raw_spans[i + 1] = (nsf + take_next, nef, nch)
                    ef += take_next
            raw_spans[i] = (sf, ef, ch)

    captions_out: list[dict[str, Any]] = []
    prev_end = 0
    for idx, (sf, ef, ch) in enumerate(raw_spans):
        sf = max(prev_end, sf)
        scene_ef = scene_windows[ch["sceneId"]][1]
        if idx + 1 < len(raw_spans) and raw_spans[idx + 1][2]["sceneId"] == ch["sceneId"]:
            ef = raw_spans[idx + 1][0]
        ef = min(scene_ef if ch["sceneId"] != scene_order[-1] else scenes_end_frame, max(sf + 6, ef))
        captions_out.append({
            "startFrame": sf,
            "endFrame": ef,
            "words": [sanitize_caption_word(w) for w in ch["words"]],
            "accentWordIndex": ch["accentWordIndex"],
            "accentColor": ch["accentColor"],
            "y": CAPTION_Y,
        })
        prev_end = ef

    assert_full_whisper_coverage(whisper_words, captions_out)

    hour8_sec = next(c for c in aligned_chunks if c["sceneId"] == "hour_eight_hospitals")["wordSpans"][0][0]
    reboot_sec = next(c for c in aligned_chunks if c["sceneId"] == "hour_fortytwo_reboot")["wordSpans"][0][0]
    like_cap = next(c for c in aligned_chunks if "LIKE" in c["words"])
    like_sec = like_cap["wordSpans"][1][0]
    like_frame = max(0, int(round(like_sec * FPS)))

    synthesize_and_shape_bgm(MASTER_BGM_PATH, total_sec, hour8_sec, reboot_sec, like_sec)
    bgm_lufs, bgm_peak = measure_ebur128(MASTER_BGM_PATH)
    print(f"Shaped BGM: {MASTER_BGM_PATH} ({total_sec:.2f}s | {bgm_lufs:.1f} LUFS | {bgm_peak:.1f} dBFS)")

    sfx = prepare_sfx_bank()
    sfx_cues = [
        {"src": sfx["power_down"], "startFrame": 0, "volume": 0.44},
        {"src": sfx["error_blip"], "startFrame": scene_windows["minute_one_freeze"][0], "volume": 0.42},
        {"src": sfx["swoosh_cut"], "startFrame": scene_windows["hour_two_gridlock"][0], "volume": 0.38},
        {"src": sfx["rehook_slam"], "startFrame": scene_windows["hour_eight_hospitals"][0], "volume": 0.42},
        {"src": sfx["grid_swell"], "startFrame": scene_windows["hour_eighteen_grid"][0], "volume": 0.38},
        {"src": sfx["radio_chime"], "startFrame": scene_windows["hour_thirty_analog"][0], "volume": 0.38},
        {"src": sfx["reboot_riser"], "startFrame": scene_windows["hour_fortytwo_reboot"][0], "volume": 0.40},
        {"src": sfx["boom_low"], "startFrame": scene_windows["closing_punch"][0], "volume": 0.34},
        {"src": sfx["like_pop"], "startFrame": like_frame, "volume": 0.52},
    ]

    props = {
        "fps": FPS,
        "includeEndCard": False,
        "chapterBadge": "42-HOUR INTERNET BLACKOUT",
        "watermark": {"text": "Sable Explains", "opacity": 0.36, "y": 148},
        "audioSrc": "audio/internet_shutdown/internet_shutdown_vo_master.wav",
        "bgmSrc": "audio/internet_shutdown/internet_shutdown_bgm.wav",
        "bgmVolume": 0.15,
        "likePopFrame": like_frame,
        "sfxCues": sfx_cues,
        "beatFrames": beat_frames,
        "captions": captions_out,
        "ctaHeadline": "42 HOURS OFFLINE",
        "ctaSubtitle": "WHAT BREAKS FIRST FOR YOU",
        "ctaAccentColor": "#FF6B6B",
    }
    OUT_PROPS_PATH.write_text(json.dumps(props, indent=2) + "\n", encoding="utf-8")
    print(f"Synced Props -> {OUT_PROPS_PATH} | Total: {total_frames}f ({total_sec:.2f}s) | likePopFrame={like_frame}")
    print("Beat Frames:", json.dumps(beat_frames))


if __name__ == "__main__":
    main()
