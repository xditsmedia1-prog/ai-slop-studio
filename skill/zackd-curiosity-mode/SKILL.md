---
name: zackd-curiosity-mode
description: >-
  100% local, zero-API high-retention 3D curiosity-loop Shorts skill for anti-slop-studio
  (9:16 1080x1920 or 16:9 1920x1080 @ 30fps). Uses Myth-Buster & What-If curiosity loops,
  <= 3s hook punch, strict 2-4s shot cadence with 2 shots per beat (wide + macro cutaway),
  translucent cutaway props, tactile plasticine matte/SSS rim lighting, snappy zackd_impact_zoom,
  and 100% local Remotion + Anidoodle BGM + audio_master.py + quality_gate.py execution (zero MuAPI).
version: 1.0.0
---

# Zack D Curiosity Mode Skill (100% Local, Zero External APIs)

Use this skill whenever producing **high-retention 3D explanatory Shorts / curiosity explainers** (e.g., *Why does X hurt?*, *What happens if you…?*, *3 hidden flaws inside…*) completely locally inside `anti-slop-studio` — **with zero MuAPI or external video-gen API calls**.

> **Unified Local Pipeline:** Shares `remotion-engine/src/toon3d/` (`zackd_impact_zoom`, `cutaway_cross_section`, `CartoonFacePlane`), offline BGM (`render_anidoodle_bgm.mjs`), [`pipeline/audio_master.py`](../../pipeline/audio_master.py), and [`pipeline/quality_gate.py`](../../pipeline/quality_gate.py) (plus [sound-design-director/SKILL.md](../sound-design-director/SKILL.md)).

---

## 1. Curiosity-Loop Script Formulas & Pacing

1. **Two Core Curiosity Structures:**
   - **Myth-Buster Loop:** Hook misconception (`<= 3s`) -> Reveal hidden physical mechanism (`2–4s` cutaway) -> Escalate consequence -> Twist payoff.
   - **"What If" Escalation Loop:** Extreme premise (`<= 3s`) -> Step-by-step anatomical/mechanical cascade -> Visceral apex -> Resolution metric.
2. **Hook `<= 3.0s`:** Frame 0 launches straight into action or a bold question; zero fade-in throat clearing.
3. **Strict `2–4s` Shot Cadence (`2 Shots Per Beat`):**
   - **Shot A (Establishing / Reaction):** Clean wide or 3/4 character framing (`1.5–2.2s`) with word-synced `expressionBeats` (`curious_brow_raise` -> `wide_eyed_shock`).
   - **Shot B (Macro Cutaway):** Snaps into **`zackd_impact_zoom`** (`10`-frame punch-in + `7`-frame alternating decaying impact shake) revealing **`cutaway_cross_section`** (translucent shell sliced open over pulsing internal core).

---

## 2. Tactile Plasticine / Subsurface Lighting Rules

1. **Plasticine Surface Read:** Use soft matte albedos (`roughness: 0.72..0.88`, `metalness: 0.04..0.06`, no harsh chrome on skin/plasticine) paired with procedural `wovenCloth` / `sandRipple` subtle grain.
2. **Subsurface-Style Rim Bounce:** Pair a bright soft overhead key light (`intensity: 1.85`) with a colored bounce `HemisphereLight` (zero `#000000` shadows via `ENV_SHADOW_TINTS`) and a warm coral/amber back-rim light (`intensity: 2.5`) to simulate clean tactile subsurface warmth around fingers, noses, and shell rims.

---

## 3. Two-Gate Cast & Storyboard Approval

Never launch a full render without passing both fast local visual gates:
1. **Gate 1 — Cast & Rig Check:** Verify unique character presets (`CartoonActor3D.tsx`), cutaway shell clearance, and eye/headroom margins (`lookAt.y >= 1.28`, zero cropped foreheads).
2. **Gate 2 — Storyboard Sheet (`--storyboard-sheet`):** Render the multi-frame verification JPG grid (`verify_sheet_*.jpg`) in seconds and confirm figure-ground pop, explanatory `statPunch` / `thoughtIcon` placement, and zero consecutive camera repeats.

---

## 4. 100% Local Audio & QA Stack

```powershell
# 1. Optional evolving zero-cost BGM stem (chiptune / cinematic / orchestral / ambient)
node remotion-engine/render_anidoodle_bgm.mjs --style cinematic --duration 60 --seed 42 --out output/short/bgm.wav

# 2. Local Remotion 3D render (--gl=angle) -> output/short/raw.mp4
node remotion-engine/render_vader_3d.mjs --props output/short/props.json --gl angle

# 3. 4-stem YouTube loudness mastering (-14.0 LUFS, -1.0 dBTP, acoustic onset-aligned SFX)
py -3.14 pipeline/audio_master.py --video output/short/raw.mp4 --cues output/short/cues.json --music output/short/bgm.wav --out output/short/MASTER.mp4 --target-lufs -14.0 --true-peak -1.0

# 4. Automated QA (flash-resistant Film Gate + YuNet 1fps headroom + EBU R128 check)
py -3.14 pipeline/review_video.py --video output/short/MASTER.mp4 --out output/short/review.json
py -3.14 pipeline/quality_gate.py --video output/short/MASTER.mp4 --out output/short
```
