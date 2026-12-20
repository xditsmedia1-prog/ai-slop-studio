---
name: flat-vector-puppet-studio
description: Standalone pure-code SVG flat-vector puppet animation style for 100% faceless full-screen 9:16 Shorts (1080x1920) and 16:9 YouTube essays (1920x1080) using puppetCraft.ts and articulated joint rigs. Completely separate from dark comic cinematic-motion-bg, AI-keyframe rover-hybrid-25d, and agency talking-head daily-reel-pipeline.
version: 1.2.0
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

1. **Tactile Cinema Engine (`CinemaFXLayer.tsx` — Mandatory for All Future Shorts & 16:9 Episodes):**
   - Always import and wire `CinemaFXLayer.tsx` (`CinemaMaterialDefs`, `RimLightOverlay`, `DepthStageLayer`, `ImpactFX`, `computeSpeechEnvelope`, `BlackoutTimerHUD` / timeline HUDs):
     - **Tactile Material Fills (`CinemaMaterialDefs`):** Use brushed-metal linear streaks, matte concrete/asphalt micro-speckle patterns, diagonal glass screen reflections, and directional fabric cel-shading (never flat plastic monochrome vectors, never heavy CSS repeating-gradient grain matrices or full-screen `backdropFilter: blur()`).
     - **Diegetic Colored Rim-Lighting (`RimLightOverlay`):** Cast directional colored bounce light onto characters' cheeks, hair edges, and collars from active phones, warning beacons, arc plasma, or warm lanterns.
     - **3-Plane Parallax Depth (`DepthStageLayer`):** Layer `0.55x` softened background architecture (`blur ~2.2px`), `1.0x` razor-sharp hero/prop plane, and `1.35x` blurred foreground framing silhouettes (`blur ~4.2px` — car A-pillars, checkout dividers, IV poles, port railings, street bollards + drifting ambient rain/dust motes).
     - **Impact FX & Speech Envelope (`ImpactFX`, `springPopScale`, `computeSpeechEnvelope`):** Pop props/badges with Remotion `spring()`, trigger 3–5 frame transient camera shake + ±4px RGB chromatic-aberration glitch split strictly on shock hits (never sustained strobe), and derive per-frame mouth openness (`talkOpen`), subtle `browLift`, and audio waveform bars directly from spoken word timings.

2. **`puppetCraft.ts`:**
   - **Variable-Weight Warm Ink (`WARM_INK = "#241726"`):** Render outlines **`1.8x–2.2x` thicker** on the bottom-right shadow edge (`ShadowEdgePath`, `ShadowEdgeEllipse`, `ShadowEdgeRect`, `getShadowOffsetProps`, `variableInkStyle`)—never sterile uniform vector lines.
   - **Tapered Wedge Brows & Asymmetric Mouths:** Use `buildWedgeBrowPath` (`"neutral" | "worried" | "stern" | "confident" | "shocked"`) and `buildCartoonMouthSpec` / `buildCartoonMouthPath` + talking visemes (`talkOpen`).
   - **Continuous Shot Camera (`computeShotCamera`):** Every shot maintains continuous motion (`>= 2%` drift/creep) plus eased push-ins, pull-backs, or arcs whose velocity peaks around `~40%` of the move duration and settles onto key story words (zero static holds `> 3.5s`).
   - **Overshoot & Staggered Blinks:** Use `popOvershoot` (`0.72 -> 1.12 -> 0.96 -> 1.0`) for prop entrances and `isBlinking(frame, seed)` for 3-frame blinks every `~95–120` frames staggered per character.

3. **v2.0 Acting & Environment Parity (`PuppetActingKit.tsx`, `PuppetEnvironmentPack.tsx`, `AmbientWorldFX.tsx`):**
   - **Strict Track Isolation:** Never import Track 1 Noir visual components (`NoirAnatomyKit`, `NoirStage16x9`, `NoirVisemeMouth`, etc.) into Track 2 cartoon rigs; preserve bright storybook palettes and `#241726` warm ink.
   - **`PuppetActingKit.tsx`:**
     - `computeEyeLeadState(frame, triggerFrame, fromGazeX, toGazeX, headTurnDeg)` — classic timing where eyes dart **3 frames before** the head turns, plus a `2–3f` delayed follow-through angle for hair/collars/capes.
     - `<PuppetVisemeMouth />` — bright, bold 9-shape Preston Blair cartoon mouth (`X`, `A–H`) with 2-tone cel tongue/teeth and cheek squash-and-stretch on wide vowels (`D`/`E`); works directly with `getActiveViseme` and `O(log N)` `lookupPrebakedViseme`.
     - `<PuppetArmIK />` — analytical 2-bone IK cartoon arm using rounded-joint seamless tapered sleeves, `1.8x–2.2x` heavier bottom-right `#241726` shadow ink, wrist cuff, and 4 hand poses (`"mitten" | "point" | "fist" | "grip"`).
   - **`PuppetEnvironmentPack.tsx`:** 5 reusable, bright 3-plane (`0.55x / 1.0x / 1.35x`) pure-code SVG cartoon location sets supporting `16:9` (horizon `68–74%`) and `9:16` (horizon `72–76%`) with `>= 160px` overscan bleed and `overflow: "visible"`: `lab_bench`, `city_street`, `cosmic_rift`, `throne_hall`, `control_room`. Rotate `framingAngle` across `"wide" | "ots" | "low_angle" | "macro_prop"`.
   - **`AmbientWorldFX.tsx`:** Shared composable deterministic SVG micro-life (`volumetric_rays`, `ember_drift`, `rain_streaks`, `ash_fall`, `smoke_plumes`, `cracked_lens`, `tactical_hud_rings`) tinted strictly to Track 2's bright scene palette.

