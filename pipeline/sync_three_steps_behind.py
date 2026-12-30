"""Audio splice/fix, mastering (-14.0 LUFS / <= -1.0 dBTP), CPU int8 Faster-Whisper sync,
100%-word-parity caption chunking, high-density shot locking & foley-only SFX cueing
for the 2-part emotional 2D puppet Shorts: "Three Steps Behind" (Part 1 & Part 2).

External Music Track Mode enforced strictly: ``bgmEnabled: false`` (zero BGM track).
Reads ``remotion-engine/public/audio/three_steps_behind_p1/p1_main_raw.wav`` (never mutates raw):
- Fixes Google AI Studio's swapped back-to-back Speaker 1 order cleanly inside -64/-72 dB silence:
  plays [0..50.45s] -> [58.20..62.81s] -> 0.08s breath -> [50.45..57.85s].
- If ``p1_sister_raw.wav`` is present in ``three_steps_behind_p1/``, splices it cleanly at the end.
Reads ``remotion-engine/public/audio/three_steps_behind_p2/p2_main_raw.wav`` (never mutates raw).
Writes BOM-free UTF-8 props JSONs:
- ``output/three_steps_behind_p1/tsb_p1_props.json``
- ``output/three_steps_behind_p2/tsb_p2_props.json``
"""
from __future__ import annotations

import json
import os
import re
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

from pipeline import audio_master  # noqa: E402
from pipeline.brand_config import get_brand_watermark  # noqa: E402

SR = 48000
FPS = 30
LEAD_IN_SEC = 0.15
TAIL_FRAMES = 18  # Clean soft 0.6s emotional tail (no hard salesy CTA card)

P1_AUDIO_DIR = ROOT / "remotion-engine" / "public" / "audio" / "three_steps_behind_p1"
P2_AUDIO_DIR = ROOT / "remotion-engine" / "public" / "audio" / "three_steps_behind_p2"
P1_OUT_DIR = ROOT / "output" / "three_steps_behind_p1"
P2_OUT_DIR = ROOT / "output" / "three_steps_behind_p2"

# Exact word-color tags for subtle emotional highlights (zero neon clutter)
GOLD_WORDS = frozenset({
    "MAYA", "YELLOW", "UMBRELLA", "WARM", "GOLDEN", "SMILE", "SMILED",
    "FOURTEEN", "14", "EIGHT", "8", "TEN", "10", "EIGHTEEN", "18",
    "FLIGHT", "412", "GATE", "6", "SIX", "PART", "2", "TWO", "NOTE",
})
CORAL_WORDS = frozenset({
    "BURNT", "BLUSHING", "LAUGHED", "TEARS", "CRYING", "HEART", "SHY",
    "TRIP", "CATCH", "HOT", "CHOCOLATES", "SHOOK", "SOAKED", "ENVELOPE",
    "EVERYTHING", "LOVE", "GRINNING", "STOP",
})
ICE_WORDS = frozenset({
    "RAIN", "RAINED", "POURED", "SOAK", "FREEZING", "DRY", "WET", "SOAKING",
    "GLASS", "DOORS", "AUTOMATIC", "EARBUDS", "AIRPORT", "TERMINAL",
    "8:12", "812", "8:24", "824", "8:58", "858", "9:05", "905", "THREE", "STEPS", "BEHIND",
})

P1_CANONICAL_PROMPT = (
    "My best friend Maya never walked beside me. She always walked three steps behind. "
    "Whenever it rained, she tilted her yellow umbrella over my shoulder and let her own sleeve soak. "
    "I like the rain. At lunch, she always took the burnt toast and slid me the warm half. "
    "Burnt tastes crunchier. Even inside photo booths, she stood half a step back, staring at me "
    "instead of the camera. For eight years, I thought that was just Maya being weird. "
    "One Tuesday senior year, I finally teased her about it. Why do you always stay three steps behind me? "
    "She tucked a folded paper strip into her pocket and smiled. So I can catch you if you trip. "
    "The night before I left for college, I wanted to tell her everything. "
    "I asked her to meet me at our old bus stop at eight. It poured. "
    "I stood there holding two hot chocolates. At eight twelve, footsteps splashed up behind me. "
    "I spun around grinning. It wasn't Maya. It was her little sister, crying, holding Maya's "
    "yellow umbrella and a soaked envelope."
)

