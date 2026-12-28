---
name: flat-vector-puppet-studio
description: Standalone pure-code SVG flat-vector puppet animation style (v2.4.0 — Rover 3–5.5s Visual Beat Law, Mobile-Legible Chunky Typography, Alive Micro-Acting, Visual Action Staging, AE Camera Choreography & Tactile Pastel Cardstock + Mandatory 0-3s Hook) for 100% faceless full-screen 9:16 Shorts (1080x1920) and 16:9 YouTube essays (1920x1080) using SceneTransitionKit.tsx, DescriptionMotionKit.tsx, cameraCraft.ts presets, VirtualCamera25D, puppetActing.ts, PuppetGestures.tsx, RoverGagPrimitives.tsx, PaperCraftPrimitives, puppetCraft.ts, and articulated joint rigs. Completely separate from dark comic cinematic-motion-bg, AI-keyframe rover-hybrid-25d, and agency talking-head daily-reel-pipeline.
version: 2.4.0
---

# Flat-Vector Puppet Studio Skill (v2.4.0)

Use this skill when producing **100% faceless, full-screen, pure-code SVG flat-vector puppet animations** (mythology explainers, lore theories, character-driven narrative Shorts & long-form YouTube episodes) with **tactile pastel paper-cut depth** and **After Effects–smooth virtual camera choreography** inside `anti-slop-studio/`.

---

## 1. Domain & Scope (Strict Separation)

- **100% Faceless Pure-Code SVG:** Zero external PNGs (`<Img>`), zero AI video gens, zero `<OffthreadVideo>` talking heads, and zero `50/50` splits.
- **Strictly Separate From Other Studio Tracks:**
  - Not dark comic (`cinematic-motion-bg` / `SecretWars*`).
  - Not AI-keyframe hybrid (`rover-hybrid-25d` / `HybridLore*`).
  - Not agency talking-head (`daily-reel-pipeline` / `MasterTalkingHead`).
- **Supported Formats (`30fps`):**
  - **9:16 Vertical Shorts (`1080x1920`, `30fps`):** `35–75s` runtime (`1050–2250` frames), horizon dropped to **`72–76%` height (`y = 1380..1460`)** with perspective floor tiles/steps + subtle warm-dark bottom scrim (`rgba(18, 12, 22, 0.0 -> 0.38)` below `y = 1260`), hero scales filling the vertical frame (`+20%` scenes / `+25–30%` close-up), **`x <= 910` right-rail clearance** so props never touch YouTube Shorts buttons, kinetic captions anchored at **`y = 1320..1410`** (no trailing commas/periods, zero heavy black boxes — **or** a clean subtle warm off-white torn-paper strip highlight when explicitly requested), universal **`9:16` cover headroom (`y >= 460`)**, and optional 5s `LoreEndCardCTA`.
  - **16:9 YouTube Long-Form (`1920x1080`, `30fps`):** `8–13 min` modular acts (using the `timelineData` + act-split pattern), horizon at **`68–74%` height**, wide two-character staging with foreground/midground/background parallax planes, clean world-integrated titles/callouts (no burned-in kinetic captions—export `.srt` instead), and `WatchNextEndScreen`.

---

## 2. Core Engine Reuse (`remotion-engine/src/explainer25d/puppets/`)

Always reuse and extend the puppet core rather than reinventing camera, texture, or ink math.

### A. AE-Style Virtual Camera (`cameraCraft.ts` + `VirtualCamera25D.tsx` — v2.0.0)
Prefer **continuous After Effects–style virtual camera travel** over flat static cuts whenever a continuous zoom-in, pull-back, lateral pan-and-push across an oversized diorama, or screen-dive match-zoom tells the beat better.

- **Multi-Keyframe Timeline (`evaluateCameraTimeline`):**
  - Accepts `[{ frame, x, y, zoom, rotate?, easing? }]` (auto-sorts without mutating caller input; `zoom` safely clamped; `worldPointToCameraOffset(worldX, worldY, w, h)` converts pixel foci to centered offsets).
  - **5 Custom AE Speed-Graph Cubic-Bezier Curves (`AE_CAMERA_EASINGS`):**
    - `aeEaseInOut` `[0.65, 0.0, 0.35, 1.0]` — crisp AE F9 Easy Ease S-curve.
    - `aeSnapZoom` `[0.16, 1.0, 0.30, 1.0]` — punchy push-in launch peaking early with velvety settle.
    - `aeSmoothGlide` `[0.38, 0.05, 0.24, 1.0]` — smooth editorial diorama pan-and-push (~38% peak velocity).
    - `aeMatchDive` `[0.72, 0.0, 0.18, 1.0]` — aggressive screen-dive / match-zoom whip transition.
    - `aeMicroSettle` `[0.22, 1.0, 0.36, 1.0]` — subtle gentle landing settle on closing holds.
  - All curves are strictly monotonic in `[0, 1]` so camera moves never overshoot into blank edges.
- **4-Plane 2.5D Diorama Parallax (`<VirtualCamera25D>` + `<ParallaxPlane>`):**
  - **`bg: 0.55x`** (sky washes, distant architecture, optional `blurPx={1.6–2.4}`)
  - **`mid: 0.85x`** (walls, streets, floating `TornPaperMemoryCard` dioramas)
  - **`hero: 1.0x`** (razor-sharp primary puppets, focal props, `DrawOnMarkerCallout` overlays)
  - **`fg: 1.25x`** (blurred framing silhouettes, foreground props, dust motes)
  - Both pan **and** zoom scale around stage center with `depth`, so camera push-ins and pull-backs automatically deliver genuine 2.5D multiplane dolly parallax.
  - Place screen-space layers (`PaperGrainOverlay`, captions, `YOUR CHANNEL` (`BRAND_WATERMARK`) watermark) in the `overlay` prop so they never zoom or drift.
  - Keep generous backdrop overscan bleed (**`>= 240px`** on deep multi-plane pans/zooms, `overflow: "visible"` on SVG planes) plus a matching `backgroundColor` fallback on `<VirtualCamera25D>`.

