# Asset B - Complete 16:9 Essay Storyboard (`1920x1080`, `30fps`)

**Title (Primary):** *"How Doom Killed Marvel's Gods in 2015"* (37 chars)  
**Runtime Estimate:** **14:51** spoken (`2,228 words @ 150 WPM`) / **15:09** with natural act pauses (`~27,270 frames @ 30fps`)  
**Engine Track:** `flat-vector-puppet-studio` v2.3.0 (`PuppetStage16x9`, 100% pure-code SVG, zero `<Img>`, zero `50/50` splits)  
**Stage Rules:** Horizon `y = 735..800`, 4-plane parallax (`bg: 0.55x`, `mid: 0.85x`, `hero: 1.0x`, `fg: 1.35x` `foregroundLayer`), overscan `>= 240px`, ghosted `SABLE EXPLAINS` watermark (`opacity: 0.34`, `y = 50`, active scenes only), **zero burned-in Shorts captions** (export BOM-free `.srt` instead), two-layer v2.1 `PaperGrainOverlay` (`grainOpacity: 0.18`, `fiberOpacity: 0.12`, 6fps boil).  
**Pacing & Hold Law:** Every 25-40s block changes camera preset, world palette, or cutaway graphic. Sub-beat visual shifts every `2.0-3.3s` (**zero static holds `> 3.5s`**). At least **1 deadpan visual gag every 2 beats**, plus **1 mid-sentence `ActingCue` flip every `1.5-2.5s`**.  
**Audio Mode:** Standard Scored OR External Music Track Mode (`bgmEnabled: false` supported on every silence drop). Foley cues below denote key dry tactile SFX triggers (`<= 0.42` volume) placed directly on `silence_drop` / punchline beats.

---

## Act 0 - 1984 vs 2015 Cold Open (`00:00-01:10`, `171w`)
**File:** `acts/00_cold_open.txt`  
**Color World (`PuppetStage16x9`):** `ivory_abyss` -> `latveria_sunrise` match-dive

| Block | Time | Beat / Spoken Anchor | v2.3.0 Camera Choreography | Acting / Gesture / Gag Primitives | Foley / Silence Drop Cue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **0.1** | `00:00-00:22` | *"Before you blame 1984... sell Mattel toys."* | `dutchShockSnap` (`+4.0° -> 0°`) -> `whipPanToProp` | `CardboardStandee3D` (`popUpX`) toy blister pack labeled `1984 TOY TIE-IN`; `RedPenCrossoutGag` slashes `"TOURNAMENT"` -> `"NOPE"`; host `airQuotes` | Cardstock *pop* + red marker *slash* |
| **0.2** | `00:22-00:34` | *"Forget that version."* | `slowDreadCreep` (`1.0 -> 1.11`) | **`deadpanFreeze: true`** host blink; `AwkwardSilenceBeat` sweat drop on toy figure | **Silence drop** -> plastic *click* |
| **0.3** | `00:34-00:54` | *"Hickman and Ribic's 2015... multiverse hit zero."* | `setHandoffSlide` -> `wideEstablish` (`1.0 -> 1.05`) | Dual colliding Earth cardstock spheres; `SelfDrawingAnnotation` (`"arrow"`) pointing at white sky crack; `ExplainerSpotlightDimmer` (`0.36`) | Deep paper *whoosh* + muted rumble tap |
| **0.4** | `00:54-01:10` | *"Victor Von Doom steps out... terrible pocket burger."* | `reactionPunch2x` (`1.9x` on God Doom mask + `bgBlurPx: 2.5`) | Doom cape flutter + `smug` brow tilt; rapid 3-node `AnimatedTimelineStrip` (`25-YR BOMB -> GOD DOOM -> BURGER`) | Crown *clink* + dry cardstock *snap* |

---

## Act 1 - The Beyonders and 25-Year Bomb (`01:10-02:35`, `208w`)
**File:** `acts/01_beyonders_bomb.txt`  
**Color World (`PuppetStage16x9`):** `ivory_abyss`

