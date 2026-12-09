#!/usr/bin/env python3
"""Export frame-synced YouTube .srt English captions for Secret Wars Part 1 & Part 2.

Reads remotion-engine/src/explainer25d/secretWarsAlignment.json and applies the
exact frame-offset timeline math from SecretWarsPart1.tsx / SecretWarsPart2.tsx:
  - Part 1: Acts 0-3 unchanged, Beat19 skipped, Beats 20..27 shifted -1498/30 (-49.9333s)
  - Part 2: Beat27 recap shifted to 0.000s, 2.0s title slam gap, Acts 6-9 shifted -23712/30 (-790.400s)

Usage:
  py -3.14 pipeline/export_secret_wars_srt.py
"""
from __future__ import annotations

import argparse
import json
import math
import os
import tempfile
from dataclasses import dataclass
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_ALIGNMENT_JSON = REPO_ROOT / "remotion-engine" / "src" / "explainer25d" / "secretWarsAlignment.json"
DEFAULT_OUT_DIR = REPO_ROOT / "output" / "secret_wars"

FPS = 30.0

# Exact timeline constants matching remotion-engine/src/compositions/secretWars/timelineData.ts
ACT3_END_FRAME = 17398
BEAT19_FIRST_WORD_FRAME = 17413
BEAT20_START_FRAME = 18916
PART1_SHIFT_FRAMES = 1498
PART1_TOTAL_FRAMES = 23360
PART1_MAX_SEC = PART1_TOTAL_FRAMES / FPS  # 778.6667s (<= 778.67s)

BEAT27_START_FRAME = 23772
ACT6_FIRST_WORD_FRAME = 24705
ACT6_START_FRAME = 24708
PART2_RECAP_FRAMES = 936
PART2_TITLE_SLAM_FRAMES = 60
PART2_BODY_START_SEC = (PART2_RECAP_FRAMES + PART2_TITLE_SLAM_FRAMES) / FPS  # 33.200s
PART2_SHIFT_FRAMES = 23712
PART2_TOTAL_FRAMES = 17760
PART2_MAX_SEC = PART2_TOTAL_FRAMES / FPS  # 592.000s

SENTENCE_END_CHARS = (".", "?", "!")
CLAUSE_END_CHARS = (",", ";", ":")


@dataclass(frozen=True)
class TimedWord:
    word: str
    start: float
    end: float


@dataclass(frozen=True)
class SrtCue:
    index: int
    start_ms: int
    end_ms: int
    text: str


def format_srt_timestamp(ms: int) -> str:
    """Format non-negative integer milliseconds as HH:MM:SS,mmm."""
    clamped = max(0, int(ms))
    total_s, rem_ms = divmod(clamped, 1000)
    total_m, sec = divmod(total_s, 60)
    hour, minute = divmod(total_m, 60)
    return f"{hour:02d}:{minute:02d}:{sec:02d},{rem_ms:03d}"