### B. Tactile Pastel Paper-Cut Primitives (`PaperCraftPrimitives.tsx` — v2.0.0)
Achieve authentic construction-paper / felt-stock stop-motion charm in 100% pure-code SVG:

1. **`PASTEL_CRAFT_PALETTES`:** 7 curated muted matte pastel scene worlds (harmonized `skyTop`, `skyBottom`, `mid`, `midAccent`, `floor`, `floorAccent`, `ink`, `paperRim`, `accent`, `accentSecondary`, `shadowColor`, `highlight`, `grainOpacity`, `vignetteColor`, `vignetteOpacity`):
   - `sage_chess` — olive-sage diorama wall, warm cream/charcoal squares, brass gold accents
   - `twilight_rooftop` — dusty indigo-slate night sky, muted plum skyline, brick-red/slate accents
   - `terracotta_street` — warm clay facades, sage awning, sand pavement, dusty teal sky
   - `sunset_bar` — muted apricot-peach glow, dusty rose booth wall, walnut wood counter
   - `slate_battleworld` — weathered slate-teal stone street, seafoam windows, warm ochre lamp
   - `velvet_hivemind` — dusty plum-violet void, muted lavender haze, antique gold portal rings
   - `parchment_book` — aged oatmeal parchment spread, tan diagram grids, brick-red marker ink
2. **`PaperGrainOverlay` (v2.1 Two-Layer H.264-Surviving Cardstock Texture):** Pure-SVG, `useId()`-scoped, zero external PNGs, zero `%` strobes, tuned specifically to visibly survive `--jpeg-quality=92` + H.264 + Reels/Shorts compression:
   - **Layer A — Paper Tooth / Construction-Paper Mottling:** Medium-scale `feTurbulence` (`type="fractalNoise"`, `baseFrequency="0.032 0.042"`, `numOctaves="3"`) blended via `soft-light` at **`0.16–0.20` opacity** (default `0.18`) so olive walls, parchment pages, and pastel skies show unmistakable matte paper tooth instead of flat digital gradients.
   - **Layer B — Tactile Kraft Fibers & Micro-Flecks:** Deterministic SVG kraft fiber/speck tile at **`0.10–0.14` opacity** (default `0.12`) stepped gently on `Math.floor(frame / 5)` (`6fps` organic stop-motion paper boil — position offset only, **never** opacity flashing).
   - Add subtle inner edge bevel/crease highlights on `TornPaperMemoryCard` so scraps feel physically thick.
3. **`PaperCutoutGroup`:** Wraps any character or prop `<g>` with an optional crisp **`1.5–2px`** warm off-white die-cut rim (`#F3EDE0` default) + soft 2.5D layer drop shadow (`useId()`-scoped filter) so puppets physically float above backgrounds.
4. **`TornPaperMemoryCard`:** Procedural deterministic jagged deckled-edge Polaroid / memory scrap container (`buildDeckledRectPath`) with `useId()`-scoped inner artwork clip, gentle continuous float sway, subtle crease wash, soft drop shadow, and `popOvershoot` entrance reveal.
5. **`DrawOnMarkerCallout`:** Animated world-space hand-drawn imperfect marker circle/loop and curved arrow (`buildImperfectCirclePath`, `buildCurvedMarkerArrowPath`) revealed via `stroke-dashoffset` synced directly to camera coordinates inside `<ParallaxPlane>`. Use it to spotlight clues, props, or chess moves (never across faces or eyes).
6. **`SplitPinJoint`:** Subtle metallic brad-pin detail helper (`"brass" | "pewter" | "copper" | "ivory"`) for optional tactile marionette fasteners on puppet shoulders, elbows, hips, and knees.

### C. Expressive Acting & Variable-Weight Ink (`puppetCraft.ts` — v2.0.0)
- **Variable-Weight Warm Ink (`WARM_INK = "#241726"`):** Outlines **`1.8x–2.2x` thicker** on the bottom-right shadow edge (`ShadowEdgePath`, `ShadowEdgeEllipse`, `ShadowEdgeRect`, `getShadowOffsetProps`, `variableInkStyle`)—never sterile uniform vector lines.
- **Expanded v2.0 Acting Poses (`ActingPose` + `getActingPoseSpec`):**
  `"idle" | "scratch_head" | "hand_on_heart" | "pleading_reach" | "slumped_sad" | "hands_on_hips" | "cheerful_hug" | "web_pull_lean" | "scheming_reach"` — provides torso tilt, shoulder slope, head tilt, `leftHandTarget`/`rightHandTarget` IK coordinates, hand poses, and living sway. Supports horizontal mirroring (`facing: "left" | "right"`).
- **Expanded v2.0 Facial Expressions (`FaceExpression` + `getFaceExpressionSpec` + `buildExpressiveBrowPath` + `buildFaceExpressionMouthSpec`):**
  `"neutral" | "curious" | "worried" | "sad_closed" | "happy_squint" | "shocked_o" | "proud_smile" | "scheming"` — locks brow tilt/lift, eyelid squint, pupil dilation/shrink, cheek blush, sweat-drop suggestions, and crisp mouth shapes (including oval `shocked_o`, wavy `worried`, closed-arc `sad_closed`, and toothy `happy_squint` / `scheming` grins) while remaining 100% backward-compatible with v1.x `BrowExpression` / `buildWedgeBrowPath` / `buildCartoonMouthSpec`.
- **Emotion Change Pop (`expressionPopScale`):** Volume-preserving deterministic squash-and-stretch spring pulse fired on emotion change frames so puppets feel genuinely animated instead of snapping rigidly between faces.
- **Legacy Camera & Timing (Preserved for v1.x Compositions):** `computeShotCamera`, `popOvershoot` (`0.72 -> 1.12 -> 0.96 -> 1.0`), and `isBlinking(frame, seed)` (3-frame staggered blinks every `~97–119` frames).

### D. Rover Explains Performance, Micro-Acting, Gesture & Visual Gag Engine (v2.2.0)
Elevate flat-vector puppet scenes from posed slides into full Rover Explains dry-wit character performance — **100% pure-code SVG + deterministic math**, strictly zero external images, zero `Math.random()`, zero CSS `@keyframes`, and zero Track 1 Noir imports:

