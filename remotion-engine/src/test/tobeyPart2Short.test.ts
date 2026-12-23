import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  TOBEY_PART2_CAPTIONS,
  TOBEY_PART2_CTA_FRAMES,
  TOBEY_PART2_CTA_START,
  TOBEY_PART2_MAX_HOLD_FRAMES,
  TOBEY_PART2_RAW_WORDS,
  TOBEY_PART2_RIGHT_RAIL_MAX_X,
  TOBEY_PART2_SFX_CUES,
  TOBEY_PART2_SHOTS,
  TOBEY_PART2_STANDALONE_END,
  TOBEY_PART2_TOTAL_FRAMES,
  TOBEY_PART2_VISEME_SPANS,
  TOBEY_PART2_VO_FRAMES,
} from "../compositions/tobeyPart2Short/timelineData";
import { TOBEY_PART2_DEFAULT_PROPS } from "../compositions/tobeyPart2Short/TobeyPart2VerticalShort";
import {
  TOBEY_PART2_THUMB_LINE1,
  TOBEY_PART2_THUMB_LINE2,
} from "../compositions/tobeyPart2Short/TobeyPart2Thumb";

const REMOTION_ROOT = fs.existsSync(path.resolve(process.cwd(), "src", "Root.tsx"))
  ? process.cwd()
  : path.resolve(process.cwd(), "remotion-engine");
const REPO_ROOT = path.resolve(REMOTION_ROOT, "..");
const SHORT_DIR = path.join(REMOTION_ROOT, "src", "compositions", "tobeyPart2Short");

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
  "DoomsdayExplainedThumbGodEmperor",
  "DoomsdayExplainedCoverVertical",
  "SpiderMan1127VerticalShort",
  "SpiderMan1127CoverVertical",
  "SpiderMan1127Thumb16x9",
] as const;

const DANGLING_CHUNK_END_WORDS = new Set(["A", "AN", "THE", "OF", "TO", "IN", "ON", "FOR", "FROM", "ONTO"]);

