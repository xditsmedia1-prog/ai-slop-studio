#!/usr/bin/env python3
"""
Sample-exact splitting of Secret Wars master VO and BGM into Part 1 and Part 2 assets.

All outputs are 48 kHz stereo pcm_s16le (1,600 samples per 30 fps frame).
12 ms (576 samples) micro-fades are applied across speech splice boundaries to
guarantee zero clicks while preserving exact sample and frame alignment.
"""

from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import wave
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = REPO_ROOT / "remotion-engine" / "public" / "audio" / "secret_wars"
ALIGNMENT_JSON = REPO_ROOT / "remotion-engine" / "src" / "explainer25d" / "secretWarsAlignment.json"

MASTER_VO = AUDIO_DIR / "secret_wars_master_vo.wav"
MASTER_BGM = AUDIO_DIR / "secret_wars_bgm.wav"

PART1_VO = AUDIO_DIR / "secret_wars_part1_vo.wav"
PART1_BGM = AUDIO_DIR / "secret_wars_part1_bgm.wav"
PART2_VO = AUDIO_DIR / "secret_wars_part2_vo.wav"
PART2_BGM = AUDIO_DIR / "secret_wars_part2_bgm.wav"

SAMPLE_RATE = 48000
CHANNELS = 2
FPS = 30
SAMPLES_PER_FRAME = SAMPLE_RATE // FPS  # 1600
MICRO_FADE_MS = 12
MICRO_FADE_SAMPLES = int(round(SAMPLE_RATE * MICRO_FADE_MS / 1000.0))  # 576

# Part 1 VO exact sample geometry (Total: 37,376,000 samples = 23,360 frames = 778.6667s)
P1_SEG_A_END_SAMPLE = int(round(579.941 * SAMPLE_RATE))  # 27,837,168 (Act 3 end)
P1_SEG_A_PADDED_SAMPLES = 27_868_800  # 17,418 frames = 580.600s
P1_SEG_B_START_SAMPLE = 30_265_600  # 630.5333s (frame 18,916: "Now let the clock hit zero.")
P1_SEG_B_END_SAMPLE = 39_532_800  # 823.600s (frame 24,708: end of Act 5)
P1_SEG_B_LEN_SAMPLES = P1_SEG_B_END_SAMPLE - P1_SEG_B_START_SAMPLE  # 9,267,200 (5,792 frames)
P1_OUTRO_SILENCE_SAMPLES = 240_000  # 150 frames = 5.000s
P1_VO_TOTAL_SAMPLES = 37_376_000  # 23,360 frames = 778.6667s

# Part 1 BGM exact sample geometry (780.0s = 23,400 frames)
P1_BGM_TOTAL_SAMPLES = int(round(780.0 * SAMPLE_RATE))  # 37,440,000

# Part 2 VO exact sample geometry (Total: 28,416,000 samples = 17,760 frames = 592.000s)
P2_SEG_A_START_SAMPLE = 38_035_200  # 792.400s (frame 23,772: Beat27WhiteoutZeroUniverses)
P2_SEG_A_END_SAMPLE = 39_532_800  # 823.600s (frame 24,708)
P2_SEG_A_LEN_SAMPLES = P2_SEG_A_END_SAMPLE - P2_SEG_A_START_SAMPLE  # 1,497,600 (936 frames)
P2_TITLE_SLAM_SILENCE_SAMPLES = 96_000  # 60 frames = 2.000s
P2_SEG_C_START_SAMPLE = 39_532_800  # 823.600s (frame 24,708: Act 6 start)
P2_SEG_C_END_SAMPLE = 66_355_200  # 1382.400s (frame 41,472: end of Act 9 + 4.0s outro)
P2_SEG_C_LEN_SAMPLES = P2_SEG_C_END_SAMPLE - P2_SEG_C_START_SAMPLE  # 26,822,400 (16,764 frames)
P2_VO_TOTAL_SAMPLES = 28_416_000  # 17,760 frames = 592.000s

# Part 2 BGM exact sample geometry (594.0s = 17,820 frames)
P2_BGM_TOTAL_SAMPLES = int(round(594.0 * SAMPLE_RATE))  # 28,512,000


