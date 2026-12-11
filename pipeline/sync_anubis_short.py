"""Master Anubis voiceover & BGM (-14.0 LUFS / -1.0 dBTP), align CPU int8 Faster-Whisper
word timestamps, and emit output/anubis_short/anubis_props.json for AnubisVerticalShort."""
from __future__ import annotations

import difflib
import json
import re
import shutil
import subprocess
import sys
import wave
from pathlib import Path
from typing import Any

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
ANUBIS_AUDIO_DIR = ROOT / "remotion-engine" / "public" / "audio" / "anubis"
RAW_VO_PATH = ANUBIS_AUDIO_DIR / "anubis_vo.wav"
MASTER_VO_PATH = ANUBIS_AUDIO_DIR / "anubis_vo_master.wav"
MASTER_BGM_PATH = ANUBIS_AUDIO_DIR / "anubis_bgm.wav"
ANUBIS_SFX_DIR = ANUBIS_AUDIO_DIR / "sfx"
PIPELINE_SFX_DIR = ROOT / "pipeline" / "sfx"

OUT_DIR = ROOT / "output" / "anubis_short"
OUT_PROPS_PATH = OUT_DIR / "anubis_props.json"
OUT_WHISPER_PATH = OUT_DIR / "anubis_whisper_words.json"

FPS = 30
CTA_FRAMES = 150
CAPTION_Y = 1396

