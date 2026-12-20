---
name: refined-comic-noir
description: Standalone pure-code SVG + TypeScript/Remotion Track 1 style skill (v2.1.0) for cinematic movie/lore Reels & 16:9 widescreen episodes (Doomsday, Iron Man, Secret Wars, Steve Rogers). Strictly isolated from flat-vector-puppet-studio, cinematic-motion-bg, rover-hybrid-25d, talking-head reels, and external image assets.
version: 2.1.0
---

# Refined Comic-Noir Style (`refined-comic-noir` v2.1.0)

## 1. Strict Track 1 Isolation & Pure-Code Contract
- **Isolated Production Track:** `refined-comic-noir` is the **standalone Track 1 faceless full-screen animation track** for serious movie/lore Reels & Shorts. Keep it completely separate from brighter 2D cartoon `flat-vector-puppet-studio` explainers, `cinematic-motion-bg`, `rover-hybrid-25d`, and Blender workflows.
- **100% Pure-Code SVG + TypeScript/Remotion:** ZERO `<Img>` tags, ZERO external PNG/JPG/WebP assets, ZERO CSS `@keyframes`, and ZERO `Math.random()`. Always scope SVG `<defs>` IDs with React `useId()` (sanitized) to prevent cross-composition gradient/filter collisions.
- **Full-Screen Only:** 100% full-screen animated framing only — zero talking heads, zero webcam insets, and zero `split_5050` talking-head panels.
- **3-Way Mirror Parity:** Keep `.agents/skills/refined-comic-noir/SKILL.md`, `skill/refined-comic-noir/SKILL.md`, and `docs/styles/refined_comic_noir.md` byte-identical (verified via SHA-256).

## 2. Graphic-Novel Shot Grammar (Anti-Puppet Law)
- **Banned Patterns:** Symmetrical front-facing boxy full-body standing puppets, straight uniform-stroke stick arms, and round `O_O` cartoon eyes are strictly forbidden.
- **>=85% Tight / Angled Shots:** At least 85% of shot runtime must use graphic-novel framing:
  - Chiaroscuro half-shadow close-ups (`NoirSculptedHeadBase` + `NoirLayeredHairPack`).
  - 3/4 chest-up acting (`NoirBroadTorso34`) driven by analytical 2-bone IK (`NoirArticulatedArmIK` / `solveTwoBoneIK`).
  - Diagonal 2-panel comic splits (`NoirComicSplitPanel` with heavy `#0D1015` gutter and animated glowing slash seam).
  - Over-the-shoulder (OTS) angles and macro prop inserts with real architectural depth.
- **Wide Establishers:** Any wide establisher must use low-angle silhouettes + backlit fog + `1.30x` blurred foreground framing — never bright full-body puppets standing over empty radial gradients.
- **Minimum 3 Parallax Depth Planes:** Every shot must compose at least 3 parallax layers using `computeDepthPlaneOffset`: `far: 0.45x`, `mid: 0.75x`, `hero: 1.0x`, and `foreground: 1.30x` (blurred framing) — zero empty gradient voids. Use `NoirCitySilhouetteBackdrop` (`ruined_citadel`, `stark_hangar`, `battleworld_rift`, `noir_alley`) with `>=180px` overscan bleed.
- **320px Readability:** Primary character silhouette, facial expression, and key rim contrast must read unmistakably when downscaled to `320px` (`320x180`).

## 3. Visual Craft, Dynamic Light & Anatomy Toolkit
- **Semi-Realistic Proportions & Contours:** Grounded comic anatomy with broad 3/4 shoulders, shaded neck bridges, collar/armor panel seams, and organic tapered limbs built with `buildTaperedLimbPath` / `buildTaperedLimbWithShadow` (heavy `#241726` / `NOIR_INK_CONTOUR` shadow-side ink).
- **Faces, Eyes & Hair:** Sculpted jaws, cheekbone/brow planes, half-face chiaroscuro shadow masks, narrowed expressive eyes (never round `O_O` circles) with deterministic blink support, optional cheek scars, and tousled layered hair (`swept_noir`, `nomad_shag`, `slick_commander`).
- **Single-Source Scene Lighting:** Use `computeDynamicLightVector` (`amber`, `cyan`, `emerald`, `electricBlue`, `crimson`) so `rimSide` (`left | right | top`), eye `catchlightDx`/`catchlightDy`, `shadowSkewX`, and accent hex stay physically consistent across `NoirRimVignette` and `NoirSculptedHeadBase`.
- **Ambient Occlusion & Grain:** Apply Gaussian-blurred (`feGaussianBlur`) chin/collar/contact ambient occlusion via `NoirAmbientShadow` and subtle ~12fps stepped `feTurbulence` boil via `NoirGrainBoilOverlay` (`Math.floor(frame / 2.5)`, tuned for H.264/bt709).

