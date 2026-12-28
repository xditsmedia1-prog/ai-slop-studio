"""Audio deduplication, mastering, CPU int8 Faster-Whisper sync, dangling-article guard,
100% caption coverage & tactile foley cues for Asset A: SecretWarsBurgerVerticalShort
(flat-vector-puppet-studio v2.3.0, bgmEnabled: false).

Handles Google AI Studio Puck ``secret_wars_burger_vo_raw.wav`` cleanly and idempotently:
- Detects if the closing two sentences ("When reality cracked ... Victor Von Doom?") appear
  twice back-to-back, slices out the FIRST (flat) occurrence inside clean silence gaps, and
  joins the SECOND (rising question inflection) take with a 15ms triangular crossfade.
- Never mutates the raw source WAV in place.
- Prepends 0.15s clean lead-in, applies 75 Hz HPF + gentle 1.8:1 compression, and masters
  to -14.0 LUFS / -1.0 dBTP (48 kHz stereo WAV).
- Maps the 12 spoken beats cleanly (no empty/orphan Mid-CTA window when absent in Puck VO),
  guards against dangling trailing articles ("A", "AN", "THE", "TO"), verifies 100% coverage
  and zero repeated endings, emits a clean 12f tail, and writes
  ``output/secret_wars_burger_short/secret_wars_burger_props.json`` (UTF-8 without BOM).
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

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from pipeline.brand_config import get_brand_watermark  # noqa: E402
from pipeline import sync_short_core as core

AUDIO_DIR = ROOT / "remotion-engine" / "public" / "audio" / "secret_wars_burger_short"
MASTER_VO_PATH = AUDIO_DIR / "secret_wars_burger_vo_master.wav"

OUT_DIR = ROOT / "output" / "secret_wars_burger_short"
OUT_PROPS_PATH = OUT_DIR / "secret_wars_burger_props.json"
OUT_WHISPER_PATH = OUT_DIR / "secret_wars_burger_whisper_words.json"

FPS = 30
LEAD_IN_SEC = 0.15
TAIL_FRAMES = 12  # clean 0.40s post-speech tail (10-15f spec)
CAPTION_Y = 1355  # inside y=1320..1410 safe zone, >= 45px above horizon y=1455
DANGLING_ARTICLES = {"A", "AN", "THE", "TO"}

# Canonical 12 spoken beats matching the cleaned Google AI Studio Puck VO verbatim
# (no Mid-CTA line -> zero empty/orphan beat windows, zero clipped endings).
SCENE_SPECS: list[tuple[str, str, list[tuple[list[str], int, str]]]] = [
    (
        "hook_burger_frame0",
        "slate_battleworld",
        [
            (["IMAGINE", "LOSING", "AN"], 1, "#FF6B6B"),
            (["ENTIRE", "MULTIVERSE"], 1, "#FDE047"),
        ],
    ),
    (
        "hook_doom_payoff",
        "slate_battleworld",
        [
            (["TO", "A", "3-WEEK-OLD"], 2, "#52E5A8"),
            (["POCKET", "BURGER"], 1, "#52E5A8"),
        ],
    ),
    (
        "doom_erased_setup",
        "velvet_hivemind",
        [
            (["IN", "2015", "DOCTOR", "DOOM"], 3, "#FDE047"),
            (["ERASED", "EVERY", "REALITY"], 2, "#52E5A8"),
            (["AND", "STOLE", "GODHOOD"], 2, "#FDE047"),
        ],
    ),
    (
        "petty_edits_1",
        "parchment_book",
        [
            (["HE", "MARRIED", "REED'S", "WIFE"], 2, "#FF6B6B"),
            (["TURNED", "JOHNNY", "STORM"], 1, "#FDE047"),
            (["INTO", "THE", "SUN"], 2, "#FDE047"),
        ],
    ),
    (
        "petty_edits_2",
        "terracotta_street",
        [
            (["AND", "MADE", "BEN", "GRIMM"], 2, "#FDE047"),
            (["A", "WALL"], 1, "#FF6B6B"),
        ],
    ),
    (
        "deadpan_subtle",
        "terracotta_street",
        [
            (["SUBTLE", "RIGHT?"], 0, "#52E5A8"),
            (["WAIT"], 0, "#FDE047"),
        ],
    ),
    (
        "cellar_owen_twist",
        "sage_chess",
        [
            (["ONE", "BLIND", "SPOT"], 1, "#FF6B6B"),
            (["WRECKED", "HIM"], 0, "#FF6B6B"),
            (["HE", "LOCKED", "HIS"], 1, "#52E5A8"),
            (["POWER", "SOURCE"], 1, "#52E5A8"),
            (["OWEN", "REECE"], 0, "#52E5A8"),
        ],
    ),
    (
        "starving_battery",
        "sage_chess",
        [
            (["INSIDE", "A", "CELLAR"], 2, "#FDE047"),
            (["AND", "FORGOT", "TO", "FEED"], 1, "#FF6B6B"),
            (["HIM", "FOR", "EIGHT", "YEARS"], 2, "#FF6B6B"),
        ],
    ),
    (
        "miles_burger_reveal",
        "sunset_bar",
        [
            (["THEN", "MILES", "MORALES"], 1, "#FF6B6B"),
            (["WANDERED", "DOWN", "WITH"], 0, "#FDE047"),
            (["A", "3-WEEK-OLD", "BURGER"], 1, "#52E5A8"),
        ],
    ),
    (
        "cheese_gag",
        "sunset_bar",
        [
            (["TECHNICALLY", "A", "HAMBURGER?"], 2, "#FDE047"),
            (["OWEN", "ATE", "IT", "ANYWAY"], 1, "#52E5A8"),
        ],
    ),
    (
        "reality_payoff",
        "velvet_hivemind",
        [
            (["WHEN", "REALITY", "CRACKED"], 1, "#FF6B6B"),
            (["OWEN", "SAVED", "MILES"], 1, "#52E5A8"),
            (["REVIVED", "HIS", "MOM"], 2, "#52E5A8"),
            (["AND", "STRIPPED", "DOOM'S", "CROWN"], 3, "#FDE047"),
        ],
    ),
    (
        "pocket_lint_punchline",
        "slate_battleworld",
        [
            (["YOU'RE", "TELLING", "ME"], 0, "#FDE047"),
            (["POCKET", "LINT", "BEAT"], 1, "#52E5A8"),
            (["VICTOR", "VON", "DOOM?"], 2, "#FF6B6B"),
        ],
    ),
]

SPOKEN_EQUIVALENTS: dict[str, str] = {
    "dr": "doctor",
    "three": "3",
    "threeweekold": "3weekold",
    "3weekold": "3weekold",
    "8": "eight",
    "reeds": "reeds",
    "owen": "owen",
    "owens": "owen",  # Whisper ASR quirk: "Owen saved" -> "Owen's saved"
    "as": "his",      # Whisper ASR quirk: "revived his mom" -> "revived as Mom"
    "reece": "reece",
    "reese": "reece",
    "rees": "reece",
    "vondoom": "vondoom",
    "viktor": "victor",
    "morales": "morales",
    "moralis": "morales",
    "grimm": "grimm",
    "grim": "grimm",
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


def find_silence_gaps(path: Path, noise_db: str = "-38dB", min_dur: float = 0.18) -> list[tuple[float, float]]:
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


def deduplicate_repeated_ending(raw_wav: Path, out_wav: Path) -> tuple[bool, float, float]:
    """Detect back-to-back repeated closing take ('When reality cracked ... Victor Von Doom?')
    via CPU int8 Faster-Whisper, cut out the FIRST (flat) occurrence inside clean silence gaps,
    and stitch the SECOND (rising question) take with a 15ms triangular crossfade.
    Returns ``(did_dedup, cut_start_sec, cut_end_sec)``."""
    raw_words = core.transcribe_words_cpu(raw_wav, model_name="base.en", fps=FPS)
    norms = [_norm(str(w["word"])) for w in raw_words]

    # Locate all occurrences of "when reality cracked"
    hits: list[int] = []
    for i in range(len(norms) - 2):
        if norms[i] == "when" and norms[i + 1] == "reality" and norms[i + 2] == "cracked":
            hits.append(i)

    if len(hits) < 2:
        # Already deduplicated -> copy cleanly to out_wav
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(raw_wav), "-c:a", "pcm_s16le", str(out_wav)],
            check=True,
            capture_output=True,
        )
        return False, 0.0, 0.0

    first_idx, second_idx = hits[-2], hits[-1]
    t_before_first = float(raw_words[first_idx]["start"])
    t_prev_end = float(raw_words[first_idx - 1]["end"]) if first_idx > 0 else max(0.0, t_before_first - 0.5)
    t_second_start = float(raw_words[second_idx]["start"])
    t_first_take_end = float(raw_words[second_idx - 1]["end"])

    gaps = find_silence_gaps(raw_wav)

    # Pick quiet midpoint strictly inside the silence gap before take #1 (keep breath after "anyway.")
    cut_start = (t_prev_end + t_before_first) * 0.5
    for gs, ge in gaps:
        if gs >= t_prev_end - 0.15 and ge <= t_before_first + 0.35 and (ge - gs) >= 0.18:
            # Leave generous ~0.40s after prev sentence ends, stay >= 0.25s clear of take #1 onset
            cut_start = max(gs + 0.06, min(ge - 0.12, gs + 0.44))
            break

    # Pick quiet midpoint inside the silence gap just before take #2 (preserve rising take attack!)
    cut_end = max(t_first_take_end + 0.08, t_second_start - 0.22)
    for gs, ge in gaps:
        if gs >= t_first_take_end - 0.15 and ge <= t_second_start + 0.30 and (ge - gs) >= 0.18:
            cut_end = max(gs + 0.12, min(ge - 0.18, ge - 0.28))
            break

    total_dur = probe_duration(raw_wav)
    if not (0.5 < cut_start < cut_end < total_dur - 1.0):
        raise RuntimeError(f"Unsafe deduplication cut bounds: {cut_start:.3f}..{cut_end:.3f} (dur={total_dur:.3f}s)")

    # Splice part A [0..cut_start] + part B [cut_end..end] with a clean 15ms triangular crossfade
    filter_complex = (
        f"[0:a]atrim=start=0:end={cut_start:.4f},asetpts=PTS-STARTPTS[a];"
        f"[0:a]atrim=start={cut_end:.4f},asetpts=PTS-STARTPTS[b];"
        "[a][b]acrossfade=d=0.015:c1=tri:c2=tri[out]"
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(raw_wav),
            "-filter_complex", filter_complex,
            "-map", "[out]",
            "-c:a", "pcm_s16le",
            str(out_wav),
        ],
        check=True,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    return True, cut_start, cut_end


def _expand_whisper_words(words: list[dict[str, Any]]) -> list[dict[str, Any]]:
    expanded: list[dict[str, Any]] = []
    i = 0
    while i < len(words):
        cur = words[i]
        raw = str(cur["word"]).strip()
        n = _norm(raw)
        # Merge "3"/"three" + "week" + "old" -> single token "3-week-old"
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


def rebalance_dangling_articles(chunks: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Prevent single articles ('A', 'AN', 'THE', 'TO') from dangling at the end of a caption
    chunk by shifting them forward to the start of the next chunk (preserving word order and
    respecting the 1..4 words-per-chunk rule)."""
    for i in range(len(chunks) - 1):
        cur_words = chunks[i]["words"]
        nxt_words = chunks[i + 1]["words"]
        while (
            len(cur_words) >= 2
            and len(nxt_words) <= 3
            and re.sub(r"[^A-Z]", "", cur_words[-1]) in DANGLING_ARTICLES
        ):
            moved = cur_words.pop()
            moved_span = chunks[i]["wordSpans"].pop()
            nxt_words.insert(0, moved)
            chunks[i + 1]["wordSpans"].insert(0, moved_span)
            chunks[i]["accentWordIndex"] = min(chunks[i]["accentWordIndex"], len(cur_words) - 1)
            chunks[i + 1]["accentWordIndex"] = min(chunks[i + 1]["accentWordIndex"] + 1, len(nxt_words) - 1)
            chunks[i]["endSec"] = chunks[i]["wordSpans"][-1][1]
            chunks[i + 1]["startSec"] = chunks[i + 1]["wordSpans"][0][0]
    return chunks