def _run(cmd: list[str]) -> subprocess.CompletedProcess[str]:
    proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if proc.returncode != 0:
        raise RuntimeError(
            f"Command failed (exit {proc.returncode}): {' '.join(cmd)}\n"
            f"STDERR:\n{proc.stderr}"
        )
    return proc


def _atomic_ffmpeg(args: list[str], out_path: Path) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = out_path.with_name(f".{out_path.stem}.tmp{out_path.suffix}")
    if tmp_path.exists():
        tmp_path.unlink()
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", *args, str(tmp_path)]
    try:
        _run(cmd)
        os.replace(tmp_path, out_path)
    except Exception:
        if tmp_path.exists():
            tmp_path.unlink()
        raise


def verify_alignment_boundaries() -> dict[str, Any]:
    """Verify exact act/segment boundaries in secretWarsAlignment.json match sample math."""
    with open(ALIGNMENT_JSON, "r", encoding="utf-8") as f:
        data = json.load(f)

    acts = {a["act"]: a for a in data["acts"]}
    act3 = acts[3]
    act4 = acts[4]
    act5 = acts[5]
    act6 = acts[6]

    assert abs(act3["endSec"] - 579.941) < 1e-6, f"Unexpected Act 3 endSec: {act3}"
    assert act3["endFrame"] == 17398, f"Unexpected Act 3 endFrame: {act3}"
    assert act4["startFrame"] == 17418, f"Unexpected Act 4 startFrame: {act4}"
    assert act6["startFrame"] == 24708, f"Unexpected Act 6 startFrame: {act6}"

    segs = data["segments"]
    beat20_start = next(s for s in segs if s.get("startFrame") == 18916)
    beat27_start = next(s for s in segs if s.get("startFrame") == 23772)
    act5_end_seg = next(s for s in segs if s.get("endFrame") == 24683)

    return {
        "act3": act3,
        "act4": act4,
        "act5": act5,
        "act6": act6,
        "beat20_start": beat20_start,
        "beat27_start": beat27_start,
        "act5_end_seg": act5_end_seg,
        "totalFrames30fps": data["totalFrames30fps"],
        "totalDurationSec": data["totalDurationSec"],
    }


def build_part1_vo(src: Path, dst: Path) -> None:
    """Build secret_wars_part1_vo.wav with exact 37,376,000 samples (23,360 frames)."""
    assert P1_SEG_A_PADDED_SAMPLES + P1_SEG_B_LEN_SAMPLES + P1_OUTRO_SILENCE_SAMPLES == P1_VO_TOTAL_SAMPLES

    seg_a_fade_start = P1_SEG_A_END_SAMPLE - MICRO_FADE_SAMPLES
    seg_b_fade_out_start = P1_SEG_B_LEN_SAMPLES - MICRO_FADE_SAMPLES

    filter_complex = ";".join([
        # Segment A: [0 .. 579.941s] + 12 ms fade-out + silence pad to 27,868,800 samples
        (
            f"[0:a]atrim=start_sample=0:end_sample={P1_SEG_A_END_SAMPLE},"
            f"asetpts=PTS-STARTPTS,"
            f"afade=t=out:start_sample={seg_a_fade_start}:nb_samples={MICRO_FADE_SAMPLES},"
            f"apad=whole_len={P1_SEG_A_PADDED_SAMPLES},"
            f"atrim=end_sample={P1_SEG_A_PADDED_SAMPLES},"
            f"asetpts=PTS-STARTPTS[segA]"
        ),
        # Segment B: [30,265,600 .. 39,532,800] + 12 ms fade-in + 12 ms fade-out
        (
            f"[0:a]atrim=start_sample={P1_SEG_B_START_SAMPLE}:end_sample={P1_SEG_B_END_SAMPLE},"
            f"asetpts=PTS-STARTPTS,"
            f"afade=t=in:start_sample=0:nb_samples={MICRO_FADE_SAMPLES},"
            f"afade=t=out:start_sample={seg_b_fade_out_start}:nb_samples={MICRO_FADE_SAMPLES}[segB]"
        ),
        # Segment C: 5.000s (240,000 samples) stereo silence
        (
            f"anullsrc=r={SAMPLE_RATE}:cl=stereo,"
            f"atrim=end_sample={P1_OUTRO_SILENCE_SAMPLES},"
            f"asetpts=PTS-STARTPTS[segC]"
        ),
        # Concatenate A + B + C and clamp exact sample count
        (
            f"[segA][segB][segC]concat=n=3:v=0:a=1,"
            f"apad=whole_len={P1_VO_TOTAL_SAMPLES},"
            f"atrim=end_sample={P1_VO_TOTAL_SAMPLES},"
            f"asetpts=PTS-STARTPTS[out]"
        ),
    ])

    _atomic_ffmpeg(
        [
            "-i", str(src),
            "-filter_complex", filter_complex,
            "-map", "[out]",
            "-c:a", "pcm_s16le",
            "-ar", str(SAMPLE_RATE),
            "-ac", str(CHANNELS),
        ],
        dst,
    )


