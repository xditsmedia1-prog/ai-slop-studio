# Hybrid Thumbnail & Cover Briefs (`Secret Wars` 2015)

**Pipeline:** `youtube-growth-director` + `claude-youtube/sub-skills/thumbnail.md` hybrid workflow  
**Rule:** Generate **ZERO baked-in text / letters / watermarks** inside Nano Banana base artwork. Composite razor-sharp **`Archivo Black`** vector typography cleanly afterward with heavy warm-ink stroke + drop shadow. Test EVERY variant downscaled to **`320x180` (`16:9`) / `168x94` mobile feed / `320x569` (`9:16`)**.

---

## Title + Thumbnail Synergy Matrix (Long-Form 16:9)

- **Winning Title:** `"How Doom Killed Marvel's Gods in 2015"` (37 chars — survives 40-char mobile feed intact!)
- **Title Communicates:** Who (`Doom`), what happened (`Killed Marvel's Gods`), when (`2015`).
- **Thumbnail Must Add:** Emotional power + betrayal/ego tension + visual spectacle **without repeating a single word from the title**.

| Variant | Title | Text Overlay (`<= 3w`) | `title.py` Score | Single Variable Changed |
| :--- | :--- | :--- | :--- | :--- |
| **Primary (Winner)** | `How Doom Killed Marvel's Gods in 2015` | **`STOLEN THRONE`** (2 words) | **100/100** | Baseline winning concept |
| **A/B Variant B** | `How Doom Killed Marvel's Gods in 2015` | **`ONE MISTAKE`** (2 words) | **100/100** | Hook shift: cosmic victory -> fatal flaw/ego |
| **A/B Variant C** | `How Doom Killed Marvel's Gods in 2015` | **`NOT HIS`** (2 words) | **100/100** | Composition shift: tight 2-character Reed vs Doom face-off |

