---
name: youtube-growth-director
description: Full-stack YouTube growth, channel audit, outlier competitor research, title+thumbnail pairing lint, 2025/2026 YPP & AI-disclosure compliance, and competitor-driven hybrid thumbnail creation (Nano Banana base art + crisp text composite) for anti-slop-studio. Powered by $VIRAL_RADAR_DIR/repos\youtube-agent-skill and $VIRAL_RADAR_DIR/repos\claude-youtube with zero bloat inside Remotion video tracks.
version: 1.0.0
---

# YouTube Growth Director (`anti-slop-studio`)

Use this skill whenever the user wants to **grow views/subscribers, reach or keep monetization (YPP), audit the channel, research outlier competitors, lint titles & thumbnails, check YouTube AI / "Inauthentic Content" compliance, or design high-CTR thumbnails** informed by real competitor styles.

> **Strict Track Isolation:** This skill owns **channel strategy, metadata, compliance, and thumbnail packaging** (`output/<project>/`). It does **NOT** modify pure-code SVG animation video tracks (`flat-vector-puppet-studio`, `refined-comic-noir`) or agency talking-head reels (`MasterTalkingHead.tsx`).

---

## 1. Installed Reference Toolkits (`$VIRAL_RADAR_DIR/repos\`)

Both repos are locally cloned and audited (MIT / clean Python 3, zero paid API required for core workflows):