P2_CANONICAL_PROMPT = (
    "I tore open Maya's rain-soaked envelope right under the bus stop lamp. "
    "Inside were fourteen photo booth strips from age ten to eighteen. "
    "And taped to the very last strip was a folded yellow note. My hands shook as I read it. "
    "You thought I liked the rain? My left shoulder was always freezing. I just liked keeping yours dry. "
    "You thought I liked burnt toast? No. You just smiled bigger with the warm half. "
    "And I walked three steps behind you for eight years. Because if I walked beside you, "
    "you'd see me blushing every time you laughed. "
    "At the bottom, one stamped line stared back at me. Flight 412, Gate 6, boarding 9:05. "
    "I checked my phone. 8:24. I didn't think. I grabbed her yellow umbrella and sprinted through the rain. "
    "At 8:58, I reached the terminal glass, completely soaked. She was sitting right inside with her "
    "suitcase, staring at the floor. I tapped the glass twice. She looked up, dropped her earbuds, "
    "and pushed straight back through the automatic doors into the rain. "
    "Why are you soaking wet? I stepped three paces behind her and tilted the yellow umbrella over "
    "her shoulder. My turn to catch you if you trip."
)

# High-density Part 1 shot specs: (id, anchor_phrase_lowercase, fallback_frac)
# 39 distinct shots -> ~1.6s avg, matching wa_02 (1.64s) & IMG_2705/2706 cadence!
P1_SHOT_ANCHORS: list[tuple[str, str, float]] = [
    ("p1_01_hook_wide", "", 0.00),
    ("p1_02_hook_feet_steps", "three steps behind", 0.045),
    ("p1_03_umbrella_wide", "whenever it rained", 0.085),
    ("p1_04_umbrella_tilt_macro", "tilted her yellow", 0.105),
    ("p1_05_sleeve_soak_cu", "own sleeve soak", 0.14),
    ("p1_06_maya_rain_shrug", "like the rain", 0.17),
    ("p1_07_cafe_establish", "at lunch", 0.195),
    ("p1_08_toast_macro", "burnt toast", 0.22),
    ("p1_09_plate_slide", "slid me the warm", 0.245),
    ("p1_10_maya_toast_grin", "burnt tastes", 0.265),
    ("p1_11_booth_establish", "photo booths", 0.295),
    ("p1_12_booth_curtain_strip", "half a step back", 0.32),
    ("p1_13_maya_sidegaze_cu", "staring at me", 0.345),
    ("p1_14_leo_camera_goofy", "instead of the camera", 0.365),
    ("p1_15_eight_years_montage", "eight years", 0.39),
    ("p1_16_leo_shrug_weird", "being weird", 0.42),
    ("p1_17_hallway_establish", "one tuesday", 0.445),
    ("p1_18_leo_tease_cu", "finally teased", 0.475),
    ("p1_19_leo_question_ots", "why do you", 0.50),
    ("p1_20_paper_strip_pocket", "folded paper strip", 0.545),
    ("p1_21_maya_shy_smile", "and smiled", 0.575),
    ("p1_22_maya_catch_cu", "so i can catch", 0.605),
    ("p1_23_leo_blink_beat", "if you trip", 0.625),
    ("p1_24_college_night_sky", "night before", 0.645),
    ("p1_25_leo_nervous_room", "wanted to tell", 0.67),
    ("p1_26_bus_stop_night_wide", "old bus stop", 0.695),
    ("p1_27_clock_eight_macro", "at eight", 0.725),
    ("p1_28_heavy_pour_puddle", "it poured", 0.745),
    ("p1_29_two_cups_macro", "two hot chocolates", 0.77),
    ("p1_30_splash_footsteps", "at eight twelve", 0.805),
    ("p1_31_leo_spins_grinning", "spun around", 0.845),
    ("p1_32_shock_freeze_cu", "wasn't maya", 0.87),
    ("p1_33_sister_reveal_wide", "little sister", 0.90),
    ("p1_34_sister_crying_cu", "crying", 0.925),
    ("p1_35_umbrella_drip_macro", "yellow umbrella", 0.945),
    ("p1_36_soaked_envelope_macro", "soaked envelope", 0.97),
]

