"""Unit tests for pipeline/sync_ironman_short.py VO discovery, beat alignment, 100% coverage, and SFX bank."""
from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
PIPELINE_DIR = REPO_ROOT / "pipeline"
sys.path.insert(0, str(PIPELINE_DIR))

import sync_ironman_short as sync_im  # noqa: E402


class TestSyncIronManShort(unittest.TestCase):
    def test_discover_raw_vo_prefers_primary_and_falls_back(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            d1 = root / "primary"
            d2 = root / "fallback_out"
            d3 = root / "fallback_assets"
            d1.mkdir()
            d2.mkdir()
            d3.mkdir()

            p_fallback = d2 / "ironman_vo_raw.mp3"
            p_fallback.write_bytes(b"mp3")
            self.assertEqual(sync_im.discover_raw_vo([d1, d2, d3]), p_fallback)

            p_primary = d1 / "ironman_vo_raw.wav"
            p_primary.write_bytes(b"wav")
            self.assertEqual(sync_im.discover_raw_vo([d1, d2, d3]), p_primary)

        # Local raw VO is gitignored; validate it when present without breaking clean CI runners.
        if any(
            (sync_im.IRONMAN_AUDIO_DIR / f"ironman_vo_raw{ext}").exists()
            for ext in (".wav", ".mp3", ".m4a")
        ):
            self.assertTrue(sync_im.discover_raw_vo().exists())

    def test_beat_boundaries_and_100_percent_whisper_coverage(self) -> None:
        sample_script = (
            "Did Marvel just ruin Endgame by bringing Iron Man back? "
            "Quick spoiler alert for Avengers: Doomsday. In the final shot, that mystery pod from the opening scene crashes onto Battleworld. "
            "A younger Tony Stark wakes up as Back in Black starts playing. "
            "Hold on look at the side of his ship. It says Stark Solutions, not Stark Industries. "
            "That proves Marvel didn't undo Endgame. He's a surviving variant whose mind Doom never wiped. "
            "With Reed Richards brainwashed, Secret Wars is setting up Robert Downey Junior versus Robert Downey Junior. "
            "Genius twist, or cheap nostalgia? Vote in the comments, and follow along next I'm breaking down how Steve Rogers actually caused Doomsday."
        )
        raw_tokens = sample_script.split()
        whisper_words = []
        t = 0.16
        for tok in raw_tokens:
            dur = 0.20 if len(tok) <= 4 else 0.28
            whisper_words.append({"word": tok, "start": round(t, 3), "end": round(t + dur, 3)})
            t += dur + 0.03

        last_end = whisper_words[-1]["end"]
        beat_frames, scene_windows, cues_local, cta_start_sec = sync_im.compute_beat_boundaries(
            whisper_words, last_end + 0.40
        )
        self.assertEqual(len(scene_windows), 6)
        total_frames = sum(beat_frames[sid] for sid in sync_im.SCENE_ORDER)
        expected_total = int(round(last_end * 30)) + 12
        self.assertEqual(total_frames, expected_total)
        self.assertGreater(cues_local["doomsdayEndLocalFrame"], 35)
        self.assertGreater(cues_local["wakesUpLocalFrame"], 20)
        self.assertGreater(cues_local["rdjSplitLocalFrame"], 35)
        self.assertGreater(cues_local["steveTeaseLocalFrame"], 40)
        self.assertGreater(cta_start_sec, 10.0)

        captions = sync_im.build_captions_from_whisper(whisper_words, scene_windows)
        sync_im.assert_full_whisper_coverage(whisper_words, captions)
        self.assertTrue(any("BACK?" in c["words"] for c in captions))
        self.assertTrue(any("NOSTALGIA?" in c["words"] for c in captions))

    def test_whisper_normalization_back_in_black_and_clean_nouns(self) -> None:
        cases = [
            [
                {"word": "as", "start": 12.04, "end": 12.22},
                {"word": "pack", "start": 12.22, "end": 12.50},
                {"word": "-in", "start": 12.50, "end": 12.78},
                {"word": "-black", "start": 12.78, "end": 12.96},
                {"word": "starts", "start": 12.96, "end": 13.24},
            ],
            [
                {"word": "as", "start": 12.04, "end": 12.22},
                {"word": "pack-in", "start": 12.22, "end": 12.78},
                {"word": "Black", "start": 12.78, "end": 12.96},
                {"word": "starts", "start": 12.96, "end": 13.24},
            ],
            [
                {"word": "as", "start": 12.04, "end": 12.22},
                {"word": "pack -in", "start": 12.22, "end": 12.78},
                {"word": "black", "start": 12.78, "end": 12.96},
                {"word": "starts", "start": 12.96, "end": 13.24},
            ],
            [
                {"word": "as", "start": 12.04, "end": 12.22},
                {"word": "pack in", "start": 12.22, "end": 12.78},
                {"word": "Black", "start": 12.78, "end": 12.96},
                {"word": "starts", "start": 12.96, "end": 13.24},
            ],
        ]
        for raw_words in cases:
            normed = sync_im.normalize_whisper_words(raw_words)
            self.assertEqual([w["word"] for w in normed], ["as", "Back", "in", "Black", "starts"])

        noun_words = [
            {"word": "End-game.", "start": 1.0, "end": 1.3},
            {"word": "battle", "start": 2.0, "end": 2.2},
            {"word": "world.", "start": 2.2, "end": 2.5},
            {"word": "Battle-world", "start": 3.0, "end": 3.3},
            {"word": "Jr.", "start": 4.0, "end": 4.3},
            {"word": "-in", "start": 5.0, "end": 5.2},
        ]
        norm_nouns = sync_im.normalize_whisper_words(noun_words)
        self.assertEqual([w["word"] for w in norm_nouns], ["Endgame", "Battleworld", "Battleworld", "Jr", "in"])
        for w in norm_nouns:
            cap_tok = sync_im.sanitize_caption_word(w["word"])
            self.assertNotIn(".", cap_tok)
            self.assertNotIn("-", cap_tok)

        # Verify build_captions_from_whisper + assert_full_whisper_coverage succeed on raw misheard input
        raw_full = [
            {"word": "Endgame.", "start": 0.2, "end": 0.5},
            {"word": "Quick", "start": 1.0, "end": 1.2},
            {"word": "spoiler", "start": 1.2, "end": 1.5},
            {"word": "alert", "start": 1.5, "end": 1.8},
            {"word": "Battleworld.", "start": 2.0, "end": 2.4},
            {"word": "A", "start": 3.0, "end": 3.1},
            {"word": "younger", "start": 3.1, "end": 3.4},
            {"word": "Tony", "start": 3.4, "end": 3.7},
            {"word": "as", "start": 3.8, "end": 3.9},
            {"word": "pack", "start": 3.9, "end": 4.1},
            {"word": "-in", "start": 4.1, "end": 4.3},
            {"word": "-black", "start": 4.3, "end": 4.5},
            {"word": "Hold", "start": 5.0, "end": 5.2},
            {"word": "on", "start": 5.2, "end": 5.4},
            {"word": "With", "start": 6.5, "end": 6.7},
            {"word": "Reed", "start": 6.7, "end": 6.9},
            {"word": "Richards", "start": 6.9, "end": 7.2},
            {"word": "Jr.", "start": 7.4, "end": 7.7},
            {"word": "Genius", "start": 8.5, "end": 8.8},
            {"word": "twist", "start": 8.8, "end": 9.1},
        ]
        _, scene_windows, _, _ = sync_im.compute_beat_boundaries(raw_full, 9.5)
        caps = sync_im.build_captions_from_whisper(raw_full, scene_windows)
        sync_im.assert_full_whisper_coverage(raw_full, caps)
        flat_caps = [w for c in caps for w in c["words"]]
        self.assertIn("BACK", flat_caps)
        self.assertIn("IN", flat_caps)
        self.assertIn("BLACK", flat_caps)
        self.assertIn("ENDGAME", flat_caps)
        self.assertIn("BATTLEWORLD", flat_caps)
        self.assertIn("JR", flat_caps)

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
            self.assertTrue((sync_im.PIPELINE_SFX_DIR / rel).exists(), rel)

        all_rel_paths = tracked_rel_paths + [
            "cinematic/_synth_podracer_pass.wav",
            "cinematic/_synth_mask_seal.wav",
            "cinematic/_synth_act_swell_dark.wav",
        ]
        with tempfile.TemporaryDirectory() as src_td, tempfile.TemporaryDirectory() as dst_td:
            fake_src = Path(src_td)
            for rel in all_rel_paths:
                p = fake_src / rel
                p.parent.mkdir(parents=True, exist_ok=True)
                p.write_bytes(b"sfx")

            orig_src = sync_im.PIPELINE_SFX_DIR
            orig_dst = sync_im.IRONMAN_SFX_DIR
            try:
                sync_im.PIPELINE_SFX_DIR = fake_src
                sync_im.IRONMAN_SFX_DIR = Path(dst_td)
                rel_map = sync_im.prepare_sfx_bank()
                self.assertEqual(len(rel_map), 8)
                for key, rel_path in rel_map.items():
                    self.assertTrue(rel_path.startswith("audio/doomsday_short_2/sfx/"), key)
                    self.assertTrue((Path(dst_td) / Path(rel_path).name).exists(), rel_path)
            finally:
                sync_im.PIPELINE_SFX_DIR = orig_src
                sync_im.IRONMAN_SFX_DIR = orig_dst


if __name__ == "__main__":
    unittest.main()