# Canonical 7 scenes + 31 clean caption chunks (no trailing commas/periods; '?' kept on real questions)
SCENE_CHUNKS: list[tuple[str, list[tuple[list[str], int, str]]]] = [
    (
        "scales_hook",
        [
            (["IF", "YOU", "WERE"], 0, "#FFD166"),
            (["BORN", "AS", "ANUBIS"], 2, "#FFD166"),
            (["YOUR", "ENTIRE", "ETERNITY"], 2, "#FFD166"),
            (["COMES", "DOWN", "TO"], 1, "#FFD166"),
            (["ONE", "JOB", "WEIGHING"], 2, "#52E5A8"),
            (["A", "DEAD", "MAN'S", "HEART"], 3, "#FF6B6B"),
            (["AGAINST", "A", "SINGLE", "FEATHER"], 3, "#FFD166"),
        ],
    ),
    (
        "osiris_mummy",
        [
            (["YOU", "NEVER", "GOT"], 1, "#FF6B6B"),
            (["A", "CHILDHOOD"], 1, "#FFD166"),
            (["YOUR", "FATHER", "OSIRIS"], 2, "#52E5A8"),
            (["WAS", "MURDERED"], 1, "#FF6B6B"),
            (["AND", "YOU", "HAD", "TO"], 2, "#FFD166"),
            (["INVENT", "MUMMIFICATION"], 1, "#FFD166"),
            (["JUST", "TO", "STITCH"], 2, "#52E5A8"),
            (["HIM", "BACK", "TOGETHER"], 2, "#52E5A8"),
        ],
    ),
    (
        "hall_wide",
        [
            (["NOW", "YOU", "SPEND", "FOREVER"], 3, "#FFD166"),
            (["IN", "THE", "HALL"], 2, "#FFD166"),
            (["OF", "TWO", "TRUTHS"], 2, "#52E5A8"),
            (["LEADING", "TERRIFIED", "KINGS"], 2, "#FFD166"),
            (["AND", "BEGGARS", "STRAIGHT"], 1, "#FF6B6B"),
            (["TO", "A", "SET", "OF"], 2, "#FFD166"),
            (["GOLDEN", "SCALES"], 0, "#FFD166"),
        ],
    ),
    (
        "scales_detail",
        [
            (["LIGHTER", "THAN", "THE", "FEATHER?"], 0, "#52E5A8"),
        ],
    ),
    (
        "paradise_gates",
        [
            (["THEY", "WALK", "INTO", "PARADISE"], 3, "#52E5A8"),
        ],
    ),
    (
        "ammit_monster",
        [
            (["HEAVIER?", "YOU", "FEED"], 0, "#FF6B6B"),
            (["THEIR", "HEART", "TO", "AMMIT"], 3, "#FF6B6B"),
            (["A", "CROCODILE-LION", "MONSTER"], 2, "#FFD166"),
            (["WAITING", "TO", "ERASE"], 2, "#FF6B6B"),
            (["THEIR", "SOUL", "FOREVER"], 2, "#FF6B6B"),
        ],
    ),
    (
        "unbribable_close",
        [
            (["THE", "COLDEST", "PART?"], 1, "#FFD166"),
            (["EVEN", "THE", "GODS"], 2, "#FFD166"),
            (["COULDN'T", "BRIBE", "YOU"], 1, "#52E5A8"),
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
    """Trim edge silence with 0.15s lead-in, 75 Hz HPF, 1.8:1 compression, 2-pass -14.0 LUFS / -1.0 dBTP."""
    if not raw_vo.exists():
        raise FileNotFoundError(f"Missing raw voiceover: {raw_vo}")
    out_vo.parent.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    trimmed_vo = OUT_DIR / "_tmp_anubis_vo_pre.wav"
    base_af = (
        "silenceremove=start_periods=1:start_duration=0.05:start_threshold=-45dB,"
        "areverse,silenceremove=start_periods=1:start_duration=0.05:start_threshold=-45dB,areverse,"
        "highpass=f=75,"
        "acompressor=threshold=-20dB:ratio=1.8:attack=12:release=120:makeup=1.5,"
        "adelay=150|150,"
        "apad=pad_dur=0.25,"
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

    # Pass 1: measure loudnorm stats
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

    # Pass 2: linear loudnorm to exact -14.0 LUFS / -1.0 dBTP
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

    pcm = subprocess.check_output(
        [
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
        ]
    )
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


def align_script_to_whisper(
    whisper_words: list[dict[str, Any]],
) -> tuple[list[dict[str, Any]], dict[str, tuple[float, float]]]:
    """Align canonical caption words to CPU int8 Faster-Whisper word timings."""
    # Expand whisper hyphenated tokens so "crocodile-lion" aligns identically whether split or merged
    w_tokens: list[dict[str, Any]] = []
    for w in whisper_words:
        parts = [p for p in re.split(r"[\s-]+", w["word"]) if _norm_tok(p)]
        if len(parts) <= 1:
            n = _norm_tok(w["word"])
            if n:
                w_tokens.append({"norm": n, "start": w["start"], "end": w["end"], "raw": w["word"]})
        else:
            dur = max(0.04, w["end"] - w["start"])
            for idx, part in enumerate(parts):
                t0 = w["start"] + dur * (idx / len(parts))
                t1 = w["start"] + dur * ((idx + 1) / len(parts))
                w_tokens.append({"norm": _norm_tok(part), "start": t0, "end": t1, "raw": part})

    # Flatten canonical tokens across SCENE_CHUNKS
    c_tokens: list[dict[str, Any]] = []
    for scene_idx, (scene_id, chunks) in enumerate(SCENE_CHUNKS):
        for chunk_idx, (words, accent_idx, accent_color) in enumerate(chunks):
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

    # Interpolate any unmatched token strictly between nearest matched neighbors
    last_end = 0.15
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

    # Roll up per-word & per-chunk timings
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
    """Copy word-locked CC0 SFX files into remotion-engine/public/audio/anubis/sfx/."""
    ANUBIS_SFX_DIR.mkdir(parents=True, exist_ok=True)
    sources = {
        "hook_impact": PIPELINE_SFX_DIR / "impact" / "fs-177242-cinematic-impact.ogg",
        "osiris_whoosh": PIPELINE_SFX_DIR / "whoosh" / "fs-264777-swoosh.ogg",
        "hall_chime": PIPELINE_SFX_DIR / "cinematic" / "_synth_act_chime_warm.wav",
        "scale_clink": PIPELINE_SFX_DIR / "cinematic" / "_synth_iron_clank.wav",
        "paradise_shimmer": PIPELINE_SFX_DIR / "ding" / "kenney-interface-glass-001.ogg",
        "ammit_drop": PIPELINE_SFX_DIR / "impact" / "fs-222517-dramatic-hit.ogg",
        "ammit_snap": PIPELINE_SFX_DIR / "impact" / "kenney-impact-impactpunch-heavy-000.ogg",
        "bribe_thud": PIPELINE_SFX_DIR / "impact" / "kenney-sci-lowfrequency-explosion-000.ogg",
    }
    rel_map: dict[str, str] = {}
    for key, src in sources.items():
        if not src.exists():
            raise FileNotFoundError(f"Missing SFX asset: {src}")
        dst = ANUBIS_SFX_DIR / src.name
        shutil.copy2(src, dst)
        rel_map[key] = f"audio/anubis/sfx/{src.name}"
    return rel_map


def synthesize_and_shape_bgm(
    out_bgm: Path,
    total_sec: float,
    scenes_end_sec: float,
    even_gods_sec: float,
) -> None:
    """Synthesize dark cinematic BGM (48 kHz stereo), duck before 'Even the gods', and swell over 5s CTA."""
    raw_bgm = OUT_DIR / "_tmp_anubis_bgm_raw.wav"
    render_script = ROOT / "remotion-engine" / "render_anidoodle_bgm.mjs"
    _run([
        "node",
        str(render_script),
        "--style",
        "cinematic",
        "--duration",
        f"{total_sec + 0.5:.2f}",
        "--seed",
        "77",
        "--out",
        str(raw_bgm),
    ])

    # Load 48 kHz stereo PCM
    with wave.open(str(raw_bgm), "rb") as wf:
        sr = wf.getframerate()
        n_ch = wf.getnchannels()
        frames = wf.readframes(wf.getnframes())
    pcm = np.frombuffer(frames, dtype=np.int16).astype(np.float64)
    if n_ch == 2:
        stereo = pcm.reshape(-1, 2)
    else:
        stereo = np.stack([pcm, pcm], axis=1)

    target_samples = int(round(total_sec * sr))
    if len(stereo) < target_samples:
        pad = np.zeros((target_samples - len(stereo), 2), dtype=np.float64)
        stereo = np.vstack([stereo, pad])
    else:
        stereo = stereo[:target_samples]

    # Normalize steady body RMS to -18 dBFS (~0.125) so bgmVolume=0.15 blends subtly behind -14 LUFS VO
    rms = np.sqrt(np.mean((stereo / 32768.0) ** 2)) + 1e-9
    norm_gain = 0.14 / rms
    stereo = (stereo / 32768.0) * norm_gain

    t = np.arange(target_samples, dtype=np.float64) / sr
    env = np.ones(target_samples, dtype=np.float64)

    # Smooth breath-dip right before "Even the gods couldn't bribe you"
    dip_center = max(0.5, even_gods_sec - 0.22)
    dip_width = 0.26
    dip = 1.0 - 0.72 * np.exp(-0.5 * ((t - dip_center) / dip_width) ** 2)
    env *= dip

    # Swell smoothly across the 5.0s LoreEndCardCTA (+7.5 dB -> ~2.35x) then fade cleanly to 0
    swell_mask = np.clip((t - scenes_end_sec) / 0.85, 0.0, 1.0)
    env *= 1.0 + 1.35 * swell_mask

    fade_out_dur = 0.75
    fade_out = np.clip((total_sec - t) / fade_out_dur, 0.0, 1.0)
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

    # Compute exact contiguous 30fps beatFrames aligned to spoken sentence boundaries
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

    scenes_end_frame = max(cut_frames[-1] + 30, int(round(vo_dur * FPS)))
    cut_frames.append(scenes_end_frame)

    beat_frames: dict[str, int] = {}
    scene_windows: dict[str, tuple[int, int]] = {}
    for idx, scene_id in enumerate(scene_order):
        sf = cut_frames[idx]
        ef = cut_frames[idx + 1]
        beat_frames[scene_id] = ef - sf
        scene_windows[scene_id] = (sf, ef)
    beat_frames["cta"] = CTA_FRAMES

    total_frames = scenes_end_frame + CTA_FRAMES
    total_sec = total_frames / FPS
    scenes_end_sec = scenes_end_frame / FPS

    # Build word-locked non-overlapping captions cleanly inside each scene & [0, scenes_end_frame]
    captions_out: list[dict[str, Any]] = []
    prev_end = 0
    for idx, ch in enumerate(aligned_chunks):
        sf = max(prev_end, int(round(ch["startSec"] * FPS)))
        if idx + 1 < len(aligned_chunks):
            next_raw_sf = int(round(aligned_chunks[idx + 1]["startSec"] * FPS))
            # Snap seamlessly to next chunk if within 4 frames; otherwise leave breath room
            if next_raw_sf - int(round(ch["endSec"] * FPS)) <= 4:
                ef = max(sf + 6, next_raw_sf)
            else:
                ef = max(sf + 6, int(round(ch["endSec"] * FPS)) + 2)
        else:
            ef = max(sf + 6, min(scenes_end_frame, int(round(ch["endSec"] * FPS)) + 3))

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

    # Locate exact key words for SFX locks
    lighter_chunk = next(c for c in aligned_chunks if c["sceneId"] == "scales_detail")
    lighter_sec = lighter_chunk["wordSpans"][0][0]

    ammit_chunk = next(c for c in aligned_chunks if "AMMIT" in c["words"])
    ammit_word_idx = ammit_chunk["words"].index("AMMIT")
    ammit_sec = ammit_chunk["wordSpans"][ammit_word_idx][0]

    even_chunk = next(c for c in aligned_chunks if "EVEN" in c["words"])
    even_gods_sec = even_chunk["wordSpans"][0][0]

    bribe_chunk = next(c for c in aligned_chunks if "BRIBE" in c["words"])
    bribe_idx = bribe_chunk["words"].index("BRIBE")
    bribe_sec = bribe_chunk["wordSpans"][bribe_idx][0]

    # Synthesize & shape dark-mythology BGM
    synthesize_and_shape_bgm(MASTER_BGM_PATH, total_sec, scenes_end_sec, even_gods_sec)
    bgm_lufs, bgm_peak = measure_ebur128(MASTER_BGM_PATH)
    print(f"Shaped BGM: {MASTER_BGM_PATH} ({total_sec:.2f}s | {bgm_lufs:.1f} LUFS | {bgm_peak:.1f} dBFS)")

    # Prepare CC0 SFX & build word-locked sfxCues
    sfx = prepare_sfx_bank()
    sfx_cues = [
        {"src": sfx["hook_impact"], "startFrame": 0, "volume": 0.48},
        {"src": sfx["osiris_whoosh"], "startFrame": scene_windows["osiris_mummy"][0], "volume": 0.40},
        {"src": sfx["hall_chime"], "startFrame": scene_windows["hall_wide"][0], "volume": 0.44},
        {"src": sfx["scale_clink"], "startFrame": max(0, int(round(lighter_sec * FPS))), "volume": 0.46},
        {"src": sfx["paradise_shimmer"], "startFrame": scene_windows["paradise_gates"][0], "volume": 0.45},
        {"src": sfx["ammit_drop"], "startFrame": max(0, int(round(ammit_sec * FPS))), "volume": 0.50},
        {"src": sfx["ammit_snap"], "startFrame": scene_windows["ammit_monster"][0] + 118, "volume": 0.44},
        {"src": sfx["bribe_thud"], "startFrame": max(0, int(round(bribe_sec * FPS))), "volume": 0.50},
    ]

    props = {
        "fps": FPS,
        "chapterBadge": "EGYPTIAN MYTHOLOGY • ANUBIS",
        "watermark": {"text": "Sable Explains", "opacity": 0.36, "y": 148},
        "audioSrc": "audio/anubis/anubis_vo_master.wav",
        "bgmSrc": "audio/anubis/anubis_bgm.wav",
        "bgmVolume": 0.15,
        "sfxCues": sfx_cues,
        "beatFrames": beat_frames,
        "captions": captions_out,
        "ctaHeadline": "WATCH THE FULL STORY",
        "ctaSubtitle": "MORE MYTHOLOGY SOON",
        "ctaAccentColor": "#F4BE49",
    }
    OUT_PROPS_PATH.write_text(json.dumps(props, indent=2) + "\n", encoding="utf-8")
    print(f"Synced Props -> {OUT_PROPS_PATH} | Total: {total_frames}f ({total_sec:.2f}s)")
    print("Beat Frames:", json.dumps(beat_frames))


if __name__ == "__main__":
    main()