1. **Mid-Sentence Micro-Acting & Comedic Timing (`puppetActing.ts`):**
   - **Types:** `ActingExpression` (`"neutral" | "smug" | "worried" | "stern" | "confident" | "shocked" | "deadpan" | "suspicious"`), `GestureType`, `ActingCue`, `ActingExpressionPreset`, `ResolvedActingState`, `ComedicBeatPushMode` (`"awkwardCreep" | "punchlineSnap"`), `ComedicBeatPushResult`.
   - **Exports:** `ACTING_EXPRESSION_PRESETS`, `resolveActingState(frame, cues, seed)`, `computeComedicBeatPush(frame, triggerFrame, durationFrames, mode)`, `dampedSpringProgress(t)`, `isContrastingExpressionFlip(from, to)`, `mapActingToBrowExpression(expr)`, `mapActingToFaceExpression(expr)`.
   - **Behavior:**
     - `resolveActingState` smoothly interpolates mid-sentence `ActingCue` transitions with damped spring overshoot/settle so puppets react on the **exact punchline word** without requiring a hard cut.
     - Automatically injects a **3-frame blink bridge** (`blinkBridgeActive`) on abrupt contrasting expression flips (e.g., `smug -> shocked`, `confident -> worried`, `shocked -> deadpan`).
     - Layers organic speech-accented head-bob anticipation, shoulder settle, and subtle breathing (`seed`-offset deterministic harmonics).
     - `deadpanFreeze: true` freezes torso breathing, head-bob, shoulder settle, and hand micro-motion (`handMotionScale: 0`) completely while keeping a slow comedic eye-dart (`gazeX`/`gazeY`) and one delayed 3-frame blink alive.
   - **Camera Beat Pushes:** `computeComedicBeatPush` pairs directly with `<VirtualCamera25D>` (`zoom: baseZoom * push.scale`):
     - `"awkwardCreep"`: smooth monotonic zoom `1.0 -> 1.09` across deadpan silence holds (pair with `bgmEnabled: false` clean silence beats).
     - `"punchlineSnap"`: fast 5-frame monotonic pop `1.0 -> 1.13` with smooth damped settle resting at `1.07` (strictly `>= 1.0`).

2. **Expressive Tapered Hand & Articulated Arm Library (`PuppetGestures.tsx`):**
   - **10 Distinct Sculpted Hand Poses (`GestureType`):** `"point" | "palmUpShrug" | "airQuotes" | "fingerWag" | "chinRub" | "facepalm" | "thumbsUpClear" | "propGrip" | "openExplain" | "dramaticStop"`.
   - **Exports:** `PuppetHandGesture`, `ArticulatedGestureArm`, `applyThumbsUpFaceClearance`, re-exported `GestureType`.
   - **Craft Rules:** Tapered Bezier fingers, thumb creases, knuckle arcs, layered shirt cuffs, `WARM_INK = "#241726"` (`~1.98x` heavier bottom-right shadow ink), two-layer cardstock cel gradients, and deterministic gesture micro-motion (double-bob `airQuotes`, sinusoidal `fingerWag`, scaled by `handMotionScale`). `ArticulatedGestureArm` welds `shoulder -> tapered upper arm -> seamless rounded elbow -> tapered forearm -> cuff -> PuppetHandGesture` with zero elbow gaps, optional `SplitPinJoint` brads, pose target interpolation, and automatic `applyThumbsUpFaceClearance` guarding cheeks, eyes, and ears.

3. **Paper-Cut Deadpan Visual Gag & Cutaway Kit (`RoverGagPrimitives.tsx`):**
   - **Exports:** `StickyNoteGag`, `RedPenCrossoutGag`, `MiniWhiteboardGag`, `DeadpanReactionCallout`, `AwkwardSilenceBeat`, `CutawayEvidenceCard`, `clampReactionCalloutBounds`, `SHORTS_SAFE_RAIL_X` (`910`), `SHORTS_SAFE_TOP_Y` (`200`), `SHORTS_SAFE_BOTTOM_Y` (`1280`).
   - **Components:**
     - `StickyNoteGag`: tilted pastel cardstock note, translucent masking-tape strip, curled bottom-right corner shadow, crisp `<= 4`-word dry punchline (auto-wrapped, zero clipping).
     - `RedPenCrossoutGag`: animated double-stroke red marker strikethrough across a wrong claim + angled rubber-stamp replacement (`"ACTUALLY..."`, `"NOPE"`, `"NOT EVEN CLOSE"`).
     - `MiniWhiteboardGag`: dry-erase paper-cut easel board supporting `"comparison"` (2-item ironic side-by-side bars) and `"chart"` (escalating curved arrow chart) with brass tack pins and resting markers.
     - `DeadpanReactionCallout`: comic side-eye thought/speech bubble with built-in safe-zone clamping (`rightEdge <= 910`, `topEdge >= 200`, `bottomEdge <= 1280` in `9x16` mode).
     - `AwkwardSilenceBeat`: animated falling cardstock sweat drop + rhythmic stillness tick marks + subtle ellipsis pause chip.
     - `CutawayEvidenceCard`: tactile `"dossier" | "receipt" | "fact"` card with folder tab, brass fastener brad, badge stamp, headline, evidence rows, and footer note for 10–12 min `16:9` essays and `9:16` mid-beat reveals.

4. **Visual QA Showcase (`RoverV22Showcase.tsx`):** Registered in `Root.tsx` as `RoverV22Showcase` (`1080x1920`, `30fps`, `180f`), exercising all 10 `GestureType` poses, `smug -> shocked` blink-bridge double-take, `deadpanFreeze` + `awkwardCreep`, `punchlineSnap`, and all 6 gag primitives against `y = 1420` horizon, `y = 1340` caption reference line, and `x = 910` right-rail safe guide.

### E. Rover 2.5D Camera Choreography, Description Motion & Full-Body Acting (v2.3.0)
Upgrades camera movement, visual explanations, and character mass with **100% pure-code SVG + TypeScript + CSS 3D `perspective()` transforms ONLY** (zero `<Img>`, zero `@keyframes`, zero `Math.random()`, zero `backdropFilter: blur()`):

