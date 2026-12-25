# Secret Wars (2015) Packaging & Competitor Research

**Format:** Rover Explains (`flat-vector-puppet-studio` v2.3.0, 100% faceless pure-code SVG)  
**Channel Goal:** Maximize Browse CTR + Search capture for *Avengers: Doomsday* (Dec 2026) -> *Avengers: Secret Wars* (Dec 2027) demand wave while staying 100% evergreen on Jonathan Hickman's 2015 comic run.

---

## 1. Outlier Competitor Scan (YouTube Niche Audit)

Because live YouTube Data API keys are not configured in this workspace, outlier analysis was collected from public search results and mapped against typical channel medians (`claude-youtube/sub-skills/competitor.md` fallback path).

| Channel | Video Title | Approx. Views | Format / Angle | Why It Worked |
| :--- | :--- | :--- | :--- | :--- |
| **New Rockstars** | *AVENGERS DOOMSDAY ENDING EXPLAINED \| Post-Credit Scene \| Secret Wars (SPOILERS)* | **9.1M** | Long breakdown + MCU bridge | Captures massive post-release intent + explicit *Secret Wars* bridge |
| **New Rockstars** | *AVENGERS DOOMSDAY BREAKDOWN! 300 Easter Eggs & Details You Missed!* | **4.5M** | Detail density | Concrete number (`300`) + completionism promise |
| **New Rockstars** | *AVENGERS SECRET WARS: Who Will Return & In What Form?* | **2.0M** | Speculation / cast roster | Open question targeting fan anticipation |
| **Heavy Spoilers** | *AVENGERS Doomsday Ending Explained \| Full Movie Breakdown, Secret Wars Post Credits Scene & Review* | **930K** | Full recap + review | Fast comprehensive summary promise |
| **Variant Comics** | *Avengers Doomsday: Battleworld Explained* | **467K** | Lore explainer | Single clear concept (`Battleworld`) + *Doomsday* search bridge |
| **Heavy Spoilers** | *AVENGERS Doomsday And Secret Wars: GOD EMPEROR Movie Vs Comic Version Explained* | **59K** | Comic vs MCU contrast | Direct framing around `GOD EMPEROR` |
| **Comic Drake** | *The Burger That Changed Marvel Forever* | **54K+** | Single weird comic beat | Insane curiosity gap ("burger" + "Marvel") |
| **Comics Explained** | *Death of The Marvel Multiverse (Secret Wars 2015 Full Story)* | Evergreen flagship | Audio-comic recap | Owns full-story search query with grim dramatic tone |

### Differentiated Gap Opportunities for Rover Explains
1. **Format Gap:** Nearly every competitor uses static comic-panel slideshows over voiceover (`Comics Explained`), talking-head desk commentary (`New Rockstars`, `Heavy Spoilers`), or dark grim narration. Pure-code `flat-vector-puppet-studio` v2.3.0 animated cardstock characters + dry deadpan humor visually stand out on mobile feeds immediately.
2. **Audience Gap:** Comment sections across *Secret Wars* breakdowns routinely complain that *"Hickman's buildup (Rabum Alal, Beyonders, 1984 vs 2015, Maker vs Reed) is confusing"* OR only show disconnected hype clips (Thanos spine rip) without explaining the emotional payoff (*"It's about time you admitted it"*).
3. **Hook Gap:** Almost nobody pairs the absurd comedic hook (**3-week-old cheeseburger**) with the genuine emotional thesis (**Doom stole a family because he couldn't build one**) inside one tight 14-16 minute arc.

---

## 2. Asset A (Short) Hook Shootout — Data-Backed Selection

Two candidate Short concepts were tested before drafting using `instagram-agent-skill/skills/ig-reel/hookscore.py` and `youtube-agent-skill/skills/yt-script/hookscore.py`:

| Candidate Short Angle | Opening Line Tested | IG `hookscore.py` | Decision |
| :--- | :--- | :--- | :--- |
| **3-Week-Old Cheeseburger** | `"You killed a god with one 3-week-old burger."` | **77.8 (STRONG)** | **WINNER — Ship First Today** |
| **4 Petty Battleworld Edits** | `"You're God now. Doom made 4 petty family edits."` | 51.2 (OK) | Save as Essay Act 5 centerpiece (plus cameo gag in Short) |

**Why Cheeseburger wins for cold Shorts traffic:** Even non-comic viewers immediately pause at *"3-week-old burger"* + *"killed a god"*. It creates a stronger pattern-interrupt than *"Doom made petty edits"*, which assumes you already care about Doctor Doom and Reed Richards.

---

## 3. Candidate Title + Thumbnail Pairs (Pre-Lint Drafts)

### Long-Form 16:9 Candidates (Strictly `< 55` chars, zero word duplication)
1. **Primary Candidate:** `"How Doom Killed Marvel's Gods in 2015"` (37 chars) + Thumbnail: **`STOLEN THRONE`**
   - Title gives actor (`Doom`), action (`Killed Gods`), and anchor (`2015`).
   - Thumbnail adds emotional state + visual intrigue (`STOLEN THRONE`).
2. **Variant B (Secret Wars SEO):** `"Secret Wars 2015: Why Doom Failed as God"` (40 chars) + Thumbnail: **`HIS OWN EGO`**
   - Note: `title.py` flags the word `"secret"` in `Secret Wars` as a generic vague adjective (`-14` penalty before bonus), yet `"Secret Wars"` is the literal comic title. We lint and test replacements too in Step 4.
3. **Variant C (Curiosity / Burger):** `"Secret Wars 2015: 1 Burger Ended a God"` (38 chars) + Thumbnail: **`REED WON`**
   - High browse curiosity bridge straight from Asset A Short.

### Companion Short 9:16 Candidates (Strictly `< 55` chars, 2-word `?!` Cover)
1. **Winner:** `"How 1 Rotten Burger Saved Marvel in 2015"` (40 chars) + Cover: **`WAIT WHAT?!`**
2. **Backup:** `"4 Pettiest Things Doom Did as a God"` (35 chars) + Cover: **`SO PETTY?!`**
