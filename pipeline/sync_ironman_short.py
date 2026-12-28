"""Master Iron Man Stark Solutions VO & dark tension BGM (-14.0 LUFS / <= -1.0 dBTP, 0.15s lead-in, 48 kHz stereo),
align CPU int8 Faster-Whisper word timestamps with 100% spoken-word coverage,
auto-align the 6 word-locked beat boundaries + kinetic sub-cut cues,
and emit output/doomsday_short_2/ironman_props.json for IronManStarkSolutionsVerticalShort."""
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

IRONMAN_AUDIO_DIR = ROOT / "remotion-engine" / "public" / "audio" / "doomsday_short_2"
MASTER_VO_PATH = IRONMAN_AUDIO_DIR / "ironman_vo_master.wav"
MASTER_BGM_PATH = IRONMAN_AUDIO_DIR / "ironman_bgm.wav"
IRONMAN_SFX_DIR = IRONMAN_AUDIO_DIR / "sfx"
PIPELINE_SFX_DIR = ROOT / "pipeline" / "sfx"

OUT_DIR = ROOT / "output" / "doomsday_short_2"
ASSETS_DIR = ROOT / "assets" / "doomsday_short_2"
OUT_PROPS_PATH = OUT_DIR / "ironman_props.json"
OUT_WHISPER_PATH = OUT_DIR / "ironman_whisper_words.json"

FPS = 30
SR = 48000
CAPTION_Y = 1324
LEAD_IN_SEC = 0.15
TAIL_HOLD_FRAMES = 12
TAIL_HOLD_SEC = TAIL_HOLD_FRAMES / FPS  # 0.40s = exact 12f tight post-speech hold

SCENE_ORDER = [
    "hook_ruin_endgame",
    "spoiler_pod_crash",
    "tony_wakes_cockpit",
    "stark_solutions_clue",
    "rdj_vs_rdj_stakes",
    "cta_debate_steve",
]

BEAT_ANCHOR_PHRASES: list[tuple[str, list[str], float]] = [
    ("spoiler_pod_crash", ["quick", "spoiler", "alert"], 0.11),
    ("tony_wakes_cockpit", ["a", "younger", "tony"], 0.32),
    ("stark_solutions_clue", ["hold", "on"], 0.44),
    ("rdj_vs_rdj_stakes", ["with", "reed", "richards"], 0.69),
    ("cta_debate_steve", ["genius", "twist"], 0.84),
]

ACCENT_PRIORITY_WORDS = {
    "RUIN", "ENDGAME", "IRON", "MAN", "BACK?", "SPOILER", "DOOMSDAY", "CRASHES",
    "BATTLEWORLD", "YOUNGER", "TONY", "STARK", "WAKES", "BLACK", "SOLUTIONS",
    "INDUSTRIES", "VARIANT", "WIPED", "REED", "RICHARDS", "BRAINWASHED",
    "SECRET", "WARS", "DOWNEY", "VERSUS", "GENIUS", "NOSTALGIA?", "STEVE", "ROGERS",
}

ACCENT_COLORS_BY_SCENE: dict[str, list[str]] = {
    "hook_ruin_endgame": ["#EF4444", "#45D8FF", "#F59E0B"],
    "spoiler_pod_crash": ["#EF4444", "#35FF6A", "#F59E0B"],
    "tony_wakes_cockpit": ["#F59E0B", "#45D8FF", "#EF4444"],
    "stark_solutions_clue": ["#35FF6A", "#EF4444", "#45D8FF"],
    "rdj_vs_rdj_stakes": ["#A78BFA", "#FDE047", "#35FF6A"],
    "cta_debate_steve": ["#35FF6A", "#F59E0B", "#38BDF8"],
}


def sanitize_caption_word(word: str) -> str:
    """Strip stray leading/trailing hyphens and punctuation (keep ? for questions) and normalize key names."""
    cleaned = word.strip()
    cleaned = re.sub(r"^-+", "", cleaned)
    cleaned = re.sub(r"[-.,;!]+$", "", cleaned)
    cleaned = re.sub(r"^-+", "", cleaned)
    upper = cleaned.upper()
    if upper in {"END-GAME", "ENDGAME"}:
        return "ENDGAME"
    if upper in {"BATTLE-WORLD", "BATTLEWORLD"}:
        return "BATTLEWORLD"
    if upper in {"JR", "JR."}:
        return "JR"
    return upper


