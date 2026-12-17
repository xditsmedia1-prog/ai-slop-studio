# REPO_MAP — `anti-slop-studio` Full Inventory & Audit

Generated on `2026-12-11` on branch `main`. Excludes `node_modules/`, `.git/`, and `.venv*`.

## Summary Metrics (Before vs. After Non-Destructive Cleanup)

| Metric | Before Cleanup | Moved to `_cleanup_review/` | After Cleanup |
|---|---|---|---|
| **Total Tracked + Untracked Files (excl. `node_modules/`, `.git/`, `.venv*`, `_cleanup_review/`)** | 964 files | 50 files | 915 files |
| **Total Disk Size** | 7,226.71 MB (7.06 GB) | 2,620.74 MB (2.56 GB) | 4605.98 MB (4.50 GB) |
| **Audited Asset/Output Files (`assets/`, `remotion-engine/public/`, `output/`)** | 330 files | 50 files (2 `DUPLICATE` + 48 `ORPHAN / SCRATCH`) | 280 `ACTIVE` files |

---

## 1. Top-Level Folder Map

| Folder | File Count (Post-Cleanup) | Disk Size (MB) | Exact Role |
|---|---:|---:|---|
| `pipeline/` | 180 | 5.76 MB | Python & Node orchestration scripts (`run_pipeline.py`, `audio_master.py`, `validate_clips.py`, `export_secret_wars_srt.py`, `prepare_episode.py`, `sync_anubis_short.py`, `sync_doomsday_short.py`, `sync_ironman_short.py`, etc.), `lib/` helpers, YuNet ONNX model, and CC0/synth `sfx/` bank. |
| `remotion-engine/src/` | 127 | 2.42 MB | Remotion 4.x TypeScript/TSX source (`Root.tsx`, `compositions/`, `explainer25d/` incl. `puppets/noirMotionV2.tsx`, `DoomsdayRigs/Scenes/Thumb`, `IronManNoirRigs/Scenes/Thumb`, `editorial/`, `toon3d/`, `anidoodle/`, `components/`, `hooks/`, `theme/`, `test/` incl. `noirMotionV2.test.ts`). |
| `remotion-engine/public/` | 70 | 1354.37 MB | Runtime media served via Remotion `staticFile()` (`audio/`, `sfx/`, `projects/`, `fonts/`). |
| `remotion-engine/.agents/` | 255 | 0.84 MB | Official Remotion best-practices skill pack synced via `remotion-engine/skills-lock.json`. |
| `assets/` | 16 | 79.39 MB | CLI input audio only: voice-cloning reference (`ref_voice.wav`) and raw numbered VO takes (`voiceover_doom_v3/`, `voiceover_secret_wars/`). |
| `output/` | 194 | 3160.16 MB | Rendered masters, props JSONs, Whisper alignments, active QA stills (`anubis_short/qa/`, `qa_reports/`, `secret_wars/qa_split/`), `copy_style.mjs` reference studies (`styles/`), and `studio_bgm_previews/` (gitignored). |
| `docs/` | — | — | Canonical style specifications (`docs/styles/refined_comic_noir.md`, byte-for-byte mirror of `.agents/skills/refined-comic-noir/SKILL.md`). |
| `skill/` | 19 | 0.09 MB | Root skill library read by `studio_server.py` (`GET /api/workspace-info`); includes byte-identical mirrors of `.agents/skills/` (including `skill/refined-comic-noir/SKILL.md`). |
| `.agents/` | 9 | 0.04 MB | Native Antigravity subagent specs (`.agents/agents/*.md`) and authored skills (`.agents/skills/*/SKILL.md`, including `refined-comic-noir/SKILL.md`). |
| `tests/` | 19 | 0.26 MB | Python unit test suite (`tests/python/test_*.py`, including `test_sync_doomsday_short.py` and `test_sync_ironman_short.py`, via `unittest`). |
| `script/` | 2 | 0.01 MB | Voiceover narration text scripts (`doom_collector_voiceover_v1.txt`, `doom_vo_test.txt`). |
| `.github/` | 1 | 0.00 MB | GitHub Actions CI workflow (`ci.yml`) running Python and Remotion checks. |
| `brolls/` | 0 | 0.00 MB | Empty workspace directory reserved for B-roll video cutaways (gitignored). |
| `raw-footage/` | 0 | 0.00 MB | Empty workspace directory reserved for raw talking-head camera footage (gitignored). |
| `_cleanup_review/` *(gitignored)* | 50 | 2620.74 MB | Non-destructive quarantine preserving relative paths of 50 moved `DUPLICATE` & `ORPHAN / SCRATCH` files. |

---

## 2. Complete Composition Inventory (All 15 Compositions in `remotion-engine/src/Root.tsx`)

| # | Composition ID | Source File | Aspect Ratio & FPS | Sector | Exact Assets / Audio Loaded (`staticFile()` / Props) |
|---:|---|---|---|---|---|
| 1 | `MasterTalkingHead` | `remotion-engine/src/compositions/MasterTalkingHead.tsx` | `9:16` (`1080x1920`, dynamic) @ `30fps` | **Agency Talking-Head** | Driven by props (`output/test_reel/remotion_props.json`): `projects/test_reel/source.mp4`, optional `speakerAlphaSrc`, `cues[].brollSrc`, `audioSrc`, studio fonts (`fonts/*`). |
| 2 | `StyleShowcase` | `remotion-engine/src/compositions/StyleShowcase.tsx` | `1920x1600` (`6:5`) @ `30fps` | **Agency Talking-Head** *(Style Sheet)* | Zero external audio/video; loads studio fonts (`fonts/*`) and renders the 5 editorial typography systems + Anidoodle `blueprint` preview. |
| 3 | `DoomCollectorEssay` | `remotion-engine/src/compositions/DoomCollectorEssay.tsx` | `16:9` (`1920x1080`) @ `30fps` | **Faceless Animation** *(Cinema 3D)* | Default `audioSrc`: `projects/doom_collector/doom_vo_master.wav`, studio fonts (`fonts/*`), Three.js procedural `DoomEnvironments` + `DoomRig`. |
| 4 | `Doom25DProof` | `remotion-engine/src/compositions/Doom25DProof.tsx` | `16:9` (`1920x1080`) @ `30fps` | **Faceless Animation** *(2.5D Matte)* | Default `audioSrc`: `projects/doom_collector/cold_open.wav`; pure-code SVG `Camera25DStage` + `CartoonRigs25D`. |
| 5 | `Doom25DEssay` | `remotion-engine/src/compositions/Doom25DEssay.tsx` | `16:9` (`1920x1080`) @ `30fps` | **Faceless Animation** *(2.5D Matte)* | Default `audioSrc`: `projects/doom_collector/doom_25d_master.wav`; `bgmSrc`: `projects/doom_collector/doom_bgm_bed.wav`; `sfx/{click,impact,pop,riser,tick,whoosh}.ogg`. |
| 6 | `Doom25DEssayV2` | `remotion-engine/src/compositions/Doom25DEssayV2.tsx` | `16:9` (`1920x1080`) @ `30fps` | **Faceless Animation** *(2.5D Matte)* | Hardcoded `staticFile()`: `projects/doom_collector_v2/doom_v2_master.wav`, `projects/doom_collector_v2/doom_v2_bgm.wav`. |
| 7 | `DoomPoc10s` | `remotion-engine/src/compositions/DoomPoc10s.tsx` | `16:9` (`1920x1080`) @ `30fps` | **Faceless Animation** *(Hybrid Parallax PoC)* | `projects/doom_collector_v2/doom_v2_master.wav`, `projects/doom_collector_v2/doom_v2_bgm.wav`, studio fonts (`fonts/*`); references `projects/doom_collector_v2/art/{bg_bunker,char_hulk_cutout,char_doom_cutout}.png` *(not currently generated on disk)*. |
| 8 | `SecretWarsEssay` | `remotion-engine/src/compositions/SecretWarsEssay.tsx` | `16:9` (`1920x1080`) @ `30fps` | **Faceless Animation** *(Pure-Code Comic)* | `audio/secret_wars/secret_wars_master_vo.wav`, `audio/secret_wars/secret_wars_bgm.wav`, and 20 SFX cues under `audio/secret_wars/sfx/{cinematic,glitch,impact,riser,transition,whoosh}/*` (`timelineData.ts`). |
| 9 | `SecretWarsPart1` | `remotion-engine/src/compositions/SecretWarsPart1.tsx` | `16:9` (`1920x1080`) @ `30fps` | **Faceless Animation** *(Pure-Code Comic)* | `audio/secret_wars/secret_wars_part1_vo.wav`, `audio/secret_wars/secret_wars_part1_bgm.wav`, plus `PART1_SFX_CUES` from `audio/secret_wars/sfx/**` (`timelineData.ts`). |
| 10 | `SecretWarsPart2` | `remotion-engine/src/compositions/SecretWarsPart2.tsx` | `16:9` (`1920x1080`) @ `30fps` | **Faceless Animation** *(Pure-Code Comic)* | `audio/secret_wars/secret_wars_part2_vo.wav`, `audio/secret_wars/secret_wars_part2_bgm.wav`, plus `PART2_SFX_CUES` from `audio/secret_wars/sfx/**` (`timelineData.ts`). |
| 11 | `LoreFramed16x9Short` | `remotion-engine/src/compositions/LoreFramed16x9Short.tsx` | `9:16` (`1080x1920`) @ `30fps` | **Faceless Animation** *(Lore Short Funnel)* | Default `bgmSrc`: `audio/secret_wars/secret_wars_part1_bgm.wav`; rewind SFX `audio/secret_wars/sfx/riser/fs-174363-rewind.ogg`; optional `videoSrc` prop; studio fonts (`fonts/*`). |
| 12 | `LoreFullVerticalShort` | `remotion-engine/src/compositions/LoreFullVerticalShort.tsx` | `9:16` (`1080x1920`) @ `30fps` | **Faceless Animation** *(Full-Bleed Short)* | Default `bgmSrc`: `audio/secret_wars/secret_wars_part1_bgm.wav`; studio fonts (`fonts/*`); zero external PNGs. |
| 13 | `HybridLoreEpisode` | `remotion-engine/src/compositions/HybridLoreEpisode.tsx` | `16:9` (`1920x1080`) @ `30fps` | **Faceless Animation** *(Track 7 Hybrid)* | Schema-driven `audioSrc`, `bgmSrc`, and `shots[].src` via `resolveMediaSrc()` (defaults use procedural `IllustratedBeatStage` fallback scenes with zero external media required); studio fonts (`fonts/*`). |
| 14 | `HybridLoreShort` | `remotion-engine/src/compositions/HybridLoreShort.tsx` | `9:16` (`1080x1920`) @ `30fps` | **Faceless Animation** *(Track 7 Hybrid)* | Schema-driven `audioSrc`, `bgmSrc`, and `shots[].src` via `resolveMediaSrc()` (defaults use procedural `IllustratedBeatStage` fallback scenes); studio fonts (`fonts/*`). |
| 15 | `AnubisVerticalShort` | `remotion-engine/src/compositions/AnubisVerticalShort.tsx` | `9:16` (`1080x1920`) @ `30fps` | **Faceless Animation** *(Flat-Vector Puppet)* | Props (`output/anubis_short/anubis_props.json`): `audio/anubis/anubis_vo_master.wav`, `audio/anubis/anubis_bgm.wav`, 8 SFX files in `audio/anubis/sfx/*`, studio fonts (`fonts/*`); pure-code SVG rigs (`explainer25d/puppets/`). |

### 2.1 Track 4 — Refined Cinematic / Grounded Comic-Noir (`refined-comic-noir`, Strictly Isolated from `flat-vector-puppet-studio`)

Pure-code SVG + TypeScript/Remotion track for serious movie/lore Reels & Shorts, backed by `remotion-engine/src/explainer25d/puppets/noirMotionV2.tsx`, `remotion-engine/src/test/noirMotionV2.test.ts`, and `.agents/skills/refined-comic-noir/SKILL.md` (mirrored to `skill/refined-comic-noir/SKILL.md` and `docs/styles/refined_comic_noir.md`):

