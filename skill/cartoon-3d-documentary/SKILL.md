---
name: cartoon-3d-documentary
description: >-
  Modular 3D Cartoon Documentary Architecture & Pipeline Skill for anti-slop-studio.
  Documents the matte low-poly Three.js + Remotion 4.x character/environment/camera
  contract, Z-fight-free CanvasTexture face plane, frame-locked kinetic pointer HUD,
  script-forced word alignment, and 4-stem environment audio design contract—built so
  sibling visual styles (such as skill/pixel-2d-story/) share the exact same timeline
  and mastering backbone.
version: 1.0.0
---

# 3D Cartoon Documentary Style Skill (`VaderCartoonShort` Pattern)

Use this skill whenever producing a **full-bleed 3D cartoon documentary / narrative case study** (`16:9`, `1920x1080 @ 30fps`) inside `anti-slop-studio`.

> **Core Separation Principle:** Keep all 3D visual rendering decoupled inside `remotion-engine/src/toon3d/` + a Remotion composition (`VaderCartoonShort.tsx`). Timeline orchestration (`align_*` + `build_*_timeline.py`), audio mastering (`audio_master.py` — see [sound-design-director/SKILL.md](../sound-design-director/SKILL.md)), and Film Gate (`quality_gate.py`) communicate solely through the JSON shot schema + `cues.json`, making sibling visual skills (e.g., `skill/pixel-2d-story/`) drop-in compatible.

---

## 1. Mandatory Forced-Alignment Voiceover Contract

Never trust raw ASR spelling in on-screen typography or scene labels:
1. **Source of Truth (`script/<slug>_voiceover_v4.txt`):** Parse section headers (`=== ... ===`), extract bracket tags (`[mysterious]`, `[somber]`, `[pause]`, `[sigh]`) as `emotion` metadata, and strip tags cleanly before tokenization.
2. **Inter-Act Master Stitch:** Concatenate part clips at `48kHz` stereo with clean `0.85s` silence gaps (`output/<slug>/<slug>_vo_master.wav`), recording exact `{ act, start, end, duration }` offsets.
3. **FFmpeg PCM Decode + `SequenceMatcher` Alignment (`pipeline/align_*.py`):**
   - Decode each act to `16kHz` mono `f32le` PCM via FFmpeg before calling `faster_whisper` (`base.en`) to bypass Python 3.14 PyAV `av.open` bugs.
   - Align ASR word spans onto **100% verbatim script tokens** using `difflib.SequenceMatcher` (expanding hyphenated compounds only during key matching, linearly interpolating unmatched/merged runs such as `"flaws"`/`"floors"`, `"Tusken"`/`"Tuscan"`, `"501st"`/`"5 0 first"`, `"betrayals"`/`"portrayals"`).
   - Emit `transcript_words_aligned.json` (`{ acts, totalDuration, words: [{ word, start, end, act, emotion, sentenceId }] }`).
4. **Clause-Safe Shot Segmentation:** Group strictly by `sentenceId`, split sentences `>= 4.8s` **only** at punctuation (`, ; : — . ? !`) or conjunctions, and never invent `vhs_rewind` outside explicit flashback lines.

---

## 2. Figure-Ground Lighting & Matte Palette (`materials.ts`, `Environments3D.tsx`)

1. **Banned Slop:** Zero black inverted-hull outlines, zero purple/violet gradients, zero neon-blue AI slop backgrounds (`huashu_film_gate.py` requires `blue_purple_share < 0.30`, target `0.0`).
2. **Material Separation:**
   - **Matte Skin / Cloth / Hair / Stone (`createMatteMaterial`):** `roughness: 0.88`, `metalness: 0.06`.
   - **Controlled Specular (`createArmorMaterial`):** `roughness: 0.28`, `metalness: 0.55` **exclusively** for Vader's helmet/armor plates, chrome skiffs, and lightsaber hilts.
3. **Lifted Dark Albedos (Never Crush Into Void):**
   - Undersuit / cape: `#222731` · Armor plates: `#2e3542` · Trim: `#434c5e` · Dark robes: `#3b2b26`.
