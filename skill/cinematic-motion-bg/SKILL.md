---
name: cinematic-motion-bg
description: Pure-code 16:9 cinematic motion-graphics & procedural background engine for Remotion essays using @remotion/noise, @remotion/paths, @remotion/motion-blur, backlit rim-lit silhouettes, macro close-ups, and 3–5 second kinetic cuts. Activate when authoring or upgrading pure-code comic/documentary motion sequences with zero external AI PNGs.
---

# Cinematic Pure-Code Motion Graphics & Procedural Background Rules

Use this skill for high-contrast, pure-code Remotion documentary sequences where flat vector cartoons are unacceptable. Every scene must read like an animated comic-book motion graphic rather than browser shapes.

---

## 1. Zero Peg-Doll Cartoons & Zero Flat Black Blob Silhouettes

- **Banned Patterns:**
  - Never draw front-facing standing stick/box/pill figures with plain circle-dot eyes or unshaded torsos.
  - **BAN Flat Black Blob Silhouettes:** Never render lead characters as empty `#05070B` / `#080A0E` pitch-black shapes with a thin `1px–3px` perimeter stroke. Every featured character must have **real iconic costume colors, metallic/cloth linear gradients, sharp 2-tone cel-shaded shadow planes, bold comic inkwork (`#07080D`, `4px–9px`), layered armor seams/cloth folds, and unmistakable iconography** matching the craft level of `DoomMaskMacroRig` (`v2_01_doom_macro.png`) and `TactileTriggerMacro` (`v2_04_trigger.png`).
- **Framing & Composition Rules:**
  - **Prefer Chest-Up, 3/4 Shoulder & Over-the-Shoulder Framing:** Depict councils, confrontations, and dialogue in tight dramatic graphic-novel framing (chest-up portraits, angled 3/4 shoulder profiles, layered armor plating, riveted faceplates, macro hands gripping weapons/triggers) rather than wide full-body black cutouts.
  - **Zero Floating Geometric Clutter:** Never drop unexplained giant empty circles (`stroke="gold"` rings) across the middle of character clashes. Express kinetic force using directional speed/shockwave streaks, starburst impact flashes, molten embers, cracked masonry/metal, and depth-of-field motion.

---

## 2. Living Multi-Layered Procedural Animated Backgrounds

Never leave a flat gradient or static SVG backdrop on screen. Every shot must combine:
1. **Deterministic Noise Atmospherics (`@remotion/noise`):** Billowing multi-octave storm clouds, drifting smoke/ash layers, and procedural planetary continent/ocean textures driven deterministically by `frame` (`noise2D` / `noise3D`).
2. **Dynamic Path Fractures (`@remotion/paths`):** Jagged reality cracks, lightning branches, and shockwave arcs evolved frame-by-frame with `evolvePath()` and tipped with ember sparks.
3. **Volumetric Depth & Lighting:** Diagonal light shafts, planetary atmospheric rim halos, dark terminator shadows, and occasional sky lightning strobes.
4. **35mm Cinema Texture (`FilmGrainAndLightLeak`):** Subtle deterministic animated film grain plus slow-drifting anamorphic edge light leaks.

---

## 3. Kinetic 3–5 Second Shot Grammar & Camera Language

- **No Static Wide Holds > 4.5s:** Cut briskly every `3.0–5.0` seconds (`90–150` frames at `30fps`) across distinct focal lengths and camera angles:
  1. **Macro Close-Up** (eyes/mask, hand on trigger)
  2. **Low-Angle Wide** (skyline/cliff looking up at looming sky)
  3. **Rack-Focus Over-the-Shoulder** (blurred foreground silhouette -> sharp looming planet)
  4. **Cosmic Collision Graphic** (opposing horizons + shockwave rings + counter HUD)
  5. **Diagonal Split-Panel Montage** (binary moral choice with animated seam fracture)
- **Motion Physics:** Pair exponential snap-zooms (`interpolate` with `Easing.out(Easing.exp)`), vertical camera tilts, multi-plane parallax (`0.45x` / `0.75x` / `1.0x` / `1.35x`), and damped impact camera shake (`±7..8px` decaying over `12` frames on SFX hits).