| Composition ID | Source File | Aspect Ratio & FPS | Companion Rigs / Scenes / Thumbs | Pipeline Sync & Tests |
|---|---|---|---|---|
| `DoomsdaySecretsVerticalShort` | `remotion-engine/src/compositions/DoomsdayVerticalShort.tsx` | `9:16` (`1080x1920`) @ `30fps` | `DoomsdayRigs.tsx`, `DoomsdayScenes.tsx`, `DoomsdayThumb.tsx` | `pipeline/sync_doomsday_short.py`, `tests/python/test_sync_doomsday_short.py` |
| `DoomsdaySecretsThumb` | `remotion-engine/src/explainer25d/puppets/DoomsdayThumb.tsx` | `16:9` (`1920x1080`, `1f`) @ `30fps` | Companion 16:9 thumbnail for `DoomsdaySecretsVerticalShort` | `remotion-engine/src/test/doomsdayShort.test.ts` |
| `DoomsdaySecretsCoverVertical` | `remotion-engine/src/explainer25d/puppets/DoomsdayThumb.tsx` | `9:16` (`1080x1920`, `1f`) @ `30fps` | Companion 9:16 vertical cover for `DoomsdaySecretsVerticalShort` | `remotion-engine/src/test/doomsdayShort.test.ts` |
| `IronManStarkSolutionsVerticalShort` | `remotion-engine/src/compositions/IronManVerticalShort.tsx` | `9:16` (`1080x1920`) @ `30fps` | `IronManNoirRigs.tsx`, `IronManNoirScenes.tsx`, `IronManThumb.tsx` | `pipeline/sync_ironman_short.py`, `tests/python/test_sync_ironman_short.py` |
| `IronManStarkSolutionsThumb` | `remotion-engine/src/explainer25d/puppets/IronManThumb.tsx` | `16:9` (`1920x1080`, `1f`) @ `30fps` | Companion 16:9 thumbnail for `IronManStarkSolutionsVerticalShort` | `remotion-engine/src/test/ironManShort.test.ts` |
| `IronManStarkSolutionsCoverVertical` | `remotion-engine/src/explainer25d/puppets/IronManThumb.tsx` | `9:16` (`1080x1920`, `1f`) @ `30fps` | Companion 9:16 vertical cover for `IronManStarkSolutionsVerticalShort` | `remotion-engine/src/test/ironManShort.test.ts` |

---

## 3. Asset & Audio Location Audit

Every file under root `assets/`, `remotion-engine/public/` (`assets/`, `audio/`, `sfx/`, `projects/`, `fonts/`), and `output/` (330 files total pre-cleanup) cross-checked against `.ts`, `.tsx`, `.py`, `.json`, `.html`, `.md`, and `.mjs` sources.

> **Note on `remotion-engine/public/assets/`:** Directory does not currently exist on disk (`0` files). Per the Canonical Folder Contract, future per-project visual assets loaded by `staticFile()` belong in `remotion-engine/public/assets/<project>/`.

### 3.1 Root `assets/` (CLI Inputs Only — Never Loaded by `staticFile()`) (16 files)

| File Path | Size (MB) | SHA-256 | Status | Cross-Reference / Notes |
|---|---:|---|---|---|
| `assets/ref_voice.wav` | 1.831 | `18eeb3d675ec` | `ACTIVE` | Refs: `README.md`, `pipeline/local_tts.py`, `skill/remotion-25d-video-essay/references/qa-and-audio-pipeline.md`, `studio_picker.html` |
| `assets/voiceover_doom_v3/01_cold_open.wav` | 2.320 | `ee1740aac250` | `ACTIVE` | Refs: `pipeline/prepare_doom_v3.py` |
| `assets/voiceover_doom_v3/02_act_1.wav` | 2.968 | `a6e3a4307f77` | `ACTIVE` | Refs: `pipeline/prepare_doom_v3.py` |
| `assets/voiceover_doom_v3/03_act_2.wav` | 3.906 | `5fa80a0c5ef6` | `ACTIVE` | Refs: `pipeline/prepare_doom_v3.py` |
| `assets/voiceover_doom_v3/04_act_3.wav` | 2.298 | `c53e7a33dc0a` | `ACTIVE` | Refs: `pipeline/prepare_doom_v3.py` |
| `assets/voiceover_doom_v3/05_act_4.wav` | 3.100 | `22d6e7ba0538` | `ACTIVE` | Refs: `pipeline/prepare_doom_v3.py` |
| `assets/voiceover_secret_wars/00_cold_open.wav` | 3.329 | `242a08864fdc` | `ACTIVE` | Refs: `pipeline/prepare_episode.py`, `remotion-engine/src/explainer25d/secretWarsAlignment.json` |
| `assets/voiceover_secret_wars/01_act_1.wav` | 6.877 | `495d3ad76737` | `ACTIVE` | Refs: `pipeline/prepare_episode.py`, `remotion-engine/src/explainer25d/secretWarsAlignment.json` |
| `assets/voiceover_secret_wars/02_act_2.wav` | 7.629 | `9c51d588f093` | `ACTIVE` | Refs: `pipeline/prepare_episode.py`, `remotion-engine/src/explainer25d/secretWarsAlignment.json` |
| `assets/voiceover_secret_wars/03_act_3.wav` | 8.664 | `6f37ecb7b156` | `ACTIVE` | Refs: `pipeline/prepare_episode.py`, `remotion-engine/src/explainer25d/secretWarsAlignment.json` |
| `assets/voiceover_secret_wars/04_act_4.wav` | 6.004 | `3ce81320b6ac` | `ACTIVE` | Refs: `pipeline/prepare_episode.py`, `remotion-engine/src/explainer25d/secretWarsAlignment.json` |
| `assets/voiceover_secret_wars/05_act_5.wav` | 5.094 | `37f0417f0459` | `ACTIVE` | Refs: `pipeline/prepare_episode.py`, `remotion-engine/src/explainer25d/secretWarsAlignment.json` |
| `assets/voiceover_secret_wars/06_act_6.wav` | 5.836 | `4f39b8180964` | `ACTIVE` | Refs: `pipeline/prepare_episode.py`, `remotion-engine/src/explainer25d/secretWarsAlignment.json` |
| `assets/voiceover_secret_wars/07_act_7.wav` | 6.319 | `72b8b2f8525a` | `ACTIVE` | Refs: `pipeline/prepare_episode.py`, `remotion-engine/src/explainer25d/secretWarsAlignment.json` |
| `assets/voiceover_secret_wars/08_act_8.wav` | 8.209 | `db8422e9f977` | `ACTIVE` | Refs: `pipeline/prepare_episode.py`, `remotion-engine/src/explainer25d/secretWarsAlignment.json` |
| `assets/voiceover_secret_wars/09_finale.wav` | 5.004 | `f12fa037fbed` | `ACTIVE` | Refs: `pipeline/prepare_episode.py`, `remotion-engine/src/explainer25d/secretWarsAlignment.json` |

### 3.2 `remotion-engine/public/audio/` (Runtime Narration, BGM & Project SFX) (37 files)

