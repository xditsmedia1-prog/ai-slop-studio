"""Audio mastering, CPU int8 Faster-Whisper alignment, micro-beat trigger extraction,
silence-dip comedy mix, 100%-word-parity word-by-word kinetic captions & dense SFX cues
for BroPriceVerticalShort (9:16 bold 2D cartoon comedy Short).

Reads ``remotion-engine/public/audio/bro_price_short/vo_raw.wav`` (never mutates it):
- Audits for any duplicate trailing clause and trims it idempotently if present.
- Trims ONLY dead digital silence (<-40 dB pauses > 0.38s) down to crisp natural comedic
  beats (~0.28-0.32s) so runtime follows the actual VO naturally (zero artificial stretching).
- Prepends 0.15s clean lead-in, applies 75 Hz HPF + gentle 1.8:1 downward RMS compression,
  and masters to -14.0 LUFS / -1.0 dBTP (48 kHz stereo pcm_s16le) -> ``vo_master.wav``.
- Runs CPU int8 Faster-Whisper to lock exact 30fps frame boundaries for all 14 main beats,
  19 internal micro-beat triggers, and 1-2 word slang-highlighted kinetic captions.
- Writes UTF-8 (no BOM) ``output/bro_price_short/bro_price_props.json`` and
  ``output/bro_price_short/bro_price_whisper_words.json``.
"""
from __future__ import annotations

import difflib
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from typing import Any

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from pipeline.brand_config import get_brand_watermark  # noqa: E402
from pipeline import sync_short_core as core

AUDIO_DIR = ROOT / "remotion-engine" / "public" / "audio" / "bro_price_short"
RAW_VO_PATH = AUDIO_DIR / "vo_raw.wav"
MASTER_VO_PATH = AUDIO_DIR / "vo_master.wav"

# Highest rhythmic punch (dyn=0.687, onset=0.095) among existing BGM stems in public/audio/.
BGM_PRIMARY_REL = "audio/tobey_part2_short/bgm_dynamic_master.wav"
BGM_FALLBACK_REL = "audio/doomsday_explained/bgm_dynamic_master.wav"

OUT_DIR = ROOT / "output" / "bro_price_short"
OUT_PROPS_PATH = OUT_DIR / "bro_price_props.json"
OUT_WHISPER_PATH = OUT_DIR / "bro_price_whisper_words.json"

FPS = 30
LEAD_IN_SEC = 0.15
TAIL_FRAMES = 12  # clean 0.40s post-speech tail, includeEndCard: false
CAPTION_Y = 1365  # center of VERTICAL_SAFE.captionBand (1320..1410), x = 540
BGM_VOLUME = 0.14
BGM_DIP_VOLUME = 0.02

GOLD = "#FFD84D"
CORAL = "#FF4D5E"
NEON_GREEN = "#4ADE80"
WHITE = "#FAF6EE"

GOLD_TOKENS = {
    "RICH", "LOTTERY", "TICKET", "HOUSE", "MONEY", "MILLIONAIRE",
    "$23", "23", "10", "$45", "45", "MILLION", "DOLLARS", "BUILT", "DIFFERENT", "CRORE",
}
CORAL_TOKENS = {
    "USELESS", "50%", "DISCOUNT", "DAMAGED", "SMOKED", "CRASHED",
    "ZERO", "SELL", "SISTER",
}
GREEN_TOKENS = {
    "BRO", "BOOM", "SHARE", "FOLLOW",
}

