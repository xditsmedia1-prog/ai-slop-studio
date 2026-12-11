---
name: flat-vector-puppet-studio
description: Standalone pure-code SVG flat-vector puppet animation style for 100% faceless full-screen 9:16 Shorts (1080x1920) and 16:9 YouTube essays (1920x1080) using puppetCraft.ts and articulated joint rigs. Completely separate from dark comic cinematic-motion-bg, AI-keyframe rover-hybrid-25d, and agency talking-head daily-reel-pipeline.
version: 1.0.0
---

# Flat-Vector Puppet Studio Skill

Use this skill when producing **100% faceless, full-screen, pure-code SVG flat-vector puppet animations** (mythology explainers, historical lore, character-driven narrative Shorts & long-form YouTube episodes) inside `anti-slop-studio/`.

---

## 1. Domain & Scope (Strict Separation)

- **100% Faceless Pure-Code SVG:** Zero external PNGs (`<Img>`), zero AI video gens, zero `<OffthreadVideo>` talking heads, and zero `50/50` splits.
- **Strictly Separate From Other Studio Tracks:**
  - Not dark comic (`cinematic-motion-bg` / `SecretWars*`).
  - Not AI-keyframe hybrid (`rover-hybrid-25d` / `HybridLore*`).
  - Not agency talking-head (`daily-reel-pipeline` / `MasterTalkingHead`).
- **Supported Formats (`30fps`):**
  - **9:16 Vertical Shorts (`1080x1920`, `30fps`):** `35–55s` runtime (`1050–1650` frames), horizon dropped to **`72–76%` height (`y = 1380..1460`)** with perspective floor tiles/steps + subtle dark-warm bottom scrim (`rgba(18, 12, 22, 0.0 -> 0.38)` below `y = 1260`), hero scales filling the vertical frame (`+20%` scenes / `+25–30%` close-up), **`x <= 910` right-rail clearance** so props never touch YouTube Shorts buttons, kinetic captions anchored at **`y = 1320..1410`** (no trailing commas/periods, zero heavy black boxes), and optional 5s `LoreEndCardCTA`.
  - **16:9 YouTube Long-Form (`1920x1080`, `30fps`):** `8–13 min` modular acts (using the `timelineData` + act-split pattern), horizon at **`68–74%` height**, wide two-character staging with foreground/midground/background parallax planes, clean world-integrated titles/callouts (no burned-in kinetic captions—export `.srt` instead), and `WatchNextEndScreen`.

---

## 2. Core Engine Reuse (`remotion-engine/src/explainer25d/puppets/`)

Always reuse and extend the puppet core rather than reinventing ink or camera math:

1. **`puppetCraft.ts`:**
   - **Variable-Weight Warm Ink (`WARM_INK = "#241726"`):** Render outlines **`1.8x–2.2x` thicker** on the bottom-right shadow edge (`ShadowEdgePath`, `ShadowEdgeEllipse`, `ShadowEdgeRect`, `getShadowOffsetProps`, `variableInkStyle`)—never sterile uniform vector lines.
   - **Tapered Wedge Brows & Asymmetric Mouths:** Use `buildWedgeBrowPath` (`"neutral" | "worried" | "stern" | "confident" | "shocked"`) and `buildCartoonMouthSpec` / `buildCartoonMouthPath` + talking visemes (`talkOpen`).
   - **Continuous Shot Camera (`computeShotCamera`):** Every shot maintains continuous motion (`>= 2%` drift/creep) plus eased push-ins, pull-backs, or arcs whose velocity peaks around `~40%` of the move duration and settles onto key story words (zero static holds `> 3.5s`).
   - **Overshoot & Staggered Blinks:** Use `popOvershoot` (`0.72 -> 1.12 -> 0.96 -> 1.0`) for prop entrances and `isBlinking(frame, seed)` for 3-frame blinks every `~95–120` frames staggered per character.

