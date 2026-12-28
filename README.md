# Anti-Slop Studio

[![Anti-Slop Studio CI](https://github.com/xditsmedia1-prog/ai-slop-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/xditsmedia1-prog/ai-slop-studio/actions/workflows/ci.yml)

**Anti-Slop Studio** is a standalone, local-first video production workbench uniting **Remotion 4.x**, **Refined Comic-Noir v2.0** (`refined-comic-noir`, `noirMotionV2.tsx`, `noirShotKit.tsx`, `NoirAnatomyKit.tsx`), pure-code **Flat-Vector Puppet** rigs (`puppetCraft.ts`), **Procedural Comic 2.5D** (`Stage25DPro`), **Track 7 Illustrated Hybrid** (`IllustratedBeatStage`), **Anidoodle** procedural canvases & offline BGM synthesis, **Three.js / Cinema 3D (`N8AO` + `PMREM` + Bloom)**, **OpenCV YuNet** talking-head tracking, **Faster-Whisper** CPU `int8` alignment, **IndexTTS-2.5** local emotional voice cloning, **SciPy 4-stem cinema audio mastering**, and the **Huashu Anti-Slop Film Gate**—fronted by an offline **React Multi-Window Studio Workbench** (`studio-ui/` + `studio_server.py`).

Full project inventory, asset hashes, and composition paths live in [REPO_MAP.md](REPO_MAP.md).

---

## Table of Contents
1. [Showcase & Reference Outputs](#showcase--reference-outputs)
2. [5 Style Windows & 35 Compositions](#5-style-windows--35-compositions)
3. [Canonical File & Asset Locations](#canonical-file--asset-locations)
4. [Complete Step-by-Step Installation Guide](#complete-step-by-step-installation-guide)
5. [React Multi-Window Workbench (`studio_server.py`)](#react-multi-window-workbench-studio_serverpy)
6. [Rendering & CLI Workflows](#rendering--cli-workflows)
7. [Skills & Subagents Cluster Reference](#skills--subagents-cluster-reference)
8. [`pipeline_config.json` & Troubleshooting](#pipeline_configjson--troubleshooting)

---

## Showcase & Reference Outputs

Every frame below is **100% pure-code SVG + TypeScript/Remotion** (zero external PNG/JPG artwork, zero AI stock backgrounds), rendered directly from this repository.

> **Reference Videos:** Full `.mp4` masters are kept local and ignored by git to stay under GitHub's file-size limits. Use the **Render Command** column below to reproduce any video locally, or drop your published YouTube / Reels URLs into the table.

### 1. Refined Comic-Noir v3.0 — `16:9` Video Essay (`DoomsdayExplainedEssay`)

![Avengers: Doomsday Explained — God Emperor Thumbnail](docs/showcase/doomsday_explained_thumb_16x9.jpg)

![Avengers: Doomsday Explained — 24-Frame Contact Sheet](docs/showcase/doomsday_explained_sheet.jpg)

### 2. Refined Comic-Noir v3.0 — `9:16` Vertical Shorts (`TobeyPart2VerticalShort` & `SpiderMan1127VerticalShort`)

| `TobeyPart2VerticalShort` (16:9 Cover) | `SpiderMan1127VerticalShort` (16:9 Cover) |
|---|---|
| ![Tobey Part 2 16:9 Thumbnail](docs/showcase/tobey_part2_thumb_16x9.jpg) | ![Spider-Man Earth-1127 16:9 Thumbnail](docs/showcase/spiderman_1127_thumb_16x9.jpg) |

| `TobeyPart2CoverVertical` (`9:16` IG Safe Crop) | `TobeyPart2VerticalShort` 4×2 Contact Sheet |
|---|---|
| <img src="docs/showcase/tobey_part2_cover_9x16.jpg" width="240" alt="Tobey Part 2 9:16 Cover" /> | ![Tobey Part 2 4x2 Contact Sheet](docs/showcase/tobey_part2_sheet.jpg) |

### 3. Flat-Vector Puppet Studio — `9:16` Shorts (`BlackHoleVerticalShort` & `BattleworldVerticalShort`)

| `BlackHoleVerticalShort` (`16:9` Cover) | `BattleworldVerticalShort` (`9:16` Cover) |
|---|---|
| ![Black Hole Short Thumbnail](docs/showcase/black_hole_thumb_16x9.jpg) | <img src="docs/showcase/battleworld_cover_9x16.jpg" width="240" alt="Battleworld 9:16 Cover" /> |

### Reference Video Catalog

| Composition ID | Style Track | Aspect & Target | Sample Render Command |
|---|---|---|---|
| `DoomsdayExplainedEssay` | Refined Comic-Noir v3.0 | `16:9` (`1920x1080 @ 30fps`) · Essay | `npx remotion render src/index.ts DoomsdayExplainedEssay ../output/doomsday_explained/doomsday_explained_master.mp4 --codec=h264 --concurrency=4` |
| `TobeyPart2VerticalShort` | Refined Comic-Noir v3.0 | `9:16` (`1080x1920 @ 30fps`) · `47.5s` Short | `npx remotion render src/index.ts TobeyPart2VerticalShort ../output/tobey_part2_short/tobey_part2_short_master.mp4 --codec=h264 --concurrency=4` |
| `SpiderMan1127VerticalShort` | Refined Comic-Noir v3.0 | `9:16` (`1080x1920 @ 30fps`) · Short + CTA | `npx remotion render src/index.ts SpiderMan1127VerticalShort ../output/spiderman_1127_short/spiderman_1127_short_master.mp4 --codec=h264 --concurrency=4` |
| `BlackHoleVerticalShort` | Flat-Vector Puppet Studio | `9:16` (`1080x1920 @ 30fps`) · `54.1s` Short | `npx remotion render src/index.ts BlackHoleVerticalShort ../output/black_hole_short/black_hole_vertical_short_master.mp4 --codec=h264 --concurrency=4` |
| `BattleworldVerticalShort` | Flat-Vector Puppet Studio | `9:16` (`1080x1920 @ 30fps`) · `50.6s` Short | `npx remotion render src/index.ts BattleworldVerticalShort ../output/battleworld_short/battleworld_vertical_short_master.mp4 --codec=h264 --concurrency=4` |

---

## 5 Style Windows & 35 Compositions

Anti-Slop Studio enforces a **strict boundary** between **Sector 1: 100% Faceless Full-Screen Animation** and **Sector 2: Agency Talking-Head Reels** (never mix animated lore or puppets into `split_5050` talking-head panels):

### Sector 1 — 100% Faceless Full-Screen Animation (`16:9` & `9:16` · Zero Talking Heads, Zero 50/50 Splits)

| Style Window / Track | Skill & Engine | Registered Compositions (`remotion-engine/src/Root.tsx`) | Format & Audio Target |
|---|---|---|---|
| **1. Flat-Vector Puppet Studio** | `.agents/skills/flat-vector-puppet-studio/SKILL.md` (`explainer25d/puppets/puppetCraft.ts`) | `AnubisVerticalShort`, `BlackHoleVerticalShort`, `BattleworldVerticalShort`, `DecemberSkyVerticalShort`, `InternetShutdownVerticalShort`, `SecretWarsPart2Puppets` (+ matching `*Thumb` / `*CoverVertical`) | `9:16` (`1080x1920`) & `16:9` (`1920x1080`) @ `30fps` · `-14.0 LUFS / -1.0 dBTP` |
| **2. Procedural Comic 2.5D & Matte / Cinema 3D** | `skill/cinematic-motion-bg/SKILL.md`, `.agents/skills/remotion-25d-video-essay/SKILL.md`, `skill/cartoon-3d-documentary/SKILL.md` (`Stage25DPro`, `ProceduralBackgrounds`, `toon3d/`) | `SecretWarsPart1`, `SecretWarsPart2`, `SecretWarsEssay`, `LoreFramed16x9Short`, `LoreFullVerticalShort`, `Doom25DEssayV2`, `Doom25DEssay`, `Doom25DProof`, `DoomPoc10s`, `DoomCollectorEssay` | `16:9` (`1920x1080`) & `9:16` (`1080x1920`) @ `30fps` · `-14.0 LUFS / -1.0 dBTP` |
| **3. Track 7 Flat-Vector Hybrid (Tier 2)** | `.agents/skills/rover-hybrid-25d/SKILL.md` (`IllustratedBeatStage`, `CurvedCalloutLabel`, `pipeline/validate_clips.py`) | `HybridLoreEpisode`, `HybridLoreShort` | `16:9` (`1920x1080`) & `9:16` (`1080x1920`) @ `30fps` · `-14.0 LUFS / -1.0 dBTP` |
| **4. Refined Comic-Noir v2.0 *(Track 1 Isolated Full-Screen)*** | `.agents/skills/refined-comic-noir/SKILL.md`, `skill/refined-comic-noir/SKILL.md`, `docs/styles/refined_comic_noir.md` (`noirMotionV2.tsx`, `noirShotKit.tsx`, `NoirAnatomyKit.tsx`, `DoomsdayRigs/Scenes/Thumb`, `IronManNoirRigs/Scenes/Thumb`) | `DoomsdaySecretsVerticalShort` (`DoomsdaySecretsThumb`, `DoomsdaySecretsCoverVertical`), `IronManStarkSolutionsVerticalShort` (`IronManStarkSolutionsThumb`, `IronManStarkSolutionsCoverVertical`) | `9:16` (`1080x1920`) & `16:9` (`1920x1080` thumbs) @ `30fps` · `-14.0 LUFS / -1.0 dBTP` |

### Sector 2 — Agency Talking-Head Reels (Strictly Isolated)

| Style Window / Track | Skill & Engine | Registered Compositions (`remotion-engine/src/Root.tsx`) | Format & Audio Target |
|---|---|---|---|
| **5. Agency Talking-Head Reels** | `.agents/skills/daily-reel-pipeline/SKILL.md` (`editorial/`, `anidoodle/`, `segment_speaker.py` GrabCut) | `MasterTalkingHead`, `StyleShowcase` (`1920x1600` style sheet) | `9:16` (`1080x1920`, dynamic) @ `30fps` · `reels_shortform` (`-14.0 LUFS / -1.0 dBTP`) |

See [REPO_MAP.md](REPO_MAP.md#2-complete-composition-inventory-all-15-compositions-in-remotion-enginesrcroottx) for per-composition source files and exact `staticFile()` asset mappings.

---

## Canonical File & Asset Locations

To prevent duplicate copies and scattered assets across folders, all scripts, compositions, and agents follow this single folder contract:

| Artifact Type | Canonical Path | Rules |
|---|---|---|
| **Runtime media loaded by Remotion (`staticFile`)** | `remotion-engine/public/audio/<project>/`, `remotion-engine/public/assets/<project>/`, `remotion-engine/public/sfx/` | ONLY place Remotion runtime media here (never load runtime media from a root `assets/` folder). Root `assets/` is reserved solely for CLI input voiceover takes and `ref_voice.wav`. |
| **Reusable visual engines** | `remotion-engine/src/explainer25d/procedural/` (comic), `remotion-engine/src/explainer25d/puppets/` (flat-vector puppets + Track 1 `noirMotionV2.tsx` / `noirShotKit.tsx` / `NoirAnatomyKit.tsx` / `Doomsday*` / `IronManNoir*`), `remotion-engine/src/explainer25d/hybrid/` (Track 7) | House reusable rigs, camera/ink helpers, and stage primitives in their domain subfolder. |
| **Episode / Short compositions** | `remotion-engine/src/compositions/` (multi-file long-form essays grouped in `remotion-engine/src/compositions/<episode>/`) | Register all compositions in `remotion-engine/src/Root.tsx`. |
| **Rendered masters, QA stills & props JSONs** | `output/<project>/` (`output/<project>/qa/` for stills, `output/<project>/<project>_props.json`, `output/<project>/<project>_master.mp4`) | Never write loose QA stills or duplicate master WAVs/MP4s at `output/` root or outside `output/<project>/`. |
| **Skills & Style Docs** | `.agents/skills/<name>/SKILL.md` mirrored to `skill/<name>/SKILL.md` (+ `docs/styles/<name>.md`) | Author/edit in `.agents/skills/<name>/SKILL.md` and mirror byte-for-byte to `skill/<name>/SKILL.md` (which `studio_server.py` reads) and `docs/styles/` where applicable. |

---

## Complete Step-by-Step Installation Guide

### One-Command Quickstart (Recommended — Works With Any AI Agent)
- **Windows (PowerShell):**
  ```powershell
  git clone https://github.com/xditsmedia1-prog/ai-slop-studio.git
  cd ai-slop-studio
  .\setup.ps1              # Core stack + Node/Remotion + offline UI + doctor check
  # Optional add-ons: .\setup.ps1 -WithDev -WithTts -WithWhisperModel -WithGpu
  # Or everything except GPU: .\setup.ps1 -All
  ```
- **macOS / Linux:**
  ```bash
  git clone https://github.com/xditsmedia1-prog/ai-slop-studio.git
  cd ai-slop-studio
  chmod +x setup.sh && ./setup.sh
  # Optional add-ons: ./setup.sh --with-dev --with-tts --with-whisper-model --with-gpu
  ```
- **Use with ANY AI Agent:** Open this folder in **Antigravity**, **Claude Code** (`CLAUDE.md`), **Cursor** (`.cursor/rules/anti-slop-studio.mdc`), **GitHub Copilot** (`.github/copilot-instructions.md`), **Codex**, or **Gemini CLI** (`AGENTS.md`). Every agent reads `AGENTS.md` automatically and runs `python -m pipeline.doctor --json` to detect installed tools, cached Whisper weights, local Ollama models, optional TTS/research directories, and configured cloud API keys (never printing key values).
- **Local Config (`.env`):** `setup.ps1` / `setup.sh` copies `.env.example` → `.env` (gitignored). Set `BRAND_WATERMARK="YOUR CHANNEL"`, optional `INDEX_TTS_DIR`, `VIRAL_RADAR_DIR`, `REMOTION_TMP`, `OLLAMA_HOST`, or cloud API keys without editing tracked files.

### Manual Prerequisites & Install
- **Python 3.10+** (tested on 3.12 Linux CI and 3.14 Windows)
- **Node.js 20+** and **npm** (tested on Node 22/24)
- **FFmpeg & FFprobe** on `PATH` (`winget install --id Gyan.FFmpeg` / `brew install ffmpeg` / `sudo apt install ffmpeg`)

```bash
python3 -m venv .venv
# Activate: .\.venv\Scripts\Activate.ps1 (Windows) or source .venv/bin/activate (macOS/Linux)
python -m pip install -r requirements-core.txt

# Optional profiles:
#   requirements-dev.txt  (pytest, pytest-cov, ruff)
#   requirements-tts.txt  (edge-tts, sounddevice, mutagen; IndexTTS-2.5 via INDEX_TTS_DIR)
#   requirements-gpu.txt  (torch, onnxruntime, rembg, mediapipe)

cd remotion-engine && npm ci && npm run build:ui && cd ..
python -m pipeline.doctor --probe-ollama
```

### Windows Disk-Safe Temp Directory (Optional)
Route Chromium/Remotion temp frames to a custom directory by setting `REMOTION_TMP` in `.env` (defaults to the OS temp directory when unset):
```powershell
$env:TEMP = $env:REMOTION_TMP
$env:TMP = $env:REMOTION_TMP
```

### Launch the React Multi-Window Studio Workbench
```powershell
.\.venv\Scripts\python.exe studio_server.py
# Or double-click launch_picker.bat
# Optional flags: --port 8788 --no-browser
```
Open `http://127.0.0.1:8788`.

### 8. Launch Remotion Studio Preview
```powershell
cd remotion-engine
npx.cmd remotion studio src/index.ts --port=3005
```

### 9. Render `AnubisVerticalShort` (Flat-Vector Puppet Studio Example)
```powershell
# 1. Master VO/BGM (-14.0 LUFS / -1.0 dBTP) & CPU Faster-Whisper word sync -> output/anubis_short/anubis_props.json
py -3.14 pipeline/sync_anubis_short.py

# 2. Typecheck, test, and inspect QA stills before full MP4 encode
Push-Location remotion-engine
npx.cmd tsc --noEmit
npm.cmd test
npx.cmd remotion still src/index.ts AnubisVerticalShort "..\output\anubis_short\qa\still_f45.png" --frame=45 --props="..\output\anubis_short\anubis_props.json"

# 3. Full H.264 encode
npx.cmd remotion render src/index.ts AnubisVerticalShort "..\output\anubis_short\anubis_vertical_short_master.mp4" --props="..\output\anubis_short\anubis_props.json" --codec=h264 --concurrency=4
Pop-Location
```

### 10. Full Test & CI Verification Commands
```powershell
# Python byte-compile & unit tests (65 tests)
py -3.14 -m compileall -q studio_server.py pipeline tests/python
py -3.14 -m unittest discover -s tests/python -v

# Remotion lockfile, UI build, TypeScript & unit tests (103 tests)
npm.cmd --prefix remotion-engine ci --dry-run
npm.cmd --prefix remotion-engine run build:ui
npm.cmd --prefix remotion-engine run typecheck
npm.cmd --prefix remotion-engine test
```

---

## React Multi-Window Workbench (`studio_server.py`)

`studio_server.py` serves `studio_picker.html` (mounting `studio-ui/dist/studio-ui.js` & `studio-ui/dist/studio-ui.css`) exclusively on `127.0.0.1` (`8788` default).

### 5 Dedicated Style Windows (`studio-ui/`)
- **Sector 1 — 100% Faceless Full-Screen Animation:**
  1. **Refined Comic-Noir v2.0** (`refined-comic-noir`, `DoomsdaySecrets*`, `IronManStarkSolutions*`, `noirMotionV2.tsx`, `noirShotKit.tsx`, `NoirAnatomyKit.tsx`)
  2. **Flat-Vector Puppet Studio** (`flat-vector-puppet-studio`, `AnubisVerticalShort`, `BlackHole*`, `Battleworld*`, `DecemberSky*`, `InternetShutdown*`, `SecretWarsPart2Puppets`)
  3. **Procedural Comic 2.5D** (`cinematic-motion-bg`, `SecretWars*`, `Lore*Short`, `Doom*`)
  4. **Track 7 Flat-Vector Hybrid** (`rover-hybrid-25d`, `HybridLoreEpisode`, `HybridLoreShort`)
- **Sector 2 — Agency Talking-Head Reels (Strictly Isolated):**
  5. **Agency Talking-Head Reels** (`daily-reel-pipeline`, `MasterTalkingHead`, `StyleShowcase`)

Each window exposes its active skill path, canonical folder contract, sector boundary banner, registered compositions with one-click Studio/QA-still/render CLI commands, and a live read-only QA Stills Gallery (`/api/studio/qa-still`), alongside tabs for Visual Stack & Film Gate, Audio/SFX/BGM Synthesizer, All Compositions & Skills, and Preflight & CLI Builder.

### HTTP Routes & Loopback Hardening
Every request validates `Host` (`127.0.0.1:<port>` / `localhost:<port>`), and `POST` routes enforce same-origin `Origin`, `Sec-Fetch-Site`, `Content-Type: application/json`, a `262,144`-byte (`256 KB`) body cap, small-body socket draining (preventing Windows `WinError 10053` TCP `RST`), atomic `os.replace()` writes, and `60s`–`90s` subprocess timeouts:

| Route | Purpose |
|---|---|
| `GET /` · `GET /studio-ui/studio-ui.{js,css}` | Serves `studio_picker.html` and offline React Workbench assets from `studio-ui/dist/`. |
| `GET /api/config` · `POST /api/config` | Reads or atomically validates & persists `pipeline_config.json`. |
| `GET /api/workspace-info` | Scans `skill/**/SKILL.md`, `Root.tsx`, `pipeline/sfx/`, `output/studio_bgm_previews/`, and local binaries. |
| `GET /api/studio/catalog` | Returns the 5 Style Windows, 35+ compositions, `.agents ↔ skill` SHA-256 parity status, and QA still index. |
| `GET /api/studio/qa-still?path=...` | Read-only QA image endpoint restricted strictly inside `output/` (rejects path traversal with `403`). |
| `GET /api/showcase-still` | Serves `output/showcase_preview/styleshowcase_still.jpg` when rendered. |
| `POST /api/bgm/preview` | Runs `node render_anidoodle_bgm.mjs` (`10–60s`, seedable, 60s timeout) into `output/studio_bgm_previews/`. |
| `POST /api/preflight/tsc` | Runs `npx.cmd tsc --noEmit` inside `remotion-engine/` (90s timeout). |
| `POST /api/preflight/tools` | Runs `node pipeline/copy_style.mjs check` (60s timeout). |

---

## Rendering & CLI Workflows

- **Talking-Head Editorial Reel:** `py -3.14 pipeline/run_pipeline.py --video "raw-footage/clip.mp4" --config pipeline_config.json --out output/my_reel`
- **Refined Comic-Noir v2.0 Shorts Sync & Shared Core:** `pipeline/sync_short_core.py` provides shared VO discovery/mastering (`-14.0 LUFS / -1.0 dBTP`, `0.15s` lead-in, `75–80 Hz` HPF, `1.8:1` comp), CPU `int8` Faster-Whisper `spokenWords`, noun normalization, 100%-coverage captions, J-cut SFX pre-laps, `12f` clean tails, and atomic BOM-free JSON writes (tested by `tests/python/test_sync_short_core.py`). Existing short scripts: `py -3.14 pipeline/sync_doomsday_short.py` & `py -3.14 pipeline/sync_ironman_short.py` (`remotion-engine/src/test/noirMotionV2.test.ts` + `noirShotKit.test.ts`).
- **16:9 Essay Voiceover Prep & CPU Whisper Sync:** `py -3.14 pipeline/prepare_episode.py --episode <slug> --vo-dir assets/voiceover_<slug> --out-dir output/<slug>`
- **Secret Wars Part 1/2 Audio Split & `.srt` Export:** `py -3.14 pipeline/split_secret_wars_parts.py` & `py -3.14 pipeline/export_secret_wars_srt.py`
- **Track 7 Timeline Preflight:** `py -3.14 -m pipeline.validate_clips output/<project>/timeline.json --profile <16:9|9:16>`
- **Offline Anidoodle BGM Synthesis:** `node remotion-engine/render_anidoodle_bgm.mjs --style cinematic --duration 320 --seed 42 --out output/<project>/bgm.wav`
- **4-Stem Cinema Mastering (`-14.0 LUFS / -1.0 dBTP`):** `py -3.14 pipeline/audio_master.py --video ... --voice-source ... --music ... --out output/<project>/<project>_master.mp4`
- **Reference Style Study:** `node pipeline/copy_style.mjs init <style_id>`
- **Huashu Film Gate QA:** `py -3.14 pipeline/quality_gate.py --video output/<project>/<project>_master.mp4 --config pipeline_config.json --out output/<project>`

---

## Skills & Subagents Cluster Reference

### Authored Skills (`.agents/skills/` Mirrored 100% Byte-for-Byte to `skill/`)
- `refined-comic-noir/SKILL.md` *(v2.0, byte-identical mirror in `skill/refined-comic-noir/SKILL.md` and `docs/styles/refined_comic_noir.md`)* — Standalone Track 1 pure-code SVG track for serious movie/lore Reels (`noirMotionV2.tsx`, `noirShotKit.tsx`, `NoirAnatomyKit.tsx`, `DoomsdaySecretsVerticalShort`, `IronManStarkSolutionsVerticalShort`; strictly separate from `flat-vector-puppet-studio`)
- `flat-vector-puppet-studio/SKILL.md` — Pure-code SVG articulated puppet shorts & 16:9 essays (`puppetCraft.ts`, autonomous script-to-scene & joint protocol)
- `remotion-25d-video-essay/SKILL.md` (+ `references/`) — 16:9 2.5D matte documentary essays & autonomous production protocol
- `rover-hybrid-25d/SKILL.md` — Track 7 Tier 2 illustrated hybrid + `validate_clips.py` contract
- `lore-packaging-and-qa/SKILL.md` — 3-element thumbnails, `<55`-char titles, `.srt` export, `320x180` readability gate
- `daily-reel-pipeline/SKILL.md` — Agency Talking-Head 9:16 Reels (`MasterTalkingHead`, 3-Second Graft, 2-line `split_5050` cap)

*(Additional specialized skill packs in `skill/` scanned by `studio_server.py`: `SKILL.md`, `cartoon-3d-documentary`, `cinematic-motion-bg`, `copy-video-style`, `matte-25d-explainer`, `sound-design-director`, `story-script-director`, `visual-qa-director`, `zackd-curiosity-mode`. Official Remotion Agent Skills live in `remotion-engine/.agents/skills/`.)*

### Subagent Boundaries (`.agents/agents/*.md`)
- `remotion-artist.md` — Owns 100% faceless full-screen compositions (`SecretWars*`, `Lore*Short`, `HybridLore*`, puppet & Track 1 `refined-comic-noir` v2.0 Shorts/Covers, `explainer25d/**`, `Root.tsx`)
- `reels-engineer.md` — Owns talking-head & agency reel engine (`MasterTalkingHead.tsx`, `types.ts`, `editorial/**`, `remotion-engine/package.json`, `remotion-engine/src/test/**`, `.github/workflows/ci.yml`)
- `pipeline-engineer.md` — Owns Python media/audio/QA pipeline (`pipeline/**`, `pipeline_config.json`, `requirements-*.txt`, `tests/python/`)
- `security-workbench.md` — Owns local loopback workbench (`studio_server.py`, `studio_picker.html`, `studio-ui/**`, `README.md`, `tests/python/test_studio_server.py`)
- `qa-verifier.md` — Read-only verification gate (typechecks, tests, `validate_clips`, targeted stills, `320x180` thumbnail check)

---

## `pipeline_config.json` & Troubleshooting

### Audio Delivery Presets
| Preset Name | Target Integrated Loudness | True Peak Ceiling | Typical Target |
|---|---|---|---|
| `reels_shortform` *(default)* | `-14.0 LUFS` | `-1.0 dBTP` | Vertical 9:16 Reels & Shorts |
| `youtube_longform` | `-14.0 LUFS` | `-1.0 dBTP` | 16:9 Essays & Documentaries |
| `broadcast_safe` | `-16.0 LUFS` | `-2.0 dBTP` | Conservative / Broadcast-safe headroom |

### Troubleshooting
1. **Faster-Whisper on Windows Python 3.14 without CUDA DLLs:** Always initialize CPU `int8` directly: `WhisperModel("base.en", device="cpu", compute_type="int8")`.
2. **Remotion Studio Port Conflict:** Pass `--port=3005` (`npx.cmd remotion studio src/index.ts --port=3005`).
3. **3D / WebGL Rendering on Windows:** `render.mjs` sets `chromiumOptions.gl` to `angle` (`--gl=angle`).
4. **Never Launch Long MP4 Renders Blind:** Run `tsc --noEmit` -> `npm test` -> inspect 6 targeted stills + `320px` contact sheet via `remotion still` before full `--codec=h264 --concurrency=4` encodes.
5. **Prevent GitHub 100 MB Push Rejections:** `.gitignore` ignores `output/`, `assets/`, `remotion-engine/public/audio/`, `remotion-engine/public/projects/`, `_cleanup_review/`, `dist/`, and large binary media extensions.