1. **Camera Choreography Presets & 3-Plane Depth (`cameraCraft.ts` + `VirtualCamera25D.tsx`):**
   - **Exports:** `buildChoreographedCameraTrack(segments, options?)`, `evaluateCameraBgBlur(frame, schedule)`, `evaluateCameraStreak(frame, schedule)`, `FOREGROUND_SILHOUETTE_DEPTH` (`1.35`), `MIN_CAMERA_OVERSCAN_PX` (`160`), `CameraChoreographyPreset`, `CameraChoreographySegment`, `BuiltChoreographedCamera`.
   - **6 Reusable Presets:**
     - `wideEstablish` — `1.0x` full set + gentle breathing push (`1.0 -> 1.045`).
     - `reactionPunch2x` — fast-in (`aeSnapZoom`), silky-settle push locked on puppet chest/eyes (`1.85x–2.15x`) + dynamic `bgBlurPx` (`2.4–2.6px`).
     - `whipPanToProp` — eased lateral/diagonal glide onto whiteboards/dossiers/timelines with directional SVG speed-streak impulse.
     - `dutchShockSnap` — crisp 5-frame micro-tilt (`±4.5°`) + snap zoom punch on plot twists, damping cleanly back to `0°`.
     - `slowDreadCreep` — smooth continuous monotonic `1.0x -> 1.12x` deadpan zoom.
     - `setHandoffSlide` — lateral whip slide transitioning cleanly between miniature diorama sets with `>= 160px` overscan enforced.
   - **3-Plane Depth Controls on `<VirtualCamera25D>`:**
     - `bgBlurPx`: subtle `1.5–3px` optical DOF blur automatically applied to `depth="bg"` planes when punched in.
     - `foregroundLayer` + `foregroundBlurPx` (`3.5px` default): dedicated `1.35x` parallax plane for blurred desk edges, foliage fronds, or arch pillars sweeping across corners during pans.
     - `overscanPx`: enforced `>= 160px` (`240px` default) so aggressive `2.1x` zooms and whip pans never expose canvas edges.
     - `motionStreak`: optional directional whip-pan speed-streak SVG overlay.

2. **3D Cardboard Standee & Description Motion Kit (`DescriptionMotionKit.tsx`):**
   - **`CardboardStandee3D` + `computeStandeeAngles`:** CSS `perspective(1200px)` wrapper with deterministic spring `popUpX` (tabletop pop-up hinge) or `flipY` (3D card turn with optional `backFace`) settling cleanly to exact `0deg` + expanding floor shadow.
   - **`SelfDrawingAnnotation` + `computeDrawProgress`:** Pure SVG `strokeDashoffset` progressive draw-on (`1 -> 0`) for `"arrow" | "circle" | "underline" | "bracket" | "curve"` in warm-ink / red-marker style.
   - **`ExplainerSpotlightDimmer`:** Smooth radial vignette room dimmer (`0 -> 0.42`, zero `backdropFilter`) focusing attention on charts, timelines, or evidence cards.
   - **`AnimatedStepListCard` & `AnimatedTimelineStrip`:** Paper-cut explanation boards with sequential `popOvershoot` node reveals on `itemFrames[]` and self-drawing SVG spine/rail connectors (both `9:16` Shorts & `16:9` essays).

3. **Full-Body Acting Physics + v2.2 Gesture Fixes (`puppetActing.ts` + `PuppetGestures.tsx`):**
   - `resolveActingState` now outputs `torsoLeanDeg` (clamped `[-8, +8]`), volume-preserving `squashX` / `squashY` (`squashX * squashY ≈ 1.0`), `bodyShiftX`, and `hipBounceY` (all strictly locked to neutral `0 / 1 / 0 / 0` under `deadpanFreeze: true`).
   - Rebuilt `thumbsUpClear` as an unmistakable chunky side-view curled-finger fist with prominent angled thumb + curved web saddle + horizontal stacked finger pads (zero index-finger ambiguity).
   - Dropped elbow tuck slightly on `chinRub` and `facepalm` so upper arms hang naturally near the ribs instead of poking straight sideways.

4. **10-Second Animated Motion Test (`RoverV23MotionTest.tsx`):** Registered in `Root.tsx` as `RoverV23MotionTest` (`1080x1920`, `300f @ 30fps`) demonstrating `wideEstablish` + `CardboardStandee3D` (`popUpX`) → `whipPanToProp` + `ExplainerSpotlightDimmer` + `AnimatedTimelineStrip` + `SelfDrawingAnnotation` → `reactionPunch2x` + `bgBlurPx` DOF + `smug -> shocked` + `dutchShockSnap` → `flipY` `RedPenCrossoutGag` + rebuilt `thumbsUpClear` + `slowDreadCreep` deadpan freeze.