def build_part2_vo(src: Path, dst: Path) -> None:
    """Build secret_wars_part2_vo.wav with exact 28,416,000 samples (17,760 frames)."""
    assert P2_SEG_A_LEN_SAMPLES + P2_TITLE_SLAM_SILENCE_SAMPLES + P2_SEG_C_LEN_SAMPLES == P2_VO_TOTAL_SAMPLES

    seg_a_fade_out_start = P2_SEG_A_LEN_SAMPLES - MICRO_FADE_SAMPLES

    filter_complex = ";".join([
        # Segment A: [38,035,200 .. 39,532,800] + 12 ms micro-fades at both boundaries
        (
            f"[0:a]atrim=start_sample={P2_SEG_A_START_SAMPLE}:end_sample={P2_SEG_A_END_SAMPLE},"
            f"asetpts=PTS-STARTPTS,"
            f"afade=t=in:start_sample=0:nb_samples={MICRO_FADE_SAMPLES},"
            f"afade=t=out:start_sample={seg_a_fade_out_start}:nb_samples={MICRO_FADE_SAMPLES}[segA]"
        ),
        # Segment B: 2.000s (96,000 samples) stereo silence
        (
            f"anullsrc=r={SAMPLE_RATE}:cl=stereo,"
            f"atrim=end_sample={P2_TITLE_SLAM_SILENCE_SAMPLES},"
            f"asetpts=PTS-STARTPTS[segB]"
        ),
        # Segment C: [39,532,800 .. 66,355,200] + 12 ms micro-fade-in at start
        (
            f"[0:a]atrim=start_sample={P2_SEG_C_START_SAMPLE}:end_sample={P2_SEG_C_END_SAMPLE},"
            f"asetpts=PTS-STARTPTS,"
            f"afade=t=in:start_sample=0:nb_samples={MICRO_FADE_SAMPLES}[segC]"
        ),
        # Concatenate A + B + C and clamp exact sample count
        (
            f"[segA][segB][segC]concat=n=3:v=0:a=1,"
            f"apad=whole_len={P2_VO_TOTAL_SAMPLES},"
            f"atrim=end_sample={P2_VO_TOTAL_SAMPLES},"
            f"asetpts=PTS-STARTPTS[out]"
        ),
    ])

    _atomic_ffmpeg(
        [
            "-i", str(src),
            "-filter_complex", filter_complex,
            "-map", "[out]",
            "-c:a", "pcm_s16le",
            "-ar", str(SAMPLE_RATE),
            "-ac", str(CHANNELS),
        ],
        dst,
    )


def build_trimmed_bgm(src: Path, dst: Path, total_samples: int) -> None:
    """Trim BGM WAV to exact sample count at 48 kHz stereo pcm_s16le."""
    af = f"atrim=start_sample=0:end_sample={total_samples},asetpts=PTS-STARTPTS"
    _atomic_ffmpeg(
        [
            "-i", str(src),
            "-af", af,
            "-c:a", "pcm_s16le",
            "-ar", str(SAMPLE_RATE),
            "-ac", str(CHANNELS),
        ],
        dst,
    )


