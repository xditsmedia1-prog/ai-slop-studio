---
name: refined-comic-noir
description: Standalone pure-code SVG + TypeScript/Remotion Track 1 style skill (v3.0.0) locking the doomsday_explained v3 polish standard for cinematic 16:9 video essays and 9:16 vertical Shorts. Strictly isolated from flat-vector-puppet-studio, cinematic-motion-bg, rover-hybrid-25d, talking-head reels, and external image assets.
version: 3.0.0
---

# Refined Comic-Noir Style (`refined-comic-noir` v3.0.0)

## 1. Strict Track 1 Isolation & Pure-Code Contract
- **Isolated Track:** Standalone Track 1 **100% faceless full-screen** animation for cinematic movie/lore `16:9` essays and `9:16` vertical Shorts. Strictly separate from `flat-vector-puppet-studio`, `cinematic-motion-bg`, `rover-hybrid-25d`, Blender, and agency talking-head reels.
- **100% Pure-Code SVG + TypeScript/Remotion:** ZERO `<Img>` tags, ZERO external PNG/JPG/WebP rasters, ZERO `Math.random()`, and ZERO CSS `@keyframes`. Scope EVERY SVG `<defs>` ID with sanitized React `useId()`.
- **Full-Screen Only:** Zero talking heads, zero webcam insets, and zero `split_5050` composites.
- **Canonical Mirror Parity:** Keep `.agents/skills/refined-comic-noir/SKILL.md` and `skill/refined-comic-noir/SKILL.md` byte-identical (verified via SHA-256).

## 2. Mandatory Reusable v3 Primitives (Do Not Reinvent)
Always import and reuse these canonical Track 1 modules instead of authoring one-off replacements:
- `remotion-engine/src/explainer25d/puppets/NoirStage16x9.tsx` — `NoirStage16x9`, `NoirSplitPanel16x9`, `NoirTriPanelStrip16x9`.
- `remotion-engine/src/explainer25d/puppets/NoirAnatomyKit.tsx` — `NoirSculptedHeadBase`, `NoirBroadTorso34`, `NoirArticulatedArmIK`, `NoirLayeredHairPack`.
- `remotion-engine/src/explainer25d/puppets/noirShotKit.tsx` — `computeSteppedFrame`, `computeAnticipationEnvelope`, `solveTwoBoneIK`, `NoirVisemeMouth`, `mapWordToVisemes`, `getActiveViseme`, `lookupPrebakedViseme`, `AudioEnergyProfile` / `sampleAudioEnergy`, `computeDynamicLightVector`, `NoirComicSplitPanel`, `NoirImpactFlash`, `NoirCitySilhouetteBackdrop`, `NoirCaptionScrim`, `NoirComicStamp`.
- `remotion-engine/src/explainer25d/puppets/noirMotionV2.tsx` — `NOIR_SPRING_PRESETS`, `computeDampedActingSpring`, `computeFollowThroughLag`, `computeImpactShake`, `computeSnapPunch`, `computeDepthPlaneOffset`, `buildTaperedLimbPath`, `buildTaperedLimbWithShadow`, `NoirGrainBoilOverlay`, `NoirRimVignette`, `NoirAmbientShadow`, `NoirActionSmearArc`.
- `remotion-engine/src/explainer25d/puppets/AmbientWorldFX.tsx` — deterministic micro-life VFX (`volumetric_rays`, `ember_drift`, `rain_streaks`, `ash_fall`, `smoke_plumes`, `cracked_lens`, `tactical_hud_rings`) for `16:9` & `9:16` with `>= 180px` overscan.
- `remotion-engine/src/explainer25d/puppets/NoirPlanetEarth.tsx` — `<NoirPlanetEarth />` multi-layer spinning planet with continents, clouds, city dots, terminator shadow, rim atmosphere, and fracture cracks (`"10005" | "828" | "616" | "1127" | "battleworld"`).
- `remotion-engine/src/explainer25d/puppets/NoirMotionDirector.tsx` — `computeWhipCutTransform`, `<NoirKineticReadout />`, `<NoirPlasmaCannonProp />`.

## 3. Portrait & Full-Cast Parity Benchmark (Minimum Anatomy Floor)
Cite these three files as the **minimum anatomy and shading floor**:
- `remotion-engine/src/explainer25d/puppets/DoomsdayRigs.tsx`
- `remotion-engine/src/explainer25d/puppets/IronManNoirRigs.tsx`
- `remotion-engine/src/compositions/doomsdayExplained/DoomsdayExplainedCast.tsx`

Every single character rig — **including cameos and background pod/crowd heroes** — MUST include:
- Sculpted jaw, nose bridge, cheekbones, and expressive brow/almond eye planes.
- Broad layered shoulders, pauldrons, collar/armor seams, and heavy draped folds.
- 4-tone chiaroscuro shading + single-source directional rim light (`computeDynamicLightVector`).
- `lookupPrebakedViseme` mouth sync via `<NoirVisemeMouth />` (`viseme_timeline.json`).
- Articulated 2-bone IK arms (`solveTwoBoneIK` / `NoirArticulatedArmIK` + `buildTaperedLimbWithShadow`).