2. **Articulated Joint Rigs (`AnubisPuppetRig.tsx`, `MythologyCastRigs.tsx` pattern):**
   - Build independent `<g>` pivots with explicit `transformOrigin`:
     - `tail` / `cloak`: continuous sinusoidal secondary motion behind torso
     - `torso`: subtle `1.5%` breathing scale while feet stay firmly planted on an elliptical floor shadow
     - `leftArm` & `rightArm`: shoulder-pivoted poses with seamless elbow overlap and **`2–3s` readable prop holds**
     - `head`: neck-pivoted emphasis tilt (`±6°`), subtle `3/4` resting asymmetry (frontal only for deliberate direct-eye-contact closers), `gazeX`/`gazeY` pupil tracking, and staggered blinks

---

## 3. Visual, Callout & Staging Standards

- **Bright, Distinct Per-Scene Color Worlds:** Assign each beat a bright, distinct palette (teal-gold, candlelit amber, sunlit sandstone, vivid sky blue, burnt-orange/crimson high contrast)—ban dark-on-dark mud and flat-black blob silhouettes.
- **Scale Rotation & Hard Cuts:** Rotate camera scales (`wide` → `presenter` → `medium` → `macro detail` → `action` → `close-up`) and use hard cuts (`fadeInFrames = 0`) by default.
- **Zero Static Clutter (Optional Text-Only Watermark):** Never add static corner boxes or chapter pills over active scenes. When channel branding is requested, use an optional text-only ghosted watermark (`watermark: { text: "@CHANNEL", opacity: 0.36, y: 148 }`, `y` within `96..220`) centered horizontally across active scenes—uppercase `24px` bold tracked sans (`letterSpacing: 3.5px`) in `#FFFFFF` at `0.36` opacity with soft `0 2px 6px rgba(10, 8, 16, 0.55)` drop shadow and **NO dark pill/box background**.
- **Direct Arrow Targets:** Whenever using `CurvedCalloutLabel`, aim the curved arrow tip directly at the named subject (character collar/head or focal prop), never at empty wall space, keeping all anchors inside safe zones (`80 <= x <= 1000`, `180 <= y <= 1440` on 9:16).

---

## 4. Audio, Whisper Sync & `-14.0 LUFS` Mastering

- Drive compositions with a strict Zod schema accepting optional `audioSrc`, `bgmSrc` (`bgmVolume ~ 0.16`), `sfxCues`, `beatFrames`, and `captions` so local TTS (`pipeline/local_tts.py`) + CPU `int8` Faster-Whisper word alignment drop directly into `--props` with zero scene geometry edits.
- Master final audio through `pipeline/audio_master.py` targeting **`-14.0 LUFS` integrated loudness / `-1.0 dBTP` true peak**.
- **Canonical File & Asset Locations (`README.md`):** Place runtime audio/SFX ONLY inside `remotion-engine/public/audio/<project>/` (or `remotion-engine/public/sfx/`), reusable puppet modules in `remotion-engine/src/explainer25d/puppets/`, compositions in `remotion-engine/src/compositions/`, and rendered masters, QA stills (`output/<project>/qa/`), and `<project>_props.json` ONLY inside `output/<project>/`. Mirror any skill edits from `.agents/skills/<name>/SKILL.md` to `skill/<name>/SKILL.md`.

---

## 5. Mandatory Self-QA Gate

Before declaring any new Short or Episode complete:
1. Run `npm.cmd --prefix remotion-engine run typecheck` and `npm.cmd --prefix remotion-engine test` (asserting timeline continuity, safe-zone invariants, right-rail clearance `x <= 910` on 9:16, horizon framing `>= 70%`, and continuous `computeShotCamera` deltas).
2. Render **6 QA stills** + a **`320px`-wide phone-scroll contact sheet** (`tile=3x2`, e.g., `output/<project>/qa/*_qa_sheet.png`).
3. Visually inspect **every still and the contact sheet** for horizon height, grounded shadows/feet, zero clipped props, arrow target accuracy, clean captions, and high contrast.
4. Complete at least **1 full polish pass** if any visual defect appears, then stop before full MP4 encode unless explicitly requested.
