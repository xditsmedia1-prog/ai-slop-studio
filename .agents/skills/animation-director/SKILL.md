---
name: animation-director
description: >-
  Pre-code Animation Direction & Shot-Planning Gate (v3.0.0) for pure-code SVG faceless
  videos in anti-slop-studio (Track 1 refined-comic-noir v3.0.0 and Track 2
  flat-vector-puppet-studio v1.2). Locks whip cuts, zero back-to-back busts, 1.30x
  foreground depth, physical knockback recoil, pacing/stamp caps, and the mandatory
  Shot Direction Table before writing Remotion scene code.
version: 3.0.0
---

# Animation Director (Pre-Code Direction Gate v3.0.0)

**Code does not fix weak direction.** Before writing any Remotion/SVG scene code, lock every creative choice below into a **Shot Direction Table**. This skill sits *above* style modules — it never overrides Track 1 (`refined-comic-noir` v3.0.0) or Track 2 (`flat-vector-puppet-studio` v1.2.0) palettes, rigs, or pure-code SVG rules.

> **Track & Sector Isolation:** Sector 1 faceless animation (`16:9` / `9:16`) ONLY. Zero talking heads, zero `50/50` splits, zero Blender/HTML-GSAP swaps. Never cross-contaminate Track 1 dark chiaroscuro comic-noir and Track 2 bright `#241726`-ink cartoon rigs.

---

## 1. Motion Language Spec (Lock One Per Video)

| Cell | Feel | Easing & Timing | Best Fit |
| --- | --- | --- | --- |
| **Kinetic-Sharp** | Urgent, dramatic, punchy | `ease-out-expo` / hard snaps, `0.15–0.30s` beats, `15–25%` impact overshoot | Track 1 Noir Shorts, action reveals, twists |
| **Kinetic-Soft** | Playful, expressive, lively | `ease-out-back` / damped spring, `0.20–0.40s` beats, `10–20%` pop overshoot | Track 2 Puppet Shorts, comedy, curious explainers |
| **Calm-Sharp** | Deliberate, investigative, tense | `cubic-bezier(0.22, 1, 0.36, 1)`, `0.40–0.80s` moves, `0–3%` overshoot | Long-form essays, dread setups, lore reveals |

- **Easing polarity:** `ease-out` enters, `ease-in` exits, `ease-in-out` camera moves, `linear` loops only. Scale duration by mass.
- **Two eases max** per video (`in` + `out`); justify any third curve.

---

## 2. Whip Cuts, Micro-Life & Physical Action (v3.0 Non-Negotiables)
- **Whip Cuts + Continuous Motion:** Apply `computeWhipCutTransform` (`"left" | "right" | "up" | "punch"`) from `NoirMotionDirector.tsx` across cuts (Track 1), paired with continuous **`>= 2%` camera motion** inside every shot.
- **Continuous Micro-Life:** Every character shot keeps breathing rise, **`3f` eye-lead** ahead of head turns, deterministic blinks (`isBlinking`), and **`2–3f` cape/hair lag** (`computeFollowThroughLag`).
- **Zero Back-to-Back Busts:** **NEVER** place two consecutive centered front-facing bust shots. Rotate aggressively across:
  - Extreme eye / visor / prop macros.
  - Off-center `3/4` rule-of-thirds portraits (`33%` / `67%`).
  - Over-the-shoulder (OTS) shots and low-angle silhouettes.
  - `NoirSplitPanel16x9` (or vertical split panels on `9:16`) and `NoirTriPanelStrip16x9`.
- **3D Depth & Aspect-Matched Impacts:**
  - Include **`1.30x` foreground framing elements** (pillars, chains, girders, debris) on active sets.
  - Render true **aspect-matched inline 2-frame starbursts** on impacts — **NEVER mount a `9:16` flash wrapper inside a `16:9` frame.**
  - Every hit triggers immediate **knockback recoil (`>= 12°` torso/head snap + weapon drop + `computeImpactShake`)** — zero upright neutral holds on impact.

---

## 3. Pacing, Escalation & Stamp Caps
1. **Frame 0 Hook & Spatial Open Loop:** Instant visual stake / eye-contact hook at `f0` — never empty establishes or spoken spoilers. Plant an open visual loop in `f0–2s`, echo at act turns, and pay it off at climax.
2. **Tension → Release Rhythm:** Escalate across `mystery_pulse → lore_wonder → hero_march / dread_doom → combat_surge → twist_drop → payoff`. Never flatten energy for 30+ seconds.
3. **J-Cut Lead & Clean Tail:** Lead risers/impacts/anticipation **4–6f** ahead of anchor words. Cut standalone Shorts **`0.3–0.5s` (`10–15f`)** after final punchline (`includeEndCard: false`); enable `5.0s` `LoreEndCardCTA` only for explicit essay funnels.
4. **Hard Hold & Stamp Caps:**