4. **Articulated Joint Rigs & Anti-Lego Anatomy Ban (`AnubisPuppetRig.tsx`, `MythologyCastRigs.tsx`, `BattleworldPuppetRigs.tsx` pattern):**
   - **NEVER ship "Playmobil rectangle + floating circle + straight-rod arm" rigs.** Every hero AND secondary character (`Sue / kids / background cast`) MUST implement:
     - **Tapered, sculpted torso & armor plating** + visible **shaded neck bridge/collar** (never perched marble heads on flat shoulders)
     - **Two-segment bent-elbow arms** (`shoulder -> upper arm -> bent elbow joint -> forearm -> wrist cuff -> thumb-and-mitten palm or knuckle-lined fist`) using unified bottom-right shadow ink (`1.8x–2.2x` heavier `#241726`) with zero elbow seams
     - **Opaque sculpted legs & cuffed boots** planted on warm elliptical floor shadows (`showLowerBody={false}` ONLY when anchored flush to the deck/frame bottom, OR enclosed inside a circular glowing portal `<clipPath>` vignette when floating as an astral projection; never float bare flat-cropped skirts in open sky; give legless aerial drones visible plasma thruster plumes)
     - **Rover-Grade Facial Expressiveness (`RoverExpressiveEyePair` / Anubis-grade eye stack):** crisp sclera + colored iris + pupil + **dual specular white catchlights**, **animated upper & lower eyelids (`squint`)**, **dynamic shrinking pupils (`pupilScale`)** on shock/dread beats, **2-tone cel cheek blush + curved nose bridge shading**, `buildWedgeBrowPath` brows, asymmetric `buildCartoonMouthSpec` mouths, `gazeX`/`gazeY` eye darting, falling `sweatDrop`, hypnosis spirals (`mindControlled`), and staggered blinking via `isBlinking(frame, seed)`
     - Separate independent `<g>` pivots for `tail`/`cloak`, `1.5%` breathing `torso`, arms with `2–3s` readable prop holds, and neck-pivoted `±6°` `head` (pure SVG transforms `rotate(deg cx cy)` / `translate` — avoid combining CSS `transformOrigin` with SVG `transform` inside Chromium)

---

## 3. Visual, Callout, Watermark & Thumbnail Standards

