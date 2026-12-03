"""Stage 1b: Ground-truth script alignment + 48kHz stereo VO master concatenation.

Parses script/vader_case_study_voiceover_v4.txt into 6 acts, strips expression tags
([mysterious], [somber], [pause], [sigh], etc.) while preserving per-line emotion
metadata, stitches the 6 VO audio parts with 0.85s inter-act gaps into
output/vader_case_study/vader_vo_master.wav, runs faster-whisper per act, and aligns
ASR word timestamps onto 100% verbatim script words via difflib.SequenceMatcher.
"""
from __future__ import annotations

import difflib
import json
import re
import subprocess
import wave
from pathlib import Path
from typing import Any

import numpy as np
from faster_whisper import WhisperModel

SR_MASTER = 48000
SR_WHISPER = 16000
ACT_GAP_S = 0.85

STUDIO_ROOT = Path(__file__).resolve().parent.parent
SCRIPT_PATH = STUDIO_ROOT / "script" / "vader_case_study_voiceover_v4.txt"
ASSETS_DIR = STUDIO_ROOT / "assets"
VO_PARTS_DIR = ASSETS_DIR / "vo_parts"
WORK_DIR = STUDIO_ROOT / "output" / "vader_case_study"

ACT_KEYS = [
    ("01_cold_open", "COLD OPEN"),
    ("02_act_1", "ACT 1: THE PROPERTY TAG"),
    ("03_act_2", "ACT 2: THE GROOMING TRAP"),
    ("04_act_3", "ACT 3: THE PROPHECY OF GRIEF"),
    ("05_act_4", "ACT 4: THE MIRROR ON MUSTAFAR"),
    ("06_climax", "CLIMAX & PAYOFF: THE LIVING COFFIN"),
]

TAG_RE = re.compile(r"\[([a-zA-Z0-9_-]+)\]")
NON_PAUSE_EMOTIONS = {"mysterious", "serious", "somber", "quiet", "warm", "tense", "intense"}


def parse_script_sections(path: Path) -> list[dict[str, Any]]:
    raw = path.read_text(encoding="utf-8")
    sections: list[dict[str, Any]] = []
    cur: dict[str, Any] | None = None
    sent_counter = 0

    for line in raw.splitlines():
        s = line.strip()
        if not s:
            continue
        if s.startswith("===") and s.endswith("==="):
            header = s.strip("=").strip()
            idx = len(sections)
            act_id = ACT_KEYS[idx][0] if idx < len(ACT_KEYS) else f"0{idx + 1}_act"
            cur = {
                "act": act_id,
                "header": header,
                "lastEmotion": "serious",
                "lines": [],
            }
            sections.append(cur)
            continue

        if cur is None:
            continue

        tags = [t.lower() for t in TAG_RE.findall(s)]
        emotion = cur["lastEmotion"]
        for t in tags:
            if t in NON_PAUSE_EMOTIONS:
                emotion = t
            elif t == "sigh" and emotion == cur["lastEmotion"]:
                emotion = "somber"
        cur["lastEmotion"] = emotion

        clean_text = TAG_RE.sub("", s)
        clean_text = re.sub(r"\s+", " ", clean_text).strip()
        if not clean_text:
            continue

        sent_counter += 1
        words = [w for w in clean_text.split(" ") if w]
        cur["lines"].append({
            "sentenceId": f"s_{sent_counter:03d}",
            "emotion": emotion,
            "text": clean_text,
            "words": words,
        })

    return sections


def resolve_vo_files() -> list[Path]:
    exts = {".mp3", ".wav", ".ogg", ".m4a", ".flac"}
    if VO_PARTS_DIR.exists():
        found: list[Path] = []
        for prefix, _ in ACT_KEYS:
            matches = sorted(p for p in VO_PARTS_DIR.iterdir() if p.is_file() and p.suffix.lower() in exts and p.stem.startswith(prefix))
            if matches:
                found.append(matches[0])
        if len(found) == len(ACT_KEYS):
            return found
        all_parts = sorted(p for p in VO_PARTS_DIR.iterdir() if p.is_file() and p.suffix.lower() in exts)
        if len(all_parts) >= len(ACT_KEYS):
            return all_parts[: len(ACT_KEYS)]

    fallback = [ASSETS_DIR / f"part {i}.mp3" for i in range(1, 7)]
    if all(p.exists() for p in fallback):
        return fallback
    raise FileNotFoundError(f"Could not find 6 VO audio parts in {VO_PARTS_DIR} or {ASSETS_DIR}/part 1..6.mp3")