| Format | Target Cadence | Max Static Hold | Stamp Cap (`NoirComicStamp`) |
| --- | --- | --- | --- |
| **16:9 Essays** | **`2.0–3.2s`** average | **`<= 3.5s` (`105f`)** | **`<= 4` total** (major act slams + optional `2.5s` mid-roll subscribe stamp) |
| **9:16 Shorts** | **`1.5–2.6s`** average | **`<= 3.0s` (`90f`)** | **`0` corner stamps** |

---

## 4. Viewer Eye-Flow (`attention-direction`) & Restraint
- **Golden Rule:** One focal power point (`33%` / `67%`) per frame; hierarchy order `size > contrast > color > position`. Raise active Hero contrast rather than muddying the whole frame.
- **Cross-Cut Eye Path & Eyelines:** Map `entry → arc → landing → next cut landing`; lock gaze vector (`L / R / UP-R / lens`). Use motion against stillness on critical reveals.
- **Safe Areas:** Restack horizontally planned beats vertically for `9:16` (never blind-crop). Keep `9:16` hero/props/readouts at **`x <= 910`**, captions at **`y = 1320..1410`**, watermark at **`y = 96..220`**, and `16:9` HUD clearance at **`y >= 132`**.
- **Hero / Support / Texture Budget:** Hero drives the beat; Support trails `2–3f`; Texture (`AmbientWorldFX`) drifts subliminally. Apply `1/3` distance & simultaneity rules; never loop-animate readable text; one "wow" centerpiece per sequence.
- **Strict 1 Camera Move Per Beat:** Pick ONE intent (`push | pull | pan | follow | parallax`). Sequence wipes and camera jumps (never overlap); merge sequential reframes into one continuous eased curve. Minimum 3 parallax planes (`0.45x / 0.75x / 1.0x / 1.30x` Track 1; `0.55x / 1.0x / 1.35x` Track 2).

---

## 5. Mandatory Pre-Code Shot Direction Table Gate
**Do NOT author scene `.tsx` until this table exists** (1 row per cut), locked to `pipeline/bgm_director.py` moods (`mystery_pulse`, `lore_wonder`, `hero_march`, `dread_doom`, `combat_surge`, `twist_drop`):

| Beat / TC | Emotion | BGM Mood (+ Transition) | Focal Power Point | Shot Size / Angle (No Back-to-Back Busts) | Whip Cut / Single Move | Gaze / Micro-Life | Anticipation → Hit (Inline 2f) → Recoil (`>= 12°`) | SFX / J-Cut Cue |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `B1 0:00–0:02.2` | Dread hook | `mystery_pulse` (hard in) | `UL (33%,33%)` Hero eye | Extreme eye/visor macro | `punch` / `push` `1.00→1.10` | To lens, `3f` eye-lead + blink | `3f` pullback → snap-punch `1.14` → `2f` hair lag | `-5f` blade scrape + hit |
| `B2 0:02.2–0:04.6` | Scale / menace | `dread_doom` (`impact_cut`) | `UR (67%,33%)` Villain mask | Low-angle OTS + `1.30x` girder FG | `left` / `parallax` R→L | `DOWN-L` glare + breathing | Inline 2f starburst → `14°` recoil + shake | `-5f` dark swell riser |

---

## 6. Pre-Render Direction QA (Pair With `visual-qa-director`)
1. **Silhouette & Focal Audit (beat stills + `320x180` thumb / `3x2` contact sheet):** Cover text — can you read who/what matters and follow the eye path cut-to-cut?
2. **Contiguous-Frame Impact Check:** Verify whip cuts, inline `<= 2f` flashes, and `>= 12°` knockback recoil show zero double-move glitches, dead stops, or `9:16` flash wrappers inside `16:9` frames.
3. **Instant-Fail Direction Defects:** Back-to-back centered busts · missing `1.30x` foreground framing · static hold `> 3.5s` (`> 3.0s` Shorts) · `> 4` stamps (essays) or any corner stamp (Shorts) · upright neutral pose during impact · flat intensity with no `silence_drop`.