| File Path | Size (MB) | SHA-256 | Status | Cross-Reference / Notes |
|---|---:|---|---|---|
| `remotion-engine/public/audio/anubis/anubis_bgm.wav` | 7.849 | `0c3543297f5e` | `ACTIVE` | Refs: `output/anubis_short/anubis_props.json`, `pipeline/sync_anubis_short.py`, `remotion-engine/src/test/anubisShort.test.ts` |
| `remotion-engine/public/audio/anubis/anubis_vo.wav` | 1.721 | `c9f8f7c63738` | `ACTIVE` | Refs: `pipeline/sync_anubis_short.py`, `remotion-engine/src/test/anubisShort.test.ts` |
| `remotion-engine/public/audio/anubis/anubis_vo_master.wav` | 6.931 | `cc6956fcdea6` | `ACTIVE` | Refs: `output/anubis_short/anubis_props.json`, `pipeline/sync_anubis_short.py` |
| `remotion-engine/public/audio/anubis/sfx/_synth_act_chime_warm.wav` | 0.403 | `d9adc5388202` | `ACTIVE` | Refs: `output/anubis_short/anubis_props.json`, `output/secret_wars/audio_catalog.json`, `pipeline/sync_anubis_short.py`, `remotion-engine/src/compositions/secretWars/timelineData.ts`; shares SHA-256 with `remotion-engine/public/audio/secret_wars/sfx/cinematic/_synth_act_chime_warm.wav` |
| `remotion-engine/public/audio/anubis/sfx/_synth_iron_clank.wav` | 0.082 | `fd270a94ef90` | `ACTIVE` | Refs: `output/anubis_short/anubis_props.json`, `output/secret_wars/audio_catalog.json`, `pipeline/sync_anubis_short.py`, `remotion-engine/src/compositions/secretWars/timelineData.ts`; shares SHA-256 with `remotion-engine/public/audio/secret_wars/sfx/cinematic/_synth_iron_clank.wav` |
| `remotion-engine/public/audio/anubis/sfx/fs-177242-cinematic-impact.ogg` | 0.053 | `374f5c6c5499` | `ACTIVE` | Refs: `output/anubis_short/anubis_props.json`, `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `pipeline/sync_anubis_short.py` (+2 more); shares SHA-256 with `remotion-engine/public/audio/secret_wars/sfx/impact/fs-177242-cinematic-impact.ogg` |
| `remotion-engine/public/audio/anubis/sfx/fs-222517-dramatic-hit.ogg` | 0.031 | `83e7e5223d34` | `ACTIVE` | Refs: `output/anubis_short/anubis_props.json`, `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `pipeline/sync_anubis_short.py` (+1 more); shares SHA-256 with `remotion-engine/public/audio/secret_wars/sfx/impact/fs-222517-dramatic-hit.ogg` |
| `remotion-engine/public/audio/anubis/sfx/fs-264777-swoosh.ogg` | 0.034 | `66a856a61cf6` | `ACTIVE` | Refs: `output/anubis_short/anubis_props.json`, `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `pipeline/sync_anubis_short.py` (+1 more); shares SHA-256 with `remotion-engine/public/audio/secret_wars/sfx/whoosh/fs-264777-swoosh.ogg` |
| `remotion-engine/public/audio/anubis/sfx/kenney-impact-impactpunch-heavy-000.ogg` | 0.008 | `0e29a484700c` | `ACTIVE` | Refs: `output/anubis_short/anubis_props.json`, `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `pipeline/sync_anubis_short.py` (+1 more); shares SHA-256 with `remotion-engine/public/audio/secret_wars/sfx/impact/kenney-impact-impactpunch-heavy-000.ogg` |
| `remotion-engine/public/audio/anubis/sfx/kenney-interface-glass-001.ogg` | 0.005 | `7bf0c217bea6` | `ACTIVE` | Refs: `output/anubis_short/anubis_props.json`, `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `pipeline/sync_anubis_short.py` |
| `remotion-engine/public/audio/anubis/sfx/kenney-sci-lowfrequency-explosion-000.ogg` | 0.013 | `3aac38610c1b` | `ACTIVE` | Refs: `output/anubis_short/anubis_props.json`, `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `pipeline/sync_anubis_short.py` (+1 more); shares SHA-256 with `remotion-engine/public/audio/secret_wars/sfx/impact/kenney-sci-lowfrequency-explosion-000.ogg` |
| `remotion-engine/public/audio/secret_wars/secret_wars_bgm.wav` | 253.601 | `7efab2f7a572` | `ACTIVE` | Refs: `pipeline/split_secret_wars_parts.py`, `remotion-engine/src/compositions/SecretWarsEssay.tsx` |
| `remotion-engine/public/audio/secret_wars/secret_wars_master_vo.wav` | 253.127 | `738520e78228` | `ACTIVE` | Refs: `output/secret_wars/whisper_alignment.json`, `pipeline/split_secret_wars_parts.py`, `remotion-engine/src/compositions/SecretWarsEssay.tsx`, `remotion-engine/src/explainer25d/secretWarsAlignment.json`; identical copy in `output/secret_wars/secret_wars_master_vo.wav` (moved) |
| `remotion-engine/public/audio/secret_wars/secret_wars_part1_bgm.wav` | 142.822 | `1edc7777df86` | `ACTIVE` | Refs: `pipeline/split_secret_wars_parts.py`, `remotion-engine/src/compositions/LoreFramed16x9Short.tsx`, `remotion-engine/src/compositions/LoreFullVerticalShort.tsx`, `remotion-engine/src/compositions/SecretWarsPart1.tsx` |
| `remotion-engine/public/audio/secret_wars/secret_wars_part1_vo.wav` | 142.578 | `06e08fdfbb3d` | `ACTIVE` | Refs: `pipeline/split_secret_wars_parts.py`, `remotion-engine/src/compositions/SecretWarsPart1.tsx` |
| `remotion-engine/public/audio/secret_wars/secret_wars_part2_bgm.wav` | 108.765 | `912f19b470b2` | `ACTIVE` | Refs: `pipeline/split_secret_wars_parts.py`, `remotion-engine/src/compositions/SecretWarsPart2.tsx` |
| `remotion-engine/public/audio/secret_wars/secret_wars_part2_vo.wav` | 108.399 | `42bdfa14454b` | `ACTIVE` | Refs: `pipeline/split_secret_wars_parts.py`, `remotion-engine/src/compositions/SecretWarsPart2.tsx` |
| `remotion-engine/public/audio/secret_wars/sfx/cinematic/_synth_act_chime_warm.wav` | 0.403 | `d9adc5388202` | `ACTIVE` | Refs: `output/anubis_short/anubis_props.json`, `output/secret_wars/audio_catalog.json`, `pipeline/sync_anubis_short.py`, `remotion-engine/src/compositions/secretWars/timelineData.ts`; shares SHA-256 with `remotion-engine/public/audio/anubis/sfx/_synth_act_chime_warm.wav` |
| `remotion-engine/public/audio/secret_wars/sfx/cinematic/_synth_act_swell_dark.wav` | 0.330 | `3fe8653ecf1f` | `ACTIVE` | Refs: `output/secret_wars/audio_catalog.json`, `remotion-engine/src/compositions/secretWars/timelineData.ts` |
| `remotion-engine/public/audio/secret_wars/sfx/cinematic/_synth_bomb_tick.wav` | 0.082 | `478e90f29e7d` | `ACTIVE` | Refs: `output/secret_wars/audio_catalog.json`, `remotion-engine/src/compositions/secretWars/timelineData.ts` |
| `remotion-engine/public/audio/secret_wars/sfx/cinematic/_synth_force_lightning.wav` | 0.220 | `e4e2c976fddb` | `ACTIVE` | Refs: `output/secret_wars/audio_catalog.json`, `remotion-engine/src/compositions/secretWars/timelineData.ts` |
| `remotion-engine/public/audio/secret_wars/sfx/cinematic/_synth_heartbeat_thump.wav` | 0.147 | `e38340f222ff` | `ACTIVE` | Refs: `output/secret_wars/audio_catalog.json`, `remotion-engine/src/compositions/secretWars/timelineData.ts` |
| `remotion-engine/public/audio/secret_wars/sfx/cinematic/_synth_iron_clank.wav` | 0.082 | `fd270a94ef90` | `ACTIVE` | Refs: `output/anubis_short/anubis_props.json`, `output/secret_wars/audio_catalog.json`, `pipeline/sync_anubis_short.py`, `remotion-engine/src/compositions/secretWars/timelineData.ts`; shares SHA-256 with `remotion-engine/public/audio/anubis/sfx/_synth_iron_clank.wav` |
| `remotion-engine/public/audio/secret_wars/sfx/cinematic/_synth_mask_seal.wav` | 0.165 | `6eaa91f0d379` | `ACTIVE` | Refs: `output/secret_wars/audio_catalog.json`, `remotion-engine/src/compositions/secretWars/timelineData.ts` |
| `remotion-engine/public/audio/secret_wars/sfx/glitch/kenney-interface-glitch-002.ogg` | 0.004 | `5b68a27d455b` | `ACTIVE` | Refs: `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `remotion-engine/src/compositions/secretWars/timelineData.ts` |
| `remotion-engine/public/audio/secret_wars/sfx/impact/fs-177242-cinematic-impact.ogg` | 0.053 | `374f5c6c5499` | `ACTIVE` | Refs: `output/anubis_short/anubis_props.json`, `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `pipeline/sync_anubis_short.py` (+2 more); shares SHA-256 with `remotion-engine/public/audio/anubis/sfx/fs-177242-cinematic-impact.ogg` |
| `remotion-engine/public/audio/secret_wars/sfx/impact/fs-222517-dramatic-hit.ogg` | 0.031 | `83e7e5223d34` | `ACTIVE` | Refs: `output/anubis_short/anubis_props.json`, `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `pipeline/sync_anubis_short.py` (+1 more); shares SHA-256 with `remotion-engine/public/audio/anubis/sfx/fs-222517-dramatic-hit.ogg` |
| `remotion-engine/public/audio/secret_wars/sfx/impact/fs-347561-micheal-bay-hit.ogg` | 0.051 | `be7e7f75970a` | `ACTIVE` | Refs: `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `remotion-engine/src/compositions/secretWars/timelineData.ts` |
| `remotion-engine/public/audio/secret_wars/sfx/impact/kenney-impact-impactpunch-heavy-000.ogg` | 0.008 | `0e29a484700c` | `ACTIVE` | Refs: `output/anubis_short/anubis_props.json`, `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `pipeline/sync_anubis_short.py` (+1 more); shares SHA-256 with `remotion-engine/public/audio/anubis/sfx/kenney-impact-impactpunch-heavy-000.ogg` |
| `remotion-engine/public/audio/secret_wars/sfx/impact/kenney-sci-lowfrequency-explosion-000.ogg` | 0.013 | `3aac38610c1b` | `ACTIVE` | Refs: `output/anubis_short/anubis_props.json`, `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `pipeline/sync_anubis_short.py` (+1 more); shares SHA-256 with `remotion-engine/public/audio/anubis/sfx/kenney-sci-lowfrequency-explosion-000.ogg` |
| `remotion-engine/public/audio/secret_wars/sfx/riser/fs-174363-rewind.ogg` | 0.086 | `d70d273421db` | `ACTIVE` | Refs: `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `remotion-engine/src/compositions/LoreFramed16x9Short.tsx`, `remotion-engine/src/compositions/secretWars/timelineData.ts` |
| `remotion-engine/public/audio/secret_wars/sfx/riser/fs-396161-scary-hits-risers-001.ogg` | 0.086 | `b771fed01012` | `ACTIVE` | Refs: `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `remotion-engine/src/compositions/secretWars/timelineData.ts` |
| `remotion-engine/public/audio/secret_wars/sfx/riser/fs-464250-echo-chromatic-riser-wav.ogg` | 0.087 | `58212f609ad7` | `ACTIVE` | Refs: `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `remotion-engine/src/compositions/secretWars/timelineData.ts` |
| `remotion-engine/public/audio/secret_wars/sfx/riser/fs-685256-riser-sound-effect-short-wav.ogg` | 0.031 | `405d8d18c8f7` | `ACTIVE` | Refs: `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `remotion-engine/src/compositions/secretWars/timelineData.ts` |
| `remotion-engine/public/audio/secret_wars/sfx/transition/fs-683096-woosh.ogg` | 0.021 | `4c421d54f821` | `ACTIVE` | Refs: `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `remotion-engine/src/compositions/secretWars/timelineData.ts` |
| `remotion-engine/public/audio/secret_wars/sfx/transition/fs-856168-cyberpunk-glitch-hologram-tran.ogg` | 0.036 | `7d1259974df6` | `ACTIVE` | Refs: `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `remotion-engine/src/compositions/secretWars/timelineData.ts` |
| `remotion-engine/public/audio/secret_wars/sfx/whoosh/fs-264777-swoosh.ogg` | 0.034 | `66a856a61cf6` | `ACTIVE` | Refs: `output/anubis_short/anubis_props.json`, `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `pipeline/sync_anubis_short.py` (+1 more); shares SHA-256 with `remotion-engine/public/audio/anubis/sfx/fs-264777-swoosh.ogg` |

### 3.3 `remotion-engine/public/sfx/` (Shared Runtime SFX Kit) (6 files)

| File Path | Size (MB) | SHA-256 | Status | Cross-Reference / Notes |
|---|---:|---|---|---|
| `remotion-engine/public/sfx/click.ogg` | 0.006 | `092c399d65c1` | `ACTIVE` | Refs: `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `remotion-engine/src/compositions/Doom25DEssay.tsx`, `studio_picker.html` |
| `remotion-engine/public/sfx/impact.ogg` | 0.005 | `122c88861ce3` | `ACTIVE` | Refs: `output/anubis_short/anubis_props.json`, `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `pipeline/sync_anubis_short.py` (+4 more) |
| `remotion-engine/public/sfx/pop.ogg` | 0.005 | `aaccb740ee19` | `ACTIVE` | Refs: `output/secret_wars/audio_catalog.json`, `output/test_reel/audio_report.json`, `pipeline/sfx/manifest.json`, `remotion-engine/src/compositions/Doom25DEssay.tsx` (+1 more) |
| `remotion-engine/public/sfx/riser.ogg` | 0.016 | `22fb67a53f83` | `ACTIVE` | Refs: `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `remotion-engine/src/compositions/Doom25DEssay.tsx`, `studio_picker.html` |
| `remotion-engine/public/sfx/tick.ogg` | 0.004 | `7f832454b8a4` | `ACTIVE` | Refs: `output/secret_wars/audio_catalog.json`, `pipeline/sfx/manifest.json`, `remotion-engine/src/compositions/Doom25DEssay.tsx`, `studio_picker.html` |
| `remotion-engine/public/sfx/whoosh.ogg` | 0.010 | `1a9e70216410` | `ACTIVE` | Refs: `output/secret_wars/audio_catalog.json`, `output/test_reel/audio_report.json`, `pipeline/sfx/manifest.json`, `remotion-engine/src/compositions/Doom25DEssay.tsx` (+1 more) |

### 3.4 `remotion-engine/public/projects/` (Legacy Project Runtime Audio & Video) (8 files)

| File Path | Size (MB) | SHA-256 | Status | Cross-Reference / Notes |
|---|---:|---|---|---|
| `remotion-engine/public/projects/doom_collector/cold_open.wav` | 2.816 | `46f27960b72a` | `ACTIVE` | Refs: `README.md`, `output/secret_wars/whisper_alignment.json`, `remotion-engine/src/Root.tsx`, `remotion-engine/src/compositions/Doom25DProof.tsx` (+1 more) |
| `remotion-engine/public/projects/doom_collector/cold_open_tight.wav` | 5.798 | `2a251f853d32` | `ORPHAN / SCRATCH` *(moved)* | Unreferenced scratch WAV in public/projects/doom_collector/; not loaded by staticFile() |
| `remotion-engine/public/projects/doom_collector/doom_25d_master.wav` | 76.092 | `0b09887a12e0` | `ACTIVE` | Refs: `remotion-engine/src/Root.tsx`, `remotion-engine/src/compositions/Doom25DEssay.tsx` |
| `remotion-engine/public/projects/doom_collector/doom_bgm_bed.wav` | 76.172 | `6f699adff86b` | `ACTIVE` | Refs: `output/secret_wars/audio_catalog.json`, `remotion-engine/src/Root.tsx`, `remotion-engine/src/compositions/Doom25DEssay.tsx` |
| `remotion-engine/public/projects/doom_collector/doom_vo_master.wav` | 39.323 | `6cb0bdba6837` | `ACTIVE` | Refs: `remotion-engine/src/compositions/DoomCollectorEssay.tsx` |
| `remotion-engine/public/projects/doom_collector_v2/doom_v2_bgm.wav` | 59.509 | `68f4ceac54ae` | `ACTIVE` | Refs: `output/secret_wars/audio_catalog.json`, `remotion-engine/src/Root.tsx`, `remotion-engine/src/compositions/Doom25DEssayV2.tsx`, `remotion-engine/src/compositions/DoomPoc10s.tsx` |
| `remotion-engine/public/projects/doom_collector_v2/doom_v2_master.wav` | 59.227 | `a6dbc3ceb25a` | `ACTIVE` | Refs: `pipeline/prepare_doom_v3.py`, `remotion-engine/src/Root.tsx`, `remotion-engine/src/compositions/Doom25DEssayV2.tsx`, `remotion-engine/src/compositions/DoomPoc10s.tsx` |
| `remotion-engine/public/projects/test_reel/source.mp4` | 9.193 | `7dbc45aa02a5` | `ACTIVE` | Refs: `output/test_reel/analysis_plan.json`, `output/test_reel/remotion_props.json`; identical copy in `output/test_10s_source.mp4` (moved) |

