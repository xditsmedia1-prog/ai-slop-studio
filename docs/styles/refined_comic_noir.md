---
name: refined-comic-noir
description: Standalone pure-code SVG + TypeScript/Remotion 4th-track style skill for cinematic movie/lore Reels (Doomsday, Iron Man, Secret Wars, Steve Rogers). Strictly isolated from flat-vector-puppet-studio, cinematic-motion-bg, rover-hybrid-25d, talking-head reels, and external image assets.
---

# Refined Comic-Noir Style (`refined-comic-noir`)

## 1. Strict 4th-Track Isolation
- **Isolated Production Track:** `refined-comic-noir` is the **4th isolated faceless full-screen animation track** for serious movie/lore Reels & Shorts. Keep it completely separate from brighter 2D cartoon `flat-vector-puppet-studio` explainers, `cinematic-motion-bg`, and `rover-hybrid-25d`.
- **100% Pure-Code SVG + TypeScript/Remotion:** Zero `<Img>` tags, zero external PNG/JPG/WebP assets, zero CSS `@keyframes`, and zero `Math.random()`.
- **Full-Screen Only:** 100% full-screen animated framing only — zero talking heads, zero webcam insets, and zero `split_5050` panels.

## 2. Visual Craft & Chiaroscuro Lighting
- **Semi-Realistic Proportions:** Grounded comic anatomy with broad shoulders, defined collar/suit seams, and organic tapered limbs built with `buildTaperedLimbPath` / `buildTaperedLimbWithShadow` (no flat uniform-stroke pill tubes).
- **Faces & Hair:** Sculpted jaws and brows, narrowed expressive eyes (never round `O_O` cartoon eyes), and tousled layered hair silhouettes.
- **Shadow-Side Ink & AO:** Heavy shadow-side ink contours (`#241726` / `NOIR_INK_CONTOUR`) paired with Gaussian-blurred (`feGaussianBlur`) chin/collar/contact ambient occlusion via `NoirAmbientShadow` and soft soot/smoke plumes.
- **Chiaroscuro & Rim Separation:** Use `NoirRimVignette` (`amber`, `cyan`, `emerald`, `electricBlue`, `crimson`; `left | right | top` key spill) and 4-plane parallax depth (`computeDepthPlaneOffset`: `far: 0.45x`, `mid: 0.75x`, `hero: 1.0x`, `foreground: 1.30x`) so subjects pop off low-key backdrops.
- **320px Readability:** Primary character silhouette, facial expression, and key rim contrast must read unmistakably when downscaled to `320px` (`320x180`).

## 3. Retention, Pacing & `noirMotionV2` Toolkit
- **Frame 0 Hook:** Open directly on a character face / eye-contact hook at frame 0 — never on an empty planet establisher or slow fade-in.
- **Zero Spoken Spoiler Alerts:** Never include spoken "spoiler alert" preambles (an optional brief tilted visual stamp is permitted only if cleared before Beat 2).
- **Cadence & Holds:** Maintain a `2.5–3.5s` visual-change cadence (`NOIR_PACING_RULES`). Never hold a static prop or verdict box for `5s+`.
- **v2 Motion Primitives (`remotion-engine/src/explainer25d/puppets/noirMotionV2.tsx`):**
  - `NOIR_SPRING_PRESETS` & `computeDampedActingSpring` (`eyelidSnap`, `headTurn`, `armRaise`, `propSlam`, `capeSettle`) with strict pre-trigger clamping.
  - `computeFollowThroughLag` (2–3 frame lag on hair locks, straps, and cloak hems).
  - `computeImpactShake` (deterministic 3–6 frame damped `x`, `y`, `rotateDeg` hit shake).
  - `computeSnapPunch` (fast 4–6f `1.0 -> 1.14` twist/reveal zoom easing back to `1.0`).
  - `NoirActionSmearArc` (2–3 frame motion-smear crescent or lightning crackle).
  - `NoirGrainBoilOverlay` (~12fps stepped `feTurbulence` boil at `Math.floor(frame / 2.5)`, tuned for H.264/bt709).
- **Outro & Tail:** Set `includeEndCard: false` and trim cleanly to a `12f` (`10–15f`) post-speech tail (`NOIR_PACING_RULES.postSpeechTailFrames`).

## 4. Safe Zones, Captions & Audio Pipeline
- **Safe Zones (`NOIR_SAFE_ZONES`):**
  - Captions inside `y = 1320..1410` (`captionYRange`) with explicit word spacing and no trailing `.` or `,` (preserve `?`).
  - Right-rail UI/graphics strictly `x <= 910`, `>= 45px` horizon clearance, max 1 callout per subject pointing to outer edges (never crossing text or faces), and panel seams strictly below stencils.
- **Audio Discovery & Mastering:** Auto-discover `*_vo_raw.*` in `remotion-engine/public/audio/<project>/`; apply `75–80 Hz` high-pass + gentle compression mastered to `-14.0 LUFS / -1.0 dBTP`.
- **ASR Normalization:** Run CPU `int8` Faster-Whisper (`device="cpu", compute_type="int8"`) with movie noun normalization (`Endgame`, `Battleworld`, `Jr`, `Back in Black`).
