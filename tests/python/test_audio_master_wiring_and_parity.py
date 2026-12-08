"""Unit tests for audio presets, CLI wiring, --props gating, memmap streaming, and A/B chunked sosfilt parity."""
from __future__ import annotations

import json
import sys
import tempfile
import unittest
import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, sosfilt_zi

REPO_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO_ROOT / "pipeline"))

import audio_master  # noqa: E402
import run_pipeline  # noqa: E402


class TestAudioMasterWiringAndParity(unittest.TestCase):
    def test_pipeline_config_has_exact_delivery_presets(self) -> None:
        cfg = json.loads((REPO_ROOT / "pipeline_config.json").read_text(encoding="utf-8"))
        self.assertEqual(cfg["project"]["aspect"], "9:16")
        audio = cfg["audio"]
        self.assertEqual(audio["deliveryPreset"], "reels_shortform")
        presets = audio["deliveryPresets"]
        self.assertEqual(presets["youtube_longform"], {"targetLufs": -14.0, "truePeakLimit": -1.0})
        self.assertEqual(presets["reels_shortform"], {"targetLufs": -14.0, "truePeakLimit": -1.0})
        self.assertEqual(presets["broadcast_safe"], {"targetLufs": -16.0, "truePeakLimit": -2.0})

    def test_run_pipeline_wires_audio_flags_and_gates_props(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            cfg = json.loads((REPO_ROOT / "pipeline_config.json").read_text(encoding="utf-8"))
            cfg["audio"]["deliveryPreset"] = "broadcast_safe"
            cfg["audio"]["musicDuckDb"] = -18.0
            cfg["audio"]["beatSync"] = False

            settings = run_pipeline.resolve_audio_settings(cfg)
            self.assertEqual(settings["targetLufs"], -16.0)
            self.assertEqual(settings["truePeakLimit"], -2.0)
            self.assertEqual(settings["musicDuckDb"], -18.0)
            self.assertFalse(settings["beatSync"])

            # Talking-head remotion_props.json without shots/acts should NOT be forwarded as --props
            talking_props = tmp / "remotion_props.json"
            talking_props.write_text(json.dumps({"projectTitle": "demo", "cues": []}), encoding="utf-8")
            cmd_no_props = run_pipeline.build_audio_master_command(
                raw_render=tmp / "raw.mp4",
                video_path=tmp / "src.mp4",
                cues_path=tmp / "cues.json",
                master_mp4=tmp / "master.mp4",
                audio_settings=settings,
                timeline_props=talking_props,
            )
            self.assertNotIn("--props", cmd_no_props)
            self.assertIn("--true-peak", cmd_no_props)
            self.assertEqual(cmd_no_props[cmd_no_props.index("--true-peak") + 1], "-2.0")
            self.assertIn("--music-duck-db", cmd_no_props)
            self.assertEqual(cmd_no_props[cmd_no_props.index("--music-duck-db") + 1], "-18.0")
            self.assertIn("--no-beat-sync", cmd_no_props)
            self.assertIn("--sfx-kit", cmd_no_props)

            # Validated timeline JSON with shots/acts IS forwarded via --props
            timeline_props = tmp / "timeline.json"
            timeline_props.write_text(json.dumps({"shots": [{"t": 0.0, "dur": 2.0}]}), encoding="utf-8")
            cmd_with_props = run_pipeline.build_audio_master_command(
                raw_render=tmp / "raw.mp4",
                video_path=tmp / "src.mp4",
                cues_path=tmp / "cues.json",
                master_mp4=tmp / "master.mp4",
                audio_settings=settings,
                timeline_props=timeline_props,
            )
            self.assertIn("--props", cmd_with_props)
            self.assertEqual(cmd_with_props[cmd_with_props.index("--props") + 1], str(timeline_props))

    def test_audio_master_cli_preset_resolution(self) -> None:
        self.assertEqual(audio_master.resolve_cli_targets("broadcast_safe", None, None), (-16.0, -2.0))
        self.assertEqual(audio_master.resolve_cli_targets("youtube_longform", None, None), (-14.0, -1.0))
        self.assertEqual(audio_master.resolve_cli_targets("broadcast_safe", -15.0, -1.5), (-15.0, -1.5))

    def test_chunked_sosfilt_zero_boundary_clicks_and_parity(self) -> None:
        # 12s clip (> 8 chunks of 65536 @ 48kHz) stays tiny in RAM while exercising multiple boundaries
        sr = audio_master.SR
        dur_s = 12.0
        n = int(sr * dur_s)
        t = np.arange(n, dtype=np.float64) / sr

        # Composite stereo test signal: 30Hz sub rumble + 100Hz bass + 1kHz vocal + 5kHz shimmer
        rumble = 0.25 * np.sin(2.0 * np.pi * 30.0 * t)
        bass = 0.20 * np.sin(2.0 * np.pi * 100.0 * t)
        mid = 0.35 * np.sin(2.0 * np.pi * 1000.0 * t)
        shimmer = 0.15 * np.sin(2.0 * np.pi * 5000.0 * t)
        sig = np.stack([rumble + bass + mid + shimmer, rumble + bass + mid * 0.9 + shimmer], axis=1).astype(np.float32)

        # 1) Chunked sosfilt must match single-pass sosfilt (zero boundary discontinuity)
        hp_sos = butter(4, 75.0, btype="high", fs=sr, output="sos")
        zi = sosfilt_zi(hp_sos)[:, :, None] * sig[0:1, :].astype(np.float64)
        ref_full, _ = sosfilt(hp_sos, sig.astype(np.float64), axis=0, zi=zi)
        chunked = audio_master.highpass_dialogue(sig, cutoff_hz=75.0, sr=sr, chunk_size=65536)
        self.assertLess(float(np.max(np.abs(chunked - ref_full.astype(np.float32)))), 1e-5)

        # Explicitly inspect 65536-sample boundaries for any discontinuity click
        for b in range(65536, n - 64, 65536):
            boundary_jump = float(np.max(np.abs(chunked[b] - chunked[b - 1])))
            local_max_step = float(np.max(np.abs(np.diff(chunked[b - 64 : b + 64], axis=0))))
            self.assertLessEqual(boundary_jump, local_max_step + 1e-6)

        # 2) A/B comparison against sosfiltfilt reference for highpass_dialogue (skipping 0.2s startup)
        ref_filtfilt = sosfiltfilt(hp_sos, sig.astype(np.float64), axis=0).astype(np.float32)
        rms_chunked_db = 20.0 * np.log10(float(np.sqrt(np.mean(chunked[sr:] ** 2))) + 1e-9)
        rms_filtfilt_db = 20.0 * np.log10(float(np.sqrt(np.mean(ref_filtfilt[sr:] ** 2))) + 1e-9)
        self.assertLess(abs(rms_chunked_db - rms_filtfilt_db), 0.25)

        # Verify 30Hz rumble was strongly attenuated (>20 dB)
        rumble_only = np.stack([rumble, rumble], axis=1).astype(np.float32)
        rumble_hp = audio_master.highpass_dialogue(rumble_only, cutoff_hz=75.0, sr=sr)
        attenuation_db = 20.0 * np.log10(float(np.sqrt(np.mean(rumble_hp[sr:] ** 2))) / float(np.sqrt(np.mean(rumble_only[sr:] ** 2))))
        self.assertLess(attenuation_db, -20.0)

        # 3) A/B comparison for apply_vocal_pocket_eq (chunked algebraic-complement vs sosfiltfilt)
        presence = np.ones((n, 1), dtype=np.float32)
        pocket_chunked = audio_master.apply_vocal_pocket_eq(sig, presence, extra_duck_db=-5.0, sr=sr)

        bp4 = butter(4, [380.0, 2800.0], btype="band", fs=sr, output="sos")
        band_ff = sosfiltfilt(bp4, sig.astype(np.float64), axis=0).astype(np.float32)
        pocket_lin = 10.0 ** (-5.0 / 20.0)
        pocket_ff = (sig - band_ff) + band_ff * pocket_lin

        p_chunk_db = 20.0 * np.log10(float(np.sqrt(np.mean(pocket_chunked[sr:] ** 2))) + 1e-9)
        p_ff_db = 20.0 * np.log10(float(np.sqrt(np.mean(pocket_ff[sr:] ** 2))) + 1e-9)
        self.assertLess(abs(p_chunk_db - p_ff_db), 0.5)

        # Verify 1kHz speech-band pocket is actually ducked (~ -5 dB)
        mid_only = np.stack([mid, mid], axis=1).astype(np.float32)
        mid_ducked = audio_master.apply_vocal_pocket_eq(mid_only, presence, extra_duck_db=-5.0, sr=sr)
        mid_duck_db = 20.0 * np.log10(float(np.sqrt(np.mean(mid_ducked[sr:] ** 2))) / float(np.sqrt(np.mean(mid_only[sr:] ** 2))))
        self.assertAlmostEqual(mid_duck_db, -5.0, delta=0.3)

    def test_memmap_write_wav_streaming(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            n = 150000  # > 2 * 65536 chunks
            mm = audio_master._create_memmap(tmp / "mix.f32le", (n, 2), dtype=np.float32)
            try:
                mm[:, 0] = 0.25
                mm[:, 1] = -0.25
                wav_out = tmp / "out.wav"
                audio_master.write_wav_float32_as_16(wav_out, mm, sr=48000)
                with wave.open(str(wav_out), "rb") as wf:
                    self.assertEqual(wf.getnframes(), n)
                    self.assertEqual(wf.getnchannels(), 2)
            finally:
                audio_master._close_memmap(mm)


if __name__ == "__main__":
    unittest.main()
