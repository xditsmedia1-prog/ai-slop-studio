# Anti-Slop Studio Pipeline

Standalone cluster pipeline combining the highest-value MIT & Apache-2.0 tools from the 21 audited repositories — completely isolated from `.agents/skills/` and designed specifically around non-slop editorial reference aesthetics.

## Quickstart

### 1. Visual Style & Pipeline Picker (See & Hear Everything First)
Launch the local studio picker to visually preview every custom reference style, color palette, procedural Anidoodle canvas, caption engine, and playable CC0 sound effects, then save your custom `pipeline_config.json`:

```powershell
cd "D:\Github repo audits\anti-slop-studio"
py -3.14 studio_server.py
```

### 2. Render & Audit a Talking-Head Video End-to-End
```powershell
py -3.14 pipeline/run_pipeline.py --video "..\motion\raw\The 3 second visual hook rule 1.mp4" --config pipeline_config.json --out output/my_editorial_reel
```

Optional flags:
- `--transcript "..\motion\work\audio.json"` — reuse existing Whisper timestamps instantly
- `--music "path\to\track.mp3"` — align reveals to kick beats & auto-duck under dialogue
- `--stills-only` — fast review frame & style check without waiting for full encode

### 3. Open Remotion Interactive Studio
```powershell
cd "D:\Github repo audits\anti-slop-studio\remotion-engine"
npm.cmd run studio
```

## Integrated Cluster Architecture
1. **Talking-Head Analysis (`pipeline/analyze_talking_head.py`)**: OpenCV YuNet face tracker (`shorts-generator` MIT) + OpenShorts EMA framing & dual-speaker check (`openshorts` MIT) + empty quadrant mapper (`barty`) + `faster-whisper`.
2. **2.5D Depth Matting (`pipeline/segment_speaker.py`)**: YuNet-seeded transparent speaker foreground extractor (`speaker_alpha.mov`) for placing charts & animations behind the speaker.
3. **Remotion 4.x + Anidoodle + GSAP Engine (`remotion-engine/`)**: Deterministic `AnidoodleCanvas` (`blueprint`, `pocketWatch`, `moonPhases`, `fox`, `halftone`, `scrapbook`), GSAP timeline scrubbing hook (`useGsapTimeline.ts`), and 5 custom anti-slop reference components (`AgencyPaperCallout`, `CobaltHandleBlock`, `PeriwinkleTapeBlock`, `AubergineEditorialCard`, `TalkingHeadFocalType`).
4. **Audio Mastering (`pipeline/audio_master.py`)**: SciPy kick peak alignment (`brag` pattern) + CC0 SFX placement (`barty` bank) + speech RMS ducking + EBU R128 loop targeting `-16 LUFS / <= -4 dBFS`.
5. **Automated QA (`pipeline/quality_gate.py`)**: Huashu `film_gate.py` guarding against static PPT rhythm (`<3.5%` motion), dead blank frames, and accidental neon blue-purple AI slop.
