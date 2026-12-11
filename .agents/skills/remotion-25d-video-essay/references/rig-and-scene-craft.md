# 2.5D Rig & Scene Craft Standards (`Doom25DEssayV2` Lessons)

Apply every standard below when authoring `<Project>PrimaryRigs.tsx`, `<Project>Roster25D.tsx`, and `<Project>Environments.tsx`.

---

## 1. Connected Anatomy (Zero Floating Parts)

- **Necks Always Bridge Chin to Collar:** Every character head must sit cleanly over a shaded neck path overlapping both chin bottom and upper collar/shoulders—never leave empty sky between head and torso. Lower head `y` offsets cleanly into shoulder line rather than hovering above armor plates.
- **Articulated Arms & Hands on Every Character:** Never render armless rectangle/trapezoid torsos. Give every foreground character distinct left/right sleeves, gauntlets, cuffs, and hands posed meaningfully (bracing, touching visor temple, casting, gesturing).
- **Connected Prop Arms:** Raised hands, shields, hammers, or magic props must connect to an articulated forearm emerging smoothly from the shoulder joint. Never float disconnected gauntlets or hand trapezoids beside a cape without an upper arm and shoulder connection.

---

## 2. Grounded Full-Body Framing

- Any standing character placed on a bunker floor, street, deck, or stone stair must render muscular/armored legs, knees/boots/feet, and a soft elliptical floor contact shadow (`rgba(0,0,0,0.45)`).
- Never terminate standing floor characters as floating waist blocks or cropped shorts above a floor circle. Keep clipped half-body framing strictly inside prism UI cards (`<clipPath>`) or behind foreground ledges/frames.

---

## 3. Organic Detail Over Crude Geometry

- Avoid harsh stick-line shortcuts for emotional or anatomical features. Render scars as contoured multi-layer shaded paths tucked cleanly along cheekbone, temple, and jaw edges away from pupils.
- Render memory/ghost human figures (e.g., lost family members) with recognizable human head/hair contour, neck, subtle shoulders/arms, fading lower limbs, and rising light particles—never bowling-pin circles on triangles.

---

## 4. Sightline, Orbit & Label Clearance

- **Face Sightlines:** Never pass floating boulders, debris, smoke plumes, or UI cards across the center of a character's face/mask. Route drifting rocks/props along outer flanking lanes.
- **Orbital Clearance Above Titles:** Keep elliptical orbit radii (`rx`, `ry`) and center `y` constrained so the highest orbiting pod endcap stays at least `24px` below the bottom of top `EditorialBadge` headers (`y >= 132 + badgeHeight + 24px`).
- **Walkers Clear of Card Labels:** In split-screen or diorama extractions, keep walking/striding foreground figures vertically beneath bottom-row pod text labels (or framed cleanly in their own horizontal lane) so characters never slice through `"DR. STRANGE"` / `"LOKI"` text.

---

## 5. Exact World-Space Action Alignment

- Calculate exact world coordinates `(originX ± localX * scale, originY + localY * scale)` (respecting `flipX`) whenever one rig fires a beam, optic blast, or lightning bolt into another rig's shield or chest.
- Match beam length and elevation so the beam terminates flush on the front face of the blocking shield (and draw the blocker after the beam if occlusion past contact is needed).
- Place spark bursts and ricochet particles at the exact shield/armor impact coordinate.

---

## 6. Zero Badge Text Overflow

- Clamp all upper HUD badges safely inside TV/YouTube margins with `const safeY = Math.max(132, y);`.
- Never use undersized width multipliers for bold uppercase `30px` labels. Use either HTML/CSS containers (`width: fit-content`, `whiteSpace: "nowrap"`) or the verified SVG pill width formula:
  ```ts
  const w = Math.max(
    320,
    Math.round(label.length * 24) + 84,
    kicker ? Math.round(kicker.length * 14) + 72 : 0,
  );
  ```
- Keep right-side badges anchored with `align="right"` (`x <= 1820`) and left-side badges cleanly clear of upper-mid characters (`x >= 80`).

---

## 7. Atmospheric Depth, Parallax & Continuous Micro-Life

- **No Flat Solid Voids & Zero Flat-Black Blob Silhouettes:** Use `Stage25DPro` (`Stage25DPro.tsx`) with 4-plane parallax (`0.45x` backdrop / `0.75x` midground / `1.0x` characters / `1.30x` foreground), unique `useId()` `<defs>` for top-center atmospheric spotlights and radial edge vignettes, and `ProceduralBackgrounds.tsx` pure-code storm/fracture/architectural layers. In the pure-code comic track (`cinematic-motion-bg`), use **zero external PNGs** and never render flat-black blob silhouettes (`#05070B` / `#080A0E` cutouts without cel shading and armor/costume detail). (Hybrid Illustrated Parallax PNG cutouts belong strictly to the opt-in Tier 2 track.)
- **Motion Rhythm (Zero Static Holds > `3.5s` / `105` frames):** Maintain continuous micro-life at all times (sinusoidal breathing bob, pupil tracking, cape/hair wave, flickering lights, dynamic lightning paths, particle drift, gentle camera push/pan), enforce camera/cut resets every `3.5–5.0s` (`105–150` frames at `30fps`), and default to **hard cuts (`fadeInFrames = 0`)** in `Stage25DPro`.
- **Mandatory Still QA Count:** Inspect **6–8 targeted stills** for 16:9 long-form episodes (and **4 stills** for 9:16 Reels) before launching a full render.

---

## 8. Clean YouTube Outro

- Conclude every essay with a clean `4.00s` (`120–144` frame) `WATCH NEXT` end-screen plate featuring two `600x338` (`16:9`) emerald/accent card placeholders over a dimmed final setpiece, with zero branding watermarks.