def align_and_build(
    whisper_words: list[dict[str, Any]],
) -> tuple[list[dict[str, Any]], list[dict[str, Any]], dict[str, int]]:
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
            e = max(s + 0.06, e)
            matched[i] = (s, e)
            last_end = e
        else:
            next_i = next((j for j in range(i + 1, len(c_toks)) if j in matched), None)
            next_s = matched[next_i][0] if next_i is not None else last_end + 0.24
            gap = max(0.08, next_s - last_end)
            run = max(1, (next_i - i) if next_i is not None else 1)
            step = gap / run
            matched[i] = (last_end, last_end + max(0.06, step * 0.9))
            last_end = matched[i][1]

    chunk_entries: list[dict[str, Any]] = []
    cursor = 0
    for scene_id, world, chunks in SCENE_SPECS:
        for words, acc_i, acc_col in chunks:
            clean_words = [_strip_caption_word(w) for w in words]
            spans = [matched[cursor + k] for k in range(len(clean_words))]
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

    chunk_entries = rebalance_dangling_articles(chunk_entries)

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
        curr_end = scene_spans[scene_ids[i]][1]
        next_start = scene_spans[scene_ids[i + 1]][0]
        mid_f = int(round(((curr_end + next_start) * 0.5) * FPS))
        cut_frames.append(max(cut_frames[-1] + 24, mid_f))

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

    # Strict invariants: 100% coverage, zero dangling articles, zero trailing '.' or ',', zero duplicate ending
    canonical_norms = [_norm(w) for _sid, _w, chks in SCENE_SPECS for ws, _a, _c in chks for w in ws]
    emitted_norms = [_norm(w) for cap in captions_out for w in cap["words"]]
    if canonical_norms != emitted_norms:
        diff = "\n".join(difflib.unified_diff(canonical_norms, emitted_norms, fromfile="script", tofile="captions", lineterm=""))
        raise AssertionError(f"Canonical caption coverage mismatch:\n{diff}")

    for cap in captions_out:
        if not (1 <= len(cap["words"]) <= 4):
            raise AssertionError(f"Caption chunk word count out of 1..4: {cap['words']}")
        for w in cap["words"]:
            if re.search(r"[.,;!]$|^-", w):
                raise AssertionError(f"Forbidden trailing punctuation in caption token: {w!r}")
        last_tok = re.sub(r"[^A-Z]", "", cap["words"][-1])
        if last_tok in DANGLING_ARTICLES:
            raise AssertionError(f"Dangling article at end of caption chunk: {cap['words']}")

    # Confirm deduplicated ending appears exactly ONCE
    cracked_count = sum(1 for tok in w_toks if tok["norm"] == "cracked")
    victor_count = sum(1 for tok in w_toks if tok["norm"] == "victor")
    if cracked_count != 1 or victor_count != 1:
        raise AssertionError(
            f"Expected deduplicated ending once in mastered VO, got cracked={cracked_count}, victor={victor_count}"
        )

    return scenes_out, captions_out, beat_frames


