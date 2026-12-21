import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  SPIDERMAN_1127_CAPTIONS,
  SPIDERMAN_1127_CTA_FRAMES,
  SPIDERMAN_1127_CTA_START,
  SPIDERMAN_1127_MAX_HOLD_FRAMES,
  SPIDERMAN_1127_RAW_WORDS,
  SPIDERMAN_1127_RIGHT_RAIL_MAX_X,
  SPIDERMAN_1127_SFX_CUES,
  SPIDERMAN_1127_SHOTS,
  SPIDERMAN_1127_TOTAL_FRAMES,
  SPIDERMAN_1127_VISEME_SPANS,
} from "../compositions/spiderman1127Short/timelineData";
import { SPIDERMAN_1127_DEFAULT_PROPS } from "../compositions/spiderman1127Short/SpiderMan1127VerticalShort";
import {
  SPIDERMAN_1127_THUMB_LINE1,
  SPIDERMAN_1127_THUMB_LINE2,
} from "../compositions/spiderman1127Short/SpiderMan1127Thumb";

const REMOTION_ROOT = fs.existsSync(path.resolve(process.cwd(), "src", "Root.tsx"))
  ? process.cwd()
  : path.resolve(process.cwd(), "remotion-engine");
const REPO_ROOT = path.resolve(REMOTION_ROOT, "..");
const SHORT_DIR = path.join(REMOTION_ROOT, "src", "compositions", "spiderman1127Short");

const EXISTING_COMPOSITION_IDS = [
  "MasterTalkingHead",
  "StyleShowcase",
  "DoomCollectorEssay",
  "Doom25DProof",
  "Doom25DEssay",
  "Doom25DEssayV2",
  "DoomPoc10s",
  "SecretWarsEssay",
  "SecretWarsPart1",
  "SecretWarsPart2",
  "LoreFramed16x9Short",
  "LoreFullVerticalShort",
  "HybridLoreEpisode",
  "HybridLoreShort",
  "AnubisVerticalShort",
  "BlackHoleVerticalShort",
  "BlackHoleThumb",
  "BlackHoleCoverVertical",
  "BattleworldVerticalShort",
  "BattleworldThumb",
  "BattleworldCoverVertical",
  "DecemberSkyVerticalShort",
  "DecemberSkyThumb",
  "DecemberSkyCoverVertical",
  "InternetShutdownVerticalShort",
  "InternetShutdownThumb",
  "InternetShutdownCoverVertical",
  "DoomsdaySecretsVerticalShort",
  "DoomsdaySecretsThumb",
  "DoomsdaySecretsCoverVertical",
  "IronManStarkSolutionsVerticalShort",
  "IronManStarkSolutionsThumb",
  "IronManStarkSolutionsCoverVertical",
  "SecretWarsPart2Puppets",
  "SecretWarsPart2Thumb",
  "DoomsdayExplainedEssay",
  "DoomsdayExplainedThumb",
] as const;