# High-density Part 2 shot specs: (id, anchor_phrase_lowercase, fallback_frac)
P2_SHOT_ANCHORS: list[tuple[str, str, float]] = [
    ("p2_01_tear_envelope_hook", "", 0.00),
    ("p2_02_lamp_light_hands", "bus stop lamp", 0.03),
    ("p2_03_strips_cascade_wide", "inside were", 0.06),
    ("p2_04_strips_age_10_18", "age 10", 0.09),
    ("p2_05_last_strip_macro", "very last strip", 0.125),
    ("p2_06_yellow_note_unfold", "folded yellow note", 0.15),
    ("p2_07_leo_hands_shake_cu", "hands shook", 0.17),
    ("p2_08_fb_rain_question", "liked the rain", 0.195),
    ("p2_09_fb_maya_shiver_cu", "always freezing", 0.225),
    ("p2_10_fb_leo_dry_ots", "keeping yours dry", 0.258),
    ("p2_11_fb_toast_question", "burnt toast", 0.288),
    ("p2_12_fb_no_close_cu", "no", 0.315),
    ("p2_13_fb_leo_big_smile", "smiled bigger", 0.335),
    ("p2_14_fb_walk_three_steps", "walked three steps", 0.365),
    ("p2_15_fb_eight_years_shoes", "eight years", 0.395),
    ("p2_16_fb_beside_shadow", "walked beside you", 0.42),
    ("p2_17_fb_maya_blush_macro", "see me blushing", 0.448),
    ("p2_18_fb_leo_laugh_bokeh", "time you laughed", 0.468),
    ("p2_19_note_bottom_whip", "at the bottom", 0.488),
    ("p2_20_ticket_stamp_macro", "flight 412", 0.525),
    ("p2_21_boarding_905_macro", "boarding", 0.55),
    ("p2_22_phone_824_macro", "checked my phone", 0.575),
    ("p2_23_leo_resolve_cu", "didn't think", 0.605),
    ("p2_24_grab_umbrella", "grabbed her yellow", 0.625),
    ("p2_25_sprint_wide_left", "sprinted through", 0.648),
    ("p2_26_sprint_puddle_feet", "858", 0.665),
    ("p2_27_terminal_arrive_wide", "terminal glass", 0.685),
    ("p2_28_leo_soaked_breath", "completely soaked", 0.70),
    ("p2_29_maya_inside_wide", "sitting right inside", 0.715),
    ("p2_30_suitcase_floor_cu", "staring at the floor", 0.745),
    ("p2_31_glass_tap_macro", "tapped the glass", 0.775),
    ("p2_32_maya_eyes_snap", "she looked up", 0.805),
    ("p2_33_earbuds_drop_macro", "dropped her earbuds", 0.822),
    ("p2_34_doors_slide_open", "pushed straight back", 0.842),
    ("p2_35_maya_runs_out_rain", "into the rain", 0.865),
    ("p2_36_maya_tears_laugh_cu", "soaking wet", 0.885),
    ("p2_37_leo_steps_back_wide", "three paces behind", 0.915),
    ("p2_38_umbrella_tilt_over_maya", "tilted the yellow", 0.938),
    ("p2_39_leo_final_smile_cu", "my turn to catch", 0.968),
    ("p2_40_finale_golden_wide", "if you trip", 0.985),
]


def _decode_mono_f32(path: Path, sr: int) -> np.ndarray:
    raw = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"]
    )
    return np.frombuffer(raw, dtype=np.float32).copy()