4. **Mandatory Set Lighting & Framing Checklist:**
   - Include a strong **back/rim directional light (`intensity: 2.4–3.0`)** on every set to trace crisp helmet and shoulder silhouettes.
   - Seal enclosed corridors cleanly (`ceiling` + outer `sideWall` planes + `FogExp2` + backlit misty bulkhead at `z = -22`, hiding bright wall light bars behind top-left title zones).
   - Use vertical sky-dome gradients (`#f2c98a -> #c77d48 -> #4c5870`) for exterior desert horizons, `flatShading: true` displaced `DodecahedronGeometry` crags + bright `intensity: 3.5` under-lighting for volcanic lava sets, radial charcoal backdrops (`#202630 -> #0b0d12`) for dark macro inserts, and at least one foreground silhouette column/rock/rail near `x ≈ ±2.2..2.5, z ≈ +1.6..1.85` for instant 3D camera parallax.

---

## 3. Character Rig & Non-Z-Fighting Face Plane (`VaderRig3D.tsx`, `CartoonActor3D.tsx`, `CartoonFacePlane.tsx`)

1. **Separate Non-Intersecting Primitives (`VaderRig3D`):** Separate helmet skirt (`LatheGeometry`), upper dome, forward-offset brow ridge (`+0.04` clear in `+Z`), recessed glossy lenses (`roughness: 0.14`), silver grille slats, layered shoulder pauldrons with gunmetal trim, utility belt buckle & pouches, shin plates, and sinusoidal-swaying cape vertices.
2. **Z-Fight-Free Expression Plane (`CartoonFacePlane`):**
   - Render `512x512` HTML5 `CanvasTexture` (`SRGBColorSpace`, `transparent: true`) on a plane offset **`+0.03` units** in front of the head sphere with `polygonOffset: true` (`polygonOffsetFactor: -2, polygonOffsetUnits: -2`, `depthWrite: false`).
   - Balance oval eyes (`eyeRx ≈ 0.105w`, `eyeRy ≈ 0.118h`), interpolate pupils smoothly via `eyeTarget`, run deterministic 4-frame blinks every `95` frames offset by actor `seed`, and keep sculpted layered hair locks behind `z <= 0.13` (clear of brows).
   - Remember Canvas2D `+y` downward rotation: `sad / scared` (`/ \`) uses `tilt = side * +0.32`; `angry` (`\ /`) uses `tilt = side * -0.36`.
3. **Continuous Life Motion:** Every modular actor must breathe (`torsoGroup.scale ±1.5%`, deeper `±2.4%` for tense/guarded stances), tilt micro-angles on `headGroup`, blink periodically, and execute deterministic action arcs via `useLayoutEffect` (ensuring synchronous frame-0 readiness for headless `--stills`).

---

## 4. Camera Grammar, Prop Sync & Non-Teleporting HUD

1. **Nonlinear Camera Curves (`CameraRig3D.tsx`):** Map every `cameraMove` (`dolly_in_slow`, `low_angle_push`, `whip_track_lateral`, `orbit_left_3q`, `orbit_right_3q`, `macro_detail_tilt`, `pull_back_wide`, `vhs_rewind`, `crane_down_reveal`) using `fastOutCubic` / `easeInOutQuad` motion bursts (`frames 4..28`). Never repeat identical `cameraMove` values on consecutive shots so `fast_ratio >= 0.035` and `slow_zoom_share` stays low.
2. **Action-Synced Hero Props (`HeroProps3D.tsx`):**
   - Hide full-body actors on dedicated macro-only close-ups (`MACRO_ONLY_HERO_PROPS`: `weighted_boots_clamps`, `burning_skin_grafts`, `chest_box_leds`).
   - Drive hero events strictly from local shot timing: e.g. `LeadBootsMacro` frame-18 spring overshoot + camera shake; `BlasterBoltsFX` 3-frame yellow-orange bursts + micro-shake; `BlinkingChestBoxMacro` flashed on `+0.3s / +1.4s / +2.5s` audio pips; `closing_iron_bars` interpolated smoothly across the **entire shot duration**; hand-mounted `RedSaberIgnite` kept at `scaleY = 0` until `localTime >= shotDurationSec - 2.1s`, then snap-igniting over `0.25s`.
3. **Locked Kinetic Pointer HUD (`PointerCalloutHUD.tsx`):**
   - Compute `initialTargetScreenPos` at `localFrame = 0` (or explicit `calloutSide: "left" | "right"`) so labels **never** flip/teleport mid-shot across `x = 960`, and target shoulders/props—never characters' eyes/faces.
   - Reveal order: target ring spring (`f0–8`) -> pill scrim fade (`f3–8`) -> `2.5px` `strokeDashoffset` curved arrow (`f4–14`, hidden when `arrowDraw <= 0.02` so zero detached arc flashes at `f0`) -> clipped slide-up text (`f5–16`, `InstrumentSans` `33px` bold + `14px` uppercase `JetBrainsMono` micro-tag over `rgba(10,12,16,0.74)` + `2px` crimson bar) -> smooth exit by `~2.15s`. Keep `showCaptions = false` by default.

---

## 5. 4-Stem Environment Audio Contract (`audio_master.py`)

Full mixing DSP details, SciPy STFT vocal-pocket EQ, and drop-in override paths live in [sound-design-director/SKILL.md](../sound-design-director/SKILL.md). Summary contract across narrative skills (`cartoon-3d-documentary`, `pixel-2d-story`):
1. **Stem 1 — Dialogue:** Verbatim 48kHz stereo voiceover master (`voice_master.wav`), high-passed at `75 Hz` and analyzed via SciPy STFT (`300–3400 Hz`) for smooth 50ms/280ms speech presence tracking.
2. **Stem 2 — Per-Environment Ambience Loops:** Stereo environment beds (`--props <json>` `shots[].environment`, loaded from `pipeline/sfx/ambience/<env>.*` or synthesized cleanly) switched with `0.4s` equal-power crossfades at scene transitions (`imperial_corridor`, `tatooine_dunes`, `mustafar_ridge`, `med_bay_slab`, etc.).
3. **Stem 3 — Action & Foley SFX (`cues.json`):** Per-cue overrides supporting `"file"` (`pipeline/sfx/<relpath>`, `cinematic/<name>.wav`, or cached `_synth_<name>.wav`), `"gain_db"`, and `"max_dur_s"` (with `30ms` linear fade-out) synced to physical hero-prop events (boot clamp slams, spaced medical pips, blaster ricochets, iron bars clank, VHS rewind, saber ignite + riser + impact).
4. **Stem 4 — Speech-Ducked BGM / Synthesized Score:** Either beat-aligned acoustic/nocturne BGM (`--music`) or evolving dark minor chord pad (`--cinematic-score` / `--ambient-drone` alias) processed with dynamic `380–2800 Hz` vocal-pocket EQ (`-5 dB`), ducked under dialogue, and mastered iteratively via FFmpeg `ebur128` to **`-16.0 LUFS` / `<= -4.0 dBFS`**.

---

## 6. Verification Checklist (Before Any Full Long-Form Encode)

1. `py -3.14 pipeline/align_*.py` -> `0` alignment gaps, 100% verbatim script words.
2. `py -3.14 pipeline/build_*_timeline.py` -> `0` consecutive duplicate cameras, `0` unmotivated rewinds.
3. `npx.cmd tsc --noEmit` inside `remotion-engine/` -> `0` TypeScript errors.
4. `node render_vader_3d.mjs --stills` -> verify non-black `1920x1080` PNG stills + visually inspect figure-ground separation, callout anchors, and macro props.
5. `node render_vader_3d.mjs --cold-open-only` -> `audio_master.py` -> `quality_gate.py` (`verdict: "pass"`, `blue_purple_share == 0.0`) before launching full multi-minute render.
