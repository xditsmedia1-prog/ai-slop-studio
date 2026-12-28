# AGENTS.md — Universal Agent Guide for Anti-Slop Studio

Read this file first when using **any** AI coding agent (Antigravity, Claude Code, Codex, Cursor, Windsurf, Gemini CLI, GitHub Copilot).

## 1. Quick Start & Machine Diagnostics
- **Windows:** `.\setup.ps1` *(opt-in flags: `-WithDev`, `-WithTts`, `-WithGpu`, `-WithWhisperModel`, `-All`)*
- **macOS / Linux:** `./setup.sh` *(opt-in flags: `--with-dev`, `--with-tts`, `--with-gpu`, `--with-whisper-model`, `--all`)*
- **Check installed tools & connected models (JSON):** `python -m pipeline.doctor --json` *(never leaks API key values; add `--probe-ollama` to inspect local Ollama models)*.
- **Local config:** Copy `.env.example` → `.env` (gitignored). Set `BRAND_WATERMARK="YOUR CHANNEL"`, optional `INDEX_TTS_DIR`, `VIRAL_RADAR_DIR`, `REMOTION_TMP`, `OLLAMA_HOST`, or cloud API keys (`OPENAI_API_KEY`, `GEMINI_API_KEY`, `ANTHROPIC_API_KEY`, `ELEVENLABS_API_KEY`). Zero hardcoded user paths or real keys in tracked files.

## 2. Git Branch Hygiene & Main-Protection Law
1. Before editing **any** file, run `git branch --show-current`.
2. **Never edit `main` directly.**
3. **Always branch new videos from `main`:** `git switch -c video/<slug> main` (keeps `verticalLayoutSpec.ts`, `audit_with_rea.py`, and latest tooling).
4. Naming: `video/<slug>` (new video), `engine/<slug>` (shared pipeline/QA/docs), `exp/<slug>` (experiments). Historical `style/*` branches and `v-*` tags are read-only time-capsules.
5. Tag shipped videos after merging verified work into `main`: `git tag v-<slug>`.

## 3. Canonical Folder Contract & Strict Domain Separation
- **Faceless Full-Screen Animation** (`remotion-engine/src/explainer25d/`, `compositions/*`) is **strictly separate** from **Agency Talking-Head Reels** (`MasterTalkingHead.tsx`). Never mix puppets/comic lore into `split_5050` talking-head composites.
- Runtime audio/SFX/fonts loaded by Remotion: **ONLY** `remotion-engine/public/`.
- Rendered MP4s, props JSONs, and QA images: **ONLY** `output/<project>/` (gitignored).
- Skill definitions live in `.agents/skills/<name>/SKILL.md` and MUST remain byte-for-byte mirrored to `skill/<name>/SKILL.md` (verified by SHA-256).

## 4. Mandatory Verification Commands (All Must Exit `0`)
```bash
python -m compileall -q studio_server.py pipeline tests/python
python -m unittest discover -s tests/python -v
npm --prefix remotion-engine ci --dry-run
npm --prefix remotion-engine run typecheck
npm --prefix remotion-engine test
npm --prefix remotion-engine run build:ui
```
On Windows outside `.venv`, replace `python` with `py -3.14` (or `.\.venv\Scripts\python.exe`).

## 5. Audio & Privacy Guardrails
- Always initialize Faster-Whisper strictly on CPU `int8` (`WhisperModel("base.en", device="cpu", compute_type="int8")`) unless the user explicitly configures CUDA.
- Never commit `.env`, API keys, personal emails, local drive paths (`<home>/...`, `<local-tools-dir>`, `<local-research-dir>`), or large rendered binaries.
- Never use destructive Git commands (`reset --hard`, `clean -fd`, `push --force`) without explicit user approval.
