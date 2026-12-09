---
name: rover-hybrid-25d
description: Opt-in Tier 2 Flat-Vector Illustrated Hybrid production workflow (Track 7) for 100% full-screen animated 16:9 and 9:16 videos ONLY (zero talking heads, zero 50/50 splits). Combines bright illustrated still plates, pre-validated video clips, 3-scale staging, localized ambient loops, and Remotion rendering with zero conflict against cinematic-motion-bg or remotion-25d-video-essay.
---

# Rover Hybrid 2.5D — Opt-In Tier 2 Illustrated Hybrid (Track 7)

Use this skill **exclusively** when the user explicitly opts into **Track 7: Tier 2 Flat-Vector Illustrated Hybrid** production (`HybridLoreEpisode` `16:9` and `HybridLoreShort` `9:16`).

- **Strict Domain Separation (100% Full-Screen Animated ONLY):**
  - **Zero Talking Heads, Zero 50/50 Splits:** Track 7 is **100% full-screen animated (`16:9` and `9:16` only)**. Never mix talking-head footage or `split_5050` talking-head layouts into `rover-hybrid-25d`, and never inject Rover Explains / comic animations into agency talking-head `50/50` splits.
- **Zero Track Conflict:**
  - Do **not** activate this skill for pure-code procedural comic sequences (`skill/cinematic-motion-bg/SKILL.md`, which strictly forbids external PNGs) or pure matte 2.5D vector essays (`skill/remotion-25d-video-essay/SKILL.md`).
  - Both pure-code tracks remain untouched defaults; `rover-hybrid-25d` is strictly **opt-in Tier 2**.

---

## 1. Bright, Distinct Per-Location Palettes

- **No Dark-on-Dark Mud:** Every scene location must establish a bright, distinct color key with unmistakable luminance separation between backdrop, midground architecture/props, and foreground character silhouettes.
- **Explicit Plane Separation:** Pair clean sky/wall ambient tones with saturated accent markers and crisp dark or warm-ink edge separation so characters never sink into muddy shadow planes.
- **Location Identity:** Assign each setting (e.g., studio desk, street corner, archive vault, outdoor plaza) its own cohesive 3-to-4 color palette rather than recycling uniform dark navy/charcoal plates across acts.

---

## 2. 3-Scale Staging & Beat Pacing

Alternate purposefully across three camera scales so visual rhythm stays readable and dynamic:

1. **`wide`:** Full environment establishing shot grounding spatial layout, weather/atmosphere, and character placement.
2. **`presenter`:** Medium chest-up or 3/4 character framing leaving clean lateral negative space for callouts, diagrams, or props.
3. **`detail`:** Tight macro/prop insert isolating a key artifact, chart, hand gesture, or UI state.

- **1 Gesture + `2–3s` Readable Prop Holds:** Pair **one clear character gesture** per beat with a **`2–3s` (`60–90` frames at `30fps`)** readable prop/callout hold whenever displaying an object, headline, or diagram—long enough for effortless comprehension, never stalling into dead static holds (`> 3.5s` / `105` frames).

---

## 3. Locked Backdrops & Local Ambient Loops

- **Locked Backdrop Plates:** Keep the architectural/environment backdrop locked per location beat rather than regenerating or warping the room between cuts.
- **Local Ambient Loops:** Layer subtle deterministic Remotion/SVG ambient loops (`fire_embers`, `rain`, `snow`, `glow_pulse`) directly over locked backdrops and props so every beat retains continuous micro-life without background drift.

---

## 4. Character Consistency (Master Re-Binding Rule)

- **Always Re-Bind the Original Accepted Character Master:** Whenever generating or updating a character pose, expression, or outfit state for a new shot, **always reference the original accepted character master sheet/keyframe**.
- **Never Chain Generation-to-Generation:** Never feed Shot `N-1`'s generated output as the base reference for Shot `N` (which compounds proportion, color, and face drift). Every shot generation binds straight back to the canonical master.

---

## 5. Mandatory `320x180` Thumbnail Readability QA

Before signing off on any full render, inspect **both**:
1. **Full-size targeted stills** (`1920x1080` for `16:9`, or `1080x1920` for `9:16`) checking anatomy, prop grounding, callout safe zones, and edge defringing.
2. **Downscaled `320x180` thumbnail QA crops** (or `180x320` for `9:16`) alongside every full-size still to confirm:
   - Character silhouette and facial focus read clearly at feed/mobile scale.
   - Foreground subject separates cleanly from the per-location palette.
   - Callouts and presented props remain legible without clutter.

---

## 6. Preflight Clip Validation & Audio Mastering Parity

1. **Mandatory Preflight Validation (`pipeline/validate_clips.py`):**
   Run the timeline validator before launching any Remotion render:
   ```bash
   py -3.14 -m pipeline.validate_clips <timeline.json> --profile 16:9
   ```
   (Use `--profile 9:16` for vertical `HybridLoreShort` renders, or set `"profile"` in the timeline JSON.)
   This enforces:
   - Strictly increasing `end` timestamps starting at `t = 0` with zero gaps/overlaps and final `end` within `1` frame of `audioDurationSec`.
   - Video clips: exact `16:9` or `9:16` aspect ratio, progressive frames (no `tt`/`bb`/`tb`/`bt`), zero `tags.rotate` / `Display Matrix` rotation, `SAR 1:1` (allowing unknown/`N/A`/`0:1` SAR only on exact `1920x1080` or `1080x1920`), and sufficient `sourceStart..sourceEnd` window within probed duration so silent freeze-padding cannot occur.
   - Stills: readable dimensions `>= 1280x720` (`16:9`) or `>= 720x1280` (`9:16`).
2. **Audio Mastering Parity (`-14.0 LUFS`):**
   Master final narration + BGM + SFX through `pipeline/audio_master.py` (`youtube_longform` / `reels_shortform` presets) targeting **`-14.0 LUFS`** integrated loudness and **`-1.0 dBTP`** true peak limit.
