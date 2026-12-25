# Asset A — Companion Short Storyboard (`9:16`, `1080x1920 @ 30fps`)

**Concept:** How a 3-Week-Old Cheeseburger Saved the Marvel Multiverse (*Secret Wars* 2015)  
**Target Duration:** ~40s (`1200 frames` @ `30fps`, ~112 words @ ~168 WPM brisk Shorts cadence + `0.15s` lead-in, `0.35s` hard cut)  
**Track:** `flat-vector-puppet-studio` v2.3.0 (100% pure-code SVG, zero raster assets, zero `50/50` splits)  
**Audio Mode:** External Music Track Mode (`bgmEnabled: false` — zero BGM track; mastered `-14.0 LUFS / -1.0 dBTP` VO + subtle tactile foley SFX `<= 0.42` volume)  
**Safe Zones:** Horizon `y = 1410` (`73.4%`), Kinetic Captions `y = 1320..1410` (no trailing commas/periods, preserve `?`, zero heavy black boxes), Right-Rail Clearance `x <= 910`, Top Watermark `SABLE EXPLAINS` (`opacity: 0.34`, `y = 148`, hidden on Cover/Thumb), Cover Headroom `y >= 460`.  
**Ending Rule:** `includeEndCard: false` (standalone hard cut `0.35s` after *"Victor Von Doom."*).  

---

## Beat-by-Beat v2.3.0 Choreography & Foley Table

*(Zero static holds `> 2.8s` — every beat shifts camera, prop, or expression every 1.8–2.6s)*