function normalizeTokenForMatch(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

test("spiderMan1127Short satisfies 100% pure-code SVG rules, useId() scoping, and v3 primitive reuse", () => {
  const files = [
    path.join(SHORT_DIR, "SpiderMan1127Sets.tsx"),
    path.join(SHORT_DIR, "SpiderMan1127VerticalShort.tsx"),
    path.join(SHORT_DIR, "timelineData.ts"),
  ];

  for (const fullPath of files) {
    const name = path.basename(fullPath);
    const src = fs.readFileSync(fullPath, "utf8");
    assert.equal(/<\s*Img\b/i.test(src), false, `Forbidden <Img> tag in ${name}`);
    assert.equal(/\.(png|jpg|jpeg|webp)\b/i.test(src), false, `Forbidden raster asset ref in ${name}`);
    assert.equal(/Math\.random\s*\(/i.test(src), false, `Forbidden Math.random() in ${name}`);
    assert.equal(/@keyframes/i.test(src), false, `Forbidden CSS @keyframes in ${name}`);
    if (src.includes("<defs>")) {
      assert.ok(src.includes("useId()"), `Expected useId() scoping for <defs> in ${name}`);
    }
  }

  const mainSrc = fs.readFileSync(path.join(SHORT_DIR, "SpiderMan1127VerticalShort.tsx"), "utf8");
  assert.ok(mainSrc.includes("NoirPlanetEarth"), "Must reuse NoirPlanetEarth");
  assert.ok(mainSrc.includes("NoirKineticReadout"), "Must reuse NoirKineticReadout");
  assert.ok(mainSrc.includes("computeWhipCutTransform"), "Must reuse computeWhipCutTransform");
  assert.ok(mainSrc.includes("AmbientWorldFX"), "Must reuse AmbientWorldFX");
  assert.ok(mainSrc.includes("MetallicSpiderManCast"), "Must reuse MetallicSpiderManCast");
  assert.ok(mainSrc.includes("DoctorDoomCast"), "Must reuse DoctorDoomCast");
  assert.ok(mainSrc.includes("StasisPodHero"), "Must reuse StasisPodHero");
  assert.ok(mainSrc.includes("LoreEndCardCTA"), "Must use LoreEndCardCTA for funnel ending");
  // Zero corner stamps on 9:16 Shorts
  assert.equal(mainSrc.includes("NoirComicStamp"), false, "Shorts must have 0 corner stamps");
  // Default funnel end card enabled
  assert.equal(SPIDERMAN_1127_DEFAULT_PROPS.includeEndCard, true);
  assert.equal(SPIDERMAN_1127_DEFAULT_PROPS.ctaSubtitle, "AVENGERS: DOOMSDAY EXPLAINED");
});

test("spiderMan1127Short timeline is contiguous, <= 3.0s holds, 1.5-2.6s avg cadence, and right-rail safe", () => {
  assert.ok(SPIDERMAN_1127_SHOTS.length >= 16, `Expected >= 16 cuts, got ${SPIDERMAN_1127_SHOTS.length}`);
  assert.equal(SPIDERMAN_1127_SHOTS[0].startFrame, 0);
  assert.equal(SPIDERMAN_1127_SHOTS[SPIDERMAN_1127_SHOTS.length - 1].endFrame, SPIDERMAN_1127_CTA_START);
  assert.equal(SPIDERMAN_1127_CTA_FRAMES, 150);
  assert.equal(SPIDERMAN_1127_CTA_START + SPIDERMAN_1127_CTA_FRAMES, SPIDERMAN_1127_TOTAL_FRAMES);
  assert.ok(SPIDERMAN_1127_VISEME_SPANS.length >= 300, "Expected pre-baked viseme spans");

  for (let i = 0; i < SPIDERMAN_1127_SHOTS.length; i++) {
    const shot = SPIDERMAN_1127_SHOTS[i];
    assert.equal(shot.endFrame - shot.startFrame, shot.durationFrames, `Duration mismatch at ${shot.id}`);
    assert.ok(shot.durationFrames > 0, `Zero-length shot ${shot.id}`);
    assert.ok(
      shot.durationFrames <= SPIDERMAN_1127_MAX_HOLD_FRAMES,
      `Hold > 3.0s (90f) at ${shot.id}: ${shot.durationFrames}f`,
    );
    assert.ok(
      shot.focalX <= SPIDERMAN_1127_RIGHT_RAIL_MAX_X,
      `Right-rail violation at ${shot.id}: focalX=${shot.focalX}`,
    );
    if (i > 0) {
      assert.equal(shot.startFrame, SPIDERMAN_1127_SHOTS[i - 1].endFrame, `Gap/overlap at ${shot.id}`);
    }
  }

  const avgSec = SPIDERMAN_1127_CTA_START / 30 / SPIDERMAN_1127_SHOTS.length;
  assert.ok(avgSec >= 1.5 && avgSec <= 2.6, `Average cadence ${avgSec.toFixed(2)}s outside 1.5-2.6s`);
});

test("spiderMan1127Short captions preserve 100% of all 126 spoken words with clean normalization", () => {
  assert.equal(SPIDERMAN_1127_RAW_WORDS.length, 126);

  // Join all caption words normalized and verify exact parity with normalized Whisper transcript
  // (accounting only for known Whisper fixes: "127" -> "1127", "battle" + "world" -> "battleworld")
  const rawNormalized = SPIDERMAN_1127_RAW_WORDS.map((w) => {
    const t = normalizeTokenForMatch(w.word);
    return t === "127" ? "1127" : t;
  }).join("");
  const capNormalized = SPIDERMAN_1127_CAPTIONS.flatMap((c) => c.words)
    .map((w) => normalizeTokenForMatch(w))
    .join("");
  assert.equal(capNormalized, rawNormalized, "Captions must preserve 100% of all 126 spoken words without dropping any");

  assert.ok(capNormalized.includes("earth96283"));
  assert.ok(capNormalized.includes("earth1127"));
  assert.ok(capNormalized.includes("battleworld"));

  for (let i = 0; i < SPIDERMAN_1127_CAPTIONS.length; i++) {
    const c = SPIDERMAN_1127_CAPTIONS[i];
    assert.ok(c.words.length >= 2 && c.words.length <= 4, `Chunk ${i} must have 2-4 words`);
    assert.ok(c.accentWordIndex >= 0 && c.accentWordIndex < c.words.length);
    assert.ok((c.y ?? 1360) >= 1320 && (c.y ?? 1360) <= 1410, `Caption ${i} y outside 1320..1410`);
    for (const w of c.words) {
      assert.equal(/,$/.test(w), false, `Trailing comma found in caption word: ${w}`);
      if (w !== "DR.") {
        assert.equal(/\.$/.test(w), false, `Trailing period found in caption word: ${w}`);
      }
    }
    if (i > 0) {
      assert.ok(c.startFrame >= SPIDERMAN_1127_CAPTIONS[i - 1].endFrame, `Overlapping caption at index ${i}`);
    }
  }
});

test("spiderMan1127Short audio energy, BGM timeline, and SFX cues meet v3.0 mix contract", () => {
  const trackedEnergyPath = path.join(REMOTION_ROOT, "src", "explainer25d", "spiderman1127ShortAudioEnergy.json");
  const energyBytes = fs.readFileSync(trackedEnergyPath);
  assert.equal(energyBytes[0] === 0xef && energyBytes[1] === 0xbb && energyBytes[2] === 0xbf, false);
  const energy = JSON.parse(energyBytes.toString("utf8"));
  assert.equal(energy.totalFrames, SPIDERMAN_1127_TOTAL_FRAMES);
  assert.equal(energy.rms.length, SPIDERMAN_1127_TOTAL_FRAMES);

  const bgmPath = path.join(REPO_ROOT, "output", "spiderman_1127_short", "bgm_timeline.json");
  if (fs.existsSync(bgmPath)) {
    const bgmBytes = fs.readFileSync(bgmPath);
    assert.equal(bgmBytes[0] === 0xef && bgmBytes[1] === 0xbb && bgmBytes[2] === 0xbf, false);
    const bgm = JSON.parse(bgmBytes.toString("utf8"));
    const silenceDrops = bgm.segments.filter((s: { transition: string }) => s.transition === "silence_drop");
    assert.ok(silenceDrops.length >= 1, "Expected mandatory silence_drop on 'And the terrifying part?'");
  }

  const bgmWav = path.join(REMOTION_ROOT, "public", "audio", "spiderman_1127_short", "bgm_dynamic_master.wav");
  if (fs.existsSync(path.join(REMOTION_ROOT, "public", "audio", "spiderman_1127_short"))) {
    assert.ok(fs.existsSync(bgmWav) && fs.statSync(bgmWav).size > 500_000, "Missing bgm_dynamic_master.wav");
  }

  assert.ok(SPIDERMAN_1127_SFX_CUES.length >= 10, `Expected >= 10 SFX cues, got ${SPIDERMAN_1127_SFX_CUES.length}`);
  const maxVol = Math.max(...SPIDERMAN_1127_SFX_CUES.map((c) => c.volume));
  assert.ok(maxVol >= 0.34, `Expected hero SFX floor >= 0.34, got ${maxVol}`);
  assert.ok(maxVol <= 0.50, `Expected SFX hard cap <= 0.50, got ${maxVol}`);
  for (const cue of SPIDERMAN_1127_SFX_CUES) {
    assert.ok(cue.from >= 0 && cue.from < SPIDERMAN_1127_CTA_START, `SFX out of bounds: ${cue.label}`);
    assert.ok(cue.volume > 0 && cue.volume <= 0.50, `SFX volume out of bounds: ${cue.label}`);
    assert.ok(fs.existsSync(path.join(REMOTION_ROOT, "public", cue.file)), `Missing SFX file: ${cue.file}`);
  }
});

test("Root.tsx preserves every existing composition ID and registers SpiderMan1127VerticalShort", () => {
  const rootSrc = fs.readFileSync(path.join(REMOTION_ROOT, "src", "Root.tsx"), "utf8");
  for (const id of EXISTING_COMPOSITION_IDS) {
    assert.ok(rootSrc.includes(`id="${id}"`), `Missing preserved composition ID: ${id}`);
  }
  assert.ok(rootSrc.includes('id="SpiderMan1127VerticalShort"'));
  assert.ok(rootSrc.includes('id="SpiderMan1127CoverVertical"'));
  assert.ok(rootSrc.includes('id="SpiderMan1127Thumb16x9"'));
  assert.ok(rootSrc.includes('id="DoomsdayExplainedCoverVertical"'));
});

test("SpiderMan1127Thumb16x9 and SpiderMan1127CoverVertical satisfy pure-code SVG, <= 3 words, and zero watermark", () => {
  const thumbPath = path.join(SHORT_DIR, "SpiderMan1127Thumb.tsx");
  const src = fs.readFileSync(thumbPath, "utf8");
  assert.equal(/<\s*Img\b/i.test(src), false, "Forbidden <Img> tag in SpiderMan1127Thumb.tsx");
  assert.equal(/\.(png|jpg|jpeg|webp)\b/i.test(src), false, "Forbidden raster ref in SpiderMan1127Thumb.tsx");
  assert.equal(/Math\.random\s*\(/i.test(src), false, "Forbidden Math.random() in SpiderMan1127Thumb.tsx");
  assert.equal(/@keyframes/i.test(src), false, "Forbidden @keyframes in SpiderMan1127Thumb.tsx");
  assert.ok(src.includes("useId()"), "Expected useId() scoping for <defs> in SpiderMan1127Thumb.tsx");
  assert.equal(src.includes("SABLE EXPLAINS"), false, "Thumbnails must have zero watermarks");
  const words = `${SPIDERMAN_1127_THUMB_LINE1} ${SPIDERMAN_1127_THUMB_LINE2}`.trim().split(/\s+/);
  assert.ok(words.length <= 3, `Expected <= 3 words on thumbnail, got ${words.length}`);
  assert.ok(src.includes("NoirPlanetEarth"), "Expected NoirPlanetEarth reuse");
  assert.ok(src.includes("MetallicSpiderManCast"), "Expected MetallicSpiderManCast reuse");
  assert.ok(src.includes("StasisPodHero"), "Expected StasisPodHero reuse");
  assert.ok(src.includes("SpiderMan1127Thumb16x9"), "Expected 16:9 thumbnail export");
});
