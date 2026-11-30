# Anti-Slop Direction Rules

Why most AI-edited videos look identical ("Claude Slop"):
1. Dark `#09090B` obsidian void with radial purple/cyan blobs behind rounded bento cards.
2. Identical linear `scale: 1.0 -> 1.08` smooth zooms across every single cut ("PowerPoint deck").
3. Rainbow/bouncy one-word TikTok captions plastered across the presenter's face or chin.
4. Zero sound dynamics: dry stock whooshes slamming into flat un-ducked music beds clipping above `-2 dBFS`.

## Mandatory Enforcement Checklist

- **Palette Discipline:** Pick ONE light matte palette (`agency-cream`, `cobalt-light`, `periwinkle-editorial`, `huashu-paper`, `huashu-poster`) or intentional matte dark palette (`aubergine-cream`, `huashu-ink`). Never layer neon purple outer glow shadows (`box-shadow: 0 0 30px #8B5CF6`).
- **Hue Gate (`film_gate.py`):** Videos exceeding 30% frames in hue 225–300 deg with saturation >= 30% fail the automated Film Gate unless `aubergine-cream` was deliberately chosen via palette config.
- **Motion Density Floor:** At least 3.5% of non-transition frames must contain meaningful pixel-level motion (`fast_ratio >= 0.035`), achieved via animated SVG ink draw-ons, Anidoodle progressive strokes, highlighter wipes, or natural talking-head movement—never static 4-second text slides.
- **Typographic Restraint:** Use `letter-spacing: -0.03em` to `-0.045em` on bold editorial headlines with `line-height: 0.90–0.98`. Pair heavy geometric sans (`Inter` 800, `Anton`, `Montserrat` 800) with crisp technical monospace (`JetBrainsMono`) or handwritten accent ink (`Caveat`).
- **Safe Margins (9:16 1080x1920):** Keep key captions between `66%–76%` height (`y ≈ 1270–1460px`), leaving the bottom `340px` clear for Reels/Shorts UI and the top `200px` clear for status/platform chrome.