## 4. Acting Physics, Lip Sync & Combat Impact Chain
- **Hybrid "On 2s" Acting:** Posterize character acting poses onto 2s via `computeSteppedFrame(frame, 2)` (15fps acting cadence) layered over smooth 30fps cameras, parallax planes, and embers.
- **9-Shape Viseme Lip Sync:** Drive mouths with Preston Blair / Rhubarb viseme shapes (`"X" | "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H"`) via `mapWordToVisemes` (min `2f` hold), `getActiveViseme` (`1f` audio lead), or pre-baked `O(log N)` binary search `lookupPrebakedViseme(spans, frame)` over `viseme_timeline.json`, rendered via `<NoirVisemeMouth />`.
- **Analytical 2-Bone IK:** Solve character reaches, guards, and weapon swings with `solveTwoBoneIK` rendered through `buildTaperedLimbWithShadow` + sculpted hand poses (`"fist" | "open" | "point" | "grip"`).
- **Combat & Reveal Impact Chain:** Never hold upright neutral poses during blasts or hits. Always chain:
  1. `3–4f` anticipation (`computeAnticipationEnvelope`: `0 -> -pullback -> overshoot -> 1.0`).
  2. `1–2f` flash-safe impact flash (`NoirImpactFlash`, hard-clamped strictly to `<=2f`) + `NoirActionSmearArc`.
  3. `3–6f` damped `computeImpactShake` + `computeSnapPunch` (`1.0 -> 1.14` ease-back).
  4. Immediate cut to knockback/recoil pose with `2–3f` `computeFollowThroughLag` cape/hair whip.
- **Spring Presets (`noirMotionV2.tsx`):** Use `NOIR_SPRING_PRESETS` & `computeDampedActingSpring` (`eyelidSnap`, `headTurn`, `armRaise`, `propSlam`, `capeSettle`) with strict pre-trigger clamping.

## 5. Pacing, Safe Zones, Callouts & Audio Pipeline
- **Frame 0 Hook & Zero Spoilers:** Open directly on a character face / eye-contact hook at frame 0 — never on an empty planet establisher or slow fade-in. Never include spoken "spoiler alert" preambles (an optional brief tilted `NoirComicStamp` is permitted only if cleared before Beat 2).
- **Tight Visual Hold Cadence:** Hold shots for **`2.0–3.5s`** max (`NOIR_PACING_RULES`). Never hold a static ship hull, prop, or verdict box for `5–10s`.
- **Clean Callout Discipline:** Ban thin-wire black PowerPoint callout pills pointing at faces. Favor pure visual storytelling; allow at most **one** angled `NoirComicStamp` per beat, auto-clamped strictly to `x <= 910`.
- **Safe Zones & Caption Scrim (`NOIR_SAFE_ZONES`):**
  - Layer `NoirCaptionScrim` starting at `y = 1200` for high-contrast caption readability.
  - Captions inside `y = 1320..1410` (`captionYRange`) with explicit word spacing and stripped trailing `.`, `,`, `;`, `!` (preserve `?`).
  - Right-rail UI/graphics strictly `x <= 910`, `>= 45px` horizon clearance, and panel seams strictly below stencils.
