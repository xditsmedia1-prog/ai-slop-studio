# GitHub Copilot Instructions — Anti-Slop Studio

Follow [AGENTS.md](../AGENTS.md) for setup, branch hygiene, canonical folder rules, and verification commands.

- Never edit `main` directly; branch `video/<slug>` or `engine/<slug>` from `main`.
- Never commit personal paths, API keys, `.env`, or rendered media binaries.
- Run `python -m compileall`, `unittest`, `npm --prefix remotion-engine run typecheck`, `npm --prefix remotion-engine test`, and `build:ui` after changes.
- Mirror any edits to `.agents/skills/<name>/SKILL.md` byte-for-byte into `skill/<name>/SKILL.md`.
