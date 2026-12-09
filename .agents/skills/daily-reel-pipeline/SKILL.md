---
name: daily-reel-pipeline
description: Production playbook for talking-head and agency 9:16 Reels ONLY inside MasterTalkingHead (completely separate from faceless animated lore and Rover Explains videos), using the 3-Second Graft Method, 0.15s tightened pauses, Frame-0 impact (hookSlam), split_5050 editorial panels, reels_shortform (-14.0 LUFS / -1.0 dBTP) audio mastering, and the mandatory 4-still QA gate.
version: 1.0.0
---

# Daily 9:16 Talking-Head & Agency Reel Pipeline Skill

Use this skill **exclusively** for **talking-head and agency 9:16 (`1080x1920`) Instagram Reels or YouTube Shorts** inside `MasterTalkingHead` (`anti-slop-studio/`).

- **Strict Domain Separation (Talking-Head / Agency Reels ONLY):**
  - Keep this workflow **completely separate** from 100% faceless animated lore episodes and Rover Explains hybrid explainers (`SecretWars*`, `LoreFramed16x9Short`, `LoreFullVerticalShort`, `HybridLoreEpisode`, `HybridLoreShort`).
  - **Never mix comic lore or Rover Explains animations into `split_5050` talking-head splits.** For faceless animated Shorts, use `LoreFramed16x9Short`, `LoreFullVerticalShort`, or `HybridLoreShort` instead.

---

## 1. The 3-Second Graft Method (Talking-Head + Peak Clip)

Instead of editing a 40-second reel linearly from scratch, graft **1 fresh 0–3s hook** onto a **35–40s peak clip** (`38–43s` total runtime):

1. **Seconds `0.0 – 3.0` (Fresh Grafted Hook):**
   - Record or synthesize one crisp `<3.0s` pattern-interrupt statement that states the stake immediately—zero greetings (`"Hey guys"` / `"Today we're talking about"`).
   - Pair with a Frame-0 (`0..75f`) `hookSlam` overlay (`{ kicker, headline, accent }`) inside `MasterTalkingHead` so visual impact lands on **frame 0**.
2. **Seconds `3.0 – 43.0` (35–40s Peak Clip):**
   - Pull the single highest-tension 35–40s sequence from a talking-head take.
   - Tighten dead-air gaps between phrases to **`0.15s`** (`150ms` breath floor) so cadence stays urgent without robotic clipped syllables.
3. **Visual Rhythm (`split_5050` Agency Editorial Panels):**
   - Use `layerMode: "split_5050"` when pairing an agency editorial / Anidoodle visual panel (top `1080x960`) with the cover-reframed talking-head presenter (bottom `1080x960`).
   - In `split_5050`, `MasterTalkingHead` caps `TalkingHeadFocalType` caption groups to **2 lines cleanly above the `y = 960` divider** so a 3rd line never drops onto light speaker backgrounds.

---

## 2. Frame-0 Impact & Safe Margins (`1080x1920`)

Every 9:16 frame must respect Reels/Shorts platform chrome and anti-slop typography rules (`skill/references/anti-slop-rules.md`):

- **Frame-0 Visibility:** `HookSlamOverlay` (`0..75f`) renders at full contrast on frame 0 (fast spring scale settle, zero blank fade-in from opacity 0).
- **Safe Zone Boundaries:**
  - **Top chrome clearance:** `y >= 200px`
  - **Bottom UI clearance (bottom 25%):** Keep `hookSlam` and primary focal text above `y = 1440px` (`75%` height), and keep regular talking-head captions within `66%–76%` (`captionYNorm` in `0.66..0.76`) unless anchored cleanly above `y = 960` in `split_5050`.
  - **Right-edge icon clearance:** `right >= 150px` for upper-to-mid overlays so Reels/Shorts like/comment/share buttons never occlude headlines.
- **Cover-Aware Reframing (`reframeMath.ts`):** `computeCoverReframe` clamps `objectPosition` strictly to `[0%, 100%]` across `16:9 -> 9:16`, `9:16 -> 16:9`, `1:1 -> 9:16`, and `1080x960` split panels so **0 px** of background gutter is ever exposed.

---

## 3. Agency Editorial & Anidoodle Cutaways

Inside `MasterTalkingHead`, combine talking-head delivery with:
- **Editorial Callouts (`editorial/`):** `agency-paper`, `cobalt-handle`, `periwinkle-tape`, `aubergine-print`, `focal-rec`.
- **Anidoodle Procedural Canvases (`anidoodle/`):** `blueprint`, `pocketWatch`, `moonPhases`, `fox`, `halftone`, `scrapbook`.
- *(Note: Legacy `procedural_scene` cues remain schema-compatible in `MasterTalkingHead`, but all animated comic/lore production belongs strictly in `LoreFramed16x9Short`, `LoreFullVerticalShort`, and `HybridLoreShort`.)*

---

## 4. Audio Mastering Target (`reels_shortform`)

Short-form feeds compress dynamically; master every daily reel using `pipeline/audio_master.py` with the `reels_shortform` preset in `pipeline_config.json`:

- **Delivery Preset:** `reels_shortform`
- **Integrated Loudness:** **`-14.0 LUFS`**
- **True Peak Ceiling:** **`-1.0 dBTP`**
- **BGM Ducking:** `-14 dB` under active speech RMS envelope (`musicDuckDb: -14`), aligned to sub-120Hz kick beats when `beatSync: true`.

---

## 5. Mandatory 4-Still QA Gate Before Full Encode

Do **not** launch a full `remotion render` until all 4 targeted stills pass visual inspection (`remotion-engine/`):

```powershell
# 1. Typecheck & unit tests
npm --prefix remotion-engine run typecheck
npm --prefix remotion-engine test

# 2. Render 4 targeted 9:16 QA stills (adjust frames to match your reel cues)
npx --prefix remotion-engine remotion still src/index.ts MasterTalkingHead out/qa_00_hook.png --frame=0 --props=props.json
npx --prefix remotion-engine remotion still src/index.ts MasterTalkingHead out/qa_01_talking.png --frame=45 --props=props.json
npx --prefix remotion-engine remotion still src/index.ts MasterTalkingHead out/qa_02_split.png --frame=150 --props=props.json
npx --prefix remotion-engine remotion still src/index.ts MasterTalkingHead out/qa_03_tail.png --frame=900 --props=props.json
```

Verify on all 4 PNGs:
1. **`qa_00_hook.png` (`frame=0`):** `hookSlam` is crisp and readable on frame 0 inside safe margins (`top >= 200`, `right >= 150`, `bottom <= 1440`).
2. **`qa_01_talking.png`:** Face is centered cleanly via `objectPosition` with **0 px** edge gutter and captions clear of the speaker's chin/mouth and bottom 25% UI.
3. **`qa_02_split.png`:** Top `1080x960` agency panel + bottom `1080x960` talking head meet cleanly at the `y = 960` seam with `TalkingHeadFocalType` capped to 2 lines cleanly above `y = 960`.
4. **`qa_03_tail.png`:** Final beat & exit fade complete cleanly with no blank frames or overlapping HUD text, then run `pipeline/quality_gate.py` (`minFastMotionRatio >= 0.035`, `maxBlankRunSec <= 0.3`, `maxSlopBluePurpleShare <= 0.3`).