def decode_audio(path: Path, sr: int, channels: int) -> np.ndarray:
    raw = subprocess.check_output(
        [
            "ffmpeg", "-v", "error", "-i", str(path),
            "-vn", "-ac", str(channels), "-ar", str(sr), "-f", "f32le", "-",
        ]
    )
    arr = np.frombuffer(raw, dtype=np.float32).copy()
    if channels == 1:
        return arr
    n = len(arr) // channels
    return arr[: n * channels].reshape(n, channels)


def write_wav_stereo_16(path: Path, stereo: np.ndarray, sr: int = SR_MASTER) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    pcm16 = (np.clip(stereo, -0.99, 0.99) * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm16.tobytes())


def tokenize_for_alignment(word: str) -> list[str]:
    """Split hyphenated/numbered script tokens only inside alignment keys so spans cover sub-words."""
    cleaned = re.sub(r"[^a-z0-9-]", "", word.lower())
    parts = [p for p in cleaned.split("-") if p]
    if not parts:
        fallback = re.sub(r"[^a-z0-9]", "", word.lower())
        return [fallback] if fallback else [word.lower()]
    return parts


def align_section_words(
    section: dict[str, Any],
    asr_words: list[dict[str, Any]],
    act_start_s: float,
    act_dur_s: float,
) -> list[dict[str, Any]]:
    # Flatten verbatim GT tokens
    gt_items: list[dict[str, Any]] = []
    for line in section["lines"]:
        for w in line["words"]:
            gt_items.append({
                "word": w,
                "act": section["act"],
                "emotion": line["emotion"],
                "sentenceId": line["sentenceId"],
            })

    if not gt_items:
        return []

    # Build expanded alignment keys for both GT and ASR
    gt_keys: list[str] = []
    gt_owner: list[int] = []
    for idx, item in enumerate(gt_items):
        for part in tokenize_for_alignment(item["word"]):
            gt_keys.append(part)
            gt_owner.append(idx)

    asr_keys: list[str] = []
    asr_spans: list[tuple[float, float]] = []
    for aw in asr_words:
        parts = tokenize_for_alignment(aw["word"])
        t0, t1 = float(aw["start"]), float(aw["end"])
        span = max(0.02, t1 - t0)
        for p_i, part in enumerate(parts):
            f0 = t0 + span * (p_i / len(parts))
            f1 = t0 + span * ((p_i + 1) / len(parts))
            asr_keys.append(part)
            asr_spans.append((f0, f1))

    key_times: list[tuple[float, float] | None] = [None] * len(gt_keys)

    if asr_keys:
        sm = difflib.SequenceMatcher(None, gt_keys, asr_keys, autojunk=False)
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == "equal":
                for k in range(i2 - i1):
                    key_times[i1 + k] = asr_spans[j1 + k]
            elif tag == "replace" and i2 > i1 and j2 > j1:
                win_start = asr_spans[j1][0]
                win_end = max(win_start + 0.04, asr_spans[j2 - 1][1])
                count = i2 - i1
                for k in range(count):
                    a = win_start + (win_end - win_start) * (k / count)
                    b = win_start + (win_end - win_start) * ((k + 1) / count)
                    key_times[i1 + k] = (a, b)

    # Interpolate any remaining unmatched ('delete') spans smoothly between anchors
    n_keys = len(key_times)
    i = 0
    while i < n_keys:
        if key_times[i] is not None:
            i += 1
            continue
        j = i
        while j < n_keys and key_times[j] is None:
            j += 1
        prev_t = key_times[i - 1][1] if i > 0 and key_times[i - 1] is not None else 0.0
        next_t = key_times[j][0] if j < n_keys and key_times[j] is not None else act_dur_s
        if next_t <= prev_t:
            next_t = min(act_dur_s, prev_t + 0.12 * (j - i))
        count = j - i
        for k in range(count):
            a = prev_t + (next_t - prev_t) * (k / count)
            b = prev_t + (next_t - prev_t) * ((k + 1) / count)
            key_times[i + k] = (a, b)
        i = j

    # Collapse alignment keys back to exact verbatim GT tokens & apply global act offset
    aligned: list[dict[str, Any]] = []
    grouped: dict[int, list[tuple[float, float]]] = {idx: [] for idx in range(len(gt_items))}
    for k_idx, owner in enumerate(gt_owner):
        span = key_times[k_idx]
        if span is not None:
            grouped[owner].append(span)

    prev_end = act_start_s
    act_max_end = act_start_s + act_dur_s
    for idx, item in enumerate(gt_items):
        spans = grouped[idx]
        raw_s = min(s[0] for s in spans) if spans else 0.0
        raw_e = max(s[1] for s in spans) if spans else raw_s + 0.15
        g_start = max(prev_end, min(act_max_end - 0.04, act_start_s + raw_s))
        g_end = max(g_start + 0.04, min(act_max_end, act_start_s + raw_e))
        prev_end = g_end
        aligned.append({
            "word": item["word"],
            "start": round(g_start, 3),
            "end": round(g_end, 3),
            "act": item["act"],
            "emotion": item["emotion"],
            "sentenceId": item["sentenceId"],
        })

    return aligned


