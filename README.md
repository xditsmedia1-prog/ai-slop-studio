# Anti-Slop Studio

**Anti-Slop Studio** is a standalone, local-first video production workbench uniting **Remotion 4.x**, deterministic **Anidoodle** procedural canvases, **GSAP**, **Three.js / Cinema 3D (`N8AO` + `PMREM` + Bloom)**, **OpenCV YuNet** talking-head tracking, **Faster-Whisper** word alignment, **IndexTTS-2.5** local emotional voice cloning, **SciPy 4-stem cinema audio mastering**, and the **Huashu Anti-Slop Film Gate**—designed to eliminate generic AI dark-mode purple-slop edits.

---

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [Project Workspace Layout](#project-workspace-layout)
3. [Production Modes](#production-modes)
4. [Live Studio Workbench UI (`studio_server.py`)](#live-studio-workbench-ui-studio_serverpy)
5. [Scoped Style & Pipeline Skills (`skill/`)](#scoped-style--pipeline-skills-skill)
6. [Registered Remotion Compositions (`Root.tsx`)](#registered-remotion-compositions-roottsx)
7. [Prerequisites & Environment Setup](#prerequisites--environment-setup)
8. [Step-by-Step Workflows & CLI Reference](#step-by-step-workflows--cli-reference)
9. [Editorial Design Systems, Palettes & SFX Bank](#editorial-design-systems-palettes--sfx-bank)
10. [`pipeline_config.json` Schema Reference](#pipeline_configjson-schema-reference)
11. [Windows, Audio & QA Troubleshooting](#windows-audio--qa-troubleshooting)

---

## Architecture Overview

Every visual subsystem stays cleanly decoupled inside `remotion-engine/` (`editorial/`, `explainer25d/`, `toon3d/`, `anidoodle/`), while Python & Node orchestrators handle computer vision, TTS, alignment, BGM synthesis, 4-stem mixing, and automated QA through JSON manifests (`pipeline_config.json`, `remotion_props.json`, `cues.json`, timing JSON).

```mermaid
flowchart LR
    subgraph Input["1. Input & Direction"]
        RAW["raw-footage / brolls / assets"]
        SCRIPT["Tagged Script (.md / .txt)"]
        UI["Studio Workbench (studio_server.py)"]
    end

    subgraph Prep["2. Analysis, TTS & Alignment"]
        ANALYZE["analyze_talking_head.py\n(YuNet EMA + OpenShorts Split + Whisper)"]
        SEG["segment_speaker.py\n(GrabCut / SAM2 Alpha Matte)"]
        PREP["prep_voiceover.py + local_tts.py\n(viral-radar + IndexTTS-2.5)"]
        VO3["prepare_episode.py / prepare_doom_v3.py\n(-14 LUFS Stitch + Whisper Align)"]
    end

    subgraph Render["3. Remotion 4.x Visual Engine"]
        EDIT["editorial/\n(Agency Paper, Cobalt, Tape, Aubergine, Focal REC)"]
        E25D["explainer25d/\n(Stage25DPro + ProceduralBackgrounds + Comic Rigs)"]
        T3D["toon3d/\n(Cinema3DStage + N8AO + PMREM + <GLBProp>)"]
        ANI["anidoodle/\n(Blueprint, Chalk, Halftone, Scrapbook)"]
    end

    subgraph AudioQA["4. 4-Stem Audio & Film Gate QA"]
        BGM["render_anidoodle_bgm.mjs\n(48 kHz Stereo Score)"]
        MIX["audio_master.py\n(Dialogue + Ambience + Foley + Vocal-Pocket EQ)"]
        REV["review_video.py + quality_gate.py\n(Huashu Film Gate + LuFs + Headroom)"]
    end

    RAW --> ANALYZE --> SEG --> EDIT
    UI --> |"pipeline_config.json"| ANALYZE
    UI --> |"pipeline_config.json"| MIX
    SCRIPT --> PREP --> VO3 --> E25D
    VO3 --> T3D
    EDIT & E25D & T3D & ANI --> MIX
    BGM --> MIX --> REV
```

---

## Project Workspace Layout

| Path | Role |
|---|---|
| `studio_server.py` | Loopback-hardened local HTTP Workbench server (`127.0.0.1:8788`) enforcing `Host`/same-origin `Origin`/`Sec-Fetch-Site` checks, `application/json` `Content-Type`, 256 KB body cap, strict config schema validation, atomic writes, and 60s–90s subprocess timeouts. |
| `studio_picker.html` | 5-tab Interactive Workbench Portal UI for configuring the 7 production tracks, palettes, Film Gate thresholds, delivery presets, auditioning BGM & SFX, browsing skills/compositions, and generating PowerShell CLI recipes. |
| `launch_picker.bat` | Windows one-click launcher that invokes `py -3.14 studio_server.py` (with `python` fallback). |
| `pipeline_config.json` | Active pipeline & visual configuration file read by `pipeline/run_pipeline.py` and validated atomically by `studio_server.py`. |
| `pipeline/` | Python & Node production scripts (`run_pipeline.py`, `analyze_talking_head.py`, `segment_speaker.py`, `audio_master.py`, `copy_style.mjs`, `prep_voiceover.py`, `local_tts.py`, `prepare_episode.py`, `prepare_doom_v3.py`, `split_secret_wars_parts.py`, `export_secret_wars_srt.py`, `validate_clips.py`, `cutout_doom_art.py`, `review_video.py`, `quality_gate.py`). |
| `pipeline/lib/` | Core reusable libraries: `yunet_face_detector.py`, `openshorts_split_layout.py`, `openshorts_active_speaker.py`, `huashu_film_gate.py`, `frame_sampler.py`, `gpu_decode.py`. |
| `pipeline/models/` | Bundled ONNX model (`face_detection_yunet_2023mar.onnx`). |
| `pipeline/sfx/` | Curated CC0 OGG Vorbis bank (`manifest.json`) + `kit/` + `cinematic/` WAV foley across 14 subfolders (`ambience`, `cinematic`, `click`, `ding`, `glitch`, `impact`, `kit`, `pop`, `riser`, `tick`, `transition`, `typing`, `ui-blip`, `whoosh`). |
| `remotion-engine/` | Remotion 4.x workspace (`src/Root.tsx`, `render.mjs`, `render_anidoodle_bgm.mjs`, `render_nocturne.mjs`, `@remotion/noise`, `@remotion/paths`, `@remotion/motion-blur`, `.agents/skills/`). |
| `remotion-engine/src/` | Visual modules: `editorial/`, `explainer25d/` (`Stage25DPro.tsx`, `ProceduralBackgrounds.tsx`, `SecretWarsHUD.tsx`, `IllustratedBeatStage.tsx`, `CurvedCalloutLabel.tsx`), `toon3d/`, `anidoodle/`, `components/`, `compositions/`, `hooks/`, `theme/`. |
| `skill/` & `.agents/skills/` | Scoped agent skill definitions (`SKILL.md`, `daily-reel-pipeline/SKILL.md`, `rover-hybrid-25d/SKILL.md`, `lore-packaging-and-qa/SKILL.md`, `cinematic-motion-bg/SKILL.md`, `visual-qa-director/SKILL.md`, etc.) and technical craft/audio reference manuals. |
| `raw-footage/` | Input talking-head clips and camera sources. |
| `brolls/` | B-roll video clips & cutaways. |
| `assets/` | Logos, reference voice clips (`ref_voice.wav`), voiceover takes, and raw character/background illustration plates. |
| `script/` | Markdown storyboards, tagged drafts, and clean narration `.txt` files. |
| `output/` | Intermediate project artifacts, rendered stills, study directories (`output/styles/`), and studio BGM audition previews (`gitignored`). |
| `final-output/` | Mastered final deliverables. |
| `REPO_MAP.md` | Full project inventory, 15-composition map, asset/audio location audit, skills parity check, and `_cleanup_review/` audit log. |

### Canonical File & Asset Locations

To prevent duplicate copies and scattered assets across folders, all scripts, compositions, and agents follow this single folder contract:

| Artifact Type | Canonical Path | Rules |
|---|---|---|
| **Runtime media loaded by Remotion (`staticFile`)** | `remotion-engine/public/audio/<project>/`, `remotion-engine/public/assets/<project>/`, `remotion-engine/public/sfx/` | ONLY place Remotion runtime media here (never load runtime media from a root `assets/` folder). Root `assets/` is reserved solely for CLI input voiceover takes and `ref_voice.wav`. |
| **Reusable visual engines** | `remotion-engine/src/explainer25d/procedural/` (comic), `remotion-engine/src/explainer25d/puppets/` (flat-vector puppets), `remotion-engine/src/explainer25d/hybrid/` (Track 7) | House reusable rigs, camera/ink helpers, and stage primitives in their domain subfolder. |
| **Episode / Short compositions** | `remotion-engine/src/compositions/` (multi-file long-form essays grouped in `remotion-engine/src/compositions/<episode>/`) | Register all compositions in `remotion-engine/src/Root.tsx` (15 active compositions). |
| **Rendered masters, QA stills & props JSONs** | `output/<project>/` (`output/<project>/qa/` for stills, `output/<project>/<project>_props.json`, `output/<project>/<project>_master.mp4`) | Never write loose QA stills or duplicate master WAVs/MP4s at `output/` root or outside `output/<project>/`. |
| **Skills** | `.agents/skills/<name>/SKILL.md` mirrored to `skill/<name>/SKILL.md` | Author/edit in `.agents/skills/<name>/SKILL.md` and mirror byte-for-byte to `skill/<name>/SKILL.md` (which `studio_server.py` reads). |

---

## Production Modes

Anti-Slop Studio maintains a **strict separation** between **100% Faceless Full-Screen Animation** tracks and **Agency Talking-Head Reels** (never mix comic or Rover Explains animations into `50/50` talking-head splits):

### A. Faceless Full-Screen Animation (`16:9` & `9:16` ONLY — Zero Talking Heads, Zero 50/50 Splits)

| Mode | Aspect & FPS | Audio Target | Core Visual Engine | Primary Composition / Pattern |
|---|---|---|---|---|
| **Pure-Code Procedural Comic + Lore Shorts** | `16:9` (`1920x1080`) & `9:16` (`1080x1920`) @ `30fps` | `youtube_longform` / `reels_shortform` (`-14.0 LUFS / -1.0 dBTP`) | `Stage25DPro` + `ProceduralBackgrounds` (`@remotion/noise`, `@remotion/paths`, multi-plane cel-shaded art, `FilmGrainAndLightLeak`, `LoreEndCardCTA`) | `SecretWarsPart1`, `SecretWarsPart2`, `SecretWarsEssay`, `LoreFramed16x9Short` & `LoreFullVerticalShort` (`cinematic-motion-bg` + `visual-qa-director`) |
| **Flat-Vector Illustrated Hybrid (Track 7 · Tier 2)** | `16:9` (`1920x1080`) & `9:16` (`1080x1920`) @ `30fps` | `-14.0 LUFS / -1.0 dBTP` | `IllustratedBeatStage` + `CurvedCalloutLabel` + `validate_clips.py` (`ffprobe` SAR/rotation/window preflight) | `HybridLoreEpisode` & `HybridLoreShort` (`rover-hybrid-25d` opt-in Tier 2) |
| **16:9 2.5D Matte Essay** | `16:9` (`1920x1080`) @ `30fps` | `-14.0 LUFS / -1.0 dBTP` | `explainer25d/` (`Stage25D`, connected rigs, `#0D1015` outlines) | `Doom25DEssayV2` (`remotion-25d-video-essay`) |
| **Hybrid Illustrated Parallax** | `16:9` (`1920x1080`) @ `30fps` | `-14.0 LUFS / -1.0 dBTP` | `cutout_doom_art.py` RGBA defringed PNG cutouts + `ParallaxStage25D` | `DoomPoc10s` |
| **Cinema 3D / Toon Documentary** | `16:9` (`1920x1080`) @ `30fps` | `-14.0 LUFS / -1.0 dBTP` | `toon3d/` (`Cinema3DStage`, `N8AOPostPass`, `PMREM`, Bloom, `CartoonFacePlane`, `<GLBProp>`) | `DoomCollectorEssay` (`cartoon-3d-documentary`) |
| **Zack D Curiosity Short** | `9:16` or `16:9` @ `30fps` | `-14.0 LUFS / -1.0 dBTP` | `toon3d/` (`zackd_impact_zoom`, `cutaway_cross_section`, subsurface rim lighting) | `zackd-curiosity-mode` (0 external APIs) |

### B. Agency Talking-Head Reels (Strictly Separate from Animated Lore)

| Mode | Aspect & FPS | Audio Target | Core Visual Engine | Primary Composition / Pattern |
|---|---|---|---|---|
| **Agency Talking-Head Editorial** | `9:16` (`1080x1920`) @ `30fps` | `reels_shortform` (`-14.0 LUFS / -1.0 dBTP`) | `editorial/` + `anidoodle/` + `segment_speaker.py` (GrabCut) | `MasterTalkingHead` + `run_pipeline.py` (`daily-reel-pipeline`) |

---

## Live Studio Workbench UI (`studio_server.py`)

Launch the local Workbench Portal with one click via `launch_picker.bat` or PowerShell:

```powershell
cd "D:\Github repo audits\anti-slop-studio"
py -3.14 studio_server.py
# Optional flags: --port 8788 --no-browser
```

### Workbench Tabs (`studio_picker.html`)
1. **Tab 1 — `01 · Modes & Stacks`:** Switch between all 7 production tracks, choose `9:16` / `16:9` / `1:1` + `24/30/60 fps`, select target Remotion compositions (`MasterTalkingHead`, `SecretWarsPart1`, `SecretWarsPart2`, `SecretWarsEssay`, `LoreFramed16x9Short`, `LoreFullVerticalShort`, `HybridLoreEpisode`, `HybridLoreShort`, `Doom25DEssayV2`, `DoomPoc10s`, `DoomCollectorEssay`, `StyleShowcase`) for the CLI Builder, dial YuNet EMA smoothing / GrabCut 2.5D behind-speaker cutout (`depthCutout`) / Faster-Whisper model (`tiny.en`, `base.en`, `small.en`).
2. **Tab 2 — `02 · Visual Stack & Palettes`:** Visually select from the 5 custom reference typography systems, 8 Huashu-compliant matte palettes with a live hex swatch inspector, 6 Anidoodle procedural canvases, 4 caption styles, and all 3 Film Gate thresholds (`minFastMotionRatio`, `maxBlankRunSec`, `maxSlopBluePurpleShare`).
3. **Tab 3 — `03 · Audio, SFX & BGM`:**
   - **Offline Anidoodle BGM Synthesizer:** Choose `cinematic`, `orchestral`, `ambient`, or `chiptune`, adjust seed and preview duration (`10–60s`), and click **Synthesize & Audition WAV** to render and play a real 48 kHz stereo preview directly inside the browser.
   - **4-Stem Cinema Mastering Controls:** Select `audio.deliveryPreset` (`reels_shortform`, `youtube_longform`, `broadcast_safe`, or custom `null`), SFX kit (`audio.sfxKit`), music ducking, SFX cue placement, and beat sync.
   - **Categorized SFX Soundboard:** Dynamically filter, search, and audition every bundled `.ogg` / `.wav` asset across all `pipeline/sfx/` folders (`ambience`, `cinematic`, `click`, `ding`, `glitch`, `impact`, `kit`, `pop`, `riser`, `tick`, `transition`, `typing`, `ui-blip`, `whoosh`).
4. **Tab 4 — `04 · Compositions & Skills`:** Live inspector reading `remotion-engine/src/Root.tsx` and `skill/**/SKILL.md` so you can set active Remotion targets, copy per-composition render commands, and check every skill's exact trigger boundary.
5. **Tab 5 — `05 · Preflight & CLI Builder`:** Live probe of Python, Node, FFmpeg/FFprobe, `node_modules`, and optional external tools (`D:\tools\index-tts`, `H:\viral radar`); safe buttons to run `tsc --noEmit` and `copy_style.mjs check`; and a live hydrated 7-workflow PowerShell CLI generator (including `split_secret_wars_parts.py` and `local_tts.py`).
6. **Sticky Bottom Dock + JSON Drawer:** Displays the live active stack summary, **Reset Default**, **Inspect JSON** (slide-up live `pipeline_config.json` viewer), **Copy Active CLI**, and **Save `pipeline_config.json`**.

### Server HTTP API Endpoints & Loopback Security (`studio_server.py`)

`studio_server.py` binds exclusively to `127.0.0.1` (default port `8788`). Every request validates `Host` (`127.0.0.1:<port>` or `localhost:<port>`), and every `POST` route enforces `Sec-Fetch-Site` (rejecting `cross-site`), exact same-origin `Origin`, `Content-Type: application/json`, a `262,144`-byte (`256 KB`) `Content-Length` cap, atomic temp-file + `os.replace()` writes, and explicit `60s`–`90s` subprocess timeouts with clean JSON errors (`400`/`403`/`413`/`415`/`504`) and zero stack-trace leakage.

| Method & Route | Purpose |
|---|---|
| `GET /api/config` | Returns current `pipeline_config.json` contents. |
| `POST /api/config` | Validates payload against strict config schema and atomically persists `pipeline_config.json`. |
| `GET /api/workspace-info` | Dynamically scans `skill/**/SKILL.md`, `remotion-engine/src/Root.tsx`, `pipeline/sfx/` + `manifest.json`, `output/studio_bgm_previews/*.wav`, and environment binaries. |
| `GET /api/showcase-still` | Serves `output/showcase_preview/styleshowcase_still.jpg` when rendered. |
| `POST /api/bgm/preview` | Runs `node render_anidoodle_bgm.mjs` (`10–60s`, seedable, 60s timeout, atomic WAV replace) into `output/studio_bgm_previews/` and returns the playable WAV path. |
| `POST /api/preflight/tsc` | Runs `npx.cmd tsc --noEmit` inside `remotion-engine/` (90s timeout) and returns exit code + stdout/stderr (no video renders). |
| `POST /api/preflight/tools` | Runs `node pipeline/copy_style.mjs check` (60s timeout) and returns toolchain readiness output. |

---

## Scoped Style & Pipeline Skills (`skill/`)

Each skill pack defines strict non-conflict boundaries so unrelated styles never collide:

| Skill Name | Path | Scope & Responsibility | References |
|---|---|---|---|
| `anti-slop-editorial-director` | `skill/SKILL.md` | Master direction for talking-head reels, editorial callout typography, Anidoodle canvases, and banning purple-black AI slop. | `references/anti-slop-rules.md`, `references/reference-styles.md` |
| `remotion-25d-video-essay` | `skill/remotion-25d-video-essay/SKILL.md` | **Strictly scoped** to widescreen `1920x1080 @ 30fps` 2.5D matte graphic-novel YouTube essays (`Doom25DEssayV2` pattern, 4-file modular architecture, connected rigs, Whisper cuts). | `references/rig-and-scene-craft.md`, `references/qa-and-audio-pipeline.md` |
| `cartoon-3d-documentary` | `skill/cartoon-3d-documentary/SKILL.md` | Long-form `1920x1080` Three.js + Remotion 3D documentaries (`Cinema3DStage` v2 with N8AO + PMREM + Bloom, 14-state `CartoonFacePlane`, `ForensicCallout`, `<GLBProp>`). | — |
| `zackd-curiosity-mode` | `skill/zackd-curiosity-mode/SKILL.md` | 100% local zero-API curiosity-loop explainers (`9:16` / `16:9`, `<= 3s` hook, `2–4s` dual-shot cadence, `zackd_impact_zoom`, `cutaway_cross_section`, plasticine lighting). | — |
| `copy-video-style` | `skill/copy-video-style/SKILL.md` | Remotion-only reference video study via `pipeline/copy_style.mjs` (FFmpeg cuts, 12fps bursts, color palette extraction, `pipeline_config.json` emission). | `style-card.md` |
| `story-script-director` | `skill/story-script-director/SKILL.md` | Viral topic discovery, hook scoring, humanization (`H:\viral radar`), visual cue tagging, and ElevenLabs / IndexTTS-2.5 narration prep. | — |
| `sound-design-director` | `skill/sound-design-director/SKILL.md` | 4-stem cinema audio mixing architecture in `pipeline/audio_master.py` (75 Hz HPF, ambience crossfades, procedural/CC0 foley, SciPy STFT vocal-pocket EQ, EBU R128). | — |
| `matte-25d-explainer` | `skill/matte-25d-explainer/SKILL.md` | Matte 2.5D SVG parallax cutout rules (`Camera25DStage`, `DepthLayer`, micro-life animation, IndexTTS-2.5 silence tightening). | — |
| `cinematic-motion-bg` | `skill/cinematic-motion-bg/SKILL.md` | Pure-code 16:9 motion graphics & multi-plane cel-shaded comic art (`@remotion/noise`, `@remotion/paths`, `FilmGrainAndLightLeak`, chest-up/3/4 framing, banning black blobs & peg-dolls, 3–5s kinetic cuts). | — |
| `visual-qa-director` | `skill/visual-qa-director/SKILL.md` | Mandatory Tier-A+ visual QA rules: connected anatomy, orbital clearance (`y >= 132 + badgeHeight + 24`), exact impact coordinates, zero static holds > 3.5s, 6–8 `remotion still` inspections before full renders. | — |
| `daily-reel-pipeline` | `skill/daily-reel-pipeline/SKILL.md` (`.agents/skills/`) | 3-Second Graft Method, `0.15s` tightened pauses, Frame-0 `hookSlam`, `split_5050` 2-line caption cap, `reels_shortform` `-14.0 LUFS` audio, and 4-still QA gate. | — |
| `rover-hybrid-25d` | `skill/rover-hybrid-25d/SKILL.md` (`.agents/skills/`) | Opt-in Tier 2 Illustrated Hybrid (Track 7): bright per-location palettes, 3-scale staging (`wide`/`presenter`/`detail`), 1 gesture + `2–3s` prop holds, master character re-binding, `320x180` thumbnail QA, and `validate_clips.py` preflight. | — |
| `lore-packaging-and-qa` | `.agents/skills/lore-packaging-and-qa/SKILL.md` | High-contrast 3-element thumbnails (ban dark-on-dark `1.8%` CTR layouts), titles `< 55` chars, mandatory `.srt` export, `320x180` readability gate, and Born-in-Lore Shorts CTA cadence. | — |

*(Native Antigravity skills live in `.agents/skills/` and Official Remotion Agent Skills are synced into `remotion-engine/.agents/skills/remotion-best-practices/`.)*

---

## Registered Remotion Compositions (`Root.tsx`)

Inspect or render any composition defined in `remotion-engine/src/Root.tsx`:

| Composition ID | Resolution & FPS | Duration / Metadata | Description |
|---|---|---|---|
| `SecretWarsPart1` | `1920x1080` @ `30fps` | `23,360 frames` (`12m 58.7s`) | Secret Wars Part 1 split composition (`split_secret_wars_parts.py` sample-exact VO/BGM split). |
| `SecretWarsPart2` | `1920x1080` @ `30fps` | `17,760 frames` (`9m 52.0s`) | Secret Wars Part 2 split composition (`split_secret_wars_parts.py` sample-exact VO/BGM split). |
| `SecretWarsEssay` | `1920x1080` @ `30fps` | `41,472 frames` (`23m 02.4s`) | Full pure-code procedural motion-graphics & cel-shaded graphic-novel documentary (`Stage25DPro`, `ProceduralBackgrounds`, `SecretWarsHUD`, Whisper-locked cuts, BGM silence drops). |
| `MasterTalkingHead` | `1080x1920` @ `30fps` (dynamic via `calculateMetadata`) | Dynamic (`durationInSeconds * fps`) | Main talking-head reel & editorial typographic engine driven by `masterPropsSchema` (`remotion_props.json`). |
| `StyleShowcase` | `1920x1600` @ `30fps` | `90 frames` (`3.0s`) | Composite style sheet showcasing all 5 custom typography systems and palettes. |
| `DoomCollectorEssay` | `1920x1080` @ `30fps` | Dynamic (`durationInSeconds * 30`, default `300`) | Cinema 3D (`Cinema3DStage` + N8AO + PMREM + `<GLBProp>`) shot-driven documentary composition. |
| `Doom25DProof` | `1920x1080` @ `30fps` | `450 frames` (`15.0s`) | Cold-open 2.5D matte graphic-novel proof scene (`projects/doom_collector/cold_open.wav`). |
| `Doom25DEssay` | `1920x1080` @ `30fps` | `12,468 frames` (`6m 55.6s`) | First-generation full 2.5D matte video essay composition. |
| `Doom25DEssayV2` | `1920x1080` @ `30fps` | `DOOM_V2_TOTAL_FRAMES` | Current gold-standard 4-file modular 2.5D graphic-novel essay (connected anatomy, orbital clearance, Whisper word locks, clean `WATCH NEXT` outro). |
| `DoomPoc10s` | `1920x1080` @ `30fps` | `DOOM_POC_10S_FRAMES` (`~10.67s`) | Hybrid 2.5D illustrated parallax PoC using defringed RGBA PNG cutouts (`cutout_doom_art.py`) over bunker art (`startFrom={3707}`). |
| `LoreFramed16x9Short` | `1080x1920` @ `30fps` | `1200 frames` (`40.0s`, dynamic via `calculateMetadata`) | Faceless 16:9-in-9:16 Shorts funnel (blurred darkened backdrop, `1080x608` stage, `<< REW` VHS scanline transition, funnel bar, `LoreEndCardCTA`). |
| `LoreFullVerticalShort` | `1080x1920` @ `30fps` | `1200 frames` (`40.0s`, dynamic via `calculateMetadata`) | Full-bleed `1080x1920` cel-shaded procedural Lore Short with atmospheric sky/lightning, vertical-feathered comic rigs, stroked kinetic captions, and `LoreEndCardCTA`. |
| `HybridLoreEpisode` | `1920x1080` @ `30fps` | `480 frames` (dynamic via `calculateMetadata`) | Track 7 Tier 2 Illustrated Hybrid long-form composition (`IllustratedBeatStage`, `CurvedCalloutLabel`, `validate_clips.py` timeline contract). |
| `HybridLoreShort` | `1080x1920` @ `30fps` | `540 frames` (dynamic via `calculateMetadata`) | Track 7 Tier 2 Illustrated Hybrid vertical Short (`blurred_backdrop` / `full_bleed` framing, stroked kinetic captions, `LoreEndCardCTA`). |

---

## Prerequisites & Environment Setup

### Core Requirements
- **Python 3.14** (invoked via `py -3.14` on Windows)
  - **Core (`requirements-core.txt`):** `numpy>=2.0`, `scipy>=1.14`, `opencv-python>=4.10`, `matplotlib>=3.9`, `pillow>=10.0`, `faster-whisper>=1.1`
  - **Dev / QA (`requirements-dev.txt`):** `pytest>=8.0`, `pytest-cov>=5.0`, `ruff>=0.6` *(standard-library `unittest` runs with zero extra packages)*
- **Node.js 20+** and **npm** (Remotion 4.x workspace, `pipeline/copy_style.mjs`, `remotion-engine/render_anidoodle_bgm.mjs`)
- **FFmpeg & FFprobe** on `PATH` (e.g., `winget install --id Gyan.FFmpeg` — required for 48 kHz PCM decode/mux, EBU R128 loudness probing, contact sheets, and ProRes 4444 alpha encoding)

Install Python core requirements and Remotion packages:
```powershell
py -3.14 -m pip install -r requirements-core.txt
cd "D:\Github repo audits\anti-slop-studio\remotion-engine"
npm.cmd install
```

Verify toolchain health and TypeScript compilation:
```powershell
node pipeline/copy_style.mjs check
cd remotion-engine && npx.cmd tsc --noEmit
```

### Optional Local Extensions & Dependency Profiles
- **Optional GPU / Matte (`requirements-gpu.txt`):** `torch>=2.4`, `onnxruntime>=1.19`, `rembg>=2.0`, `mediapipe>=0.10`
- **Optional TTS Drivers (`requirements-tts.txt`):** `edge-tts>=7.0`, `sounddevice>=0.5`, `mutagen>=1.47`
- **`D:\tools\index-tts` (env `INDEX_TTS_DIR`):** Isolated `uv` environment for local unlimited emotional voice cloning with `IndexTTS-2.5`.
- **`H:\viral radar` (env `VIRAL_RADAR_DIR`):** Topic gap discovery (`last30days.py`), hook scoring (`hookscore.py`), and slop humanizer (`humanize.py` / `detect.py`).

### Feature Status: Wired vs. Optional

| Feature / Subsystem | Status | Wiring Details |
|---|---|---|
| YuNet EMA face tracking & quiet-quadrant cue layout | **Wired** | `run_pipeline.py` -> `analyze_talking_head.py` (`talkingHead.smoothEma`, `talkingHead.whisperModel`, `visualSystem.editorialPreset`, `motionAndArt.proceduralEngine`) |
| OpenShorts dual-speaker split layout | **Wired (Automatic)** | Auto-engaged by `analyze_talking_head.py` when two active speakers are confirmed |
| 2.5D behind-speaker alpha matte (`speaker_alpha.mov`) | **Wired (GrabCut)** | Enabled via `talkingHead.depthCutout: true` in `run_pipeline.py` -> `segment_speaker.py` (YuNet-seeded GrabCut) |
| 4-stem cinema audio mastering & EBU R128 loop | **Wired** | `run_pipeline.py` forwards `audio.deliveryPreset` (`youtube_longform`, `reels_shortform`, `broadcast_safe`), `targetLufs`, `truePeakLimit`, `musicDuckDb`, `sfxKit`, `beatSync`, `enableSfx`, `musicPath`, and validated timeline `--props` to `audio_master.py` |
| Huashu Anti-Slop Film Gate QA | **Wired** | `run_pipeline.py` -> `quality_gate.py` forwards `minFastMotionRatio`, `maxBlankRunSec`, `maxSlopBluePurpleShare` and records `qualityGateVerdict` in `pipeline_status.json` |
| Workbench live BGM audition & preflight checks | **Wired** | `studio_server.py` `/api/bgm/preview`, `/api/preflight/tsc`, `/api/preflight/tools`, `/api/config` |
| Felt-piano procedural fallback (`--cinematic-score`) | **Optional CLI Flag** | Pass `--cinematic-score` directly to `pipeline/audio_master.py` when no `--music` stem is supplied |
| GPU SAM 2.1 / `rembg` / `IndexTTS-2.5` / `viral-radar` | **Optional Extension** | Standalone scripts (`local_tts.py`, `prep_voiceover.py`) and optional `requirements-gpu.txt` / `requirements-tts.txt` |

### Audio Delivery Presets (`pipeline_config.json` & `audio_master.py`)

| Preset Name | Target Integrated Loudness | True Peak Ceiling | Typical Target |
|---|---|---|---|
| `reels_shortform` *(default)* | `-14.0 LUFS` | `-1.0 dBTP` | Vertical 9:16 Reels & Shorts |
| `youtube_longform` | `-14.0 LUFS` | `-1.0 dBTP` | 16:9 Essays & Documentaries |
| `broadcast_safe` | `-16.0 LUFS` | `-2.0 dBTP` | Conservative / Broadcast-safe headroom |
| `null` (Custom) | Uses `audio.targetLufs` | Uses `audio.truePeakLimit` | Custom loudness override |

---

## Step-by-Step Workflows & CLI Reference

### Workflow A — Talking-Head Editorial Reel End-to-End (`pipeline/run_pipeline.py`)
Runs 5 automated stages: `analyze_talking_head.py` -> optional `segment_speaker.py` -> `remotion-engine/render.mjs` -> `audio_master.py` -> `quality_gate.py`.

```powershell
py -3.14 pipeline/run_pipeline.py `
  --video "raw-footage/your_clip.mp4" `
  --config pipeline_config.json `
  --out output/my_editorial_reel
```

Supported flags:
- `--transcript <audio.json>`: Reuse pre-computed Whisper word-timestamp JSON.
- `--music <file|dir>`: Mix background music track aligned to sub-120 Hz kicks and ducked under speech.
- `--skip-render`: Emit `analysis_plan.json` and `remotion_props.json` without rendering video.
- `--stills-only`: Render only `style_still.jpg` review frame without full MP4 encode.

### Workflow B — 16:9 2.5D & Pure-Code Procedural Essay (`remotion-25d-video-essay` / `cinematic-motion-bg`)
1. Prepare and stitch act voiceover takes + extract Whisper word timestamps (`prepare_episode.py` / `prepare_doom_v3.py` pattern: trims only leading/trailing silence, adds lead-in/act gaps/outro, normalizes to `-14.0 LUFS / -1.0 dBTP`):
   ```powershell
   py -3.14 pipeline/prepare_doom_v3.py
   ```
2. Typecheck, inspect 6–8 targeted stills first (`visual-qa-director`), then encode full master inside `remotion-engine/`:
   ```powershell
   Push-Location remotion-engine
   npx.cmd tsc --noEmit
   npx.cmd remotion still src/index.ts SecretWarsEssay "..\output\qa\f150.png" --frame=150
   npx.cmd remotion render src/index.ts SecretWarsEssay "..\output\secret_wars\secret_wars_full.mp4" --codec=h264 --concurrency=4
   Pop-Location
   ```

### Workflow C — Hybrid 2.5D Illustrated Cutout Prep (`pipeline/cutout_doom_art.py`)
Converts raw white-background character plates (`assets/doom_v2_art_raw/`) into halo-free, flood-filled, color-defringed, 16px-padded RGBA PNG cutouts inside `remotion-engine/public/projects/doom_collector_v2/art/`:

```powershell
py -3.14 pipeline/cutout_doom_art.py
```

### Workflow D — Script Cleaning & Unlimited Local Emotional TTS
1. Strip `[SCENE]`, `[BROLL]`, `[SFX]`, `[3D]` directives and score/humanize dialogue:
   ```powershell
   py -3.14 pipeline/prep_voiceover.py --script script/vader_case_study_draft.md [--no-humanize]
   ```
2. Synthesize emotional `.wav` sections locally via `IndexTTS-2.5` (`[neutral]`, `[serious]`, `[mysterious]`, `[somber]`, `[quiet]`, `[warm]`, `[tense]`, `[intense]`, `[dark]`, `[pause]`, `[sigh]`):
   ```powershell
   # Parse emotion tags without GPU inference
   py -3.14 pipeline/local_tts.py --script script/vader_case_study_voiceover_v4.txt --dry-run

   # Synthesize act WAVs + FULL.wav from 3–15s reference clip
   py -3.14 pipeline/local_tts.py --script script/vader_case_study_voiceover_v4.txt --voice "assets/ref_voice.wav" --out assets/voiceover

   # Launch IndexTTS-2.5 Gradio WebUI
   py -3.14 pipeline/local_tts.py --webui
   ```

### Workflow E — Standalone Offline Anidoodle BGM Synthesizer (`remotion-engine/render_anidoodle_bgm.mjs`)
Bundles `src/anidoodle/music/offlineRender.ts` via `esbuild` and generates deterministic `48 kHz` 16-bit stereo PCM WAV stems without external APIs:

```powershell
node remotion-engine/render_anidoodle_bgm.mjs `
  --style cinematic `
  --duration 320 `
  --seed 42 `
  --out output/project/bgm.wav
# --style: cinematic | orchestral | ambient | chiptune
```
*(Also available: `node remotion-engine/render_nocturne.mjs [out.wav]` for physics-modeled acoustic D-minor documentary piano nocturnes.)*

### Workflow F — 4-Stem Cinema Audio Mastering (`pipeline/audio_master.py`)
Mixes Dialogue (`75 Hz` 4th-order Butterworth HPF), Environment Ambience (`0.4s` equal-power transitions), Action/Foley SFX cues (`cues.json`), and BGM (with SciPy STFT `300–3400 Hz` vocal presence detection, `380–2800 Hz` vocal-pocket EQ ducking, silence-before-impact cutouts, and iterative EBU R128 loudness normalization):

```powershell
py -3.14 pipeline/audio_master.py `
  --video output/project/video_remotion_raw.mp4 `
  --voice-source output/project/vo_master.wav `
  --cues output/project/cues.json `
  --props output/project/props.json `
  --music output/project/bgm.wav `
  --target-lufs -14.0 `
  --true-peak -1.0 `
  --out output/project/MASTER.mp4
# Replace --music with --cinematic-score to synthesize evolving felt-piano score
```

### Workflow G — Reference Video Study (`pipeline/copy_style.mjs`)
Dissect pacing, cuts, camera pushes, flashes, color palettes, and Remotion config directly from any local MP4 or YouTube URL (Remotion-only, zero Hyperframes):

```powershell
node pipeline/copy_style.mjs init my-ref-style
cd output/styles/my-ref-style
node ../../../pipeline/copy_style.mjs reference "<file-or-youtube-url>" --seconds 60
node ../../../pipeline/copy_style.mjs cuts
node ../../../pipeline/copy_style.mjs sheet --from 0 --to 12 --fps 2
node ../../../pipeline/copy_style.mjs frames --at 3.2,7.5
node ../../../pipeline/copy_style.mjs colors
node ../../../pipeline/copy_style.mjs review
node ../../../pipeline/copy_style.mjs emit-config --preset agency-paper --palette agency-cream --custom-palette
node ../../../pipeline/copy_style.mjs snap
```

### Workflow H — Analytical Review, Quality Gate & Remotion Studio
```powershell
# Multi-metric visual + audio + headroom review pack
py -3.14 pipeline/review_video.py --video output/project/MASTER.mp4 --out output/project/review.json

# Huashu Film Gate automated anti-slop pass/fail check
py -3.14 pipeline/quality_gate.py --video output/project/MASTER.mp4 --config pipeline_config.json --out output/project

# Launch Remotion Studio interactively (port 3005 avoids app port 3000 conflicts)
cd remotion-engine
npx.cmd remotion studio src/index.ts --port=3005
```

---

## Editorial Design Systems, Palettes & SFX Bank

### 5 Custom Editorial Systems (`remotion-engine/src/editorial/`)
1. `agency-paper` (`AgencyPaperCallout.tsx`) — Warm matte `#ECEBE6`, speech pill, curved red SVG arrow, blue pin selection box, `Caveat` ink margin note.
2. `cobalt-handle` (`CobaltHandleBlock.tsx`) — `#FAFAFA` paper + `#003EE5` Cobalt italic bar with architectural caliper handles.
3. `periwinkle-tape` (`PeriwinkleTapeBlock.tsx`) — `#EFEFEF` surface + `-1.8deg` skewed `#9D92FF` highlighter tape strips.
4. `aubergine-print` (`AubergineEditorialCard.tsx`) — Deep solid `#5B2A86` print Aubergine + warm Cream `#F3EAD8` monospace telemetry.
5. `focal-rec` (`TalkingHeadFocalType.tsx`) — 3-tier lockup with `#DDFB52` chartreuse emphasis + pulsing red REC dot placed outside eyes.

### 8 Matte Anti-Slop Palettes (`remotion-engine/src/theme/palettes.ts`)
- `agency-cream`, `aubergine-cream`, `cobalt-light`, `periwinkle-editorial`, `huashu-paper`, `huashu-poster`, `huashu-ink`, `huashu-bauhaus` (all extendable per project via `resolvePalette()`).

### 6 Anidoodle Procedural Canvases (`remotion-engine/src/anidoodle/`)
- `blueprint` (Cyanotype Blueprint CAD)
- `pocketWatch` (Ballpoint Biro Sketch)
- `moonPhases` (Chalkboard Teaching)
- `fox` (Cut-Paper Collage)
- `halftone` (Newsprint 45° AM Halftone)
- `scrapbook` (Archival Scrapbook)

### Categorized SFX Bank (`pipeline/sfx/`)
Indexed via `pipeline/sfx/manifest.json` (`CC0 1.0` OGG Vorbis 48 kHz + procedural/drop-in `cinematic/` WAV foley):
`ambience`, `cinematic`, `click`, `ding`, `glitch`, `impact`, `kit`, `pop`, `riser`, `tick`, `transition`, `typing`, `ui-blip`, `whoosh`.

---

## `pipeline_config.json` Schema Reference

Validated strictly by `studio_server.py` on `POST /api/config`:

```json
{
  "name": "Editorial Anti-Slop Default",
  "project": { "aspect": "9:16", "width": 1080, "height": 1920, "fps": 30 },
  "talkingHead": {
    "reframeMode": "single_track",
    "smoothEma": 0.18,
    "depthCutout": false,
    "cutoutBackend": "grabcut",
    "analyzeEmptySpace": true,
    "whisperModel": "base.en"
  },
  "visualSystem": {
    "editorialPreset": "agency-paper",
    "palette": "agency-cream",
    "antiSlopGuard": true,
    "useFilmGrain": true
  },
  "motionAndArt": {
    "proceduralEngine": "blueprint",
    "explainerGrammar": "vox-collage",
    "enableGsapScrub": true,
    "brollInsertDensity": "smart-beats"
  },
  "captions": {
    "style": "FOCAL_REC",
    "position": "lower-third",
    "showRecDot": true,
    "accentColor": "#DDFB52"
  },
  "audio": {
    "enableSfx": true,
    "sfxKit": "kit",
    "beatSync": true,
    "deliveryPreset": "reels_shortform",
    "deliveryPresets": {
      "youtube_longform": { "targetLufs": -14.0, "truePeakLimit": -1.0 },
      "reels_shortform": { "targetLufs": -14.0, "truePeakLimit": -1.0 },
      "broadcast_safe": { "targetLufs": -16.0, "truePeakLimit": -2.0 }
    },
    "targetLufs": -14.0,
    "truePeakLimit": -1.0,
    "musicDuckDb": -14,
    "musicPath": null
  },
  "qualityGate": {
    "enabled": true,
    "minFastMotionRatio": 0.035,
    "maxBlankRunSec": 0.3,
    "maxSlopBluePurpleShare": 0.3
  }
}
```

---

## Windows, Audio & QA Troubleshooting

1. **Faster-Whisper on Windows Python 3.14 without CUDA DLLs (`cublas64_12.dll`):**
   `WhisperModel(..., device="cuda")` may construct without raising and crash lazily during generator iteration. Always force CPU `int8` directly:
   ```python
   model = WhisperModel("base.en", device="cpu", compute_type="int8")
   ```
2. **Remotion Studio Port 3000 Conflict:**
   If another service occupies port `3000`, launch with `--port=3005`:
   `npx.cmd remotion studio src/index.ts --port=3005`.
3. **3D / WebGL Headless Rendering on Windows:**
   `render.mjs` defaults `chromiumOptions.gl` to `angle` (`--gl=angle`) for reliable Cinema 3D / Three.js rendering without crashing software GL contexts.
4. **Never Launch Long MP4 Renders Blind:**
   Always pass `npx.cmd tsc --noEmit` -> inspect 4–6 targeted stills via `remotion still` (or `--stills-only`) -> verify a short preview slice before full `--codec=h264 --concurrency=4` encodes.
5. **Prevent GitHub 100 MB Push Rejections:**
   `.gitignore` excludes `output/`, `assets/`, `remotion-engine/public/audio/`, `remotion-engine/public/projects/`, `.env*`, and large media binaries (`*.mp4`, `*.mov`, `*.wav`, `*.mp3`, `*.ogg`, `*.zip`). Always verify staged files stay source-only (`skill/`, `pipeline/`, `remotion-engine/src/`, `remotion-engine/.agents/skills/`, `README.md`, `studio_server.py`, `studio_picker.html`).