### 3.5 `remotion-engine/public/fonts/` (Studio Webfonts & Licenses) (20 files)

| File Path | Size (MB) | SHA-256 | Status | Cross-Reference / Notes |
|---|---:|---|---|---|
| `remotion-engine/public/fonts/AbrilFatface-Regular.ttf` | 0.064 | `5971d4a3758a` | `ACTIVE` | Refs: `remotion-engine/public/fonts/ (bundled font/license asset)` |
| `remotion-engine/public/fonts/Anton-Regular.ttf` | 0.163 | `a4ba3a92350e` | `ACTIVE` | Refs: `remotion-engine/src/theme/palettes.ts`, `studio_picker.html` |
| `remotion-engine/public/fonts/ArchivoBlack-Regular.ttf` | 0.045 | `9c72fc8fe10a` | `ACTIVE` | Refs: `remotion-engine/src/theme/palettes.ts` |
| `remotion-engine/public/fonts/Caveat.ttf` | 0.385 | `0bdb6b660482` | `ACTIVE` | Refs: `remotion-engine/src/theme/palettes.ts`, `studio_picker.html` |
| `remotion-engine/public/fonts/Geist-Variable.woff2` | 0.066 | `a369fcf5628e` | `ACTIVE` | Refs: `remotion-engine/public/fonts/ (bundled font/license asset)` |
| `remotion-engine/public/fonts/GeistMono-Medium.woff2` | 0.049 | `85b99e603f84` | `ACTIVE` | Refs: `remotion-engine/src/theme/palettes.ts` |
| `remotion-engine/public/fonts/InstrumentSans-Bold.ttf` | 0.065 | `444f85bf1c4b` | `ACTIVE` | Refs: `remotion-engine/public/fonts/PROVENANCE.md`, `remotion-engine/src/theme/palettes.ts` |
| `remotion-engine/public/fonts/InstrumentSans-OFL.txt` | 0.004 | `6c98bea402c5` | `ACTIVE` | Refs: `remotion-engine/public/fonts/PROVENANCE.md` |
| `remotion-engine/public/fonts/InstrumentSans-Regular.ttf` | 0.065 | `a22cb26e48fd` | `ACTIVE` | Refs: `remotion-engine/public/fonts/PROVENANCE.md`, `remotion-engine/src/theme/palettes.ts` |
| `remotion-engine/public/fonts/Inter.ttf` | 0.836 | `29160a80ff49` | `ACTIVE` | Refs: `remotion-engine/src/theme/palettes.ts`, `studio_picker.html` |
| `remotion-engine/public/fonts/JetBrainsMono.ttf` | 0.179 | `48715a42ec24` | `ACTIVE` | Refs: `remotion-engine/src/theme/palettes.ts`, `studio_picker.html` |
| `remotion-engine/public/fonts/Lora-Bold.ttf` | 0.128 | `7d74015e950c` | `ACTIVE` | Refs: `remotion-engine/public/fonts/PROVENANCE.md`, `remotion-engine/src/theme/palettes.ts` |
| `remotion-engine/public/fonts/Lora-OFL.txt` | 0.004 | `41cf75bf229a` | `ACTIVE` | Refs: `remotion-engine/public/fonts/PROVENANCE.md` |
| `remotion-engine/public/fonts/Montserrat-ExtraBold.ttf` | 0.434 | `d3ac6a843d3b` | `ACTIVE` | Refs: `remotion-engine/src/theme/palettes.ts`, `studio_picker.html` |
| `remotion-engine/public/fonts/NotoSerif-Bold.ttf` | 0.609 | `3b2086a869bc` | `ACTIVE` | Refs: `remotion-engine/public/fonts/ (bundled font/license asset)` |
| `remotion-engine/public/fonts/PROVENANCE.md` | 0.003 | `4fa1de07b2f7` | `ACTIVE` | Refs: `remotion-engine/public/fonts/PROVENANCE.md`, `remotion-engine/public/fonts/poppinsBold.ts` |
| `remotion-engine/public/fonts/Poppins-Bold.ttf` | 0.149 | `983676516167` | `ACTIVE` | Refs: `remotion-engine/public/fonts/PROVENANCE.md`, `remotion-engine/public/fonts/poppinsBold.ts`, `remotion-engine/src/theme/palettes.ts` |
| `remotion-engine/public/fonts/Poppins-ExtraBold.ttf` | 0.148 | `f2ab17c1a63a` | `ACTIVE` | Refs: `remotion-engine/src/theme/palettes.ts` |
| `remotion-engine/public/fonts/Poppins-OFL.txt` | 0.004 | `8975bebde650` | `ACTIVE` | Refs: `remotion-engine/public/fonts/PROVENANCE.md`, `remotion-engine/public/fonts/poppinsBold.ts` |
| `remotion-engine/public/fonts/poppinsBold.ts` | 0.199 | `a8323201b7a6` | `ACTIVE` | Refs: `remotion-engine/public/fonts/PROVENANCE.md` |

### 3.6 `output/` — Project Renders, Props, Alignments & QA Artifacts (97 files)