| Block | Time | Beat / Spoken Anchor | v2.3.0 Camera Choreography | Acting / Gesture / Gag Primitives | Foley / Silence Drop Cue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1.1** | `01:10-01:38` | *"Marvel's scariest nerds: the Beyonders... coffee."* | `wideEstablish` + `foregroundLayer` floating ivory pillars (`1.35x`) | Three tall Ivory King standees (`CardboardStandee3D`, `popUpX`) holding clipboards; `StickyNoteGag` (`"SCIENCE PROJECT"`) | Three staggered *thumps* |
| **1.2** | `01:38-02:02` | *"A regular schmuck named Owen Reece... same switch."* | `whipPanToProp` -> `reactionPunch2x` (`1.85x` on Owen face) | `CutawayEvidenceCard` (`"dossier"`, `NEW AVENGERS #33`); Owen flips `neutral -> worried` (3f blink bridge) + `chinRub` | Dossier *slide* + brass brad *tap* |
| **1.3** | `02:02-02:24` | *"Picture dominoes... exact same second. Boom."* | `whipPanToProp` lateral pan across domino rail | `AnimatedTimelineStrip` domino chain with `SelfDrawingAnnotation` (`"underline"`, `25 YEARS`); dominoes tip via pure SVG rotate | Rapid wood domino *clatter* + muted *boom-thump* |
| **1.4** | `02:24-02:35` | *"Naturally, you can guess who noticed first."* | `slowDreadCreep` (`1.02 -> 1.12`) | Host `palmUpShrug` -> Doom silhouette peeks from curtain (`scheming` grin, `torsoLeanDeg: +4`) | **Silence drop** -> steel visor *clack* |

---

## Act 2 - Doom as Rabum Alal (`02:35-04:08`, `228w`)
**File:** `acts/02_rabum_alal.txt`  
**Color World (`PuppetStage16x9`):** `cosmic_creation`

| Block | Time | Beat / Spoken Anchor | v2.3.0 Camera Choreography | Acting / Gesture / Gag Primitives | Foley / Silence Drop Cue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **2.1** | `02:35-03:02` | *"Bite glass than ask Reed... Library of Worlds."* | `setHandoffSlide` -> `whipPanToProp` | Doom `fingerWag` refusal; `CardboardStandee3D` (`flipY`) reveals towering Library shelves + `DeadpanReactionCallout` (`"NO NOTES"`) | Flip *snap* + page *flutter* |
| **2.2** | `03:02-03:28` | *"Then Doom started a cosmic cult... Black Swans."* | `dutchShockSnap` (`-3.6° -> 0°`) | Robed `RABUM ALAL` banner unfurls; `AnimatedStepListCard` (`1. CULT / 2. SWANS / 3. HUNT OWEN`); `openExplain` gesture | Cloth *whoosh* + stamp *thud* |
| **2.3** | `03:28-03:49` | *"Here's the math... eight hours to blow up one planet."* | `whipPanToProp` + `ExplainerSpotlightDimmer` (`0.40`) | `MiniWhiteboardGag` (`"comparison"`: `ALL AT ONCE` vs `ONE BY ONE`) + `BlackoutTimerHUD` counting `08:00:00` | Marker *scribble* + dry clock *tick* |
| **2.4** | `03:49-04:08` | *"Illuminati... cleaning up Victor's homework."* | `reactionPunch2x` (`1.85x` on Tony/Reed table) | Illuminati puppets sweating over chalkboard; `StickyNoteGag` (`"DOOM'S MESS"`); **`deadpanFreeze: true`** on last line | **Silence drop** -> chalk *drop* |

---

## Act 3 - Killing the Beyonders (`04:08-05:32`, `207w`)
**File:** `acts/03_killing_the_beyonders.txt`  
**Color World (`PuppetStage16x9`):** `ivory_abyss` -> `cosmic_creation`

| Block | Time | Beat / Spoken Anchor | v2.3.0 Camera Choreography | Acting / Gesture / Gag Primitives | Foley / Silence Drop Cue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **3.1** | `04:08-04:34` | *"Living Tribunal... folded like cheap lawn chairs."* | `wideEstablish` -> `whipPanToProp` | Cosmic god standees literally folding flat like cardboard lawn chairs (`CardboardStandee3D` `popUpX` reverse); `RedPenCrossoutGag` (`"UNSTOPPABLE"` -> `"FOLDED"`) | Three soft cardboard *folds* |
| **3.2** | `04:34-04:58` | *"Guy in green spandex... hoarding thousands of Owens."* | `reactionPunch2x` (`1.9x` on Doom trio) | Doom, Strange, and Owen in marching formation; `SelfDrawingAnnotation` (`"circle"`) highlighting glowing battery crate | Boot *step* + electrical paper *zip* |
| **3.3** | `04:58-05:14` | *"He pulled the trigger... Beyonders vanished."* | `dutchShockSnap` (`+4.5° -> 0°`, `1.4x`) | Inline 2f impact flash + outward SVG radial blast waves; Beyonders pop into blank confetti squares | Clean impact *pop* + confetti *rustle* |
| **3.4** | `05:14-05:32` | *"Stolen cosmic Tesla... basement paying the bill."* | `slowDreadCreep` (`1.0 -> 1.10`) | `MiniWhiteboardGag` (`"chart"`: `OWNER: OWEN` / `DRIVER: DOOM`); Doom `smug` flexing key fob (`propGrip`) | Car-fob *chirp* + **silence drop** |