### F. Rover v2.4.0 Visual Beat, Typography, Acting, Action & Transition Laws
Mandatory standards locked across all pure-code SVG Shorts and 16:9 essays (implemented via `SceneTransitionKit.tsx` + upgraded `RoverGagPrimitives.tsx`):
1. **3.0–5.5s Visual Beat Law & `<= 3.8s` Deadpan Cap:** Subdivide every long-form block into **`>= 4` narration-synced sub-beats** (`Act 0` cold open `>= 12` beats, `~3.0–5.5s` pacing) via `SubBeatSequencer`. Deadpan reaction holds stay strictly **`<= 3.8s`** (`<= 3.5s` preferred on Shorts).
2. **Mobile-Legible Chunky Typography Law:** Oversized bold speech bubbles (`28–42px`), sticky notes (`30–50px`), crossout headers/stamps (`28–54px`), whiteboard titles/labels (`24–30px`), and dossier headers/rows (`25–38px`) effortlessly readable at `320px` thumbnail / mobile scale — zero tiny squint text.
3. **Alive Micro-Acting & Anti-Clone Pose Law:** Fire **`2–3` `ActingCue` shifts per `3–5.5s` sub-beat** (`makeAliveCues` every `~1.1–1.8s`: eye darts, blinks, brow/mouth shifts, squash/lean, `computeImpactShake` ground-rumble on hits). **Strictly ban** identical mirrored `handsOnHips + point` clone poses across co-staged characters or consecutive beats.
4. **Visual Action Over Sticky-Note Law:** Illustrate named actions and landmarks with **real sculpted paper-cut props, kinetic bursts, dust puffs, and physical lunge/recoil staging** (e.g., Gothic Castle Doom spires, curved-armor Galactus, dynamic strike + recoil) — strictly ban blank labeled placeholder rectangles (like a flat green `"CASTLE DOOM"` box).
5. **Immersive AE Camera & Tactile Transition Law:** Alternate shot sizes every beat via `buildShotFraming` (`establishingWide` `1.00->1.08`, `tightCloseUp` `1.45->1.68` w/ `bgBlurPx: 2.8`, `dreadDutchCreep` `0°->±2.6°`, `macroPropSwoop` `1.32->1.50`, `epicPullbackReveal` `1.28->1.00`) across 4 parallax planes (`0.55x / 0.85x / 1.0x / 1.35x`). Chain tactile pure-code transitions via `SceneTransitionKit.tsx` (`PaperWipeTransition`, `WhipSlideTransition`, `ZoomDiveTransition` midpoint hard-handoff, selective shock `hard_cut`) — strictly ban slow opacity-crossfade ghosting.

### G. Existing Support Modules (Preserved & Reusable)
1. **Tactile Cinema Engine (`CinemaFXLayer.tsx`):** `CinemaMaterialDefs`, `RimLightOverlay`, `DepthStageLayer`, `ImpactFX`, `springPopScale`, `computeSpeechEnvelope`, `BlackoutTimerHUD`. Never use full-screen `backdropFilter: blur()`.
2. **Acting & Environment Parity (`PuppetActingKit.tsx`, `PuppetEnvironmentPack.tsx`, `AmbientWorldFX.tsx`):**
   - `computeEyeLeadState` (eyes dart 3 frames before head turns, 2–3f secondary follow-through)
   - `<PuppetVisemeMouth />` (9-shape Preston Blair cartoon mouth `X`, `A–H`)
   - `<PuppetArmIK />` (analytical 2-bone IK seamless tapered sleeves + 4 hand poses `"mitten" | "point" | "fist" | "grip"`)
   - `PuppetEnvironmentPack.tsx` (`lab_bench`, `city_street`, `cosmic_rift`, `throne_hall`, `control_room`)
   - `AmbientWorldFX.tsx` (`volumetric_rays`, `ember_drift`, `rain_streaks`, `ash_fall`, `smoke_plumes`, `cracked_lens`, `tactical_hud_rings`)
   - **Strict Track Isolation:** Never import Track 1 Noir visual components (`NoirAnatomyKit`, `NoirStage16x9`, `NoirVisemeMouth`, etc.) into Track 2 cartoon rigs.
3. **Articulated Joint Rigs & Anti-Lego Anatomy Ban (`AnubisPuppetRig.tsx`, `MythologyCastRigs.tsx`, `BattleworldPuppetRigs.tsx`):**
   - Sculpted tapered torsos + visible neck bridges/collars (zero floating marble heads)
   - Seamless 2-segment bent-elbow arms + cuffed boots planted on floor shadows (optional `SplitPinJoint` marionette brads on paper-cut Shorts)
   - Expressive eye pairs (sclera, iris, pupil, dual catchlights, upper/lower eyelids, `pupilScale`, `gazeX`/`gazeY`, staggered `isBlinking(frame, seed)`)
   - Independent `<g>` pivots for `cloak`/`tail`, breathing `torso`, `leftArm`/`rightArm`, and neck-pivoted `head` using pure SVG transforms.

### H. Canonical 9:16 Layout, Sizing & Zoom-Safe Contract (`verticalLayoutSpec.ts`)
All new and upgraded `1080x1920` Shorts MUST import `remotion-engine/src/explainer25d/puppets/verticalLayoutSpec.ts` instead of hardcoding ad-hoc X/Y offsets:
- **Symmetric Dead-Center Safe Column (`VERTICAL_SAFE`):** `marginX = 170`, `minX = 170`, `maxX = 910`, `contentWidth = 740` — exact horizontal dead-center **`x = 540`** (aligned with the `YOUR CHANNEL` (`BRAND_WATERMARK`) watermark at `y = 148`) while preserving a `30px` clearance buffer before the YouTube right rail (`x = 940`).
- **Non-Overlapping Vertical Bands:** Watermark `y = 148`, badge band `y = 250..390` (`centerY = 315`), stage band `y = 415..1275` (`heroFeetY = 1275`, background `horizonY = 1380`), kinetic caption band `y = 1320..1410` (`centerY = 1365`), bottom UI exclusion `y >= 1460`, Related Video arrow target `{ x: 265, y: 1455 }`.
- **Zoom-Safe Clamping (`getZoomSafeBounds`, `clampElementToZoomSafe`):** Compute world-space visible bounds at each scene's peak camera zoom (`maxZoom >= 1.0`) and clamp element centers so outer edges never clip left/right or collide with watermark/captions/right rail.
- **Auto-Fit Badges (`computeAutoFitBadge`):** Size stamp/pill width and font size from text length (conservative `0.68em` uppercase bold glyph width factor, `minFontSize = 28`, `maxPillWidth = 720`) so long labels like `"NO MONOLOGUE"` or `"HOW DO YOU BEAT GOD?"` never overflow borders.
- **Drop-In Centering Helpers:**
  - `getCenteredCaptionContainerStyle()` — exact `left: 170, width: 740` (`[170..910]`, dead-center `x = 540`) inside `y = 1320..1410`.
  - `getCenteredThumbnailCardRect()` — exact `16:9` framed funnel card (`740x416`, `centerX = 540`, `centerY = 790`, `left = 170`, `right = 910`, `top = 582`, `bottom = 998`).

---

## 3. Visual, Callout, Caption, Watermark & Thumbnail Standards