def main() -> None:
    sections = parse_script_sections(SCRIPT_PATH)
    vo_files = resolve_vo_files()
    if len(sections) != len(vo_files):
        raise RuntimeError(f"Expected {len(sections)} script sections to match {len(vo_files)} audio files.")

    WORK_DIR.mkdir(parents=True, exist_ok=True)
    model = WhisperModel("base.en", device="cpu", compute_type="int8")

    master_chunks: list[np.ndarray] = []
    gap_samples = int(round(ACT_GAP_S * SR_MASTER))
    gap_buf = np.zeros((gap_samples, 2), dtype=np.float32)

    acts_meta: list[dict[str, Any]] = []
    all_words: list[dict[str, Any]] = []
    cursor_samples = 0

    for idx, (sec, vo_path) in enumerate(zip(sections, vo_files)):
        stereo = decode_audio(vo_path, SR_MASTER, 2)
        mono16 = decode_audio(vo_path, SR_WHISPER, 1)

        act_start_s = cursor_samples / SR_MASTER
        act_dur_s = len(stereo) / SR_MASTER
        act_end_s = act_start_s + act_dur_s

        master_chunks.append(stereo)
        cursor_samples += len(stereo)
        if idx < len(sections) - 1:
            master_chunks.append(gap_buf)
            cursor_samples += gap_samples

        segments, _ = model.transcribe(mono16, word_timestamps=True, beam_size=5)
        asr_words: list[dict[str, Any]] = []
        for seg in segments:
            if not seg.words:
                continue
            for w in seg.words:
                txt = (w.word or "").strip()
                if txt:
                    asr_words.append({"word": txt, "start": float(w.start), "end": float(w.end)})

        aligned = align_section_words(sec, asr_words, act_start_s, act_dur_s)
        all_words.extend(aligned)
        acts_meta.append({
            "act": sec["act"],
            "header": sec["header"],
            "audioFile": str(vo_path.relative_to(STUDIO_ROOT)).replace("\\", "/"),
            "start": round(act_start_s, 3),
            "end": round(act_end_s, 3),
            "duration": round(act_dur_s, 3),
            "wordCount": len(aligned),
            "asrWordCount": len(asr_words),
        })
        print(f"[{sec['act']}] {act_start_s:.2f}s -> {act_end_s:.2f}s | script={len(aligned)} words, asr={len(asr_words)} words")

    master_audio = np.vstack(master_chunks)
    master_wav_path = WORK_DIR / "vader_vo_master.wav"
    write_wav_stereo_16(master_wav_path, master_audio, SR_MASTER)

    total_dur = round(len(master_audio) / SR_MASTER, 3)
    out_json = {
        "scriptSource": str(SCRIPT_PATH.relative_to(STUDIO_ROOT)).replace("\\", "/"),
        "audioMaster": str(master_wav_path.relative_to(STUDIO_ROOT)).replace("\\", "/"),
        "gapSeconds": ACT_GAP_S,
        "totalDuration": total_dur,
        "acts": acts_meta,
        "words": all_words,
    }
    aligned_path = WORK_DIR / "transcript_words_aligned.json"
    aligned_path.write_text(json.dumps(out_json, indent=2), encoding="utf-8")
    print(f"Wrote {master_wav_path} ({total_dur:.2f}s)")
    print(f"Wrote {aligned_path} ({len(all_words)} ground-truth aligned words)")


if __name__ == "__main__":
    main()