def probe_wav(path: Path) -> dict[str, Any]:
    """Read ffprobe stream metadata + exact PCM sample count."""
    proc = _run([
        "ffprobe",
        "-v", "error",
        "-show_entries", "stream=codec_name,sample_fmt,sample_rate,channels,duration,duration_ts:format=duration,size",
        "-of", "json",
        str(path),
    ])
    meta = json.loads(proc.stdout)
    stream = meta["streams"][0]
    with wave.open(str(path), "rb") as w:
        wave_samples = w.getnframes()
        wave_sr = w.getframerate()
        wave_ch = w.getnchannels()
        wave_sw = w.getsampwidth()

    duration_sec = float(stream["duration"])
    frames_30fps = wave_samples / SAMPLES_PER_FRAME
    return {
        "file": str(path),
        "codec_name": stream["codec_name"],
        "sample_fmt": stream["sample_fmt"],
        "sample_rate": int(stream["sample_rate"]),
        "channels": int(stream["channels"]),
        "duration_sec": duration_sec,
        "duration_ts": int(stream["duration_ts"]),
        "wave_samples": wave_samples,
        "wave_sr": wave_sr,
        "wave_ch": wave_ch,
        "wave_sampwidth": wave_sw,
        "frames_30fps": frames_30fps,
        "size_bytes": int(meta["format"]["size"]),
    }


def measure_loudness(path: Path) -> dict[str, float]:
    """Measure integrated LUFS, true peak dBTP, and LRA using FFmpeg loudnorm."""
    proc = _run([
        "ffmpeg",
        "-hide_banner",
        "-nostats",
        "-i", str(path),
        "-af", "loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json",
        "-f", "null",
        "-",
    ])
    matches = re.findall(r"\{[^{}]*\"input_i\"[^{}]*\}", proc.stderr, flags=re.DOTALL)
    if not matches:
        raise RuntimeError(f"Could not parse loudnorm JSON for {path}:\n{proc.stderr}")
    ln = json.loads(matches[-1])
    return {
        "integrated_lufs": float(ln["input_i"]),
        "true_peak_dbtp": float(ln["input_tp"]),
        "lra": float(ln["input_lra"]),
        "thresh": float(ln["input_thresh"]),
    }


def apply_linear_gain_if_needed(path: Path, loudness: dict[str, float]) -> tuple[bool, dict[str, float]]:
    """
    If VO integrated LUFS is outside [-14.5, -13.5] or true peak > -1.0 dBTP,
    apply exact two-pass linear loudnorm (or gain) to keep within -14.0 ±0.5 LUFS and <= -1.0 dBTP.
    """
    lufs = loudness["integrated_lufs"]
    tp = loudness["true_peak_dbtp"]
    if -14.5 <= lufs <= -13.5 and tp <= -1.0:
        return False, loudness

    # Measure with loudnorm target -14.0 / -1.0 and apply two-pass linear normalization
    probe_proc = _run([
        "ffmpeg", "-hide_banner", "-nostats", "-i", str(path),
        "-af", "loudnorm=I=-14.0:TP=-1.0:LRA=11:print_format=json",
        "-f", "null", "-",
    ])
    matches = re.findall(r"\{[^{}]*\"input_i\"[^{}]*\}", probe_proc.stderr, flags=re.DOTALL)
    ln = json.loads(matches[-1])
    af = (
        f"loudnorm=I=-14.0:TP=-1.0:LRA=11:linear=true:"
        f"measured_I={ln['input_i']}:measured_TP={ln['input_tp']}:"
        f"measured_LRA={ln['input_lra']}:measured_thresh={ln['input_thresh']}:"
        f"offset={ln['target_offset']}"
    )
    _atomic_ffmpeg(
        [
            "-i", str(path),
            "-af", af,
            "-c:a", "pcm_s16le",
            "-ar", str(SAMPLE_RATE),
            "-ac", str(CHANNELS),
        ],
        path,
    )
    return True, measure_loudness(path)


