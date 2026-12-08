---
name: remotion-25d-video-essay
description: Widescreen 16:9 (1920x1080, 30fps) 2.5D matte graphic-novel animated YouTube video essay style in Remotion (React/TypeScript). Activate ONLY when the user asks to create, script, animate, refine, QA, or upgrade a long-form 16:9 2.5D animated explainer or documentary video essay in this matte vector/parallax style. Do not activate for vertical reels, 3D Three.js/toon scenes, or talking-head edits.
---

# Remotion 16:9 2.5D Matte Video Essay Style

Use this skill ONLY for widescreen `1920x1080` (`30fps`) 2.5D matte graphic-novel animated documentary/explainer YouTube essays built in Remotion. Never invoke it for vertical shorts, Three.js 3D toon scenes, or talking-head edits.

---

## 1. Style Identity & Benchmark

- **Visual Look:** Flat-shaded matte graphic-novel 2.5D documentary aesthetic—muted dark cinema palettes, crisp `#0D1015` dark ink contours, deliberate two-tone cel shading, layered atmospheric spotlights and radial depth vignettes, clean sans-serif/monospace editorial badges, zero glossy 3D plastic sheen, and zero studio watermarks.
- **Current Production Standards (Inspect Before Coding Any New Episode):**
  - `remotion-engine/src/explainer25d/Stage25DPro.tsx` (4-plane parallax stage: `0.45x` backdrop / `0.75x` midground / `1.0x` characters / `1.30x` foreground, hard cuts `fadeInFrames = 0` by default, safe-zone HTML HUDs)
  - `remotion-engine/src/explainer25d/ProceduralBackgrounds.tsx` (`@remotion/noise` + `@remotion/paths` pure-code atmospheric/architectural backdrops)
  - `pipeline/prepare_episode.py` (reusable audio trim/stitch/`-14 LUFS` mastering, CPU `int8` Faster-Whisper word alignment, and `audio_catalog.json` builder)
- **Episode Craft Benchmarks:**
  - `remotion-engine/src/explainer25d/ThanosAndDoomRigs.tsx`
  - `remotion-engine/src/explainer25d/MarvelRoster25D.tsx`
  - `remotion-engine/src/explainer25d/LatveriaAndBattleworld.tsx`
  - `remotion-engine/src/compositions/Doom25DEssayV2.tsx`
  - `remotion-engine/src/compositions/SecretWarsEssay.tsx`
  - `pipeline/prepare_doom_v3.py`

---

## 2. Mandatory 4-File Modular Architecture (Per New Video)

Never place an entire video essay into a single monolithic TSX file. Always split every new episode into 4 focused modules:

1. `remotion-engine/src/explainer25d/<Project>PrimaryRigs.tsx`
   Lead character portraits, transformation/emotional states, contoured scars/tears, and articulated full-body walk, stair-climb, command, and seated cycles.
2. `remotion-engine/src/explainer25d/<Project>Roster25D.tsx`
   Supporting cast, antagonist squads/robots, hero/villain props, weapons/shields, and containment or comparison prism pods.
3. `remotion-engine/src/explainer25d/<Project>Environments.tsx`
   Self-contained `Stage25D` parallax/spotlight/vignette camera wrapper, overflow-safe `EditorialBadge`, `EmberParticles25D`, and bespoke architectural/symbolic setpieces.
4. `remotion-engine/src/compositions/<Project>Essay.tsx`
   Word-locked `<Sequence from={...} durationInFrames={...}>` master timeline synced to Whisper timestamps, narration + fade-enveloped BGM `<Audio>` tracks, and a clean 4-second `WATCH NEXT` YouTube end-screen outro.

Register each new composition in `remotion-engine/src/Root.tsx` (`1920x1080`, `30fps`).

---

## 3. End-to-End Execution Workflow

1. **Voiceover, Mastering & Word Alignment:** Read [references/qa-and-audio-pipeline.md](references/qa-and-audio-pipeline.md) to strip tags, synthesize fixed-voice narration, edge-trim silence cleanly, master to `-14 LUFS`, mix `-16%` BGM, and extract frame-exact segment/word timings on CPU Faster-Whisper.
2. **Rig & Environment Craft Rules:** Read [references/rig-and-scene-craft.md](references/rig-and-scene-craft.md) **before** authoring any TSX rig or scene so connected necks/arms, grounded legs, exact world-space blast impacts, orbital buffers, and zero-overflow badges are built right on the first pass.
3. **Mandatory Verification Ladder (Before Full Render):**
   1. Run `npx.cmd tsc --noEmit` inside `remotion-engine/` and require `TSC_EXIT:0`.
   2. Render **6–8 targeted stills** for 16:9 long-form episodes (or **4 stills** for 9:16 Reels) via `npx.cmd remotion still src/index.ts <Composition> <out.png> --frame=<n>` and visually inspect every still against `skill/visual-qa-director/SKILL.md` and `references/rig-and-scene-craft.md`.
   3. Render a 30-second motion + audio preview (`--frames=0-900`) to confirm pacing, continuous micro-life, and narration/BGM mix balance.
   4. Apply any alignment/overlap fixes in one surgical edit pass, re-confirm `TSC_EXIT:0` and updated stills, then render the full master (`--codec=h264 --concurrency=4`).

---

## 4. Quality Upgrade Ladder (Iterating Forward)

- **Baseline (Doom V2 Standard):** Articulated 2.5D cel-shaded vector rigs with connected necks/arms and grounded legs, `Stage25DPro` 4-plane parallax (`0.45x` backdrop / `0.75x` midground / `1.0x` characters / `1.30x` foreground), word-locked cuts, overflow-safe HTML HUDs, continuous micro-life at all times, zero static holds > `3.5s` (`105` frames), camera/cut resets every `3.5–5.0s` (`105–150` frames), and hard cuts (`fadeInFrames = 0`) by default.
- **Upgrade Tier 1 (Pure-Code Comic Track — `cinematic-motion-bg`):** Strictly **zero external PNGs** and **zero flat-black blob silhouettes** (`ProceduralBackgrounds.tsx` + cel-shaded vector rigs). Add multi-layer cel shadow planes plus scene-tinted directional rim strokes, periodic eye blinks with smooth pupil tracking, two-segment elbow/knee joints on action poses, `Stage25DPro` 4-plane parallax (`0.45x` backdrop / `0.75x` midground / `1.0x` characters / `1.30x` foreground), and damped camera impact shakes on reveals.
- **Upgrade Tier 2 (Opt-In Hybrid Illustrated Parallax Track):** Explicitly opt-in only when requested for hero sequences (separate from the pure-code `cinematic-motion-bg` comic track). Pairs matte graphic-novel illustration PNG cutouts (border flood-filled + color-defringed with zero white halo) against blurred 16:9 illustrated backdrops, beat-synced pose swaps, and procedural SVG/CSS containment VFX.