def build_foley_sfx_cues(scenes: list[dict[str, Any]]) -> list[dict[str, Any]]:
    by_id = {s["id"]: (s["startFrame"], s["endFrame"]) for s in scenes}

    def sf(scene_id: str, offset: int = 0) -> int:
        return max(0, by_id[scene_id][0] + offset)

    raw_cues = [
        {"src": "sfx/pop.ogg", "startFrame": sf("hook_burger_frame0", 2), "volume": 0.36, "kind": "standee"},
        {"src": "sfx/tick.ogg", "startFrame": sf("hook_burger_frame0", 14), "volume": 0.26, "kind": "stamp"},
        {"src": "sfx/pop.ogg", "startFrame": sf("hook_doom_payoff", 3), "volume": 0.34, "kind": "punch"},
        {"src": "sfx/whoosh.ogg", "startFrame": sf("doom_erased_setup", 0), "volume": 0.28, "jcut": True},
        {"src": "sfx/paper_rustle.ogg", "startFrame": sf("doom_erased_setup", 16), "volume": 0.26, "kind": "flip"},
        {"src": "sfx/whoosh.ogg", "startFrame": sf("petty_edits_1", 0), "volume": 0.26, "jcut": True},
        {"src": "sfx/wood_thud.ogg", "startFrame": sf("petty_edits_1", 12), "volume": 0.30, "kind": "stamp"},
        {"src": "sfx/wood_thud.ogg", "startFrame": sf("petty_edits_1", 34), "volume": 0.28, "kind": "stamp"},
        {"src": "sfx/whoosh.ogg", "startFrame": sf("petty_edits_2", 0), "volume": 0.26, "jcut": True},
        {"src": "sfx/click.ogg", "startFrame": sf("petty_edits_2", 18), "volume": 0.24, "kind": "stamp"},
        {"src": "sfx/tick.ogg", "startFrame": sf("deadpan_subtle", 20), "volume": 0.20, "kind": "deadpan"},
        {"src": "sfx/paper_rustle.ogg", "startFrame": sf("cellar_owen_twist", 2), "volume": 0.30, "kind": "dossier"},
        {"src": "sfx/click.ogg", "startFrame": sf("cellar_owen_twist", 22), "volume": 0.24, "kind": "tack"},
        {"src": "sfx/wood_thud.ogg", "startFrame": sf("starving_battery", 18), "volume": 0.34, "kind": "stamp"},
        {"src": "sfx/whoosh.ogg", "startFrame": sf("miles_burger_reveal", 0), "volume": 0.28, "jcut": True},
        {"src": "sfx/paper_rustle.ogg", "startFrame": sf("miles_burger_reveal", 14), "volume": 0.34, "kind": "wrapper"},
        {"src": "sfx/pop.ogg", "startFrame": sf("cheese_gag", 6), "volume": 0.28, "kind": "callout"},
        {"src": "sfx/impact.ogg", "startFrame": sf("reality_payoff", 2), "volume": 0.30, "jcut": True},
        {"src": "sfx/wood_thud.ogg", "startFrame": sf("reality_payoff", 38), "volume": 0.26, "kind": "crown"},
        {"src": "sfx/chess_tap.ogg", "startFrame": sf("pocket_lint_punchline", 22), "volume": 0.36, "kind": "punchline"},
    ]

    for cue in raw_cues:
        file_path = ROOT / "remotion-engine" / "public" / cue["src"]
        if not file_path.exists():
            raise FileNotFoundError(f"Missing foley SFX asset: {file_path}")

    return core.apply_jcut_sfx_prelap(
        [
            {"src": c["src"], "startFrame": c["startFrame"], "volume": min(0.42, c["volume"]), **({"jcut": c["jcut"]} if "jcut" in c else {})}
            for c in raw_cues
        ],
        prelap_frames=4,
    )


