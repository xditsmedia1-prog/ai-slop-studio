# Style card: {{style name}}

**Copied from:** {{reference title or filename, and studied range (e.g. 0:00 to 1:00)}}
**In one sentence:** {{what this style feels like, the way an editor would describe it}}

## The look

- **Canvas:** {{what sits behind everything: talking-head footage, matte paper, solid color, subtle grain}}
- **Palette:** {{background #hex, ink #hex, accent #hex, secondary accent #hex}}
- **Type:** {{weight, case, tracking, line-height; closest studio font (Inter, Anton, ArchivoBlack, Montserrat, Poppins, InstrumentSans, Lora, JetBrainsMono, GeistMono, Caveat)}}
- **Shapes and surfaces:** {{cards, highlighter strips, callout pills, border, corner radius, shadow; or none}}

## The motion

- **How things arrive:** {{slide, pop, spring, stroke draw-on, mask wipe; duration in seconds/frames; ease}}
- **How things leave:** {{hard cut, fade, slide out; duration}}
- **The camera:** {{still, punch-in on beat, whip, face-tracked crop}}
- **Between shots:** {{hard cuts, beat flashes, B-roll cutaways}}

## The rhythm

- **Pace:** {{cuts or major visual changes per minute, average shot, longest hold}} (from `study/cuts.json`)
- **Graphic hold time:** {{seconds}}
- **Density:** {{one focal element at a time, or layered callouts + captions}}

## The layout

- **Where things sit:** {{top_banner, split_card, behind_speaker, lower-third (66%–76% yNorm)}}
- **Size of the main type:** {{share of frame height / px at 1080x1920}}
- **The person:** {{full frame talking head, tracked crop, 2.5D depth cutout, or cutaway card}}

## Signature moves (three at most)

1. **{{name}}:** {{what it looks like, when it fires, how it animates}}
2. **{{name}}:** {{...}}
3. **{{name}}:** {{...}}

## Remotion & Anti-Slop mapping

- **Closest `editorialPreset`:** {{`agency-paper` | `cobalt-handle` | `periwinkle-tape` | `aubergine-print` | `focal-rec` | custom component}}
- **Base `palette` (or `customPalette`):** {{palette id + any extracted hex overrides}}
- **Caption style:** {{`FOCAL_REC` | `WORD_POP` | `CLEAN_BAR`}}
- **Procedural / 3D / B-roll additions:** {{e.g. `blueprint` Anidoodle, Three.js 3D prop, `brolls/` cutaways on beat}}
- **Anti-slop adjustments applied:** {{e.g. replaced neon purple glow with matte contrast, varied hold rhythm to pass `quality_gate.py`}}

## What this editor never does

{{things avoided across the studied clip: e.g. no word-soup captions over eyes, no repetitive linear zooms}}