| Beat | Time (Frames) | Spoken Line | `PASTEL_CRAFT_PALETTES` World | v2.3.0 Camera Preset | Acting / Gesture / Gag Primitives | Foley SFX (`bgmEnabled: false`) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **0 (Hook Frame 0)** | `0.0-2.6s` (`f0-f78`) | *"Why did you lose a multiverse to one 3-week-old burger..."* | `slate_battleworld` | `dutchShockSnap` (`+4.2° -> 0°`, `1.0x -> 1.32x`) + `foregroundLayer` (`1.35x`, `blurPx: 3.5`) | `CardboardStandee3D` (`popUpX`) launches giant glowing foil burger front-center (`y = 520..920`, `x <= 910`); Doom puppet `resolveActingState` (`smug -> shocked` w/ 3f blink bridge) | Cardstock *pop-snap* (`0.38`) + quick vinyl-stop *tick* (`0.26`) |
| **1 (Hook Payoff)** | `2.6-4.4s` (`f78-f132`) | *"...before Doom died?"* | `slate_battleworld` | `reactionPunch2x` (`1.92x` on Doom eyes + `bgBlurPx: 2.5`) | `SelfDrawingAnnotation` (`"circle"`, red marker around floating burger) + `ArticulatedGestureArm` (`dramaticStop`) | Dry felt-tip *marker scribble* (`0.30`) + subtle punch *pop* (`0.34`) |
| **2 (Doom's Setup)** | `4.4-7.0s` (`f132-f210`) | *"In 2015, Doom erased every universe. He stole godhood."* | `velvet_hivemind` | `setHandoffSlide` -> `wideEstablish` (`1.0 -> 1.045`) | `CardboardStandee3D` (`flipY`) reveals tiny multiverse globes collapsing inside glowing rings; Doom `PuppetGestures` (`openExplain` -> `chinRub`) | Soft airy paper *whoosh* (`0.28`, 3f pre-lap) + dry paper *crumble* (`0.24`) |
| **3 (Petty Edits 1)** | `7.0-10.0s` (`f210-f300`) | *"He married Reed's wife, made Johnny Storm the sun,"* | `parchment_book` | `whipPanToProp` (directional speed-streak SVG) | `AnimatedStepListCard` popping cards: `1. SUE STORM` / `2. JOHNNY = SUN`; Doom `ActingCue` (`smug`, `torsoLeanDeg: +5`) | Two crisp cardboard *thumps* (`0.32` each) |
| **4 (Petty Edits 2)** | `10.0-12.4s` (`f300-f372`) | *"and turned Ben Grimm into a wall."* | `terracotta_street` | `whipPanToProp` right -> snap zoom `1.25x` | Brick wall standee labeled `BEN`; `StickyNoteGag` (`<= 4` words: `"TOTALLY NORMAL"`) | Soft paper *whoosh* (`0.26`) + brass brad *click* (`0.22`) |
| **5 (Deadpan Drop)** | `12.4-14.6s` (`f372-f438`) | *"Subtle, right? Wait."* | `terracotta_street` | `slowDreadCreep` (`1.0 -> 1.09`) | **`deadpanFreeze: true`** on host puppet (zero breathing, slow side-eye dart) + `AwkwardSilenceBeat` (falling sweat drop) | Complete ambience drop -> tiny sweat-drop *plink* (`0.20`) |
| **6 (Cellar Twist)** | `14.6-17.8s` (`f438-f534`) | *"One huge blind spot wrecked him. He locked his battery, Owen Reece,"* | `sage_chess` | `setHandoffSlide` + `ExplainerSpotlightDimmer` (`0 -> 0.40`) | `CutawayEvidenceCard` (`"dossier"`, badge `"TOP SECRET"`, rows: `SOURCE: OWEN / STATUS: HUNGRY`); `PuppetGestures` (`point`) | Dossier folder *slide* (`0.30`) + brass tack *tap* (`0.24`) |
| **7 (Starving Battery)** | `17.8-20.6s` (`f534-f618`) | *"inside a cellar and didn't feed him for eight years."* | `sage_chess` | `reactionPunch2x` (`1.85x` on Owen tummy + `bgBlurPx: 2.4`) | Owen puppet `slumped_sad` + `RedPenCrossoutGag` crossing out `"ROOM SERVICE"` with stamp `"NOPE"`; `PuppetGestures` (`palmUpShrug`) | Red marker *cross-slash* (`0.32`) + rubber-stamp *thud* (`0.36`) |
| **8 (Burger Reveal)** | `20.6-24.2s` (`f618-f726`) | *"Then Miles Morales wandered down with a 3-week-old burger."* | `sunset_bar` | `whipPanToProp` + `CardboardStandee3D` (`popUpX`) | Miles puppet pulls glowing wrapped burger from suit pocket (`propGrip`); Peter puppet behind him flips `neutral -> shocked` (3f blink bridge, `facepalm` tuck) | Paper *wrapper crinkle* (`0.35`) + comic *gasp-pop* (`0.26`) |
| **9 (Cheese Gag)** | `24.2-26.8s` (`f726-f804`) | *"Technically a hamburger. Owen ate it anyway."* | `sunset_bar` | `reactionPunch2x` (`2.0x` on Owen chewing + `bgBlurPx: 2.6`) | `DeadpanReactionCallout` (clamped `x <= 910, y: 200..1280`): `"NO CHEESE?!"`; Owen `happy_squint` chewing visemes | Tiny rubber-stamp *boop* (`0.24`) + soft paper *chomp* (`0.30`) |
| **10 (Mid-CTA)** | `26.8-30.8s` (`f804-f924`) | *"Tap the full Secret Wars story below before the spine-rip spoils your feed."* | `twilight_rooftop` | `wideEstablish` gentle pull-back (`1.12 -> 1.0`) | Host puppet `thumbsUpClear` (face-clearance enforced via `applyThumbsUpFaceClearance`) pointing gently toward Related Video rail (bottom-left clear) | Light cardstock *flip-snap* (`0.28`) |
| **11 (Payoff)** | `30.8-36.4s` (`f924-f1092`) | *"When reality broke, Owen saved Miles, revived his mom, and stripped Doom's crown."* | `velvet_hivemind` | `dutchShockSnap` (`-3.8° -> 0°`) -> `whipPanToProp` | `AnimatedTimelineStrip` (`BURGER -> SAVED 616 -> DOOM BROKE`); Doom crown cracks and falls via pure SVG transform | Soft cardstock *snap* (`0.32`) + muted wood *clatter* (`0.28`) |
| **12 (Hard Cut Punchline)** | `36.4-41.5s` (`f1092-f1245`) | *"You're telling me pocket lint beat Victor Von Doom?"* | `slate_battleworld` | `slowDreadCreep` (`1.04 -> 1.12`) -> **`+10f` (`0.35s`) hard cut** | **`deadpanFreeze: true`** on Doom puppet staring at a fuzzy piece of cardstock lint + `StickyNoteGag` (`"GAME OVER"`) | Silence drop -> single dry wooden chess *click* (`0.36`) |

---

## Pinned Comment Debate Prompt (Two-Sided Engagement Trigger)
> *"Be honest: if you had omnipotent power like God Emperor Doom, are you fixing the multiverse, or are you making your rival's brother the sun first? Pick a side below."*

## Funnel & Publishing Notes
- **Upload First Today** as standalone asset (`includeEndCard: false`).
- Set YouTube Shorts **Related Video** link directly to Asset B (16:9 *Secret Wars* 2015 Full Essay) once published.
- **No watermark** on `9:16` Cover export (`y >= 460` headroom locked).
- Export two-layer v2.1 `PaperGrainOverlay` (`grainOpacity: 0.18`, `fiberOpacity: 0.12`, 6fps boil) in `<VirtualCamera25D overlay={...}>`.
