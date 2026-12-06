"""Stitch Google AI Studio Doom v3 takes (0.4s lead-in, natural breaths preserved,
-14.0 LUFS / -1.0 dBTP YouTube master) and extract Faster-Whisper word timestamps."""

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VO_DIR = ROOT / "assets" / "voiceover_doom_v3"
TMP_DIR = ROOT / "output" / "doom_collector_v2" / "clean_acts"
OUT_AUDIO = ROOT / "remotion-engine" / "public" / "projects" / "doom_collector_v2" / "doom_v2_master.wav"
OUT_TIMING = ROOT / "output" / "doom_collector_v2" / "doom_v2_timing.json"
OUT_WORDS = ROOT / "output" / "doom_collector_v2" / "doom_v2_words.json"

INTRO_SEC = 0.40
ACT_GAP_SEC = 0.65
OUTRO_SEC = 4.00

# Trim ONLY leading/trailing silence per takeâ€”never chop mid-sentence breaths
TRIM_EDGES_AF = (
    "silenceremove=start_periods=1:start_duration=0.05:start_threshold=-45dB,"
    "areverse,silenceremove=start_periods=1:start_duration=0.05:start_threshold=-45dB,areverse,"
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


def run_whisper(audio_path: Path) -> tuple[list[dict], list[dict]]:
    import numpy as np
    from faster_whisper import WhisperModel  # type: ignore

    pcm = subprocess.check_output(
        [
            "ffmpeg", "-v", "error", "-i", str(audio_path),
            "-f", "f32le", "-ac", "1", "-ar", "16000", "pipe:1",
        ]
    )
    audio_np = np.frombuffer(pcm, dtype=np.float32).copy()

    try:
        model = WhisperModel("base.en", device="cpu", compute_type="int8")
    except Exception:
        model = WhisperModel("base.en", device="cpu", compute_type="int8")

    segments_gen, _ = model.transcribe(audio_np, word_timestamps=True)
    segs, words = [], []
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


def main() -> None:
    TMP_DIR.mkdir(parents=True, exist_ok=True)
    OUT_AUDIO.parent.mkdir(parents=True, exist_ok=True)
    OUT_TIMING.parent.mkdir(parents=True, exist_ok=True)

    act_files = find_act_files()
    clean_files, act_durs = [], []

    for idx, src in enumerate(act_files, 1):
        dst = TMP_DIR / f"act_{idx:02d}_clean.wav"
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(src), "-af", TRIM_EDGES_AF, "-ar", "48000", "-c:a", "pcm_s16le", str(dst)],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        clean_files.append(dst)
        act_durs.append(probe_duration(dst))

    cmd = ["ffmpeg", "-y"]
    for cf in clean_files:
        cmd += ["-i", str(cf)]

    fc = [
        f"anullsrc=r=48000:cl=stereo,atrim=duration={INTRO_SEC},asetpts=PTS-STARTPTS[intro]",
        f"anullsrc=r=48000:cl=stereo,atrim=duration={OUTRO_SEC},asetpts=PTS-STARTPTS[outro]",
    ]
    for g in range(1, 5):
        fc.append(f"anullsrc=r=48000:cl=stereo,atrim=duration={ACT_GAP_SEC},asetpts=PTS-STARTPTS[g{g}]")

    fc.append("[intro][0:a][g1][1:a][g2][2:a][g3][3:a][g4][4:a][outro]concat=n=11:v=0:a=1[raw]")
    fc.append("[raw]highpass=f=75,loudnorm=I=-14.0:TP=-1.0:LRA=11[out]")

    cmd += ["-filter_complex", ";".join(fc), "-map", "[out]", "-ar", "48000", "-c:a", "pcm_s16le", str(OUT_AUDIO)]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    acts_meta, cursor = [], INTRO_SEC
    for idx, (src, d) in enumerate(zip(act_files, act_durs), 1):
        acts_meta.append({
            "act": idx, "file": src.name,
            "startSec": round(cursor, 2), "endSec": round(cursor + d, 2), "durationSec": round(d, 2),
        })
        cursor += d + (ACT_GAP_SEC if idx < 5 else 0.0)

    total_dur = round(probe_duration(OUT_AUDIO), 2)
    OUT_TIMING.write_text(json.dumps({
        "masterAudio": "projects/doom_collector_v2/doom_v2_master.wav",
        "introSec": INTRO_SEC,
        "outroStartSec": round(cursor, 2),
        "totalDurationSec": total_dur,
        "totalFrames30fps": int(round(total_dur * 30)),
        "acts": acts_meta,
    }, indent=2), encoding="utf-8")

    segs, words = run_whisper(OUT_AUDIO)
    OUT_WORDS.write_text(json.dumps({"segments": segs, "words": words}, indent=2), encoding="utf-8")
    print(f"Master Ready: {OUT_AUDIO} ({total_dur}s / {int(round(total_dur * 30))} frames) | Words: {len(words)}")


if __name__ == "__main__":
    main()