def main() -> None:
    raw_vo = core.discover_raw_vo(
        AUDIO_DIR,
        preferred_globs=("secret_wars_burger_vo_raw.*", "*_vo_raw.*", "*.wav", "*.mp3", "*.m4a"),
    )
    print(f"Discovered raw VO: {raw_vo} ({probe_duration(raw_vo):.3f}s)")

    with tempfile.TemporaryDirectory(prefix="burger_dedup_") as td:
        dedup_wav = Path(td) / "vo_dedup.wav"
        did_dedup, cut_s, cut_e = deduplicate_repeated_ending(raw_vo, dedup_wav)
        if did_dedup:
            print(f"Removed duplicate ending [{cut_s:.3f}s -> {cut_e:.3f}s] w/ 15ms crossfade -> {probe_duration(dedup_wav):.3f}s")
        else:
            print("No duplicate ending detected (already clean).")

        vo_dur = core.master_short_vo(
            dedup_wav,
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

    scenes_out, captions_out, beat_frames = align_and_build(whisper_words)
    sfx_cues = build_foley_sfx_cues(scenes_out)
    viseme_spans = core.build_viseme_timeline(whisper_words, fps=FPS)
    total_frames = scenes_out[-1]["endFrame"]

    props: dict[str, Any] = {
        "fps": FPS,
        "durationInFrames": total_frames,
        "audioSrc": "audio/secret_wars_burger_short/secret_wars_burger_vo_master.wav",
        "bgmEnabled": False,
        "bgmVolume": 0,
        "includeEndCard": False,
        "watermarkText": get_brand_watermark(),
        "scenes": scenes_out,
        "beatFrames": beat_frames,
        "sfxCues": sfx_cues,
        "visemeSpans": viseme_spans,
        "captions": captions_out,
        "ctaHeadline": "WATCH THE FULL STORY",
        "ctaSubtitle": "SECRET WARS 2015",
        "ctaAccentColor": "#52E5A8",
    }
    core.write_json_utf8_no_bom(OUT_PROPS_PATH, props)
    print(
        f"Emitted props -> {OUT_PROPS_PATH} | Total: {total_frames}f ({total_frames / FPS:.2f}s) "
        f"| Scenes: {len(scenes_out)} | Captions: {len(captions_out)} | SFX: {len(sfx_cues)}"
    )
    print("Beat Frames:", json.dumps(beat_frames))


if __name__ == "__main__":
    main()