### Visual Art Direction Canon (Chessboard Benchmark)
The muted matte construction-paper Chessboard Reel (`output/doom_chess_spider_short/qa/contact_sheet_4x2.png`, `doom_chess_spider_cover_9x16.png`, `remotion-engine/src/compositions/doomChessSpiderShort/DoomChessPuppets.tsx`) is the non-negotiable visual bar for every pure-code SVG puppet scene:
- **Eyes & Faces:** Clean storybook eyes with upper/lower lid shaping, balanced pupils, and thick tapered brows (matching `DoomChessPuppets.tsx`). **STRICTLY BAN** wide staring blank white-circle/oval "bug-eyes" and featureless peg heads (even for background family/crowd clusters).
- **Hands & Resting Arms:** Default resting off-hand MUST hang naturally at the hip/side, rest on the hip, grip a cloak/prop, or clench into a fist—**STRICTLY BAN** leaving the idle/off-hand raised in a flat splayed 5-finger wave ("jazz-hands").
- **Silhouettes & Palettes:** Chunky `#241726` warm-ink outlines (`3.5–5px`), `2px` warm off-white `<PaperCutoutGroup>` die-cut rims, 2-tone cel lighting, and muted desaturated **`PASTEL_CRAFT_PALETTES`** with deep radial vignette lighting (**ban** sterile bright cyan/white backdrops and bare PowerPoint floor grids).

- **Muted Matte Pastel Paper-Stock Worlds (v2.1 Default) / Distinct Bright Worlds:** Assign each beat a distinct harmonized world from `PASTEL_CRAFT_PALETTES` (or bright storybook equivalent for legacy v1.x shows). Ban dark-on-dark mud, flat plastic monochrome vectors, and neon `#00FF00` / pure `#000000` black.
- **Rule A — Mandatory Strong 0–3s Visual Hook:** Never open a Short on a static or barely-drifting wide shot for `> 1.0s`. The first `0–3s` (`f0..f90`) MUST contain at least **3 smooth, layered kinetic visual events** synced to the opening line (e.g., staggered `popOvershoot` prop/character entrances, sweeping cast shadow or spotlight reveal, smooth `aeSnapZoom` / `aeSmoothGlide` multiplane camera movement, and a visual mystery highlight or quick rack-focus move) — smooth and purposeful, never jerky or forced.
- **Rule B — Full-Frame 9:16 Scale & Anti-Void Framing:** Heroes and primary setpieces MUST occupy **`55–75%` of the visual eye-zone** (`y = 240..1340` above captions) with grounded lower thirds (`fg` parallax props or extended board/floor perspective). Ban tiny floating characters surrounded by `> 35%` empty flat walls/floors. Always enforce top watermark clearance (**`y >= 220`** for heads/hoods so nothing ever touches `YOUR CHANNEL` (`BRAND_WATERMARK`) at `y = 148`).
- **Rule C — Clean Hard-Handoff Match-Dives:** When executing a screen-dive (`aeMatchDive`, e.g., cinema screen -> full scene), switch cleanly on the **exact frame** the inner screen reaches `100%` viewport coverage (`>= 1080x1920`) with **zero overlapping opacity crossfade** so subjects never double-expose.
- **Rule D — Bold Eye-Zone Thumbnail & Cover Sizing:** On `9:16` covers and `16:9` thumbnails, headline typography MUST command **`80–88%` of the safe horizontal width** in chunky stacked sticker lettering (staying safely inside `y = 430..1580` on `9:16` for IG `3:4`/`4:5` crops), and primary characters/props MUST fill the eye-zone tightly with zero tiny floating assets or wasted outer margins.
- **Rule E — H.264-Surviving Paper Texture Standard:** Always render the v2.1 two-layer `PaperGrainOverlay` (`grainOpacity: 0.16–0.20`, `fiberOpacity: 0.10–0.14`, `baseFrequency: "0.032 0.042"`, `frame` stepped `6fps` fiber boil) so cardstock tooth remains clearly visible after video compression.
- **Continuous Diorama Travel + Anti-Repetition Blocking:** Instead of repeating *"left character + right floating box over identical skyline"*, chain multi-keyframe `VirtualCamera25D` pans/push-ins/match-dives across oversized diorama worlds (`sage_chess` board -> fallen piece -> macro spider clue) and alternate framing angles (`wide`, `ots`, `low_angle`, `macro_prop`). Ban placeholder pie-chart planets, ladder-rung walls, 3-stick trees, and rectangle side-monsters.
- **Captions & Horizon Clearance (`>= 45px`):**
  - Anchor 2-line kinetic captions cleanly at **`y = 1320..1410`** on `9:16` Shorts (`>= 45px` above any horizontal horizon bar at `y >= 1446`).
  - **Default style:** Crisp legible typography over a subtle warm-dark bottom scrim with **zero heavy black boxes**.
  - **Optional paper-cut caption variant (explicit request only):** Clean subtle warm off-white torn-paper strip highlight (`#F3EDE0` with dark warm ink `#241726` and a single muted-red/accent emphasis word) matching the physical paper-cut world.
  - Strip trailing periods, commas, semicolons, and exclamation marks (`?` allowed on questions only). Enforce 100% Faster-Whisper word coverage inside `sync_*.py`.
- **CTA Pose & Clean Overlay Rule:** Keep waving/thumbs-up hands strictly clear of cheeks, faces, and ears; never hold unrelated props in the waving hand.
- **Text-Only Ghosted Watermark (`YOUR CHANNEL` (`BRAND_WATERMARK`)):** Zero static corner boxes or dark pills over active scenes. Render centered/aligned top safe margin (`YOUR CHANNEL` (`BRAND_WATERMARK`), `opacity: 0.34`, `y: 50` in `36..96` on `16:9` or `y: 148` on `9:16`, `letterSpacing: 4px`, `#FFFFFF`, `0 2px 6px rgba(10, 8, 16, 0.55)` drop shadow, zero dark box). Active scenes ONLY — hide on End Screens and thumbnails.
- **Direct Non-Face Arrow Targets:** Route `DrawOnMarkerCallout` and `CurvedCalloutLabel` arrows strictly onto focal props (chess pieces, spider clue, scales, artifacts, memory cards) or outer shoulders/collars — **never across eyes, faces, helmets, or necks**. Verify coordinates in unit tests AND visual stills.
- **Coded High-CTR Remotion Thumbnails (`*Thumb.tsx` + `*CoverVertical`):**
  - Always author a `1920x1080` (`1f`) thumbnail (plus `1080x1920` vertical cover for `9:16` Shorts with **`y >= 460` universal cover headroom** so the profile grid crop never slices faces or headlines).
  - Reuse upgraded puppet rigs with `PaperCutoutGroup` rims, tight close-ups, `<= 3`-word bold headline, world-space marker callout or curved arrow, uncluttered `x > 1620, y > 900` duration corner (`16:9`), zero watermarks.
  - Save inside `output/<project>/` (`<project>_thumb_16x9.png`, `<project>_cover_9x16.png`) and inspect downscaled to `320x180`.

