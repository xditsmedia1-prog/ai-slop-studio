"""Offline unit tests for pipeline.bgm_director and pre-baked viseme timeline export."""
from __future__ import annotations

import json
import tempfile
import unittest
import wave
from pathlib import Path
from unittest import mock

import numpy as np

from pipeline import bgm_director
from pipeline.sync_short_core import build_viseme_timeline, word_to_viseme_sequence


def _write_test_wav(path: Path, stereo: np.ndarray, sr: int = bgm_director.SR) -> None:
    clipped = np.clip(stereo, -0.98, 0.98)
    pcm = (clipped * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


class TestBgmDirector(unittest.TestCase):
    def test_all_6_mood_synthesizers_produce_finite_non_silent_stereo(self) -> None:
        self.assertEqual(len(bgm_director.MOOD_PROFILES), 6)
        rms_by_mood: dict[str, float] = {}
        for mood in bgm_director.MOOD_PROFILES:
            stem = bgm_director.synthesize_mood_stem(mood, duration_sec=2.0, sr=bgm_director.SR)
            self.assertEqual(stem.ndim, 2)
            self.assertEqual(stem.shape[1], 2)
            self.assertEqual(stem.dtype, np.float32)
            self.assertTrue(np.all(np.isfinite(stem)), f"Non-finite sample in mood {mood}")
            rms = float(np.sqrt(np.mean(stem ** 2)))
            self.assertGreater(rms, 0.01, f"Mood {mood} is unexpectedly silent (rms={rms})")
            self.assertLessEqual(float(np.max(np.abs(stem))), 0.95)
            rms_by_mood[mood] = rms

        # twist_drop must sit significantly quieter than combat_surge
        self.assertLess(rms_by_mood["twist_drop"], rms_by_mood["combat_surge"] * 0.4)

    def test_dropin_folder_override_resolution(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            bgm_dir = Path(td)
            mood_dir = bgm_dir / "hero_march"
            mood_dir.mkdir(parents=True)
            t = np.arange(bgm_director.SR, dtype=np.float64) / bgm_director.SR
            sig = np.stack([np.sin(2 * np.pi * 440 * t) * 0.4, np.sin(2 * np.pi * 440 * t) * 0.4], axis=1)
            sig_f32 = sig.astype(np.float32)
            _write_test_wav(mood_dir / "01_custom_hero.wav", sig_f32)

            with mock.patch.object(bgm_director.audio_master, "decode_audio_stereo", return_value=sig_f32):
                stem, source = bgm_director.resolve_mood_stem("hero_march", duration_sec=1.5, bgm_dir=bgm_dir)
            self.assertEqual(source, "dropin:hero_march/01_custom_hero.wav")
            self.assertEqual(stem.shape, (int(round(1.5 * bgm_director.SR)), 2))
            self.assertTrue(np.all(np.isfinite(stem)))

            # Empty mood falls back to local deterministic synthesis
            fb_stem, fb_source = bgm_director.resolve_mood_stem("dread_doom", duration_sec=1.0, bgm_dir=bgm_dir)
            self.assertEqual(fb_source, "synth:dread_doom")
            self.assertEqual(fb_stem.shape[0], bgm_director.SR)

    def test_crossfade_impact_cut_and_silence_drop_continuity(self) -> None:
        cues = [
            {"mood": "mystery_pulse", "startSec": 0.0, "endSec": 2.0},
            {"mood": "dread_doom", "startSec": 2.0, "endSec": 4.0, "transition": "crossfade", "transitionSec": 0.6},
            {"mood": "combat_surge", "startSec": 4.0, "endSec": 6.0, "transition": "impact_cut"},
            {"mood": "hero_march", "startSec": 6.0, "endSec": 8.0, "transition": "silence_drop", "dropSec": 0.5},
        ]
        with tempfile.TemporaryDirectory() as td:
            mix, energy = bgm_director.render_dynamic_bgm(
                cues, total_duration_sec=8.0, bgm_dir=Path(td), fps=30, bed_db=-19.0
            )
            self.assertEqual(mix.shape, (8 * bgm_director.SR, 2))
            self.assertTrue(np.all(np.isfinite(mix)))
            self.assertLessEqual(float(np.max(np.abs(mix))), 0.95)
            self.assertEqual(energy["totalFrames"], 240)
            self.assertEqual(len(energy["rms"]), 240)
            self.assertEqual(len(energy["bass"]), 240)
            self.assertEqual(len(energy["presence"]), 240)
            self.assertEqual(len(energy["activeMoodByFrame"]), 240)
            for key in ("rms", "bass", "presence"):
                for val in energy[key]:
                    self.assertGreaterEqual(val, 0.0)
                    self.assertLessEqual(val, 1.0)

            # Confirm silence_drop dips RMS noticeably right before t=6.0s (frames 168..178)
            pre_drop_mean = float(np.mean(energy["rms"][130:155]))
            in_drop_mean = float(np.mean(energy["rms"][168:178]))
            self.assertLess(in_drop_mean, pre_drop_mean * 0.45)

    def test_dialogue_aware_ducking_swells_in_pause(self) -> None:
        sr = bgm_director.SR
        dur_s = 4.0
        n = int(dur_s * sr)
        t = np.arange(n, dtype=np.float64) / sr
        vo = np.zeros((n, 2), dtype=np.float32)
        # Active simulated speech 0.2s..1.4s (1000 Hz inside 300-3400 Hz band)
        s0, s1 = int(0.2 * sr), int(1.4 * sr)
        speech = (np.sin(2 * np.pi * 1000.0 * t[s0:s1]) * 0.45).astype(np.float32)
        vo[s0:s1, 0] = speech
        vo[s0:s1, 1] = speech

        cues = [{"mood": "lore_wonder", "startSec": 0.0, "endSec": dur_s}]
        with tempfile.TemporaryDirectory() as td:
            mix_ducked, _ = bgm_director.render_dynamic_bgm(
                cues, total_duration_sec=dur_s, vo_stereo=vo, bgm_dir=Path(td), duck_db=-12.0, pocket_db=-5.0
            )
            rms_speech = float(np.sqrt(np.mean(mix_ducked[int(0.5 * sr) : int(1.2 * sr)] ** 2)))
            rms_pause = float(np.sqrt(np.mean(mix_ducked[int(2.6 * sr) : int(3.2 * sr)] ** 2)))
            self.assertGreater(rms_pause, rms_speech * 1.4, "BGM must swell during >= 0.5s narration pause")

    def test_build_dynamic_bgm_from_file_writes_bom_free_json(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            d = Path(td)
            tl = d / "bgm_timeline.json"
            out_wav = d / "bgm_dynamic_master.wav"
            out_energy = d / "audio_energy.json"
            tl.write_text(
                json.dumps([
                    {"mood": "mystery_pulse", "startSec": 0.0, "endSec": 1.0},
                    {"mood": "twist_drop", "startSec": 1.0, "endSec": 2.0, "transition": "silence_drop", "dropSec": 0.4},
                ]),
                encoding="utf-8",
            )
            energy = bgm_director.build_dynamic_bgm_from_file(
                timeline_path=tl,
                out_wav=out_wav,
                out_energy=out_energy,
                duration_sec=2.0,
                bgm_dir=d / "empty_bgm",
                fps=30,
            )
            self.assertTrue(out_wav.exists())
            self.assertTrue(out_energy.exists())
            raw = out_energy.read_bytes()
            self.assertFalse(raw.startswith(b"\xef\xbb\xbf"), "audio_energy.json must NOT contain UTF-8 BOM")
            parsed = json.loads(raw.decode("utf-8"))
            self.assertEqual(parsed["totalFrames"], 60)
            self.assertEqual(len(parsed["rms"]), 60)
            self.assertEqual(energy["fps"], 30)

    def test_build_viseme_timeline_monotonic_non_overlapping_and_min_hold(self) -> None:
        self.assertEqual(word_to_viseme_sequence("..."), ["X"])
        self.assertEqual(word_to_viseme_sequence("boom")[0], "A")
        self.assertIn("H", word_to_viseme_sequence("the"))

        words = [
            {"word": "Doomsday", "startFrame": 10, "endFrame": 24},
            {"word": "falls", "startFrame": 22, "endFrame": 34},  # slight overlap clamped cleanly
            {"word": "now", "startFrame": 40, "endFrame": 50},
        ]
        spans = build_viseme_timeline(words, fps=30, lead_frames=1, min_hold_frames=2)
        self.assertGreater(len(spans), 3)
        prev_end = 0
        for s in spans:
            self.assertIn(s["viseme"], {"X", "A", "B", "C", "D", "E", "F", "G", "H"})
            self.assertGreaterEqual(s["startFrame"], prev_end, "Viseme spans must be non-overlapping and sorted")
            self.assertGreaterEqual(s["endFrame"] - s["startFrame"], 2, f"Span shorter than 2f: {s}")
            prev_end = s["endFrame"]
        self.assertEqual(spans[0]["startFrame"], 9)  # 1f audio lead applied cleanly


if __name__ == "__main__":
    unittest.main()