def _atomic_write_text(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(dir=path.parent, prefix=f".{path.name}.", suffix=".tmp")
    tmp_path = Path(tmp_name)
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(content)
            fh.flush()
            os.fsync(fh.fileno())
        os.replace(tmp_path, path)
    except BaseException:
        tmp_path.unlink(missing_ok=True)
        raise


def _strip_closing_quotes(token: str) -> str:
    return token.rstrip("\"'”’)")


def _ends_sentence(token: str) -> bool:
    core = _strip_closing_quotes(token)
    return core.endswith(SENTENCE_END_CHARS)


def _ends_clause(token: str) -> bool:
    core = _strip_closing_quotes(token)
    return core.endswith(CLAUSE_END_CHARS)


def wrap_two_lines(words: list[str]) -> str:
    """Wrap a cue's words into a balanced 2-line caption (or 1 line if < 2 words)."""
    if len(words) <= 1:
        return " ".join(words)

    best_idx = 1
    best_score = float("inf")
    n = len(words)
    for idx in range(1, n):
        line1 = " ".join(words[:idx])
        line2 = " ".join(words[idx:])
        diff = abs(len(line1) - len(line2))
        max_len = max(len(line1), len(line2))
        # Prefer breaking after sentence/clause punctuation when line lengths are close.
        bonus = 0.0
        if _ends_sentence(words[idx - 1]) or _ends_clause(words[idx - 1]):
            bonus -= 6.0
        # Discourage leaving a 1-2 char dangling word on either line.
        if len(words[idx - 1]) <= 2 and idx == 1:
            bonus += 5.0
        if len(words[idx]) <= 2 and idx == n - 1:
            bonus += 5.0
        # Soft penalty if either line exceeds 42 chars.
        overflow = max(0, max_len - 42) * 3.0
        score = diff + overflow + bonus
        if score < best_score:
            best_score = score
            best_idx = idx

    return " ".join(words[:best_idx]) + "\n" + " ".join(words[best_idx:])


def _partition_run_into_cues(
    run: list[TimedWord],
    min_words: int = 5,
    max_words: int = 8,
) -> list[list[TimedWord]]:
    """Split a contiguous word run into chunks targeting 5-8 words per cue."""
    if not run:
        return []
    if len(run) <= max_words:
        return [run]

    chunks: list[list[TimedWord]] = []
    n = len(run)
    i = 0
    while i < n:
        remaining = n - i
        if remaining <= max_words:
            chunks.append(run[i:])
            break

        # Choose a cut length k in [min_words, max_words] avoiding a tiny 1..(min_words-1) tail.
        best_k = max_words
        found_natural = False
        for k in range(min_words, max_words + 1):
            tail = remaining - k
            if 0 < tail < min_words:
                continue
            w = run[i + k - 1]
            nxt = run[i + k]
            gap = nxt.start - w.end
            if _ends_sentence(w.word) or gap >= 0.45:
                best_k = k
                found_natural = True
                break
            if k >= min_words + 1 and _ends_clause(w.word):
                best_k = k
                found_natural = True
                break

        if not found_natural:
            # Prefer a balanced split over leaving a < min_words tail.
            if remaining < min_words * 2:
                best_k = math.ceil(remaining / 2)
            else:
                best_k = max_words
                for k in range(max_words, min_words - 1, -1):
                    if remaining - k >= min_words:
                        best_k = k
                        break

        chunks.append(run[i : i + best_k])
        i += best_k

    # Final rebalance if the last two chunks can both fit in [min_words, max_words].
    if len(chunks) >= 2 and len(chunks[-1]) < min_words:
        combined = chunks[-2] + chunks[-1]
        if len(combined) <= max_words:
            chunks[-2] = combined
            chunks.pop()
        elif len(combined) >= min_words * 2:
            split = math.ceil(len(combined) / 2)
            chunks[-2] = combined[:split]
            chunks[-1] = combined[split:]

    return chunks


def _group_words_to_cues(
    words: list[TimedWord],
    pause_split_sec: float = 1.0,
    min_words: int = 5,
    max_words: int = 8,
) -> list[list[TimedWord]]:
    """Group timed words by long silences, then partition into 5-8 word cues."""
    if not words:
        return []

    runs: list[list[TimedWord]] = []
    cur: list[TimedWord] = [words[0]]
    for w in words[1:]:
        gap = w.start - cur[-1].end
        if gap >= pause_split_sec:
            runs.append(cur)
            cur = [w]
        else:
            cur.append(w)
    if cur:
        runs.append(cur)

    # Merge any short < min_words run into a neighbor if combined <= max_words and gap < 1.6s.
    merged_runs: list[list[TimedWord]] = []
    for run in runs:
        if (
            merged_runs
            and len(run) < min_words
            and len(merged_runs[-1]) < min_words
            and len(merged_runs[-1]) + len(run) <= max_words
            and (run[0].start - merged_runs[-1][-1].end) < 1.6
        ):
            merged_runs[-1].extend(run)
        else:
            merged_runs.append(run)

    cues: list[list[TimedWord]] = []
    for run in merged_runs:
        cues.extend(_partition_run_into_cues(run, min_words=min_words, max_words=max_words))
    return cues


def _build_srt_cues(
    sections: list[list[TimedWord]],
    max_sec: float,
    min_words: int = 5,
    max_words: int = 8,
) -> list[SrtCue]:
    max_ms = int(round(max_sec * 1000))
    raw_groups: list[list[TimedWord]] = []
    for sec in sections:
        raw_groups.extend(_group_words_to_cues(sec, min_words=min_words, max_words=max_words))

    cues: list[SrtCue] = []
    prev_end_ms = 0
    for idx, group in enumerate(raw_groups, start=1):
        start_ms = int(round(group[0].start * 1000))
        end_ms = int(round(group[-1].end * 1000))

        start_ms = max(prev_end_ms, start_ms)
        if end_ms <= start_ms:
            end_ms = start_ms + 120
        if end_ms > max_ms:
            end_ms = max_ms
        if start_ms >= end_ms:
            raise ValueError(f"Cue {idx} exceeds episode bound ({start_ms}ms >= {end_ms}ms)")

        text = wrap_two_lines([w.word for w in group])
        cues.append(SrtCue(index=idx, start_ms=start_ms, end_ms=end_ms, text=text))
        prev_end_ms = end_ms
    return cues


def render_srt(cues: list[SrtCue]) -> str:
    blocks = [
        f"{cue.index}\n{format_srt_timestamp(cue.start_ms)} --> {format_srt_timestamp(cue.end_ms)}\n{cue.text}"
        for cue in cues
    ]
    return "\n\n".join(blocks) + ("\n" if blocks else "")


def build_part1_cues(alignment: dict[str, Any]) -> list[SrtCue]:
    """Build Part 1 SRT cues: Acts 0-3 unchanged, Beat19 skipped, Beats 20-27 shifted -1498/30s."""
    words = alignment["words"]
    act3 = next(a for a in alignment["acts"] if a["act"] == 3)
    act3_end_sec = float(act3["endSec"])
    part1_shift_sec = -PART1_SHIFT_FRAMES / FPS

    sec_a: list[TimedWord] = []
    sec_b: list[TimedWord] = []
    for w in words:
        sf = int(w["startFrame"])
        ef = int(w["endFrame"])
        s = float(w["start"])
        e = float(w["end"])
        text = str(w["word"]).strip()
        if not text:
            continue
        if e <= act3_end_sec and sf < BEAT19_FIRST_WORD_FRAME:
            sec_a.append(TimedWord(word=text, start=s, end=e))
        elif BEAT20_START_FRAME <= sf and ef < ACT6_FIRST_WORD_FRAME:
            sec_b.append(TimedWord(word=text, start=s + part1_shift_sec, end=e + part1_shift_sec))

    return _build_srt_cues([sec_a, sec_b], max_sec=PART1_MAX_SEC)


def build_part2_cues(alignment: dict[str, Any]) -> list[SrtCue]:
    """Build Part 2 SRT cues: Beat27 recap at 0.000s, 2s title gap, Acts 6-9 shifted -23712/30s."""
    words = alignment["words"]
    recap_shift_sec = -BEAT27_START_FRAME / FPS
    body_shift_sec = -PART2_SHIFT_FRAMES / FPS

    recap_words: list[TimedWord] = []
    body_words: list[TimedWord] = []
    for w in words:
        sf = int(w["startFrame"])
        s = float(w["start"])
        e = float(w["end"])
        text = str(w["word"]).strip()
        if not text:
            continue
        if BEAT27_START_FRAME <= sf < ACT6_FIRST_WORD_FRAME:
            recap_words.append(
                TimedWord(
                    word=text,
                    start=max(0.0, s + recap_shift_sec),
                    end=max(0.0, e + recap_shift_sec),
                )
            )
        elif sf >= ACT6_FIRST_WORD_FRAME:
            shifted_s = max(PART2_BODY_START_SEC, s + body_shift_sec)
            shifted_e = max(shifted_s, e + body_shift_sec)
            body_words.append(TimedWord(word=text, start=shifted_s, end=shifted_e))

    return _build_srt_cues([recap_words, body_words], max_sec=PART2_MAX_SEC)


def export_secret_wars_srt(
    alignment_path: Path = DEFAULT_ALIGNMENT_JSON,
    out_dir: Path = DEFAULT_OUT_DIR,
) -> tuple[Path, Path, dict[str, Any]]:
    """Generate secret_wars_part1.srt and secret_wars_part2.srt atomically."""
    alignment = json.loads(alignment_path.read_text(encoding="utf-8"))
    part1_cues = build_part1_cues(alignment)
    part2_cues = build_part2_cues(alignment)

    part1_path = out_dir / "secret_wars_part1.srt"
    part2_path = out_dir / "secret_wars_part2.srt"
    _atomic_write_text(part1_path, render_srt(part1_cues))
    _atomic_write_text(part2_path, render_srt(part2_cues))

    summary = {
        "part1": {
            "path": str(part1_path),
            "cues": len(part1_cues),
            "first_start_s": round(part1_cues[0].start_ms / 1000.0, 3) if part1_cues else 0.0,
            "last_end_s": round(part1_cues[-1].end_ms / 1000.0, 3) if part1_cues else 0.0,
            "max_sec": round(PART1_MAX_SEC, 3),
        },
        "part2": {
            "path": str(part2_path),
            "cues": len(part2_cues),
            "first_start_s": round(part2_cues[0].start_ms / 1000.0, 3) if part2_cues else 0.0,
            "last_end_s": round(part2_cues[-1].end_ms / 1000.0, 3) if part2_cues else 0.0,
            "max_sec": round(PART2_MAX_SEC, 3),
        },
    }
    return part1_path, part2_path, summary


def main() -> None:
    ap = argparse.ArgumentParser(description="Export frame-synced YouTube .srt captions for Secret Wars Part 1 & Part 2")
    ap.add_argument("--alignment", default=str(DEFAULT_ALIGNMENT_JSON), help="Path to secretWarsAlignment.json")
    ap.add_argument("--out-dir", default=str(DEFAULT_OUT_DIR), help="Output directory for .srt files")
    args = ap.parse_args()

    part1_path, part2_path, summary = export_secret_wars_srt(
        alignment_path=Path(args.alignment).resolve(),
        out_dir=Path(args.out_dir).resolve(),
    )
    print(f"Wrote {part1_path} ({summary['part1']['cues']} cues, last end {summary['part1']['last_end_s']}s <= {summary['part1']['max_sec']}s)")
    print(f"Wrote {part2_path} ({summary['part2']['cues']} cues, last end {summary['part2']['last_end_s']}s <= {summary['part2']['max_sec']}s)")


if __name__ == "__main__":
    main()