# 14 canonical scenes matching vo_raw.wav verbatim (1-2 word kinetic caption pops).
SCENE_SPECS: list[tuple[str, str, list[list[str]]]] = [
    (
        "01_hook_lottery",
        "living_room_spot",
        [
            ["IF", "YOU"],
            ["WANT", "TO"],
            ["GET", "RICH"],
            ["LOOK", "AT"],
            ["YOUR", "USELESS"],
            ["BRO"],
            ["HE'S", "LITERALLY"],
            ["A", "WALKING"],
            ["LOTTERY", "TICKET"],
            ["YOU", "JUST"],
            ["DON'T", "KNOW"],
            ["HIS", "PRICE"],
            ["YET"],
        ],
    ),
    (
        "02_kidney_house",
        "emerald_vault",
        [
            ["KIDNEY?"],
            ["BOOM"],
            ["HOUSE", "MONEY"],
        ],
    ),
    (
        "03_heart_millionaire",
        "ruby_vip",
        [
            ["HEART?"],
            ["MILLIONAIRE"],
            ["MODE"],
        ],
    ),
    (
        "04_liver_discount",
        "party_club",
        [
            ["LIVER?"],
            ["BRO", "DRINKS"],
            ["EVERY", "WEEKEND"],
            ["SO"],
            ["50%", "DISCOUNT"],
            ["DAMAGED", "GOODS"],
        ],
    ),
    (
        "05_lungs_smoke",
        "smoky_amber",
        [
            ["LUNGS?"],
            ["NAH"],
            ["HE", "SMOKED"],
            ["THEM", "ALREADY"],
            ["VALUE", "CRASHED"],
        ],
    ),
    (
        "06_brain_cobweb",
        "attic_museum",
        [
            ["BRAIN?"],
            ["ZERO", "DEMAND"],
            ["NEVER", "USED"],
            ["STILL", "IN"],
            ["THE", "BOX"],
        ],
    ),
    (
        "07_rehook_marrow",
        "royal_gold_vault",
        [
            ["BUT", "WAIT"],
            ["BONE", "MARROW"],
            ["ALONE?"],
            ["$23", "MILLION"],
            ["DOLLARS"],
        ],
    ),
    (
        "08_dna_ten_mil",
        "cyber_teal_lab",
        [
            ["DNA?"],
            ["ANOTHER"],
            ["10", "MILLION"],
        ],
    ),
    (
        "09_built_different",
        "sunset_godrays",
        [
            ["YOUR", "BRO"],
            ["IS", "LITERALLY"],
            ["BUILT"],
            ["DIFFERENT"],
        ],
    ),
    (
        "10_debate_sell_keep",
        "auction_house",
        [
            ["SO", "TELL"],
            ["ME"],
            ["AT", "WHAT"],
            ["PRICE", "DO"],
            ["YOU", "SELL"],
            ["HIM?"],
            ["ONE", "CRORE"],
            ["10?"],
        ],
    ),
    (
        "11_already_calculated",
        "interrogation_bokeh",
        [
            ["BE", "HONEST"],
            ["YOU", "ALREADY"],
            ["CALCULATED"],
        ],
    ),
    (
        "12_total_45m",
        "victory_gold",
        [
            ["TOTAL?"],
            ["$45", "MILLION"],
            ["DOLLARS"],
        ],
    ),
    (
        "13_share_bro_running",
        "action_street",
        [
            ["SHARE", "THIS"],
            ["WITH", "THAT"],
            ["BRO", "WHO"],
            ["CAN", "MAKE"],
            ["YOU", "RICH"],
        ],
    ),
    (
        "14_sister_cliffhanger",
        "violet_cliffhanger",
        [
            ["AND", "FOLLOW"],
            ["NEXT"],
            ["WE", "PRICE"],
            ["YOUR", "SISTER"],
        ],
    ),
]

SPOKEN_EQUIVALENTS: dict[str, str] = {
    "wantto": "wanna",
    "fifty": "50",
    "percent": "",
    "ten": "10",
    "twentythree": "23",
    "fortyfive": "45",
    "1": "one",
    "crow": "crore",
    "core": "crore",
    "kror": "crore",
}


def _norm(s: str) -> str:
    cleaned = re.sub(r"[^a-z0-9]", "", s.lower())
    return SPOKEN_EQUIVALENTS.get(cleaned, cleaned)


def _color_for_word(word: str) -> str | None:
    bare = re.sub(r"[?,!.;:]", "", word).upper()
    if bare in GOLD_TOKENS:
        return GOLD
    if bare in CORAL_TOKENS:
        return CORAL
    if bare in GREEN_TOKENS:
        return NEON_GREEN
    return None