| File Path | Size (MB) | SHA-256 | Status | Cross-Reference / Notes |
|---|---:|---|---|---|
| `output/anubis_short/anubis_props.json` | 0.009 | `23b72dc65a25` | `ACTIVE` | Refs: `pipeline/sync_anubis_short.py` |
| `output/anubis_short/anubis_vertical_short_master.mp4` | 20.238 | `7780fbe21df2` | `ACTIVE` | Refs: `Final rendered MP4 deliverable` |
| `output/anubis_short/anubis_whisper_words.json` | 0.007 | `a387ea7f236d` | `ACTIVE` | Refs: `pipeline/sync_anubis_short.py` |
| `output/anubis_short/qa/01_hook.png` | 0.780 | `e4e7735679c9` | `ACTIVE` | Refs: `output/anubis_short/ (latest Anubis QA stills & 3x2 sheet)` |
| `output/anubis_short/qa/02_osiris.png` | 1.150 | `6db230f90a48` | `ACTIVE` | Refs: `output/anubis_short/ (latest Anubis QA stills & 3x2 sheet)` |
| `output/anubis_short/qa/03_hall_wide.png` | 0.567 | `48b16af31b2a` | `ACTIVE` | Refs: `output/anubis_short/ (latest Anubis QA stills & 3x2 sheet)` |
| `output/anubis_short/qa/04_scales_detail.png` | 0.988 | `ae10929d1908` | `ACTIVE` | Refs: `output/anubis_short/ (latest Anubis QA stills & 3x2 sheet)` |
| `output/anubis_short/qa/06_ammit.png` | 1.667 | `81f3eb66784f` | `ACTIVE` | Refs: `output/anubis_short/ (latest Anubis QA stills & 3x2 sheet)` |
| `output/anubis_short/qa/07_closer.png` | 0.413 | `60e047c51fd5` | `ACTIVE` | Refs: `output/anubis_short/ (latest Anubis QA stills & 3x2 sheet)` |
| `output/anubis_short/qa/anubis_qa_sheet.png` | 0.670 | `f4d71ebe81d0` | `ACTIVE` | Refs: `output/anubis_short/ (latest Anubis QA stills & 3x2 sheet)` |
| `output/anubis_short/qa/final_ammit_watermark.png` | 1.657 | `fd14cdb285e0` | `ACTIVE` | Refs: `output/anubis_short/ (latest Anubis QA stills & 3x2 sheet)` |
| `output/anubis_short/qa/final_hook_watermark.png` | 0.790 | `bd09548b43d2` | `ACTIVE` | Refs: `output/anubis_short/ (latest Anubis QA stills & 3x2 sheet)` |
| `output/check_05_collecting.png` | 1.250 | `69949a23f077` | `ORPHAN / SCRATCH` *(moved)* | Unreferenced loose legacy QA still at output/ root |
| `output/doom_set1_warroom.png` | 0.898 | `344319aeeaa2` | `ORPHAN / SCRATCH` *(moved)* | Unreferenced loose legacy QA still at output/ root |
| `output/doom_set2_vault.png` | 1.646 | `14c1603be386` | `ORPHAN / SCRATCH` *(moved)* | Unreferenced loose legacy QA still at output/ root |
| `output/doom_set3_throne.png` | 1.000 | `eaf1f8955d70` | `ORPHAN / SCRATCH` *(moved)* | Unreferenced loose legacy QA still at output/ root |
| `output/qa_reports/hybrid_16x9.png` | 1.055 | `7b8435cd2c7c` | `ACTIVE` | Refs: `QA verification report stills (Dec 9)` |
| `output/qa_reports/hybrid_16x9_320x180.png` | 0.030 | `b9bfb62c3edf` | `ACTIVE` | Refs: `QA verification report stills (Dec 9)` |
| `output/qa_reports/hybrid_9x16.png` | 1.426 | `3656ff20adce` | `ACTIVE` | Refs: `QA verification report stills (Dec 9)` |
| `output/qa_reports/smoke_faceless_hook_f15.png` | 1.044 | `1bc2580d881a` | `ACTIVE` | Refs: `QA verification report stills (Dec 9)` |
| `output/qa_reports/smoke_split_5050_f30.png` | 0.962 | `002091de3ead` | `ACTIVE` | Refs: `QA verification report stills (Dec 9)` |
| `output/qa_reports/vertical_final/lore_framed_cta.png` | 0.672 | `f461bf4a305e` | `ACTIVE` | Refs: `QA verification report stills (Dec 9)` |
| `output/qa_reports/vertical_final/lore_framed_hook.png` | 1.493 | `ce40946b9809` | `ACTIVE` | Refs: `QA verification report stills (Dec 9)` |
| `output/qa_reports/vertical_final/lore_vertical_action.png` | 1.688 | `98a88bd0100a` | `ACTIVE` | Refs: `QA verification report stills (Dec 9)` |
| `output/qa_reports/vertical_final/lore_vertical_cta.png` | 0.669 | `33f333c55118` | `ACTIVE` | Refs: `QA verification report stills (Dec 9)` |
| `output/qa_reports/vertical_final/master_faceless_hook.png` | 0.653 | `76d93246e95f` | `ACTIVE` | Refs: `QA verification report stills (Dec 9)` |
| `output/qa_reports/vertical_final/master_split_5050.png` | 0.920 | `3e3c29431523` | `ACTIVE` | Refs: `QA verification report stills (Dec 9)` |
| `output/secret_wars/audio_catalog.json` | 0.041 | `8a37ace697b3` | `ACTIVE` | Refs: `pipeline/prepare_episode.py`, `skill/remotion-25d-video-essay/SKILL.md` |
| `output/secret_wars/clean_acts/stitched_pre_master.wav` | 253.127 | `ce3f2e56502d` | `ORPHAN / SCRATCH` *(moved)* | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/clean_acts/take_00_clean.wav` | 13.250 | `e99b0ed48380` | `ORPHAN / SCRATCH` *(moved)* | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/clean_acts/take_01_clean.wav` | 27.450 | `6b0714486c68` | `ORPHAN / SCRATCH` *(moved)* | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/clean_acts/take_02_clean.wav` | 30.460 | `0afdecec8738` | `ORPHAN / SCRATCH` *(moved)* | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/clean_acts/take_03_clean.wav` | 34.601 | `324e1cf98185` | `ORPHAN / SCRATCH` *(moved)* | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/clean_acts/take_04_clean.wav` | 23.952 | `d273bbae621b` | `ORPHAN / SCRATCH` *(moved)* | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/clean_acts/take_05_clean.wav` | 20.304 | `2ea2f89477c8` | `ORPHAN / SCRATCH` *(moved)* | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/clean_acts/take_06_clean.wav` | 23.298 | `0bdb72217cb5` | `ORPHAN / SCRATCH` *(moved)* | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/clean_acts/take_07_clean.wav` | 25.210 | `a0d8f00c2448` | `ORPHAN / SCRATCH` *(moved)* | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/clean_acts/take_08_clean.wav` | 32.776 | `f63b889210a7` | `ORPHAN / SCRATCH` *(moved)* | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/clean_acts/take_09_clean.wav` | 19.951 | `5d48afb80999` | `ORPHAN / SCRATCH` *(moved)* | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/preview_30s.mp4` | 9.937 | `33a09fc3665f` | `ORPHAN / SCRATCH` *(moved)* | Unreferenced early 30s preview draft |
| `output/secret_wars/preview_30s_v2.mp4` | 36.251 | `cc7334e37999` | `ORPHAN / SCRATCH` *(moved)* | Unreferenced v2 30s preview draft |
| `output/secret_wars/qa_full_v2/full_01_gauntlet_shatter.png` | 2.192 | `d1be76e243a9` | `ORPHAN / SCRATCH` *(moved)* | Superseded v2 full-pass QA stills (Dec 8), replaced by qa_split/ |
| `output/secret_wars/qa_full_v2/full_02_war_room_namor.png` | 2.270 | `4f29c848f59f` | `ORPHAN / SCRATCH` *(moved)* | Superseded v2 full-pass QA stills (Dec 8), replaced by qa_split/ |
| `output/secret_wars/qa_full_v2/full_03_library_rabum.png` | 2.131 | `8a9d51a9f1f5` | `ORPHAN / SCRATCH` *(moved)* | Superseded v2 full-pass QA stills (Dec 8), replaced by qa_split/ |
| `output/secret_wars/qa_full_v2/full_04_manhattan_liferaft.png` | 2.307 | `48da88e3f8f8` | `ORPHAN / SCRATCH` *(moved)* | Superseded v2 full-pass QA stills (Dec 8), replaced by qa_split/ |
| `output/secret_wars/qa_full_v2/full_05_beyonders_monoliths.png` | 1.926 | `a0a0dbc71a6a` | `ORPHAN / SCRATCH` *(moved)* | Superseded v2 full-pass QA stills (Dec 8), replaced by qa_split/ |
| `output/secret_wars/qa_full_v2/full_06_battleworld_throne.png` | 1.975 | `3b7dd1ad79b7` | `ORPHAN / SCRATCH` *(moved)* | Superseded v2 full-pass QA stills (Dec 8), replaced by qa_split/ |
| `output/secret_wars/qa_full_v2/full_07_doom_vs_thanos.png` | 2.272 | `3158753f0255` | `ORPHAN / SCRATCH` *(moved)* | Superseded v2 full-pass QA stills (Dec 8), replaced by qa_split/ |
| `output/secret_wars/qa_full_v2/full_08_epilogue_pillars.png` | 1.938 | `ee9238ab218b` | `ORPHAN / SCRATCH` *(moved)* | Superseded v2 full-pass QA stills (Dec 8), replaced by qa_split/ |
| `output/secret_wars/qa_split/part1_17425.png` | 1.616 | `bb593ffb109c` | `ACTIVE` | Refs: `Part 1 & Part 2 split QA stills (Dec 9)` |
| `output/secret_wars/qa_split/part1_23285.png` | 1.364 | `6b6792427b0f` | `ACTIVE` | Refs: `Part 1 & Part 2 split QA stills (Dec 9)` |
| `output/secret_wars/qa_split/part2_14298.png` | 1.434 | `6e3455ef77e2` | `ACTIVE` | Refs: `Part 1 & Part 2 split QA stills (Dec 9)` |
| `output/secret_wars/qa_split/part2_965.png` | 1.542 | `4b9fb346e290` | `ACTIVE` | Refs: `Part 1 & Part 2 split QA stills (Dec 9)` |
| `output/secret_wars/qa_stills/qa_01_cold_open.png` | 1.233 | `344fc78c866b` | `ORPHAN / SCRATCH` *(moved)* | Superseded v1 QA stills (Dec 7), replaced by qa_split/ |
| `output/secret_wars/qa_stills/qa_02_illuminati_gauntlet.png` | 1.274 | `d28bbdb6ab2b` | `ORPHAN / SCRATCH` *(moved)* | Superseded v1 QA stills (Dec 7), replaced by qa_split/ |
| `output/secret_wars/qa_stills/qa_03_namor_cabal.png` | 1.320 | `bce24d829fff` | `ORPHAN / SCRATCH` *(moved)* | Superseded v1 QA stills (Dec 7), replaced by qa_split/ |
| `output/secret_wars/qa_stills/qa_04_rabum_molecule.png` | 1.398 | `210964929e63` | `ORPHAN / SCRATCH` *(moved)* | Superseded v1 QA stills (Dec 7), replaced by qa_split/ |
| `output/secret_wars/qa_stills/qa_05_freeze_vote.png` | 0.288 | `be0836fc6d92` | `ORPHAN / SCRATCH` *(moved)* | Superseded v1 QA stills (Dec 7), replaced by qa_split/ |
| `output/secret_wars/qa_stills/qa_06_liferaft_beyonders.png` | 1.561 | `4adf7bbc6d1c` | `ORPHAN / SCRATCH` *(moved)* | Superseded v1 QA stills (Dec 7), replaced by qa_split/ |
| `output/secret_wars/qa_stills/qa_07_battleworld_throne.png` | 1.314 | `d9d237fc95d8` | `ORPHAN / SCRATCH` *(moved)* | Superseded v1 QA stills (Dec 7), replaced by qa_split/ |
| `output/secret_wars/qa_stills/qa_08_doom_kills_thanos.png` | 1.251 | `1129ba32e2d1` | `ORPHAN / SCRATCH` *(moved)* | Superseded v1 QA stills (Dec 7), replaced by qa_split/ |
| `output/secret_wars/qa_stills/qa_09_endscreen.png` | 0.945 | `59db153910fd` | `ORPHAN / SCRATCH` *(moved)* | Superseded v1 QA stills (Dec 7), replaced by qa_split/ |
| `output/secret_wars/qa_v2/v2_01_doom_macro.png` | 1.983 | `0ec03ba22cce` | `ACTIVE` | Refs: `skill/cinematic-motion-bg/SKILL.md` |
| `output/secret_wars/qa_v2/v2_02_earth_reveal.png` | 2.016 | `a3e394a40654` | `ORPHAN / SCRATCH` *(moved)* | Unreferenced v2 QA still (v2_01 and v2_04 kept as referenced in SKILL.md) |
| `output/secret_wars/qa_v2/v2_03_collision.png` | 2.310 | `2f2523b7af81` | `ORPHAN / SCRATCH` *(moved)* | Unreferenced v2 QA still (v2_01 and v2_04 kept as referenced in SKILL.md) |
| `output/secret_wars/qa_v2/v2_04_trigger.png` | 1.970 | `9e5d81aeeaa7` | `ACTIVE` | Refs: `skill/cinematic-motion-bg/SKILL.md` |
| `output/secret_wars/qa_v3/frame_10275.png` | 1.800 | `ac2b678f252f` | `ORPHAN / SCRATCH` *(moved)* | Superseded pre-split v3 QA stills (Dec 9), replaced by qa_split/ |
| `output/secret_wars/qa_v3/frame_19750.png` | 1.465 | `1967253c0f33` | `ORPHAN / SCRATCH` *(moved)* | Superseded pre-split v3 QA stills (Dec 9), replaced by qa_split/ |
| `output/secret_wars/qa_v3/frame_20500.png` | 1.830 | `691b834a75c3` | `ORPHAN / SCRATCH` *(moved)* | Superseded pre-split v3 QA stills (Dec 9), replaced by qa_split/ |
| `output/secret_wars/qa_v3/frame_30620.png` | 1.769 | `cd072e879723` | `ORPHAN / SCRATCH` *(moved)* | Superseded pre-split v3 QA stills (Dec 9), replaced by qa_split/ |
| `output/secret_wars/qa_v3/frame_31900.png` | 1.628 | `b3b15b318be6` | `ORPHAN / SCRATCH` *(moved)* | Superseded pre-split v3 QA stills (Dec 9), replaced by qa_split/ |
| `output/secret_wars/qa_v3/frame_34690.png` | 1.964 | `5c3c996f6494` | `ORPHAN / SCRATCH` *(moved)* | Superseded pre-split v3 QA stills (Dec 9), replaced by qa_split/ |
| `output/secret_wars/qa_v3/frame_35100.png` | 1.457 | `257137b7983d` | `ORPHAN / SCRATCH` *(moved)* | Superseded pre-split v3 QA stills (Dec 9), replaced by qa_split/ |
| `output/secret_wars/qa_v3/frame_38950.png` | 1.573 | `43dc726d700f` | `ORPHAN / SCRATCH` *(moved)* | Superseded pre-split v3 QA stills (Dec 9), replaced by qa_split/ |
| `output/secret_wars/qa_v3/frame_5310.png` | 1.781 | `049434c92b90` | `ORPHAN / SCRATCH` *(moved)* | Superseded pre-split v3 QA stills (Dec 9), replaced by qa_split/ |
| `output/secret_wars/qa_v3/frame_55.png` | 1.526 | `572e39807ed3` | `ORPHAN / SCRATCH` *(moved)* | Superseded pre-split v3 QA stills (Dec 9), replaced by qa_split/ |
| `output/secret_wars/secret_wars_ep2_draft_v1.mp4` | 1748.545 | `033ea2530547` | `ORPHAN / SCRATCH` *(moved)* | Superseded unsplit v1 draft render replaced by secret_wars_part1_master.mp4 and secret_wars_part2_master.mp4 |
| `output/secret_wars/secret_wars_master_vo.wav` | 253.127 | `738520e78228` | `DUPLICATE` *(moved)* | Identical SHA-256 (738520e78228) to remotion-engine/public/audio/secret_wars/secret_wars_master_vo.wav |
| `output/secret_wars/secret_wars_part1.srt` | 0.020 | `60e4488472fd` | `ACTIVE` | Refs: `pipeline/export_secret_wars_srt.py` |
| `output/secret_wars/secret_wars_part1_master.mp4` | 401.385 | `669d888ac011` | `ACTIVE` | Refs: `remotion-engine/src/test/loreShorts.test.ts` |
| `output/secret_wars/secret_wars_part2.srt` | 0.015 | `6a26f6a034f8` | `ACTIVE` | Refs: `pipeline/export_secret_wars_srt.py` |
| `output/secret_wars/secret_wars_part2_master.mp4` | 290.165 | `c24ca21d0b82` | `ACTIVE` | Refs: `Final rendered MP4 deliverable` |
| `output/secret_wars/whisper_alignment.json` | 0.523 | `44e8cafaf791` | `ACTIVE` | Refs: `pipeline/prepare_episode.py` |
| `output/showcase_preview/styleshowcase_still.jpg` | 0.243 | `2b397b7d31c9` | `ACTIVE` | Refs: `README.md`, `studio_picker.html`, `studio_server.py` |
| `output/studio_bgm_previews/bgm_cinematic_s42_10s.wav` | 1.831 | `3dea62814d63` | `ACTIVE` | Refs: `output/secret_wars/audio_catalog.json` |
| `output/test_10s_source.mp4` | 9.193 | `7dbc45aa02a5` | `DUPLICATE` *(moved)* | Identical SHA-256 (7dbc45aa02a5) to remotion-engine/public/projects/test_reel/source.mp4 |
| `output/test_reel/analysis_plan.json` | 0.016 | `1f4e9b5ba971` | `ACTIVE` | Refs: `README.md`, `pipeline/analyze_talking_head.py`, `pipeline/run_pipeline.py`, `pipeline/segment_speaker.py` (+1 more) |
| `output/test_reel/audio_mix_waveform.png` | 0.043 | `3f7ac0a83493` | `ACTIVE` | Refs: `pipeline/audio_master.py` |
| `output/test_reel/audio_report.json` | 0.001 | `b273b5ebf662` | `ACTIVE` | Refs: `pipeline/audio_master.py`, `pipeline/run_pipeline.py`, `tests/python/test_pipeline_status_and_qa.py` |
| `output/test_reel/cues.json` | 0.000 | `1f948b159174` | `ACTIVE` | Refs: `README.md`, `pipeline/analyze_talking_head.py`, `pipeline/run_pipeline.py`, `skill/cartoon-3d-documentary/SKILL.md` (+4 more) |
| `output/test_reel/final_contact_sheet.jpg` | 0.144 | `6e9aa3b6ebbf` | `ACTIVE` | Refs: `pipeline/run_pipeline.py`, `tests/python/test_pipeline_status_and_qa.py` |
| `output/test_reel/mix_raw.wav` | 1.831 | `3c0a9cb35bb6` | `ACTIVE` | Refs: `pipeline/audio_master.py` |
| `output/test_reel/quality_gate_report.json` | 0.005 | `ad9fc73e433f` | `ACTIVE` | Refs: `pipeline/quality_gate.py`, `pipeline/run_pipeline.py`, `tests/python/test_pipeline_status_and_qa.py` |
| `output/test_reel/remotion_props.json` | 0.014 | `449fe79cff66` | `ACTIVE` | Refs: `README.md`, `pipeline/copy_style.mjs`, `pipeline/run_pipeline.py`, `remotion-engine/render.mjs` (+2 more) |
| `output/test_reel/source_contact_sheet.jpg` | 0.154 | `2a439f7fbd10` | `ACTIVE` | Refs: `pipeline/analyze_talking_head.py` |
| `output/test_reel/test_reel_MASTER.mp4` | 10.947 | `716ff02f69ac` | `ACTIVE` | Refs: `output/test_reel/audio_report.json`, `output/test_reel/quality_gate_report.json` |
| `output/test_reel/video_remotion_raw.mp4` | 10.632 | `3dbd9484e2d3` | `ACTIVE` | Refs: `README.md`, `pipeline/run_pipeline.py`, `remotion-engine/render.mjs`, `studio_picker.html` (+1 more) |

### 3.7 `output/styles/` — `copy_style.mjs` Reference Video Studies (146 files)

| File Path | Size (MB) | SHA-256 | Status | Cross-Reference / Notes |
|---|---:|---|---|---|
| `output/styles/yt-7Y656bMpANs/reference/info.json` | 0.000 | `f89898e4e4dc` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/reference/source.mp4` | 360.415 | `656fb7feaa1f` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/reference/study.mp4` | 35.931 | `6c630565c24f` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/study/colors.json` | 0.001 | `a6bbaae86c8a` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/study/cuts.json` | 0.000 | `6b9847536b7c` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/study/frames/at-24.83s.png` | 0.249 | `3b254aa877b8` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/study/frames/at-25.33s.png` | 0.218 | `3a37c7999f53` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/study/frames/at-25.83s.png` | 0.335 | `9268a2803cdf` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/study/frames/at-27.67s.png` | 0.382 | `20dfc3e87c38` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/study/frames/at-37.67s.png` | 0.542 | `37969b153cda` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/study/frames/at-45.42s.png` | 0.405 | `9b974f372d3c` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/study/frames/at-7.58s.png` | 1.054 | `adc473a93171` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/study/review.json` | 0.003 | `6d997f73ef13` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/study/sheets/0.0-60.0s@1fps-01.jpg` | 0.429 | `a54e14f8f97e` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/study/sheets/0.0-60.0s@1fps-02.jpg` | 0.457 | `3fd32cdad0ef` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/study/sheets/0.0-60.0s@1fps.json` | 0.001 | `cf2b56f0dfe3` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)`; template/grid hash shared across 6 `yt-*` studies |
| `output/styles/yt-7Y656bMpANs/study/sheets/27.0-28.5s@12fps-01.jpg` | 0.308 | `34aa19b3b4ab` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/study/sheets/27.0-28.5s@12fps.json` | 0.000 | `7e5d4b74bbd6` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/study/sheets/37.0-38.5s@12fps-01.jpg` | 0.341 | `5cc3e60c2dae` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/study/sheets/37.0-38.5s@12fps.json` | 0.000 | `dff966009ba2` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/study/sheets/44.8-46.3s@12fps-01.jpg` | 0.365 | `9598bc0bca6b` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/study/sheets/44.8-46.3s@12fps.json` | 0.000 | `8aa4272c01fc` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/study/sheets/6.9-8.4s@12fps-01.jpg` | 0.497 | `1c4954affcb0` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/study/sheets/6.9-8.4s@12fps.json` | 0.000 | `be12b16d7a01` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)` |
| `output/styles/yt-7Y656bMpANs/style-card.md` | 0.002 | `ef402e0a71d8` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-7Y656bMpANs)`; template/grid hash shared across 6 `yt-*` studies |
| `output/styles/yt-85cQ-wboBqg/reference/info.json` | 0.000 | `e3c0c11deddf` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/reference/source.mp4` | 17.459 | `695808ee33d5` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/reference/study.mp4` | 22.091 | `274d9878dc7b` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/study/colors.json` | 0.001 | `65d70f11f3de` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/study/cuts.json` | 0.001 | `c26a32375cf4` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/study/frames/at-1.25s.png` | 1.176 | `a71028c5c955` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/study/frames/at-17.17s.png` | 0.930 | `a2201dabae2e` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/study/frames/at-24.33s.png` | 0.672 | `ab355f2d5fd2` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/study/frames/at-3.92s.png` | 0.817 | `98dfe7ba8d80` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/study/frames/at-38.92s.png` | 0.521 | `827117403ac0` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/study/frames/at-41.42s.png` | 0.682 | `14b6113b99d0` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/study/frames/at-5.17s.png` | 0.557 | `7a6c1a9f78f4` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/study/review.json` | 0.004 | `479867eb1f4f` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/study/sheets/0.0-60.0s@1fps-01.jpg` | 0.523 | `f9cf4fbb07f2` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/study/sheets/0.0-60.0s@1fps-02.jpg` | 0.518 | `2382b4ecd451` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/study/sheets/0.0-60.0s@1fps.json` | 0.001 | `cf2b56f0dfe3` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)`; template/grid hash shared across 6 `yt-*` studies |
| `output/styles/yt-85cQ-wboBqg/study/sheets/23.7-25.2s@12fps-01.jpg` | 0.587 | `7bbb1daa0dd6` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/study/sheets/23.7-25.2s@12fps.json` | 0.000 | `0ac3b28a081b` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/study/sheets/3.3-4.8s@12fps-01.jpg` | 0.619 | `d5ba3691c95e` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/study/sheets/3.3-4.8s@12fps.json` | 0.000 | `e22b9ae2c9fe` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/study/sheets/38.3-39.8s@12fps-01.jpg` | 0.547 | `83ff2bfb7bc9` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/study/sheets/38.3-39.8s@12fps.json` | 0.000 | `6daf49d2788e` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/study/sheets/40.8-42.3s@12fps-01.jpg` | 0.444 | `0fd4f27c0803` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/study/sheets/40.8-42.3s@12fps.json` | 0.000 | `cfcc54e1a66a` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)` |
| `output/styles/yt-85cQ-wboBqg/style-card.md` | 0.002 | `ef402e0a71d8` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-85cQ-wboBqg)`; template/grid hash shared across 6 `yt-*` studies |
| `output/styles/yt-Ey_W4eaA8dQ/reference/info.json` | 0.000 | `a289ee53427c` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-Ey_W4eaA8dQ)` |
| `output/styles/yt-Ey_W4eaA8dQ/reference/source.mp4` | 1117.357 | `213174f6fa44` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-Ey_W4eaA8dQ)` |
| `output/styles/yt-Ey_W4eaA8dQ/reference/study.mp4` | 33.615 | `507bba47ceb1` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-Ey_W4eaA8dQ)` |
| `output/styles/yt-Ey_W4eaA8dQ/study/colors.json` | 0.001 | `da89c130fa9a` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-Ey_W4eaA8dQ)` |
| `output/styles/yt-Ey_W4eaA8dQ/study/cuts.json` | 0.000 | `1b4da5cd87d0` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-Ey_W4eaA8dQ)` |
| `output/styles/yt-Ey_W4eaA8dQ/study/frames/at-15.12s.png` | 1.494 | `68b5d5fe6d9b` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-Ey_W4eaA8dQ)` |
| `output/styles/yt-Ey_W4eaA8dQ/study/frames/at-39.44s.png` | 1.666 | `bf4718c17949` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-Ey_W4eaA8dQ)` |
| `output/styles/yt-Ey_W4eaA8dQ/study/frames/at-6.48s.png` | 1.317 | `250648727572` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-Ey_W4eaA8dQ)` |
| `output/styles/yt-Ey_W4eaA8dQ/study/review.json` | 0.003 | `afeb21b58253` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-Ey_W4eaA8dQ)` |
| `output/styles/yt-Ey_W4eaA8dQ/study/sheets/0.0-60.0s@1fps-01.jpg` | 0.631 | `9a3bbe3495e6` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-Ey_W4eaA8dQ)` |
| `output/styles/yt-Ey_W4eaA8dQ/study/sheets/0.0-60.0s@1fps-02.jpg` | 0.694 | `1776f937e852` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-Ey_W4eaA8dQ)` |
| `output/styles/yt-Ey_W4eaA8dQ/study/sheets/0.0-60.0s@1fps.json` | 0.001 | `cf2b56f0dfe3` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-Ey_W4eaA8dQ)`; template/grid hash shared across 6 `yt-*` studies |
| `output/styles/yt-Ey_W4eaA8dQ/study/sheets/14.5-16.0s@12fps-01.jpg` | 0.650 | `76cc08b3d223` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-Ey_W4eaA8dQ)` |
| `output/styles/yt-Ey_W4eaA8dQ/study/sheets/14.5-16.0s@12fps.json` | 0.000 | `a06bbf8469a3` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-Ey_W4eaA8dQ)` |
| `output/styles/yt-Ey_W4eaA8dQ/study/sheets/38.8-40.3s@12fps-01.jpg` | 0.681 | `00499c8893b6` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-Ey_W4eaA8dQ)` |
| `output/styles/yt-Ey_W4eaA8dQ/study/sheets/38.8-40.3s@12fps.json` | 0.000 | `1bd70fc762ff` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-Ey_W4eaA8dQ)` |
| `output/styles/yt-Ey_W4eaA8dQ/study/sheets/5.8-7.3s@12fps-01.jpg` | 0.619 | `310aded459e5` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-Ey_W4eaA8dQ)` |
| `output/styles/yt-Ey_W4eaA8dQ/study/sheets/5.8-7.3s@12fps.json` | 0.000 | `bea18db06760` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-Ey_W4eaA8dQ)` |
| `output/styles/yt-Ey_W4eaA8dQ/style-card.md` | 0.002 | `ef402e0a71d8` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-Ey_W4eaA8dQ)`; template/grid hash shared across 6 `yt-*` studies |
| `output/styles/yt-FLcrvMfHUJM/reference/info.json` | 0.000 | `be6fa018404b` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/reference/source.mp4` | 647.602 | `286dcb89fc48` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/reference/study.mp4` | 26.191 | `e9530759e499` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/study/colors.json` | 0.001 | `c89e2dfc9f16` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/study/cuts.json` | 0.000 | `f8773dee6eb1` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/study/frames/at-0.93s.png` | 0.936 | `20e2e56b58c8` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/study/frames/at-1.47s.png` | 0.922 | `ff127b141ecc` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/study/frames/at-1.94s.png` | 0.923 | `448cbfcecdd8` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/study/frames/at-21.89s.png` | 0.356 | `2e6c3f99d07a` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/study/frames/at-25.09s.png` | 0.776 | `6cddf95c52fd` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/study/frames/at-5.54s.png` | 0.886 | `9f828d38ade2` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/study/frames/at-55.12s.png` | 0.822 | `317a22321fba` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/study/frames/at-6.87s.png` | 0.694 | `dd146e2af0a5` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/study/review.json` | 0.003 | `e4834a89a6df` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/study/sheets/0.0-60.0s@1fps-01.jpg` | 0.348 | `40584d899dc1` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/study/sheets/0.0-60.0s@1fps-02.jpg` | 0.349 | `7bd10988b071` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/study/sheets/0.0-60.0s@1fps.json` | 0.001 | `cf2b56f0dfe3` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)`; template/grid hash shared across 6 `yt-*` studies |
| `output/styles/yt-FLcrvMfHUJM/study/sheets/21.2-22.7s@12fps-01.jpg` | 0.306 | `42f3734ba30b` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/study/sheets/21.2-22.7s@12fps.json` | 0.000 | `49f65726d0ea` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/study/sheets/24.4-25.9s@12fps-01.jpg` | 0.371 | `00b036829eee` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/study/sheets/24.4-25.9s@12fps.json` | 0.000 | `ef9785f5ea8f` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/study/sheets/54.5-56.0s@12fps-01.jpg` | 0.358 | `f7a39f12ec62` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/study/sheets/54.5-56.0s@12fps.json` | 0.000 | `551d380b3c9f` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/study/sheets/6.2-7.7s@12fps-01.jpg` | 0.350 | `d09b3900ca27` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/study/sheets/6.2-7.7s@12fps.json` | 0.000 | `e1a614d68cdd` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)` |
| `output/styles/yt-FLcrvMfHUJM/style-card.md` | 0.002 | `ef402e0a71d8` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-FLcrvMfHUJM)`; template/grid hash shared across 6 `yt-*` studies |
| `output/styles/yt-ZfffqOOlLAY/reference/info.json` | 0.000 | `f46f5ed5275a` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/reference/source.mp4` | 19.257 | `d7b3a911c4dd` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/reference/study.mp4` | 23.764 | `5e2230c2675d` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/study/colors.json` | 0.001 | `92bba1f60586` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/study/cuts.json` | 0.001 | `f432c7c3819d` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/study/frames/at-13.83s.png` | 1.459 | `2003cd34701c` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/study/frames/at-15.25s.png` | 0.621 | `826b93224040` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/study/frames/at-2.00s.png` | 0.764 | `da0d4cf6ae80` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/study/frames/at-3.17s.png` | 0.567 | `f47fbea4d234` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/study/frames/at-48.75s.png` | 0.572 | `0fbe53d310f5` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/study/frames/at-7.25s.png` | 0.408 | `ca4f7a590426` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/study/frames/at-9.67s.png` | 0.865 | `4959ebd891f3` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/study/review.json` | 0.004 | `7899e1e5df9d` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/study/sheets/0.0-60.0s@1fps-01.jpg` | 0.543 | `3ce4ffb2a3d6` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/study/sheets/0.0-60.0s@1fps-02.jpg` | 0.512 | `4be331338883` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/study/sheets/0.0-60.0s@1fps.json` | 0.001 | `cf2b56f0dfe3` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)`; template/grid hash shared across 6 `yt-*` studies |
| `output/styles/yt-ZfffqOOlLAY/study/sheets/1.4-2.9s@12fps-01.jpg` | 0.597 | `0f17c5bb7278` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/study/sheets/1.4-2.9s@12fps.json` | 0.000 | `e0943d479bfa` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/study/sheets/13.2-14.7s@12fps-01.jpg` | 0.723 | `37313cb88d75` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/study/sheets/13.2-14.7s@12fps.json` | 0.000 | `d5d7f1efad65` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/study/sheets/14.6-16.1s@12fps-01.jpg` | 0.701 | `d7c12de3a562` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/study/sheets/14.6-16.1s@12fps.json` | 0.000 | `989f02592b0a` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/study/sheets/48.1-49.6s@12fps-01.jpg` | 0.484 | `27a77cc7ac56` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/study/sheets/48.1-49.6s@12fps.json` | 0.000 | `8cba861262f3` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)` |
| `output/styles/yt-ZfffqOOlLAY/style-card.md` | 0.002 | `ef402e0a71d8` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-ZfffqOOlLAY)`; template/grid hash shared across 6 `yt-*` studies |
| `output/styles/yt-pVUgJt1sDmI/reference/info.json` | 0.000 | `02e029d13184` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/reference/source.mp4` | 20.399 | `cf467891e6f7` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/reference/study.mp4` | 24.424 | `64befb8938eb` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/study/colors.json` | 0.001 | `dab42c3946dd` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/study/cuts.json` | 0.001 | `dca864e110ea` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/study/frames/at-1.27s.png` | 0.748 | `21fa7cf8319b` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/study/frames/at-14.67s.png` | 0.155 | `c8998eedab3f` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/study/frames/at-2.60s.png` | 0.037 | `f3a463db6348` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/study/frames/at-4.00s.png` | 0.271 | `44c480e4c901` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/study/frames/at-4.53s.png` | 0.334 | `49f52463cf12` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/study/frames/at-54.93s.png` | 0.349 | `f6ea4717ea6b` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/study/frames/at-57.53s.png` | 0.297 | `a0bb6425796a` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/study/frames/at-8.40s.png` | 0.445 | `bd5ea044b551` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/study/review.json` | 0.003 | `20168d48e927` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/study/sheets/0.0-60.0s@1fps-01.jpg` | 0.426 | `9b6835dbc51c` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/study/sheets/0.0-60.0s@1fps-02.jpg` | 0.433 | `3a8c54066a1c` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/study/sheets/0.0-60.0s@1fps.json` | 0.001 | `cf2b56f0dfe3` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)`; template/grid hash shared across 6 `yt-*` studies |
| `output/styles/yt-pVUgJt1sDmI/study/sheets/14.0-15.5s@12fps-01.jpg` | 0.413 | `767b5e8d9960` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/study/sheets/14.0-15.5s@12fps.json` | 0.000 | `edeb6449e385` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/study/sheets/54.3-55.8s@12fps-01.jpg` | 0.376 | `b3ae3cb47a14` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/study/sheets/54.3-55.8s@12fps.json` | 0.000 | `941cd0e27174` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/study/sheets/56.9-58.4s@12fps-01.jpg` | 0.344 | `afc722b0fa2d` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/study/sheets/56.9-58.4s@12fps.json` | 0.000 | `c1d1dbcbb89d` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/study/sheets/7.8-9.3s@12fps-01.jpg` | 0.361 | `77deaea5965e` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/study/sheets/7.8-9.3s@12fps.json` | 0.000 | `fae6d4fe0981` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)` |
| `output/styles/yt-pVUgJt1sDmI/style-card.md` | 0.002 | `ef402e0a71d8` | `ACTIVE` | Refs: `pipeline/copy_style.mjs (study yt-pVUgJt1sDmI)`; template/grid hash shared across 6 `yt-*` studies |

