"""Shared reusable core for Refined Comic-Noir & Puppet Short audio/Whisper/caption sync.

Provides safe VO discovery, 48 kHz stereo mastering (-14.0 LUFS / -1.0 dBTP, 0.15s lead-in,
75-80 Hz HPF, gentle 1.8:1 compression), CPU int8 Faster-Whisper transcription emitting
viseme-ready ``spokenWords``, movie noun normalization, 100%-coverage verified caption chunking,
J-cut SFX pre-laps, clean post-speech tail framing, and atomic UTF-8 (no BOM) JSON writes.
"""
from __future__ import annotations

import difflib
import json
import os
import re
import subprocess
import tempfile
from pathlib import Path
from typing import Any, Mapping, Sequence

import numpy as np

from pipeline import audio_master

SR = 48000
DEFAULT_FPS = 30
CAPTION_Y_MIN = 1320
CAPTION_Y_MAX = 1410
DEFAULT_CAPTION_Y = 1360
DEFAULT_PRELAP_FRAMES = 5
DEFAULT_TAIL_FRAMES = 12
TAIL_MIN_FRAMES = 10
TAIL_MAX_FRAMES = 15

AUDIO_EXTENSIONS = (".wav", ".mp3", ".m4a", ".flac", ".ogg")
DEFAULT_RAW_GLOBS = ("*_vo_raw.wav", "*_vo_raw.mp3", "*_vo_raw.m4a", "*_vo_raw.*", "*.wav", "*.mp3", "*.m4a")

DEFAULT_MOVIE_NOUN_REPLACEMENTS: dict[str, str] = {
    "endgame": "Endgame",
    "end-game": "Endgame",
    "battleworld": "Battleworld",
    "battle-world": "Battleworld",
    "jr": "Jr",
    "jr.": "Jr",
    "doomsday": "Doomsday",
    "mjolnir": "Mjolnir",
    "latveria": "Latveria",
    "nomad": "Nomad",
}

DEFAULT_ACCENT_COLORS = ("#FFAE42", "#38E8FF", "#2EE59D", "#FF3355")

JCUT_ELIGIBLE_KEYWORDS = (
    "riser",
    "whoosh",
    "swoosh",
    "impact",
    "hit",
    "slam",
    "glitch",
    "cut",
    "transition",
    "swell",
    "sting",
)


def _norm_tok(text: str) -> str:
    return re.sub(r"[^a-z0-9]", "", text.lower())


def _run_cmd(cmd: Sequence[str]) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        list(cmd),
        check=True,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )


def discover_raw_vo(
    audio_dir: Path | str,
    preferred_globs: Sequence[str] | None = None,
) -> Path:
    """Auto-discover raw voiceover ``*_vo_raw.*`` inside ``audio_dir`` safely."""
    base = Path(audio_dir)
    if not base.exists() or not base.is_dir():
        raise FileNotFoundError(f"Audio directory not found: {base}")

    patterns = tuple(preferred_globs) if preferred_globs else DEFAULT_RAW_GLOBS
    for pattern in patterns:
        matches = sorted(
            p
            for p in base.glob(pattern)
            if p.is_file()
            and p.suffix.lower() in AUDIO_EXTENSIONS
            and not p.stem.lower().endswith("_vo_master")
            and not p.stem.lower().endswith("_bgm")
            and "master" not in p.stem.lower()
        )
        if matches:
            return matches[0]

    raise FileNotFoundError(
        f"No raw voiceover matching {patterns!r} found in {base}"
    )


def _probe_duration(path: Path) -> float:
    out = _run_cmd([
        "ffprobe",
        "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        str(path),
    ]).stdout.strip()
    return float(out)


