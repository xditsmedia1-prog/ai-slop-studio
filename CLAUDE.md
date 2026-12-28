# CLAUDE.md

See [AGENTS.md](AGENTS.md) for the complete cross-agent guide, setup commands, branch hygiene rules, folder contract, and verification suite.

Key rules:
- Run `python -m pipeline.doctor --json` before assuming local models/FFmpeg/Whisper/TTS are installed.
- Never edit `main` directly; always branch `video/<slug>` or `engine/<slug>` off `main`.
- Keep `.agents/skills/<name>/SKILL.md` byte-identical to `skill/<name>/SKILL.md`.
- Keep all tests (`unittest`, `typecheck`, `remotion-engine test`, `build:ui`) exiting `0`.
