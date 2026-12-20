---
name: animation-director
description: >-
  Pre-code Animation Direction & Shot-Planning Gate for pure-code SVG faceless videos
  in anti-slop-studio (Track 1 refined-comic-noir v2.1 and Track 2 flat-vector-puppet-studio v1.2).
  Enforces narrative pacing, emotional escalation, viewer eye-flow (attention-direction),
  rule-of-thirds power points, Hero/Support/Texture restraint, 1 camera move per beat, and a
  mandatory Shot Direction Table before writing Remotion scene code.
version: 1.0.0
---

# Animation Director (Pre-Code Direction Gate)

**Code does not fix weak direction.** Before writing any Remotion/SVG scene code, lock the creative decisions below into a **Shot Direction Table**. This skill sits *above* style modules — it never overrides Track 1 (`refined-comic-noir` v2.1.0) or Track 2 (`flat-vector-puppet-studio` v1.2.0) palettes, rigs, or pure-code SVG rules.

> **Track & Sector Isolation:** Sector 1 faceless animation (`16:9` / `9:16`) ONLY. Zero talking heads, zero `50/50` splits, zero Blender/HTML-GSAP swaps. Never cross-contaminate Track 1 dark chiaroscuro comic-noir and Track 2 bright `#241726`-ink cartoon rigs.

---

## 1. Motion Language Spec (Lock One Per Video)

Pick **one** tone cell and commit across the whole video (mixing cells reads as inconsistent):

| Cell | Feel | Easing & Timing | Best Fit |
| --- | --- | --- | --- |
| **Kinetic-Sharp** | Urgent, dramatic, punchy | `ease-out-expo` / hard snaps, `0.15–0.30s` beats, `15–25%` impact overshoot | Track 1 Noir Shorts, action reveals, twists |
| **Kinetic-Soft** | Playful, expressive, lively | `ease-out-back` / damped spring, `0.20–0.40s` beats, `10–20%` pop overshoot | Track 2 Puppet Shorts, comedy, curious explainers |
| **Calm-Sharp** | Deliberate, investigative, tense | `cubic-bezier(0.22, 1, 0.36, 1)`, `0.40–0.80s` moves, `0–3%` overshoot | Long-form essays, dread setups, lore reveals |

- **Easing polarity:** `ease-out` enters, `ease-in` exits, `ease-in-out` camera moves, `linear` loops only. Scale duration by mass (heavy objects move slower and overshoot less).
- **Two eases max** per video (one `in`, one `out`); any third curve must justify its beat.

---

## 2. Narrative Pacing & Emotional Escalation

1. **Hook (Frame 0, `0–2s`):** Open on character eye-contact or an unresolved visual stake — never an empty establishing void or spoken spoiler.
2. **Spatial Open Loop:** Plant an incomplete visual promise in the hook (missing link, looming threat, sealed pod/silhouette), echo it at act boundaries, and visibly resolve/callback to the opening image at the climax.
3. **Tension → Release Rhythm:** Escalate energy across beats (`mystery_pulse` → `lore_wonder` → `hero_march` / `dread_doom` → `combat_surge` → `twist_drop` near-silence dip → payoff). Never run flat intensity for 30+ seconds.
4. **Lead Audio & Preserve Air:** Trigger incoming risers/impacts and visual anticipation **4–6 frames (`0.13–0.20s`) ahead** of the anchor word (J-cut). Leave clean `10–15f` post-speech tail (`includeEndCard: false` on Shorts unless CTA requested); never clip final syllables or decay tails.
5. **Beat Hold Limits:** Cut or shift visual state every **`2.0–3.5s`** (Shorts) or **`3.5–5.0s`** (16:9 essays). Hard cuts (`fadeInFrames = 0`) by default; never hold a static diagram/hull for `>3.5s`.

---

## 3. Viewer Eye-Flow (`attention-direction`) & Composition

**Golden Rule:** Answer *"What is the single most important thing in this frame right now?"* Everything else serves it.