def _fade_edges(seg: np.ndarray, sr: int, ms: float = 15.0) -> np.ndarray:
    n = min(int(sr * ms / 1000.0), len(seg) // 4)
    if n <= 1:
        return seg
    out = seg.copy()
    ramp = 0.5 - 0.5 * np.cos(np.linspace(0.0, np.pi, n, dtype=np.float32))
    out[:n] *= ramp
    out[-n:] *= ramp[::-1]
    return out


def _write_wav_mono_f32(path: Path, data: np.ndarray, sr: int) -> None:
    pcm = np.clip(data, -1.0, 1.0)
    int16 = (pcm * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(int16.tobytes())


def _measure_lufs_and_peak(path: Path) -> tuple[float, float]:
    proc = subprocess.run(
        ["ffmpeg", "-nostats", "-i", str(path), "-filter_complex", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True, encoding="utf-8", errors="replace", check=False,
    )
    txt = proc.stderr + "\n" + proc.stdout
    m_i = re.findall(r"I:\s*(-?\d+(?:\.\d+)?)\s*LUFS", txt)
    m_p = re.findall(r"Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS", txt)
    return (float(m_i[-1]) if m_i else -99.0, float(m_p[-1]) if m_p else 0.0)


def _master_vo(in_wav: Path, out_wav: Path) -> float:
    """Prepend 0.15s lead-in, 75 Hz HPF, gentle 1.6:1 RMS compression, 2-pass loudnorm (-14.0 LUFS / -1.0 dBTP)."""
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    lead_ms = int(round(LEAD_IN_SEC * 1000))
    pre_chain = (
        f"adelay={lead_ms}|{lead_ms},"
        "highpass=f=75,"
        "acompressor=threshold=-20dB:ratio=1.6:attack=12:release=180:makeup=1.5dB"
    )
    with tempfile.TemporaryDirectory() as td:
        pre = Path(td) / "pre.wav"
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(in_wav), "-af", pre_chain, "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(pre)],
            check=True,
        )
        # Pass 1 loudnorm analysis
        p1 = subprocess.run(
            [
                "ffmpeg", "-y", "-i", str(pre),
                "-af", "loudnorm=I=-14.0:TP=-1.0:LRA=9:print_format=json",
                "-f", "null", "-",
            ],
            capture_output=True, text=True, encoding="utf-8", errors="replace", check=False,
        )
        m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.S)
        if m:
            stats = json.loads(m.group(0))
            ln = (
                f"loudnorm=I=-14.0:TP=-1.0:LRA=9:"
                f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
                f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
                f"offset={stats['target_offset']}:linear=true"
            )
        else:
            ln = "loudnorm=I=-14.0:TP=-1.0:LRA=9"
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(pre), "-af", ln, "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(out_wav)],
            check=True,
        )
    dur = float(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(out_wav)],
            text=True,
        ).strip()
    )
    lufs, peak = _measure_lufs_and_peak(out_wav)
    print(f"  Mastered {out_wav.name}: {dur:.3f}s | {lufs:.1f} LUFS | peak {peak:.1f} dBFS")
    return dur


def _prepare_p1_spliced(out_wav: Path) -> bool:
    """Fix swapped Speaker-1 tail cleanly inside dead silence + splice optional p1_sister_raw.wav."""
    raw_p1 = P1_AUDIO_DIR / "p1_main_raw.wav"
    if not raw_p1.is_file():
        raise FileNotFoundError(f"Missing {raw_p1}")
    sr_in = 24000
    x = _decode_mono_f32(raw_p1, sr_in)
    # Verified -64/-72 dB silence points:
    # 0..50.45s: "...holding two hot chocolates."
    # 58.20..62.81s: "At eight twelve, footsteps splashed up behind me. I spun around grinning."
    # 50.45..57.85s: "It wasn't Maya. It was her little sister, crying, holding Maya's yellow umbrella and a soaked envelope."
    s_main = _fade_edges(x[: int(50.45 * sr_in)], sr_in, 12.0)
    s_812 = _fade_edges(x[int(58.20 * sr_in):], sr_in, 12.0)
    s_reveal = _fade_edges(x[int(50.45 * sr_in): int(57.85 * sr_in)], sr_in, 15.0)
    gap_short = np.zeros(int(0.08 * sr_in), dtype=np.float32)

    parts = [s_main, s_812, gap_short, s_reveal]
    sister_raw = P1_AUDIO_DIR / "p1_sister_raw.wav"
    has_sister = sister_raw.is_file()
    if has_sister:
        xs = _fade_edges(_decode_mono_f32(sister_raw, sr_in), sr_in, 15.0)
        parts.extend([np.zeros(int(0.28 * sr_in), dtype=np.float32), xs])
    joined = np.concatenate(parts)
    _write_wav_mono_f32(out_wav, joined, sr_in)
    print(f"  Spliced P1 order cleanly (has_sister={has_sister}): {len(joined)/sr_in:.3f}s")
    return has_sister