def normalize_whisper_words(whisper_words: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Normalize Faster-Whisper quirks ('pack-in'/'pack -in' -> 'Back','in', stray hyphens, Endgame/Battleworld/Jr)."""
    expanded: list[dict[str, Any]] = []
    i = 0
    n = len(whisper_words)
    while i < n:
        w = whisper_words[i]
        raw = str(w.get("word", "")).strip()
        start = float(w.get("start", 0.0))
        end = float(w.get("end", start))
        low = raw.lower()

        # Single-token combined mishearings: "pack-in", "pack -in", "pack in", "pack-in-black"
        if re.fullmatch(r"pack\s*-?\s*in[.,;!]*", low):
            mid = round((start + end) * 0.5, 3)
            expanded.append({"word": "Back", "start": round(start, 3), "end": mid})
            expanded.append({"word": "in", "start": mid, "end": round(end, 3)})
            i += 1
            continue
        if re.fullmatch(r"pack\s*-?\s*in\s*-?\s*black[.,;!]*", low):
            t1 = round(start + (end - start) / 3.0, 3)
            t2 = round(start + 2.0 * (end - start) / 3.0, 3)
            expanded.append({"word": "Back", "start": round(start, 3), "end": t1})
            expanded.append({"word": "in", "start": t1, "end": t2})
            expanded.append({"word": "Black", "start": t2, "end": round(end, 3)})
            i += 1
            continue

        # Multi-token mishearing: "pack" followed by "-in" / "in" (e.g. ["pack", "-in", "-black"])
        if re.fullmatch(r"pack[-.,;!]*", low) and i + 1 < n:
            nxt_raw = str(whisper_words[i + 1].get("word", "")).strip()
            nxt_low = nxt_raw.lower()
            if re.fullmatch(r"-?in[.,;!]*", nxt_low):
                nxt_start = float(whisper_words[i + 1].get("start", end))
                nxt_end = float(whisper_words[i + 1].get("end", nxt_start))
                expanded.append({"word": "Back", "start": round(start, 3), "end": round(end, 3)})
                expanded.append({"word": "in", "start": round(nxt_start, 3), "end": round(nxt_end, 3)})
                i += 2
                if i < n:
                    after_raw = str(whisper_words[i].get("word", "")).strip()
                    if re.fullmatch(r"-?black[.,;!]*", after_raw.lower()):
                        a_start = float(whisper_words[i].get("start", nxt_end))
                        a_end = float(whisper_words[i].get("end", a_start))
                        expanded.append({"word": "Black", "start": round(a_start, 3), "end": round(a_end, 3)})
                        i += 1
                continue

        # Split compound "battle" + "world" -> "Battleworld"
        if re.fullmatch(r"battle[-.,;!]*", low) and i + 1 < n:
            nxt_raw = str(whisper_words[i + 1].get("word", "")).strip()
            nxt_m = re.fullmatch(r"world([?]?)[.,;!]*", nxt_raw.lower())
            if nxt_m:
                nxt_end = float(whisper_words[i + 1].get("end", end))
                suffix = nxt_m.group(1)
                expanded.append({"word": f"Battleworld{suffix}", "start": round(start, 3), "end": round(nxt_end, 3)})
                i += 2
                continue

        # Strip stray hyphenated "-in" / "-black" and normalize Endgame / Battleworld / Jr
        cleaned = re.sub(r"^-+", "", raw)
        cleaned = re.sub(r"[-.,;!]+$", "", cleaned)
        cleaned = re.sub(r"^-+", "", cleaned)
        q_suffix = "?" if cleaned.endswith("?") else ""
        base_low = cleaned.rstrip("?").lower()

        if base_low in {"end-game", "endgame"}:
            tok_out = f"Endgame{q_suffix}"
        elif base_low in {"battle-world", "battleworld"}:
            tok_out = f"Battleworld{q_suffix}"
        elif base_low in {"jr", "jr."}:
            tok_out = f"Jr{q_suffix}"
        elif base_low == "black" and expanded and expanded[-1]["word"].lower() == "in":
            tok_out = f"Black{q_suffix}"
        else:
            tok_out = cleaned

        if tok_out and _norm_tok(tok_out):
            expanded.append({"word": tok_out, "start": round(start, 3), "end": round(end, 3)})
        i += 1

    return expanded


def _norm_tok(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower())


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


def discover_raw_vo(search_dirs: list[Path] | None = None) -> Path:
    """Auto-discover ironman_vo_raw.wav/.mp3/.m4a with primary in remotion-engine/public/audio/doomsday_short_2/."""
    dirs = search_dirs or [IRONMAN_AUDIO_DIR, OUT_DIR, ASSETS_DIR]
    for directory in dirs:
        for ext in (".wav", ".mp3", ".m4a"):
            cand = directory / f"ironman_vo_raw{ext}"
            if cand.exists():
                return cand
    searched = ", ".join(str(d) for d in dirs)
    raise FileNotFoundError(
        f"Missing ironman_vo_raw.(wav|mp3|m4a) in [{searched}]"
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
    """Master VO via pipeline/audio_master.py DSP + 0.15s lead-in, 12f tail pad,
    48 kHz stereo PCM WAV, 2-pass loudnorm to -14.0 LUFS / -1.0 dBTP."""
    if not raw_vo.exists():
        raise FileNotFoundError(f"Missing raw voiceover: {raw_vo}")
    out_vo.parent.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix="ironman_vo_") as td:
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


def find_phrase_end_sec(
    whisper_words: list[dict[str, Any]],
    phrase_tokens: list[str],
    min_sec: float = 0.0,
) -> float | None:
    norms = [_norm_tok(w["word"]) for w in whisper_words]
    n_len = len(phrase_tokens)
    for i in range(len(norms) - n_len + 1):
        if whisper_words[i]["start"] < min_sec:
            continue
        if norms[i : i + n_len] == phrase_tokens:
            return float(whisper_words[i + n_len - 1]["end"])
    return None


def compute_beat_boundaries(
    whisper_words: list[dict[str, Any]],
    vo_dur_sec: float,
) -> tuple[dict[str, int], dict[str, tuple[int, int]], dict[str, int], float]:
    """Align the 6 word-locked beats + sub-cut cue frames; end exactly VO_last_word_end + 12f."""
    whisper_words = normalize_whisper_words(whisper_words)
    last_word_end = max((float(w["end"]) for w in whisper_words), default=max(1.0, vo_dur_sec - TAIL_HOLD_SEC))
    total_frames = max(180, int(round(last_word_end * FPS)) + TAIL_HOLD_FRAMES)
    total_sec = total_frames / FPS

    cut_frames: list[int] = [0]
    last_sec = 0.0

    for idx, (_scene_id, phrase, fallback_ratio) in enumerate(BEAT_ANCHOR_PHRASES):
        found_sec = find_phrase_start_sec(whisper_words, phrase, min_sec=last_sec + 0.4)
        if found_sec is None and len(phrase) > 1:
            found_sec = find_phrase_start_sec(whisper_words, phrase[:2], min_sec=last_sec + 0.5)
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

    b2_s, b2_e = scene_windows["spoiler_pod_crash"]
    doomsday_end_sec = find_phrase_end_sec(whisper_words, ["avengers", "doomsday"], min_sec=b2_s / FPS)
    doomsday_end_local = (
        max(36, min(b2_e - b2_s - 36, int(round(doomsday_end_sec * FPS)) - b2_s + 2))
        if doomsday_end_sec is not None
        else (b2_e - b2_s) // 2
    )

    b3_s, b3_e = scene_windows["tony_wakes_cockpit"]
    wakes_sec = find_phrase_start_sec(whisper_words, ["wakes", "up"], min_sec=b3_s / FPS)
    wakes_local = (
        max(24, min(b3_e - b3_s - 24, int(round(wakes_sec * FPS)) - b3_s))
        if wakes_sec is not None
        else (b3_e - b3_s) // 2
    )

    b5_s, b5_e = scene_windows["rdj_vs_rdj_stakes"]
    rdj_sec = find_phrase_start_sec(whisper_words, ["robert", "downey"], min_sec=b5_s / FPS)
    rdj_split_local = (
        max(36, min(b5_e - b5_s - 36, int(round(rdj_sec * FPS)) - b5_s))
        if rdj_sec is not None
        else (b5_e - b5_s) // 2
    )

    b6_s, b6_e = scene_windows["cta_debate_steve"]
    steve_sec = find_phrase_start_sec(whisper_words, ["steve", "rogers"], min_sec=b6_s / FPS)
    steve_tease_local = (
        max(45, min(b6_e - b6_s - 30, int(round(steve_sec * FPS)) - b6_s - 8))
        if steve_sec is not None
        else max(45, (b6_e - b6_s) - 60)
    )

    cues_local = {
        "doomsdayEndLocalFrame": doomsday_end_local,
        "wakesUpLocalFrame": wakes_local,
        "rdjSplitLocalFrame": rdj_split_local,
        "steveTeaseLocalFrame": steve_tease_local,
    }
    cta_start_sec = b6_s / FPS
    return beat_frames, scene_windows, cues_local, cta_start_sec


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
    whisper_words = normalize_whisper_words(whisper_words)
    if not whisper_words:
        raise ValueError("Whisper returned zero words")

    by_scene: dict[str, list[dict[str, Any]]] = {sid: [] for sid in SCENE_ORDER}
    for w in whisper_words:
        cleaned = sanitize_caption_word(w["word"])
        if not cleaned or not _norm_tok(cleaned):
            continue
        wf = int(round(float(w["start"]) * FPS))
        assigned = SCENE_ORDER[-1]
        for sid in SCENE_ORDER:
            sf, ef = scene_windows[sid]
            if wf < ef:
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
            take = remaining if remaining <= 4 else 3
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
    normalized_words = normalize_whisper_words(whisper_words)
    w_norms = [_norm_tok(w["word"]) for w in normalized_words if _norm_tok(w["word"])]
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
            if re.search(r"^-|[-.,;!]$", w):
                raise AssertionError(f"Stray punctuation or hyphen in caption word: {w!r}")
            if w in {"ENDGAME.", "END-GAME", "BATTLEWORLD.", "BATTLE-WORLD", "JR.", "JR-"}:
                raise AssertionError(f"Stray period/hyphen in key caption token: {w!r}")


def prepare_sfx_bank() -> dict[str, str]:
    """Copy word-locked CC0 SFX files into remotion-engine/public/audio/doomsday_short_2/sfx/."""
    IRONMAN_SFX_DIR.mkdir(parents=True, exist_ok=True)
    sources = {
        "hook_slam": PIPELINE_SFX_DIR / "impact" / "fs-177242-cinematic-impact.ogg",
        "glitch_cut": PIPELINE_SFX_DIR / "glitch" / "kenney-interface-glitch-002.ogg",
        "pod_streak": PIPELINE_SFX_DIR / "cinematic" / "_synth_podracer_pass.wav",
        "cockpit_ignite": PIPELINE_SFX_DIR / "cinematic" / "_synth_mask_seal.wav",
        "mind_wipe_reject": PIPELINE_SFX_DIR / "impact" / "fs-222517-dramatic-hit.ogg",
        "split_clash": PIPELINE_SFX_DIR / "impact" / "kenney-sci-lowfrequency-explosion-000.ogg",
        "verdict_hit": PIPELINE_SFX_DIR / "cinematic" / "_synth_act_swell_dark.wav",
        "swoosh_cut": PIPELINE_SFX_DIR / "whoosh" / "fs-264777-swoosh.ogg",
    }
    rel_map: dict[str, str] = {}
    for key, src in sources.items():
        if not src.exists():
            raise FileNotFoundError(f"Missing SFX asset: {src}")
        dst = IRONMAN_SFX_DIR / src.name
        shutil.copy2(src, dst)
        rel_map[key] = f"audio/doomsday_short_2/sfx/{src.name}"
    return rel_map


def synthesize_and_shape_bgm(
    out_bgm: Path,
    total_sec: float,
    pod_crash_sec: float,
    rdj_clash_sec: float,
    cta_start_sec: float,
) -> None:
    """Synthesize dark cinematic tension BGM (48 kHz stereo) ducked right before the final CTA beat."""
    raw_bgm = OUT_DIR / "_tmp_ironman_bgm_raw.wav"
    render_script = ROOT / "remotion-engine" / "render_anidoodle_bgm.mjs"
    _run([
        "node",
        str(render_script),
        "--style",
        "cinematic",
        "--duration",
        f"{total_sec + 0.5:.2f}",
        "--seed",
        "1042",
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
        (pod_crash_sec, 0.22, 0.62),
        (rdj_clash_sec, 0.24, 0.72),
        (max(0.5, cta_start_sec - 0.12), 0.34, 0.90),  # sharp dip right before final CTA beat
    ]:
        env *= 1.0 - depth * np.exp(-0.5 * ((t - center) / width) ** 2)

    fade_out = np.clip((total_sec - t) / 0.38, 0.0, 1.0)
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
    print(f"Discovered raw VO: {raw_vo}")
    vo_dur = master_voiceover(raw_vo, MASTER_VO_PATH)
    vo_lufs, vo_peak = measure_ebur128(MASTER_VO_PATH)
    print(f"Mastered VO: {MASTER_VO_PATH} ({vo_dur:.2f}s | {vo_lufs:.1f} LUFS | {vo_peak:.1f} dBFS)")

    whisper_words = normalize_whisper_words(run_whisper_cpu_int8(MASTER_VO_PATH))
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    OUT_WHISPER_PATH.write_text(json.dumps(whisper_words, indent=2) + "\n", encoding="utf-8")
    print(f"Whisper CPU int8 words: {len(whisper_words)} -> {OUT_WHISPER_PATH}")

    beat_frames, scene_windows, cues_local, cta_start_sec = compute_beat_boundaries(whisper_words, vo_dur)
    captions_out = build_captions_from_whisper(whisper_words, scene_windows)
    assert_full_whisper_coverage(whisper_words, captions_out)

    total_frames = sum(beat_frames[sid] for sid in SCENE_ORDER)
    total_sec = total_frames / FPS

    b2_s, _ = scene_windows["spoiler_pod_crash"]
    b3_s, _ = scene_windows["tony_wakes_cockpit"]
    b4_s, b4_e = scene_windows["stark_solutions_clue"]
    b5_s, _ = scene_windows["rdj_vs_rdj_stakes"]
    b6_s, _ = scene_windows["cta_debate_steve"]

    pod_crash_sec = (b2_s + cues_local["doomsdayEndLocalFrame"]) / FPS
    rdj_clash_sec = (b5_s + cues_local["rdjSplitLocalFrame"]) / FPS

    synthesize_and_shape_bgm(MASTER_BGM_PATH, total_sec, pod_crash_sec, rdj_clash_sec, cta_start_sec)
    bgm_lufs, bgm_peak = measure_ebur128(MASTER_BGM_PATH)
    print(f"Shaped BGM: {MASTER_BGM_PATH} ({total_sec:.2f}s | {bgm_lufs:.1f} LUFS | {bgm_peak:.1f} dBFS)")

    sfx = prepare_sfx_bank()
    sfx_cues = [
        {"src": sfx["hook_slam"], "startFrame": 0, "volume": 0.46},
        {"src": sfx["glitch_cut"], "startFrame": b2_s + cues_local["doomsdayEndLocalFrame"], "volume": 0.44},
        {"src": sfx["pod_streak"], "startFrame": b2_s + cues_local["doomsdayEndLocalFrame"] + 8, "volume": 0.40},
        {"src": sfx["cockpit_ignite"], "startFrame": b3_s + cues_local["wakesUpLocalFrame"], "volume": 0.44},
        {"src": sfx["mind_wipe_reject"], "startFrame": b4_s + max(24, (b4_e - b4_s) // 2), "volume": 0.42},
        {"src": sfx["split_clash"], "startFrame": b5_s + cues_local["rdjSplitLocalFrame"], "volume": 0.48},
        {"src": sfx["verdict_hit"], "startFrame": b6_s, "volume": 0.36},
        {"src": sfx["swoosh_cut"], "startFrame": b6_s + cues_local["steveTeaseLocalFrame"], "volume": 0.38},
    ]

    bgm_duck_frame = max(0, b6_s - 4)

    props = {
        "fps": FPS,
        "includeEndCard": False,
        "chapterBadge": "STARK SOLUTIONS",
        "watermark": {"text": get_brand_watermark(), "opacity": 0.34, "y": 148},
        "audioSrc": "audio/doomsday_short_2/ironman_vo_master.wav",
        "bgmSrc": "audio/doomsday_short_2/ironman_bgm.wav",
        "bgmVolume": 0.16,
        "bgmDuckFrame": bgm_duck_frame,
        "doomsdayEndLocalFrame": cues_local["doomsdayEndLocalFrame"],
        "wakesUpLocalFrame": cues_local["wakesUpLocalFrame"],
        "rdjSplitLocalFrame": cues_local["rdjSplitLocalFrame"],
        "steveTeaseLocalFrame": cues_local["steveTeaseLocalFrame"],
        "sfxCues": sfx_cues,
        "beatFrames": beat_frames,
        "captions": captions_out,
        "ctaHeadline": "PART 3 NEXT",
        "ctaSubtitle": "HOW STEVE CAUSED DOOMSDAY",
        "ctaAccentColor": "#38BDF8",
    }
    OUT_PROPS_PATH.write_text(json.dumps(props, indent=2) + "\n", encoding="utf-8")
    print(f"Synced Props -> {OUT_PROPS_PATH} | Total: {total_frames}f ({total_sec:.2f}s) | bgmDuckFrame={bgm_duck_frame}")
    print("Beat Frames:", json.dumps(beat_frames))


if __name__ == "__main__":
    main()
