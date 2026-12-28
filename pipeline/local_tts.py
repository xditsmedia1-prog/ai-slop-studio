"""Local Unlimited Emotional TTS & Voice Cloning Driver (IndexTTS-2.5).

Parses tagged voiceover scripts (e.g. script/vader_case_study_voiceover_v4.txt)
and invokes an optional isolated IndexTTS-2.5 environment (set ``INDEXTTS_DIR`` / ``INDEX_TTS_DIR``) with
per-line 8D emo_vector + duration_factor + clean silence pauses—no ElevenLabs credits.

Usage:
  py -3.14 pipeline/local_tts.py --script script/vader_case_study_voiceover_v4.txt --voice assets/ref_voice.wav --out assets/voiceover
  py -3.14 pipeline/local_tts.py --webui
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

from pipeline.brand_config import get_env_setting  # noqa: E402


def get_indextts_dir() -> Path:
    """Resolve the IndexTTS-2.5 directory from INDEXTTS_DIR / INDEX_TTS_DIR (env or .env) or repo ``tools/index-tts``."""
    raw = get_env_setting("INDEXTTS_DIR") or get_env_setting("INDEX_TTS_DIR")
    if raw:
        return Path(raw)
    return ROOT / "tools" / "index-tts"


INDEXTTS_DIR = get_indextts_dir()
TAG_RE = re.compile(r"\[([a-zA-Z0-9_\s-]+)\]")
SECTION_RE = re.compile(r"^===\s*(.+?)\s*===$")
SAFE_SLUG_RE = re.compile(r"[^a-z0-9_-]+")


def slugify_section_name(name: str, fallback: str = "section") -> str:
    """Normalize a section or file stem to safe [a-z0-9_-] characters."""
    slug = SAFE_SLUG_RE.sub("_", name.lower())
    slug = re.sub(r"_+", "_", slug).strip("_-")
    return slug or fallback

# [happy, angry, sad, afraid, disgusted, melancholic, surprised, calm]
EMOTION_VECTORS: dict[str, tuple[list[float], float]] = {
    "neutral":    ([0.0, 0.0,  0.0,  0.0,  0.0,  0.04, 0.0,  0.54], 0.96),
    "serious":    ([0.0, 0.06, 0.02, 0.0,  0.0,  0.12, 0.0,  0.52], 0.96),
    "mysterious": ([0.0, 0.0,  0.04, 0.08, 0.0,  0.18, 0.04, 0.48], 0.98),
    "somber":     ([0.0, 0.0,  0.22, 0.0,  0.0,  0.24, 0.0,  0.42], 0.99),
    "quiet":      ([0.0, 0.0,  0.10, 0.0,  0.0,  0.18, 0.0,  0.50], 1.00),
    "warm":       ([0.16, 0.0, 0.0,  0.0,  0.0,  0.06, 0.0,  0.52], 0.97),
    "tense":      ([0.0, 0.12, 0.0,  0.12, 0.0,  0.08, 0.06, 0.44], 0.94),
    "intense":    ([0.0, 0.24, 0.0,  0.06, 0.0,  0.06, 0.06, 0.38], 0.93),
    "dark":       ([0.0, 0.12, 0.10, 0.06, 0.06, 0.20, 0.0,  0.44], 0.96),
}


def parse_tagged_script(text: str) -> list[dict[str, Any]]:
    """Parse === SECTION === blocks and inline [emotion] / [pause] tags into synthesis jobs."""
    sections: list[dict[str, Any]] = []
    cur_title = "01_full"
    cur_items: list[dict[str, Any]] = []
    cur_emotion = "serious"

    for raw in text.splitlines():
        line = raw.strip()
        if not line:
            continue
        sec_m = SECTION_RE.match(line)
        if sec_m:
            if cur_items:
                sections.append({"title": cur_title, "items": cur_items})
            slug = slugify_section_name(sec_m.group(1), fallback="section")
            cur_title = f"{len(sections) + 1:02d}_{slug}"
            cur_items = []
            continue

        tags = [t.strip().lower() for t in TAG_RE.findall(line)]
        pause_before = 0.0
        for t in tags:
            if t == "pause":
                pause_before += 0.55
            elif t == "sigh":
                pause_before += 0.35
                cur_emotion = "somber"
            elif t in EMOTION_VECTORS:
                cur_emotion = t

        spoken = TAG_RE.sub("", line)
        spoken = re.sub(r"\s+", " ", spoken).strip()
        if not spoken:
            continue

        vec, dur_fac = EMOTION_VECTORS[cur_emotion]
        cur_items.append({
            "text": spoken,
            "emotion": cur_emotion,
            "emo_vector": vec,
            "duration_factor": dur_fac,
            "pause_before_s": pause_before,
        })

    if cur_items:
        sections.append({"title": cur_title, "items": cur_items})
    return sections


WORKER_CODE = r'''
import json, re, sys, wave, numpy as np
from pathlib import Path
from indextts.infer_v2_5 import IndexTTS2

def _safe_slug(name: str, fallback: str) -> str:
    slug = re.sub(r"[^a-z0-9_-]+", "_", name.lower())
    slug = re.sub(r"_+", "_", slug).strip("_-")
    return slug or fallback

job = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
tts = IndexTTS2(cfg_path="checkpoints/config.yaml", model_dir="checkpoints", use_bf16=True)

tmp_dir = Path(job["out_dir"]) / "_chunks"
tmp_dir.mkdir(parents=True, exist_ok=True)
all_pcm = []
sr_out = None

def read_wav(p: Path):
    with wave.open(str(p), "rb") as w:
        sr = w.getframerate()
        ch = w.getnchannels()
        raw = w.readframes(w.getnframes())
    arr = np.frombuffer(raw, dtype=np.int16)
    if ch > 1:
        arr = arr.reshape(-1, ch).mean(axis=1).astype(np.int16)
    return sr, arr

def write_wav(p: Path, sr: int, pcm: np.ndarray):
    with wave.open(str(p), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.astype(np.int16).tobytes())

for s_idx, sec in enumerate(job["sections"]):
    sec_pcm = []
    safe_title = _safe_slug(sec["title"], f"section_{s_idx+1:02d}")
    for i_idx, item in enumerate(sec["items"]):
        chunk_wav = tmp_dir / f"s{s_idx:02d}_i{i_idx:03d}.wav"
        print(f"[{safe_title} #{i_idx+1}] ({item['emotion']}) {item['text'][:60]}...")
        tts.infer(
            spk_audio_prompt=job["voice"],
            text=item["text"],
            lang=job.get("lang", "EN"),
            output_path=str(chunk_wav),
            emo_vector=item["emo_vector"],
            duration_factor=item["duration_factor"],
            use_random=True,
        )
        sr, pcm = read_wav(chunk_wav)
        sr_out = sr
        pause_s = float(item.get("pause_before_s", 0.0)) + 0.18
        sec_pcm.append(np.zeros(int(sr * pause_s), dtype=np.int16))
        sec_pcm.append(pcm)
    if sec_pcm and sr_out:
        sec_arr = np.concatenate(sec_pcm)
        sec_path = Path(job["out_dir"]) / f"{safe_title}.wav"
        write_wav(sec_path, sr_out, sec_arr)
        print(f"Saved section -> {sec_path}")
        all_pcm.append(sec_arr)
        all_pcm.append(np.zeros(int(sr_out * 0.75), dtype=np.int16))

if all_pcm and sr_out:
    safe_stem = _safe_slug(job["stem"], "voiceover")
    full_path = Path(job["out_dir"]) / f"{safe_stem}_FULL.wav"
    write_wav(full_path, sr_out, np.concatenate(all_pcm))
    print(f"Saved full voiceover -> {full_path}")
'''


def run_worker_command(cmd: list[str], cwd: Path) -> None:
    """Execute IndexTTS subprocess and surface stderr loudly on non-zero exit."""
    proc = subprocess.run(
        cmd,
        cwd=str(cwd),
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=False,
    )
    if proc.stdout:
        print(proc.stdout, end="" if proc.stdout.endswith("\n") else "\n")
    if proc.returncode != 0:
        err = (proc.stderr or "").strip()
        out = (proc.stdout or "").strip()
        detail = err or out or f"exit code {proc.returncode}"
        raise RuntimeError(f"IndexTTS worker failed (exit {proc.returncode}):\n{detail}")


def main() -> None:
    ap = argparse.ArgumentParser(description="Local unlimited emotional TTS using IndexTTS-2.5")
    ap.add_argument("--script", default=None, help="Tagged voiceover .txt file")
    ap.add_argument("--voice", default=None, help="Reference speaker .wav/.mp3 (3-15s clean clip)")
    ap.add_argument("--out", default="assets/voiceover", help="Output directory for generated .wav files")
    ap.add_argument("--lang", default="EN", help="Language code (EN, ZH, JA, ES, AR)")
    ap.add_argument("--indextts-dir", default=None, help="Path to cloned index-tts folder (or set INDEXTTS_DIR)")
    ap.add_argument("--webui", action="store_true", help="Launch IndexTTS-2.5 Gradio WebUI")
    ap.add_argument("--dry-run", action="store_true", help="Parse script emotions without running GPU inference")
    args = ap.parse_args()

    tts_dir = Path(args.indextts_dir).resolve() if args.indextts_dir else get_indextts_dir().resolve()
    if args.webui:
        subprocess.run(["uv", "run", "webui.py"], cwd=str(tts_dir), check=True)
        return

    if not args.script:
        raise SystemExit("Provide --script or --webui")

    script_path = Path(args.script).resolve()
    if not script_path.exists():
        raise SystemExit(f"Script not found: {script_path}")

    sections = parse_tagged_script(script_path.read_text(encoding="utf-8"))
    total_lines = sum(len(s["items"]) for s in sections)
    print(f"Parsed {len(sections)} section(s), {total_lines} spoken line(s).")
    if args.dry_run:
        for s in sections:
            emotions = sorted({i["emotion"] for i in s["items"]})
            print(f"  {s['title']}: {len(s['items'])} lines | emotions={', '.join(emotions)}")
        return

    if not args.voice:
        raise SystemExit("Provide --voice <path/to/reference_3_to_15s.wav>")
    voice_path = Path(args.voice).resolve()
    if not voice_path.exists():
        raise SystemExit(f"Reference voice file not found: {voice_path}")
    if not (tts_dir / "checkpoints" / "config.yaml").exists():
        raise SystemExit(f"Missing IndexTTS-2.5 checkpoints in {tts_dir / 'checkpoints'}")

    out_dir = Path(args.out).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    job = {
        "voice": str(voice_path),
        "lang": args.lang,
        "out_dir": str(out_dir),
        "stem": slugify_section_name(script_path.stem, fallback="voiceover"),
        "sections": sections,
    }
    with tempfile.TemporaryDirectory() as td:
        job_file = Path(td) / "job.json"
        worker_file = Path(td) / "worker.py"
        job_file.write_text(json.dumps(job, indent=2), encoding="utf-8")
        worker_file.write_text(WORKER_CODE, encoding="utf-8")
        run_worker_command(["uv", "run", "python", str(worker_file), str(job_file)], cwd=tts_dir)


if __name__ == "__main__":
    main()