---

## 4. Audio, Whisper Sync, `-14.0 LUFS` Mastering & External Music Track Mode

- **Strict Zod Props Schema:** Accept optional `audioSrc`, `bgmSrc`, `bgmEnabled` (default `true` for standard scored Shorts, `false` for External Music Track Mode), `bgmVolume` (`~0.16` when enabled), `sfxCues`, `beatFrames`, `visemeSpans`, `energyProfile`, and `captions` so local TTS (`pipeline/local_tts.py`), CPU `int8` Faster-Whisper (`pipeline/sync_short_core.py`), and SFX drop straight into `--props` with zero geometry edits.
- **External Music Track Mode (`bgmEnabled: false` — Mandatory When Pairing External Songs & Clean Foley Pairing):**
  - Use whenever a Short will be paired with an external soundtrack in post or directly inside Instagram Reels / YouTube Shorts (e.g., *Avengers: Doomsday — The World Ends*).
  - **Skip `pipeline/bgm_director.py`** and render **ZERO BGM track** (`bgmSrc: undefined`, `bgmEnabled: false`).
  - Mix **ONLY** mastered **`-14.0 LUFS` VO** + **subtle tactile foley SFX** (kept `<= 0.42` volume) locked to v2.3 motion events:
    - `CardboardStandee3D` (`popUpX` / `flipY`): crisp matte cardstock *thump / flip-snap*.
    - `whipPanToProp` / `setHandoffSlide`: soft airy paper *whoosh* (2–4f pre-lap).
    - `SelfDrawingAnnotation` / `RedPenCrossoutGag`: dry felt-tip *marker scribble* & rubber-stamp *thud*.
    - `dutchShockSnap` / `reactionPunch2x`: subtle punch *pop* or record *scratch-stop* leading into silence.
    - `deadpanFreeze` + `slowDreadCreep`: drop all ambience to clean silence + single tiny sweat-drop *plink* or wooden chess *click*.
- **Standard Scored Mode (`bgmEnabled: true`):** Use `pipeline/bgm_director.py` (`mystery_pulse`, `lore_wonder`, `hero_march`, `dread_doom`, `combat_surge`, `twist_drop` + `audio_energy.json`), dipping BGM sharply (`~0.02`) on final punchline setups.
- **Mastering & Verification (`pipeline/audio_master.py`):** Target **`-14.0 LUFS` integrated loudness / `-1.0 dBTP` true peak**. Run an `ebur128=peak=true` check on the final MP4 and apply a lossless-video `-c:v copy` 2-pass `loudnorm=I=-14.0:TP=-1.5:LRA=7` pass whenever raw true peak exceeds `-1.0 dBTP`.
- **Canonical File & Asset Locations (`README.md`):** Runtime audio/SFX ONLY in `remotion-engine/public/audio/<project>/` (or `remotion-engine/public/sfx/`), reusable puppet modules in `remotion-engine/src/explainer25d/puppets/`, compositions in `remotion-engine/src/compositions/`, and rendered masters, QA stills (`output/<project>/qa/`), and `<project>_props.json` ONLY in `output/<project>/`. Mirror edits between `.agents/skills/flat-vector-puppet-studio/SKILL.md` and `skill/flat-vector-puppet-studio/SKILL.md` with byte-for-byte SHA-256 parity.

---

## 5. Rover Performance Formula & Autonomous Production/QA Protocol (v2.2.0)

### Rover Performance Formula (Mandatory Pacing & Gag Cadence)
- **Mid-Sentence Micro-Acting Cadence:** Fire at least **1 `ActingCue` every `1.5–2.5s`** (`45–75` frames) inside `resolveActingState` so puppets react live on key punchline words (brows, squint, pupil shrink, gaze dart, shoulder lift, lean) rather than holding a single frozen expression per shot.
- **Gesture Cadence:** Drive at least **1 expressive `ArticulatedGestureArm` / `PuppetHandGesture` per spoken beat**, rotating across all 10 poses and respecting `applyThumbsUpFaceClearance` on thumbs-up beats.
- **Visual Gag Cadence:** Land **1 deadpan paper-cut visual gag every 2 beats** (`StickyNoteGag`, `RedPenCrossoutGag`, `MiniWhiteboardGag`, `DeadpanReactionCallout`, `AwkwardSilenceBeat`, or `CutawayEvidenceCard`), strictly inside `x <= 910` / `y = 200..1280` on `9:16` Shorts.
- **Clean Silence-Beat Option (`bgmEnabled: false`):** Pair `deadpanFreeze: true` + `AwkwardSilenceBeat` + `computeComedicBeatPush(..., "awkwardCreep")` with `bgmEnabled: false` (or sharp BGM mute) on punchline deadpan holds so dry timing lands cleanly and external music mode remains collision-free.
- **Format-Specific Pacing:**
  - **`9:16` Vertical Shorts (`1080x1920`, `35–75s`):** Tight `1.5–2.2s` visual cadence, rapid `smug -> shocked` double-takes, `<= 4`-word `StickyNoteGag` punchlines, `x <= 910` right-rail clamp, `y = 1320..1410` captions, `y >= 460` cover headroom.
  - **`16:9` Long-Form YouTube Essays (`1920x1080`, `10–12 min`):** Modular act chapters over `PuppetStage16x9` (horizon `y = 735..800`), alternating dry narrator monologue beats with `CutawayEvidenceCard` dossier/receipt cutaways and `MiniWhiteboardGag` diagrams every `20–35s`, micro-acting cues every `1.5–2.5s` during character dialogue/reaction holds, subtle `awkwardCreep` pauses between narrative reversals, and exported `.srt` captions (zero burned-in Shorts captions).