def measure_ebur128(path: Path) -> tuple[float, float]:
    proc = subprocess.run(
        ["ffmpeg", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=True,
    )
    m_i = re.findall(r"I:\s*(-?\d+(?:\.\d+)?)\s*LUFS", proc.stderr)
    m_tp = re.findall(r"Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS", proc.stderr)
    return (float(m_i[-1]) if m_i else -99.0, float(m_tp[-1]) if m_tp else -99.0)


def probe_duration(path: Path) -> float:
    out = subprocess.check_output([
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        str(path),
    ]).decode("utf-8").strip()
    return float(out)


def find_silence_gaps(path: Path, noise_db: str = "-40dB", min_dur: float = 0.25) -> list[tuple[float, float]]:
    proc = subprocess.run(
        ["ffmpeg", "-nostats", "-i", str(path), "-af", f"silencedetect=noise={noise_db}:d={min_dur}", "-f", "null", "-"],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=False,
    )
    gaps: list[tuple[float, float]] = []
    cur_start: float | None = None
    for line in proc.stderr.splitlines():
        ms = re.search(r"silence_start:\s*([0-9.]+)", line)
        me = re.search(r"silence_end:\s*([0-9.]+)", line)
        if ms:
            cur_start = float(ms.group(1))
        elif me and cur_start is not None:
            gaps.append((cur_start, float(me.group(1))))
            cur_start = None
    return gaps


def transcribe_bro_words_cpu(audio_path: Path, model_name: str = "base.en", fps: int = FPS) -> list[dict[str, Any]]:
    """Run CPU int8 Faster-Whisper with domain vocabulary prompt so short isolated
    interjections ('Brain?', 'alone?', '10?') are never dropped by decoder priors."""
    from faster_whisper import WhisperModel  # type: ignore

    pcm = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(audio_path),
        "-f", "f32le", "-ac", "1", "-ar", "16000", "pipe:1",
    ])
    audio_np = np.frombuffer(pcm, dtype=np.float32).copy()
    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    prompt = (
        "If you want to get rich, look at your useless bro. Kidney? Boom, house money. "
        "Heart? Millionaire mode. Liver, 50% discount, damaged goods. Lungs? Nah, smoked. "
        "Brain? Zero demand. Never used, still in the box. But wait. Bone marrow alone? "
        "$23 million dollars. DNA? Another 10 million. Your bro is literally built different. "
        "So tell me, at what price do you sell him? One crore, 10? Be honest, you already "
        "calculated. Total? $45 million dollars."
    )
    segs, _ = model.transcribe(audio_np, word_timestamps=True, initial_prompt=prompt)
    words: list[dict[str, Any]] = []
    for seg in segs:
        for w in getattr(seg, "words", None) or []:
            tok = str(w.word).strip()
            if not tok:
                continue
            start_s = round(float(w.start), 3)
            end_s = round(max(start_s, float(w.end)), 3)
            start_f = int(round(start_s * fps))
            end_f = max(start_f + 1, int(round(end_s * fps)))
            words.append({
                "word": tok,
                "start": start_s,
                "end": end_s,
                "startFrame": start_f,
                "endFrame": end_f,
            })
    # Remove isolated 0.00s Whisper decoder artifact between "built" and "different" if present.
    cleaned_words: list[dict[str, Any]] = []
    for i, w in enumerate(words):
        if (
            0 < i < len(words) - 1
            and _norm(w["word"]) == "all"
            and (w["end"] - w["start"]) < 0.02
            and _norm(words[i - 1]["word"]) == "built"
            and _norm(words[i + 1]["word"]) == "different"
        ):
            continue
        cleaned_words.append(w)
    return cleaned_words


def audit_and_trim_vo(raw_wav: Path, out_wav: Path) -> dict[str, Any]:
    """Audit for accidental trailing duplicate clause and trim ONLY dead digital silence
    (<-40 dB pauses > 0.38s) down to crisp natural comedic beats (~0.28-0.32s)."""
    raw_words = transcribe_bro_words_cpu(raw_wav, model_name="base.en", fps=FPS)
    norms = [_norm(str(w["word"])) for w in raw_words]

    # Duplicate trailing clause audit ("price your sister")
    dup_hits = [
        i for i in range(len(norms) - 2)
        if norms[i] == "price" and norms[i + 1] == "your" and norms[i + 2] == "sister"
    ]
    did_dedup = False
    trim_end_sec = probe_duration(raw_wav)
    cuts: list[tuple[float, float]] = []
    if len(dup_hits) >= 2:
        did_dedup = True
        first_idx = dup_hits[-2]
        second_idx = dup_hits[-1]
        cuts.append((max(0.5, float(raw_words[first_idx]["start"]) - 0.08),
                     max(0.6, float(raw_words[second_idx]["start"]) - 0.08)))

    raw_meta = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "stream=sample_rate",
        "-of", "default=noprint_wrappers=1:nokey=1", str(raw_wav),
    ]).decode("utf-8").strip()
    sr = int(raw_meta.splitlines()[0])
    pcm = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(raw_wav),
        "-f", "f32le", "-ac", "1", "-ar", str(sr), "pipe:1",
    ])
    samples = np.frombuffer(pcm, dtype=np.float32).copy()

    # Keep natural comedic pauses intact; only gently tighten dead silence > 0.38s -> 0.28-0.32s
    gaps = find_silence_gaps(raw_wav, noise_db="-40dB", min_dur=0.38)
    for gs, ge in gaps:
        dur = ge - gs
        if gs < 0.05 or ge > trim_end_sec - 0.1:
            continue
        # Preserve slightly longer dramatic beat (~0.32s) for major punchline setups
        keep = 0.32 if dur >= 0.50 else 0.28
        if dur > keep + 0.04:
            cuts.append((gs + keep * 0.5, ge - keep * 0.5))

    cuts = [(max(0.0, a), min(trim_end_sec, b)) for a, b in cuts if b - a > 0.03]
    cuts.sort()
    merged: list[tuple[float, float]] = []
    for a, b in cuts:
        if not merged or a > merged[-1][1]:
            merged.append((a, b))
        else:
            merged[-1] = (merged[-1][0], max(merged[-1][1], b))

    if not merged:
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(raw_wav), "-c:a", "pcm_s16le", str(out_wav)],
            check=True,
            capture_output=True,
        )
        return {"didDedup": did_dedup, "cuts": [], "removedSec": 0.0, "durationSec": round(trim_end_sec, 3)}

    kept: list[np.ndarray] = []
    cursor = 0
    total_len = len(samples)
    fade_n = max(8, int(round(0.012 * sr)))
    for a, b in merged:
        sa = max(cursor, min(total_len, int(round(a * sr))))
        sb = max(sa, min(total_len, int(round(b * sr))))
        if sa > cursor:
            kept.append(samples[cursor:sa])
        cursor = sb
    if cursor < total_len:
        kept.append(samples[cursor:total_len])

    out_buf = kept[0]
    for nxt in kept[1:]:
        n = min(fade_n, len(out_buf), len(nxt))
        if n > 0:
            ramp = np.linspace(0.0, 1.0, n, dtype=np.float32)
            blended = out_buf[-n:] * (1.0 - ramp) + nxt[:n] * ramp
            out_buf = np.concatenate([out_buf[:-n], blended, nxt[n:]])
        else:
            out_buf = np.concatenate([out_buf, nxt])

    pcm16 = np.clip(out_buf * 32767.0, -32768.0, 32767.0).astype(np.int16)
    with tempfile.NamedTemporaryFile(suffix=".pcm", delete=False) as tf:
        pcm_path = Path(tf.name)
        tf.write(pcm16.tobytes())
    try:
        subprocess.run(
            [
                "ffmpeg", "-y", "-f", "s16le", "-ar", str(sr), "-ac", "1",
                "-i", str(pcm_path), "-c:a", "pcm_s16le", str(out_wav),
            ],
            check=True,
            capture_output=True,
        )
    finally:
        pcm_path.unlink(missing_ok=True)

    new_dur = probe_duration(out_wav)
    return {
        "didDedup": did_dedup,
        "cuts": [[round(a, 3), round(b, 3)] for a, b in merged],
        "removedSec": round(trim_end_sec - new_dur, 3),
        "durationSec": round(new_dur, 3),
    }