def _transcribe_words(master_wav: Path, initial_prompt: str, part: str) -> list[dict[str, Any]]:
    """Run CPU int8 Faster-Whisper via ffmpeg float32 decode (avoids PyAV metadata_errors bug)."""
    from faster_whisper import WhisperModel

    model = WhisperModel("base.en", device="cpu", compute_type="int8", local_files_only=True)
    audio = _decode_mono_f32(master_wav, 16000)
    segs, _ = model.transcribe(
        audio,
        beam_size=5,
        word_timestamps=True,
        vad_filter=False,
        initial_prompt=initial_prompt,
    )
    raw_words: list[dict[str, Any]] = []
    for seg in segs:
        for w in seg.words or []:
            tok = w.word.strip()
            if not tok or (w.end - w.start) < 0.005:
                continue
            raw_words.append({
                "word": tok,
                "startSec": round(float(w.start), 3),
                "endSec": round(float(w.end), 3),
            })

    # Normalize verified Whisper homophones / formatting without losing spoken words
    fixed: list[dict[str, Any]] = []
    i = 0
    while i < len(raw_words):
        cur = raw_words[i]
        low = re.sub(r"[^a-z0-9':-]", "", cur["word"].lower())
        nxt_low = (
            re.sub(r"[^a-z0-9':-]", "", raw_words[i + 1]["word"].lower())
            if i + 1 < len(raw_words)
            else ""
        )
        prv_low = (
            re.sub(r"[^a-z0-9':-]", "", fixed[-1]["word"].lower())
            if fixed
            else ""
        )

        # Drop phantom silence hallucinations on P1 tail right after "envelope."
        if part == "p1" and low in ("aeropics", "combination"):
            i += 1
            continue
        if part == "p1" and low == "up" and prv_low in ("envelope", "aeropics"):
            i += 1
            continue
        # Drop duplicate "I" between "finally" and "teased"
        if part == "p1" and low == "i" and prv_low == "finally" and nxt_low == "teased":
            i += 1
            continue
        # Restore swallowed "years." after "for eight" in P2 ("Because" shifted accurately)
        if part == "p2" and low == "because" and prv_low == "eight":
            yr_start = fixed[-1]["endSec"]
            yr_end = round(yr_start + 0.34, 3)
            fixed.append({"word": "years.", "startSec": yr_start, "endSec": yr_end})
            fixed.append({**cur, "startSec": max(yr_end + 0.05, cur["startSec"])})
            i += 1
            continue
        # Merge split "K-6" / "K6" -> "Gate 6" (part 2 spoken: "Gate six")
        if part == "p2" and low in ("k-6", "k6", "k-six"):
            fixed.append({"word": "Gate", "startSec": cur["startSec"], "endSec": round((cur["startSec"] + cur["endSec"]) / 2, 3)})
            fixed.append({"word": "6", "startSec": round((cur["startSec"] + cur["endSec"]) / 2, 3), "endSec": cur["endSec"]})
            i += 1
            continue
        if part == "p1" and low == "his" and nxt_low == "soaked":
            fixed.append({**cur, "word": "a"})
            i += 1
            continue
        if part == "p2" and low == "left" and prv_low == "you":
            fixed.append({**cur, "word": "laughed"})
            i += 1
            continue
        if part == "p2" and low == "troft":
            fixed.append({**cur, "word": "dropped"})
            i += 1
            continue
        if part == "p2" and low == "stamp" and nxt_low == "line":
            fixed.append({**cur, "word": "stamped"})
            i += 1
            continue
        if part == "p2" and low == "rain" and nxt_low in ("-soaked", "soaked"):
            fixed.append({"word": "rain-soaked", "startSec": cur["startSec"], "endSec": raw_words[i + 1]["endSec"]})
            i += 2
            continue
        if part == "p1" and low == "8" and nxt_low == "12":
            fixed.append({"word": "8:12", "startSec": cur["startSec"], "endSec": raw_words[i + 1]["endSec"]})
            i += 2
            continue
        # Merge split Whisper clock tokens ("9" + ".05.", "8" + ".24.", "8" + ".58,")
        if part == "p2" and low in ("8", "9") and nxt_low in ("05", "24", "58"):
            fixed.append({"word": f"{low}:{nxt_low}", "startSec": cur["startSec"], "endSec": raw_words[i + 1]["endSec"]})
            i += 2
            continue
        if part == "p2" and low == "824":
            fixed.append({**cur, "word": "8:24"})
            i += 1
            continue
        if part == "p2" and low == "858":
            fixed.append({**cur, "word": "8:58"})
            i += 1
            continue
        if part == "p2" and low == "905":
            fixed.append({**cur, "word": "9:05"})
            i += 1
            continue
        fixed.append(cur)
        i += 1

    return fixed


def _clean_caption_word(w: str) -> str:
    has_q = "?" in w
    cleaned = re.sub(r"[.,!;\"“”‘’]", "", w).strip().upper().rstrip(":")
    # Keep internal apostrophes for clean contractions (WASN'T, MAYA'S, DIDN'T, YOU'D)
    cleaned = cleaned.replace("WASNT", "WASN'T").replace("MAYAS", "MAYA'S").replace("DIDNT", "DIDN'T").replace("YOUD", "YOU'D")
    cleaned = re.sub(r"\s*-\s*", "-", cleaned)
    if has_q and cleaned and not cleaned.endswith("?"):
        cleaned += "?"
    return cleaned