- **Outro & Tail:** Set `includeEndCard: false` and trim cleanly to a `12f` (`10–15f`) post-speech tail (`compute_clean_tail_frames` / `NOIR_PACING_RULES.postSpeechTailFrames`) — never clip the final syllable.
- **Shared Audio Pipeline (`pipeline/sync_short_core.py`):**
  - Auto-discover `*_vo_raw.*` in `remotion-engine/public/audio/<project>/` via `discover_raw_vo`.
  - Master VO via `master_short_vo`: `0.15s` lead-in padding (never clip first syllable), `75–80 Hz` high-pass, gentle `1.8:1` downward RMS compression, `-14.0 LUFS / -1.0 dBTP`, `48 kHz` stereo `pcm_s16le`.
  - Align CPU `int8` Faster-Whisper (`device="cpu", compute_type="int8"`) via `transcribe_words_cpu` emitting `spokenWords` (`{ word, startFrame, endFrame, start, end }`) and pre-baked `viseme_timeline.json` (`build_viseme_timeline` / `word_to_viseme_sequence`), normalized with `normalize_movie_nouns` and 100%-coverage verified captions via `build_verified_captions`.
  - Score multi-mood episodes & Shorts through `pipeline/bgm_director.py` (`mystery_pulse`, `lore_wonder`, `hero_march`, `dread_doom`, `combat_surge`, `twist_drop`) using drop-in `pipeline/bgm/<mood>/` overrides or deterministic NumPy/SciPy fallback beds, `crossfade` / J-cut `impact_cut` / `silence_drop` (`-26 dB`) transitions, dialogue-aware vocal-pocket EQ (`-5 dB`, `380–2800 Hz`) + speech ducking, and `audio_energy.json` consumed by `sampleAudioEnergy`.
  - Shift eligible beat-transition risers/impacts earlier by `4–6f` via `apply_jcut_sfx_prelap` (J-cut pre-laps, clamped `>= 0`), and execute a sharp BGM drop (`~0.02` / `-26 dB`) immediately before the final twist.
  - Persist JSON outputs strictly as atomic UTF-8 without BOM via `write_json_utf8_no_bom`.

## 6. Companion Modules
- `remotion-engine/src/explainer25d/puppets/noirMotionV2.tsx` — spring presets, follow-through lag, impact shake, snap punch, parallax depth factors, tapered limbs, `NoirGrainBoilOverlay`, `NoirRimVignette`, `NoirAmbientShadow`, `NoirActionSmearArc`.
- `remotion-engine/src/explainer25d/puppets/noirShotKit.tsx` — `computeSteppedFrame`, `computeAnticipationEnvelope`, `solveTwoBoneIK`, 9-shape viseme engine (`NoirVisemeMouth`, `mapWordToVisemes`, `getActiveViseme`, `lookupPrebakedViseme`), `AudioEnergyProfile` / `sampleAudioEnergy`, `computeDynamicLightVector`, `NoirComicSplitPanel`, `NoirImpactFlash`, `NoirCitySilhouetteBackdrop`, `NoirCaptionScrim`, `NoirComicStamp`.
- `remotion-engine/src/explainer25d/puppets/NoirAnatomyKit.tsx` — `NoirSculptedHeadBase`, `NoirBroadTorso34`, `NoirArticulatedArmIK`, `NoirLayeredHairPack`.
- `remotion-engine/src/explainer25d/puppets/NoirStage16x9.tsx` — widescreen `1920x1080` 4-plane Graphic-Novel Noir stage (`NoirStage16x9`, `NoirSplitPanel16x9`, `NoirTriPanelStrip16x9` with staggered `computeAnticipationEnvelope` slams, audio-reactive rim spill, optional ghosted `SABLE EXPLAINS` watermark at `y = 50`).
- `remotion-engine/src/explainer25d/puppets/AmbientWorldFX.tsx` — shared deterministic SVG micro-life VFX (`volumetric_rays`, `ember_drift`, `rain_streaks`, `ash_fall`, `smoke_plumes`, `cracked_lens`, `tactical_hud_rings`) supporting both `16:9` and `9:16` with `>= 180px` overscan.
- `pipeline/sync_short_core.py` & `pipeline/bgm_director.py` — shared Short VO discovery/mastering, CPU `int8` Whisper alignment, `build_viseme_timeline` pre-bake, dynamic multi-mood BGM rendering + `audio_energy.json` telemetry, J-cut SFX pre-laps, clean tail math, and BOM-free atomic JSON writes.
- `pipeline/prepare_episode.py` — long-form episode pipeline with automatic `viseme_timeline.json` export and optional `--bgm-timeline <json>` dynamic scoring hook.