---

## Act 4 - Final Incursion and Life Rafts (`05:32-06:57`, `208w`)
**File:** `acts/04_final_incursion.txt`  
**Color World (`PuppetStage16x9`):** `shield_wall_cobalt`

| Block | Time | Beat / Spoken Anchor | v2.3.0 Camera Choreography | Acting / Gesture / Gag Primitives | Foley / Silence Drop Cue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **4.1** | `05:32-05:56` | *"Earth-616 vs Earth-1610... Maker and Cabal."* | `setHandoffSlide` -> `wideEstablish` | Split dual sky horizon with two planets colliding; Maker puppet in stretched helmet (`scheming`) pointing right (`point`) | Low paper *whoosh* + distant *thud* |
| **4.2** | `05:56-06:16` | *"Our Reed built a Life Raft... pod."* | `whipPanToProp` + `ExplainerSpotlightDimmer` (`0.38`) | `CutawayEvidenceCard` (`"fact"`, `LIFE RAFT MANIFEST`); Reed `openExplain` beside white pod hatch | Hatch *clunk* + paper *slide* |
| **4.3** | `06:16-06:39` | *"Sue, Franklin, and Valeria... Sue gone."* | `reactionPunch2x` (`2.0x` on Reed outstretched hand + `bgBlurPx: 2.8`) | Pure emotional dramatic beat (zero gags here); Reed flips `confident -> shocked -> slumped_sad`; stretched arm reaches toward cracking window | Glass *crack* -> **hard silence drop** |
| **4.4** | `06:39-06:57` | *"Second pod launched from 1610... monsters."* | `slowDreadCreep` (`1.0 -> 1.12`) | Dark rival pod slips out from opposite corner (`foregroundLayer` debris sweep); `SelfDrawingAnnotation` (`"arrow"`, red marker) | Dry marker *drag* + muffled *clank* |

---

## Act 5 - Battleworld's Pettiest Edits (`06:57-08:40`, `253w`)
**File:** `acts/05_battleworld_petty.txt`  
**Color World (`PuppetStage16x9`):** `battleworld_ivory`

| Block | Time | Beat / Spoken Anchor | v2.3.0 Camera Choreography | Acting / Gesture / Gag Primitives | Foley / Silence Drop Cue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **5.1** | `06:57-07:24` | *"Stitched-together planet... Battleworld quilt."* | `wideEstablish` -> `whipPanToProp` orbital map pan | Patchwork cardstock globe (`CIVIL WAR`, `APOCALYPSE`, `DEADLANDS` tabs); `AnimatedTimelineStrip` borders | Map *unfold* + 3 crisp *taps* |
| **5.2** | `07:24-07:50` | *"Divine HOA president... Edit one & two."* | `reactionPunch2x` (`1.9x` on Doom family portrait) | `CardboardStandee3D` (`popUpX`) framed family portrait; `AnimatedStepListCard` popping `1. WIFE: SUE / 2. KIDS: HIS`; Doom `thumbsUpClear` | Camera *shutter-snap* + two *thumps* |
| **5.3** | `07:50-08:16` | *"Edit three: Johnny = Sun... Edit four: Ben = Wall."* | `whipPanToProp` tilt up to sun, drop down to wall | Smiling flaming Johnny sun standee waving awkwardly; Ben brick wall with tiny `StickyNoteGag` (`"TRASH HERE"`) | Soft flame *puff* + stone *clunk* |
| **5.4** | `08:16-08:40` | *"Chained up Galactus... Victor honestly thought he'd won."* | `slowDreadCreep` (`1.0 -> 1.11`) | Galactus silhouette on leash beside dog bowl labeled `WORLDS`; **`deadpanFreeze: true`** host eyebrow raise + `AwkwardSilenceBeat` | Chain *tinkle* -> **silence drop** |

---

