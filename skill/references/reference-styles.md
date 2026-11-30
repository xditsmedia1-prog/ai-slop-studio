# Custom Visual Reference Systems Spec

Derived directly from your reference design sheets (`Desktop/asset/`):

## 1. Agency Paper & Red Ink (`agency-paper` / `typography 3.png`)
- **Canvas:** `#ECEBE6` matte textured warm stone paper
- **Headline Ink:** `#121212` uppercase bold geometric sans, `-0.03em` tracking, `0.96` line-height
- **Selection Box:** `rgba(0, 119, 255, 0.23)` sky blue highlight bounded by vertical `4px #0066E6` caliper bars and circular `20px` handle dots at top-left / bottom-right
- **Annotations:** Floating white capsule badge (`DON'T SKIP THIS.`), curved hand-drawn `#D92D20` ink arrow (`stroke-dashoffset` SVG animation), double wavy red underline, multi-loop red oval marker around the key figure, and `Caveat` handwritten pointer at bottom-right.

## 2. Cobalt Handle Editorial (`cobalt-handle` / `typography 1.png`)
- **Canvas:** `#FAFAFA` crisp studio white
- **Lead-in Ink:** `#141C24` tight charcoal lowercase/sentence grotesque (`-0.045em`, line-height `0.94`)
- **Hero Emphasis Block:** Solid Electric Cobalt `#003EE5` block wiping horizontally (`scaleX`), hosting italic `#FFFFFF` serif/grotesque phrase, anchored by vertical ruler handles ending in solid blue circle pins.

## 3. Periwinkle Tape Magazine (`periwinkle-tape` / `typography 2.png`)
- **Canvas:** `#EFEFEF` soft matte light grey
- **Type:** Tight condensed grotesque (`Anton` / compressed display black `#080808`)
- **Highlight Mechanic:** Rotated (`-1.8deg` / `-1.2deg`) rectangular `#9D92FF` periwinkle highlighter strips behind selected anchor nouns, wiping in swiftly ahead of phrase punctuation.

## 4. Aubergine Print (`aubergine-print` / `color 1.png`)
- **Canvas:** Solid `#5B2A86` matte aubergine (Print ink depth, no cyan/purple glow)
- **Hero Ink:** `#F3EAD8` warm cream geometric grotesque (`-0.04em` tracking)
- **Metadata Strip:** `JetBrainsMono` uppercase swatches (`HEX #5B2A86`, `RGB 91 42 134`).

## 5. Talking-Head Focal Lockup (`focal-rec` / `Screenshot 2026-11-04`)
- **Overlay Position:** Lower-third anchor (`yNorm: 0.72` auto-adjusted below detected face chin)
- **3-Tier Typographic Stack:**
  1. Kicker line: clean white `Inter` SemiBold `44px` (`"even if"`)
  2. Focal Hero Phrase: oversized acid-lime chartreuse `#DDFB52` `Inter` ExtraBold `96px` tight tracking + live pulsing `18px #FF1E38` recording indicator dot (`●`)
  3. Sub-line: flush-right crisp `Inter` Regular `40px` `#FFFFFF` (`"you are unsure"`)
