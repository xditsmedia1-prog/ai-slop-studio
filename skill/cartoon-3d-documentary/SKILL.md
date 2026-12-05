---
name: cartoon-3d-documentary
description: >-
  Modular 3D Cartoon Documentary Architecture & Pipeline Skill for anti-slop-studio.
  Documents the matte low-poly Three.js + Remotion 4.x character/environment/camera
  contract, 14-expression word-synced face acting rig, procedural CanvasTextures with
  colored shadows, kinetic explanatory highlights, strict no-decapitation framing,
  script-forced word alignment, and 4-stem cinema audio design contract.
version: 2.0.0
---

# 3D Cartoon Documentary Style Skill (`VaderCartoonShort` Pattern)

Use this skill whenever producing a **full-bleed 3D cartoon documentary / narrative case study** (`16:9`, `1920x1080 @ 30fps`) inside `anti-slop-studio`.

> **Core Separation Principle:** Keep all 3D visual rendering decoupled inside `remotion-engine/src/toon3d/` + a Remotion composition (`VaderCartoonShort.tsx`). Timeline orchestration (`align_*` + `build_*_timeline.py`), audio mastering (`audio_master.py` — see [sound-design-director/SKILL.md](../sound-design-director/SKILL.md)), and Film Gate (`quality_gate.py`) communicate solely through the JSON shot schema + `cues.json`, making sibling visual skills (e.g., `skill/pixel-2d-story/`) drop-in compatible.

---

## 1. Cast Sheet + Labeled Storyboard Gate (Rule #1)