def _accent_for_word(word_upper: str) -> str | None:
    bare = re.sub(r"[^A-Z0-9:]", "", word_upper)
    if bare in GOLD_WORDS:
        return "#FFD966"
    if bare in CORAL_WORDS:
        return "#FF8FA3"
    if bare in ICE_WORDS:
        return "#7DD3FC"
    return None


def _build_word_captions(words: list[dict[str, Any]], total_frames: int) -> list[dict[str, Any]]:
    """Build punchy 1–3 word kinetic captions matching IMG_2705/2706 cadence (100% word parity)."""
    captions: list[dict[str, Any]] = []
    buf: list[dict[str, Any]] = []

    def flush() -> None:
        if not buf:
            return
        toks = [_clean_caption_word(x["word"]) for x in buf]
        toks = [t for t in toks if t]
        if not toks:
            buf.clear()
            return
        start_f = max(0, int(round(buf[0]["startSec"] * FPS)))
        end_f = min(total_frames - 1, max(start_f + 4, int(round(buf[-1]["endSec"] * FPS))))
        text = " ".join(toks)
        highlight_idx = -1
        accent_color = "#FFD966"
        for idx, tok in enumerate(toks):
            col = _accent_for_word(tok)
            if col is not None:
                highlight_idx = idx
                accent_color = col
                break
        captions.append({
            "text": text,
            "startFrame": start_f,
            "endFrame": end_f,
            "y": 1365,
            "accentWordIndex": highlight_idx if highlight_idx >= 0 else None,
            "accentColor": accent_color,
        })
        buf.clear()

    for idx, w in enumerate(words):
        raw_tok = w["word"]
        buf.append(w)
        chars = sum(len(_clean_caption_word(x["word"])) for x in buf) + max(0, len(buf) - 1)
        pause_after = (words[idx + 1]["startSec"] - w["endSec"]) if idx + 1 < len(words) else 1.0
        ends_sent = raw_tok.endswith((".", "?", "!", ","))
        if len(buf) >= 3 or (len(buf) >= 2 and chars >= 14) or ends_sent or pause_after > 0.30:
            flush()
    flush()

    # Make captions cleanly non-overlapping and hold briefly inside short intra-sentence pauses
    for i in range(len(captions) - 1):
        cur = captions[i]
        nxt = captions[i + 1]
        if cur["endFrame"] >= nxt["startFrame"]:
            cur["endFrame"] = max(cur["startFrame"] + 2, nxt["startFrame"] - 1)
        elif (nxt["startFrame"] - cur["endFrame"]) <= 9:
            cur["endFrame"] = nxt["startFrame"] - 1
    return captions


def _norm_stream(words: list[dict[str, Any]]) -> list[tuple[str, int]]:
    out = []
    for w in words:
        tok = re.sub(r"[^a-z0-9]", "", w["word"].lower())
        if tok:
            out.append((tok, max(0, int(round(w["startSec"] * FPS)))))
    return out


def _find_anchor_frame(
    stream: list[tuple[str, int]], phrase: str, after_frame: int, fallback_frame: int
) -> int:
    if not phrase:
        return 0
    needle = [re.sub(r"[^a-z0-9]", "", t.lower()) for t in phrase.split()]
    needle = [t for t in needle if t]
    if not needle:
        return fallback_frame
    n = len(needle)
    for i in range(len(stream) - n + 1):
        if stream[i][1] < after_frame:
            continue
        if [stream[i + j][0] for j in range(n)] == needle:
            return stream[i][1]
    # Fallback: single first word match inside reasonable window
    for tok, fr in stream:
        if fr >= after_frame and tok == needle[0] and abs(fr - fallback_frame) <= 180:
            return fr
    return fallback_frame


