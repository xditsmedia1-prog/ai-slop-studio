---
name: anti-slop-editorial-director
description: Separate custom editorial video-direction skill combining YuNet/OpenShorts talking-head analysis, custom matte agency typography systems (Aubergine Cream, Cobalt Handle, Periwinkle Tape, Agency Paper Ink, Focal REC), Anidoodle deterministic Canvas drawings, Huashu explainer grammars, GSAP-scrubbed Remotion 4.x compositions, CC0 SFX mastering, and Film Gate QA. Kept strictly separate from default .agents/skills to eliminate AI/Claude slop.
version: 1.0.0
---

# Anti-Slop Editorial Director Skill

Use this custom skill whenever creating a talking-head video, B-roll graphic overlay, kinetic typography explainer, or vertical short from scratch inside `anti-slop-studio/`.

> **Reference Video Style Analysis:** If the user provides a reference video or link to analyze/replicate, follow [copy-video-style/SKILL.md](copy-video-style/SKILL.md) (powered by `pipeline/copy_style.mjs` + Remotion only) to extract a `style-card.md` and emit a Remotion `pipeline_config.json`.
>
> **Storytelling, Hooks & ElevenLabs Scripts:** When writing YouTube storytelling scripts or future Instagram Reels, follow [story-script-director/SKILL.md](story-script-director/SKILL.md) (bridging `$VIRAL_RADAR_DIR` hooks/humanizer + `pipeline/prep_voiceover.py`).
>
> **Narrative & Curiosity Styles (100% Local Zero-API):**
> - **3D Cartoon Documentary (Long-Form 16:9):** [cartoon-3d-documentary/SKILL.md](cartoon-3d-documentary/SKILL.md) (`VaderCartoonShort`, 14-expression face rig, procedural textures, chunked renderer)
> - **Curiosity-Loop Shorts (2–4s Cutaways):** [zackd-curiosity-mode/SKILL.md](zackd-curiosity-mode/SKILL.md) (`zackd_impact_zoom`, `cutaway_cross_section`, plasticine lighting, offline BGM via `render_anidoodle_bgm.mjs`)
> - **4-Stem Cinema Sound Mixing:** [sound-design-director/SKILL.md](sound-design-director/SKILL.md) (`audio_master.py` + YouTube `-14 LUFS / -1 dBTP` mastering + acoustic onset alignment)
> - **Planned Sibling Visual Slots:** `skill/pixel-2d-story/` (retro pixel-art narrative scenes) & `skill/comic-noir-2d/` (high-contrast cel-shaded panel storytelling) sharing the exact same JSON shot/cue backbone.

**Important isolation rule:** Do NOT mix or fall back onto default generic dark-mode card prompts from `.agents/skills/` (`explainer-default`, etc.) when directing visual style. Follow the matte print & editorial design system documented here and in `references/`.

---

## 1. Non-Negotiable Anti-Slop Rules

Before designing any frame or scene transition, enforce the ban-list from `references/anti-slop-rules.md`:

1. **Ban the Purple Dark-Mode Bento Slop:** Never render default `#09090B` black backgrounds with radial neon-purple glows (`#9D68FF`), glassmorphic rounded cards, or orange tag pills (`Channel A / Channel B`).
2. **Ban Repeating Camera Zooms:** Never put an identical linear 2-second slow zoom on every clip ("PPT feeling"). Alternately hold still when the frame content or hand-drawn canvas is animating, then punctuate transitions smoothly with curved spring paths or hard beat cuts.
3. **Respect the Speaker's Eyes & Face:** Run `pipeline/analyze_talking_head.py` first. Anchor callout cards in verified quiet zones (`top_banner` or `lower_third`) or behind the speaker using Stage 2 depth cutout (`segment_speaker.py`). Never park neon captions over the speaker's nose or mouth.
4. **Two-Layer Framerate Craft:** Let camera pans and GSAP/Remotion springs run at crisp 30–60fps, while hand-drawn ink paths, highlighter sweeps, and Vox print elements step cleanly or draw along paths so they feel handcrafted rather than linear keyframe slop.

---

## 2. The Five Custom Reference Design Systems

Select **one** primary editorial preset from `references/reference-styles.md` per project (and optionally pair with one **Anidoodle** procedural medium):

1. **`agency-paper` (`EditorialPaperCallout`)** — Warm matte paper `#ECEBE6`, condensed geometric all-caps, white floating speech pill (`"DON'T SKIP THIS."`), curved red ink SVG arrow, sky-blue selection highlight box with vertical caliper dots, double red underline, multi-loop red marker circle, and handwritten `Caveat` ink margin note.
2. **`cobalt-handle` (`CobaltHandleBlock`)** — Clean warm white `#FAFAFA`, tight-tracked dark ink `#141C24`, Cobalt Electric Blue `#003EE5` italic block with architectural top-left / bottom-right pin handles.
3. **`periwinkle-tape` (`PeriwinkleTapeBlock`)** — Neutral light surface `#EFEFEF`, condensed grotesque display type with skewed (`-1.8deg`) periwinkle `#9D92FF` highlighter tape wiping cleanly behind key words.
4. **`aubergine-print` (`AubergineEditorialCard`)** — Deep solid print Aubergine `#5B2A86`, warm Cream `#F3EAD8` wide display type, monospace technical telemetry (`HEX #5B2A86`). Solid print contrast, zero cheap neon glows.
5. **`focal-rec` (`TalkingHeadFocalType`)** — Live talking-head typographic hierarchy lockup: crisp small kicker (`even if`) -> oversized chartreuse-lime `#DDFB52` hero emphasis (`You record`) + live pulsing red REC dot -> clean flush-right subline (`you are unsure`).

---

## 3. End-to-End Cluster Execution Workflow

```powershell
# Step 1: Launch Visual Picker (pick palette, editorial system, procedural canvas, caption mode, SFX)
py -3.14 studio_server.py

# Step 2: Run Unified Master Cluster Pipeline on a talking-head video
py -3.14 pipeline/run_pipeline.py --video "path\to\talking_head.mp4" --config pipeline_config.json --out output/my_reel
```

### What Happens Automatically Inside `run_pipeline.py`
1. **Analyze (`analyze_talking_head.py`)**: Extracts specs + contact sheet, tracks faces via YuNet (`face_detection_yunet_2023mar.onnx` + EMA smoothing), checks dual-speaker split eligibility (`openshorts_split_layout.py`), maps empty screen regions, transcribes word timestamps via `faster-whisper`, and detects statistical/contrast hook beats.
2. **Depth Cutout (`segment_speaker.py`, optional)**: Produces `speaker_alpha.mov` so `anidoodle` or `EditorialBrollPanel` layers cleanly *behind* the presenter.
3. **Remotion Render (`remotion-engine/render.mjs`)**: Bundles Remotion 4.x + GSAP scrubbed timelines + Anidoodle deterministic Canvas (`blueprint`, `pocketWatch`, `moonPhases`, `fox`, `halftone`, `scrapbook`) + custom reference editorial components.
4. **Audio Master (`audio_master.py`)**: Detects sub-120Hz kick beats via SciPy, aligns cues, places CC0 SFX from `pipeline/sfx/`, ducks BGM under speech RMS envelope, and normalizes iteratively to `-16.0 LUFS / <= -4 dBFS`.
5. **Quality Gate (`quality_gate.py`)**: Runs `huashu_film_gate.py` verifying fast motion ratio `>= 0.035`, zero blank runs `>= 0.3s`, and AI-slop gradient protection.
