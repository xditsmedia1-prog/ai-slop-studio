"""Tests for portable brand config, doctor healthcheck (zero secret leakage),
SKILL.md mirror SHA-256 parity, and absence of hardcoded personal paths/emails.
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest import mock

from pipeline import brand_config, doctor

ROOT = Path(__file__).resolve().parent.parent.parent


class TestBrandConfigAndDoctor(unittest.TestCase):
    def test_dotenv_parsing_and_env_precedence(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            env_file = Path(td) / ".env"
            env_file.write_text(
                '# comment\nexport BRAND_WATERMARK="MY TEST CHANNEL"\nEMPTY_VAR=""\n',
                encoding="utf-8",
            )
            parsed = brand_config.load_dotenv_map(env_file)
            self.assertEqual(parsed["BRAND_WATERMARK"], "MY TEST CHANNEL")
            self.assertEqual(parsed["EMPTY_VAR"], "")

    def test_get_brand_watermark_default_and_override(self) -> None:
        with mock.patch.dict(os.environ, {}, clear=True):
            with mock.patch.object(brand_config, "load_dotenv_map", return_value={}):
                self.assertEqual(brand_config.get_brand_watermark(), "YOUR CHANNEL")
        with mock.patch.dict(os.environ, {"BRAND_WATERMARK": "CUSTOM STUDIO"}, clear=False):
            self.assertEqual(brand_config.get_brand_watermark(), "CUSTOM STUDIO")

    def test_doctor_report_schema_and_never_leaks_api_keys(self) -> None:
        fake_secret = "sk-super-secret-value-1234567890"
        with mock.patch.dict(os.environ, {"OPENAI_API_KEY": fake_secret}, clear=False):
            rep = doctor.collect_report(probe_ollama=False)
        serialized = json.dumps(rep)
        self.assertNotIn(fake_secret, serialized)
        self.assertTrue(rep["models"]["cloudApiKeysSet"]["OPENAI_API_KEY"])
        self.assertIn("ready", rep)
        self.assertIn("tools", rep)
        self.assertIn("workspace", rep)
        self.assertIn("models", rep)

    def test_skill_md_mirrors_match_byte_for_byte(self) -> None:
        agents_skills = ROOT / ".agents" / "skills"
        mirror_root = ROOT / "skill"
        checked = 0
        for src in sorted(agents_skills.glob("*/SKILL.md")):
            dst = mirror_root / src.parent.name / "SKILL.md"
            if not dst.is_file():
                continue
            h1 = hashlib.sha256(src.read_bytes()).hexdigest()
            h2 = hashlib.sha256(dst.read_bytes()).hexdigest()
            self.assertEqual(h1, h2, f"SKILL.md mirror mismatch: {src.parent.name}")
            checked += 1
        self.assertGreaterEqual(checked, 5)

    def test_no_hardcoded_personal_paths_or_emails_in_tracked_source(self) -> None:
        # Check code, skills, docs, and config files (skip git metadata and lockfiles/binaries).
        if not (ROOT / ".git").exists():
            self.skipTest("Not a git checkout")
        tracked = subprocess.check_output(
            ["git", "ls-files"], cwd=str(ROOT), text=True, encoding="utf-8"
        ).splitlines()
        forbidden = [
            re.compile(r"xditsmedia1@gmail\.com", re.I),
            re.compile(r"C:\\Users\\Win11", re.I),
            re.compile(r"D:\\tools\\index-tts", re.I),
            re.compile(r"H:\\viral radar", re.I),
            re.compile(r"D:\\remotion-tmp", re.I),
        ]
        skip_suffixes = {".png", ".jpg", ".jpeg", ".webp", ".ogg", ".wav", ".mp3", ".mp4", ".ttf", ".woff2"}
        hits: list[str] = []
        for rel in tracked:
            p = ROOT / rel
            if not p.is_file() or p.suffix.lower() in skip_suffixes or rel.endswith("test_doctor_and_brand.py"):
                continue
            text = p.read_text(encoding="utf-8", errors="ignore")
            for pat in forbidden:
                if pat.search(text):
                    hits.append(f"{rel} matched {pat.pattern}")
        self.assertEqual(hits, [], "Found hardcoded personal data/paths:\n" + "\n".join(hits))


if __name__ == "__main__":
    unittest.main()