| Repo | Path | Key Tools & Playbooks |
| :--- | :--- | :--- |
| **`youtube-agent-skill`** *(Jakeschincariol, ~11.1k★)* | `$VIRAL_RADAR_DIR/repos\youtube-agent-skill\` | 6 zero-dependency Python tools + 11 workflow guides (`yt-audit`, `yt-viral`, `yt-package`, `yt-script`, `yt-retention`, `yt-edit`, `yt-chapters`, `yt-seo`, `yt-shorts`, `yt-comment`, `yt-plan`) |
| **`claude-youtube`** *(AgriciDaniel, ~1.2k★)* | `$VIRAL_RADAR_DIR/repos\claude-youtube\` | `monetize.md`, `competitor.md`, `thumbnail.md` (3-variant A/B briefs), `references/*.md` (algorithm, CTR, SEO, Shorts, monetization guides), optional YouTube Data API v3 scripts (`execution/*.py`) |
| **`last30days-skill` & `instagram-agent-skill`** *(pre-existing)* | `$VIRAL_RADAR_DIR/repos\` | Cross-platform outlier topic radar (`last30days.py`) and short-form hook scoring |

### Verified Zero-Dependency CLI Tools (`youtube-agent-skill`)
Run with `py -3.14` (no API keys, no pip installs):

```powershell
# 1. Title + Thumbnail pairing linter (checks truncation at 40/60 chars, vagueness, duplication)
py -3.14 "$VIRAL_RADAR_DIR/repos\youtube-agent-skill\skills\yt-package\title.py" --title "<TITLE>" --thumb "<THUMB TEXT>"

# 2. Outlier finder (ranks videos by multiple of EACH channel's own median views, not raw size)
py -3.14 "$VIRAL_RADAR_DIR/repos\youtube-agent-skill\skills\yt-viral\swipe.py" collected.json --min 2.0

# 3. 5-property hook scorer (21 proven hook formulas in hooks.json)
py -3.14 "$VIRAL_RADAR_DIR/repos\youtube-agent-skill\skills\yt-script\hookscore.py" --hook "<OPENING LINE>"

# 4. Audience retention CSV reader (hook leak, cliffs, slide, exact timestamps)
py -3.14 "$VIRAL_RADAR_DIR/repos\youtube-agent-skill\skills\yt-retention\retention.py" retention.csv

# 5. Transcript -> Edit Decision List (dead air, retakes, filler cues)
py -3.14 "$VIRAL_RADAR_DIR/repos\youtube-agent-skill\skills\yt-edit\deadair.py" transcript.srt

# 6. Transcript -> YouTube-validated chapters
py -3.14 "$VIRAL_RADAR_DIR/repos\youtube-agent-skill\skills\yt-chapters\chapters.py" transcript.srt
```

For optional **live YouTube Data API** competitor searches (when the user configures credentials):
- `$VIRAL_RADAR_DIR/repos\claude-youtube\skills\claude-youtube\execution\search_competitor_videos.py`
- `$VIRAL_RADAR_DIR/repos\claude-youtube\skills\claude-youtube\execution\fetch_channel_data.py` *(lower quota ~16 units vs 100 for `search.list`)*
- `$VIRAL_RADAR_DIR/repos\claude-youtube\skills\claude-youtube\execution\fetch_transcript.py`

> **Voice Config:** Maintain a `voice.md` from `$VIRAL_RADAR_DIR/repos\youtube-agent-skill\templates\voice.md` so scripts, titles, and comment replies stay distinctly human.

---

## 2. Competitor-Driven Hybrid Thumbnail Workflow (Beats Pure-Code SVG)

Pure-code SVG thumbnails rarely match painted/illustrated YouTube CTR. Use this **hybrid packaging pipeline** (strictly separate from pure-code SVG video renders):

1. **Collect 6–10 Outlier Competitor Thumbnails** in the target niche (`>= 2.0x` their own channel median via `swipe.py`, or manual/API picks). Save references to `output/<project>/thumb_refs/` (or `output/styles/`).
2. **Visual Style Deconstruction (`read_file`):** Inspect every competitor thumbnail side by side and record:
   - Focal subject crop % & eye/expression intensity
   - Background simplicity & figure-ground contrast
   - Lighting rim / glow separation
   - Word count (`0–3` words max) & exact placement
   - Color palette contrast (warm vs cool split)
   - What emotion/curiosity gap it triggers **without repeating the title**
3. **3-Variant A/B Brief (`claude-youtube/sub-skills/thumbnail.md`):** Produce 1 primary + 3 single-variable A/B variants (hex palette, focal layout, expression, `<= 3`-word hook) and verify **information split** with `title.py --title "..." --thumb "..."`.
4. **Generate Text-Free Base Artwork (`image-generator` / Nano Banana):**
   - Call the built-in `image-generator` subagent with `16:9` (or `9:16` cover) composition matching the winning competitor style.
   - **Critical rule:** Request **ZERO baked-in text / letters / watermarks** in the generated art so typography stays razor-sharp and A/B testable.
   - Keep `16:9` bottom-right duration corner (`x >= 1620, y >= 900`) uncluttered; keep `9:16` key focal area inside `y = 240..1680` (IG `3:4` crop safe zone).
5. **Composite Crisp Vector Text & Run `320x180` Gate:**
   - Overlay bold geometric text (`Archivo Black`, heavy stroke + drop shadow, `0–3` words) cleanly on top.
   - Inspect **downscaled `320x180` (`16:9`) / `320x569` (`9:16`)** alongside full-res PNG via `read_file`. Reject anything muddy, cramped, or duplicating the title.
6. **Save Outputs:** `output/<project>/<project>_thumb_16x9.png` and `output/<project>/<project>_cover_9x16.png`.

---

## 3. Pre-Publish Monetization, "Inauthentic Content" & AI Disclosure Checklist (2025/2026)

Run this gate **before every upload** (especially for faceless or AI-assisted channels targeting/maintaining YouTube Partner Program):

### A. "Inauthentic Content" Policy (Monetization Eligibility)
- [ ] **Original Angle / Human Value:** Script offers distinct commentary, storytelling, analysis, or theory — **not** scraped wiki summaries or near-identical rewritten templates.
- [ ] **Substantive Visual Variation:** Custom animated rigs, unique scene blocking per video, dynamic camera/editing — **not** static slideshows, scrolling text, or mass-produced stock loops.
- [ ] **No Sensitive-Topic AI Personas:** Not using a synthetic/automated avatar to give **medical, legal, financial, or political** advice.
- [ ] **No Random Stitched AI Shock Clips:** Every visual serves the narrative beat cleanly.
- [ ] **Anti-Spam Cadence:** No bulk uploads of formulaic videos swapping only a few nouns/dates.

### B. "Altered or Synthetic Content" Disclosure (YouTube Studio Checkbox)
- [ ] **CHECK the disclosure box if:** the video makes a real person appear to say/do something they didn't, alters footage of a real event/place, or depicts a **photorealistic** fake event viewers might mistake for real life.
- [ ] **DO NOT need to check if:** AI was used only for scriptwriting, brainstorming, captions, audio cleanup, or **clearly stylized animation/cartoons** (e.g., `flat-vector-puppet-studio` or `refined-comic-noir`).
- [ ] *Remember:* Checking the box for realistic synthetic media does **not** penalize reach or monetization by itself; hiding realistic fakes risks removal or YPP suspension.

### C. Packaging & Channel Audit Gate
- [ ] Title runs through `title.py` (`<= 60` chars desktop, subject intact inside first `40` chars mobile, concrete noun/number/name, zero spam caps).
- [ ] Title and thumbnail **split information** (zero repeated words wasting click surface).
- [ ] First 30s pays off title + thumbnail immediately (zero `"Hey guys welcome back"` preamble).
- [ ] Long-form video ships validated chapters (`chapters.py`) and BOM-free `.srt` captions.
- [ ] Human-in-the-loop review: never auto-publish without creator sign-off.

---

## 4. Standard Playbooks (Invoke Directly)

1. **Channel Audit (1 Fix Priority):** Follow `$VIRAL_RADAR_DIR/repos\youtube-agent-skill\skills\yt-audit\SKILL.md` + `$VIRAL_RADAR_DIR/repos\claude-youtube\skills\claude-youtube\sub-skills\audit.md` — diagnose packaging, hooks, consistency, and retention, ending with **ONE highest-leverage fix** for the next upload.
2. **Niche & Competitor Outlier Research:** Run `last30days.py` (topic demand) → collect competitor videos → run `swipe.py --min 2.0` → deconstruct top outlier titles + thumbnails → write 3 differentiated ideas (`ideate.md`).
3. **Retention Diagnosis:** Drop a Studio retention CSV into `retention.py` → fix hook leaks (`0–30s`) and cliff timestamps before next script.
4. **Monetization Roadmap (YPP + Beyond AdSense):** Read `$VIRAL_RADAR_DIR/repos\claude-youtube\skills\claude-youtube\sub-skills\monetize.md` and `references\monetization-guide.md`.
5. **Shorts ↔ Long-Form Funnel:** Combine `yt-shorts/SKILL.md` with `lore-packaging-and-qa` funnel rules (standalone `0.3–0.5s` cut vs explicit `5s` `LoreEndCardCTA`).

> **Canonical Mirror:** Keep `.agents/skills/youtube-growth-director/SKILL.md` and `skill/youtube-growth-director/SKILL.md` identical with byte-for-byte SHA-256 parity.
