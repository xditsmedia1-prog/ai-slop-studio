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

---

## 5. Autonomous Production & Movement Generation Protocol

When given a concise 1–2 line episode prompt (e.g., *"Build a 16:9 2.5D video essay about X"*), execute the full production pipeline autonomously without external hand-holding:

1. **Self-Directed Script-to-Scene Blueprinting:**
   - Automatically break the topic into modular acts and 6–8+ contrasting beat visuals per act (or 6–8 contrasting scenes on shorter pieces), assigning each act/beat a distinct high-contrast color palette (ban dark-on-dark mud), a rotating camera scale (`presenter` -> `medium` -> `wide` -> `macro detail` -> `action` -> `close-up`), and a clear visual action beat.
2. **Self-Generated Articulated SVG Character Anatomy & Details:**
   - Build connected multi-layer cel-shaded rigs (or reuse `puppetCraft.ts` variable-weight `#241726` / `#0D1015` 1.8x–2.2x shadow edges, 2-tone cel shading bands, tapered wedge brows, asymmetric mouths, distinct costume geometry).
   - Separate every animated character into explicit `transformOrigin` joint `<g>` groups:
     - `tail` / cloak / hair: continuous sinusoidal phase-offset secondary motion
     - `torso`: subtle `1.5%` breathing scale planted on an elliptical ground shadow
     - `leftArm` & `rightArm`: shoulder-pivoted state machine with smooth interpolation and `2–3s` readable prop holds (never rubbery detached joints)
     - `head`: neck-pivoted `±6°` emphasis tilts synced to narration energy, `gazeX`/`gazeY` pupil tracking toward active props/speakers, and staggered 3-frame blinks via `isBlinking(frame, seed)`
     - **Coded interactive props:** parabolic toss arcs, tipping scales, opening gates, snapping jaws, energy beams, and `popOvershoot` squash-and-stretch entrances.
3. **Autonomous Camera & Ambient Motion Rules:**
   - Every scene/beat MUST maintain continuous drift/push/pull (`computeShotCamera` or `Stage25DPro` camera motion `>= 2%`, peaking around `~40%` move velocity; zero static holds `> 3.5s` / `105` frames).
   - Default to hard cuts (`fadeInFrames = 0`), lowered horizons (`68–74%` on `16:9`; `72–76%` / `y = 1380..1460` on `9:16` if adapted) over perspective floor tiles + subtle bottom gradient scrim, and continuous ambient life (dust motes, braziers, embers, swaying foliage, sunbeams).
4. **Audio, Caption, Callout & Ending Safeguards:**
   - Never aggressively trim the opening voiceover syllable (prepend clean `0.15s–0.40s` lead-in, master `-14.0 LUFS / -1.0 dBTP`).
   - Run CPU `int8` Faster-Whisper (`prepare_episode.py`) and assert **100% of spoken words** align to cuts/captions (for vertical promo cuts: consecutive 2–4 word captions at `y = 1320..1410`, no trailing commas/periods, keep `?`, zero dropped phrases; for `16:9` essays: export clean `.srt` via `export_secret_wars_srt.py` instead of burned-in captions).
   - Dip BGM sharply (`~0.02` / silence drop) right on the final climax or punchline setup.
   - Route callout arrows (`CurvedCalloutLabel` / `EditorialBadge`) strictly to outer shoulders, collars, or props—**never across faces, eyes, or ears**; zero static corner pills; optional ghosted text-only top-center watermark (`y = 96..220`, `opacity: 0.36`, zero dark pill box).
   - Use `WatchNextEndScreen` (`4.0s`) on `16:9` YouTube essays; on standalone Shorts (`includeEndCard: false`), cut `0.3–0.5s` after the final punchline and enable 5.0s `LoreEndCardCTA` ONLY when funneling into a real published long-form video.
5. **Canonical Folders & Self-QA Gate:**
   - Obey `REPO_MAP.md` / `README.md` canonical paths: runtime media in `remotion-engine/public/audio/<project>/` and `remotion-engine/public/assets/<project>/`, reusable engines in `remotion-engine/src/explainer25d/{procedural,puppets,hybrid}/`, compositions in `remotion-engine/src/compositions/`, and outputs/stills/props ONLY in `output/<project>/` (`output/<project>/qa/`).
   - Write automated safe-zone/continuity unit tests in `remotion-engine/src/test/`, run `tsc --noEmit` + `npm test`, render **6–8 QA stills** + a `320px` contact sheet (plus `320x180` thumbnail legibility check), visually inspect every frame, and run **1 full polish pass** on any defect before reporting done.
