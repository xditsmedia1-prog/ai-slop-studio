"""Unit tests for pipeline/sync_doomsday_short.py beat alignment, 100% caption coverage, and SFX manifest."""
from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
PIPELINE_DIR = REPO_ROOT / "pipeline"
sys.path.insert(0, str(PIPELINE_DIR))

import sync_doomsday_short as sync_dd  # noqa: E402


class TestSyncDoomsdayShort(unittest.TestCase):
    def test_sanitize_preserves_question_mark_and_strips_trailing_punct(self) -> None:
        self.assertEqual(sync_dd.sanitize_caption_word("wood."), "WOOD")
        self.assertEqual(sync_dd.sanitize_caption_word("face,"), "FACE")
        self.assertEqual(sync_dd.sanitize_caption_word("left?"), "LEFT?")
        self.assertEqual(sync_dd.sanitize_caption_word("Wait!"), "WAIT")

    def test_beat_boundaries_and_100_percent_whisper_coverage(self) -> None:
        sample_script = (
            "Doctor Doom stole Tony Stark's face, and turned Loki into dead wood. "
            "When Thor and Steve finally reach the End of Time the timelines are dying. "
            "Because Doom didn't fight Loki for the multiverse he ripped out the World Heart. "
            "So Thor unleashes the full Odinforce, Thor freezes staring at scarred Stark. "
            "Before Thor can even swing Doom blasts him across buried thousands of Starks. "
            "Wait. If Doom hunted every Tony Stark who was left?"
        )
        raw_tokens = sample_script.split()
        whisper_words = []
        t = 0.18
        for tok in raw_tokens:
            dur = 0.24 if len(tok) <= 4 else 0.34
            whisper_words.append({"word": tok, "start": round(t, 3), "end": round(t + dur, 3)})
            t += dur + 0.04

        total_sec = t + 0.45
        beat_frames, scene_windows, freeze_local, wait_sec = sync_dd.compute_beat_boundaries(
            whisper_words, total_sec
        )
        self.assertEqual(len(scene_windows), 6)
        self.assertGreater(beat_frames["hook_double_shock"], 45)
        self.assertGreater(freeze_local, 44)
        self.assertGreater(wait_sec, 10.0)

        captions = sync_dd.build_captions_from_whisper(whisper_words, scene_windows)
        sync_dd.assert_full_whisper_coverage(whisper_words, captions)
        self.assertTrue(any("LEFT?" in c["words"] for c in captions))

    def test_repairs_whisper_stark_homophone_preserving_100_percent_coverage(self) -> None:
        raw = [
            {"word": "one", "start": 44.34, "end": 44.54},
            {"word": "-star", "start": 44.54, "end": 44.78},
            {"word": "key", "start": 44.78, "end": 44.98},
            {"word": "for", "start": 44.98, "end": 45.16},
            {"word": "God", "start": 45.16, "end": 45.38},
            {"word": "to", "start": 45.38, "end": 45.64},
            {"word": "kill?", "start": 45.64, "end": 45.80},
        ]
        repaired = sync_dd.normalize_whisper_asr_words(raw)
        self.assertEqual([w["word"] for w in repaired], ["one", "Stark", "he", "forgot", "to", "kill?"])

    def test_prepare_sfx_bank_copies_existing_assets(self) -> None:
        # Real tracked CC0 .ogg assets must remain present in git; _synth_*.wav files are gitignored.
        tracked_rel_paths = [
            "impact/fs-177242-cinematic-impact.ogg",
            "glitch/kenney-interface-glitch-002.ogg",
            "impact/fs-222517-dramatic-hit.ogg",
            "impact/kenney-sci-lowfrequency-explosion-000.ogg",
            "whoosh/fs-264777-swoosh.ogg",
        ]
        for rel in tracked_rel_paths:
            self.assertTrue((sync_dd.PIPELINE_SFX_DIR / rel).exists(), rel)

        all_rel_paths = tracked_rel_paths + [
            "cinematic/_synth_force_lightning.wav",
            "cinematic/_synth_mask_seal.wav",
            "cinematic/_synth_podracer_pass.wav",
        ]
        with tempfile.TemporaryDirectory() as src_td, tempfile.TemporaryDirectory() as dst_td:
            fake_src = Path(src_td)
            for rel in all_rel_paths:
                p = fake_src / rel
                p.parent.mkdir(parents=True, exist_ok=True)
                p.write_bytes(b"sfx")

            orig_src = sync_dd.PIPELINE_SFX_DIR
            orig_dst = sync_dd.DOOMSDAY_SFX_DIR
            try:
                sync_dd.PIPELINE_SFX_DIR = fake_src
                sync_dd.DOOMSDAY_SFX_DIR = Path(dst_td)
                rel_map = sync_dd.prepare_sfx_bank()
                self.assertEqual(len(rel_map), 8)
                for key, rel_path in rel_map.items():
                    self.assertTrue(rel_path.startswith("audio/doomsday_short/sfx/"), key)
                    self.assertTrue((Path(dst_td) / Path(rel_path).name).exists(), rel_path)
            finally:
                sync_dd.PIPELINE_SFX_DIR = orig_src
                sync_dd.DOOMSDAY_SFX_DIR = orig_dst


if __name__ == "__main__":
    unittest.main()