## Act 6 - Cyclops and Sheriff Strange Die (`08:40-10:16`, `234w`)
**File:** `acts/06_cyclops_and_strange.txt`  
**Color World (`PuppetStage16x9`):** `castle_marble`

| Block | Time | Beat / Spoken Anchor | v2.3.0 Camera Choreography | Acting / Gesture / Gag Primitives | Foley / Silence Drop Cue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **6.1** | `08:40-09:10` | *"Sheriff Strange unearthed Reed's pod... Infinity Gauntlet."* | `setHandoffSlide` -> `whipPanToProp` | Sheriff Strange badge + `CutawayEvidenceCard` (`"dossier"`, `DOOMSTADT VAULT: GAUNTLET`); Strange `chinRub` | Vault *creak* + glint *ping* |
| **6.2** | `09:10-09:34` | *"Thor Corps spotted the second raft... God."* | `wideEstablish` -> `dutchShockSnap` (`-3.5° -> 0°`) | Miniature Thor helmets dropping in unison; Doom descends smoothly on white beam (`stern` pose) | Boot *thuds* + cape *snap* |
| **6.3** | `09:34-09:56` | *"Phoenix Cyclops... broken umbrella."* | `reactionPunch2x` (`2.0x` on flame clash + `bgBlurPx: 2.6`) | Phoenix wings flare -> instant hard cut to Doom dust-off (`hand_pose: palmUpShrug`); **`DeadpanReactionCallout`** (`"OOPS"`) | Fire *whoosh* -> dry *snap* + **silence drop** |
| **6.4** | `09:56-10:16` | *"Strange scattered everyone... vaporized his oldest ally."* | `slowDreadCreep` (`1.0 -> 1.12`) | Strange arms flung wide (`dramaticStop`) -> fades to cardstock ash flakes; Doom lowers hand calmly (`neutral -> cold`) | Soft ash *rustle* |

---

## Act 7 - Miles and the 3-Week-Old Burger (`10:16-11:42`, `211w`)
**File:** `acts/07_miles_cheeseburger.txt`  
**Color World (`PuppetStage16x9`):** `cellar_jade`

| Block | Time | Beat / Spoken Anchor | v2.3.0 Camera Choreography | Acting / Gesture / Gag Primitives | Foley / Silence Drop Cue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **7.1** | `10:16-10:42` | *"T'Challa & Namor... worst road-trip pairing."* | `setHandoffSlide` -> `whipPanToProp` | Split card: left side Gauntlet pickup; right side Reed + Maker side-eyeing each other (`StickyNoteGag`: `"ZERO TRUST"`) | Two cardstock *flips* |
| **7.2** | `10:42-11:04` | *"Beneath the statue of Doom's mother... skipped by room service."* | `wideEstablish` + `ExplainerSpotlightDimmer` (`0.42`) | Dim jade cellar diorama; Owen lounging on cushions; `RedPenCrossoutGag` (`"SCI-FI REACTOR"` -> `"HUNGRY GUY"`) | Hatch *tap* + stamp *thud* |
| **7.3** | `11:04-11:26` | *"3-week-old pocket burger... swear there was cheese."* | `reactionPunch2x` (`2.0x` on squashed burger + `bgBlurPx: 2.5`) | Miles `propGrip` lifts foil burger; Peter behind him does `facepalm` + `shocked` blink bridge; `CutawayEvidenceCard` (`"receipt"`, `ITEM: HAMBURGER / AGE: 21 DAYS`) | Foil *crinkle* + receipt *zip* |
| **7.4** | `11:26-11:42` | *"Santa Claus... liked this kid more than his boss."* | `slowDreadCreep` (`1.0 -> 1.09`) | Owen `happy_squint` chewing visemes + floating heart brad pin; Doom upstairs looks vaguely uneasy | Soft *chomp* + tiny bell *ding* |

---

## Act 8 - Thanos Spine Rip and Reed Duel (`11:42-13:29`, `264w`)
**File:** `acts/08_spine_rip_and_duel.txt`  
**Color World (`PuppetStage16x9`):** `rebellion_amber` -> `crimson_clash`

