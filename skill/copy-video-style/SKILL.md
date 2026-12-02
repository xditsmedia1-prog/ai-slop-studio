---
name: copy-video-style
description: Remotion-only reference video style analyzer and translator for anti-slop-studio. Studies a reference video (local file or URL) using FFmpeg cuts, contact sheets, full-res stills, and color quantization via pipeline/copy_style.mjs, writes a structured style-card.md, filters out AI slop via anti-slop-rules.md, and outputs a Remotion pipeline_config.json + remotion_props.json (or custom Remotion components) for MasterTalkingHead — zero Hyperframes.
version: 1.0.0
---

# Copy Video Style (Remotion-Only Cluster Skill)

Use this skill whenever the user pastes a reference video (file or link) and wants to analyze its editing style, build a reusable **style card**, or apply that style (with their own changes, 3D animations, and `brolls/`) inside **`anti-slop-studio` using Remotion only**.

**Engine rule:** Never use Hyperframes (`hyperframes`, `template.html`, or HTML-to-MP4). Every render, still, and custom motion component lives in [remotion-engine/](../../remotion-engine/) and runs through `MasterTalkingHead` + `pipeline/run_pipeline.py`.

---

## Step 1: Check Environment Readiness

```powershell
node pipeline/copy_style.mjs check
```

Verifies Node.js, `ffmpeg`/`ffprobe`, optional `yt-dlp` (for URLs), and `remotion-engine/` dependencies.

---

## Step 2: Initialize a Style Study & Ingest Reference

Create a study folder under `output/styles/<style-name>`:

```powershell
node pipeline/copy_style.mjs init <style-name>
cd output/styles/<style-name>
node ../../../pipeline/copy_style.mjs reference "<file-or-url>" [--from 0:00] [--seconds 60]
```

- If a URL download fails (e.g. Instagram/TikTok blocks `yt-dlp`), ask the user to drop the MP4 into `raw-footage/` or `assets/` and pass the local path.

---

## Step 3: Study the Reference Like an Editor

Extract cut rhythm, contact sheets, and color quantization:

```powershell
node ../../../pipeline/copy_style.mjs cuts
node ../../../pipeline/copy_style.mjs sheet
node ../../../pipeline/copy_style.mjs colors
node ../../../pipeline/copy_style.mjs review
```

`review` runs `pipeline/review_video.py` (camera push-ins/zooms, motion bursts, flash spikes, audio BPM/onsets, silence gaps, and Whisper timestamps into `study/review.json`) and automatically generates 12fps burst sheets + peak PNGs around every major animation window.

For fast transitions or exact typography/layout inspection:

```powershell
node ../../../pipeline/copy_style.mjs sheet --from 3 --to 5 --fps 12
node ../../../pipeline/copy_style.mjs frames --at 3.2,7.5
```

Inspect the generated `study/sheets/*.jpg` and `study/frames/*.png` with `read_file` alongside `study/cuts.json` and `study/colors.json`:
1. **Pace & Rhythm:** Cuts/min, average shot length, longest hold, and whether graphics stay on beat.
2. **Signature Moves (max 3):** e.g. ink callouts, skewed highlighter strips, focal caption lockups, B-roll cutaways, or 3D props.
3. **Typography & Framing:** Closest studio font in `remotion-engine/src/theme/palettes.ts` (`Inter`, `Anton`, `ArchivoBlack`, `Montserrat`, `Poppins`, `InstrumentSans`, `Lora`, `JetBrainsMono`, `GeistMono`, `Caveat`), tracking, and screen position.
4. **Colors:** Separate actual graphic background/ink/accent hexes from skin/room tones.

---

## Step 4: Write `style-card.md` & Enforce Anti-Slop Rules

Fill in `style-card.md` in the study folder using the measured numbers and observations. Then check every choice against [anti-slop-rules.md](../references/anti-slop-rules.md):
- Reject `#09090B` dark-mode bento neon purple/cyan glows (`quality_gate.py` enforces hue/saturation bounds).
- Reject identical repetitive linear `1.0 -> 1.08` zooms on every cut.
- Keep captions inside safe vertical margins (`yNorm` `0.66–0.76`) and clear of the speaker's face.

---

## Step 5: Emit Remotion Config & Render / Apply to Footage

Generate a Remotion-native `pipeline_config.json` and preview `remotion_props.json`:

```powershell
node ../../../pipeline/copy_style.mjs emit-config --preset agency-paper --palette agency-cream --caption FOCAL_REC --custom-palette
```

- **Preview style still in Remotion:**
  ```powershell
  node ../../../pipeline/copy_style.mjs snap
  ```
- **Render standalone Remotion style preview:**
  ```powershell
  node ../../../pipeline/copy_style.mjs render
  ```
- **Apply to your real video in `raw-footage/` (full talking-head + B-roll + SFX + Film Gate pipeline):**
  ```powershell
  py -3.14 ../../../pipeline/run_pipeline.py --video "../../../raw-footage/your_video.mp4" --config pipeline_config.json --out "../../../final-output/styled_reel"
  ```

If the reference uses a signature move not yet covered by the 5 editorial presets (`agency-paper`, `cobalt-handle`, `periwinkle-tape`, `aubergine-print`, `focal-rec`) or needs custom Three.js 3D animations / `brolls/` cutaways, build a new Remotion component in `remotion-engine/src/editorial/` and wire it into `MasterTalkingHead.tsx`.