- **Bright, Distinct Per-Scene Color Worlds:** Assign each beat a bright, distinct palette (teal-gold, candlelit amber, sunlit sandstone, vivid sky blue, burnt-orange/crimson high contrast)—ban dark-on-dark mud and flat-black blob silhouettes.
- **Anti-Flat-Framing, Anti-Repetition Blocking & Rover Dual-Cut Rule (`~2–3s` Cut Rhythm):** Never repeat the same *"left character + right floating box over identical skyline"* layout across consecutive or frequent beats—rotate purposefully between architectural interior sets (checkout lanes, car cabins, hospital corridors, industrial control rooms), over-the-shoulder POVs, low-angle shots looking upward, and macro prop cutaways. Pair each spoken beat with a `{ splitRatio, cutA, cutB }` (or sub-cut) `computeShotCamera` sequence (`fadeInFrames = 0`), placing `2.0x–2.2x` tight reaction crops cleanly in world context. **Ban placeholder pie-chart planets, ladder-rung walls, 3-stick trees, and rectangle side-monsters.**
- **Strict Caption-Horizon Clearance (`>= 45px`) & Punctuation Cleanliness:** Place 2-line kinetic captions cleanly above a dark bottom scrim (`y ~ 1324`) maintaining **`>= 45px` vertical clearance** above any glowing horizontal horizon bar (`y >= 1446` top bar edge on `9:16` Shorts). Strip trailing periods, commas, semicolons, and exclamation marks (`?` allowed on questions only), and enforce 100% Faster-Whisper word coverage inside `sync_*.py`.
- **CTA Pose & Clean Overlay Rule:** On direct-to-camera CTA moments, keep raised waving/thumbs-up hands **strictly clear of cheeks, faces, and ears**, never hold unrelated phones in the waving hand, and never float mismatched dark orbs next to bright cartoon CTA badges.
- **Text-Only Ghosted Watermark (`SABLE EXPLAINS` default on scenes):** Zero static corner boxes or dark pills over active scenes. Render optional ghosted text-only branding centered/aligned top safe margin (`SABLE EXPLAINS`, `opacity: 0.34`, `y: 50` in `36..96` on `16:9` or `y: 148` on `9:16`, `letterSpacing: 4px`, `#FFFFFF`, `0 2px 6px rgba(10, 8, 16, 0.55)` drop shadow, zero dark box). Render on active video scenes ONLY — automatically hide during End Screens and NEVER render on YouTube thumbnails.
- **Direct Non-Face Arrow Targets:** Aim `CurvedCalloutLabel` arrow tips directly onto focal props (Infinity Gauntlet, Scales, Cheeseburger, Cosmic Orb, Mjolnir hammer, Shield parapet, Ultron chest core) or outer shoulders/collars — **never across eyes, faces, helmets, or necks**. Verify hero target vs. head safe-zone coordinates via unit tests AND visual still inspection.
- **Coded High-CTR Remotion Thumbnails (`*Thumb.tsx` — Mandatory for Every Video):** Always author and render a dedicated `1920x1080` (`1f`) Remotion thumbnail composition reusing the upgraded puppet rigs (`2.2x–3.4x` foreground close-ups, split high-contrast comic sunburst lighting, tilted `<= 3`-word heavy comic sticker headline, curved comic arrow, uncluttered `x > 1620, y > 900` duration badge corner, zero watermarks), plus a `1080x1920` (`1f`) vertical Reels/Shorts cover (`*CoverVertical`) when producing `9:16` Shorts. For stressed/panicking thumbnail faces, prefer `expression="worried"` + `talkOpen={0}` (wavy dread frown) paired with `squint`, shrunk `pupilScale` (~0.55), and `sweatDrop={true}` rather than open-mouth `"shocked"`. Save rendered thumbnail PNGs directly inside `output/<project>/` (`<project>_thumb_16x9.png`, and `<project>_cover_9x16.png` for `9:16`) and verify readability downscaled to `320x180` before finishing.

---

## 4. Audio, Whisper Sync & `-14.0 LUFS` Mastering

- Drive compositions with a strict Zod schema accepting optional `audioSrc`, `bgmSrc` (`bgmVolume ~ 0.16`), `sfxCues`, `beatFrames`, `visemeSpans`, `energyProfile`, and `captions` so local TTS (`pipeline/local_tts.py`), CPU `int8` Faster-Whisper word alignment (`pipeline/sync_short_core.py`), and dynamic multi-mood BGM scoring (`pipeline/bgm_director.py`: `mystery_pulse`, `lore_wonder`, `hero_march`, `dread_doom`, `combat_surge`, `twist_drop` + `audio_energy.json` telemetry) drop directly into `--props` with zero scene geometry edits.
- Master final audio through `pipeline/audio_master.py` targeting **`-14.0 LUFS` integrated loudness / `-1.0 dBTP` true peak**. Because Remotion's final AAC mix sums `audioSrc` + `bgmSrc` + `sfxCues` (which can push raw MP4 true peak slightly above `-1.0 dBTP`), always run an `ebur128=peak=true` verification pass on the rendered MP4 and apply an audio-only lossless-video `-c:v copy` 2-pass `loudnorm=I=-14.0:TP=-1.5:LRA=7` pass whenever raw true peak exceeds `-1.0 dBTP`.
- **Canonical File & Asset Locations (`README.md`):** Place runtime audio/SFX ONLY inside `remotion-engine/public/audio/<project>/` (or `remotion-engine/public/sfx/`), reusable puppet modules in `remotion-engine/src/explainer25d/puppets/`, compositions in `remotion-engine/src/compositions/`, and rendered masters, QA stills (`output/<project>/qa/`), and `<project>_props.json` ONLY inside `output/<project>/`. Mirror any skill edits from `.agents/skills/<name>/SKILL.md` to `skill/<name>/SKILL.md`.

---

## 5. Autonomous Production & Movement Generation Protocol

Follow this end-to-end protocol whenever given a short 1–2 line prompt (e.g., *"Build a 40s 9:16 puppet Short about Prometheus"* or *"Build a 16:9 puppet episode about X"*), generating all code, character anatomy, joint kinematics, camera choreography, audio sync, and QA autonomously with zero hand-holding:

1. **Self-Directed Script-to-Scene Blueprinting:**
   - Automatically decompose the topic into **6–8 contrasting scenes** for `9:16` Shorts (or modular acts for `16:9` long-form), assigning each beat a **distinct bright color world** (never dark-on-dark mud), a rotating camera scale (`presenter` -> `medium` -> `wide` -> `macro detail` -> `action` -> `close-up`), and one unmistakable visual action beat.