---

## 4. Skills & Subagents Parity Check

### 4.1 `.agents/skills/` vs `skill/` Sync Check (100% In Sync)

`skill/lore-packaging-and-qa/SKILL.md` was mirrored from `.agents/skills/lore-packaging-and-qa/SKILL.md` during this audit so all authored `.agents/skills/` entries match `skill/` byte-for-byte (which `studio_server.py` scans for Workbench Tab 4).

| Skill Name | `.agents/skills/` Path | `skill/` Mirror Path | SHA-256 (12-char) | Parity |
|---|---|---|---|---|
| `daily-reel-pipeline` | `.agents/skills/daily-reel-pipeline/SKILL.md` | `skill/daily-reel-pipeline/SKILL.md` | `302f73b51c20` | **100% MATCH** |
| `flat-vector-puppet-studio` | `.agents/skills/flat-vector-puppet-studio/SKILL.md` | `skill/flat-vector-puppet-studio/SKILL.md` | `7c2700c8fa58` | **100% MATCH** |
| `lore-packaging-and-qa` | `.agents/skills/lore-packaging-and-qa/SKILL.md` | `skill/lore-packaging-and-qa/SKILL.md` | `558d7acd6ce1` | **100% MATCH** |
| `refined-comic-noir` | `.agents/skills/refined-comic-noir/SKILL.md` | `skill/refined-comic-noir/SKILL.md` (+ `docs/styles/refined_comic_noir.md`) | `43307143fe6e` | **100% MATCH** |
| `rover-hybrid-25d` | `.agents/skills/rover-hybrid-25d/SKILL.md` | `skill/rover-hybrid-25d/SKILL.md` | `52efb451d333` | **100% MATCH** |