def _strip_word(word: str) -> str:
    return core.sanitize_caption_text(word).upper()


def align_and_build(
    whisper_words: list[dict[str, Any]],
) -> tuple[
    list[dict[str, Any]],
    list[dict[str, Any]],
    dict[str, int],
    dict[str, tuple[float, float]],
    dict[str, int],
]:
    w_toks: list[dict[str, Any]] = []
    for w in whisper_words:
        raw = str(w["word"]).strip()
        n = _norm(raw)
        if not n:
            continue
        w_toks.append({
            "norm": n,
            "raw": raw,
            "start": float(w["start"]),
            "end": float(w["end"]),
        })

    c_toks: list[dict[str, Any]] = []
    for s_idx, (scene_id, _env, chunks) in enumerate(SCENE_SPECS):
        for c_idx, words in enumerate(chunks):
            for w_idx, raw_w in enumerate(words):
                disp = _strip_word(raw_w)
                c_toks.append({
                    "scene_idx": s_idx,
                    "scene_id": scene_id,
                    "chunk_idx": c_idx,
                    "word_idx": w_idx,
                    "display": disp,
                    "norm": _norm(disp),
                })

    sm = difflib.SequenceMatcher(
        None,
        [c["norm"] for c in c_toks],
        [w["norm"] for w in w_toks],
        autojunk=False,
    )
    matched: dict[int, tuple[float, float]] = {}
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag in ("equal", "replace") and (i2 - i1) > 0 and (j2 - j1) > 0:
            sc = i2 - i1
            sw = j2 - j1
            for k in range(sc):
                ci = i1 + k
                wi0 = j1 + min(sw - 1, int(k * sw / sc))
                wi1 = j1 + min(sw - 1, int(((k + 1) * sw - 1) / sc))
                matched[ci] = (w_toks[wi0]["start"], w_toks[wi1]["end"])

    last_end = LEAD_IN_SEC
    for i in range(len(c_toks)):
        if i in matched:
            s, e = matched[i]
            s = max(last_end, s)
            e = max(s + 0.05, e)
            matched[i] = (s, e)
            last_end = e
        else:
            next_i = next((j for j in range(i + 1, len(c_toks)) if j in matched), None)
            next_s = matched[next_i][0] if next_i is not None else last_end + 0.22
            gap = max(0.06, next_s - last_end)
            run = max(1, (next_i - i) if next_i is not None else 1)
            step = gap / run
            matched[i] = (last_end, last_end + max(0.05, step * 0.9))
            last_end = matched[i][1]

    chunk_entries: list[dict[str, Any]] = []
    word_times: dict[str, tuple[float, float]] = {}
    cursor = 0
    for scene_id, env, chunks in SCENE_SPECS:
        for words in chunks:
            clean_words = [_strip_word(w) for w in words]
            spans = [matched[cursor + k] for k in range(len(clean_words))]
            word_colors: list[str] = []
            accent_idx = 0
            accent_color = WHITE
            for k, w in enumerate(clean_words):
                key = f"{scene_id}:{_norm(w)}"
                if key not in word_times:
                    word_times[key] = spans[k]
                col = _color_for_word(w)
                word_colors.append(col if col else WHITE)
                if col and accent_color == WHITE:
                    accent_idx = k
                    accent_color = col
            if accent_color == WHITE:
                accent_idx = 0
                accent_color = GOLD
            cursor += len(clean_words)
            chunk_entries.append({
                "sceneId": scene_id,
                "env": env,
                "words": clean_words,
                "wordColors": word_colors,
                "wordSpans": spans,
                "accentWordIndex": accent_idx,
                "accentColor": accent_color,
                "startSec": spans[0][0],
                "endSec": spans[-1][1],
            })

    scene_spans: dict[str, tuple[float, float]] = {}
    for ch in chunk_entries:
        sid = ch["sceneId"]
        if sid not in scene_spans:
            scene_spans[sid] = (ch["startSec"], ch["endSec"])
        else:
            scene_spans[sid] = (
                min(scene_spans[sid][0], ch["startSec"]),
                max(scene_spans[sid][1], ch["endSec"]),
            )

    scene_ids = [s[0] for s in SCENE_SPECS]
    cut_frames: list[int] = [0]
    for i in range(len(scene_ids) - 1):
        curr_id = scene_ids[i]
        next_id = scene_ids[i + 1]
        curr_end = scene_spans[curr_id][1]
        next_start = scene_spans[next_id][0]
        # Crisp pattern-interrupt cuts right before key twists/re-hooks
        if next_id in ("07_rehook_marrow", "12_total_45m", "14_sister_cliffhanger"):
            mid_f = max(cut_frames[-1] + 24, int(round((next_start - 0.04) * FPS)))
        else:
            mid_f = max(cut_frames[-1] + 24, int(round(((curr_end + next_start) * 0.5) * FPS)))
        cut_frames.append(mid_f)

    last_word_end_f = int(round(chunk_entries[-1]["endSec"] * FPS))
    total_frames = max(cut_frames[-1] + 24, core.compute_clean_tail_frames(last_word_end_f, TAIL_FRAMES))
    cut_frames.append(total_frames)

    scenes_out: list[dict[str, Any]] = []
    beat_frames: dict[str, int] = {}
    scene_bounds: dict[str, tuple[int, int]] = {}
    for i, (scene_id, env, _chunks) in enumerate(SCENE_SPECS):
        sf = cut_frames[i]
        ef = cut_frames[i + 1]
        scenes_out.append({
            "id": scene_id,
            "env": env,
            "startFrame": sf,
            "endFrame": ef,
        })
        beat_frames[scene_id] = ef - sf
        scene_bounds[scene_id] = (sf, ef)

    captions_out: list[dict[str, Any]] = []
    prev_end = 0
    for i, ch in enumerate(chunk_entries):
        sf = max(prev_end, int(round(ch["startSec"] * FPS)))
        spoken_ef = int(round(ch["endSec"] * FPS)) + 3
        scene_ef = scene_bounds[ch["sceneId"]][1]
        if i + 1 < len(chunk_entries):
            next_sf = int(round(chunk_entries[i + 1]["startSec"] * FPS))
            ef = max(spoken_ef, next_sf) if chunk_entries[i + 1]["sceneId"] == ch["sceneId"] else scene_ef
        else:
            ef = total_frames
        ef = min(total_frames if i == len(chunk_entries) - 1 else scene_ef, max(sf + 5, ef))
        captions_out.append({
            "startFrame": sf,
            "endFrame": ef,
            "words": ch["words"],
            "wordColors": ch["wordColors"],
            "accentWordIndex": ch["accentWordIndex"],
            "accentColor": ch["accentColor"],
            "y": CAPTION_Y,
        })
        prev_end = ef

    def wf(key: str, fallback: int) -> int:
        span = word_times.get(key)
        return int(round(span[0] * FPS)) if span else fallback

    micro_beats: dict[str, int] = {
        "lottery_ticket": wf("01_hook_lottery:lottery", 56),
        "price_yet": wf("01_hook_lottery:price", 96),
        "boom": wf("02_kidney_house:boom", scene_bounds["02_kidney_house"][0] + 18),
        "millionaire": wf("03_heart_millionaire:millionaire", scene_bounds["03_heart_millionaire"][0] + 18),
        "fifty_pct": wf("04_liver_discount:50", scene_bounds["04_liver_discount"][0] + 64),
        "damaged_goods": wf("04_liver_discount:damaged", scene_bounds["04_liver_discount"][0] + 92),
        "smoked": wf("05_lungs_smoke:smoked", scene_bounds["05_lungs_smoke"][0] + 28),
        "value_crashed": wf("05_lungs_smoke:value", scene_bounds["05_lungs_smoke"][0] + 62),
        "zero_demand": wf("06_brain_cobweb:zero", scene_bounds["06_brain_cobweb"][0] + 20),
        "never_used": wf("06_brain_cobweb:never", scene_bounds["06_brain_cobweb"][0] + 52),
        "bone_marrow": wf("07_rehook_marrow:bone", scene_bounds["07_rehook_marrow"][0] + 24),
        "twenty_three_mil": wf("07_rehook_marrow:23", scene_bounds["07_rehook_marrow"][0] + 60),
        "ten_mil": wf("08_dna_ten_mil:10", scene_bounds["08_dna_ten_mil"][0] + 32),
        "built_different": wf("09_built_different:built", scene_bounds["09_built_different"][0] + 26),
        "one_crore": wf("10_debate_sell_keep:one", scene_bounds["10_debate_sell_keep"][0] + 68),
        "ten_crore": wf("10_debate_sell_keep:10", scene_bounds["10_debate_sell_keep"][0] + 96),
        "already_calculated": wf("11_already_calculated:already", scene_bounds["11_already_calculated"][0] + 28),
        "forty_five_mil": wf("12_total_45m:45", scene_bounds["12_total_45m"][0] + 24),
        "share": wf("13_share_bro_running:share", scene_bounds["13_share_bro_running"][0]),
        "your_sister": wf("14_sister_cliffhanger:sister", scene_bounds["14_sister_cliffhanger"][0] + 44),
    }

    # Strict invariants: 100% spoken-word parity, 1-2 words/chunk, clean punctuation
    canonical_norms = [_norm(w) for _sid, _env, chks in SCENE_SPECS for ws in chks for w in ws]
    emitted_norms = [_norm(w) for cap in captions_out for w in cap["words"]]
    if canonical_norms != emitted_norms:
        diff = "\n".join(difflib.unified_diff(canonical_norms, emitted_norms, fromfile="script", tofile="captions", lineterm=""))
        raise AssertionError(f"Canonical caption coverage mismatch:\n{diff}")

    whisper_norms = [_norm(str(w["word"])) for w in whisper_words if _norm(str(w["word"]))]
    if canonical_norms != whisper_norms:
        diff = "\n".join(difflib.unified_diff(whisper_norms, canonical_norms, fromfile="whisper", tofile="script", lineterm=""))
        raise AssertionError(f"Caption parity mismatch against Faster-Whisper transcript:\n{diff}")

    for cap in captions_out:
        if not (1 <= len(cap["words"]) <= 2):
            raise AssertionError(f"Caption chunk word count out of 1..2: {cap['words']}")
        for w in cap["words"]:
            if re.search(r"[.,;!]$|^-", w):
                raise AssertionError(f"Forbidden trailing punctuation in caption token: {w!r}")

    return scenes_out, captions_out, beat_frames, word_times, micro_beats