*(Note: Optional SEO alternate title `"Secret Wars 2015: Why Doom Failed as God"` + `"HIS OWN EGO"` scores **98/100** in `title.py` only because `"secret"` inside the literal comic title `Secret Wars` hits the tool's vague-word dictionary. Test Title A vs Title B inside YouTube Studio Test & Compare after initial 10K impressions.)*

---

## 16:9 Primary Hybrid Thumbnail Brief — `"STOLEN THRONE"`

### Layout & Specifications
- **Focal Point:** God Emperor Doom (white armored robe, brushed silver mask, subtle jade rim-glow) occupying **58% of frame height on the right-third**, tilted slightly forward looking dead at the viewer with cold unbothered eyes. Behind him: **fractured white-marble throne resting over stitched patchwork sky cracks** and three tiny pale-ivory fallen god silhouettes.
- **Negative Space:** Left-third (`x = 60..760`, `y = 140..720`) intentionally calm slate-indigo sky gradient so bold typography pops in `< 1 second`.
- **Duration Corner Guard:** Bottom-right (`x >= 1620, y >= 900`) kept dark and uncluttered for YouTube's timestamp badge.
- **Color Palette (exact hex):**
  - Dominant Sky / Backdrop: `#1E2846` (Deep Slate Indigo) fading to `#4A5E8A` (Dusty Cobalt Haze)
  - Primary Subject (Armor / Throne): `#F4EFE4` (Warm Ivory Cardstock) with `#241726` (Warm Ink outline feel)
  - Accent Rim / Energy: `#10B981` (Jade Emerald Power Glow)
  - Typography Fill / Stroke: `#FDE047` (High-Pop Marigold Yellow) + `#18121E` (`14px` outer stroke) + hard offset shadow
- **Separate Vector Text Overlay (`Archivo Black`):**
  - Line 1: `STOLEN` (`#FFFFFF`, `180px`, `x = 90, y = 340`)
  - Line 2: `THRONE` (`#FDE047`, `196px`, `x = 90, y = 520`)
  - Subtle red marker arrow curving from text tail to the crooked glowing crown (stops strictly outside mask/eyes).

### Zero-Text Nano Banana Image Generation Prompt (16:9, 4K)
> *"High-contrast stylized 2.5D matte flat-vector graphic novel illustration for a 16:9 YouTube thumbnail. Right-third hero subject (58% frame height): armored monarch in stark warm ivory white cloak and brushed steel facemask sitting skewed on a cracked white marble throne, intense calm glaring eyes, jade emerald rim lighting (#10B981) tracing shoulders and cape edges. Deep dusty indigo sky (#1E2846 to #4A5E8A) with faint shattered patchwork planet cracks and three tiny pale falling cosmic silhouettes far behind him. Clean open negative space across the entire left third. Tactile construction-paper matte shading, thick dark warm-ink edges, crisp figure-ground contrast, clean uncluttered bottom-right corner. STRICTLY ZERO text, ZERO letters, ZERO words, ZERO watermarks, ZERO logos, no photorealism."*

### `320x180` & `168x94` Legibility Check Notes
- Must still read cleanly in `< 0.8s`: (1) crisp white/steel Doom silhouette vs dark indigo left sky, (2) glowing emerald edge + bright yellow `THRONE`, (3) zero clutter overlapping his mask or bottom-right corner.

---

## 16:9 A/B Variant B — `"ONE MISTAKE"` (Curiosity Gap Swap)
- **Single Variable Changed from Primary:** Swap left-side background storytelling cue + text overlay from power (`STOLEN THRONE`) to fatal hidden secret (**tiny glowing wrapped foil burger** hovering inside a dark basement spotlight crack on the left-third).
- **Text Overlay (`Archivo Black`):** `ONE` (`#FFFFFF`) / `MISTAKE` (`#F97316` Ember Orange), `#18121E` thick stroke, left-upper quadrant.
- **Hypothesis:** Bridges directly to viewers who watched Asset A Short ("burger") and boosts Browse CTR among casual viewers who don't recognize Battleworld.
- **Zero-Text Nano Banana Prompt:** Same ivory-clad Doom monarch on right-third, **except** warm amber cellar crack shines on lower-left holding a single glowing foil-wrapped burger resting on dark slate stone, emerald glow split against `#F59E0B` warm amber light. **STRICTLY ZERO text, ZERO letters, ZERO watermarks.**

---

## 16:9 A/B Variant C — `"NOT HIS"` (Tight Face-Off Composition)
- **Single Variable Changed from Primary:** Composition & focal strategy swapped to tight **2-character emotional duel** (50% Doom left-looking-right vs 50% frantic stretched-brow scientist right-looking-left) separated by a jagged glowing emerald fracture line.
- **Text Overlay (`Archivo Black`):** `NOT` (`#FFFFFF`) / `HIS` (`#EF4444` Crimson), centered top gap (`y = 95..290`) clear of both sets of eyes.
- **Hypothesis:** Double face/emotion layout (+20-30% CTR lever per `thumbnail-ctr-guide.md`) appeals to character-drama fans and tests higher watch-time share.
- **Zero-Text Nano Banana Prompt:** *"High-contrast 2.5D matte flat-vector graphic novel split composition, 16:9. Left half: stoic armored monarch in white ivory cloak and brushed steel mask glaring furiously right, glowing jade emerald rim light (#10B981). Right half: frantic male scientist in blue suit with streaked grey temples looking back fiercely left, warm sunset amber rim light (#F59E0B). Jagged glowing vertical tear splitting center against dark slate sky (#1F2937). Tactile matte paper shading, bold dark warm-ink linework, clean upper-center negative space. STRICTLY ZERO text, ZERO letters, ZERO logos, ZERO watermarks."*

### Benchmark Context (`claude-youtube/references/thumbnail-ctr-guide.md`)
| Metric | Entertainment / Lore Benchmark | Target for Asset B |
| :--- | :--- | :--- |
| Average CTR | 6.0% | **7.0% - 8.5%** |
| Top Quartile / Top 10% | 8.5%+ | **9.0%+** (watch-time-share winner) |
| A/B Test Protocol | YouTube Studio desktop | Run 3-way test for minimum **7 days / 15K+ impressions** optimizing for **Watch Time Share** |

### DO NOT Include on Any 16:9 Thumbnail
1. **NO** `"SECRET WARS"` or `"DOOM"` text overlay (zero word duplication with title).
2. **NO** `SABLE EXPLAINS` watermark anywhere on thumbnails.
3. **NO** cluttered 12-character collage or tiny unreadable comic speech bubbles that collapse to mud at `168x94px`.

---

## Asset A - 9:16 Vertical Short Cover Brief (`1080x1920`)

- **Short Title:** `"How 1 Rotten Burger Saved Marvel in 2015"` (40 chars) — `title.py` score **100/100**
- **2-Word `?!` Cover Text Overlay (`Archivo Black`):** **`WAIT WHAT?!`** (zero words repeated from title!)
- **Layout:** Diagonal **split-contrast / sunburst energy backdrop** (`#1E3A5F` deep cobalt bottom-left vs `#F59E0B -> #FDE047` warm golden sunburst top-right) kept strictly matte/paper-textured so it never looks like cheap flat mud.
  - **Center Eye-Zone (`y = 460..1460`, IG `3:4` safe crop `y = 240..1680`):** Shocked armored Doom puppet head + clutching gauntleted hands framing a **giant glowing foil-wrapped burger** with comic crumbs floating out.
  - **Top Safe Headline (`y = 480..760`, `82%` horizontal width):** Chunky stacked sticker lettering **`WAIT`** (`#FFFFFF`) / **`WHAT?!`** (`#EF4444` with `#FDE047` rim + `#18121E` heavy stroke), **strictly `y >= 460`** for profile grid crop clearance.
  - **Zero watermark** on cover art.
- **Zero-Text Nano Banana Prompt (9:16):**
  > *"Bold 9:16 vertical stylized 2.5D matte flat-vector graphic novel illustration. Diagonal warm-gold sunburst rays (#F59E0B and #FDE047) splitting against deep cobalt indigo (#1E3A5F) with subtle tactile construction-paper tooth. Lower-center focal area (y 45%-78%): armored monarch in stark white cloak and brushed steel mask eyes wide in comedic shock, holding up a giant slightly squashed foil-wrapped glowing burger with tiny golden sparks radiating out. Upper-center band (y 22%-38%) kept open and uncluttered for bold headline overlay. Thick warm-ink outlines, bright punchy contrast, clean margins. STRICTLY ZERO text, ZERO letters, ZERO words, ZERO watermarks."*
- **`320x569` & `3:4` Crop Check:** Verify both Doom's wide shocked eyes, the giant foil burger, and the full `WAIT WHAT?!` headline sit comfortably inside `y = 240..1680` and read instantaneously at arm's length.
