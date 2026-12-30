import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  TSB_P1_DEFAULT_PROPS,
  calculateTsbMetadata,
} from "../compositions/ThreeStepsBehindPart1Short";
import { TSB_P2_DEFAULT_PROPS } from "../compositions/ThreeStepsBehindPart2Short";
import { threeStepsBehindPropsSchema } from "../explainer25d/puppets/threeStepsBehind/tsbTypes";

const REMOTION_ROOT =
  path.basename(process.cwd()) === "remotion-engine"
    ? process.cwd()
    : path.join(process.cwd(), "remotion-engine");
const REPO_ROOT = path.resolve(REMOTION_ROOT, "..");
const TSB_DIR = path.join(REMOTION_ROOT, "src/explainer25d/puppets/threeStepsBehind");

test("ThreeStepsBehind P1 & P2 default props pass schema, metadata & zero-BGM contract", async () => {
  const p1 = threeStepsBehindPropsSchema.parse(TSB_P1_DEFAULT_PROPS);
  const p2 = threeStepsBehindPropsSchema.parse(TSB_P2_DEFAULT_PROPS);
  assert.equal(p1.bgmEnabled, false);
  assert.equal(p2.bgmEnabled, false);
  assert.equal(p1.bgmVolume, 0);
  assert.equal(p2.bgmVolume, 0);
  assert.equal(p1.includeEndCard, false);
  assert.equal(p2.includeEndCard, false);
  assert.equal(p1.fadeInFrames, 0);
  assert.equal(p2.fadeInFrames, 0);

  const meta1 = await calculateTsbMetadata({ props: p1, defaultProps: p1, abortSignal: new AbortController().signal, compositionId: "ThreeStepsBehindPart1Short", isRendering: true });
  const meta2 = await calculateTsbMetadata({ props: p2, defaultProps: p2, abortSignal: new AbortController().signal, compositionId: "ThreeStepsBehindPart2Short", isRendering: true });
  assert.equal(meta1.width, 1080);
  assert.equal(meta1.height, 1920);
  assert.equal(meta1.fps, 30);
  assert.equal(meta1.durationInFrames, p1.totalFrames);
  assert.equal(meta2.durationInFrames, p2.totalFrames);
});

