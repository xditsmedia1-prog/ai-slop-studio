---
name: visual-qa-director
description: Mandatory Tier-A+ 2.5D Visual QA rules and visual still verification gate for widescreen 16:9 Remotion animated video essays. Use before authoring or signing off on any 2.5D character rig, scene layout, HUD badge, projectile clash, or full render.
---

# Tier-A+ 2.5D Visual QA Director

Apply every mandatory gate below when building or reviewing any 2.5D scene (`Stage25D`, `Stage25DPro`, or `ParallaxStage25D`). Do **not** kick off a full H.264 encode until every visual check passes on rendered stills.

- **Track Separation:** Pure-code comic sequences (`skill/cinematic-motion-bg/SKILL.md`) strictly use **zero external PNGs** and strictly ban flat-black blob silhouettes (`#05070B` / `#080A0E` cutouts without cel shading/costume detail). **Hybrid Illustrated Parallax** PNG cutouts are scoped exclusively as an opt-in Tier 2 track in `skill/remotion-25d-video-essay/SKILL.md`.

---

## 1. Connected Anatomy & Grounded Contact

- **Neck & Shoulder Continuity:** Every character head must connect cleanly to the torso via a shaded neck path overlapping both the chin bottom and the collar/shoulder line—zero floating heads or empty background gaps between chin and armor/shirt.
- **Articulated Foreground Limbs:** Every foreground character must render articulated arms and hands (never armless blocks or disconnected floating gauntlets), plus grounded legs/boots/feet when standing on a floor, deck, or staircase.
- **Grounded Contact Shadows:** Standing characters must sit over an elliptical floor contact shadow (`rgba(0,0,0,0.45)` or darker floor gradient) anchored directly beneath their boots/feet.

---

## 2. Sightlines, Debris & Orbital Clearance

- **Clean Face & Label Sightlines:** Never route floating debris, smoke plumes, rocks, or foreground props across a character's face/mask or across HUD text labels. Keep drifting particles and debris in outer flanking lanes.
- **Orbital Safe Zone:** Any orbital props, conduit pods, or rotating diagrams must stay strictly below the upper HUD clearance floor:
  ```ts
  y >= 132 + badgeHeight + 24
  ```
  so orbiting elements never clip or overlap top `EditorialBadgeHTML` / `EightHourClockHUD` cards.

---

## 3. Exact World-Space Projectile & Impact Alignment

- Compute exact world-space coordinates `(originX ± localX * scale, originY + localY * scale)` (accounting for `flipX`) for every beam, optic blast, lightning arc, or projectile.
- Terminate every beam flush at the exact target shield, wall, or chest contact point—never overshoot past the blocking surface or stop short in mid-air.
- Anchor impact flashes, deflection rings, and ricochet sparks at the exact same world-space contact coordinate.

---

## 4. Continuous Micro-Life, Parallax & Motion Rhythm

- **Zero Static Holds > `3.5s` (`105` frames):** Maintain continuous micro-life at all times—no shot or beat may sit frozen for longer than `3.5` seconds (`105` frames at `30fps`).
- **Cut Cadence & Hard Cuts:** Reset camera/cuts every `3.5–5.0s` (`105–150` frames at `30fps`), and use **hard cuts (`fadeInFrames = 0`) by default** in `Stage25DPro.tsx` unless an explicit transition is requested.
- **4-Plane `Stage25DPro` Parallax:** Match `Stage25DPro.tsx` parallax speeds strictly: `0.45x` backdrop / `0.75x` midground / `1.0x` characters / `1.30x` foreground.
- Combine continuous deterministic motion layers on every beat:
  - Sinusoidal breathing bob (`Math.sin(frame * 0.045..0.08)`)
  - Subtle eye shifts / blinks or HUD indicator pulse
  - Cape, hair, or cloak sway
  - Foreground depth particle drift (`Stage25DPro` Layer 3 at `1.30x`)
  - Atmospheric spotlight / rim-light flicker
  - Continuous camera push-in (`zoom`) and horizontal parallax pan (`panX`)

---

## 5. Overflow-Safe HTML/CSS Documentary Badges

- Render upper HUD badges and clocks as HTML/CSS overlays (`width: 'fit-content'`, `whiteSpace: 'nowrap'`) instead of fixed-width SVG guess boxes so bold uppercase labels never clip or overflow.
- Pin every upper badge inside the YouTube/TV safe zone at `y >= 132` (`top: Math.max(132, y)`).

---

## 6. Mandatory Pre-Render Still Inspection Gate

1. Run `npx.cmd tsc --noEmit` inside `remotion-engine/` and confirm `TSC_EXIT:0`.
2. Render **6–8 targeted QA stills** for **16:9 long-form episodes** (or **4 targeted QA stills** for **9:16 Reels**) via `npx.cmd remotion still src/index.ts <CompositionId> <out.png> --frame=<n>` covering:
   - Cold-open hero framing & upper HUD safe-zone badges
   - Close-up facial anatomy (neck/shoulder join, scars, emotional state)
   - Floor-grounded full-body stance & elliptical contact shadow
   - Orbital/diagram layout verifying clearance below `y = 132 + badgeHeight + 24`
   - Any beam/projectile contact frame verifying exact impact alignment
   - Climax lighting shift & clean 4-second `WATCH NEXT` YouTube outro plate
3. Visually inspect every generated PNG before launching any full-episode `remotion render`. Fix any overlap, disconnected limb, or alignment drift before encoding.