## 4. Permanent "Instant-Fail" Anti-Slop Banlist
Any scene or rig violating even one rule fails QA immediately:
- ZERO bare `<circle>` planets (always use `<NoirPlanetEarth />`).
- ZERO white-ellipse `O_O` cartoon eyes or flat wavy frown lines.
- ZERO bell-curve torsos, floating heads, or folded T-Rex chest-stub arms.
- ZERO bowling-pin or wireframe stick-figure silhouettes (pods, crowds, Sentinels, creatures).
- ZERO flat rounded-rectangle HUD cards (always use `<NoirKineticReadout />` with wipe reveals & live telemetry).
- ZERO flat rectangle weapons/machinery or duplicate stacked diegetic signs.
- ZERO `<Img>`, external rasters, `Math.random()`, or CSS `@keyframes`; mandatory `useId()` on all SVG `<defs>`.

## 5. Graphic-Novel Shot Grammar, Lighting & Acting Physics
- **`>= 85%` Tight / Angled Shots:** Chiaroscuro close-ups, 3/4 chest-up acting, diagonal splits (`NoirComicSplitPanel` / `NoirSplitPanel16x9`), `NoirTriPanelStrip16x9`, over-the-shoulder angles, and extreme eye/visor/prop macros. Wide establishers use low-angle silhouettes + backlit fog + `1.30x` blurred foreground framing.
- **3+ Parallax Planes:** `far: 0.45x`, `mid: 0.75x`, `hero: 1.0x`, `foreground: 1.30x` (`computeDepthPlaneOffset`) with `>= 180px` overscan bleed (`NoirCitySilhouetteBackdrop`).
- **Single-Source Lighting & Surface Craft:** Match `rimSide`, eye catchlights, and `shadowSkewX` via `computeDynamicLightVector` (`amber`, `cyan`, `emerald`, `electricBlue`, `crimson`); add `NoirAmbientShadow` AO and stepped ~12fps `NoirGrainBoilOverlay`.
- **Hybrid "On 2s" Acting & 9-Shape Visemes:** Posterize character acting onto 2s via `computeSteppedFrame(frame, 2)` over smooth 30fps cameras/VFX; drive mouths with Preston Blair visemes `"X" | "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H"` (`mapWordToVisemes`, `getActiveViseme`, or `lookupPrebakedViseme`).
- **4-Step Impact Chain:** (1) `3–4f` `computeAnticipationEnvelope`, (2) inline aspect-matched `<= 2f` starburst / `NoirImpactFlash` + `NoirActionSmearArc`, (3) `3–6f` damped `computeImpactShake` + `computeSnapPunch`, (4) `>= 12°` knockback/recoil with `2–3f` `computeFollowThroughLag` cape/hair whip.
- **320px Readability:** Hero silhouette, face expression, and rim separation must read unmistakably at `320x180`.

## 6. Dedicated 9:16 Vertical Noir Short Spec (`1080x1920 @ 30fps`)
- **Strictly Full-Screen Faceless:** Reuse the exact same v3 rigs, `NoirPlanetEarth`, `NoirMotionDirector`, and `AmbientWorldFX` composed vertically — never talking heads, never `50/50` splits, never blind 16:9 crops.
- **Safe Zones & Lowered Horizon:** Keep hero faces, arms, props, and readouts inside **`x <= 910`** (clear of right-rail UI at `x > 940`). Lower horizons to **`72–76%` (`y = 1380..1460`)** over a dark bottom gradient scrim (`NoirCaptionScrim` starting at `y = 1200`).
- **Captions:** Place at **`y = 1320..1410`** (clear of bottom 25% UI `y > 1440`), **2–4 words per chunk**, **`62px` heavy stroked uppercase white sans + 1 accent word**, **zero black caption boxes**, strip trailing commas/periods (preserve `?`), and preserve **100% of spoken words**.
- **Watermark & Stamps:** Ghosted **`YOUR CHANNEL` (`BRAND_WATERMARK`)** text-only watermark centered at **`y = 96..220`** (`opacity: 0.36`, no box, hidden on outro). **ZERO corner stamps on Shorts.**
- **Ending Rule:** Default **`includeEndCard: false`** (cut **`0.3–0.5s` / `10–15f`** after the final punchline) for standalone Shorts. Enable `5.0s` `LoreEndCardCTA` **ONLY** when explicitly funneling into a published `16:9` essay.

## 7. Audio Pipeline Integration
- **Shared Core (`pipeline/sync_short_core.py`):** `discover_raw_vo`, `master_short_vo` (`0.15s` lead-in, `75–80 Hz` HPF, `1.8:1` compression, `-14.0 LUFS / -1.0 dBTP`, `48 kHz` stereo `pcm_s16le`), CPU `int8` Faster-Whisper `transcribe_words_cpu`, `build_viseme_timeline`, `normalize_movie_nouns`, `build_verified_captions`, `apply_jcut_sfx_prelap` (`4–6f`), `compute_clean_tail_frames`, and BOM-free `write_json_utf8_no_bom`.
- **Dynamic Score (`pipeline/bgm_director.py`):** Drop-in `pipeline/bgm/<mood>/` stems (highest priority) or upgraded sub-brass / fifths / filtered war-drum synth fallback emitting `bgm_dynamic_master.wav` + `audio_energy.json` consumed by `sampleAudioEnergy`.
- **Episodes (`pipeline/prepare_episode.py`):** Exports `viseme_timeline.json` and accepts `--bgm-timeline <json>`.