Never launch a full multi-minute 3D render blind:
1. **Unique Cast Silhouettes:** Every named character must have a dedicated preset (e.g. `watto` with blue skin, snout, and rapid fluttering back wings — NEVER reuse another villain's hood) and match age/arc state (`young_anakin` vs `adult_anakin`, unmasked `adult_anakin` beneath `vader_mask_descent`, `shmi` `eyes_closed` slump when dead).
2. **Continuous Scene Logic:** Match sets to exact narrative beats (never bounce back to bright Council rooms on `"What have I done?"`, keep `luke` in frame during saber toss, separate Panoramic `chancellor_office` from Velvet `coruscant_opera` so no foreground bar causes multi-minute visual fatigue).
3. **Labeled Storyboard Gate (`--storyboard-sheet`):** Before any full MP4 encode, run `node remotion-engine/render_vader_3d.mjs --storyboard-sheet` to inspect a 4x4 `verify_sheet_acts2_6.jpg` across key Acts in ~15 seconds and verify casting, prop orientation, callouts, and framing.

---

## 2. Forced-Alignment Script & 2-Second Visual Event Density (Rule #2)

1. **Verbatim Forced Alignment:** Align ASR timestamps strictly onto script text (`pipeline/align_*.py` via FFmpeg `16kHz` PCM + `difflib.SequenceMatcher`).
2. **2-Second Visual Event Density:** No frame may freeze static for > 2–3 seconds. Every long beat (`>= 4.4s`) must carry word-synced `expressionBeats`, physical actor action shifts, animated props, or kinetic explanatory highlights.
3. **Strict Local-Time Propagation:** Always pass `localFrame` from the root composition into `CartoonActor3D` / `VaderRig3D` / `HeroPropRouter` / `Environments3D` / `CameraRig3D` so local shot events (`RedSaberIgnite`, mask descent, blinks, spring callouts) never fire early on global composition time.

---

## 3. 14-State Word-Synced Micro-Expressions + Eyelids (`CartoonFacePlane.tsx`, `CartoonActor3D.tsx`) (Rule #3)

1. **14-State Emotional Lexicon:** Support `neutral`, `curious_brow_raise`, `smug_smirk`, `slight_frown`, `deep_grief`, `wide_eyed_shock`, `narrowed_suspicion`, `gritted_rage`, `exhausted_heavy_lids`, `pleading_worried`, `hollow_stare`, `whisper_scheming`, `pain_wince`, `warm_relief` (plus `eyes_closed`).
2. **Layered Anatomy:** Render clipped **upper & lower eyelids** (crucial for heavy-lidded exhaustion, suspicion squints, grief arches), **pupil dilation/contraction**, tired/grief under-eye crescent shading, brow-furrow tension creases, and a **3-state reactive mouth cadence** driven by word-level speaking state (`isSpeaking`).
3. **Z-Fight-Free Mount:** Offset the `512x512` `CanvasTexture` plane `+0.03` units forward of the head sphere with `polygonOffset: true` (`factor: -2, units: -2, depthWrite: false`). Drive mid-shot shifts via `expressionBeats: [{ atSec, expression, eyeTarget, headTilt }]`.

---

## 4. Kinetic Explanatory Highlight Layer (`PointerCalloutHUD.tsx`) (Rule #4)

Keep 16:9 completely free of boxy slide decks, bullet paragraphs, and burned-in captions, while maintaining crisp Rover-Explains / ProvenTube visual storytelling in negative space:
- **`statPunch`:** Condensed kinetic numeral + sub-caption (`50 YARDS / DETONATION LIMIT`, `12 MASTERS · 0 SHIPS`, `3:00 AM`, `23 YEARS`, `45 YEARS`).
- **`thesisPunch`:** Clean 2–3 word bold typographic stamp + animated crimson/amber underline (`LOVE = TERROR`, `HALF A TICKET`, `HE LISTENED.`, `SEALING A COFFIN`).
- **`thoughtIcon`:** Floating matte pill + vector SVG icon (`bomb`, `heart_crack`, `warning`, `warmth`, `chain`, `crown`) projected from 3D space beside an actor (never covering faces).
- **`compareTag`:** Compact 2-badge split contrast card strictly on analytical comparison beats (`JEDI COUNCIL` vs `PALPATINE`).
- **Safe Pointer Anchors:** Lock `calloutSide` at `localFrame = 0`, keep `calloutTarget3D` on chest/shoulder/prop height (`y = 0.96..1.18`), NEVER cross eyes/forehead/mouth. Keep `showCaptions = false` by default.

---

## 5. Procedural CanvasTextures, Colored Shadows & Depth Haze (`materials.ts`, `Environments3D.tsx`) (Rule #5)

1. **Zero Pure `#000000` Shadows & Zero Untextured Flat Slabs:**
   - Generate lightweight cached `256x256` procedural `CanvasTexture`s (`metalPanel`, `sandRipple`, `wovenCloth`, `basaltRock`) for sets and robes.
   - Tint ambient/ground bounce via `ENV_SHADOW_TINTS` (cool slate `#162033` for Imperial/Med Bay/Death Star, twilight indigo `#261d33` for Tatooine/Tusken, ember-maroon `#2b1114` for Mustafar, warm sandstone `#30241c` for Council, dusk slate `#1d182b` for Chancellor Office).
2. **Depth Separation & Atmospheric Haze:** Pair strong `2.4–3.0` back/rim lights with soft radial atmospheric depth haze planes behind hero planes (`z = -6.2`), lifted dark albedos (`#222731` undersuit/cape, `#2e3542` armor), and foreground silhouette columns pushed wide clear of character arcs (`x = ±3.05`).

---

## 6. Strict No-Decapitation Framing (`CameraRig3D.tsx`, `build_*_timeline.py`) (Rule #6)

1. **Ban `macro_detail_tilt` on Standing Actors:** Never put `macro_detail_tilt` in the round-robin camera list. Reserve it **exclusively** for dedicated floor/prop macros (`weighted_boots_clamps`, `throne_saber_toss`), with a defensive fallback in `CameraRig3D.tsx` to head-to-chest portrait framing (`lookAt.y = 1.32`) if ever invoked on a standing shot.
2. **Headroom + Continuous Motion:** Keep standing `lookAt.y >= 1.26..1.32` with ~23-frame `easeInOutCubic` glides blended into continuous drift across `>= 70%` of each shot. Never repeat identical camera moves consecutively.

---

## 7. Audio & Crash-Proof Chunked Render Workflow

- **4-Stem Cinema Audio:** Documented in [sound-design-director/SKILL.md](../sound-design-director/SKILL.md).
- **Resumable Chunked Rendering (`render_vader_3d.mjs`):**
  1. `py -3.14 pipeline/build_vader_timeline.py` -> build props, highlights, `expressionBeats`, and `cues.json`.
  2. `node remotion-engine/render_vader_3d.mjs --storyboard-sheet` -> fast 16-still `4x4` inspection sheet (`verify_sheet_acts2_6.jpg`).
  3. `node remotion-engine/render_vader_3d.mjs --full-chunked` -> renders contiguous `act_01_raw.mp4 .. act_06_raw.mp4` (`--act <1..6>` supported individually; skips existing non-empty chunks unless `--force`), then stitches losslessly via FFmpeg concat into `vader_3d_FULL_raw.mp4`.
  4. `py -3.14 pipeline/audio_master.py --video ... --voice-source ... --cues ... --props ... --cinematic-score --out ...`
  5. `py -3.14 pipeline/quality_gate.py --video ...` -> confirm `verdict: "pass"`.

---

## 8. Cinema 3D Engine v2: Subtle Satin-Glossy Look, N8AO & PMREM (`Cinema3DStage.tsx`, `materials.ts`)

1. **Reusable Composer Stack (`Cinema3DStage.tsx` / `useCinema3DStage`):**
   - Configure `THREE.WebGLRenderer` with `toneMapping = THREE.NoToneMapping`, `PCFSoftShadowMap`, and a tight key-light shadow frustum (`±12` units, `2048x2048`, `shadow.normalBias = 0.035`).
   - Run `pmndrs/postprocessing` `EffectComposer` (`THREE.HalfFloatType`, `multisampling: 0`) strictly in order:
     1. `RenderPass`
     2. `N8AOPostPass` (subtle soft contact shadows: `aoRadius: 1.6`, `distanceFalloff: 1.25`, `intensity: 2.2`, `gammaCorrection: false`)
     3. `EffectPass` with `SMAAEffect` (`HIGH`), `BloomEffect` (`luminanceThreshold: 1.0`, `luminanceSmoothing: 0.08`, `intensity: 1.05`, `mipmapBlur: true`), `VignetteEffect` (subtle), `NoiseEffect` (`opacity: 0.03`), and `ToneMappingEffect` (`mode: ToneMappingMode.NEUTRAL`).
2. **PMREM Reflections + Rim Catchlights:**
   - Generate environment IBL via `PMREMGenerator` from `RoomEnvironment` (overridable via `RGBELoader` for local `public/env/*.hdr`) at `scene.environmentIntensity = 0.40`, paired with cool/warm directional rim lights so rounded surfaces catch crisp edge highlights.
3. **Subtle Satin-Glossy PBR Materials (`materials.ts`):**
   - **Characters, helmets, hero props (`createSubtleGlossMaterial`):** `MeshPhysicalMaterial` with `metalness: 0.15`, `roughness: 0.48`, `clearcoat: 0.42`, `clearcoatRoughness: 0.32`.
   - **Sets & architecture (`createEnvironmentSatinMaterial`):** `MeshPhysicalMaterial` with `roughness: 0.62`, `clearcoat: 0.20`, `clearcoatRoughness: 0.45`, optional `1K` `staticFile()` normal/roughness maps (`normalScale: 0.18` so surfaces stay stylized and clean, never gritty) with graceful flat fallback.
   - **Threshold Discipline (`luminanceThreshold: 1.0`):** `createEmissiveMaterial` stays strictly for HDR energy elements (`toneMapped: false`, `emissiveIntensity: 2.2–2.8`) so glossy clearcoat speculars never trigger bloom.

---

## 9. Reusable `<GLBProp>` + Imperative `attachGLBProp` & `ForensicCallout`

- **Imperative Bridge (`remotion-engine/src/toon3d/GLBProp.tsx`):** Use `<GLBProp parentGroup={...} modelPath="assets/models/..." glossyOverride />` in React or call `attachGLBProp(parentGroup, { path, position, rotation, scale, tintHex, glossyOverride: true, fallback })` in imperative scene builders (`staticFile()`, `GLTFLoader`, `MeshoptDecoder`, `delayRender`/`continueRender`). With `glossyOverride = true`, loaded meshes convert automatically to the unified `createSubtleGlossMaterial` palette.
- **Mobile-Readable HUD (`remotion-engine/src/components/ForensicCallout.tsx`):** Render callouts with dark obsidian pills (`rgba(9,10,13,0.84)`), a `3px` emerald (`#10B981`) or crimson (`#D92D20`) accent bar, animated SVG leader lines, and `30px` bold uppercase sans-serif typography readable on mobile viewports.