def master_short_vo(
    raw_path: Path | str,
    out_wav: Path | str,
    lead_in_sec: float = 0.15,
    hpf_hz: float = 78.0,
    target_lufs: float = -14.0,
    true_peak: float = -1.0,
) -> float:
    """Master raw VO for 9:16 Shorts:
    - Prepends ``lead_in_sec`` silence (default ``0.15s``) so the first syllable is never clipped.
    - Applies ``75-80 Hz`` high-pass filter.
    - Applies gentle ``1.8:1`` downward RMS compression.
    - Two-pass EBU R128 loudness normalization to ``-14.0 LUFS / -1.0 dBTP``, 48 kHz stereo ``pcm_s16le``.
    Returns mastered duration in seconds.
    """
    src = Path(raw_path)
    dst = Path(out_wav)
    if not src.exists():
        raise FileNotFoundError(f"Missing raw voiceover file: {src}")

    safe_lead_ms = max(0, int(round(max(0.0, lead_in_sec) * 1000)))
    safe_hpf = max(75.0, min(80.0, float(hpf_hz))) if 75.0 <= float(hpf_hz) <= 80.0 else max(20.0, float(hpf_hz))
    dst.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix="short_vo_core_") as td:
        tmp_dir = Path(td)
        raw_stereo = audio_master.decode_audio_stereo_memmap(src, tmp_dir / "raw.f32le", SR)
        hp_stereo = audio_master._create_memmap(tmp_dir / "hp.f32le", raw_stereo.shape, dtype=np.float32)
        try:
            audio_master.highpass_dialogue(raw_stereo, cutoff_hz=safe_hpf, sr=SR, out=hp_stereo)
            hp_wav = tmp_dir / "hp.wav"
            audio_master.write_wav_float32_as_16(hp_wav, np.asarray(hp_stereo), SR)
        finally:
            audio_master._close_memmaps([raw_stereo, hp_stereo])

        pre_wav = tmp_dir / "pre.wav"
        pre_af = (
            "acompressor=threshold=-20dB:ratio=1.8:attack=12:release=120:makeup=1.5,"
            f"adelay={safe_lead_ms}|{safe_lead_ms},"
            "aresample=48000,aformat=channel_layouts=stereo"
        )
        _run_cmd([
            "ffmpeg", "-y", "-i", str(hp_wav), "-af", pre_af,
            "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(pre_wav),
        ])

        p1 = subprocess.run(
            [
                "ffmpeg", "-y", "-i", str(pre_wav),
                "-af", f"loudnorm=I={target_lufs:.1f}:TP={true_peak:.1f}:LRA=7:print_format=json",
                "-f", "null", "-",
            ],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            check=True,
        )
        match = re.search(r"\{[\s\S]*?\}", p1.stderr)
        if not match:
            raise RuntimeError(f"Failed to parse loudnorm pass-1 JSON:\n{p1.stderr}")
        stats = json.loads(match.group(0))

        pass2_af = (
            f"loudnorm=I={target_lufs:.1f}:TP={true_peak:.1f}:LRA=7:linear=true:"
            f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
            f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
            f"offset={stats['target_offset']}"
        )
        _run_cmd([
            "ffmpeg", "-y", "-i", str(pre_wav), "-af", pass2_af,
            "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(dst),
        ])

    return _probe_duration(dst)


def transcribe_words_cpu(
    audio_path: Path | str,
    model_name: str = "base.en",
    fps: int = DEFAULT_FPS,
) -> list[dict[str, Any]]:
    """Run Faster-Whisper strictly on CPU ``int8`` and emit ``spokenWords`` ready for ``getActiveViseme``."""
    from faster_whisper import WhisperModel  # type: ignore

    src = Path(audio_path)
    if not src.exists():
        raise FileNotFoundError(f"Audio file not found for transcription: {src}")

    pcm = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(src),
        "-f", "f32le", "-ac", "1", "-ar", "16000", "pipe:1",
    ])
    audio_np = np.frombuffer(pcm, dtype=np.float32).copy()
    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    segments_gen, _ = model.transcribe(audio_np, word_timestamps=True)

    safe_fps = max(1, int(fps))
    words: list[dict[str, Any]] = []
    for seg in segments_gen:
        for w in getattr(seg, "words", None) or []:
            tok = str(w.word).strip()
            if not tok or not _norm_tok(tok):
                continue
            start_s = round(float(w.start), 3)
            end_s = round(max(start_s, float(w.end)), 3)
            start_f = int(round(start_s * safe_fps))
            end_f = max(start_f + 1, int(round(end_s * safe_fps)))
            words.append({
                "word": tok,
                "start": start_s,
                "end": end_s,
                "startFrame": start_f,
                "endFrame": end_f,
            })
    return words