def build_silence_drops(
    scenes: list[dict[str, Any]],
    micro: dict[str, int],
) -> list[dict[str, Any]]:
    by_id = {s["id"]: (s["startFrame"], s["endFrame"]) for s in scenes}
    # 3 surgical BGM silence dips to 0.02 locked to Whisper word triggers
    dip1_s = max(0, micro["fifty_pct"] - 10)
    dip1_e = max(dip1_s + 18, micro["damaged_goods"] + 6)

    dip2_s = max(0, by_id["07_rehook_marrow"][0] - 4)
    dip2_e = max(dip2_s + 22, micro["twenty_three_mil"] - 4)

    dip3_s = max(0, by_id["12_total_45m"][0] - 5)
    dip3_e = max(dip3_s + 18, micro["forty_five_mil"] + 4)

    return [
        {"id": "dip_fifty_discount", "startFrame": dip1_s, "endFrame": dip1_e, "targetVolume": BGM_DIP_VOLUME, "rampFrames": 3},
        {"id": "dip_rehook_marrow", "startFrame": dip2_s, "endFrame": dip2_e, "targetVolume": BGM_DIP_VOLUME, "rampFrames": 3},
        {"id": "dip_total_45m", "startFrame": dip3_s, "endFrame": dip3_e, "targetVolume": BGM_DIP_VOLUME, "rampFrames": 3},
    ]