function normalizeTokenForMatch(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function normalizeWordForSpokenParity(raw: string): string {
  const clean = normalizeTokenForMatch(raw);
  // Whisper spelled "Tobey" as "Toby" in the transcript
  return clean === "toby" ? "tobey" : clean;
}

test("tobeyPart2Short satisfies 100% pure-code SVG rules, zero strobes, useId() scoping, and v3 primitive reuse", () => {
  const files = [
    path.join(SHORT_DIR, "TobeyPart2Rigs.tsx"),
    path.join(SHORT_DIR, "TobeyPart2VerticalShort.tsx"),
    path.join(SHORT_DIR, "TobeyPart2Thumb.tsx"),
    path.join(SHORT_DIR, "timelineData.ts"),
  ];

  for (const fullPath of files) {
    const name = path.basename(fullPath);
    const src = fs.readFileSync(fullPath, "utf8");
    assert.equal(/<\s*Img\b/i.test(src), false, `Forbidden <Img> tag in ${name}`);
    assert.equal(/\.(png|jpg|jpeg|webp)\b/i.test(src), false, `Forbidden raster asset ref in ${name}`);
    assert.equal(/Math\.random\s*\(/i.test(src), false, `Forbidden Math.random() in ${name}`);
    assert.equal(/@keyframes/i.test(src), false, `Forbidden CSS @keyframes in ${name}`);
    assert.equal(/\b(?:frame|globalFrame|localFrame|f)\s*%\s*\d+/i.test(src), false, `Forbidden frame modulo strobe in ${name}`);
    if (src.includes("<defs>")) {
      assert.ok(src.includes("useId()"), `Expected useId() scoping for <defs> in ${name}`);
    }
  }

  const mainSrc = fs.readFileSync(path.join(SHORT_DIR, "TobeyPart2VerticalShort.tsx"), "utf8");
  assert.ok(mainSrc.includes("computeWhipCutTransform"), "Must reuse computeWhipCutTransform");
  assert.ok(mainSrc.includes("NoirKineticReadout"), "Must reuse NoirKineticReadout");
  assert.ok(mainSrc.includes("NoirPlanetEarth"), "Must reuse NoirPlanetEarth");
  assert.ok(mainSrc.includes("AmbientWorldFX"), "Must reuse AmbientWorldFX");
  assert.ok(mainSrc.includes("NoirComicSplitPanel"), "Must reuse NoirComicSplitPanel");
  assert.ok(mainSrc.includes("MetallicSpiderManCast"), "Must reuse MetallicSpiderManCast");
  assert.ok(mainSrc.includes("DoctorDoomCast"), "Must reuse DoctorDoomCast");
  assert.ok(mainSrc.includes("StasisPodHero"), "Must reuse StasisPodHero");
  assert.ok(mainSrc.includes("MechanicalWristRig"), "Must use bespoke MechanicalWristRig");
  assert.ok(mainSrc.includes("OrganicWristRig"), "Must use bespoke OrganicWristRig");
  assert.ok(mainSrc.includes("CurvedCrackedSpiderMask"), "Must use bespoke CurvedCrackedSpiderMask");
  assert.ok(mainSrc.includes("Pod01ObsidianChamber"), "Must use bespoke Pod01ObsidianChamber");
  assert.ok(mainSrc.includes("Part1RewindVHSOverlay"), "Must use Part1RewindVHSOverlay");
  assert.ok(mainSrc.includes("CrimsonClueBracket"), "Must use CrimsonClueBracket");
  // Zero corner stamps on 9:16 Shorts
  assert.equal(mainSrc.includes("NoirComicStamp"), false, "Shorts must have 0 corner stamps");
  // Default standalone Reels ending (includeEndCard: false, +12f tail)
  assert.equal(TOBEY_PART2_DEFAULT_PROPS.includeEndCard, false);
  assert.equal(TOBEY_PART2_STANDALONE_END, TOBEY_PART2_VO_FRAMES + 12);
  assert.equal(TOBEY_PART2_TOTAL_FRAMES, 1424);
  assert.equal(TOBEY_PART2_CTA_START, 1412);
  assert.equal(TOBEY_PART2_CTA_FRAMES, 150);
});

test("tobeyPart2Short timeline is contiguous, <= 2.8s holds, 1.5-2.6s avg cadence, >= 2% drift, and right-rail safe", () => {
  assert.ok(TOBEY_PART2_SHOTS.length >= 20, `Expected >= 20 cuts, got ${TOBEY_PART2_SHOTS.length}`);
  assert.equal(TOBEY_PART2_SHOTS[0].startFrame, 0);
  assert.equal(TOBEY_PART2_SHOTS[TOBEY_PART2_SHOTS.length - 1].endFrame, TOBEY_PART2_TOTAL_FRAMES);
  assert.ok(TOBEY_PART2_VISEME_SPANS.length >= 300, "Expected pre-baked viseme spans");

  for (let i = 0; i < TOBEY_PART2_SHOTS.length; i++) {
    const shot = TOBEY_PART2_SHOTS[i];
    assert.equal(shot.endFrame - shot.startFrame, shot.durationFrames, `Duration mismatch at ${shot.id}`);
    assert.ok(shot.durationFrames > 0, `Zero-length shot ${shot.id}`);
    assert.ok(
      shot.durationFrames <= TOBEY_PART2_MAX_HOLD_FRAMES,
      `Hold > 2.8s (84f) at ${shot.id}: ${shot.durationFrames}f`,
    );
    assert.ok(
      shot.focalX <= TOBEY_PART2_RIGHT_RAIL_MAX_X,
      `Right-rail violation at ${shot.id}: focalX=${shot.focalX}`,
    );
    const scaleDelta = Math.abs(shot.scaleTo - shot.scaleFrom);
    const panDist = Math.hypot(shot.panXTo - shot.panXFrom, shot.panYTo - shot.panYFrom);
    assert.ok(
      scaleDelta >= 0.02 || panDist >= 20,
      `Insufficient camera drift at ${shot.id}: scaleDelta=${scaleDelta.toFixed(3)}, panDist=${panDist.toFixed(1)}`,
    );
    if (i > 0) {
      assert.equal(shot.startFrame, TOBEY_PART2_SHOTS[i - 1].endFrame, `Gap/overlap at ${shot.id}`);
    }
  }

  const avgSec = TOBEY_PART2_TOTAL_FRAMES / 30 / TOBEY_PART2_SHOTS.length;
  assert.ok(avgSec >= 1.5 && avgSec <= 2.6, `Average cadence ${avgSec.toFixed(2)}s outside 1.5-2.6s`);
});

test("tobeyPart2Short captions preserve 100% of all 117 spoken words with zero orphan-word slop", () => {
  assert.equal(TOBEY_PART2_RAW_WORDS.length, 117);

  const rawNormalized = TOBEY_PART2_RAW_WORDS.map((w, idx, arr) => {
    const clean = normalizeWordForSpokenParity(w.word);
    // Whisper misheard "in as specimen" as "in a specimen" at word index 82
    if (clean === "a" && normalizeTokenForMatch(arr[idx + 1]?.word ?? "") === "specimen") {
      return "as";
    }
    return clean;
  }).join("");
  const capNormalized = TOBEY_PART2_CAPTIONS.flatMap((c) => c.words)
    .map((w) => normalizeWordForSpokenParity(w))
    .join("");
  assert.equal(capNormalized, rawNormalized, "Captions must preserve 100% of all 117 spoken words");

  assert.ok(capNormalized.includes("tobeymaguire"));
  assert.ok(capNormalized.includes("weeklybugle"));
  assert.ok(capNormalized.includes("inasspecimen02"));
  assert.ok(capNormalized.includes("pod01"));
  assert.ok(capNormalized.includes("part1"));

  for (let i = 0; i < TOBEY_PART2_CAPTIONS.length; i++) {
    const c = TOBEY_PART2_CAPTIONS[i];
    assert.ok(c.words.length >= 2 && c.words.length <= 4, `Chunk ${i} must have 2-4 words`);
    assert.ok(c.accentWordIndex >= 0 && c.accentWordIndex < c.words.length);
    assert.ok((c.y ?? 1360) >= 1320 && (c.y ?? 1360) <= 1410, `Caption ${i} y outside 1320..1410`);
    const lastWord = c.words[c.words.length - 1];
    assert.equal(
      DANGLING_CHUNK_END_WORDS.has(lastWord.replace(/[?!]/g, "")),
      false,
      `Orphan/dangling word '${lastWord}' at end of caption chunk ${i}: ${c.words.join(" ")}`,
    );
    for (const w of c.words) {
      assert.equal(/,$/.test(w), false, `Trailing comma found in caption word: ${w}`);
      if (w !== "DR.") {
        assert.equal(/\.$/.test(w), false, `Trailing period found in caption word: ${w}`);
      }
    }
    if (i > 0) {
      assert.ok(c.startFrame >= TOBEY_PART2_CAPTIONS[i - 1].endFrame, `Overlapping caption at index ${i}`);
    }
  }
});

test("tobeyPart2Short audio energy, dual silence_drop BGM timeline, and SFX cues meet v3.0 mix contract", () => {
  const trackedEnergyPath = path.join(REMOTION_ROOT, "src", "explainer25d", "tobeyPart2ShortAudioEnergy.json");
  const energyBytes = fs.readFileSync(trackedEnergyPath);
  assert.equal(energyBytes[0] === 0xef && energyBytes[1] === 0xbb && energyBytes[2] === 0xbf, false);
  const energy = JSON.parse(energyBytes.toString("utf8"));
  assert.equal(energy.totalFrames, TOBEY_PART2_TOTAL_FRAMES);
  assert.equal(energy.rms.length, TOBEY_PART2_TOTAL_FRAMES);

  const bgmPath = path.join(REPO_ROOT, "output", "tobey_part2_short", "bgm_timeline.json");
  if (fs.existsSync(bgmPath)) {
    const bgmBytes = fs.readFileSync(bgmPath);
    assert.equal(bgmBytes[0] === 0xef && bgmBytes[1] === 0xbb && bgmBytes[2] === 0xbf, false);
    const bgm = JSON.parse(bgmBytes.toString("utf8"));
    const silenceDrops = bgm.segments.filter((s: { transition: string }) => s.transition === "silence_drop");
    assert.ok(silenceDrops.length >= 2, `Expected >= 2 silence_drop beats, got ${silenceDrops.length}`);
  }

  const bgmWav = path.join(REMOTION_ROOT, "public", "audio", "tobey_part2_short", "bgm_dynamic_master.wav");
  if (fs.existsSync(path.join(REMOTION_ROOT, "public", "audio", "tobey_part2_short"))) {
    assert.ok(fs.existsSync(bgmWav) && fs.statSync(bgmWav).size > 1_000_000, "Missing bgm_dynamic_master.wav");
  }

  assert.ok(TOBEY_PART2_SFX_CUES.length >= 12, `Expected >= 12 SFX cues, got ${TOBEY_PART2_SFX_CUES.length}`);
  const maxVol = Math.max(...TOBEY_PART2_SFX_CUES.map((c) => c.volume));
  assert.ok(maxVol >= 0.34, `Expected hero SFX floor >= 0.34, got ${maxVol}`);
  assert.ok(maxVol <= 0.50, `Expected SFX hard cap <= 0.50, got ${maxVol}`);
  for (const cue of TOBEY_PART2_SFX_CUES) {
    assert.ok(cue.from >= 0 && cue.from < TOBEY_PART2_VO_FRAMES, `SFX out of bounds: ${cue.label}`);
    assert.ok(cue.volume > 0 && cue.volume <= 0.50, `SFX volume out of bounds: ${cue.label}`);
    assert.ok(fs.existsSync(path.join(REMOTION_ROOT, "public", cue.file)), `Missing SFX file: ${cue.file}`);
  }
});

test("Root.tsx preserves every existing composition ID and registers TobeyPart2 compositions", () => {
  const rootSrc = fs.readFileSync(path.join(REMOTION_ROOT, "src", "Root.tsx"), "utf8");
  for (const id of EXISTING_COMPOSITION_IDS) {
    assert.ok(rootSrc.includes(`id="${id}"`), `Missing preserved composition ID: ${id}`);
  }
  assert.ok(rootSrc.includes('id="TobeyPart2VerticalShort"'));
  assert.ok(rootSrc.includes('id="TobeyPart2CoverVertical"'));
  assert.ok(rootSrc.includes('id="TobeyPart2Thumb16x9"'));
});

test("TobeyPart2 dual covers satisfy <= 3 words, zero watermark, zero sunburst, and IG safe headline y >= 460", () => {
  const thumbPath = path.join(SHORT_DIR, "TobeyPart2Thumb.tsx");
  const src = fs.readFileSync(thumbPath, "utf8");
  assert.equal(/<\s*Img\b/i.test(src), false, "Forbidden <Img> tag in TobeyPart2Thumb.tsx");
  assert.equal(/\.(png|jpg|jpeg|webp)\b/i.test(src), false, "Forbidden raster ref in TobeyPart2Thumb.tsx");
  assert.equal(/Math\.random\s*\(/i.test(src), false, "Forbidden Math.random() in TobeyPart2Thumb.tsx");
  assert.equal(/@keyframes/i.test(src), false, "Forbidden @keyframes in TobeyPart2Thumb.tsx");
  assert.ok(src.includes("useId()"), "Expected useId() scoping for <defs> in TobeyPart2Thumb.tsx");
  assert.equal(src.includes("SABLE EXPLAINS"), false, "Thumbnails must have zero watermarks");
  assert.equal(src.includes("RadialSunburstRays"), false, "Must not use flat sunburst stripes");

  const words = `${TOBEY_PART2_THUMB_LINE1} ${TOBEY_PART2_THUMB_LINE2}`.trim().split(/\s+/);
  assert.ok(words.length <= 3, `Expected <= 3 words on thumbnail, got ${words.length}`);

  // Verify 9:16 headline transform y >= 460 for universal Instagram 3:4 / 4:5 crop safety
  const vertSection = src.split("export const TobeyPart2Thumb16x9")[0];
  const m = vertSection.match(/transform="translate\(540\s+(\d+(?:\.\d+)?)\)/);
  assert.ok(m, "Expected 9:16 headline translate(540 y) transform");
  const headlineY = Number(m[1]);
  assert.ok(headlineY >= 460 && headlineY <= 560, `9:16 headline y=${headlineY} outside safe 460..560`);
});
