---
name: lore-packaging-and-qa
description: Packaging, CTR thumbnail standards, SRT caption export, Born-in-Lore Shorts funnel rules, mandatory Anti-Slop unit test contract, and mandatory self-correcting full-cast visual QA loop (v3.0.0) for 100% faceless full-screen lore essays and Shorts.
version: 3.0.0
---

# Full-Screen Lore Packaging & QA Skill (v3.0.0)

Apply to **100% faceless full-screen** `16:9` lore essays (`DoomsdayExplainedEssay`, `SecretWarsPart1`, `SecretWarsPart2`, `HybridLoreEpisode`) and `9:16` Shorts (`LoreFramed16x9Short`, `LoreFullVerticalShort`, `HybridLoreShort`, Noir/Puppet Shorts). Zero talking heads, zero `50/50` splits.

---

## 1. High-Contrast Dual-Aspect Quality Thumbnails (Ban Flat Sunburst Mud)
- **Mandatory Both Aspects on Every Video:** Ship and save **both** a **`16:9` landscape** thumbnail (`output/<project>/<project>_thumb_16x9.png`, `1920x1080`) **and** a **`9:16` vertical** cover (`output/<project>/<project>_cover_9x16.png`, `1080x1920`) for every essay and Short.
- **3-Element Atmospheric Standard:** (1) rich atmospheric painted/depth-lit backdrop (fractured planets, lightning, volumetric glow, or environmental depth — prefer `GOD EMPEROR` ensemble/lineup or atmospheric storytelling framing over bare flat sunburst stripes), (2) dominant rim-lit subject silhouette or zero-overlap cast lineup, (3) bold `<= 3`-word hook headline. Zero watermark on thumbnails; keep `16:9` bottom-right duration corner (`x >= 1620, y >= 900`) clean and keep `9:16` critical elements inside the Instagram `3:4` center grid crop (`y = 240..1680`).
- **Mandatory `320px` Readability Gate:** Always inspect a **`320x180` (`16:9`) / `320x569` (`9:16`) downscaled preview** beside full-res stills (plus `3:4` crop check on `9:16`). Reject and refine any overlap, clipping, or low-contrast silhouette.

## 2. Title & `.srt` Packaging Standards
- **Titles Strictly `< 55` Characters:** Front-load concrete stakes so mobile/browse views never truncate.
- **Mandatory `.srt` Export:** Every long-form release ships BOM-free, monotonic, noun-normalized `.srt` captions (e.g., `py -3.14 pipeline/export_secret_wars_srt.py` or `pipeline/prepare_episode.py`) with zero empty cues or unescaped markup.

## 3. Full-Screen 9:16 Shorts Spec & Funnel Rules
- **Frame 0 Stakes Hook:** Open directly on conflict/eye-contact (`"IF YOU WERE..."` stakes hook where applicable) inside safe bounds — zero empty establishes.
- **Tightened Pause Cadence (`0.12–0.18s`):** Trim inter-phrase breaths without clipping consonants. Optional `12f` `<< REW` VHS bridge only when framing cold-open essay clips (`LoreFramed16x9Short`).
- **Captions & Watermark:** 2–4 word uppercase white sans (`62px` heavy stroke) + 1 accent word, **zero black boxes**, `y = 1320..1410`, hero/props/readouts at `x <= 910`, ghosted `YOUR CHANNEL` (`BRAND_WATERMARK`) watermark at `y = 96..220` (`opacity: 0.36`, no box, hidden on outro), **0 corner stamps**.
- **Ending Rule:**
  - **Standalone Shorts:** `includeEndCard: false`, clean cut **`0.3–0.5s` (`10–15f`)** after final punchline.
  - **Explicit Essay Funnels Only:** Enable **`5.0s` (`150f`) `LoreEndCardCTA`** (`"WATCH THE FULL STORY ↓"`) clear of bottom 20% Related Video button and right `140px` action rail.

## 4. Mandatory Anti-Slop Unit Test Contract (v3.0 Lock)
Every new essay or Short **MUST** ship automated unit tests (`remotion-engine/src/test/<project>.test.ts`) verifying ALL of:
1. **Pure-Code SVG Rules:** Zero `<Img>`, zero raster refs (`.png`/`.jpg`/`.webp`), zero `Math.random()`, zero CSS `@keyframes`, and mandatory `useId()` whenever `<defs>` is present.
2. **Timeline Continuity & Max-Hold Caps:** Frame-contiguous cuts from `0` to `outroStart`, zero holds **`> 3.5s` (`105f`)** on `16:9` essays or **`> 3.0s` (`90f`)** on `9:16` Shorts, and `>= 85%` tight/angled shots.
3. **v3 Primitive Reuse & Banlist Regression:** Assert imports/renders of `<NoirPlanetEarth />`, `<NoirKineticReadout />`, `<NoirPlasmaCannonProp />` (when weapons appear), and `computeWhipCutTransform`; assert banned legacy patterns (`O_O` white-ellipse eyes, stick-outline pods, flat HUD cards, duplicate signs) stay absent.
4. **Stamp Cap:** `<= 4` `NoirComicStamp` beats on new `16:9` essays (`0` corner stamps on `9:16` Shorts).
5. **Audio, SFX Count & Volume Floor:** BOM-free `bgm_timeline.json` (with `silence_drop` beats), BOM-free `audio_energy.json` matching `totalFrames`, `bgm_dynamic_master.wav` present, **`>= 45` cues (10+ min essays) / `>= 10` cues (45–60s Shorts)**, hero SFX floor (`>= 0.32–0.34`), hard ceiling `<= 0.50`, and every SFX file exists on disk.
6. **Preservation & Sector Isolation:** Every existing composition ID in `Root.tsx` remains registered and **zero Sector 2 files** (`MasterTalkingHead.tsx`, `src/editorial/**`, `src/types.ts`) are modified.

## 5. Mandatory Self-Correcting Visual QA Loop (Before Stopping)
Before declaring any new episode or Short build complete:
1. **Render Targeted QA Stills to `output/<project>/qa/` with `TEMP=$REMOTION_TMP`:**
   - Cover **EVERY newly created character rig** (**zero un-inspected rigs!**).
   - Cover key **planet, prop, HUD, impact/recoil, and climax frames**.
   - Generate **`320x180` thumbnail** (`16:9`) or **`320px`-tile `3x2` contact sheet** (`9:16`).
2. **Inspect EVERY PNG with `read_file`:** Check anatomy parity, eye/lip expression, safe zones (`x <= 910`), inline `<= 2f` impact flashes, `1.30x` foreground framing, and `320px` readability.
3. **Auto-Fix Immediately & Re-Verify:** Fix every single visual defect found, re-render ONLY the affected frames, and **re-inspect fixed PNGs with `read_file`**.
4. **Cleanup & Re-Test:** Sweep disposable cache folders inside `$REMOTION_TMP` (`remotion-webpack-bundle-*`, `puppeteer_dev_chrome_profile-*`) and re-run ALL verification suites (**exit `0`**).
5. **No Unrequested Render/Commit:** **NEVER** render the full MP4 or run `git commit` inside a build pass unless explicitly requested.