test("ThreeStepsBehind modules enforce pure-code SVG, useId(), Track 2 isolation & verticalLayoutSpec", () => {
  const files = [
    path.join(TSB_DIR, "tsbTypes.ts"),
    path.join(TSB_DIR, "tsbAtmosphere.tsx"),
    path.join(TSB_DIR, "tsbProps.tsx"),
    path.join(TSB_DIR, "tsbCharacters.tsx"),
    path.join(TSB_DIR, "tsbEnvironments.tsx"),
    path.join(TSB_DIR, "tsbScenesPart1.tsx"),
    path.join(TSB_DIR, "tsbScenesPart2.tsx"),
    path.join(REMOTION_ROOT, "src/compositions/ThreeStepsBehindPart1Short.tsx"),
    path.join(REMOTION_ROOT, "src/compositions/ThreeStepsBehindPart2Short.tsx"),
  ];
  for (const fp of files) {
    const raw = fs.readFileSync(fp, "utf8");
    const src = raw.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
    const name = path.basename(fp);
    assert.equal(/<Img\b/.test(src), false, `${name} must not use <Img>`);
    assert.equal(/Math\.random\s*\(/.test(src), false, `${name} must not use Math.random()`);
    assert.equal(/backdropFilter/.test(src), false, `${name} must not use backdropFilter`);
    assert.equal(/NoirAnatomyKit|NoirStage16x9|noirShotKit|NoirVisemeMouth/.test(src), false, `${name} must not import Track 1 Noir modules`);
  }
  const compSrc = fs.readFileSync(path.join(REMOTION_ROOT, "src/compositions/ThreeStepsBehindPart1Short.tsx"), "utf8");
  assert.equal(compSrc.includes("getCenteredCaptionContainerStyle"), true, "Must center captions via verticalLayoutSpec");
  assert.equal(compSrc.includes("PaperGrainOverlay"), true, "Must render cached PaperGrainOverlay");
  for (const svgFile of ["tsbAtmosphere.tsx", "tsbProps.tsx", "tsbCharacters.tsx", "tsbEnvironments.tsx"]) {
    const s = fs.readFileSync(path.join(TSB_DIR, svgFile), "utf8");
    assert.equal(s.includes("useId()"), true, `${svgFile} must scope defs via useId()`);
  }
  const rootSrc = fs.readFileSync(path.join(REMOTION_ROOT, "src/Root.tsx"), "utf8");
  assert.equal(rootSrc.includes('id="ThreeStepsBehindPart1Short"'), true, "Root.tsx must register Part 1");
  assert.equal(rootSrc.includes('id="ThreeStepsBehindPart2Short"'), true, "Root.tsx must register Part 2");
  assert.equal(rootSrc.includes('id="BroPriceVerticalShort"'), true, "Root.tsx must preserve BroPriceVerticalShort");
  assert.equal(rootSrc.includes('id="SecretWarsThanosVerticalShort"'), true, "Root.tsx must preserve SecretWarsThanosVerticalShort");
});

test("Synced TSB P1 & P2 props JSONs pass schema, contiguous shots, clean captions & disk assets", () => {
  for (const [part, jsonRel, minShots] of [
    ["p1", "output/three_steps_behind_p1/tsb_p1_props.json", 36],
    ["p2", "output/three_steps_behind_p2/tsb_p2_props.json", 40],
  ] as const) {
    const fullPath = path.join(REPO_ROOT, jsonRel);
    if (!fs.existsSync(fullPath)) continue;
    const raw = JSON.parse(fs.readFileSync(fullPath, "utf8"));
    const parsed = threeStepsBehindPropsSchema.parse(raw);
    assert.equal(parsed.part, part);
    assert.equal(parsed.bgmEnabled, false, `${part} must have bgmEnabled === false`);
    assert.ok(parsed.shots.length >= minShots, `${part} must have >= ${minShots} shots`);
    assert.equal(parsed.shots[0].startFrame, 0);
    for (let i = 1; i < parsed.shots.length; i++) {
      assert.equal(parsed.shots[i].startFrame, parsed.shots[i - 1].endFrame, `${part} gap/overlap at shot ${i}`);
    }
    assert.equal(parsed.shots[parsed.shots.length - 1].endFrame, parsed.totalFrames);

    // Caption hygiene & zero Whisper glitches
    const joinedCaps = parsed.captions.map((c) => c.text).join(" ");
    assert.equal(/AEROPICS|COMBINATION|TROFT|FINALLY I TEASED/i.test(joinedCaps), false, `${part} contains Whisper glitch: ${joinedCaps}`);
    for (const c of parsed.captions) {
      assert.ok(c.y >= 1320 && c.y <= 1410, `${part} caption Y out of band: ${c.y}`);
      assert.equal(/[.,!]$/.test(c.text), false, `${part} trailing punct on caption: ${c.text}`);
    }
    if (part === "p2") {
      assert.equal(joinedCaps.includes("EIGHT YEARS"), true, "P2 must include restored 'EIGHT YEARS'");
      assert.equal(joinedCaps.includes("DROPPED HER EARBUDS"), true, "P2 must fix 'TROFT' -> 'DROPPED'");
      assert.equal(joinedCaps.includes("GATE 6"), true, "P2 must normalize 'GATE 6'");
      assert.equal(joinedCaps.includes("8:24"), true, "P2 must display '8:24'");
      assert.equal(joinedCaps.includes("9:05"), true, "P2 must display '9:05'");
      assert.equal(joinedCaps.includes("8:58"), true, "P2 must display '8:58'");
    }

    // Verify VO & all SFX exist in remotion-engine/public/
    assert.equal(fs.existsSync(path.join(REMOTION_ROOT, "public", parsed.audioSrc)), true, `Missing ${parsed.audioSrc}`);
    for (const sfx of parsed.sfxCues) {
      assert.equal(fs.existsSync(path.join(REMOTION_ROOT, "public", sfx.src)), true, `Missing SFX ${sfx.src}`);
      assert.ok(sfx.volume <= 0.42, `SFX volume exceeds 0.42 cap: ${sfx.volume}`);
    }
  }
});