| Block | Time | Beat / Spoken Anchor | v2.3.0 Camera Choreography | Acting / Gesture / Gag Primitives | Foley / Silence Drop Cue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **8.1** | `11:42-12:08` | *"Ben stood up... Thanos mocked him."* | `setHandoffSlide` -> `dutchShockSnap` (`+3.8° -> 0°`) | Shield wall cracks and rises as marching Ben silhouette; Thanos enters waving hand smugly (`airQuotes`) | Stone *rumble tap* + boot *thud* |
| **8.2** | `12:08-12:28` | *"Ripped out the Mad Titan's entire spine... wishbone."* | `reactionPunch2x` (`2.0x` silhouette shock) | **Clean stylized PG-13 SVG silhouette cutout** (zero gore): white flash frame + cardboard spine icon pops up like a game piece; `StickyNoteGag` (`"NOT CANON SAFE"`) | **Silence drop** -> crisp *snap-pop* |
| **8.3** | `12:28-12:50` | *"T'Challa Gauntlet duel... sprinted for the cellar."* | `whipPanToProp` rapid left/right clash pans | Golden Gauntlet shockwave rings vs white Doom cloak; `SelfDrawingAnnotation` (`"arrow"`) tracking Doom knockback | Two heavy cardstock *thuds* |
| **8.4** | `12:50-13:29` | *"Maker sliced into deli ribbons... Reed would have built it better."* | `dutchShockSnap` -> `slowDreadCreep` (`1.0 -> 1.13`) | Maker splits into neat stacked cardstock slices (`CardboardStandee3D` slide); Owen removes crown glow; Reed & Doom mud duel -> quiet close-up confession (`worried -> defeated`) | Deli *snip* -> **long silence drop** -> soft exhale |

---

## Act 9 - Everything Lives and MCU Tie-In (`13:29-15:09`, `244w`)
**File:** `acts/09_everything_lives.txt`  
**Color World (`PuppetStage16x9`):** `latveria_sunrise` -> `mcu_blueprint`

| Block | Time | Beat / Spoken Anchor | v2.3.0 Camera Choreography | Acting / Gesture / Gag Primitives | Foley / Silence Drop Cue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **9.1** | `13:29-13:58` | *"Handed power to Reed... Everything lived."* | `wideEstablish` pull-back into radiant white canvas | Battleworld tiles lift and re-assemble into dozens of floating pastel Earths; Reed, Sue, Franklin, Valeria hold hands (`happy_squint`) | Warm paper *flutter* chorus |
| **9.2** | `13:58-14:22` | *"Miles to 616... brought Rio back to life."* | `whipPanToProp` -> `CardboardStandee3D` (`flipY`) | `CutawayEvidenceCard` (`"receipt"`, `PAID IN FULL: 1 BURGER`); Miles `cheerful_hug` next to Rio silhouette | Cardstock *flip* + brass chime |
| **9.3** | `14:22-14:44` | *"Latveria... still smiling."* | `reactionPunch2x` (`1.9x` on healed Doom face + `bgBlurPx: 2.5`) | Unscarred Doom touches cheek (`neutral -> subtle proud_smile`); golden sunrise rim light shifts across mask resting on table | Quiet castle door *creak* + soft chuckle beat |
| **9.4** | `14:44-15:09` | *"Avengers Doomsday Dec 2026 -> Secret Wars Dec 2027... spare burger."* | `setHandoffSlide` -> `mcu_blueprint` `AnimatedTimelineStrip` | Clean blueprint timeline (`DEC 2026 DOOMSDAY -> DEC 2027 SECRET WARS`); tiny wrapped burger drops into host pocket (`thumbsUpClear`, clear of `WatchNextEndScreen`) | Pencil *sketch* + final pocket *pat* -> end card |

---

## Anti-Slop Checklist Summary (Pre-Code Gate)
- **All 10 distinct `PuppetStage16x9` color worlds used:** Yes (`ivory_abyss`, `cosmic_creation`, `battleworld_ivory`, `shield_wall_cobalt`, `castle_marble`, `cellar_jade`, `rebellion_amber`, `crimson_clash`, `latveria_sunrise`, `mcu_blueprint`).
- **Zero static holds `> 3.5s`:** Verified (every block is broken into `2.0-3.3s` micro-beats with continuous camera/acting/gag triggers).
- **Zero back-to-back identical layouts:** Every act rotates between diorama wide, dossier cutaway, whiteboard comparison, dual-split clash, and tight `2x` reaction close-up.
- **Emotion protected:** Act 4.3 (Reed losing Sue & kids) and Act 9.3 (Doom's healed face) deliberately strip comedic gags so emotional peaks land cleanly.
- **End Screen:** Last 15s (`14:54-15:09`) leaves right-center clear for YouTube `WatchNextEndScreen` element pointing to the next Marvel lore breakdown.