def main() -> int:
    for src in (MASTER_VO, MASTER_BGM, ALIGNMENT_JSON):
        if not src.exists():
            print(f"ERROR: Missing required input: {src}", file=sys.stderr)
            return 1

    boundaries = verify_alignment_boundaries()
    print("=== Verified Alignment Boundaries ===")
    print(f"Act 3 end:     {boundaries['act3']['endSec']}s (frame {boundaries['act3']['endFrame']})")
    print(f"Act 4 start:   {boundaries['act4']['startSec']}s (frame {boundaries['act4']['startFrame']})")
    print(
        f"Beat 20 start: {boundaries['beat20_start']['start']}s "
        f"(frame {boundaries['beat20_start']['startFrame']}, \"{boundaries['beat20_start']['text']}\")"
    )
    print(
        f"Beat 27 start: {boundaries['beat27_start']['start']}s "
        f"(frame {boundaries['beat27_start']['startFrame']}, \"{boundaries['beat27_start']['text']}\")"
    )
    print(
        f"Act 5 end seg: {boundaries['act5_end_seg']['end']}s "
        f"(frame {boundaries['act5_end_seg']['endFrame']}, \"{boundaries['act5_end_seg']['text']}\")"
    )
    print(f"Act 6 start:   {boundaries['act6']['startSec']}s (frame {boundaries['act6']['startFrame']})")
    print(f"Master total:  {boundaries['totalDurationSec']}s ({boundaries['totalFrames30fps']} frames @ 30fps)")

    print("\n=== Generating Split WAVs ===")
    build_part1_vo(MASTER_VO, PART1_VO)
    build_trimmed_bgm(MASTER_BGM, PART1_BGM, P1_BGM_TOTAL_SAMPLES)
    build_part2_vo(MASTER_VO, PART2_VO)
    build_trimmed_bgm(MASTER_BGM, PART2_BGM, P2_BGM_TOTAL_SAMPLES)

    targets = [
        ("part1_vo", PART1_VO, P1_VO_TOTAL_SAMPLES, True),
        ("part1_bgm", PART1_BGM, P1_BGM_TOTAL_SAMPLES, False),
        ("part2_vo", PART2_VO, P2_VO_TOTAL_SAMPLES, True),
        ("part2_bgm", PART2_BGM, P2_BGM_TOTAL_SAMPLES, False),
    ]

    results: dict[str, Any] = {}
    print("\n=== Verification (ffprobe + Loudness) ===")
    for name, path, expected_samples, check_vo_spec in targets:
        probe = probe_wav(path)
        assert probe["wave_samples"] == expected_samples, (
            f"{name}: expected {expected_samples} samples, got {probe['wave_samples']}"
        )
        assert probe["duration_ts"] == expected_samples, (
            f"{name}: ffprobe duration_ts {probe['duration_ts']} != {expected_samples}"
        )
        assert probe["sample_rate"] == SAMPLE_RATE
        assert probe["channels"] == CHANNELS
        assert probe["codec_name"] == "pcm_s16le"

        loud = measure_loudness(path)
        adjusted = False
        pre_loud = dict(loud)
        if check_vo_spec:
            adjusted, loud = apply_linear_gain_if_needed(path, loud)
            if adjusted:
                probe = probe_wav(path)
                assert probe["wave_samples"] == expected_samples

        in_vo_spec = (-14.5 <= loud["integrated_lufs"] <= -13.5) and (loud["true_peak_dbtp"] <= -1.0)
        results[name] = {
            "probe": probe,
            "pre_adjust_loudness": pre_loud,
            "adjusted": adjusted,
            "loudness": loud,
            "in_vo_spec": in_vo_spec,
        }
        print(
            f"[{name}] {path.name}: "
            f"samples={probe['wave_samples']:,}, "
            f"duration={probe['duration_sec']:.6f}s, "
            f"frames_30fps={probe['frames_30fps']:.4f}, "
            f"codec={probe['codec_name']} {probe['sample_rate']}Hz {probe['channels']}ch, "
            f"LUFS={loud['integrated_lufs']:.2f}, "
            f"dBTP={loud['true_peak_dbtp']:.2f}, "
            f"adjusted={adjusted}"
            + (f" (VO spec pass={in_vo_spec})" if check_vo_spec else "")
        )

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