2. **Self-Generated Articulated SVG Puppet Anatomy & Details:**
   - Always reuse `remotion-engine/src/explainer25d/puppets/puppetCraft.ts` (`WARM_INK = "#241726"` with `1.8x–2.2x` heavier bottom-right shadow edges, 2-tone cel shading bands, `buildWedgeBrowPath`, `buildCartoonMouthSpec`, and distinct costume geometry).
   - Separate every generated character into explicit `transformOrigin` joint `<g>` groups:
     - `tail` / `cloak` / `hair`: continuous sinusoidal phase-offset secondary motion behind the torso
     - `torso`: subtle `1.5%` breathing scale planted firmly on an elliptical floor contact shadow
     - `leftArm` & `rightArm`: shoulder-pivoted state machine with smooth interpolation and `2–3s` readable prop holds (never rubbery detached joints)
     - `head`: neck-pivoted `±6°` emphasis tilts synced to narration energy, `gazeX`/`gazeY` pupil tracking toward active props or speakers, and staggered 3-frame blinks via `isBlinking(frame, seed)`
     - **Coded interactive props:** parabolic toss arcs, tipping scales, opening gates, snapping monster jaws, or glowing artifacts animated with `popOvershoot` squash-and-stretch
3. **Autonomous Camera & Ambient Motion Rules:**
   - Every scene MUST call `computeShotCamera` (`>= 2%` continuous drift/push/pull peaking at `~40%` move velocity; zero dead static holds `> 3.5s`).
   - **Camera-Overscan Bleed Rule (`>= 160px`):** Set `overflow: "visible"` on scene `<svg>` elements and extend every scene backdrop `<rect>` and floor deck layer by at least **`160px` overscan bleed** on all four edges (`x <= -160, y <= -160, width >= 1400, height >= 2240` on `1080x1920`, or proportional on `16:9`) so `computeShotCamera` pans and tilts never expose a sliver along any frame border.
   - Default to hard cuts (`fadeInFrames = 0`), lowered horizons (`72–76%` / `y = 1380..1460` on `9:16`; `68–74%` on `16:9`) over perspective floor tiles + subtle bottom gradient scrim, and continuous local ambient life (dust motes, braziers, embers, swaying foliage, sunbeams).
4. **Audio, Caption, Watermark & Ending Safeguards:**
   - Never aggressively trim the opening voiceover syllable; prepend a clean `0.15s` lead-in and master to `-14.0 LUFS / -1.0 dBTP`.
   - Run CPU `int8` Faster-Whisper and enforce a strict **100% spoken-word caption coverage assertion inside `sync_*.py`** (zero skipped/dropped phrases, `words` `1..4` allowing single punchline emphasis words like `"BATTLEWORLD"`, `y = 1320..1410`, zero trailing commas/periods, preserve `?`, zero unintended intra-scene gaps, and tighten phrase holds before mid-beat camera cuts so text clears cleanly before cut transitions).
   - Dip BGM sharply (`~0.02`) right on the final punchline setup.
   - Route `CurvedCalloutLabel` arrows strictly to outer shoulders, collars, or props—**never across faces, eyes, or ears**. Keep zero static corner pills; use optional ghosted text-only top-center watermark (`y = 96..220`, `opacity: 0.36`).
   - **Standalone Shorts (`includeEndCard: false`):** Cut `0.3–0.5s` after the final punchline. Enable 5.0s `LoreEndCardCTA` ONLY when funneling into a real published long-form video.
5. **Canonical Folders & Mandatory Self-QA Gate:**
   - Obey `REPO_MAP.md` / `README.md` canonical folders: runtime audio in `remotion-engine/public/audio/<project>/`, puppet engines in `remotion-engine/src/explainer25d/puppets/`, compositions in `remotion-engine/src/compositions/`, and outputs/stills/props ONLY in `output/<project>/` (`output/<project>/qa/`).
   - Write automated safe-zone, right-rail (`x <= 910` on `9:16`), and timeline-continuity unit tests in `remotion-engine/src/test/`.
   - Run `npm.cmd --prefix remotion-engine run typecheck` and `npm.cmd --prefix remotion-engine test`, render **6–16 QA stills** covering both Cut A & Cut B highlights + a **`320px`-wide contact sheet** (`tile=3x2` or `tile=4x4`, `output/<project>/qa/*_qa_sheet.png`), render and save the project's **high-CTR thumbnail PNG(s)** inside `output/<project>/` (`<project>_thumb_16x9.png`, plus `<project>_cover_9x16.png` for `9:16` + `320x180` preview check), visually inspect every frame, and complete at least **1 full polish pass** on any defect before encoding or reporting done.
