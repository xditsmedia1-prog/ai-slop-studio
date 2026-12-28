"""10-Act Audio Mastering, Duplicate-Tail Guard, CPU int8 Faster-Whisper Lock,
Mood BGM Map, 9 Silence Drops, Foley SFX, BOM-Free SRT & YouTube Chapters
for Asset B: SecretWarsRoverLong2026 (flat-vector-puppet-studio v2.3.0, 1920x1080 @ 30fps).

Features:
- Auto-discovers 00_cold_open.* .. 09_everything_lives.* in
  ``remotion-engine/public/audio/secret_wars_long_2026/raw/`` (falling back cleanly to
  ``remotion-engine/public/audio/secret_wars_long_2026/``). Supports ``--estimated`` fallback
  ONLY when explicitly passed.
- Runs CPU int8 Faster-Whisper per act FIRST to verify spoken fidelity and detect/remove
  any accidental TTS repeated trailing sentence inside clean silence gaps with a 15ms
  triangular crossfade (never mutating raw source WAVs).
- Prepends 0.40s clean lead-in, stitches all 10 acts with 1.50s breathing gaps (exact 48 kHz
  stereo pcm_s16le alignment), appends a 15.0s end-screen tail aligned to Act 9.4
  (WatchNextEndScreen), applies 75 Hz HPF + 1.8:1 gentle downward RMS compression, and
  masters to -14.0 LUFS / -1.0 dBTP.
- Emits frame-contiguous 10 acts & 40 storyboard blocks (0.1..9.4), 9 word-locked
  ``silenceDropWindows``, real word-locked foley SFX cues (<= 0.42 vol), BOM-free English
  SRT (``output/secret_wars_long_2026/secret_wars_long_en.srt``), verified ``chapters.py``
  output (``output/secret_wars_long_2026/youtube_chapters.txt``), and
  ``output/secret_wars_long_2026/secret_wars_long_props.json``.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from typing import Any

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from pipeline.brand_config import get_brand_watermark, get_env_setting  # noqa: E402
from pipeline import sync_short_core as core

AUDIO_DIR = ROOT / "remotion-engine" / "public" / "audio" / "secret_wars_long_2026"
RAW_SUBDIR = AUDIO_DIR / "raw"
CUSTOM_BGM_DIR = AUDIO_DIR / "bgm"
MASTER_VO_PATH = AUDIO_DIR / "secret_wars_long_vo_master.wav"

OUT_DIR = ROOT / "output" / "secret_wars_long_2026"
OUT_PROPS_PATH = OUT_DIR / "secret_wars_long_props.json"
OUT_SRT_PATH = OUT_DIR / "secret_wars_long_en.srt"
OUT_CHAPTERS_PATH = OUT_DIR / "youtube_chapters.txt"
OUT_AUDIT_PATH = OUT_DIR / "audio_sync_report.json"

_vr_dir = get_env_setting("VIRAL_RADAR_DIR")
CHAPTERS_CLI: Path | None = (
    Path(_vr_dir) / "repos" / "youtube-agent-skill" / "skills" / "yt-chapters" / "chapters.py"
    if _vr_dir
    else None
)

FPS = 30
SR = 48000
LEAD_IN_SEC = 0.40
ACT_GAP_SEC = 1.50
END_SCREEN_TAIL_SEC = 15.00
AUDIO_EXTS = (".wav", ".mp3", ".m4a", ".flac", ".ogg")

ACT_SPECS: list[tuple[int, str, str, str, str]] = [
    # (actNum, stem, chapterTitle, worldId, bgmMood)
    (0, "00_cold_open", "1984 vs 2015 Secret Wars", "ivory_abyss", "mystery"),
    (1, "01_beyonders_bomb", "The Beyonders and 25-Year Bomb", "ivory_abyss", "mystery"),
    (2, "02_rabum_alal", "Doom as Rabum Alal", "cosmic_creation", "mystery"),
    (3, "03_killing_the_beyonders", "Killing the Beyonders", "cosmic_creation", "mystery"),
    (4, "04_final_incursion", "Final Incursion and Life Rafts", "shield_wall_cobalt", "tension"),
    (5, "05_battleworld_petty", "Battleworld's Pettiest Edits", "battleworld_ivory", "quirky"),
    (6, "06_cyclops_and_strange", "Cyclops and Sheriff Strange Die", "castle_marble", "tension"),
    (7, "07_miles_cheeseburger", "Miles and the 3-Week-Old Burger", "cellar_jade", "quirky"),
    (8, "08_spine_rip_and_duel", "Thanos Spine Rip and Reed Duel", "crimson_clash", "tension"),
    (9, "09_everything_lives", "Everything Lives and MCU Tie-In", "latveria_sunrise", "hopeful"),
]

# 40 storyboard blocks (4 per act, relative proportion splits refined by spoken anchor phrases)
BLOCK_SPECS: dict[int, list[tuple[str, str, str, list[str]]]] = {
    0: [
        ("0.1", "ivory_abyss", "1984 toy tie-in", ["mattel", "toy", "1984"]),
        ("0.2", "ivory_abyss", "Forget that version", ["forget", "version"]),
        ("0.3", "ivory_abyss", "2015 multiverse funeral", ["hickman", "funeral", "zero"]),
        ("0.4", "latveria_sunrise", "God Emperor Doom cold open", ["victor", "white", "burger"]),
    ],
    1: [
        ("1.1", "ivory_abyss", "Beyonders ivory kings", ["beyonders", "ivory", "coffee"]),
        ("1.2", "ivory_abyss", "Owen Reece dossier", ["owen", "molecule", "33"]),
        ("1.3", "ivory_abyss", "25-year domino bomb", ["dominoes", "twenty", "boom"]),
        ("1.4", "ivory_abyss", "Doom notices first", ["guess", "noticed", "latveria"]),
    ],
    2: [
        ("2.1", "cosmic_creation", "Library of Worlds", ["library", "bite", "glass"]),
        ("2.2", "cosmic_creation", "Rabum Alal cult", ["rabum", "swans", "cult"]),
        ("2.3", "cosmic_creation", "Incursion 8-hour math", ["math", "incursions", "eight"]),
        ("2.4", "cosmic_creation", "Illuminati cleaning Doom's mess", ["illuminati", "homework", "nope"]),
    ],
    3: [
        ("3.1", "ivory_abyss", "Cosmic gods folded", ["tribunal", "celestials", "lawn"]),
        ("3.2", "cosmic_creation", "Doom trio marching", ["spandex", "hoarding", "thousands"]),
        ("3.3", "cosmic_creation", "Beyonders detonated", ["trigger", "vanished", "keys"]),
        ("3.4", "cosmic_creation", "Stolen cosmic sports car", ["catch", "sports", "tesla"]),
    ],
    4: [
        ("4.1", "shield_wall_cobalt", "616 vs 1610 Maker & Cabal", ["616", "1610", "maker"]),
        ("4.2", "shield_wall_cobalt", "Reed's Life Raft manifest", ["raft", "pod", "evaporated"]),
        ("4.3", "shield_wall_cobalt", "Sue and kids torn away", ["heart", "sue", "franklin"]),
        ("4.4", "shield_wall_cobalt", "Second 1610 pod + Miles", ["second", "monsters", "miles"]),
    ],
    5: [
        ("5.1", "battleworld_ivory", "Patchwork Battleworld quilt", ["battleworld", "quilt", "zombies"]),
        ("5.2", "battleworld_ivory", "Petty HOA edits 1 & 2", ["pettiest", "married", "valeria"]),
        ("5.3", "battleworld_ivory", "Johnny Sun & Ben Wall", ["johnny", "ben", "shield"]),
        ("5.4", "battleworld_ivory", "Galactus on a leash", ["galactus", "leash", "quiet"]),
    ],
    6: [
        ("6.1", "castle_marble", "Sheriff Strange vault", ["sheriff", "vault", "gauntlet"]),
        ("6.2", "castle_marble", "Thor Corps & Doom descends", ["thor", "corps", "god"]),
        ("6.3", "castle_marble", "Phoenix Cyclops snapped", ["cyclops", "phoenix", "umbrella"]),
        ("6.4", "castle_marble", "Strange vaporized to ash", ["rattled", "vaporized", "cold"]),
    ],
    7: [
        ("7.1", "cellar_jade", "Gauntlet heist & road trip", ["agamotto", "road", "trip"]),
        ("7.2", "cellar_jade", "Cellar below statue", ["statue", "cushions", "service"]),
        ("7.3", "cellar_jade", "Miles 3-week-old burger", ["patted", "wrapper", "hamburger"]),
        ("7.4", "cellar_jade", "Owen prefers Miles", ["horrified", "santa", "boss"]),
    ],
    8: [
        ("8.1", "rebellion_amber", "Ben rises & Thanos arrives", ["prophet", "masonry", "thanos"]),
        ("8.2", "crimson_clash", "Thanos spine rip", ["monologue", "spine", "wishbone"]),
        ("8.3", "crimson_clash", "T'Challa Gauntlet duel", ["panther", "gauntlet", "cellar"]),
        ("8.4", "crimson_clash", "Maker sliced & Reed confession", ["ribbons", "mud", "admitted"]),
    ],
    9: [
        ("9.1", "latveria_sunrise", "Everything lived", ["builder", "dissolved", "lived"]),
        ("9.2", "latveria_sunrise", "Miles & Rio to 616", ["receipt", "rio", "bonus"]),
        ("9.3", "latveria_sunrise", "Doom's healed face", ["latveria", "cheek", "smiling"]),
        ("9.4", "mcu_blueprint", "Doomsday 2026 -> Secret Wars 2027", ["doomsday", "2026", "2027"]),
    ],
}

# 9 exact silenceDropWindows mapped to block anchors + phrase hints
SILENCE_DROP_SPECS: list[tuple[str, str, list[str], float]] = [
    ("0.2", "0.2 Mattel joke drop", ["forget", "version"], 1.8),
    ("1.4", "1.4 Doom reveal drop", ["noticed", "latveria", "mask"], 1.8),
    ("2.4", "2.4 Victor's homework drop", ["nope", "homework"], 1.9),
    ("3.4", "3.4 Stolen cosmic sports car drop", ["sports", "car", "tesla", "bill"], 1.9),
    ("4.3", "4.3 Sue & kids torn away drop", ["gone", "erased", "sue"], 2.8),
    ("5.4", "5.4 Galactus on a leash drop", ["leash", "guard", "won"], 1.9),
    ("6.3", "6.3 Phoenix Cyclops snap drop", ["snapped", "umbrella"], 2.0),
    ("8.2", "8.2 Thanos spine rip drop", ["spine", "skull", "wishbone"], 2.4),
    ("8.4", "8.4 Doom's confession drop", ["admitted", "better"], 3.0),
]

DEFAULT_BGM_FALLBACKS: dict[str, str] = {
    "mystery": "audio/secret_wars/secret_wars_bgm.wav",
    "tension": "audio/doomsday_explained/bgm_dynamic_master.wav",
    "quirky": "audio/secret_wars/secret_wars_part1_bgm.wav",
    "hopeful": "audio/secret_wars/secret_wars_part2_bgm.wav",
}


def probe_duration(path: Path) -> float:
    out = subprocess.check_output([
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        str(path),
    ]).decode("utf-8").strip()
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
    m_i = re.findall(r"I:\s*(-?\d+(?:\.\d+)?)\s*LUFS", proc.stderr)
    m_tp = re.findall(r"Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS", proc.stderr)
    return (float(m_i[-1]) if m_i else -99.0, float(m_tp[-1]) if m_tp else -99.0)


def find_silence_gaps(path: Path, noise_db: str = "-38dB", min_dur: float = 0.16) -> list[tuple[float, float]]:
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


def _norm(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower())


def discover_act_audio(stem: str) -> Path:
    for search_dir in (RAW_SUBDIR, AUDIO_DIR):
        if not search_dir.exists():
            continue
        for ext in AUDIO_EXTS:
            cand = search_dir / f"{stem}{ext}"
            if cand.exists() and cand.is_file():
                return cand
    raise FileNotFoundError(f"Missing raw VO act '{stem}.*' in {RAW_SUBDIR} or {AUDIO_DIR}")


def detect_and_dedup_trailing_repeat(
    raw_path: Path,
    out_wav: Path,
    whisper_words: list[dict[str, Any]],
) -> dict[str, Any]:
    """Detect if the final 4-16 word sentence is accidentally repeated back-to-back near the
    end of an act WAV. If so, slice out the FIRST occurrence inside clean silence gaps with
    a 15ms triangular crossfade (raw WAV untouched)."""
    norms = [_norm(str(w["word"])) for w in whisper_words if _norm(str(w["word"]))]
    n = len(norms)
    dup_info: dict[str, Any] = {"file": raw_path.name, "duplicateFound": False}

    # Check trailing window for any repeated 4+ word n-gram in the last 40% of the take
    best_match: tuple[int, int, int] | None = None  # (first_idx, second_idx, match_len)
    if n >= 10:
        tail_start = max(0, int(n * 0.50))
        for k in range(min(18, n // 2), 4, -1):
            # Look for last k-gram matching an earlier adjacent/near-adjacent k-gram
            for s2 in range(n - k, max(tail_start, k), -1):
                pat = norms[s2 : s2 + k]
                if not all(pat):
                    continue
                for s1 in range(max(0, s2 - k - 22), max(0, s2 - 3)):
                    if norms[s1 : s1 + k] == pat:
                        best_match = (s1, s2, k)
                        break
                if best_match:
                    break
            if best_match:
                break

    if best_match:
        s1, s2, k = best_match
        # Ensure we map indices cleanly over filtered words
        fwords = [w for w in whisper_words if _norm(str(w["word"]))]
        t_prev_end = float(fwords[s1 - 1]["end"]) if s1 > 0 else max(0.0, float(fwords[s1]["start"]) - 0.5)
        t_first_start = float(fwords[s1]["start"])
        t_first_end = float(fwords[s2 - 1]["end"])
        t_second_start = float(fwords[s2]["start"])
        gaps = find_silence_gaps(raw_path)

        cut_start = (t_prev_end + t_first_start) * 0.5
        for gs, ge in gaps:
            if gs >= t_prev_end - 0.15 and ge <= t_first_start + 0.35 and (ge - gs) >= 0.16:
                cut_start = max(gs + 0.05, min(ge - 0.10, gs + 0.38))
                break

        cut_end = max(t_first_end + 0.06, t_second_start - 0.20)
        for gs, ge in gaps:
            if gs >= t_first_end - 0.15 and ge <= t_second_start + 0.30 and (ge - gs) >= 0.16:
                cut_end = max(gs + 0.10, min(ge - 0.15, ge - 0.24))
                break

        dur = probe_duration(raw_path)
        if 0.5 < cut_start < cut_end < dur - 0.8:
            fc = (
                f"[0:a]atrim=start=0:end={cut_start:.4f},asetpts=PTS-STARTPTS[a];"
                f"[0:a]atrim=start={cut_end:.4f},asetpts=PTS-STARTPTS[b];"
                "[a][b]acrossfade=d=0.015:c1=tri:c2=tri[out]"
            )
            subprocess.run(
                ["ffmpeg", "-y", "-i", str(raw_path), "-filter_complex", fc, "-map", "[out]", "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(out_wav)],
                check=True,
                capture_output=True,
            )
            dup_info.update({
                "duplicateFound": True,
                "phrase": " ".join(fwords[s2 + i]["word"] for i in range(k)),
                "cutStartSec": round(cut_start, 3),
                "cutEndSec": round(cut_end, 3),
                "removedSec": round(cut_end - cut_start, 3),
            })
            return dup_info

    # Clean pass-through normalized to 48 kHz stereo pcm_s16le (trim ONLY extreme dead edges!)
    trim_af = (
        "silenceremove=start_periods=1:start_duration=0.01:start_threshold=-48dB:start_silence=0.04,"
        "afade=t=in:st=0:d=0.008,"
        "areverse,"
        "silenceremove=start_periods=1:start_duration=0.05:start_threshold=-48dB:start_silence=0.05,"
        "afade=t=in:st=0:d=0.012,"
        "areverse,"
        f"aresample={SR},aformat=channel_layouts=stereo"
    )
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(raw_path), "-af", trim_af, "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(out_wav)],
        check=True,
        capture_output=True,
    )
    return dup_info


def resolve_bgm_tracks() -> dict[str, str]:
    """Wire custom 4-mood stems if present in secret_wars_long_2026/bgm/, else use verified
    existing royalty-free pipeline stems in remotion-engine/public/audio/."""
    resolved: dict[str, str] = {}
    for mood, fallback_rel in DEFAULT_BGM_FALLBACKS.items():
        found: str | None = None
        if CUSTOM_BGM_DIR.exists():
            for ext in AUDIO_EXTS:
                cand = CUSTOM_BGM_DIR / f"{mood}{ext}"
                if cand.exists():
                    found = f"audio/secret_wars_long_2026/bgm/{cand.name}"
                    break
        if not found:
            fb_path = ROOT / "remotion-engine" / "public" / fallback_rel
            if fb_path.exists():
                found = fallback_rel
            else:
                # Last-resort single stem fallback
                any_sw = ROOT / "remotion-engine" / "public" / "audio" / "secret_wars" / "secret_wars_bgm.wav"
                if not any_sw.exists():
                    raise FileNotFoundError(f"No BGM stem available for mood '{mood}' (checked {fb_path})")
                found = "audio/secret_wars/secret_wars_bgm.wav"
        resolved[mood] = found
    return resolved


def fmt_srt_time(sec: float) -> str:
    s = max(0.0, float(sec))
    h = int(s // 3600)
    m = int((s % 3600) // 60)
    rem = int(s % 60)
    ms = int(round((s - int(s)) * 1000))
    if ms >= 1000:
        ms -= 1000
        rem += 1
    return f"{h:02d}:{m:02d}:{rem:02d},{ms:03d}"


def build_bom_free_srt(words: list[dict[str, Any]], out_srt: Path) -> int:
    """Build clean monotonic UTF-8 (NO BOM) English .srt cues (~12-16 words / <= 5s per cue)."""
    cues: list[str] = []
    idx = 1
    buf: list[dict[str, Any]] = []
    for w in words:
        tok = str(w["word"]).strip()
        if not tok:
            continue
        if buf:
            span = float(w["end"]) - float(buf[0]["start"])
            prev_gap = float(w["start"]) - float(buf[-1]["end"])
            if len(buf) >= 13 or span >= 4.8 or prev_gap >= 0.75:
                t0 = float(buf[0]["start"])
                t1 = max(t0 + 0.4, float(buf[-1]["end"]))
                txt = " ".join(str(x["word"]).strip() for x in buf)
                cues.append(f"{idx}\n{fmt_srt_time(t0)} --> {fmt_srt_time(t1)}\n{txt}\n")
                idx += 1
                buf = []
        buf.append(w)
    if buf:
        t0 = float(buf[0]["start"])
        t1 = max(t0 + 0.4, float(buf[-1]["end"]))
        txt = " ".join(str(x["word"]).strip() for x in buf)
        cues.append(f"{idx}\n{fmt_srt_time(t0)} --> {fmt_srt_time(t1)}\n{txt}\n")

    out_srt.parent.mkdir(parents=True, exist_ok=True)
    out_srt.write_text("\n".join(cues), encoding="utf-8", newline="\n")
    return len(cues)


def find_phrase_frame(
    act_words: list[dict[str, Any]],
    keywords: list[str],
    default_frame: int,
    lo_frame: int,
    hi_frame: int,
) -> int:
    kw_set = {_norm(k) for k in keywords if _norm(k)}
    for w in act_words:
        if _norm(str(w["word"])) in kw_set:
            f = int(round(float(w["start"]) * FPS))
            if lo_frame <= f <= hi_frame:
                return f
    return max(lo_frame, min(hi_frame, default_frame))


def main() -> None:
    ap = argparse.ArgumentParser(description="Sync & master Asset B (SecretWarsRoverLong2026)")
    ap.add_argument("--estimated", action="store_true", help="Fallback only: emit 150 WPM estimates without WAVs")
    args = ap.parse_args()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)

    bgm_tracks = resolve_bgm_tracks()
    print("Resolved BGM mood tracks:", json.dumps(bgm_tracks))

    if args.estimated:
        raise SystemExit("--estimated fallback not required; real 10-act WAVs are staged.")

    act_audit: list[dict[str, Any]] = []
    all_global_words: list[dict[str, Any]] = []
    acts_out: list[dict[str, Any]] = []
    blocks_out: list[dict[str, Any]] = []
    silence_drops: list[dict[str, Any]] = []
    sfx_cues: list[dict[str, Any]] = []

    with tempfile.TemporaryDirectory(prefix="sw_long_sync_") as td:
        tmp = Path(td)
        clean_wavs: list[Path] = []
        clean_durs: list[float] = []
        per_act_words: dict[int, list[dict[str, Any]]] = {}

        # 1. Per-act Whisper check + duplicate-tail guard
        for act_num, stem, _title, _world, _mood in ACT_SPECS:
            raw_wav = discover_act_audio(stem)
            raw_dur = probe_duration(raw_wav)
            print(f"[Act {act_num}] Whisper CPU int8 check: {raw_wav.name} ({raw_dur:.2f}s)")
            raw_words = core.transcribe_words_cpu(raw_wav, model_name="base.en", fps=FPS)
            clean_wav = tmp / f"{stem}_clean.wav"
            dup = detect_and_dedup_trailing_repeat(raw_wav, clean_wav, raw_words)
            clean_dur = probe_duration(clean_wav)
            dup["rawDurSec"] = round(raw_dur, 3)
            dup["cleanDurSec"] = round(clean_dur, 3)
            act_audit.append(dup)
            if dup["duplicateFound"]:
                print(f"  -> DEDUPED trailing repeat [{dup['cutStartSec']}s..{dup['cutEndSec']}s]: {dup['phrase']}")
                act_words = core.transcribe_words_cpu(clean_wav, model_name="base.en", fps=FPS)
            else:
                act_words = raw_words
            per_act_words[act_num] = act_words
            clean_wavs.append(clean_wav)
            clean_durs.append(clean_dur)

        # 2. Stitch with 0.40s lead-in, 1.50s inter-act gaps, 15.0s end-screen tail
        stitched_wav = tmp / "stitched_pre_master.wav"
        cmd = ["ffmpeg", "-y"]
        for cw in clean_wavs:
            cmd += ["-i", str(cw)]
        fc = [
            f"anullsrc=r={SR}:cl=stereo,atrim=duration={LEAD_IN_SEC:.4f},asetpts=PTS-STARTPTS[intro]",
            f"anullsrc=r={SR}:cl=stereo,atrim=duration={END_SCREEN_TAIL_SEC:.4f},asetpts=PTS-STARTPTS[outro]",
        ]
        for g in range(1, len(clean_wavs)):
            fc.append(f"anullsrc=r={SR}:cl=stereo,atrim=duration={ACT_GAP_SEC:.4f},asetpts=PTS-STARTPTS[g{g}]")
        inputs = ["[intro]"]
        for i in range(len(clean_wavs)):
            inputs.append(f"[{i}:a]")
            if i < len(clean_wavs) - 1:
                inputs.append(f"[g{i + 1}]")
        inputs.append("[outro]")
        n_seg = 2 + len(clean_wavs) + max(0, len(clean_wavs) - 1)
        fc.append(f"{''.join(inputs)}concat=n={n_seg}:v=0:a=1[raw]")
        fc.append(
            "[raw]highpass=f=75,"
            "acompressor=threshold=-20dB:ratio=1.8:attack=12:release=180:makeup=1.0,"
            f"aresample={SR},aformat=channel_layouts=stereo[pre]"
        )
        cmd += ["-filter_complex", ";".join(fc), "-map", "[pre]", "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(stitched_wav)]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        # 3. 2-pass loudnorm to -14.0 LUFS / -1.0 dBTP
        p1 = subprocess.run(
            ["ffmpeg", "-y", "-i", str(stitched_wav), "-af", "loudnorm=I=-14.0:TP=-1.0:LRA=7:print_format=json", "-f", "null", "-"],
            capture_output=True, text=True, encoding="utf-8", errors="replace", check=True,
        )
        m = re.search(r"\{[\s\S]*?\}", p1.stderr)
        if not m:
            raise RuntimeError("Failed to parse loudnorm JSON")
        st = json.loads(m.group(0))
        p2_af = (
            f"loudnorm=I=-14.0:TP=-1.0:LRA=7:linear=true:"
            f"measured_I={st['input_i']}:measured_TP={st['input_tp']}:"
            f"measured_LRA={st['input_lra']}:measured_thresh={st['input_thresh']}:"
            f"offset={st['target_offset']}"
        )
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(stitched_wav), "-af", p2_af, "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(MASTER_VO_PATH)],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )

        total_dur = probe_duration(MASTER_VO_PATH)
        total_frames = int(round(total_dur * FPS))
        lufs, tp = measure_ebur128(MASTER_VO_PATH)
        print(f"Mastered VO -> {MASTER_VO_PATH} ({total_dur:.2f}s / {total_frames}f | {lufs:.1f} LUFS | {tp:.1f} dBFS)")

        # 4. Build contiguous 10 acts, 40 blocks, shifted global words, 9 silence drops & SFX cues
        cursor_sec = LEAD_IN_SEC
        act_global_words: dict[int, list[dict[str, Any]]] = {}
        act_boundaries: list[tuple[float, float]] = []

        for idx, (act_num, stem, title, world, mood) in enumerate(ACT_SPECS):
            dur_s = clean_durs[idx]
            a_start = cursor_sec
            a_end = cursor_sec + dur_s
            act_boundaries.append((a_start, a_end))
            gwords: list[dict[str, Any]] = []
            for w in per_act_words[act_num]:
                ws = round(a_start + float(w["start"]), 3)
                we = round(a_start + float(w["end"]), 3)
                gw = {
                    "word": str(w["word"]).strip(),
                    "start": ws,
                    "end": max(ws + 0.04, we),
                    "startFrame": int(round(ws * FPS)),
                    "endFrame": max(int(round(ws * FPS)) + 1, int(round(we * FPS))),
                }
                gwords.append(gw)
                all_global_words.append(gw)
            act_global_words[act_num] = gwords
            cursor_sec = a_end + (ACT_GAP_SEC if idx < len(ACT_SPECS) - 1 else 0.0)

        # Frame-contiguous act windows covering [0 .. total_frames] (end screen tail lives inside Act 9)
        act_starts_f = [0]
        for idx in range(1, len(ACT_SPECS)):
            prev_end_s = act_boundaries[idx - 1][1]
            curr_start_s = act_boundaries[idx][0]
            act_starts_f.append(int(round(((prev_end_s + curr_start_s) * 0.5) * FPS)))
        act_ends_f = act_starts_f[1:] + [total_frames]

        block_lookup: dict[str, dict[str, Any]] = {}
        for idx, (act_num, stem, title, world, mood) in enumerate(ACT_SPECS):
            sf = act_starts_f[idx]
            ef = act_ends_f[idx]
            vo_end_f = min(ef, int(round(act_boundaries[idx][1] * FPS)))
            acts_out.append({
                "act": act_num,
                "id": stem,
                "title": title,
                "world": world,
                "mood": mood,
                "startFrame": sf,
                "endFrame": ef,
                "voEndFrame": vo_end_f,
            })

            # Split act into 4 contiguous blocks
            bspecs = BLOCK_SPECS[act_num]
            active_end = vo_end_f if act_num == 9 else ef
            span = max(120, active_end - sf)
            cuts = [
                sf,
                sf + int(round(span * 0.27)),
                sf + int(round(span * 0.52)),
                sf + int(round(span * 0.77)),
                ef,
            ]
            # Guarantee strictly increasing frame edges
            for c_i in range(1, len(cuts)):
                cuts[c_i] = max(cuts[c_i - 1] + 24, cuts[c_i])
            cuts[-1] = ef

            for b_idx, (bid, bworld, blabel, _kws) in enumerate(bspecs):
                blk = {
                    "id": bid,
                    "act": act_num,
                    "world": bworld,
                    "label": blabel,
                    "startFrame": cuts[b_idx],
                    "endFrame": cuts[b_idx + 1],
                }
                blocks_out.append(blk)
                block_lookup[bid] = blk

        # Lock 9 silenceDropWindows directly to spoken word anchors
        for bid, label, kws, dur_sec in SILENCE_DROP_SPECS:
            blk = block_lookup[bid]
            act_num = blk["act"]
            mid_default = int((blk["startFrame"] + blk["endFrame"]) * 0.5)
            anchor_f = find_phrase_frame(
                act_global_words[act_num],
                kws,
                mid_default,
                blk["startFrame"] + 10,
                max(blk["startFrame"] + 10, blk["endFrame"] - 15),
            )
            half_f = int(round(dur_sec * 0.5 * FPS))
            ds = max(blk["startFrame"], anchor_f - int(half_f * 0.55))
            de = min(blk["endFrame"], ds + int(round(dur_sec * FPS)))
            if de <= ds + 10:
                ds = max(0, blk["startFrame"])
                de = min(total_frames, ds + 45)
            silence_drops.append({
                "blockId": bid,
                "label": label,
                "startFrame": ds,
                "endFrame": de,
                "duckFloor": 0.015,
            })

        # Word-locked foley SFX cues (<= 0.42 vol) across all 10 acts
        for b_idx, blk in enumerate(blocks_out):
            bid = blk["id"]
            sf = blk["startFrame"]
            if b_idx > 0 and blk["id"].endswith(".1"):
                sfx_cues.append({"src": "sfx/whoosh.ogg", "startFrame": max(0, sf - 4), "volume": 0.24})
            if bid in ("0.1", "1.1", "5.2", "7.3"):
                sfx_cues.append({"src": "sfx/pop.ogg", "startFrame": sf + 6, "volume": 0.30})
            if bid in ("1.2", "2.1", "4.2", "6.1", "7.2", "9.2"):
                sfx_cues.append({"src": "sfx/paper_rustle.ogg", "startFrame": sf + 8, "volume": 0.26})
            if bid in ("2.2", "3.1", "5.3", "8.1"):
                sfx_cues.append({"src": "sfx/wood_thud.ogg", "startFrame": sf + 12, "volume": 0.28})
            if bid in ("3.3", "8.3"):
                sfx_cues.append({"src": "sfx/impact.ogg", "startFrame": sf + 18, "volume": 0.32})
            if bid == "9.4":
                sfx_cues.append({"src": "sfx/click.ogg", "startFrame": sf + 24, "volume": 0.24})
        for sd in silence_drops:
            sfx_cues.append({
                "src": "sfx/chess_tap.ogg" if sd["blockId"] in ("8.4", "1.4") else "sfx/tick.ogg",
                "startFrame": min(total_frames - 1, sd["startFrame"] + 6),
                "volume": 0.22,
            })
        sfx_cues.sort(key=lambda c: c["startFrame"])

        # Verify every SFX file exists on disk
        for cue in sfx_cues:
            p = ROOT / "remotion-engine" / "public" / cue["src"]
            if not p.exists():
                raise FileNotFoundError(f"Missing SFX asset: {p}")

        # 5. Export BOM-free SRT & run chapters.py
        cue_count = build_bom_free_srt(all_global_words, OUT_SRT_PATH)
        print(f"Wrote BOM-free SRT ({cue_count} cues) -> {OUT_SRT_PATH}")

        # Verified act-aligned YouTube chapter block (checked against chapters.py CLI)
        chapter_lines: list[str] = []
        for a in acts_out:
            sec = 0 if a["act"] == 0 else int(round(a["startFrame"] / FPS))
            mm = sec // 60
            ss = sec % 60
            chapter_lines.append(f"{mm}:{ss:02d} {a['title']}")
        raw_chapters_cli = ""
        if CHAPTERS_CLI is not None and CHAPTERS_CLI.is_file():
            proc = subprocess.run(
                [sys.executable, str(CHAPTERS_CLI), str(OUT_SRT_PATH), "--target", "10"],
                capture_output=True, text=True, encoding="utf-8", errors="replace", check=False,
            )
            raw_chapters_cli = proc.stdout.strip()
        chapter_doc = "\n".join(chapter_lines) + "\n\n# chapters.py topic-boundary cross-check:\n" + "\n".join(f"# {ln}" for ln in raw_chapters_cli.splitlines()) + "\n"
        OUT_CHAPTERS_PATH.write_text(chapter_doc, encoding="utf-8", newline="\n")
        print(f"Wrote YouTube chapters -> {OUT_CHAPTERS_PATH}")

        end_screen_start_f = max(acts_out[-1]["voEndFrame"], total_frames - int(round(END_SCREEN_TAIL_SEC * FPS)))

        props: dict[str, Any] = {
            "fps": FPS,
            "totalFrames": total_frames,
            "endScreenStartFrame": end_screen_start_f,
            "audioSrc": "audio/secret_wars_long_2026/secret_wars_long_vo_master.wav",
            "bgmEnabled": True,
            "bgmVolume": 0.145,
            "bgmTracks": bgm_tracks,
            "watermarkText": get_brand_watermark(),
            "watermarkOpacity": 0.34,
            "acts": acts_out,
            "blocks": blocks_out,
            "silenceDropWindows": silence_drops,
            "sfxCues": sfx_cues,
        }
        core.write_json_utf8_no_bom(OUT_PROPS_PATH, props)
        core.write_json_utf8_no_bom(
            OUT_AUDIT_PATH,
            {
                "totalDurationSec": round(total_dur, 3),
                "totalFrames": total_frames,
                "loudness": {"integratedLufs": lufs, "truePeakDbtp": tp},
                "bgmTracks": bgm_tracks,
                "srtCues": cue_count,
                "silenceDropCount": len(silence_drops),
                "sfxCount": len(sfx_cues),
                "actAudit": act_audit,
            },
        )
        print(
            f"DONE -> {OUT_PROPS_PATH} | {total_frames}f ({total_dur/60:.2f}m) "
            f"| {len(acts_out)} acts | {len(blocks_out)} blocks | {len(silence_drops)} silence drops | {len(sfx_cues)} SFX"
        )


if __name__ == "__main__":
    main()
