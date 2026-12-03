# Anti-Slop Studio Pipeline

Standalone cluster pipeline combining MIT & Apache-2.0 video, audio, and storytelling tools — built around **Remotion 4.x** and non-slop editorial aesthetics.

## Project Workspace Layout
- `raw-footage/` — Input talking-head or source video clips
- `brolls/` — B-roll video clips & cutaways
- `assets/` — Logos, reference voice clips (`ref_voice.wav`), ElevenLabs/IndexTTS audio exports, static overlays
- `script/` — Drafts, storyboards (`*_storyboard.md`), and voiceover scripts (`*_voiceover*.txt`)
- `output/` — Intermediate renders & reference style studies (`output/styles/<name>/`)
- `final-output/` — Final mastered exports

---

## Quickstart

### 1. Visual Style & Pipeline Picker (Portal UI)
Launch the local studio picker to preview editorial systems, palettes, Anidoodle canvases, captions, CC0 SFX, aspect ratios (`9:16` / `16:9` / `1:1`), and voiceover/script engines, then save `pipeline_config.json`:

```powershell
cd "D:\Github repo audits\anti-slop-studio"
py -3.14 studio_server.py
```

### 2. Study Any Reference Video (Remotion-Only Style Copy + Deep Review)
Download & dissect any local MP4 or YouTube URL (`cuts`, `sheets`, `colors`, 12fps motion bursts, camera push-ins, flashes, audio BPM/onsets, and Remotion config emission):

```powershell
node pipeline/copy_style.mjs check
node pipeline/copy_style.mjs init my-ref-style
cd output/styles/my-ref-style
node ../../../pipeline/copy_style.mjs reference "<file-or-youtube-url>" --seconds 60
node ../../../pipeline/copy_style.mjs cuts
node ../../../pipeline/copy_style.mjs sheet
node ../../../pipeline/copy_style.mjs colors
node ../../../pipeline/copy_style.mjs review
node ../../../pipeline/copy_style.mjs emit-config --custom-palette
node ../../../pipeline/copy_style.mjs snap
```

### 3. Write, Humanize & Score Scripts (`story-script-director`)
Convert a tagged script draft (`[SCENE]`, `[STICKMAN]`, `[BROLL]`, `[3D]`, `[SFX]`, `[PAUSE]`) into a clean voiceover script + Remotion storyboard, scored via `H:\viral radar` (`ig-human` + `hookscore.py`):

```powershell
py -3.14 pipeline/prep_voiceover.py --script script/vader_case_study_draft.md
```

### 4. Generate Unlimited Emotional Voiceovers Locally (`IndexTTS-2.5`)
Clone any narrator voice (`3–15s` reference clip in `assets/`) and synthesize emotion-tagged scripts locally on your GPU (`D:\tools\index-tts`, FP16/BF16 Low-VRAM mode):

```powershell
# Dry-run emotion parsing
py -3.14 pipeline/local_tts.py --script script/vader_case_study_voiceover_v4.txt --dry-run

# Generate section .wav files + FULL.wav
py -3.14 pipeline/local_tts.py --script script/vader_case_study_voiceover_v4.txt --voice "assets/your_ref_voice.mp3" --out assets/voiceover

# Or launch the IndexTTS-2.5 Gradio WebUI
py -3.14 pipeline/local_tts.py --webui
```

### 5. Render & Audit a Video End-to-End
```powershell
py -3.14 pipeline/run_pipeline.py --video "raw-footage\your_clip.mp4" --config pipeline_config.json --out final-output/my_editorial_reel
```

Optional flags:
- `--transcript "path\to\audio.json"` — reuse existing Whisper timestamps
- `--music "path\to\track.mp3"` — align reveals to kick beats & auto-duck under dialogue
- `--stills-only` — fast review frame & style check without waiting for full encode

### 6. Open Remotion Interactive Studio
```powershell
cd "D:\Github repo audits\anti-slop-studio\remotion-engine"
npm.cmd run studio
```

---

## Integrated Cluster Architecture
1. **Talking-Head Analysis (`pipeline/analyze_talking_head.py`)**: OpenCV YuNet face tracker + OpenShorts EMA framing & dual-speaker check + empty quadrant mapper + `faster-whisper`.
2. **2.5D Depth Matting (`pipeline/segment_speaker.py`)**: YuNet-seeded transparent speaker foreground extractor (`speaker_alpha.mov`) for placing charts & animations behind the speaker.
3. **Reference Style Copy & Deep Review (`pipeline/copy_style.mjs`, `pipeline/review_video.py`)**: FFmpeg cuts, 12fps burst sheets, color quantization, camera push-in/flash telemetry, audio onset detection, and Remotion config emitter.
4. **Story Script & Local Emotional TTS (`pipeline/prep_voiceover.py`, `pipeline/local_tts.py`)**: Bridges `H:\viral radar` (`ig-human`, `hookscore.py`) and `IndexTTS-2.5` (`D:\tools\index-tts`) 8D emotion vectors.
5. **Remotion 4.x + Anidoodle + GSAP + Three.js (`remotion-engine/`)**: Deterministic `AnidoodleCanvas`, GSAP timeline scrubbing (`useGsapTimeline.ts`), `resolvePalette()` custom reference palette support, and 5 custom editorial components (`AgencyPaperCallout`, `CobaltHandleBlock`, `PeriwinkleTapeBlock`, `AubergineEditorialCard`, `TalkingHeadFocalType`).
6. **Audio Mastering (`pipeline/audio_master.py`)**: SciPy kick peak alignment + CC0 SFX placement (`pipeline/sfx/`) + speech RMS ducking + EBU R128 loop targeting `-16 LUFS / <= -4 dBFS`.
7. **Automated QA (`pipeline/quality_gate.py`)**: `huashu_film_gate.py` guarding against static PPT rhythm (`<3.5%` motion), dead blank frames, and accidental neon blue-purple AI slop.