def _build_shots(
    words: list[dict[str, Any]],
    anchors: list[tuple[str, str, float]],
    total_frames: int,
) -> list[dict[str, Any]]:
    stream = _norm_stream(words)
    starts: list[int] = []
    prev = 0
    for i, (_sid, phrase, frac) in enumerate(anchors):
        if i == 0:
            starts.append(0)
            continue
        fb = min(total_frames - (len(anchors) - i) * 18, max(prev + 18, int(round(frac * total_frames))))
        found = _find_anchor_frame(stream, phrase, prev + 16, fb)
        # Keep monotonic spacing >= 18f (0.6s) and clamp drift
        st = max(prev + 18, found)
        if st >= total_frames - (len(anchors) - i) * 14:
            st = max(prev + 14, fb)
        starts.append(st)
        prev = st

    shots: list[dict[str, Any]] = []
    for i, (sid, _phrase, _frac) in enumerate(anchors):
        st = starts[i]
        en = starts[i + 1] if i + 1 < len(starts) else total_frames
        shots.append({
            "id": sid,
            "startFrame": st,
            "endFrame": max(st + 12, en),
            "durationFrames": max(12, en - st),
        })
    return shots


def _sfx_for_shot(shot_map: dict[str, int], part: str, total_frames: int) -> list[dict[str, Any]]:
    """Tactile foley SFX ONLY (volume <= 0.34, zero BGM!)."""
    cues: list[dict[str, Any]] = []

    def add(src: str, frame: int, volume: float, note: str) -> None:
        fr = max(0, min(total_frames - 4, int(frame)))
        cues.append({"src": f"sfx/{src}", "frame": fr, "volume": round(min(0.36, volume), 3), "label": note})

    if part == "p1":
        add("whoosh.ogg", shot_map.get("p1_03_umbrella_wide", 120) - 3, 0.22, "umbrella cut")
        add("pop.ogg", shot_map.get("p1_06_maya_rain_shrug", 280), 0.16, "shrug pop")
        add("paper_rustle.ogg", shot_map.get("p1_08_toast_macro", 360), 0.20, "cafe plate")
        add("pop.ogg", shot_map.get("p1_09_plate_slide", 410), 0.18, "toast slide")
        add("click.ogg", shot_map.get("p1_11_booth_establish", 540), 0.24, "photo shutter 1")
        add("click.ogg", shot_map.get("p1_14_leo_camera_goofy", 660) + 6, 0.20, "photo shutter 2")
        add("whoosh.ogg", shot_map.get("p1_17_hallway_establish", 800) - 3, 0.20, "hallway whip")
        add("paper_rustle.ogg", shot_map.get("p1_20_paper_strip_pocket", 1020), 0.24, "folded strip")
        add("whoosh.ogg", shot_map.get("p1_24_college_night_sky", 1180) - 3, 0.22, "night shift")
        add("tick.ogg", shot_map.get("p1_27_clock_eight_macro", 1320), 0.20, "8pm tick")
        add("impact.ogg", shot_map.get("p1_28_heavy_pour_puddle", 1380), 0.18, "rain pour")
        add("whoosh.ogg", shot_map.get("p1_31_leo_spins_grinning", 1560) - 3, 0.24, "spin whoosh")
        add("heartbeat.wav", shot_map.get("p1_32_shock_freeze_cu", 1620), 0.26, "not maya beat")
        add("paper_rustle.ogg", shot_map.get("p1_36_soaked_envelope_macro", 1800), 0.26, "soaked envelope")
    else:
        add("paper_rustle.ogg", shot_map.get("p2_01_tear_envelope_hook", 0) + 4, 0.30, "envelope tear")
        add("paper_rustle.ogg", shot_map.get("p2_03_strips_cascade_wide", 120), 0.24, "strips fan")
        add("paper_rustle.ogg", shot_map.get("p2_06_yellow_note_unfold", 300), 0.26, "yellow note")
        add("whoosh.ogg", shot_map.get("p2_08_fb_rain_question", 420) - 3, 0.18, "flashback in")
        add("pop.ogg", shot_map.get("p2_13_fb_leo_big_smile", 720), 0.15, "warm toast")
        add("whoosh.ogg", shot_map.get("p2_19_note_bottom_whip", 1040) - 3, 0.22, "back to ticket")
        add("impact.ogg", shot_map.get("p2_20_ticket_stamp_macro", 1120), 0.24, "flight stamp")
        add("click.ogg", shot_map.get("p2_22_phone_824_macro", 1240), 0.22, "phone unlock")
        add("whoosh.ogg", shot_map.get("p2_25_sprint_wide_left", 1360) - 3, 0.26, "sprint launch")
        add("whoosh.ogg", shot_map.get("p2_27_terminal_arrive_wide", 1480) - 3, 0.22, "airport slide")
        # Double glass tap!
        tap_f = shot_map.get("p2_31_glass_tap_macro", 1720) + 4
        add("chess_tap.ogg", tap_f, 0.30, "glass tap 1")
        add("chess_tap.ogg", tap_f + 8, 0.28, "glass tap 2")
        add("heartbeat.wav", shot_map.get("p2_32_maya_eyes_snap", 1780), 0.24, "maya turns")
        add("whoosh.ogg", shot_map.get("p2_34_doors_slide_open", 1880), 0.24, "auto doors")
        add("paper_rustle.ogg", shot_map.get("p2_38_umbrella_tilt_over_maya", 2060), 0.22, "umbrella tilt")

    cues.sort(key=lambda c: c["frame"])
    return cues


