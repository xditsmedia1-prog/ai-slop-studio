# Style card: Rover Animations Narrative Explainer

**Copied from:** `output/styles/yt-ZfffqOOlLAY` (Doctor Doom lore — `26` cuts, `2.22s` average shot, `0.91s` shortest, `6.71s` longest) & `output/styles/yt-85cQ-wboBqg` (Magneto lore — `30` cuts, `1.94s` average shot, `0.83s` shortest, `4.04s` longest), upgraded and verified in `BattleworldVerticalShort` (`16` visual cuts across `8` spoken beats).
**In one sentence:** Bright storybook architectural worlds paired with hyper-expressive `2.0x–2.2x` eyelid/pupil facial reactions and snapping `~2s` dual-cut framing that alternates wide worldbuilding setups against punchy close-ups and props.

## The look

- **Canvas:** Bright vibrant thematic backgrounds with `>= 160px` overscan bleed and zero dark-on-dark mud (`BattleworldScenes.tsx`), rich multi-layer architectural/cosmic backdrops (half-timbered Latverian cottages, ivory/gold Yggdrasil Throne Hall + cosmic astrolabe halo, layered storm clouds, volcanic spires), plus perspective stone/tile foreground decks at `72–76%` lowered horizon (`y = 1380..1460` on `1080x1920`).
- **Palette:** Vivid contrasting color worlds per beat (sky blue, deep indigo, molten amber/gold, emerald/teal, blaze orange, crimson, cyan) outlined in heavy variable-weight warm ink (`WARM_INK = "#241726"`, `1.8x–2.2x` heavier bottom-right shadow edges).
- **Type:** `ArchivoBlack` / `Archivo` heavy geometric uppercase (`60px` kinetic captions at `y = 1396`, `8px #1A1420` stroke-fill, keyword accent highlight; `24px` ghosted `"Sable Explains"` top watermark at `y = 148, opacity: 0.36`; comic-sticker thumbnails in `ArchivoBlack` white + `#FFD23F` gold).
- **Shapes and surfaces:** Crisp `CurvedCalloutLabel` pills (`x <= 910`) with non-face leader arrows aimed strictly at focal props, weapons, emblems, or outer shoulder trim; circular glowing `<clipPath>` spell medallions when projecting upper-body visions.

## The motion

- **How things arrive:** `fadeInFrames = 0` crisp hard cuts synchronized to Whisper word boundaries (`0` intra-scene caption gaps), props entering via `popOvershoot` (`0.72 -> 1.12 -> 0.96 -> 1.0`).
- **How things leave:** Hard cut at beat/sub-cut boundaries (standalone punchline end cuts clean `~0.4s` after final word unless `includeEndCard` is enabled).
- **The camera:** `computeShotCamera` on BOTH `cutA` and `cutB` per beat (`splitRatio` ~`0.45–0.54`), combining eased push-ins/pull-backs/arc pans (`~40%` peak velocity) with subtle continuous breathing/drift.
- **Between shots:** Rapid `1.9s–2.8s` visual switches rotating wide scene -> tight chest-up face reaction (`scale 2.0x–2.2x`) -> macro prop/spell cutaway -> dynamic action dodge.

## The rhythm

- **Pace:** `26–30` cuts/minute benchmark (`1.94–2.22s` average cut duration from `study/cuts.json`); implemented in vertical Reels/Shorts as `2` contrasting visual cuts (`cutA` / `cutB`) per `4–7s` narrative beat (`16` distinct setups in `50.6s`).
- **Graphic hold time:** `2–3s` per visual cut; callouts active on key explanatory beats without crossing faces.
- **Density:** Single unmistakable focal action per cut + layered atmospheric backdrop silhouettes behind tight close-ups (zero empty gradient voids).

## Signature moves

1. **Rover Eyelid & Pupil Dread Stack (`RoverExpressiveEyePair`):** Upper & lower eyelids (`squint`), dynamic shrinking pupils (`pupilScale`) on terror reveals, darting eyes (`gazeX`/`gazeY`), cel cheek blush + nose bridge shading, falling sweat droplets, and hypnosis spirals.
2. **Wide <-> Tight Reaction Ping-Pong (`splitRatio` Sub-Cuts):** Immediate punch-in (`1.18x` -> `2.18x`) or atmospheric wide pull-back mid-sentence (`cutA` sets up location/threat -> `cutB` snaps to tight facial squint or macro prop payoff).
3. **Portal Medallions & Hover Thrusters (Zero Mid-Sky Crops):** Aerial character projections clipped cleanly inside glowing circular spell portals (`Scene7MemoryWipe`), legless flying bots powered by visible plasma thruster plumes (`UltronSentryRig`), and `showLowerBody={false}` speakers anchored flush to decks/bottom edges.

## Remotion & Studio Mapping

- **Engine modules:** `remotion-engine/src/explainer25d/puppets/BattleworldPuppetRigs.tsx` + `BattleworldScenes.tsx` + `BattleworldThumb.tsx` + `puppetCraft.ts`.
- **Canonical skill:** `.agents/skills/flat-vector-puppet-studio/SKILL.md` (`v1.1.0`, mirrored to `skill/flat-vector-puppet-studio/SKILL.md`).
- **Audio & QA standards:** `-14.0 LUFS / <= -1.0 dBTP` via `pipeline/sync_battleworld_short.py` pattern + post-render `-c:v copy` 2-pass `loudnorm` verification; `4x4` `320px` Cut-A/B contact sheet + `320x180` thumbnail preview (`expression="worried"` + `talkOpen={0}` for stressed hero thumbnail faces).

## What this style never does

- Never leaves tight `2.0x` chest-up reaction close-ups against bare empty gradient backgrounds.
- Never floats ungrounded flat-cropped waist/skirt rigs in open sky without a deck anchor or circular portal mask.
- Never routes `CurvedCalloutLabel` leader wires across characters' eyes, helmets, or foreground faces.
