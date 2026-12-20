"""Offline unit tests for pipeline.sync_short_core (mocking FFmpeg & Faster-Whisper)."""
from __future__ import annotations

import json
import sys
import tempfile
import types
import unittest
from pathlib import Path
from unittest import mock

import numpy as np

from pipeline import sync_short_core as core


class TestSyncShortCore(unittest.TestCase):
    def test_discover_raw_vo_prefers_vo_raw_and_ignores_masters(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            d = Path(td)
            (d / "clip_vo_master.wav").write_bytes(b"m")
            (d / "clip_bgm.wav").write_bytes(b"b")
            (d / "other.mp3").write_bytes(b"o")
            (d / "hero_vo_raw.wav").write_bytes(b"r")

            found = core.discover_raw_vo(d)
            self.assertEqual(found.name, "hero_vo_raw.wav")

            custom = core.discover_raw_vo(d, preferred_globs=("*.mp3",))
            self.assertEqual(custom.name, "other.mp3")

    def test_discover_raw_vo_raises_when_missing(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            with self.assertRaises(FileNotFoundError):
                core.discover_raw_vo(Path(td))

    def test_master_short_vo_uses_lead_in_hpf_comp_and_two_pass_loudnorm(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            d = Path(td)
            raw = d / "raw.wav"
            out = d / "master.wav"
            raw.write_bytes(b"fake")

            captured_cmds: list[list[str]] = []

            def fake_run(cmd: list[str], **kwargs: object) -> mock.MagicMock:
                captured_cmds.append(list(cmd))
                m = mock.MagicMock()
                m.stdout = "12.50\n"
                m.stderr = json.dumps({
                    "input_i": "-18.2",
                    "input_tp": "-2.1",
                    "input_lra": "5.4",
                    "input_thresh": "-28.3",
                    "target_offset": "0.1",
                })
                return m

            fake_arr = np.zeros((4800, 2), dtype=np.float32)
            with (
                mock.patch.object(core.audio_master, "decode_audio_stereo_memmap", return_value=fake_arr),
                mock.patch.object(core.audio_master, "_create_memmap", return_value=fake_arr),
                mock.patch.object(core.audio_master, "highpass_dialogue") as mock_hp,
                mock.patch.object(core.audio_master, "write_wav_float32_as_16"),
                mock.patch.object(core.audio_master, "_close_memmaps"),
                mock.patch.object(core.subprocess, "run", side_effect=fake_run),
            ):
                dur = core.master_short_vo(raw, out, lead_in_sec=0.15, hpf_hz=78, target_lufs=-14.0, true_peak=-1.0)

            self.assertAlmostEqual(dur, 12.5, places=2)
            self.assertEqual(mock_hp.call_args.kwargs["cutoff_hz"], 78.0)

            joined = "\n".join(" ".join(c) for c in captured_cmds)
            self.assertIn("adelay=150|150", joined)
            self.assertIn("acompressor=threshold=-20dB:ratio=1.8", joined)
            self.assertIn("loudnorm=I=-14.0:TP=-1.0", joined)
            self.assertIn("pcm_s16le", joined)

    def test_transcribe_words_cpu_enforces_cpu_int8_and_emits_spoken_words(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            wav = Path(td) / "vo.wav"
            wav.write_bytes(b"fake")

            fake_word = types.SimpleNamespace(word=" Doom", start=0.2, end=0.6)
            fake_seg = types.SimpleNamespace(words=[fake_word])
            init_calls: list[tuple[tuple[object, ...], dict[str, object]]] = []

            class FakeWhisperModel:
                def __init__(self, *args: object, **kwargs: object) -> None:
                    init_calls.append((args, kwargs))

                def transcribe(self, audio: object, word_timestamps: bool = True) -> tuple[list[object], dict[str, object]]:
                    self.assert_true = word_timestamps
                    return [fake_seg], {}

            fake_module = types.ModuleType("faster_whisper")
            fake_module.WhisperModel = FakeWhisperModel  # type: ignore[attr-defined]

            with (
                mock.patch.dict(sys.modules, {"faster_whisper": fake_module}),
                mock.patch.object(core.subprocess, "check_output", return_value=np.zeros(1600, dtype=np.float32).tobytes()),
            ):
                words = core.transcribe_words_cpu(wav, model_name="base.en", fps=30)

            self.assertEqual(init_calls[0][0], ("base.en",))
            self.assertEqual(init_calls[0][1], {"device": "cpu", "compute_type": "int8"})
            self.assertEqual(
                words,
                [{"word": "Doom", "start": 0.2, "end": 0.6, "startFrame": 6, "endFrame": 18}],
            )

    def test_normalize_movie_nouns_and_sanitize_caption_text(self) -> None:
        self.assertEqual(core.sanitize_caption_text("-Doomsday!"), "Doomsday")
        self.assertEqual(core.sanitize_caption_text("who?"), "who?")
        self.assertEqual(core.sanitize_caption_text("Endgame.,;"), "Endgame")

        raw_words = [
            {"word": "pack", "start": 0.1, "end": 0.2},
            {"word": "-in", "start": 0.2, "end": 0.3},
            {"word": "-black.", "start": 0.3, "end": 0.5},
            {"word": "battle", "start": 0.6, "end": 0.8},
            {"word": "world?", "start": 0.8, "end": 1.0},
            {"word": "end-game,", "start": 1.1, "end": 1.4},
            {"word": "jr.", "start": 1.5, "end": 1.7},
            {"word": "stark", "start": 1.8, "end": 2.0},
        ]
        out = core.normalize_movie_nouns(raw_words, custom_replacements={"stark": "Stark"})
        tokens = [w["word"] for w in out]
        self.assertEqual(
            tokens,
            ["Back", "in", "Black", "Battleworld?", "Endgame", "Jr", "Stark"],
        )

    def test_build_verified_captions_coverage_and_safe_zone(self) -> None:
        words = [
            {"word": "Who", "start": 0.0, "end": 0.2, "startFrame": 0, "endFrame": 6},
            {"word": "wiped", "start": 0.2, "end": 0.5, "startFrame": 6, "endFrame": 15},
            {"word": "Battleworld?", "start": 0.5, "end": 0.9, "startFrame": 15, "endFrame": 27},
            {"word": "Doom.", "start": 0.9, "end": 1.2, "startFrame": 27, "endFrame": 36},
        ]
        caps = core.build_verified_captions(words, beat_frames={"b1": 50}, fps=30, caption_y=1360)
        flat = [w for c in caps for w in c["words"]]
        self.assertEqual(flat, ["WHO", "WIPED", "BATTLEWORLD?", "DOOM"])
        for c in caps:
            self.assertGreaterEqual(c["y"], 1320)
            self.assertLessEqual(c["y"], 1410)

        with self.assertRaises(ValueError):
            core.build_verified_captions(words, beat_frames={"b1": 50}, caption_y=1500)

    def test_apply_jcut_sfx_prelap_clamps_to_zero_and_skips_ineligible(self) -> None:
        cues = [
            {"src": "audio/sfx/impact_hit.ogg", "startFrame": 20, "volume": 0.4},
            {"src": "audio/sfx/riser.ogg", "startFrame": 3, "volume": 0.3},
            {"src": "audio/sfx/ambient_bed.ogg", "startFrame": 40, "volume": 0.2},
            {"src": "audio/sfx/custom.ogg", "startFrame": 15, "volume": 0.5, "jcut": True},
        ]
        out = core.apply_jcut_sfx_prelap(cues, prelap_frames=5)
        self.assertEqual([c["startFrame"] for c in out], [15, 0, 40, 10])
        # Ensure originals not mutated
        self.assertEqual(cues[0]["startFrame"], 20)

    def test_compute_clean_tail_frames_validates_bounds(self) -> None:
        self.assertEqual(core.compute_clean_tail_frames(1000, tail_frames=12), 1012)
        self.assertEqual(core.compute_clean_tail_frames(1000, tail_frames=10), 1010)
        self.assertEqual(core.compute_clean_tail_frames(1000, tail_frames=15), 1015)
        with self.assertRaises(ValueError):
            core.compute_clean_tail_frames(1000, tail_frames=5)
        with self.assertRaises(ValueError):
            core.compute_clean_tail_frames(1000, tail_frames=20)

    def test_write_json_utf8_no_bom_atomic(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            target = Path(td) / "sub" / "props.json"
            core.write_json_utf8_no_bom(target, {"title": "Doom’s Rule — Part 3"})
            raw = target.read_bytes()
            self.assertFalse(raw.startswith(b"\xef\xbb\xbf"), "JSON must NOT contain UTF-8 BOM")
            parsed = json.loads(raw.decode("utf-8"))
            self.assertEqual(parsed["title"], "Doom’s Rule — Part 3")


if __name__ == "__main__":
    unittest.main()
