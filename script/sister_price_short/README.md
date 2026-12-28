# `SisterPriceVerticalShort` — Part 2 Setup

- **Branch:** `video/sister-price-short` (branched cleanly from `main`, keeping `verticalLayoutSpec.ts`, `audit_with_rea.py`, and the `SKILL.md` Git Branch Hygiene guardrail)
- **Visual Style:** Bold 2D cartoon + After Effects volumetric lighting (reusing `remotion-engine/src/explainer25d/puppets/broPrice/` and the `variant="sister"` rig introduced in `BroPriceVerticalShort`)
- **VO Drop-In Path (gitignored):** `remotion-engine/public/audio/sister_price_short/vo_raw.wav`
- **Master Output & QA Paths (gitignored):**
  - `output/sister_price_short/SisterPriceVerticalShort_master.mp4`
  - `output/sister_price_short/sister_price_props.json`
  - `output/sister_price_short/qa/` (Stage 1 stills + `3×2` contact sheets)
  - `output/sister_price_short/qa/rea/` (Stage 2 `rea-video` zero-hold audit)

## Production Checklist
1. Drop `vo_raw.wav` and confirm the final script text.
2. Add `pipeline/sync_sister_price_short.py` (CPU `int8` Whisper sync, `-14.0 LUFS / -1.0 dBTP`, 1–2 word captions, 3 BGM dips, SFX cues).
3. Build modular `sisterPrice/` rigs/props/scenes + `SisterPriceVerticalShort.tsx` (`fadeInFrames = 0`, `includeEndCard = false`, symmetric `[170..910]` `x = 540` layout, **zero holds `> 3.5s`**).
4. Pass Stage 1 (`typecheck`, tests, `3×2` QA sheets + hero stills) and Stage 2 (`pipeline.audit_with_rea` confirming `0` holds `> 3.5s`).
5. Render GPU master MP4 + lossless 2-pass `loudnorm`, commit to `video/sister-price-short`, merge into `main`, and tag `v-sister-price-short`.