def _write_json_atomic(path: Path, payload: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(payload, indent=2, ensure_ascii=False) + "\n"
    fd, tmp_name = tempfile.mkstemp(dir=path.parent, prefix=f".{path.name}.", suffix=".tmp")
    tmp_path = Path(tmp_name)
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(text)
            fh.flush()
            os.fsync(fh.fileno())
        os.replace(tmp_path, path)
    except BaseException:
        tmp_path.unlink(missing_ok=True)
        raise


def build_part(part: str) -> None:
    is_p1 = part == "p1"
    audio_dir = P1_AUDIO_DIR if is_p1 else P2_AUDIO_DIR
    out_dir = P1_OUT_DIR if is_p1 else P2_OUT_DIR
    master_wav = audio_dir / "vo_master.wav"
    out_props = out_dir / f"tsb_{part}_props.json"
    print(f"\n=== Syncing Three Steps Behind ({part.upper()}) ===")

    has_sister = False
    if is_p1:
        with tempfile.TemporaryDirectory() as td:
            spliced = Path(td) / "p1_spliced.wav"
            has_sister = _prepare_p1_spliced(spliced)
            vo_dur = _master_vo(spliced, master_wav)
    else:
        raw_p2 = P2_AUDIO_DIR / "p2_main_raw.wav"
        if not raw_p2.is_file():
            raise FileNotFoundError(f"Missing {raw_p2}")
        vo_dur = _master_vo(raw_p2, master_wav)

    words = _transcribe_words(
        master_wav,
        P1_CANONICAL_PROMPT if is_p1 else P2_CANONICAL_PROMPT,
        part,
    )
    last_end_sec = words[-1]["endSec"] if words else vo_dur
    speech_end_frame = int(round(last_end_sec * FPS))
    total_frames = max(speech_end_frame + TAIL_FRAMES, int(round(vo_dur * FPS)) + 6)

    anchors = P1_SHOT_ANCHORS if is_p1 else P2_SHOT_ANCHORS
    shots = _build_shots(words, anchors, total_frames)
    shot_map = {s["id"]: s["startFrame"] for s in shots}
    captions = _build_word_captions(words, total_frames)
    sfx_cues = _sfx_for_shot(shot_map, part, total_frames)

    max_shot_f = max(s["durationFrames"] for s in shots)
    avg_shot_s = (total_frames / len(shots)) / FPS

    payload: dict[str, Any] = {
        "part": part,
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalFrames": total_frames,
        "durationSec": round(total_frames / FPS, 2),
        "audioSrc": f"audio/three_steps_behind_{part}/vo_master.wav",
        "bgmEnabled": False,
        "bgmVolume": 0.0,
        "watermark": get_brand_watermark(),
        "includeEndCard": False,
        "fadeInFrames": 0,
        "hasSisterClip": has_sister,
        "shots": shots,
        "captions": captions,
        "spokenWords": [
            {
                "word": w["word"],
                "startFrame": max(0, int(round(w["startSec"] * FPS))),
                "endFrame": max(1, int(round(w["endSec"] * FPS))),
            }
            for w in words
        ],
        "sfxCues": sfx_cues,
    }
    _write_json_atomic(out_props, payload)
    print(f"  Words: {len(words)} | Captions: {len(captions)} | Shots: {len(shots)} (avg {avg_shot_s:.2f}s, max {max_shot_f/FPS:.2f}s)")
    print(f"  Total frames: {total_frames} ({total_frames/FPS:.2f}s) | SFX cues: {len(sfx_cues)} | bgmEnabled=False")
    print(f"  Wrote -> {out_props}")
    print("  Shot summary:")
    for s in shots:
        print(f"    {s['id']:30s} f{s['startFrame']:4d}..{s['endFrame']:4d} ({s['durationFrames']/FPS:.2f}s)")


def main() -> None:
    build_part("p1")
    build_part("p2")


if __name__ == "__main__":
    main()