def sanitize_caption_text(text: str) -> str:
    """Strip stray leading hyphens and trailing ``.,;!`` while preserving ``?``."""
    cleaned = str(text).strip()
    cleaned = re.sub(r"^-+", "", cleaned)
    cleaned = re.sub(r"[-.,;!]+$", "", cleaned)
    cleaned = re.sub(r"^-+", "", cleaned)
    # Also strip trailing .,;! inside multi-word strings just before whitespace
    cleaned = re.sub(r"[.,;!]+(?=\s|$)", "", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned


def normalize_movie_nouns(
    words: Sequence[Mapping[str, Any]],
    custom_replacements: Mapping[str, str] | None = None,
) -> list[dict[str, Any]]:
    """Normalize common comic/movie ASR errors (``Endgame``, ``Battleworld``, ``Jr``,
    ``Back in Black``) plus optional ``custom_replacements`` while preserving timestamps."""
    table = dict(DEFAULT_MOVIE_NOUN_REPLACEMENTS)
    if custom_replacements:
        for k, v in custom_replacements.items():
            table[str(k).strip().lower()] = str(v).strip()

    out: list[dict[str, Any]] = []
    n = len(words)
    i = 0

    def _emit(tok: str, start_s: float, end_s: float, start_f: Any = None, end_f: Any = None) -> None:
        item: dict[str, Any] = {
            "word": tok,
            "start": round(start_s, 3),
            "end": round(max(start_s, end_s), 3),
        }
        if start_f is not None:
            item["startFrame"] = int(start_f)
        if end_f is not None:
            item["endFrame"] = int(end_f)
        out.append(item)

    while i < n:
        w = words[i]
        raw = str(w.get("word", "")).strip()
        start_s = float(w.get("start", 0.0))
        end_s = float(w.get("end", start_s))
        start_f = w.get("startFrame")
        end_f = w.get("endFrame")
        low = raw.lower()

        if re.fullmatch(r"pack\s*-?\s*in\s*-?\s*black[.,;!]*", low):
            t1 = start_s + (end_s - start_s) / 3.0
            t2 = start_s + 2.0 * (end_s - start_s) / 3.0
            _emit("Back", start_s, t1)
            _emit("in", t1, t2)
            _emit("Black", t2, end_s)
            i += 1
            continue

        if re.fullmatch(r"pack\s*-?\s*in[.,;!]*", low):
            mid = (start_s + end_s) * 0.5
            _emit("Back", start_s, mid)
            _emit("in", mid, end_s)
            i += 1
            continue

        if re.fullmatch(r"pack[-.,;!]*", low) and i + 1 < n:
            nxt_raw = str(words[i + 1].get("word", "")).strip()
            if re.fullmatch(r"-?in[.,;!]*", nxt_raw.lower()):
                nxt_s = float(words[i + 1].get("start", end_s))
                nxt_e = float(words[i + 1].get("end", nxt_s))
                _emit("Back", start_s, end_s, start_f, end_f)
                _emit("in", nxt_s, nxt_e, words[i + 1].get("startFrame"), words[i + 1].get("endFrame"))
                i += 2
                if i < n and re.fullmatch(r"-?black[.,;!]*", str(words[i].get("word", "")).strip().lower()):
                    a_s = float(words[i].get("start", nxt_e))
                    a_e = float(words[i].get("end", a_s))
                    _emit("Black", a_s, a_e, words[i].get("startFrame"), words[i].get("endFrame"))
                    i += 1
                continue

        if re.fullmatch(r"battle[-.,;!]*", low) and i + 1 < n:
            nxt_raw = str(words[i + 1].get("word", "")).strip()
            nxt_m = re.fullmatch(r"world([?]?)[.,;!]*", nxt_raw.lower())
            if nxt_m:
                nxt_e = float(words[i + 1].get("end", end_s))
                suffix = nxt_m.group(1)
                _emit(f"Battleworld{suffix}", start_s, nxt_e, start_f, words[i + 1].get("endFrame"))
                i += 2
                continue

        cleaned = sanitize_caption_text(raw)
        if not cleaned or not _norm_tok(cleaned):
            i += 1
            continue

        q_suffix = "?" if cleaned.endswith("?") else ""
        base_key = cleaned.rstrip("?").lower()
        if base_key in table:
            tok_out = f"{table[base_key]}{q_suffix}"
        elif base_key == "black" and out and out[-1]["word"].lower() == "in":
            tok_out = f"Black{q_suffix}"
        else:
            tok_out = cleaned

        _emit(tok_out, start_s, end_s, start_f, end_f)
        i += 1

    return out


def build_verified_captions(
    words: Sequence[Mapping[str, Any]],
    beat_frames: Mapping[str, int] | Sequence[int],
    fps: int = DEFAULT_FPS,
    caption_y: int = DEFAULT_CAPTION_Y,
) -> list[dict[str, Any]]:
    """Group spoken words into 1-4 word uppercase caption chunks inside ``y = 1320..1410``
    and assert 100% spoken-word coverage (raises ``ValueError`` on any mismatch)."""
    if not (CAPTION_Y_MIN <= int(caption_y) <= CAPTION_Y_MAX):
        raise ValueError(
            f"caption_y={caption_y} outside safe range [{CAPTION_Y_MIN}, {CAPTION_Y_MAX}]"
        )
    if not words:
        raise ValueError("Cannot build captions from empty word list")

    safe_fps = max(1, int(fps))
    if isinstance(beat_frames, Mapping):
        total_frames = sum(int(v) for v in beat_frames.values() if int(v) > 0)
    else:
        total_frames = sum(int(v) for v in beat_frames if int(v) > 0)
    if total_frames <= 0:
        raise ValueError("beat_frames must sum to a positive frame count")

    # Build sanitized spoken word items
    items: list[dict[str, Any]] = []
    for w in words:
        cleaned = sanitize_caption_text(str(w.get("word", ""))).upper()
        if not cleaned or not _norm_tok(cleaned):
            continue
        sf = int(w["startFrame"]) if "startFrame" in w else int(round(float(w.get("start", 0.0)) * safe_fps))
        ef = int(w["endFrame"]) if "endFrame" in w else max(sf + 1, int(round(float(w.get("end", 0.0)) * safe_fps)))
        items.append({"word": cleaned, "startFrame": sf, "endFrame": ef})

    if not items:
        raise ValueError("All words were empty after sanitization")

    captions: list[dict[str, Any]] = []
    idx = 0
    chunk_idx = 0
    prev_end = 0
    while idx < len(items):
        remaining = len(items) - idx
        take = remaining if remaining <= 4 else 3
        group = items[idx : idx + take]
        idx += take

        c_start = max(prev_end, min(total_frames - 1, group[0]["startFrame"]))
        c_end_raw = group[-1]["endFrame"] + 3
        next_start = items[idx]["startFrame"] if idx < len(items) else total_frames
        c_end = max(c_start + 1, min(total_frames, max(c_end_raw, next_start)))
        prev_end = c_end

        chunk_words = [g["word"] for g in group]
        # Accent longest token in chunk
        accent_i = max(range(len(chunk_words)), key=lambda j: len(_norm_tok(chunk_words[j])))
        captions.append({
            "startFrame": c_start,
            "endFrame": c_end,
            "words": chunk_words,
            "accentWordIndex": accent_i,
            "accentColor": DEFAULT_ACCENT_COLORS[chunk_idx % len(DEFAULT_ACCENT_COLORS)],
            "y": int(caption_y),
        })
        chunk_idx += 1

    # Strict 100% spoken-word coverage verification
    src_norms = [_norm_tok(str(w.get("word", ""))) for w in words if _norm_tok(str(w.get("word", "")))]
    cap_norms = [_norm_tok(tok) for cap in captions for tok in cap["words"] if _norm_tok(tok)]
    if src_norms != cap_norms:
        diff = "\n".join(difflib.unified_diff(src_norms, cap_norms, fromfile="words", tofile="captions", lineterm=""))
        raise ValueError(f"Caption coverage mismatch — dropped or altered spoken words:\n{diff}")

    for cap in captions:
        if not (1 <= len(cap["words"]) <= 4):
            raise ValueError(f"Caption chunk word count out of 1..4 range: {cap['words']}")
        for tok in cap["words"]:
            if re.search(r"^-|[-.,;!]$", tok):
                raise ValueError(f"Stray punctuation remained in caption token: {tok!r}")

    return captions


def apply_jcut_sfx_prelap(
    sfx_cues: Sequence[Mapping[str, Any]],
    prelap_frames: int = DEFAULT_PRELAP_FRAMES,
) -> list[dict[str, Any]]:
    """Shift eligible beat-transition riser/impact/whoosh SFX cues earlier by ``prelap_frames``
    (typically ``4-6f``), clamped strictly to ``>= 0``."""
    safe_prelap = max(0, int(prelap_frames))
    adjusted: list[dict[str, Any]] = []
    for cue in sfx_cues:
        item = dict(cue)
        src = str(item.get("src", "")).lower()
        tag = str(item.get("kind", "") or item.get("tag", "")).lower()
        explicit = item.get("jcut")
        eligible = (
            bool(explicit)
            if explicit is not None
            else any(kw in src or kw in tag for kw in JCUT_ELIGIBLE_KEYWORDS)
        )
        start_f = int(item.get("startFrame", 0))
        if eligible and start_f > 0:
            item["startFrame"] = max(0, start_f - safe_prelap)
        else:
            item["startFrame"] = max(0, start_f)
        adjusted.append(item)
    return adjusted


def compute_clean_tail_frames(
    last_word_end_frame: int,
    tail_frames: int = DEFAULT_TAIL_FRAMES,
) -> int:
    """Return total duration frames preserving a clean ``10-15f`` post-speech tail."""
    if not (TAIL_MIN_FRAMES <= int(tail_frames) <= TAIL_MAX_FRAMES):
        raise ValueError(
            f"tail_frames={tail_frames} must be within [{TAIL_MIN_FRAMES}, {TAIL_MAX_FRAMES}]"
        )
    return max(0, int(last_word_end_frame)) + int(tail_frames)


def word_to_viseme_sequence(raw_word: str) -> list[str]:
    """Map a spoken word into Preston Blair / Rhubarb 9-shape visemes (X, A-H)
    matching ``classifyPhonemeCluster`` in ``noirShotKit.tsx``."""
    clean = re.sub(r"[^a-z]", "", str(raw_word).lower())
    if not clean:
        return ["X"]

    shapes: list[str] = []
    i = 0
    while i < len(clean):
        two = clean[i : i + 2]
        ch = clean[i]
        if two == "th":
            v = "H"
            i += 2
        elif two in ("oo", "ou", "ow"):
            v = "F"
            i += 2
        elif two in ("ee", "ea", "ie"):
            v = "C"
            i += 2
        elif two in ("ah", "au", "aw"):
            v = "D"
            i += 2
        elif two in ("ch", "sh"):
            v = "B"
            i += 2
        else:
            i += 1
            if ch in ("m", "b", "p"):
                v = "A"
            elif ch in ("f", "v"):
                v = "G"
            elif ch == "l":
                v = "H"
            elif ch == "o":
                v = "E"
            elif ch in ("u", "w"):
                v = "F"
            elif ch == "a":
                v = "D"
            elif ch == "e":
                v = "C"
            else:
                v = "B"

        if not shapes or shapes[-1] != v:
            shapes.append(v)

    return shapes if shapes else ["B"]


def build_viseme_timeline(
    words: Sequence[Mapping[str, Any]],
    fps: int = DEFAULT_FPS,
    lead_frames: int = 1,
    min_hold_frames: int = 2,
) -> list[dict[str, Any]]:
    """Pre-bake sorted, non-overlapping 9-shape viseme spans for O(log N) lookup in Remotion.

    Each entry has ``{"viseme": "D", "startFrame": 12, "endFrame": 15}``.
    Applies ``lead_frames`` anticipation (default 1f) and enforces ``min_hold_frames`` (>= 2f
    whenever span duration permits).
    """
    if not words:
        return []

    safe_fps = max(1, int(fps))
    safe_lead = max(0, int(lead_frames))
    min_hold = max(1, int(min_hold_frames))

    normalized: list[tuple[int, int, str]] = []
    for w in words:
        tok = str(w.get("word", "")).strip()
        if not tok:
            continue
        raw_sf = int(w["startFrame"]) if "startFrame" in w else int(round(float(w.get("start", 0.0)) * safe_fps))
        raw_ef = (
            int(w["endFrame"])
            if "endFrame" in w
            else max(raw_sf + 1, int(round(float(w.get("end", 0.0)) * safe_fps)))
        )
        sf = max(0, raw_sf - safe_lead)
        ef = max(sf + 1, raw_ef - safe_lead)
        normalized.append((sf, ef, tok))

    normalized.sort(key=lambda item: (item[0], item[1]))

    spans: list[dict[str, Any]] = []
    prev_end = 0
    for sf, ef, tok in normalized:
        start_f = max(prev_end, sf)
        if ef <= start_f:
            continue
        total = ef - start_f
        raw_shapes = word_to_viseme_sequence(tok)
        max_slots = max(1, total // min_hold)
        if len(raw_shapes) <= max_slots:
            chosen = raw_shapes
        else:
            chosen = [
                raw_shapes[min(len(raw_shapes) - 1, (k * len(raw_shapes)) // max_slots)]
                for k in range(max_slots)
            ]

        base_dur = total // len(chosen)
        rem = total - base_dur * len(chosen)
        cursor = start_f
        for k, vis in enumerate(chosen):
            dur = base_dur + (1 if k < rem else 0)
            spans.append({
                "viseme": vis,
                "startFrame": cursor,
                "endFrame": cursor + dur,
            })
            cursor += dur
        prev_end = cursor

    return spans


def write_json_utf8_no_bom(path: Path | str, payload: Any) -> Path:
    """Atomically write JSON strictly as UTF-8 without BOM (safe for Windows PowerShell 5.1)."""
    dst = Path(path)
    dst.parent.mkdir(parents=True, exist_ok=True)
    serialized = json.dumps(payload, indent=2, ensure_ascii=False) + "\n"
    raw_bytes = serialized.encode("utf-8")

    fd, tmp_name = tempfile.mkstemp(prefix=f".{dst.stem}_", suffix=".tmp", dir=str(dst.parent))
    tmp_path = Path(tmp_name)
    try:
        with os.fdopen(fd, "wb") as fh:
            fh.write(raw_bytes)
            fh.flush()
            os.fsync(fh.fileno())
        os.replace(str(tmp_path), str(dst))
    except BaseException:
        tmp_path.unlink(missing_ok=True)
        raise
    return dst
