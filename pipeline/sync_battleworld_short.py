"""Master Battleworld voiceover & BGM (-14.0 LUFS / -1.0 dBTP), align CPU int8 Faster-Whisper
word timestamps, and emit output/battleworld_short/battleworld_props.json for BattleworldVerticalShort."""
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
BW_AUDIO_DIR = ROOT / "remotion-engine" / "public" / "audio" / "battleworld"
RAW_VO_PATH = BW_AUDIO_DIR / "battleworld_vo.wav"
MASTER_VO_PATH = BW_AUDIO_DIR / "battleworld_vo_master.wav"
MASTER_BGM_PATH = BW_AUDIO_DIR / "battleworld_bgm.wav"
BW_SFX_DIR = BW_AUDIO_DIR / "sfx"
PIPELINE_SFX_DIR = ROOT / "pipeline" / "sfx"

OUT_DIR = ROOT / "output" / "battleworld_short"
OUT_PROPS_PATH = OUT_DIR / "battleworld_props.json"
OUT_WHISPER_PATH = OUT_DIR / "battleworld_whisper_words.json"

FPS = 30
CAPTION_Y = 1396
LEAD_IN_SEC = 0.15
TAIL_HOLD_SEC = 0.40

# Canonical 8 beats + 43 clean 1-4 word caption chunks (zero trailing commas/periods; '?' kept)
SCENE_CHUNKS: list[tuple[str, list[tuple[list[str], int, str]]]] = [
    (
        "patchwork_hook",
        [
            (["IF", "YOU", "WOKE", "UP"], 0, "#FFD166"),
            (["ON", "DOCTOR", "DOOM'S"], 2, "#52E5A8"),
            (["BATTLEWORLD"], 0, "#52E5A8"),
            (["THE", "AVENGERS"], 1, "#FFD166"),
            (["COULDN'T", "SAVE", "YOU"], 0, "#FF6B6B"),
        ],
    ),
    (
        "void_border",
        [
            (["WORSE", "YOUR", "ENTIRE"], 0, "#FF6B6B"),
            (["UNIVERSE", "IS", "ALREADY", "GONE"], 3, "#FF6B6B"),
            (["STITCHED", "INTO", "A"], 0, "#FFD166"),
            (["PATCHWORK", "PLANET", "OUT", "OF"], 0, "#52E5A8"),
            (["BROKEN", "TIMELINES"], 1, "#FF6B6B"),
        ],
    ),
    (
        "god_emperor_throne",
        [
            (["AND", "SITTING", "ON", "A"], 1, "#FFD166"),
            (["THRONE", "MADE", "FROM", "A"], 0, "#FFD166"),
            (["COSMIC", "TREE"], 1, "#52E5A8"),
            (["IS", "VICTOR", "VON", "DOOM"], 3, "#52E5A8"),
            (["HIMSELF", "RULING", "AS"], 1, "#FFD166"),
            (["A", "LITERAL", "GOD"], 2, "#FFD166"),
        ],
    ),
    (
        "thor_corps_law",
        [
            (["HERE", "IS", "THE"], 0, "#FFD166"),
            (["TERRIFYING", "CATCH"], 0, "#FF6B6B"),
            (["EVERY", "COP", "ON"], 1, "#FFD166"),
            (["THIS", "PLANET", "IS", "A"], 1, "#FFD166"),
            (["VERSION", "OF", "THOR"], 2, "#52E5A8"),
        ],
    ),
    (
        "step_out_of_line",
        [
            (["QUESTION", "DOOM", "ONCE"], 1, "#FF6B6B"),
            (["AND", "THOR'S", "HAMMER"], 2, "#FFD166"),
            (["STRIKES", "FROM", "THE", "SKY"], 0, "#52E5A8"),
            (["OR", "THEY", "BANISH", "YOU"], 2, "#FF6B6B"),
            (["STRAIGHT", "SOUTH", "ACROSS"], 1, "#FFD166"),
            (["THE", "SHIELD"], 1, "#FF6B6B"),
        ],
    ),
    (
        "beyond_the_shield",
        [
            (["WAIT", "IT", "GETS", "DARKER"], 3, "#FF6B6B"),
            (["OUTSIDE", "THAT", "WALL"], 2, "#FFD166"),
            (["WAITS", "AN", "ENDLESS"], 2, "#FF6B6B"),
            (["WASTELAND", "OF", "ZOMBIES"], 2, "#FF6B6B"),
            (["ROGUE", "MACHINES"], 1, "#52E5A8"),
            (["AND", "ALIEN", "SWARMS"], 2, "#FF6B6B"),
        ],
    ),
    (
        "memory_wipe",
        [
            (["EVEN", "IF", "YOU", "HIDE"], 3, "#FFD166"),
            (["QUIETLY", "IN", "A"], 0, "#52E5A8"),
            (["SAFE", "KINGDOM"], 1, "#52E5A8"),
            (["DOOM", "REWRITES"], 1, "#52E5A8"),
            (["EVERYONE'S", "MEMORIES"], 1, "#FFD166"),
            (["WHENEVER", "REALITY", "CRACKS"], 2, "#FF6B6B"),
        ],
    ),
    (
        "coldest_truth",
        [
            (["THE", "COLDEST", "PART?"], 1, "#FFD166"),
            (["YOU", "WOULDN'T", "EVEN"], 1, "#FF6B6B"),
            (["REMEMBER", "THE", "REAL"], 0, "#FFD166"),
            (["EARTH", "YOU", "LOST"], 0, "#52E5A8"),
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

    trimmed_vo = OUT_DIR / "_tmp_battleworld_vo_pre.wav"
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
    """Expand Whisper tokens and normalize abbreviations/compound words cleanly."""
    raw_list: list[dict[str, Any]] = []
    idx = 0
    while idx < len(whisper_words):
        cur = whisper_words[idx]
        cur_clean = _norm_tok(cur["word"])
        nxt = whisper_words[idx + 1] if idx + 1 < len(whisper_words) else None
        nxt_clean = _norm_tok(nxt["word"]) if nxt else ""

        if cur_clean == "dr":
            raw_list.append({"norm": "doctor", "start": cur["start"], "end": cur["end"], "raw": cur["word"]})
            idx += 1
            continue

        if cur_clean == "battle" and nxt_clean == "world":
            raw_list.append({
                "norm": "battleworld",
                "start": cur["start"],
                "end": nxt["end"],
                "raw": f"{cur['word']} {nxt['word']}",
            })
            idx += 2
            continue

        if cur_clean == "in" and nxt_clean == "endless":
            raw_list.append({"norm": "an", "start": cur["start"], "end": cur["end"], "raw": cur["word"]})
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


KNOWN_ASR_TOKEN_EQUIVALENTS: dict[str, str] = {
    "viktor": "victor",
}


def assert_full_whisper_coverage(
    whisper_words: list[dict[str, Any]],
    captions_out: list[dict[str, Any]],
) -> None:
    """Assert 100% of spoken Faster-Whisper words map into emitted captions with zero skipped phrases."""
    w_norms = [
        KNOWN_ASR_TOKEN_EQUIVALENTS.get(tok["norm"], tok["norm"])
        for tok in _expand_whisper_tokens(whisper_words)
        if tok["norm"]
    ]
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
    for required_phrase in ("THE AVENGERS", "EVERYONE'S MEMORIES", "STRIKES FROM THE SKY"):
        if required_phrase not in joined:
            raise AssertionError(f"Required phrase missing from emitted captions: {required_phrase}")



def prepare_sfx_bank() -> dict[str, str]:
    """Copy word-locked CC0 SFX files into remotion-engine/public/audio/battleworld/sfx/."""
    BW_SFX_DIR.mkdir(parents=True, exist_ok=True)
    sources = {
        "hook_impact": PIPELINE_SFX_DIR / "impact" / "fs-177242-cinematic-impact.ogg",
        "void_whoosh": PIPELINE_SFX_DIR / "whoosh" / "fs-264777-swoosh.ogg",
        "throne_chime": PIPELINE_SFX_DIR / "cinematic" / "_synth_act_chime_warm.wav",
        "thor_lightning": PIPELINE_SFX_DIR / "cinematic" / "_synth_force_lightning.wav",
        "hammer_hit": PIPELINE_SFX_DIR / "impact" / "fs-222517-dramatic-hit.ogg",
        "shield_banish": PIPELINE_SFX_DIR / "impact" / "kenney-impact-impactpunch-heavy-000.ogg",
        "darker_swell": PIPELINE_SFX_DIR / "cinematic" / "_synth_act_swell_dark.wav",
        "reality_glitch": PIPELINE_SFX_DIR / "transition" / "fs-856168-cyberpunk-glitch-hologram-tran.ogg",
        "coldest_thud": PIPELINE_SFX_DIR / "impact" / "kenney-sci-lowfrequency-explosion-000.ogg",
    }
    rel_map: dict[str, str] = {}
    for key, src in sources.items():
        if not src.exists():
            raise FileNotFoundError(f"Missing SFX asset: {src}")
        dst = BW_SFX_DIR / src.name
        shutil.copy2(src, dst)
        rel_map[key] = f"audio/battleworld/sfx/{src.name}"
    return rel_map


def synthesize_and_shape_bgm(
    out_bgm: Path,
    total_sec: float,
    catch_sec: float,
    wait_sec: float,
    coldest_sec: float,
) -> None:
    """Synthesize dark royal cinematic BGM (48 kHz stereo), duck sharply on re-hooks, and fade cleanly."""
    raw_bgm = OUT_DIR / "_tmp_battleworld_bgm_raw.wav"
    render_script = ROOT / "remotion-engine" / "render_anidoodle_bgm.mjs"
    _run([
        "node",
        str(render_script),
        "--style",
        "cinematic",
        "--duration",
        f"{total_sec + 0.5:.2f}",
        "--seed",
        "314",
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
        (catch_sec - 0.15, 0.25, 0.78),
        (wait_sec + 0.08, 0.30, 0.84),
        (coldest_sec - 0.12, 0.28, 0.88),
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

    captions_out: list[dict[str, Any]] = []
    min_hold_f = 18
    step_cut_f = scene_windows["step_out_of_line"][0] + int(round(beat_frames["step_out_of_line"] * 0.50))

    # Build raw caption intervals anchored to spoken word spans; only tighten before Beat 5 wall-banishment cut
    raw_spans: list[tuple[int, int, dict[str, Any]]] = []
    for idx, ch in enumerate(aligned_chunks):
        raw_sf = int(round(ch["startSec"] * FPS))
        spoken_ef = int(round(ch["endSec"] * FPS)) + 4
        if idx + 1 < len(aligned_chunks):
            next_ch = aligned_chunks[idx + 1]
            next_raw_sf = int(round(next_ch["startSec"] * FPS))
            if next_ch["sceneId"] == ch["sceneId"]:
                if ch["words"] == ["STRIKES", "FROM", "THE", "SKY"]:
                    raw_ef = min(max(spoken_ef, raw_sf + min_hold_f), step_cut_f - 5)
                else:
                    raw_ef = max(spoken_ef, next_raw_sf)
            else:
                raw_ef = max(spoken_ef, scene_windows[ch["sceneId"]][1])
        else:
            raw_ef = scenes_end_frame
        raw_spans.append((raw_sf, raw_ef, ch))

    # Rebalance adjacent intra-scene chunks so every chunk holds >= 18f (0.60s) with zero 10f flashes
    for i in range(len(raw_spans)):
        sf, ef, ch = raw_spans[i]
        if ef - sf < min_hold_f and i + 1 < len(raw_spans) and raw_spans[i + 1][2]["sceneId"] == ch["sceneId"]:
            deficit = min_hold_f - (ef - sf)
            prev_same = i > 0 and raw_spans[i - 1][2]["sceneId"] == ch["sceneId"]
            take_prev = min(deficit // 2 + 4, max(0, (raw_spans[i - 1][1] - raw_spans[i - 1][0]) - min_hold_f)) if prev_same else 0
            if take_prev > 0:
                psf, pef, pch = raw_spans[i - 1]
                raw_spans[i - 1] = (psf, pef - take_prev, pch)
                sf -= take_prev
            rem = max(0, min_hold_f - (ef - sf))
            if rem > 0:
                nsf, nef, nch = raw_spans[i + 1]
                take_next = min(rem + 2, max(0, (nef - nsf) - min_hold_f))
                if take_next > 0:
                    raw_spans[i + 1] = (nsf + take_next, nef, nch)
                    ef = max(ef + take_next, nsf + take_next)
            raw_spans[i] = (sf, ef, ch)

    prev_end = 0
    for idx, (sf, ef, ch) in enumerate(raw_spans):
        sf = max(prev_end, sf)
        scene_ef = scene_windows[ch["sceneId"]][1]
        if idx + 1 < len(raw_spans) and raw_spans[idx + 1][2]["sceneId"] == ch["sceneId"]:
            next_sf = raw_spans[idx + 1][0]
            if ch["words"] != ["STRIKES", "FROM", "THE", "SKY"]:
                ef = next_sf
        ef = min(scene_ef if ch["sceneId"] != scene_order[-1] else scenes_end_frame, max(sf + 6, ef))
        captions_out.append({
            "startFrame": sf,
            "endFrame": ef,
            "words": ch["words"],
            "accentWordIndex": ch["accentWordIndex"],
            "accentColor": ch["accentColor"],
            "y": CAPTION_Y,
        })
        prev_end = ef

    assert_full_whisper_coverage(whisper_words, captions_out)
    strikes_cap = next(c for c in captions_out if c["words"] == ["STRIKES", "FROM", "THE", "SKY"])
    if strikes_cap["endFrame"] >= step_cut_f:
        raise AssertionError(
            f"STRIKES FROM THE SKY endFrame ({strikes_cap['endFrame']}) must clear before wall banishment cut ({step_cut_f})"
        )

    catch_sec = next(c for c in aligned_chunks if c["sceneId"] == "thor_corps_law")["wordSpans"][0][0]
    strikes_sec = next(c for c in aligned_chunks if "STRIKES" in c["words"])["wordSpans"][0][0]
    banish_sec = next(c for c in aligned_chunks if "BANISH" in c["words"])["wordSpans"][2][0]
    wait_sec = next(c for c in aligned_chunks if c["sceneId"] == "beyond_the_shield")["wordSpans"][0][0]
    cracks_sec = next(c for c in aligned_chunks if "CRACKS" in c["words"])["wordSpans"][2][0]
    coldest_sec = next(c for c in aligned_chunks if c["sceneId"] == "coldest_truth")["wordSpans"][0][0]

    synthesize_and_shape_bgm(MASTER_BGM_PATH, total_sec, catch_sec, wait_sec, coldest_sec)
    bgm_lufs, bgm_peak = measure_ebur128(MASTER_BGM_PATH)
    print(f"Shaped BGM: {MASTER_BGM_PATH} ({total_sec:.2f}s | {bgm_lufs:.1f} LUFS | {bgm_peak:.1f} dBFS)")

    sfx = prepare_sfx_bank()
    sfx_cues = [
        {"src": sfx["hook_impact"], "startFrame": 0, "volume": 0.45},
        {"src": sfx["void_whoosh"], "startFrame": scene_windows["void_border"][0], "volume": 0.42},
        {"src": sfx["throne_chime"], "startFrame": scene_windows["god_emperor_throne"][0], "volume": 0.45},
        {"src": sfx["darker_swell"], "startFrame": scene_windows["thor_corps_law"][0], "volume": 0.40},
        {"src": sfx["thor_lightning"], "startFrame": max(0, int(round(strikes_sec * FPS))), "volume": 0.42},
        {"src": sfx["hammer_hit"], "startFrame": max(0, int(round((strikes_sec + 0.12) * FPS))), "volume": 0.44},
        {"src": sfx["shield_banish"], "startFrame": max(0, int(round(banish_sec * FPS))), "volume": 0.42},
        {"src": sfx["void_whoosh"], "startFrame": scene_windows["beyond_the_shield"][0], "volume": 0.38},
        {"src": sfx["reality_glitch"], "startFrame": max(0, int(round(cracks_sec * FPS))), "volume": 0.40},
        {"src": sfx["coldest_thud"], "startFrame": max(0, int(round(coldest_sec * FPS))), "volume": 0.44},
    ]

    props = {
        "fps": FPS,
        "includeEndCard": False,
        "chapterBadge": "AVENGERS DOOMSDAY • BATTLEWORLD",
        "watermark": {"text": "Sable Explains", "opacity": 0.36, "y": 148},
        "audioSrc": "audio/battleworld/battleworld_vo_master.wav",
        "bgmSrc": "audio/battleworld/battleworld_bgm.wav",
        "bgmVolume": 0.15,
        "sfxCues": sfx_cues,
        "beatFrames": beat_frames,
        "captions": captions_out,
        "ctaHeadline": "WATCH THE FULL STORY",
        "ctaSubtitle": "MORE SECRET WARS SOON",
        "ctaAccentColor": "#52E5A8",
    }
    OUT_PROPS_PATH.write_text(json.dumps(props, indent=2) + "\n", encoding="utf-8")
    print(f"Synced Props -> {OUT_PROPS_PATH} | Total: {total_frames}f ({total_sec:.2f}s)")
    print("Beat Frames:", json.dumps(beat_frames))


if __name__ == "__main__":
    main()
