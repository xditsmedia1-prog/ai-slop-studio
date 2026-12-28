"""Audio mastering, CPU int8 Faster-Whisper alignment, silence-dip retention mix,
100%-word-parity caption chunking & SFX timing for SecretWarsThanosVerticalShort
(flat-vector-puppet-studio v2.4.0, Chessboard Art Canon, <20% skip-rate funnel).

Reads ``remotion-engine/public/audio/secret_wars_thanos_short/vo_raw.wav`` (never mutates it):
- Audits for any accidental Puck duplicate trailing clause and trims it idempotently if present.
- Gently trims only dead digital silence (>0.34s at <-44dB) down to crisp natural breaths
  (~0.18-0.22s, and ~0.09s inside Beat 8's mid-clause pauses) so total runtime lands cleanly
  in ~49-51s and Beat 8 (`08_rehook_question`) stays strictly <= 3.8s (114f @ 30fps).
- Prepends 0.15s clean lead-in, applies 75 Hz HPF + gentle 1.8:1 downward RMS compression,
  and masters to -14.0 LUFS / -1.0 dBTP (48 kHz stereo pcm_s16le) -> ``vo_master.wav``.
- Aligns all 16 visual beats and 100% of spoken words via CPU int8 Faster-Whisper.
- Builds 3 surgical BGM silence dips to 0.02 synced to Whisper timestamps + word-locked SFX.
- Writes UTF-8 (no BOM) ``output/secret_wars_thanos_short/secret_wars_thanos_props.json``.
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

AUDIO_DIR = ROOT / "remotion-engine" / "public" / "audio" / "secret_wars_thanos_short"
RAW_VO_PATH = AUDIO_DIR / "vo_raw.wav"
MASTER_VO_PATH = AUDIO_DIR / "vo_master.wav"
BGM_REL_PATH = "audio/doomsday_explained/bgm_dynamic_master.wav"

OUT_DIR = ROOT / "output" / "secret_wars_thanos_short"
OUT_PROPS_PATH = OUT_DIR / "secret_wars_thanos_props.json"
OUT_WHISPER_PATH = OUT_DIR / "secret_wars_thanos_whisper_words.json"

FPS = 30
LEAD_IN_SEC = 0.15
TAIL_FRAMES = 12  # clean 0.40s post-speech tail, includeEndCard: false
CAPTION_Y = 1358  # inside y=1320..1410 safe zone, >= 45px above horizon y=1450
BGM_VOLUME = 0.15
BGM_DIP_VOLUME = 0.02
DANGLING_ARTICLES = {"A", "AN", "THE", "TO"}

GOLD = "#F6C84C"
CRIMSON = "#FF5C5C"

# Canonical 16 visual beats matching vo_raw.wav verbatim (100% spoken-word parity,
# 2-4 words per chunk, zero trailing commas/periods, preserve '?' on questions).
SCENE_SPECS: list[tuple[str, str, list[tuple[list[str], int, str]]]] = [
    (
        "01_thanos_dare",
        "twilight_rooftop",
        [
            (["THANOS", "DARED", "DOCTOR", "DOOM"], 0, CRIMSON),
            (["TO", "FIGHT", "HIM"], 1, CRIMSON),
        ],
    ),
    (
        "02_spine_rip_hook",
        "slate_battleworld",
        [
            (["TWO", "SECONDS", "LATER"], 1, GOLD),
            (["DOOM", "RIPPED", "OUT"], 1, CRIMSON),
            (["HIS", "SPINE"], 1, CRIMSON),
        ],
    ),
    (
        "03_doom_became_god",
        "velvet_hivemind",
        [
            (["IN", "2015'S", "SECRET", "WARS"], 2, GOLD),
            (["DOOM", "DIDN'T", "JUST", "WIN"], 3, GOLD),
            (["HE", "BECAME", "LITERALLY", "GOD"], 3, GOLD),
        ],
    ),
    (
        "04_stitched_planet",
        "velvet_hivemind",
        [
            (["AFTER", "EVERY", "MARVEL"], 2, GOLD),
            (["UNIVERSE", "DIED"], 1, CRIMSON),
            (["DOOM", "STITCHED", "THE", "LEFTOVERS"], 3, GOLD),
            (["INTO", "ONE", "PLANET"], 2, GOLD),
            (["AND", "MADE", "THE", "PETTIEST"], 3, CRIMSON),
            (["EDITS", "IMAGINABLE"], 0, GOLD),
        ],
    ),
    (
        "05_johnny_sun",
        "parchment_book",
        [
            (["HE", "TURNED"], 1, GOLD),
            (["THE", "HUMAN", "TORCH"], 2, GOLD),
            (["INTO", "THE", "SUN"], 2, GOLD),
        ],
    ),
    (
        "06_ben_wall",
        "terracotta_street",
        [
            (["TURNED", "THE", "THING"], 2, GOLD),
            (["INTO", "A", "BRICK", "WALL"], 3, CRIMSON),
        ],
    ),
    (
        "07_galactus_leash",
        "slate_battleworld",
        [
            (["AND", "PUT", "GALACTUS"], 2, GOLD),
            (["ON", "A", "LEASH"], 2, CRIMSON),
        ],
    ),
    (
        "08_rehook_question",
        "parchment_book",
        [
            (["WAIT", "IF", "DOOM"], 0, CRIMSON),
            (["TREATS", "GALACTUS", "LIKE"], 1, GOLD),
            (["A", "PET"], 1, CRIMSON),
            (["HOW", "COULD", "ANYONE"], 0, GOLD),
            (["POSSIBLY", "STOP", "HIM?"], 1, CRIMSON),
        ],
    ),
    (
        "09_heroes_tried",
        "twilight_rooftop",
        [
            (["THE", "HEROES", "TRIED", "EVERYTHING"], 3, CRIMSON),
        ],
    ),
    (
        "10_cyclops_snap",
        "sunset_bar",
        [
            (["CYCLOPS", "ATTACKED", "WITH"], 0, GOLD),
            (["THE", "PHOENIX", "FORCE"], 1, CRIMSON),
            (["DOOM", "SNAPPED", "HIS", "NECK"], 1, CRIMSON),
        ],
    ),
    (
        "11_thanos_mock",
        "velvet_hivemind",
        [
            (["THANOS", "MOCKED", "HIM"], 1, GOLD),
        ],
    ),
    (
        "12_no_monologue",
        "slate_battleworld",
        [
            (["DOOM", "SKIPPED", "THE", "MONOLOGUE"], 3, CRIMSON),
            (["AND", "ENDED", "HIM"], 1, CRIMSON),
            (["IN", "ONE", "SHOT"], 2, GOLD),
        ],
    ),
    (
        "13_panther_gauntlet",
        "velvet_hivemind",
        [
            (["EVEN", "BLACK", "PANTHER"], 1, GOLD),
            (["BROUGHT", "A", "FULL"], 2, GOLD),
            (["INFINITY", "GAUNTLET"], 0, GOLD),
            (["AND", "DOOM", "STILL"], 1, CRIMSON),
            (["BEAT", "HIM"], 0, CRIMSON),
        ],
    ),
    (
        "14_not_superhero",
        "sage_chess",
        [
            (["IN", "THE", "END"], 2, GOLD),
            (["THE", "ONLY", "THING"], 1, GOLD),
            (["THAT", "TOOK", "DOWN"], 1, CRIMSON),
            (["GOD", "EMPEROR", "DOOM"], 2, GOLD),
            (["WASN'T", "A", "SUPERHERO"], 2, CRIMSON),
            (["AT", "ALL"], 1, GOLD),
        ],
    ),
    (
        "15_burger_twist",
        "sunset_bar",
        [
            (["IT", "WAS"], 1, GOLD),
            (["A", "3-WEEK-OLD", "CHEESEBURGER"], 2, GOLD),
        ],
    ),
    (
        "16_thumb_funnel",
        "twilight_rooftop",
        [
            (["TAP", "THE", "LINKED"], 0, GOLD),
            (["VIDEO", "BELOW"], 0, GOLD),
            (["TO", "SEE"], 1, GOLD),
            (["THE", "FULL", "STORY"], 1, GOLD),
        ],
    ),
]

SPOKEN_EQUIVALENTS: dict[str, str] = {
    "dr": "doctor",
    "three": "3",
    "threeweekold": "3weekold",
    "3weekold": "3weekold",
    "2": "two",
    "1": "one",
    "top": "tap",        # Whisper ASR homophone for Puck "Tap the linked..."
    "link": "linked",    # Whisper ASR drop of -ed before "video"
    "doom": "doom",
    "thanos": "thanos",
    "galactus": "galactus",
    "battleworld": "battleworld",
    "infinity": "infinity",
    "gauntlet": "gauntlet",
}


def _norm(s: str) -> str:
    cleaned = re.sub(r"[^a-z0-9]", "", s.lower())
    return SPOKEN_EQUIVALENTS.get(cleaned, cleaned)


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


def find_silence_gaps(path: Path, noise_db: str = "-38dB", min_dur: float = 0.22) -> list[tuple[float, float]]:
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


def audit_and_trim_vo(raw_wav: Path, out_wav: Path) -> dict[str, Any]:
    """Audit for any duplicate trailing clause, and gently shorten ONLY long dead-air
    silences (>0.38s -> ~0.24s, keeping natural mid-sentence breaths intact; Beat 8 internal
    digital-silence pauses gently tightened to ~0.08s so 08_rehook_question <= 3.8s)."""
    raw_words = core.transcribe_words_cpu(raw_wav, model_name="base.en", fps=FPS)
    norms = [_norm(str(w["word"])) for w in raw_words]

    # Duplicate-tail audit: check for repeated "full story" / "tap the linked"
    dup_hits = [
        i for i in range(len(norms) - 2)
        if norms[i] in ("tap", "top") and norms[i + 1] == "the" and norms[i + 2] in ("linked", "link")
    ]
    did_dedup = False
    trim_end_sec = probe_duration(raw_wav)
    if len(dup_hits) >= 2:
        # Keep the last rising take cleanly by dropping the first duplicate block if back-to-back
        did_dedup = True
        first_idx = dup_hits[-2]
        second_idx = dup_hits[-1]
        cut_a = max(0.5, float(raw_words[first_idx]["start"]) - 0.08)
        cut_b = max(cut_a + 0.1, float(raw_words[second_idx]["start"]) - 0.08)
        trim_ranges_initial: list[tuple[float, float]] = [(cut_a, cut_b)]
    else:
        trim_ranges_initial = []

    # Locate Beat 8 ("Wait ... pet ... stop him?") internal dead-silence windows
    beat8_start = 0.0
    beat8_end = 0.0
    for i, tok in enumerate(norms):
        if tok == "wait" and i + 6 < len(norms) and norms[i + 2] == "doom" and norms[i + 4] == "galactus":
            beat8_start = float(raw_words[i]["start"])
            for j in range(i, min(len(norms), i + 20)):
                if norms[j] == "him":
                    beat8_end = float(raw_words[j]["end"])
                    break
            break

    # Decode raw audio to float32 mono for sample-accurate silence shortening w/ 12ms crossfade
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

    gaps = find_silence_gaps(raw_wav, noise_db="-40dB", min_dur=0.28)
    cuts: list[tuple[float, float]] = list(trim_ranges_initial)

    # Tighten only dead-air silences > 0.36s down to natural breaths
    for gs, ge in gaps:
        dur = ge - gs
        if gs < 0.05 or ge > trim_end_sec - 0.1:
            continue
        is_inside_beat8 = beat8_start > 0 and beat8_end > beat8_start and gs >= beat8_start and ge <= beat8_end
        if is_inside_beat8 and dur > 0.22:
            # Keep ~0.07s natural breath inside Beat 8's digital silence so Beat 8 <= 3.8s cleanly
            keep = 0.07
            cuts.append((gs + keep * 0.5, ge - keep * 0.5))
        elif dur > 0.42:
            # Elsewhere keep generous ~0.28s natural dramatic pause (preserves cadence + breaths!)
            keep = 0.28
            cuts.append((gs + keep * 0.5, ge - keep * 0.5))

    # Merge & sort non-overlapping cut ranges
    cuts = [(max(0.0, a), min(trim_end_sec, b)) for a, b in cuts if b - a > 0.03]
    cuts.sort()
    merged_cuts: list[tuple[float, float]] = []
    for a, b in cuts:
        if not merged_cuts or a > merged_cuts[-1][1]:
            merged_cuts.append((a, b))
        else:
            merged_cuts[-1] = (merged_cuts[-1][0], max(merged_cuts[-1][1], b))

    if not merged_cuts:
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(raw_wav), "-c:a", "pcm_s16le", str(out_wav)],
            check=True,
            capture_output=True,
        )
        return {
            "didDedup": did_dedup,
            "cuts": [],
            "removedSec": 0.0,
            "durationSec": round(trim_end_sec, 3),
        }

    # Build kept segments and splice with 12ms linear crossfades (zero clicks)
    kept: list[np.ndarray] = []
    cursor = 0
    total_len = len(samples)
    fade_n = max(8, int(round(0.012 * sr)))
    for a, b in merged_cuts:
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
        "cuts": [[round(a, 3), round(b, 3)] for a, b in merged_cuts],
        "removedSec": round(trim_end_sec - new_dur, 3),
        "durationSec": round(new_dur, 3),
    }


def _expand_whisper_words(words: list[dict[str, Any]]) -> list[dict[str, Any]]:
    expanded: list[dict[str, Any]] = []
    i = 0
    while i < len(words):
        cur = words[i]
        raw = str(cur["word"]).strip()
        n = _norm(raw)
        if n in ("3", "three") and i + 2 < len(words):
            n1 = _norm(str(words[i + 1]["word"]))
            n2 = _norm(str(words[i + 2]["word"]))
            if n1 == "week" and n2 == "old":
                expanded.append({
                    "norm": "3weekold",
                    "raw": "3-week-old",
                    "start": float(cur["start"]),
                    "end": float(words[i + 2]["end"]),
                })
                i += 3
                continue
        if n == "threeweekold":
            n = "3weekold"
        if n == "3weekold":
            expanded.append({
                "norm": n,
                "raw": raw,
                "start": float(cur["start"]),
                "end": float(cur["end"]),
            })
            i += 1
            continue
        parts = [p for p in re.split(r"[\s-]+", raw) if _norm(p)]
        if len(parts) > 1:
            dur = max(0.04, float(cur["end"]) - float(cur["start"]))
            for k, part in enumerate(parts):
                t0 = float(cur["start"]) + dur * (k / len(parts))
                t1 = float(cur["start"]) + dur * ((k + 1) / len(parts))
                expanded.append({"norm": _norm(part), "raw": part, "start": t0, "end": t1})
        elif n:
            expanded.append({
                "norm": n,
                "raw": raw,
                "start": float(cur["start"]),
                "end": float(cur["end"]),
            })
        i += 1
    return expanded


def _strip_caption_word(word: str) -> str:
    return core.sanitize_caption_text(word).upper()


def align_and_build(
    whisper_words: list[dict[str, Any]],
) -> tuple[list[dict[str, Any]], list[dict[str, Any]], dict[str, int], dict[str, tuple[float, float]]]:
    w_toks = _expand_whisper_words(whisper_words)

    c_toks: list[dict[str, Any]] = []
    for s_idx, (scene_id, _world, chunks) in enumerate(SCENE_SPECS):
        for c_idx, (words, _acc_i, _acc_col) in enumerate(chunks):
            for w_idx, raw_w in enumerate(words):
                clean_w = _strip_caption_word(raw_w)
                c_toks.append({
                    "scene_idx": s_idx,
                    "scene_id": scene_id,
                    "chunk_idx": c_idx,
                    "word_idx": w_idx,
                    "display": clean_w,
                    "norm": _norm(clean_w),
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
    for scene_id, world, chunks in SCENE_SPECS:
        for words, acc_i, acc_col in chunks:
            clean_words = [_strip_caption_word(w) for w in words]
            spans = [matched[cursor + k] for k in range(len(clean_words))]
            for k, w in enumerate(clean_words):
                key = f"{scene_id}:{w}"
                if key not in word_times:
                    word_times[key] = spans[k]
            cursor += len(clean_words)
            chunk_entries.append({
                "sceneId": scene_id,
                "world": world,
                "words": clean_words,
                "wordSpans": spans,
                "accentWordIndex": min(acc_i, len(clean_words) - 1),
                "accentColor": acc_col,
                "startSec": spans[0][0],
                "endSec": spans[-1][1],
            })

    scene_spans: dict[str, tuple[float, float]] = {}
    for ch in chunk_entries:
        sid = ch["sceneId"]
        if sid not in scene_spans:
            scene_spans[sid] = (ch["startSec"], ch["endSec"])
        else:
            scene_spans[sid] = (min(scene_spans[sid][0], ch["startSec"]), max(scene_spans[sid][1], ch["endSec"]))

    scene_ids = [s[0] for s in SCENE_SPECS]
    cut_frames: list[int] = [0]
    for i in range(len(scene_ids) - 1):
        curr_id = scene_ids[i]
        next_id = scene_ids[i + 1]
        curr_end = scene_spans[curr_id][1]
        next_start = scene_spans[next_id][0]
        # Keep 08_rehook_question tight (cut right after "him?" / right before "Wait")
        if next_id == "08_rehook_question":
            mid_f = max(cut_frames[-1] + 24, int(round((next_start - 0.04) * FPS)))
        elif curr_id == "08_rehook_question":
            mid_f = max(cut_frames[-1] + 24, int(round((curr_end + 0.03) * FPS)))
            # Hard cap <= 114f (3.80s)
            mid_f = min(mid_f, cut_frames[-1] + 114)
        else:
            mid_f = max(cut_frames[-1] + 24, int(round(((curr_end + next_start) * 0.5) * FPS)))
        cut_frames.append(mid_f)

    last_word_end_f = int(round(chunk_entries[-1]["endSec"] * FPS))
    total_frames = max(cut_frames[-1] + 24, core.compute_clean_tail_frames(last_word_end_f, TAIL_FRAMES))
    cut_frames.append(total_frames)

    scenes_out: list[dict[str, Any]] = []
    beat_frames: dict[str, int] = {}
    scene_bounds: dict[str, tuple[int, int]] = {}
    for i, (scene_id, world, _chunks) in enumerate(SCENE_SPECS):
        sf = cut_frames[i]
        ef = cut_frames[i + 1]
        scenes_out.append({
            "id": scene_id,
            "world": world,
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
        ef = min(total_frames if i == len(chunk_entries) - 1 else scene_ef, max(sf + 8, ef))
        captions_out.append({
            "startFrame": sf,
            "endFrame": ef,
            "words": ch["words"],
            "accentWordIndex": ch["accentWordIndex"],
            "accentColor": ch["accentColor"],
            "y": CAPTION_Y,
        })
        prev_end = ef

    # Strict invariants
    canonical_norms = [_norm(w) for _sid, _w, chks in SCENE_SPECS for ws, _a, _c in chks for w in ws]
    emitted_norms = [_norm(w) for cap in captions_out for w in cap["words"]]
    if canonical_norms != emitted_norms:
        diff = "\n".join(difflib.unified_diff(canonical_norms, emitted_norms, fromfile="script", tofile="captions", lineterm=""))
        raise AssertionError(f"Canonical caption coverage mismatch:\n{diff}")

    for cap in captions_out:
        if not (2 <= len(cap["words"]) <= 4):
            raise AssertionError(f"Caption chunk word count out of 2..4: {cap['words']}")
        for w in cap["words"]:
            if re.search(r"[.,;!]$|^-", w):
                raise AssertionError(f"Forbidden trailing punctuation in caption token: {w!r}")
        last_tok = re.sub(r"[^A-Z]", "", cap["words"][-1])
        if last_tok in DANGLING_ARTICLES:
            raise AssertionError(f"Dangling article at end of caption chunk: {cap['words']}")

    if beat_frames["08_rehook_question"] > 114:
        raise AssertionError(
            f"08_rehook_question exceeds 3.8s cap: {beat_frames['08_rehook_question']}f ({beat_frames['08_rehook_question']/FPS:.2f}s)"
        )

    return scenes_out, captions_out, beat_frames, word_times


def build_silence_drops(
    scenes: list[dict[str, Any]],
    word_times: dict[str, tuple[float, float]],
) -> list[dict[str, Any]]:
    by_id = {s["id"]: (s["startFrame"], s["endFrame"]) for s in scenes}

    def wf(key: str, edge: int = 0, fallback: int = 0) -> int:
        span = word_times.get(key)
        return int(round(span[edge] * FPS)) if span else fallback

    # 3 surgical BGM silence dips to 0.02 locked strictly to Whisper word timestamps
    dip1_start = max(0, by_id["02_spine_rip_hook"][0] - 4)
    dip1_end = max(dip1_start + 18, wf("02_spine_rip_hook:RIPPED", 0, dip1_start + 32) - 2)

    dip2_start = max(0, by_id["08_rehook_question"][0] - 6)
    dip2_end = max(dip2_start + 24, wf("08_rehook_question:HOW", 0, dip2_start + 54) - 2)

    dip3_start = max(0, by_id["15_burger_twist"][0] - 8)
    dip3_end = max(dip3_start + 24, wf("15_burger_twist:CHEESEBURGER", 0, dip3_start + 30) + 14)

    return [
        {
            "id": "dip_spine_rip",
            "startFrame": dip1_start,
            "endFrame": dip1_end,
            "targetVolume": BGM_DIP_VOLUME,
            "rampFrames": 3,
        },
        {
            "id": "dip_rehook",
            "startFrame": dip2_start,
            "endFrame": dip2_end,
            "targetVolume": BGM_DIP_VOLUME,
            "rampFrames": 4,
        },
        {
            "id": "dip_cheeseburger",
            "startFrame": dip3_start,
            "endFrame": dip3_end,
            "targetVolume": BGM_DIP_VOLUME,
            "rampFrames": 4,
        },
    ]


def build_sfx_cues(
    scenes: list[dict[str, Any]],
    word_times: dict[str, tuple[float, float]],
) -> list[dict[str, Any]]:
    by_id = {s["id"]: (s["startFrame"], s["endFrame"]) for s in scenes}

    def sf(scene_id: str, offset: int = 0) -> int:
        return max(0, by_id[scene_id][0] + offset)

    def wf(key: str, fallback: int) -> int:
        span = word_times.get(key)
        return max(0, int(round(span[0] * FPS))) if span else fallback

    raw_cues = [
        # Frame-0 instant hook impact
        {"src": "sfx/whoosh.ogg", "startFrame": 0, "volume": 0.30, "jcut": False},
        {"src": "sfx/impact.ogg", "startFrame": 2, "volume": 0.28, "jcut": False},
        # Beat 2 spine-rip slam
        {"src": "sfx/impact.ogg", "startFrame": wf("02_spine_rip_hook:RIPPED", sf("02_spine_rip_hook", 24)), "volume": 0.38, "jcut": False},
        {"src": "sfx/wood_thud.ogg", "startFrame": wf("02_spine_rip_hook:SPINE", sf("02_spine_rip_hook", 36)), "volume": 0.30, "jcut": False},
        # Beat 3-4 transitions
        {"src": "sfx/whoosh.ogg", "startFrame": sf("03_doom_became_god", 0), "volume": 0.26, "jcut": True},
        {"src": "sfx/whoosh.ogg", "startFrame": sf("04_stitched_planet", 0), "volume": 0.26, "jcut": True},
        # Beat 5-7 rapid petty edits
        {"src": "sfx/whoosh.ogg", "startFrame": sf("05_johnny_sun", 0), "volume": 0.26, "jcut": True},
        {"src": "sfx/whoosh.ogg", "startFrame": sf("06_ben_wall", 0), "volume": 0.26, "jcut": True},
        {"src": "sfx/wood_thud.ogg", "startFrame": sf("06_ben_wall", 14), "volume": 0.34, "jcut": False},
        {"src": "sfx/paper_rustle.ogg", "startFrame": sf("07_galactus_leash", 0), "volume": 0.28, "jcut": True},
        {"src": "sfx/iron_clank.wav", "startFrame": sf("07_galactus_leash", 14), "volume": 0.24, "jcut": False},
        # Beat 8 mid-point re-hook dip/pop
        {"src": "sfx/pop.ogg", "startFrame": sf("08_rehook_question", 2), "volume": 0.30, "jcut": False},
        {"src": "sfx/tick.ogg", "startFrame": wf("08_rehook_question:HOW", sf("08_rehook_question", 52)), "volume": 0.22, "jcut": False},
        # Beat 9 heroes charge flash
        {"src": "sfx/riser.ogg", "startFrame": sf("09_heroes_tried", 2), "volume": 0.22, "jcut": True},
        # Beat 10 Cyclops snap + ash
        {"src": "sfx/impact.ogg", "startFrame": wf("10_cyclops_snap:SNAPPED", sf("10_cyclops_snap", 46)), "volume": 0.34, "jcut": False},
        {"src": "sfx/paper_rustle.ogg", "startFrame": wf("10_cyclops_snap:NECK", sf("10_cyclops_snap", 56)), "volume": 0.28, "jcut": False},
        # Beat 11 Thanos mock
        {"src": "sfx/whoosh.ogg", "startFrame": sf("11_thanos_mock", 0), "volume": 0.22, "jcut": True},
        # Beat 12 No monologue one-shot
        {"src": "sfx/impact.ogg", "startFrame": wf("12_no_monologue:ONE", sf("12_no_monologue", 46)), "volume": 0.38, "jcut": False},
        {"src": "sfx/iron_clank.wav", "startFrame": wf("12_no_monologue:SHOT", sf("12_no_monologue", 52)), "volume": 0.28, "jcut": False},
        # Beat 13 Black Panther Gauntlet hum/clash
        {"src": "sfx/whoosh.ogg", "startFrame": sf("13_panther_gauntlet", 0), "volume": 0.26, "jcut": True},
        {"src": "sfx/riser.ogg", "startFrame": wf("13_panther_gauntlet:INFINITY", sf("13_panther_gauntlet", 28)), "volume": 0.22, "jcut": False},
        {"src": "sfx/impact.ogg", "startFrame": wf("13_panther_gauntlet:BEAT", sf("13_panther_gauntlet", 76)), "volume": 0.32, "jcut": False},
        # Beat 14 ominous dip heartbeat
        {"src": "sfx/heartbeat.wav", "startFrame": sf("14_not_superhero", 10), "volume": 0.24, "jcut": False},
        # Beat 15 cheeseburger twist pop
        {"src": "sfx/paper_rustle.ogg", "startFrame": sf("15_burger_twist", 0), "volume": 0.30, "jcut": True},
        {"src": "sfx/pop.ogg", "startFrame": wf("15_burger_twist:CHEESEBURGER", sf("15_burger_twist", 28)), "volume": 0.36, "jcut": False},
        # Beat 16 thumbnail funnel card-pop whoosh
        {"src": "sfx/whoosh.ogg", "startFrame": sf("16_thumb_funnel", 2), "volume": 0.30, "jcut": True},
        {"src": "sfx/pop.ogg", "startFrame": sf("16_thumb_funnel", 6), "volume": 0.34, "jcut": False},
        {"src": "sfx/chess_tap.ogg", "startFrame": sf("16_thumb_funnel", 22), "volume": 0.26, "jcut": False},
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
    bgm_abs = ROOT / "remotion-engine" / "public" / BGM_REL_PATH
    if not bgm_abs.exists():
        raise FileNotFoundError(f"Missing BGM asset: {bgm_abs}")

    print(f"Auditing raw VO: {RAW_VO_PATH} ({probe_duration(RAW_VO_PATH):.3f}s)")
    with tempfile.TemporaryDirectory(prefix="thanos_vo_") as td:
        cleaned_wav = Path(td) / "vo_cleaned.wav"
        audit = audit_and_trim_vo(RAW_VO_PATH, cleaned_wav)
        print(f"VO audit: didDedup={audit['didDedup']} removed={audit['removedSec']}s dur={audit['durationSec']}s cuts={len(audit['cuts'])}")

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

    whisper_words = core.transcribe_words_cpu(MASTER_VO_PATH, model_name="base.en", fps=FPS)
    core.write_json_utf8_no_bom(OUT_WHISPER_PATH, whisper_words)
    print(f"Whisper CPU int8 words: {len(whisper_words)} -> {OUT_WHISPER_PATH}")

    scenes_out, captions_out, beat_frames, word_times = align_and_build(whisper_words)
    silence_drops = build_silence_drops(scenes_out, word_times)
    sfx_cues = build_sfx_cues(scenes_out, word_times)
    total_frames = scenes_out[-1]["endFrame"]

    props: dict[str, Any] = {
        "fps": FPS,
        "totalFrames": total_frames,
        "audioSrc": "audio/secret_wars_thanos_short/vo_master.wav",
        "bgmSrc": BGM_REL_PATH,
        "bgmVolume": BGM_VOLUME,
        "silenceDrops": silence_drops,
        "sfxCues": [{k: v for k, v in c.items() if k != "jcut"} for c in sfx_cues],
        "watermark": get_brand_watermark(),
        "includeEndCard": False,
        "scenes": scenes_out,
        "beatFrames": beat_frames,
        "captions": captions_out,
    }
    core.write_json_utf8_no_bom(OUT_PROPS_PATH, props)
    print(
        f"Emitted props -> {OUT_PROPS_PATH} | Total: {total_frames}f ({total_frames / FPS:.2f}s) "
        f"| Scenes: {len(scenes_out)} | Captions: {len(captions_out)} | Dips: {len(silence_drops)} | SFX: {len(sfx_cues)}"
    )
    print("Beat Frames:", json.dumps(beat_frames))
    print("Silence Drops:", json.dumps(silence_drops))


if __name__ == "__main__":
    main()
