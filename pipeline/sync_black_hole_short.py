"""Master Black Hole voiceover & BGM (-14.0 LUFS / -1.0 dBTP), align CPU int8 Faster-Whisper
word timestamps, and emit output/black_hole_short/black_hole_props.json for BlackHoleVerticalShort."""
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
BH_AUDIO_DIR = ROOT / "remotion-engine" / "public" / "audio" / "black_hole"
RAW_VO_PATH = BH_AUDIO_DIR / "black_hole_vo.wav"
MASTER_VO_PATH = BH_AUDIO_DIR / "black_hole_vo_master.wav"
MASTER_BGM_PATH = BH_AUDIO_DIR / "black_hole_bgm.wav"
BH_SFX_DIR = BH_AUDIO_DIR / "sfx"
PIPELINE_SFX_DIR = ROOT / "pipeline" / "sfx"

OUT_DIR = ROOT / "output" / "black_hole_short"
OUT_PROPS_PATH = OUT_DIR / "black_hole_props.json"
OUT_WHISPER_PATH = OUT_DIR / "black_hole_whisper_words.json"

FPS = 30
CAPTION_Y = 1396
LEAD_IN_SEC = 0.15
TAIL_HOLD_SEC = 0.40

# Canonical 8 scenes + 44 clean 2-4 word caption chunks (no trailing commas/periods)
SCENE_CHUNKS: list[tuple[str, list[tuple[list[str], int, str]]]] = [
    (
        "horizon_hook",
        [
            (["IF", "YOU", "FELL"], 0, "#FFD166"),
            (["INTO", "A", "BLACK", "HOLE"], 2, "#FFD166"),
            (["IT", "WOULDN'T", "SUCK", "YOU"], 1, "#FF6B6B"),
            (["IN", "LIKE", "A"], 0, "#FFD166"),
            (["COSMIC", "VACUUM"], 1, "#52E5A8"),
        ],
    ),
    (
        "accretion_ring",
        [
            (["WORSE", "FIRST"], 0, "#FF6B6B"),
            (["YOU", "SLAM", "THROUGH"], 1, "#FF6B6B"),
            (["A", "BLINDING", "RING"], 1, "#FFD166"),
            (["OF", "SUPERHEATED", "PLASMA"], 1, "#FF6B6B"),
            (["WHIPPING", "AROUND", "AT"], 0, "#52E5A8"),
            (["NEAR", "LIGHT", "SPEED"], 2, "#FFD166"),
        ],
    ),
    (
        "event_horizon",
        [
            (["SURVIVE", "THAT", "HEAT", "AND"], 2, "#FF6B6B"),
            (["YOU", "SLIP", "PAST"], 1, "#52E5A8"),
            (["THE", "EVENT", "HORIZON"], 2, "#52E5A8"),
            (["WHERE", "SPACE", "ITSELF"], 1, "#FFD166"),
            (["POURS", "INWARD", "FASTER"], 2, "#FF6B6B"),
            (["THAN", "LIGHT"], 1, "#FFD166"),
        ],
    ),
    (
        "space_betrayal",
        [
            (["AND", "THAT'S", "WHEN"], 1, "#FFD166"),
            (["SPACE", "ITSELF", "BETRAYS", "YOU"], 2, "#FF6B6B"),
            (["YOU", "CAN'T", "TURN", "BACK"], 1, "#FF6B6B"),
            (["BECAUSE", "EVERY", "DIRECTION"], 2, "#52E5A8"),
            (["NOW", "POINTS", "STRAIGHT", "DOWN"], 3, "#FFD166"),
        ],
    ),
    (
        "spaghetti_stretch",
        [
            (["GRAVITY", "PULLS"], 0, "#FFD166"),
            (["TEN", "THOUSAND", "TIMES"], 1, "#FF6B6B"),
            (["HARDER", "ON", "YOUR", "BOOTS"], 3, "#FFD166"),
            (["THAN", "YOUR", "HELMET"], 2, "#52E5A8"),
            (["STRETCHING", "EVERY", "ATOM"], 0, "#FF6B6B"),
            (["INTO", "A", "GLOWING", "THREAD"], 3, "#52E5A8"),
        ],
    ),
    (
        "outside_watchers",
        [
            (["BUT", "WAIT", "THE"], 1, "#FFD166"),
            (["STRANGEST", "PART", "HASN'T"], 0, "#52E5A8"),
            (["EVEN", "HAPPENED", "YET"], 2, "#52E5A8"),
            (["TO", "ANYONE", "WATCHING"], 2, "#FFD166"),
            (["FROM", "OUTSIDE"], 1, "#52E5A8"),
            (["YOU", "NEVER", "FELL"], 1, "#FF6B6B"),
            (["IN", "AT", "ALL"], 2, "#FF6B6B"),
        ],
    ),
    (
        "red_ghost",
        [
            (["TIME", "SLOWS", "SO", "VIOLENTLY"], 3, "#FF6B6B"),
            (["THAT", "YOU", "FREEZE"], 2, "#52E5A8"),
            (["AT", "THE", "BORDER"], 2, "#FFD166"),
            (["FADING", "TO", "A"], 0, "#FF6B6B"),
            (["RED", "GHOST"], 1, "#FF6B6B"),
        ],
    ),
    (
        "universe_end",
        [
            (["WHILE", "BEHIND", "YOU"], 2, "#FFD166"),
            (["THE", "ENTIRE", "UNIVERSE"], 2, "#52E5A8"),
            (["FAST-FORWARDS", "STRAIGHT", "TO"], 0, "#FFD166"),
            (["ITS", "DYING", "LIGHT"], 2, "#FF6B6B"),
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


def master_voiceover(raw_vo: Path, out_vo: Path) -> float:
    """Preserve opening syllable cleanly with 0.15s lead-in, 75 Hz HPF, 1.8:1 compression,
    0.40s tail pad, and 2-pass loudnorm to -14.0 LUFS / -1.0 dBTP."""
    if not raw_vo.exists():
        raise FileNotFoundError(f"Missing raw voiceover: {raw_vo}")
    out_vo.parent.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    trimmed_vo = OUT_DIR / "_tmp_black_hole_vo_pre.wav"
    # Never strip front aggressively (raw VO begins at t=0.00); trim trailing dead air only,
    # then prepend 0.15s lead-in and pad 0.40s tail for standalone punchline cut.
    base_af = (
        "areverse,silenceremove=start_periods=1:start_duration=0.05:start_threshold=-55dB,areverse,"
        "highpass=f=75,"
        "acompressor=threshold=-20dB:ratio=1.8:attack=12:release=120:makeup=1.5,"
        "adelay=150|150,"
        "apad=pad_dur=0.40,"
        "aresample=48000,aformat=channel_layouts=stereo"
    )
    _run([
        "ffmpeg",
        "-y",
        "-i",
        str(raw_vo),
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


def _expand_whisper_tokens(whisper_words: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Expand Whisper tokens and normalize numeric tokens (e.g. '10' + ',000' -> 'ten' + 'thousand')."""
    raw_list: list[dict[str, Any]] = []
    idx = 0
    while idx < len(whisper_words):
        cur = whisper_words[idx]
        cur_clean = _norm_tok(cur["word"])
        nxt = whisper_words[idx + 1] if idx + 1 < len(whisper_words) else None
        nxt_clean = _norm_tok(nxt["word"]) if nxt else ""

        if cur_clean == "10" and nxt_clean == "000":
            raw_list.append({"norm": "ten", "start": cur["start"], "end": cur["end"], "raw": "ten"})
            raw_list.append({"norm": "thousand", "start": nxt["start"], "end": nxt["end"], "raw": "thousand"})
            idx += 2
            continue
        if cur_clean == "10000":
            mid = (cur["start"] + cur["end"]) * 0.5
            raw_list.append({"norm": "ten", "start": cur["start"], "end": mid, "raw": "ten"})
            raw_list.append({"norm": "thousand", "start": mid, "end": cur["end"], "raw": "thousand"})
            idx += 1
            continue

        parts = [p for p in re.split(r"[\s-]+", cur["word"]) if _norm_tok(p)]
        if len(parts) <= 1:
            if cur_clean:
                raw_list.append({"norm": cur_clean, "start": cur["start"], "end": cur["end"], "raw": cur["word"]})
        else:
            dur = max(0.04, cur["end"] - cur["start"])
            for p_idx, part in enumerate(parts):
                t0 = cur["start"] + dur * (p_idx / len(parts))
                t1 = cur["start"] + dur * ((p_idx + 1) / len(parts))
                raw_list.append({"norm": _norm_tok(part), "start": t0, "end": t1, "raw": part})
        idx += 1
    return raw_list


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


def prepare_sfx_bank() -> dict[str, str]:
    """Copy word-locked CC0 SFX files into remotion-engine/public/audio/black_hole/sfx/."""
    BH_SFX_DIR.mkdir(parents=True, exist_ok=True)
    sources = {
        "hook_impact": PIPELINE_SFX_DIR / "impact" / "fs-177242-cinematic-impact.ogg",
        "plasma_slam": PIPELINE_SFX_DIR / "whoosh" / "fs-264777-swoosh.ogg",
        "horizon_swell": PIPELINE_SFX_DIR / "cinematic" / "_synth_act_swell_dark.wav",
        "betrayal_glitch": PIPELINE_SFX_DIR / "transition" / "fs-856168-cyberpunk-glitch-hologram-tran.ogg",
        "gravity_drop": PIPELINE_SFX_DIR / "impact" / "fs-222517-dramatic-hit.ogg",
        "stretch_lightning": PIPELINE_SFX_DIR / "cinematic" / "_synth_force_lightning.wav",
        "watcher_shimmer": PIPELINE_SFX_DIR / "ding" / "kenney-interface-glass-001.ogg",
        "clock_tick": PIPELINE_SFX_DIR / "tick" / "fs384187.ogg",
        "fast_forward": PIPELINE_SFX_DIR / "glitch" / "fs-402451-fast-forward.ogg",
        "dying_explosion": PIPELINE_SFX_DIR / "impact" / "kenney-sci-lowfrequency-explosion-000.ogg",
    }
    rel_map: dict[str, str] = {}
    for key, src in sources.items():
        if not src.exists():
            raise FileNotFoundError(f"Missing SFX asset: {src}")
        dst = BH_SFX_DIR / src.name
        shutil.copy2(src, dst)
        rel_map[key] = f"audio/black_hole/sfx/{src.name}"
    return rel_map


def synthesize_and_shape_bgm(
    out_bgm: Path,
    total_sec: float,
    but_wait_sec: float,
    while_behind_sec: float,
) -> None:
    """Synthesize cosmic cinematic BGM (48 kHz stereo), dip sharply on punchline setups, and fade cleanly."""
    raw_bgm = OUT_DIR / "_tmp_black_hole_bgm_raw.wav"
    render_script = ROOT / "remotion-engine" / "render_anidoodle_bgm.mjs"
    _run([
        "node",
        str(render_script),
        "--style",
        "cinematic",
        "--duration",
        f"{total_sec + 0.5:.2f}",
        "--seed",
        "109",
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

    # Sharp tension breath-dip right on "But wait, the strangest part..."
    dip1_center = max(0.5, but_wait_sec + 0.12)
    dip1 = 1.0 - 0.85 * np.exp(-0.5 * ((t - dip1_center) / 0.34) ** 2)
    env *= dip1

    # Second crisp setup dip right before "While behind you, the entire universe..."
    dip2_center = max(0.5, while_behind_sec - 0.18)
    dip2 = 1.0 - 0.86 * np.exp(-0.5 * ((t - dip2_center) / 0.28) ** 2)
    env *= dip2

    # Clean 0.40s fade-out to zero at the punchline cut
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

    # Standalone punchline cut: ~0.40s after final word (matches mastered vo_dur)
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

    captions_out: list[dict[str, Any]] = []
    prev_end = 0
    for idx, ch in enumerate(aligned_chunks):
        sf = max(prev_end, int(round(ch["startSec"] * FPS)))
        if idx + 1 < len(aligned_chunks):
            next_ch = aligned_chunks[idx + 1]
            next_raw_sf = int(round(next_ch["startSec"] * FPS))
            if next_ch["sceneId"] == ch["sceneId"]:
                # Chain intra-scene captions continuously with zero blank mid-sentence gaps
                ef = max(sf + 6, next_raw_sf)
            else:
                # Hold outgoing scene phrase cleanly up to the scene cut
                ef = max(sf + 6, scene_windows[ch["sceneId"]][1])
        else:
            ef = scenes_end_frame

        ef = min(scenes_end_frame, ef)
        if sf >= ef:
            sf = max(prev_end, ef - 6)
        captions_out.append({
            "startFrame": sf,
            "endFrame": ef,
            "words": ch["words"],
            "accentWordIndex": ch["accentWordIndex"],
            "accentColor": ch["accentColor"],
            "y": CAPTION_Y,
        })
        prev_end = ef

    # Locate exact spoken anchor words for BGM dips & SFX locks
    stretching_chunk = next(c for c in aligned_chunks if "STRETCHING" in c["words"])
    stretching_sec = stretching_chunk["wordSpans"][0][0]

    but_wait_chunk = next(c for c in aligned_chunks if c["sceneId"] == "outside_watchers")
    but_wait_sec = but_wait_chunk["wordSpans"][0][0]

    while_chunk = next(c for c in aligned_chunks if c["sceneId"] == "universe_end")
    while_behind_sec = while_chunk["wordSpans"][0][0]

    fast_chunk = next(c for c in aligned_chunks if "FAST-FORWARDS" in c["words"])
    fast_sec = fast_chunk["wordSpans"][0][0]

    dying_chunk = next(c for c in aligned_chunks if "LIGHT" in c["words"] and c["sceneId"] == "universe_end")
    dying_sec = dying_chunk["wordSpans"][0][0]

    synthesize_and_shape_bgm(MASTER_BGM_PATH, total_sec, but_wait_sec, while_behind_sec)
    bgm_lufs, bgm_peak = measure_ebur128(MASTER_BGM_PATH)
    print(f"Shaped BGM: {MASTER_BGM_PATH} ({total_sec:.2f}s | {bgm_lufs:.1f} LUFS | {bgm_peak:.1f} dBFS)")

    sfx = prepare_sfx_bank()
    sfx_cues = [
        {"src": sfx["hook_impact"], "startFrame": 0, "volume": 0.46},
        {"src": sfx["plasma_slam"], "startFrame": scene_windows["accretion_ring"][0], "volume": 0.44},
        {"src": sfx["horizon_swell"], "startFrame": scene_windows["event_horizon"][0], "volume": 0.42},
        {"src": sfx["betrayal_glitch"], "startFrame": scene_windows["space_betrayal"][0], "volume": 0.40},
        {"src": sfx["gravity_drop"], "startFrame": scene_windows["spaghetti_stretch"][0], "volume": 0.48},
        {"src": sfx["stretch_lightning"], "startFrame": max(0, int(round(stretching_sec * FPS))), "volume": 0.36},
        {"src": sfx["watcher_shimmer"], "startFrame": max(0, int(round(but_wait_sec * FPS))), "volume": 0.45},
        {"src": sfx["clock_tick"], "startFrame": scene_windows["red_ghost"][0], "volume": 0.42},
        {"src": sfx["fast_forward"], "startFrame": max(0, int(round(fast_sec * FPS))), "volume": 0.40},
        {"src": sfx["dying_explosion"], "startFrame": max(0, int(round(dying_sec * FPS))), "volume": 0.42},
    ]

    props = {
        "fps": FPS,
        "includeEndCard": False,
        "chapterBadge": "COSMIC PHYSICS • BLACK HOLE",
        "watermark": {"text": "Sable Explains", "opacity": 0.36, "y": 148},
        "audioSrc": "audio/black_hole/black_hole_vo_master.wav",
        "bgmSrc": "audio/black_hole/black_hole_bgm.wav",
        "bgmVolume": 0.15,
        "sfxCues": sfx_cues,
        "beatFrames": beat_frames,
        "captions": captions_out,
        "ctaHeadline": "WATCH THE FULL STORY",
        "ctaSubtitle": "MORE COSMIC HORROR SOON",
        "ctaAccentColor": "#FFD166",
    }
    OUT_PROPS_PATH.write_text(json.dumps(props, indent=2) + "\n", encoding="utf-8")
    print(f"Synced Props -> {OUT_PROPS_PATH} | Total: {total_frames}f ({total_sec:.2f}s)")
    print("Beat Frames:", json.dumps(beat_frames))


if __name__ == "__main__":
    main()