- **One focal point on a rule-of-thirds power point (`33%` / `67%`)** — avoid dead-center symmetry unless intentionally staging stillness, confrontation, or formality.
- **Hierarchy order:** `size > contrast > color > position`. Raise active element contrast/ink clarity rather than darkening the whole frame into mud (**spotlight ratio**: active hero bright/sharp; context quiet/subdued; spent props exit cleanly).
- **Cross-cut eye path:** Map `entry point → motion arc → landing point → processing hold → next cut's landing point`. Match or deliberately invert screen direction on reversals/twists.
- **Eyelines direct attention:** Viewers look where the character looks — specify exact gaze vector (`L / R / UP-R / lens`) and **eye-lead 3 frames ahead** of head turns.
- **Motion against stillness commands the eye:** Surround a crucial reaction/prop reveal with brief background stillness so it registers instantly.
- **Safe areas & vertical restacking:** Restack horizontally planned beats vertically for `9:16` (never blind-crop `16:9`). Keep critical labels `>=60px` off edges, `x <= 910` right-rail clearance & `y = 1320..1410` captions on `9:16`, and `y >= 132` HUD clearance on `16:9`.

---

## 4. Hero / Support / Texture Hierarchy & Restraint

| Tier | Role | Motion Budget |
| --- | --- | --- |
| **Hero (Primary)** | The 1 subject/event the beat is about | Boldest move, lands on the beat, sharpest contrast/silhouette |
| **Support (Secondary)** | Shadow, prop, cape/hair lag, minor reaction | Smaller, `2–3f` delayed follow-through; never upstages Hero |
| **Texture (Ambient)** | Parallax skyline, embers, rain, grain boil | Subliminal drift only (`AmbientWorldFX`); low contrast, zero hard cuts |

- **1/3 Distance Rule:** Break travel spanning `>1/3` of the frame with scale/opacity or an intermediate keyframe.
- **1/3 Simultaneity Rule:** With `3+` elements, animate `<=1/3` actively at once.
- **Restraint checklist (what NOT to move):** Never loop-animate text viewers are reading; never stack transition + spin + fade; never draw unmotivated clutter shapes at Hero stroke weight/palette; **one "wow" centerpiece per sequence** (a second cancels the first).

---

## 5. Strict 1 Camera Move Per Beat

- Pick **ONE** intent per cut: **`push` | `pull` | `pan` | `follow` | `parallax`** (never stack push + pan + rotate together).
- Reuse identical framing windows for recurring orienting shots so slight drift never feels accidental.
- **No sequential stop-start glitches:** If a reframe feeds straight into a wipe/cut/reveal, merge them into one continuous eased gesture — never finish Move A, pause dead, then start Move B on the same subject.
- Camera and full-frame wipes **sequence, never overlap** (cover opaque before camera jumps underneath).
- Minimum **3 parallax depth planes** (`0.45x / 0.75x / 1.0x / 1.30x` Track 1; `0.55x / 1.0x / 1.35x` Track 2) — zero flat radial-gradient voids.

---

## 6. Mandatory Pre-Code Shot Direction Table Gate

**Do NOT author scene `.tsx` until this table exists** (in plan/notes) with **1 row per cut**, verified against the active audio track and `pipeline/bgm_director.py` moods (`mystery_pulse`, `lore_wonder`, `hero_march`, `dread_doom`, `combat_surge`, `twist_drop`):

| Beat / TC | Emotion | BGM Mood (+ Transition) | Focal Power Point | Shot Size / Angle | Single Camera Move | Gaze / Expression | Anticipation → Hit → Recoil | SFX / J-Cut Cue |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `B1 0:00–0:02.4` | Dread hook | `mystery_pulse` (hard in) | `UL (33%,33%)` Hero eye | Tight CU, low 3/4 | `push` `1.00→1.12` | Direct to lens, narrowed brow | `3f` breath pullback → snap-punch `1.14` → `2f` hair lag | `-5f` blade scrape + low hit |
| `B2 0:02.4–0:05.1` | Scale / menace | `dread_doom` (`impact_cut`) | `UR (67%,33%)` Villain mask | Low-angle OTS silhouette | `parallax` drift R→L | Looking `DOWN-L` at kneeling figures | Static awe hold + `2f` emerald flash → cloak sway | `-5f` dark swell riser |

---

## 7. Pre-Render Direction QA (Pair With `visual-qa-director`)

1. **Silhouette & Focal Audit (beat stills + `320x180` thumb):** Cover the text — can you instantly tell who/what matters in every frame, and does the eye flow cleanly from cut `N` to cut `N+1`?
2. **Contiguous-Frame Smoothness Check:** Beat stills miss motion bugs. For key transitions/impacts, inspect contiguous frames for double-move glitches, dead stops, single-frame pops, or `>2f` flash persistence.
3. **Direction Defect List (Fix Before Polish):** Competing focal centers · boxy front-facing puppets or `O_O` eyes · stacked camera moves · unreadable eyelines · flat intensity with no silence drop · decorative clutter competing with the Hero.
