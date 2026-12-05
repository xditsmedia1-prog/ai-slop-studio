"""Tighten all 5 Doctor Doom acts, stitch Intro + 5 Acts + Outro (-16 LUFS),
extract exact timings + Faster-Whisper word/segment timestamps (PyAV-free),
and inventory available SFX/BGM assets."""

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VO_DIR = ROOT / "assets" / "voiceover_doom_v2"
TMP_DIR = ROOT / "output" / "doom_collector" / "tight_acts"
OUT_AUDIO = ROOT / "remotion-engine" / "public" / "projects" / "doom_collector" / "doom_25d_master.wav"
OUT_TIMING = ROOT / "output" / "doom_collector" / "doom_25d_timing.json"
OUT_WORDS = ROOT / "output" / "doom_collector" / "doom_25d_words.json"

INTRO_SEC = 5.0
ACT_GAP_SEC = 0.55
OUTRO_SEC = 10.0

TIGHT_AF = (
    "silenceremove=stop_periods=-1:stop_duration=0.28:"
    "stop_threshold=-38dB:stop_silence=0.18,"
    "aresample=48000,aformat=channel_layouts=stereo"
)


def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out)


def find_act_files() -> list[Path]:
    acts: list[Path] = []
    for idx in range(1, 6):
        matches = sorted(VO_DIR.glob(f"{idx:02d}_*.wav"))
        if not matches:
            sys.exit(f"Missing act file {idx:02d}_*.wav inside {VO_DIR}")
        acts.append(matches[0])
    return acts


def _run_whisper(audio_np, device: str, compute_type: str) -> tuple[list[dict], list[dict]]:
    from faster_whisper import WhisperModel  # type: ignore

    model = WhisperModel("base.en", device=device, compute_type=compute_type)
    segments_gen, _ = model.transcribe(audio_np, word_timestamps=True)
    segs: list[dict] = []
    words: list[dict] = []
    for seg in segments_gen:
        segs.append({
            "start": round(float(seg.start), 2),
            "end": round(float(seg.end), 2),
            "text": seg.text.strip(),
        })
        for w in (seg.words or []):
            words.append({
                "word": w.word.strip(),
                "start": round(float(w.start), 2),
                "end": round(float(w.end), 2),
            })
    return segs, words


def try_whisper_words(audio_path: Path) -> tuple[list[dict], list[dict]]:
    try:
        import numpy as np
        import faster_whisper  # noqa: F401
    except ImportError:
        return [], []

    print("\nRunning Faster-Whisper word alignment (FFmpeg -> NumPy, bypassing PyAV)...")
    pcm = subprocess.check_output(
        [
            "ffmpeg", "-v", "error", "-i", str(audio_path),
            "-f", "f32le", "-ac", "1", "-ar", "16000", "pipe:1",
        ]
    )
    audio_np = np.frombuffer(pcm, dtype=np.float32).copy()

    try:
        return _run_whisper(audio_np, "cuda", "float16")
    except Exception as exc:
        print(f"CUDA Whisper fallback -> CPU int8 ({exc})")
        return _run_whisper(audio_np, "cpu", "int8")


def main() -> None:
    TMP_DIR.mkdir(parents=True, exist_ok=True)
    OUT_AUDIO.parent.mkdir(parents=True, exist_ok=True)
    OUT_TIMING.parent.mkdir(parents=True, exist_ok=True)

    act_files = find_act_files()
    tight_files: list[Path] = []
    act_durs: list[float] = []

    for idx, src in enumerate(act_files, 1):
        dst = TMP_DIR / f"act_{idx:02d}_tight.wav"
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(src), "-af", TIGHT_AF, "-ar", "48000", "-c:a", "pcm_s16le", str(dst)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        tight_files.append(dst)
        act_durs.append(probe_duration(dst))

    cmd = ["ffmpeg", "-y"]
    for tf in tight_files:
        cmd += ["-i", str(tf)]

    fc = [
        f"anullsrc=r=48000:cl=stereo,atrim=duration={INTRO_SEC},asetpts=PTS-STARTPTS[intro]",
        f"anullsrc=r=48000:cl=stereo,atrim=duration={OUTRO_SEC},asetpts=PTS-STARTPTS[outro]",
    ]
    for g in range(1, 5):
        fc.append(f"anullsrc=r=48000:cl=stereo,atrim=duration={ACT_GAP_SEC},asetpts=PTS-STARTPTS[g{g}]")

    fc.append("[intro][0:a][g1][1:a][g2][2:a][g3][3:a][g4][4:a][outro]concat=n=11:v=0:a=1[raw]")
    fc.append("[raw]highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=11[out]")

    cmd += ["-filter_complex", ";".join(fc), "-map", "[out]", "-ar", "48000", "-c:a", "pcm_s16le", str(OUT_AUDIO)]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    acts_meta = []
    cursor = INTRO_SEC
    for idx, (src, d) in enumerate(zip(act_files, act_durs), 1):
        acts_meta.append({
            "act": idx,
            "file": src.name,
            "startSec": round(cursor, 2),
            "endSec": round(cursor + d, 2),
            "durationSec": round(d, 2),
        })
        cursor += d + (ACT_GAP_SEC if idx < 5 else 0.0)

    outro_start = round(cursor, 2)
    total_dur = round(probe_duration(OUT_AUDIO), 2)

    timing_payload = {
        "masterAudio": "projects/doom_collector/doom_25d_master.wav",
        "introSec": INTRO_SEC,
        "outroStartSec": outro_start,
        "totalDurationSec": total_dur,
        "acts": acts_meta,
    }
    OUT_TIMING.write_text(json.dumps(timing_payload, indent=2), encoding="utf-8")

    segs, words = try_whisper_words(OUT_AUDIO)
    if words:
        OUT_WORDS.write_text(json.dumps({"segments": segs, "words": words}, indent=2), encoding="utf-8")

    mins, secs = divmod(int(total_dur), 60)
    print("\n=== DOOM 2.5D MASTER READY ===")
    print(f"Master WAV : {OUT_AUDIO}")
    print(f"Total Len  : {total_dur:.2f}s ({mins}:{secs:02d})")
    for a in acts_meta:
        print(f"  Act {a['act']}: {a['startSec']:6.2f}s -> {a['endSec']:6.2f}s ({a['durationSec']:5.2f}s) | {a['file']}")
    print(f"  Outro: {outro_start:6.2f}s -> {total_dur:6.2f}s ({OUTRO_SEC:5.2f}s)")
    print(f"Whisper    : {'OK (' + str(len(words)) + ' words, ' + str(len(segs)) + ' segs)' if words else 'Not available'}")

    if segs:
        print("\n=== WHISPER LINE TIMESTAMPS ===")
        for s in segs:
            print(f"  [{s['start']:6.2f}s -> {s['end']:6.2f}s] {s['text']}")

    print("\n=== PIPELINE SCRIPTS ===")
    for p in sorted((ROOT / "pipeline").glob("*.py")):
        print(" ", p.name)

    print("\n=== PUBLIC SFX / AUDIO ASSETS ===")
    sfx_dir = ROOT / "remotion-engine" / "public" / "sfx"
    if sfx_dir.exists():
        for f in sorted(sfx_dir.rglob("*")):
            if f.is_file():
                print(" ", f.relative_to(ROOT / "remotion-engine" / "public"))
    else:
        print("  (no public/sfx folder found)")


if __name__ == "__main__":
    main()