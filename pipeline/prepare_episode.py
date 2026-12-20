"""Reusable Episode Audio Mastering, Alignment & Catalog CLI.

Prepares numbered voiceover takes (e.g., 00_*.wav through 09_*.wav) for 16:9 2.5D video essays:
  1. Sorts numbered takes cleanly and trims ONLY leading/trailing dead silence (preserving mid-take breaths).
  2. Stitches takes with configurable cold-open lead-in (0.40s), act gaps (0.65s), and YouTube outro pad (4.00s).
  3. Masters narration via 75 Hz high-pass, gentle breath-safe downward compression (<= 2:1, soft knee,
     1.0 makeup so close-mic inhales are not amplified), and EBU R128 loudness calibration (-14.0 LUFS / -1.0 dBTP).
  4. Copies mastered WAV into remotion-engine/public/audio/<episode>/<episode>_master_vo.wav.
  5. Runs Faster-Whisper explicitly on CPU (device="cpu", compute_type="int8") to emit act-level and word-level
     timestamps (seconds + 30fps frames) to output/<episode>/whisper_alignment.json AND
     remotion-engine/src/explainer25d/<camelCaseEpisode>Alignment.json.
  6. Scans pipeline/sfx/, pipeline/bgm/, output/studio_bgm_previews/, and project BGM assets to write
     output/<episode>/audio_catalog.json.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent

DEFAULT_INTRO_SEC = 0.40
DEFAULT_ACT_GAP_SEC = 0.65
DEFAULT_OUTRO_SEC = 4.00
DEFAULT_TARGET_LUFS = -14.0
DEFAULT_TRUE_PEAK = -1.0
DEFAULT_FPS = 30

# Trim ONLY leading and trailing silence per take; preserve start/end edge buffers so initial
# consonants and word decays are never clipped, and NEVER touch mid-sentence breaths.
TRIM_EDGES_AF = (
    "silenceremove=start_periods=1:start_duration=0.01:start_threshold=-45dB:start_silence=0.02,"
    "afade=t=in:st=0:d=0.008,"
    "areverse,"
    "silenceremove=start_periods=1:start_duration=0.05:start_threshold=-45dB:start_silence=0.03,"
    "afade=t=in:st=0:d=0.012,"
    "areverse,"
    "aresample=48000,aformat=channel_layouts=stereo"
)

# Gentle downward RMS compression (ratio 1.8 <= 2.0, soft knee=6, makeup=1.0 -> zero breath pumping).
GENTLE_VOICE_CHAIN = (
    "highpass=f=75,"
    "acompressor=threshold=0.1:ratio=1.8:attack=12:release=180:knee=6:makeup=1:detection=rms:mode=downward"
)


def to_camel_case(name: str) -> str:
    parts = [p for p in re.split(r"[^a-zA-Z0-9]+", name) if p]
    if not parts:
        return "episode"
    return parts[0].lower() + "".join(p[:1].upper() + p[1:].lower() for p in parts[1:])


def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out)


def find_numbered_takes(vo_dir: Path) -> list[tuple[int, Path]]:
    takes: list[tuple[int, Path]] = []
    for wav in vo_dir.glob("*.wav"):
        m = re.match(r"^(\d+)_", wav.name)
        if m:
            takes.append((int(m.group(1)), wav))
    takes.sort(key=lambda item: (item[0], item[1].name))
    if not takes:
        sys.exit(f"No numbered takes (00_*.wav .. 09_*.wav) found inside {vo_dir}")
    return takes


def measure_ebur128(audio_path: Path) -> tuple[float, float]:
    res = subprocess.run(
        ["ffmpeg", "-nostats", "-i", str(audio_path), "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True,
        text=True,
        check=False,
    )
    i_matches = re.findall(r"I:\s+([-\d.]+)\s+LUFS", res.stderr)
    tp_matches = re.findall(r"True peak:[\s\S]*?Peak:\s+([-\d.]+)\s+dBFS", res.stderr)
    if not tp_matches:
        tp_matches = re.findall(r"Peak:\s+([-\d.]+)\s+dBFS", res.stderr)
    integrated = float(i_matches[-1]) if i_matches else -23.0
    true_peak = float(tp_matches[-1]) if tp_matches else -6.0
    return integrated, true_peak


def stitch_and_master(
    takes: list[tuple[int, Path]],
    tmp_dir: Path,
    out_wav: Path,
    intro_sec: float,
    act_gap_sec: float,
    outro_sec: float,
    target_lufs: float,
    true_peak_limit: float,
    fps: int,
) -> tuple[list[dict[str, Any]], float, float, float]:
    tmp_dir.mkdir(parents=True, exist_ok=True)
    out_wav.parent.mkdir(parents=True, exist_ok=True)

    clean_files: list[Path] = []
    raw_durs: list[float] = []
    trimmed_durs: list[float] = []

    for idx, (act_num, src) in enumerate(takes):
        raw_durs.append(probe_duration(src))
        dst = tmp_dir / f"take_{act_num:02d}_clean.wav"
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(src), "-af", TRIM_EDGES_AF, "-ar", "48000", "-c:a", "pcm_s16le", str(dst)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        clean_files.append(dst)
        trimmed_durs.append(probe_duration(dst))

    stitched_raw = tmp_dir / "stitched_pre_master.wav"
    cmd: list[str] = ["ffmpeg", "-y"]
    for cf in clean_files:
        cmd += ["-i", str(cf)]

    n_takes = len(clean_files)
    fc = [
        f"anullsrc=r=48000:cl=stereo,atrim=duration={intro_sec:.4f},asetpts=PTS-STARTPTS[intro]",
        f"anullsrc=r=48000:cl=stereo,atrim=duration={outro_sec:.4f},asetpts=PTS-STARTPTS[outro]",
    ]
    for g in range(1, n_takes):
        fc.append(f"anullsrc=r=48000:cl=stereo,atrim=duration={act_gap_sec:.4f},asetpts=PTS-STARTPTS[g{g}]")

    concat_inputs = ["[intro]"]
    for i in range(n_takes):
        concat_inputs.append(f"[{i}:a]")
        if i < n_takes - 1:
            concat_inputs.append(f"[g{i + 1}]")
    concat_inputs.append("[outro]")
    n_segments = 2 + n_takes + max(0, n_takes - 1)
    fc.append(f"{''.join(concat_inputs)}concat=n={n_segments}:v=0:a=1[raw]")
    fc.append(f"[raw]{GENTLE_VOICE_CHAIN}[pre]")

    cmd += ["-filter_complex", ";".join(fc), "-map", "[pre]", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(stitched_raw)]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    pre_lufs, _ = measure_ebur128(stitched_raw)
    gain_db = target_lufs - pre_lufs
    lim = round(10.0 ** ((true_peak_limit - 0.05) / 20.0), 4)

    measured_lufs, measured_tp = pre_lufs, -6.0
    for _ in range(5):
        af = f"volume={gain_db:.2f}dB,alimiter=limit={lim}:attack=5:release=60:level=false:latency=true"
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(stitched_raw), "-af", af, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(out_wav)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        measured_lufs, measured_tp = measure_ebur128(out_wav)
        if abs(measured_lufs - target_lufs) <= 0.15 and measured_tp <= true_peak_limit:
            break
        gain_db += max(-6.0, min(6.0, target_lufs - measured_lufs))
        if measured_tp > true_peak_limit:
            lim = round(lim * (10.0 ** ((true_peak_limit - measured_tp - 0.1) / 20.0)), 4)

    acts_meta: list[dict[str, Any]] = []
    cursor = intro_sec
    for idx, ((act_num, src), raw_d, d) in enumerate(zip(takes, raw_durs, trimmed_durs)):
        start_sec = round(cursor, 3)
        end_sec = round(cursor + d, 3)
        start_frame = int(round(start_sec * fps))
        end_frame = int(round(end_sec * fps))
        acts_meta.append(
            {
                "act": act_num,
                "id": src.stem,
                "file": src.name,
                "rawDurationSec": round(raw_d, 3),
                "durationSec": round(d, 3),
                "startSec": start_sec,
                "endSec": end_sec,
                "startFrame": start_frame,
                "endFrame": end_frame,
                "durationInFrames": end_frame - start_frame,
            }
        )
        cursor += d + (act_gap_sec if idx < n_takes - 1 else 0.0)

    total_dur = round(probe_duration(out_wav), 3)
    return acts_meta, total_dur, measured_lufs, measured_tp


def run_whisper_cpu(audio_path: Path, model_name: str, fps: int) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    import numpy as np
    from faster_whisper import WhisperModel  # type: ignore

    pcm = subprocess.check_output(
        [
            "ffmpeg",
            "-v",
            "error",
            "-i",
            str(audio_path),
            "-f",
            "f32le",
            "-ac",
            "1",
            "-ar",
            "16000",
            "pipe:1",
        ]
    )
    audio_np = np.frombuffer(pcm, dtype=np.float32).copy()

    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    segments_gen, _ = model.transcribe(audio_np, word_timestamps=True)
    segs: list[dict[str, Any]] = []
    words: list[dict[str, Any]] = []
    for seg in segments_gen:
        s_sec = round(float(seg.start), 3)
        e_sec = round(float(seg.end), 3)
        segs.append(
            {
                "start": s_sec,
                "end": e_sec,
                "startFrame": int(round(s_sec * fps)),
                "endFrame": int(round(e_sec * fps)),
                "text": seg.text.strip(),
            }
        )
        for w in seg.words or []:
            ws = round(float(w.start), 3)
            we = round(float(w.end), 3)
            words.append(
                {
                    "word": w.word.strip(),
                    "start": ws,
                    "end": we,
                    "startFrame": int(round(ws * fps)),
                    "endFrame": int(round(we * fps)),
                }
            )
    return segs, words


def build_audio_catalog(out_catalog: Path) -> dict[str, Any]:
    sfx_dir = ROOT / "pipeline" / "sfx"
    bgm_dir = ROOT / "pipeline" / "bgm"
    bgm_preview_dir = ROOT / "output" / "studio_bgm_previews"
    public_projects_dir = ROOT / "remotion-engine" / "public" / "projects"

    manifest_meta: dict[str, dict[str, Any]] = {}
    manifest_path = sfx_dir / "manifest.json"
    if manifest_path.exists():
        try:
            data = json.loads(manifest_path.read_text(encoding="utf-8"))
            for item in data.get("bundled", []):
                rel = str(item.get("file", "")).replace("\\", "/")
                if rel:
                    manifest_meta[rel] = item
        except Exception:
            pass

    sfx_by_category: dict[str, list[dict[str, Any]]] = {}
    sfx_total = 0
    if sfx_dir.exists():
        for audio_file in sorted(sfx_dir.rglob("*")):
            if not audio_file.is_file() or audio_file.suffix.lower() not in (".ogg", ".wav", ".mp3"):
                continue
            rel = audio_file.relative_to(sfx_dir).as_posix()
            cat = rel.split("/")[0] if "/" in rel else "root"
            meta = manifest_meta.get(rel, {})
            dur_s = meta.get("duration_s")
            if dur_s is None:
                try:
                    dur_s = round(probe_duration(audio_file), 2)
                except Exception:
                    dur_s = None
            entry = {
                "name": audio_file.stem,
                "relPath": rel,
                "repoPath": f"pipeline/sfx/{rel}",
                "durationSec": dur_s,
                "bytes": audio_file.stat().st_size,
                "license": meta.get("license", "Local Synth" if cat == "cinematic" else "CC0 / Bundled"),
                "note": meta.get("attribution") or meta.get("note") or "",
            }
            sfx_by_category.setdefault(cat, []).append(entry)
            sfx_total += 1

    bgm_stems: list[dict[str, Any]] = []
    scan_dirs: list[tuple[str, Path]] = [
        ("pipeline/bgm", bgm_dir),
        ("output/studio_bgm_previews", bgm_preview_dir),
        ("remotion-engine/public/projects", public_projects_dir),
    ]
    for source_label, d in scan_dirs:
        if not d.exists():
            continue
        for f in sorted(d.rglob("*")):
            if not f.is_file() or f.suffix.lower() not in (".wav", ".mp3", ".ogg"):
                continue
            if source_label == "remotion-engine/public/projects" and "bgm" not in f.name.lower():
                continue
            try:
                dur_s = round(probe_duration(f), 2)
            except Exception:
                dur_s = None
            bgm_stems.append(
                {
                    "name": f.stem,
                    "file": f.name,
                    "source": source_label,
                    "repoPath": f.relative_to(ROOT).as_posix(),
                    "durationSec": dur_s,
                    "bytes": f.stat().st_size,
                }
            )

    bgm_generators = [
        {
            "id": "anidoodle_cinematic",
            "script": "remotion-engine/render_anidoodle_bgm.mjs",
            "command": "node remotion-engine/render_anidoodle_bgm.mjs --style cinematic --duration <sec> --seed 42 --out <wav>",
            "mood": "Dark-cinematic D aeolian evolving multi-stem score (76 BPM)",
        },
        {
            "id": "anidoodle_orchestral",
            "script": "remotion-engine/render_anidoodle_bgm.mjs",
            "command": "node remotion-engine/render_anidoodle_bgm.mjs --style orchestral --duration <sec> --seed 42 --out <wav>",
            "mood": "Heroic C dorian orchestral multi-stem score (88 BPM)",
        },
        {
            "id": "anidoodle_ambient",
            "script": "remotion-engine/render_anidoodle_bgm.mjs",
            "command": "node remotion-engine/render_anidoodle_bgm.mjs --style ambient --duration <sec> --seed 42 --out <wav>",
            "mood": "Calm F lydian atmospheric bed (64 BPM)",
        },
        {
            "id": "anidoodle_nocturne",
            "script": "remotion-engine/render_nocturne.mjs",
            "command": "node remotion-engine/render_nocturne.mjs <wav>",
            "mood": "Minimal D-minor acoustic felt-piano nocturne (60 BPM)",
        },
        {
            "id": "scipy_cinematic_score",
            "script": "pipeline/audio_master.py",
            "command": "py -3.14 pipeline/audio_master.py --cinematic-score ...",
            "mood": "4-stem evolving D-minor -> Bbmaj7 -> C-minor score with silence-before-impact drops",
        },
    ]

    catalog = {
        "bgmStems": bgm_stems,
        "bgmGenerators": bgm_generators,
        "sfxTotal": sfx_total,
        "sfxCategoryCounts": {k: len(v) for k, v in sfx_by_category.items()},
        "sfxByCategory": sfx_by_category,
    }
    out_catalog.parent.mkdir(parents=True, exist_ok=True)
    out_catalog.write_text(json.dumps(catalog, indent=2), encoding="utf-8")
    return catalog


def ensure_whisper_python() -> None:
    try:
        import faster_whisper  # type: ignore  # noqa: F401
        import numpy  # type: ignore  # noqa: F401
        return
    except ImportError:
        py_launcher = shutil.which("py")
        if py_launcher:
            res = subprocess.run([py_launcher, "-3.14", str(Path(__file__).resolve()), *sys.argv[1:]])
            sys.exit(res.returncode)
        raise


def main() -> None:
    ensure_whisper_python()
    ap = argparse.ArgumentParser(description="Prepare, master, align, and catalog an episode voiceover.")
    ap.add_argument("--episode", required=True, help="Episode slug (e.g. secret_wars)")
    ap.add_argument("--vo-dir", required=True, help="Directory with 00_*.wav .. 09_*.wav voiceover takes")
    ap.add_argument("--out-dir", required=True, help="Episode output directory (e.g. output/secret_wars)")
    ap.add_argument("--fps", type=int, default=DEFAULT_FPS)
    ap.add_argument("--intro-sec", type=float, default=DEFAULT_INTRO_SEC)
    ap.add_argument("--act-gap-sec", type=float, default=DEFAULT_ACT_GAP_SEC)
    ap.add_argument("--outro-sec", type=float, default=DEFAULT_OUTRO_SEC)
    ap.add_argument("--target-lufs", type=float, default=DEFAULT_TARGET_LUFS)
    ap.add_argument("--true-peak", type=float, default=DEFAULT_TRUE_PEAK)
    ap.add_argument("--whisper-model", default="base.en")
    ap.add_argument("--bgm-timeline", default=None, help="Optional bgm_timeline.json to synthesize dynamic BGM & audio_energy.json")
    args = ap.parse_args()

    vo_dir = (ROOT / args.vo_dir).resolve() if not Path(args.vo_dir).is_absolute() else Path(args.vo_dir)
    out_dir = (ROOT / args.out_dir).resolve() if not Path(args.out_dir).is_absolute() else Path(args.out_dir)
    tmp_dir = out_dir / "clean_acts"
    out_master_wav = out_dir / f"{args.episode}_master_vo.wav"
    public_audio_dir = ROOT / "remotion-engine" / "public" / "audio" / args.episode
    public_master_wav = public_audio_dir / f"{args.episode}_master_vo.wav"
    out_alignment = out_dir / "whisper_alignment.json"
    camel = to_camel_case(args.episode)
    remotion_alignment = ROOT / "remotion-engine" / "src" / "explainer25d" / f"{camel}Alignment.json"
    out_catalog = out_dir / "audio_catalog.json"

    takes = find_numbered_takes(vo_dir)
    acts_meta, total_dur, lufs, tp = stitch_and_master(
        takes=takes,
        tmp_dir=tmp_dir,
        out_wav=out_master_wav,
        intro_sec=args.intro_sec,
        act_gap_sec=args.act_gap_sec,
        outro_sec=args.outro_sec,
        target_lufs=args.target_lufs,
        true_peak_limit=args.true_peak,
        fps=args.fps,
    )

    public_audio_dir.mkdir(parents=True, exist_ok=True)
    shutil.copy2(out_master_wav, public_master_wav)

    segs, words = run_whisper_cpu(out_master_wav, args.whisper_model, args.fps)

    # Pre-bake sorted non-overlapping 9-shape viseme spans for O(log N) lookup in Remotion
    if str(ROOT) not in sys.path:
        sys.path.insert(0, str(ROOT))
    from pipeline.sync_short_core import build_viseme_timeline, write_json_utf8_no_bom

    viseme_spans = build_viseme_timeline(words, fps=args.fps, lead_frames=1, min_hold_frames=2)
    out_visemes = out_dir / "viseme_timeline.json"
    write_json_utf8_no_bom(
        out_visemes,
        {"episode": args.episode, "fps": args.fps, "visemeSpans": viseme_spans},
    )

    outro_start_sec = acts_meta[-1]["endSec"] if acts_meta else args.intro_sec
    total_frames = int(round(total_dur * args.fps))
    outro_start_frame = int(round(outro_start_sec * args.fps))

    alignment_payload = {
        "episode": args.episode,
        "fps": args.fps,
        "masterAudio": f"audio/{args.episode}/{out_master_wav.name}",
        "introSec": args.intro_sec,
        "actGapSec": args.act_gap_sec,
        "outroSec": args.outro_sec,
        "outroStartSec": round(outro_start_sec, 3),
        "outroStartFrame": outro_start_frame,
        "totalDurationSec": total_dur,
        "totalFrames30fps": total_frames,
        "loudness": {"integratedLufs": lufs, "truePeakDbtp": tp},
        "acts": acts_meta,
        "segments": segs,
        "words": words,
        "visemeSpans": viseme_spans,
    }
    write_json_utf8_no_bom(out_alignment, alignment_payload)
    remotion_alignment.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(out_alignment, remotion_alignment)

    # Optional dynamic vibe-switching multi-BGM synthesis & audio_energy.json telemetry
    bgm_info = ""
    if args.bgm_timeline:
        from pipeline.bgm_director import build_dynamic_bgm_from_file

        tl_path = (ROOT / args.bgm_timeline).resolve() if not Path(args.bgm_timeline).is_absolute() else Path(args.bgm_timeline)
        out_bgm_wav = public_audio_dir / "bgm_dynamic_master.wav"
        out_energy = out_dir / "audio_energy.json"
        energy = build_dynamic_bgm_from_file(
            timeline_path=tl_path,
            out_wav=out_bgm_wav,
            out_energy=out_energy,
            duration_sec=total_dur,
            vo_path=out_master_wav,
            fps=args.fps,
        )
        bgm_info = f"Dynamic BGM: {out_bgm_wav} ({len(energy['segments'])} mood cues) | Energy -> {out_energy}"

    catalog = build_audio_catalog(out_catalog)

    mins = int(total_dur // 60)
    secs = total_dur - mins * 60
    print(f"Episode Ready: {args.episode}")
    print(f"Master WAV (output): {out_master_wav}")
    print(f"Master WAV (public): {public_master_wav}")
    print(f"Duration: {mins:02d}:{secs:05.2f} ({total_dur:.3f}s / {total_frames} frames @ {args.fps}fps)")
    print(f"Loudness: {lufs:.1f} LUFS | True Peak: {tp:.1f} dBTP")
    print(f"Whisper: {len(segs)} segments, {len(words)} words, {len(viseme_spans)} visemes -> {out_alignment} & {out_visemes}")
    if bgm_info:
        print(bgm_info)
    print(f"Catalog: {catalog['sfxTotal']} SFX files, {len(catalog['bgmStems'])} BGM stems -> {out_catalog}")


if __name__ == "__main__":
    main()
