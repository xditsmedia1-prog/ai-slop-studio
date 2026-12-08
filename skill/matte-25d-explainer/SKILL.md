---
name: matte-25d-explainer
description: "[DEPRECATED LEGACY STUB — USE remotion-25d-video-essay] Legacy Tony-Explains style notes superseded by skill/remotion-25d-video-essay/SKILL.md, skill/cinematic-motion-bg/SKILL.md, and skill/visual-qa-director/SKILL.md."
---

> [!WARNING]
> **[DEPRECATED LEGACY STUB — USE `remotion-25d-video-essay`]**
> Do not use this legacy stub for new work. Use [`skill/remotion-25d-video-essay/SKILL.md`](../remotion-25d-video-essay/SKILL.md) (with `Stage25DPro.tsx`, `ProceduralBackgrounds.tsx`, `pipeline/prepare_episode.py`, `skill/cinematic-motion-bg/SKILL.md`, and `skill/visual-qa-director/SKILL.md`) instead.

# [DEPRECATED LEGACY STUB — USE `remotion-25d-video-essay`] Matte 2.5D Parallax Explainer Engine (`anti-slop-studio`)

## Non-Negotiable Visual Rules
1. **Zero Three.js / WebGL for characters or skits:** Never build characters or story props out of raw 3D boxes/spheres or glossy clearcoat materials. Use flat-shaded matte 2D SVG rigs placed inside `Camera25DStage` + `DepthLayer` (`z: -260` background, `z: 0` subject, `z: +80..+130` foreground/dust).
2. **Micro-life on every character:** Every SVG character rig must animate darting pupils (`eyeX/eyeY`), expressive brow moods (`calm | narrow | angry`), and subtle breathing bob—no static frozen statues.
3. **One concrete visual beat every 4–12 seconds:** Every narration idea maps to a literal 2.5D diagram, portrait, split-screen gag, or character close-up. Wrap each beat inside `<Sequence from={...} durationInFrames={...}>` so local animations stay modular and word-locked.
4. **Minimalist labels & hand-drawn pointers:** Use lowercase white/accent sans-serif labels + `HandDrawnArrow` pointing cleanly near (never poking onto) a character's eyes.
5. **Fast Remotion renders:** Never use per-frame SVG `<feTurbulence>` filters on full 1920x1080 canvases; use lightweight CSS overlays and render with `--concurrency=4`.

## Audio & Pacing Pipeline
1. Synthesize acts locally via `pipeline/local_tts.py` (IndexTTS-2.5 with documentary `EMOTION_VECTORS`, `calm >= 0.58`).
2. Tighten dead-air pauses via FFmpeg `silenceremove=stop_periods=-1:stop_duration=0.28:stop_threshold=-38dB:stop_silence=0.18`, stitch `5s Intro + Acts (0.55s gaps) + 10s Outro`, and normalize to `-16 LUFS`.
3. Align with Faster-Whisper via FFmpeg `f32le` -> NumPy (bypassing PyAV on Python 3.14) and lock every beat cut to exact segment timestamps.
4. Layer a subtle low-pass dark ambient bed (`-26 dB`, `volume={0.28}` in Remotion) and restrained `public/sfx/*.ogg` transition cues (`volume={0.14–0.18}`).