Additional legacy/reference skill packs present in `skill/` (scanned by `studio_server.py`) and not duplicated into `.agents/skills/`: `skill/SKILL.md`, `skill/cartoon-3d-documentary/SKILL.md`, `skill/cinematic-motion-bg/SKILL.md`, `skill/copy-video-style/{SKILL.md,style-card.md}`, `skill/matte-25d-explainer/SKILL.md`, `skill/references/{anti-slop-rules.md,reference-styles.md}`, `skill/remotion-25d-video-essay/{SKILL.md,references/*}`, `skill/sound-design-director/SKILL.md`, `skill/story-script-director/SKILL.md`, `skill/visual-qa-director/SKILL.md`, `skill/zackd-curiosity-mode/SKILL.md`.

### 4.2 Subagent Definitions (`.agents/agents/*.md` — All 5 Agents)

| Subagent File | Role | Owned Write-Boundary Paths |
|---|---|---|
| `.agents/agents/pipeline-engineer.md` | **Pipeline Engineer** | `pipeline/**`, `pipeline_config.json`, `requirements-*.txt`, `tests/python/**` |
| `.agents/agents/qa-verifier.md` | **Read-Only QA Verifier** | *(Read-only: no write scope; runs TSC, tests, `validate_clips.py`, and targeted still renders)* |
| `.agents/agents/reels-engineer.md` | **Talking-Head & Agency Reels Engineer** | `remotion-engine/src/types.ts`, `remotion-engine/src/compositions/MasterTalkingHead.tsx`, `remotion-engine/src/editorial/**`, `remotion-engine/package.json`, `remotion-engine/src/test/**`, `.github/workflows/ci.yml` |
| `.agents/agents/remotion-artist.md` | **Remotion Faceless Full-Screen Artist** | `remotion-engine/src/explainer25d/**`, `remotion-engine/src/compositions/SecretWars*.tsx`, `remotion-engine/src/compositions/Lore*.tsx`, `remotion-engine/src/compositions/HybridLore*.tsx`, `remotion-engine/src/compositions/AnubisVerticalShort.tsx`, `remotion-engine/src/Root.tsx` |
| `.agents/agents/security-workbench.md` | **Security & Workbench Engineer** | `studio_server.py`, `studio_picker.html`, `README.md`, `tests/python/test_studio_server.py` |

---

## 5. Moved to `_cleanup_review/`

Total moved: **50 files** (**2620.74 MB**). Nothing was permanently deleted; every file retains its original relative path inside `_cleanup_review/` for inspection or restoration.