def build_sfx_cues(
    scenes: list[dict[str, Any]],
    micro: dict[str, int],
) -> list[dict[str, Any]]:
    by_id = {s["id"]: (s["startFrame"], s["endFrame"]) for s in scenes}

    def sf(scene_id: str, offset: int = 0) -> int:
        return max(0, by_id[scene_id][0] + offset)

    raw_cues = [
        # Beat 1 Hook: instant Frame-0 punch + lottery slap + laser beep
        {"src": "sfx/whoosh.ogg", "startFrame": 0, "volume": 0.30, "jcut": False},
        {"src": "sfx/pop.ogg", "startFrame": 2, "volume": 0.32, "jcut": False},
        {"src": "sfx/impact.ogg", "startFrame": micro["lottery_ticket"], "volume": 0.34, "jcut": False},
        {"src": "sfx/tick.ogg", "startFrame": micro["price_yet"], "volume": 0.24, "jcut": False},
        # Beat 2 Kidney House Money
        {"src": "sfx/whoosh.ogg", "startFrame": sf("02_kidney_house", 0), "volume": 0.26, "jcut": True},
        {"src": "sfx/impact.ogg", "startFrame": micro["boom"], "volume": 0.34, "jcut": False},
        {"src": "sfx/pop.ogg", "startFrame": micro["boom"] + 4, "volume": 0.30, "jcut": False},
        # Beat 3 Heart Millionaire Mode
        {"src": "sfx/whoosh.ogg", "startFrame": sf("03_heart_millionaire", 0), "volume": 0.26, "jcut": True},
        {"src": "sfx/pop.ogg", "startFrame": micro["millionaire"], "volume": 0.32, "jcut": False},
        {"src": "sfx/chess_tap.ogg", "startFrame": micro["millionaire"] + 6, "volume": 0.24, "jcut": False},
        # Beat 4 Liver 50% OFF stamp
        {"src": "sfx/whoosh.ogg", "startFrame": sf("04_liver_discount", 0), "volume": 0.24, "jcut": True},
        {"src": "sfx/impact.ogg", "startFrame": micro["fifty_pct"], "volume": 0.38, "jcut": False},
        {"src": "sfx/wood_thud.ogg", "startFrame": micro["damaged_goods"], "volume": 0.30, "jcut": False},
        # Beat 5 Lungs smoke + value crash
        {"src": "sfx/paper_rustle.ogg", "startFrame": sf("05_lungs_smoke", 0), "volume": 0.26, "jcut": True},
        {"src": "sfx/pop.ogg", "startFrame": micro["smoked"], "volume": 0.24, "jcut": False},
        {"src": "sfx/rewind.ogg", "startFrame": micro["value_crashed"], "volume": 0.32, "jcut": False},
        {"src": "sfx/wood_thud.ogg", "startFrame": micro["value_crashed"] + 6, "volume": 0.28, "jcut": False},
        # Beat 6 Brain cobweb + mint seal
        {"src": "sfx/whoosh.ogg", "startFrame": sf("06_brain_cobweb", 0), "volume": 0.24, "jcut": True},
        {"src": "sfx/click.ogg", "startFrame": micro["zero_demand"], "volume": 0.28, "jcut": False},
        {"src": "sfx/pop.ogg", "startFrame": micro["never_used"], "volume": 0.28, "jcut": False},
        # Beat 7 Re-hook Bone Marrow $23M
        {"src": "sfx/pop.ogg", "startFrame": sf("07_rehook_marrow", 2), "volume": 0.32, "jcut": False},
        {"src": "sfx/riser.ogg", "startFrame": micro["bone_marrow"], "volume": 0.24, "jcut": False},
        {"src": "sfx/impact.ogg", "startFrame": micro["twenty_three_mil"], "volume": 0.40, "jcut": False},
        {"src": "sfx/iron_clank.wav", "startFrame": micro["twenty_three_mil"] + 4, "volume": 0.24, "jcut": False},
        # Beat 8 DNA $10M
        {"src": "sfx/whoosh.ogg", "startFrame": sf("08_dna_ten_mil", 0), "volume": 0.28, "jcut": True},
        {"src": "sfx/impact.ogg", "startFrame": micro["ten_mil"], "volume": 0.34, "jcut": False},
        {"src": "sfx/click.ogg", "startFrame": micro["ten_mil"] + 5, "volume": 0.26, "jcut": False},
        # Beat 9 Built Different
        {"src": "sfx/riser.ogg", "startFrame": sf("09_built_different", 0), "volume": 0.20, "jcut": True},
        {"src": "sfx/pop.ogg", "startFrame": micro["built_different"], "volume": 0.32, "jcut": False},
        # Beat 10 Auction Debate paddles
        {"src": "sfx/paper_rustle.ogg", "startFrame": sf("10_debate_sell_keep", 0), "volume": 0.26, "jcut": True},
        {"src": "sfx/wood_thud.ogg", "startFrame": micro["one_crore"], "volume": 0.34, "jcut": False},
        {"src": "sfx/impact.ogg", "startFrame": micro["ten_crore"], "volume": 0.34, "jcut": False},
        # Beat 11 Already Calculated
        {"src": "sfx/click.ogg", "startFrame": sf("11_already_calculated", 4), "volume": 0.24, "jcut": False},
        {"src": "sfx/pop.ogg", "startFrame": micro["already_calculated"], "volume": 0.30, "jcut": False},
        # Beat 12 Total $45M grand slam
        {"src": "sfx/paper_rustle.ogg", "startFrame": sf("12_total_45m", 0), "volume": 0.30, "jcut": False},
        {"src": "sfx/impact.ogg", "startFrame": micro["forty_five_mil"], "volume": 0.40, "jcut": False},
        {"src": "sfx/iron_clank.wav", "startFrame": micro["forty_five_mil"] + 3, "volume": 0.26, "jcut": False},
        # Beat 13 Running Bro chase + Share Arrow
        {"src": "sfx/whoosh.ogg", "startFrame": sf("13_share_bro_running", 0), "volume": 0.30, "jcut": True},
        {"src": "sfx/pop.ogg", "startFrame": micro["share"] + 6, "volume": 0.30, "jcut": False},
        # Beat 14 Sister cliffhanger
        {"src": "sfx/impact.ogg", "startFrame": sf("14_sister_cliffhanger", 2), "volume": 0.34, "jcut": False},
        {"src": "sfx/heartbeat.wav", "startFrame": micro["your_sister"], "volume": 0.28, "jcut": False},
    ]

    for cue in raw_cues:
        fp = ROOT / "remotion-engine" / "public" / cue["src"]
        if not fp.exists():
            raise FileNotFoundError(f"Missing SFX asset: {fp}")

    return core.apply_jcut_sfx_prelap(
        [
            {"src": c["src"], "startFrame": c["startFrame"], "volume": min(0.42, c["volume"]), "jcut": c["jcut"]}
            for c in raw_cues
        ],
        prelap_frames=4,
    )


