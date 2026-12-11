---
name: lore-packaging-and-qa
description: Packaging, CTR thumbnail standards, SRT caption export, and full-screen Born-in-Lore Shorts funnel rules (zero talking heads, zero 50/50 splits) derived from anti-slop-studio analytics & research.
version: 1.0.0
---

# Full-Screen Lore Packaging & QA Skill

Apply this skill whenever packaging **100% faceless full-screen** `16:9` lore essays (`SecretWarsPart1`, `SecretWarsPart2`, `HybridLoreEpisode`) or building full-screen `9:16` Shorts funnels (`LoreFramed16x9Short`, `LoreFullVerticalShort`, `HybridLoreShort`). Never mix talking heads or `50/50` split layouts into these tracks.

---

## 1. High-Contrast 3-Element Thumbnails (Ban Dark-on-Dark `1.8%` CTR Layouts)

- **Ban Dark-on-Dark Mud:** Low-luminance dark-on-dark thumbnails stall around **`1.8%` CTR**. Never ship dark silhouettes over dark navy/charcoal backgrounds.
- **3-Element Rule:** Restrict every thumbnail to **at most 3 focal elements**:
  1. Luminous, high-contrast backdrop/sky separation (warm amber, emerald, or bright editorial color key).
  2. One dominant subject silhouette or face-off with crisp rim highlight.
  3. One short, unmistakable focal prop or `<= 3`-word hook badge.
- **Mandatory `320x180` Readability Gate:** Always inspect a **`320x180` downscaled preview** alongside full `1920x1080` / `1280x720` stills. If the subject silhouette, prop, or callout blurs or merges into the background at `320x180`, reject and boost luminance contrast before publishing.

---

## 2. Title & `.srt` Packaging Standards

- **Titles Strictly Under 55 Characters (`< 55 chars`):** Keep episode titles concise, concrete, and front-loaded with the stakes so mobile/browse views never truncate the payoff.
- **Mandatory `.srt` Export:** Every long-form episode release must generate clean time-aligned `.srt` captions alongside the video encode:
  ```powershell
  py -3.14 pipeline/export_secret_wars_srt.py
  ```
  Verify cue timestamps stay monotonic with no empty cues or unescaped markup.

---

## 3. Full-Screen Born-in-Lore 9:16 Shorts Funnel Cadence

When cutting 30–45s **100% faceless full-screen** Shorts (`LoreFramed16x9Short`, `LoreFullVerticalShort`, `HybridLoreShort`) to funnel viewers into 13-minute long-form episodes:

- **`"If you were..."` Stakes Hook (Frame 0):** Open immediately with personal/existential stakes (e.g., `"IF YOU WERE TRAPPED ON BATTLEWORLD..."`) inside the top safe zone (`y >= 210`, clear of top 13% Shorts chrome).
- **Tightened Pause Cadence (`0.12–0.18s`):** Trim inter-phrase breaths to `0.12–0.18s` so narration stays urgent without clipped consonants.
- **`<< REW` VHS Transition:** Use the optional 12-frame `<< REW` scanline rewind bridge between the cold-open montage hook and the story beat (`LoreFramed16x9Short`).
- **Kinetic Accents (Zero Heavy Black Boxes):** Render 2–4 word inline uppercase captions with thick `#07080D` stroke + 1 crimson/emerald/gold accent word per phrase.
- **5s `"WATCH THE FULL STORY ↓"` End-Card CTA:** Reserve the final `150` frames (`5.0s`) for `LoreEndCardCTA`, blurring/darkening the final frame behind `"WATCH THE FULL STORY"`, colored subtitle, and animated downward white arrow (`↓`) strictly clear of YouTube's bottom 20% Related Video button and right `140px` action rail.