| Original Relative Path | `_cleanup_review/` Path | Category | Size (MB) | Exact Reason |
|---|---|---|---:|---|
| `output/check_05_collecting.png` | `_cleanup_review/output/check_05_collecting.png` | `ORPHAN / SCRATCH` | 1.25 | Unreferenced loose legacy QA still at output/ root |
| `output/doom_set1_warroom.png` | `_cleanup_review/output/doom_set1_warroom.png` | `ORPHAN / SCRATCH` | 0.90 | Unreferenced loose legacy QA still at output/ root |
| `output/doom_set2_vault.png` | `_cleanup_review/output/doom_set2_vault.png` | `ORPHAN / SCRATCH` | 1.65 | Unreferenced loose legacy QA still at output/ root |
| `output/doom_set3_throne.png` | `_cleanup_review/output/doom_set3_throne.png` | `ORPHAN / SCRATCH` | 1.00 | Unreferenced loose legacy QA still at output/ root |
| `output/secret_wars/clean_acts/stitched_pre_master.wav` | `_cleanup_review/output/secret_wars/clean_acts/stitched_pre_master.wav` | `ORPHAN / SCRATCH` | 253.13 | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/clean_acts/take_00_clean.wav` | `_cleanup_review/output/secret_wars/clean_acts/take_00_clean.wav` | `ORPHAN / SCRATCH` | 13.25 | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/clean_acts/take_01_clean.wav` | `_cleanup_review/output/secret_wars/clean_acts/take_01_clean.wav` | `ORPHAN / SCRATCH` | 27.45 | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/clean_acts/take_02_clean.wav` | `_cleanup_review/output/secret_wars/clean_acts/take_02_clean.wav` | `ORPHAN / SCRATCH` | 30.46 | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/clean_acts/take_03_clean.wav` | `_cleanup_review/output/secret_wars/clean_acts/take_03_clean.wav` | `ORPHAN / SCRATCH` | 34.60 | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/clean_acts/take_04_clean.wav` | `_cleanup_review/output/secret_wars/clean_acts/take_04_clean.wav` | `ORPHAN / SCRATCH` | 23.95 | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/clean_acts/take_05_clean.wav` | `_cleanup_review/output/secret_wars/clean_acts/take_05_clean.wav` | `ORPHAN / SCRATCH` | 20.30 | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/clean_acts/take_06_clean.wav` | `_cleanup_review/output/secret_wars/clean_acts/take_06_clean.wav` | `ORPHAN / SCRATCH` | 23.30 | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/clean_acts/take_07_clean.wav` | `_cleanup_review/output/secret_wars/clean_acts/take_07_clean.wav` | `ORPHAN / SCRATCH` | 25.21 | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/clean_acts/take_08_clean.wav` | `_cleanup_review/output/secret_wars/clean_acts/take_08_clean.wav` | `ORPHAN / SCRATCH` | 32.78 | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/clean_acts/take_09_clean.wav` | `_cleanup_review/output/secret_wars/clean_acts/take_09_clean.wav` | `ORPHAN / SCRATCH` | 19.95 | Intermediate pre-master scratch WAVs from prepare_episode.py |
| `output/secret_wars/preview_30s.mp4` | `_cleanup_review/output/secret_wars/preview_30s.mp4` | `ORPHAN / SCRATCH` | 9.94 | Unreferenced early 30s preview draft |
| `output/secret_wars/preview_30s_v2.mp4` | `_cleanup_review/output/secret_wars/preview_30s_v2.mp4` | `ORPHAN / SCRATCH` | 36.25 | Unreferenced v2 30s preview draft |
| `output/secret_wars/qa_full_v2/full_01_gauntlet_shatter.png` | `_cleanup_review/output/secret_wars/qa_full_v2/full_01_gauntlet_shatter.png` | `ORPHAN / SCRATCH` | 2.19 | Superseded v2 full-pass QA stills (Dec 8), replaced by qa_split/ |
| `output/secret_wars/qa_full_v2/full_02_war_room_namor.png` | `_cleanup_review/output/secret_wars/qa_full_v2/full_02_war_room_namor.png` | `ORPHAN / SCRATCH` | 2.27 | Superseded v2 full-pass QA stills (Dec 8), replaced by qa_split/ |
| `output/secret_wars/qa_full_v2/full_03_library_rabum.png` | `_cleanup_review/output/secret_wars/qa_full_v2/full_03_library_rabum.png` | `ORPHAN / SCRATCH` | 2.13 | Superseded v2 full-pass QA stills (Dec 8), replaced by qa_split/ |
| `output/secret_wars/qa_full_v2/full_04_manhattan_liferaft.png` | `_cleanup_review/output/secret_wars/qa_full_v2/full_04_manhattan_liferaft.png` | `ORPHAN / SCRATCH` | 2.31 | Superseded v2 full-pass QA stills (Dec 8), replaced by qa_split/ |
| `output/secret_wars/qa_full_v2/full_05_beyonders_monoliths.png` | `_cleanup_review/output/secret_wars/qa_full_v2/full_05_beyonders_monoliths.png` | `ORPHAN / SCRATCH` | 1.93 | Superseded v2 full-pass QA stills (Dec 8), replaced by qa_split/ |
| `output/secret_wars/qa_full_v2/full_06_battleworld_throne.png` | `_cleanup_review/output/secret_wars/qa_full_v2/full_06_battleworld_throne.png` | `ORPHAN / SCRATCH` | 1.98 | Superseded v2 full-pass QA stills (Dec 8), replaced by qa_split/ |
| `output/secret_wars/qa_full_v2/full_07_doom_vs_thanos.png` | `_cleanup_review/output/secret_wars/qa_full_v2/full_07_doom_vs_thanos.png` | `ORPHAN / SCRATCH` | 2.27 | Superseded v2 full-pass QA stills (Dec 8), replaced by qa_split/ |
| `output/secret_wars/qa_full_v2/full_08_epilogue_pillars.png` | `_cleanup_review/output/secret_wars/qa_full_v2/full_08_epilogue_pillars.png` | `ORPHAN / SCRATCH` | 1.94 | Superseded v2 full-pass QA stills (Dec 8), replaced by qa_split/ |
| `output/secret_wars/qa_stills/qa_01_cold_open.png` | `_cleanup_review/output/secret_wars/qa_stills/qa_01_cold_open.png` | `ORPHAN / SCRATCH` | 1.23 | Superseded v1 QA stills (Dec 7), replaced by qa_split/ |
| `output/secret_wars/qa_stills/qa_02_illuminati_gauntlet.png` | `_cleanup_review/output/secret_wars/qa_stills/qa_02_illuminati_gauntlet.png` | `ORPHAN / SCRATCH` | 1.27 | Superseded v1 QA stills (Dec 7), replaced by qa_split/ |
| `output/secret_wars/qa_stills/qa_03_namor_cabal.png` | `_cleanup_review/output/secret_wars/qa_stills/qa_03_namor_cabal.png` | `ORPHAN / SCRATCH` | 1.32 | Superseded v1 QA stills (Dec 7), replaced by qa_split/ |
| `output/secret_wars/qa_stills/qa_04_rabum_molecule.png` | `_cleanup_review/output/secret_wars/qa_stills/qa_04_rabum_molecule.png` | `ORPHAN / SCRATCH` | 1.40 | Superseded v1 QA stills (Dec 7), replaced by qa_split/ |
| `output/secret_wars/qa_stills/qa_05_freeze_vote.png` | `_cleanup_review/output/secret_wars/qa_stills/qa_05_freeze_vote.png` | `ORPHAN / SCRATCH` | 0.29 | Superseded v1 QA stills (Dec 7), replaced by qa_split/ |
| `output/secret_wars/qa_stills/qa_06_liferaft_beyonders.png` | `_cleanup_review/output/secret_wars/qa_stills/qa_06_liferaft_beyonders.png` | `ORPHAN / SCRATCH` | 1.56 | Superseded v1 QA stills (Dec 7), replaced by qa_split/ |
| `output/secret_wars/qa_stills/qa_07_battleworld_throne.png` | `_cleanup_review/output/secret_wars/qa_stills/qa_07_battleworld_throne.png` | `ORPHAN / SCRATCH` | 1.31 | Superseded v1 QA stills (Dec 7), replaced by qa_split/ |
| `output/secret_wars/qa_stills/qa_08_doom_kills_thanos.png` | `_cleanup_review/output/secret_wars/qa_stills/qa_08_doom_kills_thanos.png` | `ORPHAN / SCRATCH` | 1.25 | Superseded v1 QA stills (Dec 7), replaced by qa_split/ |
| `output/secret_wars/qa_stills/qa_09_endscreen.png` | `_cleanup_review/output/secret_wars/qa_stills/qa_09_endscreen.png` | `ORPHAN / SCRATCH` | 0.95 | Superseded v1 QA stills (Dec 7), replaced by qa_split/ |
| `output/secret_wars/qa_v2/v2_02_earth_reveal.png` | `_cleanup_review/output/secret_wars/qa_v2/v2_02_earth_reveal.png` | `ORPHAN / SCRATCH` | 2.02 | Unreferenced v2 QA still (v2_01 and v2_04 kept as referenced in SKILL.md) |
| `output/secret_wars/qa_v2/v2_03_collision.png` | `_cleanup_review/output/secret_wars/qa_v2/v2_03_collision.png` | `ORPHAN / SCRATCH` | 2.31 | Unreferenced v2 QA still (v2_01 and v2_04 kept as referenced in SKILL.md) |
| `output/secret_wars/qa_v3/frame_10275.png` | `_cleanup_review/output/secret_wars/qa_v3/frame_10275.png` | `ORPHAN / SCRATCH` | 1.80 | Superseded pre-split v3 QA stills (Dec 9), replaced by qa_split/ |
| `output/secret_wars/qa_v3/frame_19750.png` | `_cleanup_review/output/secret_wars/qa_v3/frame_19750.png` | `ORPHAN / SCRATCH` | 1.47 | Superseded pre-split v3 QA stills (Dec 9), replaced by qa_split/ |
| `output/secret_wars/qa_v3/frame_20500.png` | `_cleanup_review/output/secret_wars/qa_v3/frame_20500.png` | `ORPHAN / SCRATCH` | 1.83 | Superseded pre-split v3 QA stills (Dec 9), replaced by qa_split/ |
| `output/secret_wars/qa_v3/frame_30620.png` | `_cleanup_review/output/secret_wars/qa_v3/frame_30620.png` | `ORPHAN / SCRATCH` | 1.77 | Superseded pre-split v3 QA stills (Dec 9), replaced by qa_split/ |
| `output/secret_wars/qa_v3/frame_31900.png` | `_cleanup_review/output/secret_wars/qa_v3/frame_31900.png` | `ORPHAN / SCRATCH` | 1.63 | Superseded pre-split v3 QA stills (Dec 9), replaced by qa_split/ |
| `output/secret_wars/qa_v3/frame_34690.png` | `_cleanup_review/output/secret_wars/qa_v3/frame_34690.png` | `ORPHAN / SCRATCH` | 1.96 | Superseded pre-split v3 QA stills (Dec 9), replaced by qa_split/ |
| `output/secret_wars/qa_v3/frame_35100.png` | `_cleanup_review/output/secret_wars/qa_v3/frame_35100.png` | `ORPHAN / SCRATCH` | 1.46 | Superseded pre-split v3 QA stills (Dec 9), replaced by qa_split/ |
| `output/secret_wars/qa_v3/frame_38950.png` | `_cleanup_review/output/secret_wars/qa_v3/frame_38950.png` | `ORPHAN / SCRATCH` | 1.57 | Superseded pre-split v3 QA stills (Dec 9), replaced by qa_split/ |
| `output/secret_wars/qa_v3/frame_5310.png` | `_cleanup_review/output/secret_wars/qa_v3/frame_5310.png` | `ORPHAN / SCRATCH` | 1.78 | Superseded pre-split v3 QA stills (Dec 9), replaced by qa_split/ |
| `output/secret_wars/qa_v3/frame_55.png` | `_cleanup_review/output/secret_wars/qa_v3/frame_55.png` | `ORPHAN / SCRATCH` | 1.53 | Superseded pre-split v3 QA stills (Dec 9), replaced by qa_split/ |
| `output/secret_wars/secret_wars_ep2_draft_v1.mp4` | `_cleanup_review/output/secret_wars/secret_wars_ep2_draft_v1.mp4` | `ORPHAN / SCRATCH` | 1748.54 | Superseded unsplit v1 draft render replaced by secret_wars_part1_master.mp4 and secret_wars_part2_master.mp4 |
| `output/secret_wars/secret_wars_master_vo.wav` | `_cleanup_review/output/secret_wars/secret_wars_master_vo.wav` | `DUPLICATE` | 253.13 | Identical SHA-256 (738520e78228) to remotion-engine/public/audio/secret_wars/secret_wars_master_vo.wav |
| `output/test_10s_source.mp4` | `_cleanup_review/output/test_10s_source.mp4` | `DUPLICATE` | 9.19 | Identical SHA-256 (7dbc45aa02a5) to remotion-engine/public/projects/test_reel/source.mp4 |
| `remotion-engine/public/projects/doom_collector/cold_open_tight.wav` | `_cleanup_review/remotion-engine/public/projects/doom_collector/cold_open_tight.wav` | `ORPHAN / SCRATCH` | 5.80 | Unreferenced scratch WAV in public/projects/doom_collector/; not loaded by staticFile() |