def main() -> None:
    if not RAW_VO_PATH.exists():
        raise FileNotFoundError(f"Missing raw VO: {RAW_VO_PATH}")

    print(f"Auditing raw VO: {RAW_VO_PATH} ({probe_duration(RAW_VO_PATH):.3f}s)")
    with tempfile.TemporaryDirectory(prefix="bro_price_vo_") as td:
        cleaned_wav = Path(td) / "vo_cleaned.wav"
        audit = audit_and_trim_vo(RAW_VO_PATH, cleaned_wav)
        print(
            f"VO audit: didDedup={audit['didDedup']} removed={audit['removedSec']}s "
            f"dur={audit['durationSec']}s cuts={len(audit['cuts'])}"
        )

        vo_dur = core.master_short_vo(
            cleaned_wav,
            MASTER_VO_PATH,
            lead_in_sec=LEAD_IN_SEC,
            hpf_hz=75.0,
            target_lufs=-14.0,
            true_peak=-1.0,
        )

    vo_lufs, vo_peak = measure_ebur128(MASTER_VO_PATH)
    print(f"Mastered VO: {MASTER_VO_PATH} ({vo_dur:.2f}s | {vo_lufs:.1f} LUFS | {vo_peak:.1f} dBFS)")

    whisper_words = transcribe_bro_words_cpu(MASTER_VO_PATH, model_name="base.en", fps=FPS)
    core.write_json_utf8_no_bom(OUT_WHISPER_PATH, whisper_words)
    print(f"Whisper CPU int8 words: {len(whisper_words)} -> {OUT_WHISPER_PATH}")

    scenes_out, captions_out, beat_frames, _word_times, micro_beats = align_and_build(whisper_words)
    total_frames = scenes_out[-1]["endFrame"]
    total_sec = total_frames / FPS

    # Choose punchiest BGM stem that comfortably exceeds video duration
    primary_abs = ROOT / "remotion-engine" / "public" / BGM_PRIMARY_REL
    if primary_abs.exists() and probe_duration(primary_abs) >= total_sec + 0.3:
        bgm_rel = BGM_PRIMARY_REL
    else:
        bgm_rel = BGM_FALLBACK_REL
    bgm_abs = ROOT / "remotion-engine" / "public" / bgm_rel
    if not bgm_abs.exists():
        raise FileNotFoundError(f"Missing BGM asset: {bgm_abs}")

    silence_drops = build_silence_drops(scenes_out, micro_beats)
    sfx_cues = build_sfx_cues(scenes_out, micro_beats)

    props: dict[str, Any] = {
        "fps": FPS,
        "totalFrames": total_frames,
        "audioSrc": "audio/bro_price_short/vo_master.wav",
        "bgmSrc": bgm_rel,
        "bgmVolume": BGM_VOLUME,
        "silenceDrops": silence_drops,
        "sfxCues": [{k: v for k, v in c.items() if k != "jcut"} for c in sfx_cues],
        "watermark": get_brand_watermark(),
        "includeEndCard": False,
        "scenes": scenes_out,
        "beatFrames": beat_frames,
        "microBeats": micro_beats,
        "captions": captions_out,
    }
    core.write_json_utf8_no_bom(OUT_PROPS_PATH, props)
    print(
        f"Emitted props -> {OUT_PROPS_PATH} | Total: {total_frames}f ({total_sec:.2f}s) "
        f"| BGM: {bgm_rel} | Scenes: {len(scenes_out)} | Captions: {len(captions_out)} "
        f"| Dips: {len(silence_drops)} | SFX: {len(sfx_cues)}"
    )
    print("Beat Frames:", json.dumps(beat_frames))
    print("Micro Beats:", json.dumps(micro_beats))
    print("Silence Drops:", json.dumps(silence_drops))


if __name__ == "__main__":
    main()