### Production & QA Steps
1. **Script-to-Diorama Blueprinting:** Decompose the script into **6–10 contrasting paper-cut scenes** (or modular `16:9` acts for `10–12 min` essays), assigning each beat a `PASTEL_CRAFT_PALETTES` world, a multi-keyframe `VirtualCamera25D` move (`aeSnapZoom`, `aeSmoothGlide`, `aeMatchDive`, `aeMicroSettle`) plus `computeComedicBeatPush`, `resolveActingState` mid-sentence cues every `1.5–2.5s`, expressive `ArticulatedGestureArm` poses, and tactile deadpan gags every 2 beats.
2. **Pure-Code Paper-Cut Anatomy & Multiplane Staging:** Wrap hero puppets/props in `PaperCutoutGroup` (`1.5–2px` `#F3EDE0` rim + soft drop shadow), add optional `SplitPinJoint` brass/pewter brads on articulated joints, layer `bg: 0.55x / mid: 0.85x / hero: 1.0x / fg: 1.25x` with `>= 240px` overscan bleed, fill `55–75%` of the eye-zone (`y >= 220` watermark clearance), enforce hard-handoff `aeMatchDive` cuts (zero double-exposure fades), and drop v2.1 two-layer `PaperGrainOverlay` (`grainOpacity: 0.18`, `fiberOpacity: 0.12`, `frame`) in the non-camera `overlay` slot.
3. **Audio & Caption Safeguards:** Prepend a clean `0.15s` VO lead-in, master to `-14.0 LUFS / -1.0 dBTP`, respect `bgmEnabled: false` whenever pairing external music or dry silence beats, enforce 100% Faster-Whisper word coverage inside `sync_*.py` (`y = 1320..1410`, zero trailing commas/periods, preserve `?`, zero unintended intra-scene gaps), and cut standalone Shorts `0.3–0.5s` after the punchline (`includeEndCard: false`).
4. **2-Stage Automated Tests & Visual QA Gate:**
   - **Stage 1 (Pre-Render):** Enforce `verticalLayoutSpec.ts` (on `9:16` Shorts), add unit tests in `remotion-engine/src/test/` covering acting determinism / 3-frame blink bridge / `deadpanFreeze`, comedic push curves, camera keyframe bounds/motion deltas, `useId()` scoping, zero strobes, `x <= 910` right-rail clearance, `thumbsUpClear` face clearance, `y >= 460` cover headroom, caption placement, SKILL.md SHA-256 mirror parity, and backward compatibility. Run `npm.cmd --prefix remotion-engine run typecheck`, `npm.cmd --prefix remotion-engine test`, and Python compile/unit checks. Render **6–16 QA stills** across keyframe peaks + **`320px`-wide contact sheet** (`output/<project>/qa/*_qa_sheet.png`) + high-CTR thumbnail(s) (`<project>_thumb_16x9.png`, `<project>_cover_9x16.png` + `320x180` preview check), visually inspect every frame, and complete at least **1 polish pass** on any defect before encoding.
   - **Stage 2 (Post-Render Motion Audit — Shorts & 30s Previews Only):** Run local no-VLM `py -3.14 -m pipeline.audit_with_rea <rendered.mp4> -o output/<project>/qa/rea` (using `.venv-rea`, zero paid VLM keys, outputs strictly gitignored). Inspect `VIDEO.md`, `video/timeline.md`, `storyboard.jpg`, `audio.png`, and any flagged `shots/shot_XXX.jpg` via `read_file` to catch static holds (`> 3.5s`), mid-transition clips, caption drift, or pacing drops; bounce exact timestamped fixes back to the scene file before declaring the MP4 final. (Also usable on reference MP4s to extract `VIDEO.md` pacing/camera blueprints.)

---

## 6. Git Branch Hygiene & Main-Protection Law

- **Branch Check First:** Before editing ANY file, run `git branch --show-current`.
- **Never Edit `main` Directly:** NEVER edit video scenes, rigs, shared engine code, or experimental prototypes directly on `main`.
- **Always Branch New Videos From `main`:** Run `git switch -c video/<slug> main` for EVERY new video (in ANY style) so it keeps the latest `verticalLayoutSpec.ts`, `audit_with_rea.py`, and branch guardrail intact. Specify the desired visual style in the task prompt.
- **Historical Time-Capsules Only:** Older `style/*` branches (`style/comic-noir`, `style/track7-hybrid`, `style/flat-vector-chessboard`, `style/bold-2d-cartoon`) and `v-*` release tags are read-only snapshots for inspecting, copying old rigs from, or re-rendering past eras exactly as shipped.
- **Auto-Setup & Save Rule (Every New Video):** Whenever setting up a new video, automatically create `video/<slug>` off `main`, scaffold `remotion-engine/public/audio/<slug_snake>/` and `output/<slug_snake>/qa/` (gitignored media/output drop zones), save a lightweight setup README/checkpoint on `video/<slug>` (`script/<slug_snake>/README.md` or similar), mirror any `SKILL.md` edits byte-for-byte with SHA-256 verification, and commit verified checkpoints cleanly onto that branch so nothing is ever lost.
- **Branch Naming Convention:**
  - `video/<slug>` — new Shorts or long-form episodes (e.g., `video/bro-price-short`, `video/sister-price-short`)
  - `style/<name>` — historical visual style baselines (read-only time-capsules)
  - `engine/<slug>` — shared pipeline, layout, QA, or skill upgrades
  - `exp/<slug>` — risky experiments isolated from production
- **Tag Shipped Videos:** After merging verified, rendered work into `main`, create a permanent read-only release tag (`git tag v-<slug>`) for instant rollback and reference.
