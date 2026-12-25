import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { computeBgmVolumeAtFrame } from "../compositions/secretWarsLong/BgmController";
import {
  LONG_FPS,
  LONG_HEIGHT,
  LONG_HORIZON_Y,
  LONG_WIDTH,
  SECRET_WARS_LONG_DEFAULT_PROPS,
  secretWarsLongPropsSchema,
} from "../compositions/secretWarsLong/types";

const resolveRepoRoot = (): string => {
  const candidates = [path.resolve(process.cwd(), ".."), process.cwd()];
  const hit = candidates.find((c) => fs.existsSync(path.join(c, "remotion-engine/src/Root.tsx")));
  assert.ok(hit, `Could not locate repo root from ${candidates.join(", ")}`);
  return hit;
};

const stripComments = (src: string): string =>
  src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");

test("SecretWarsRoverLong2026 default timeline has 10 contiguous acts, 40 blocks, all 10 color worlds & 9 silence drops", () => {
  assert.equal(LONG_WIDTH, 1920);
  assert.equal(LONG_HEIGHT, 1080);
  assert.equal(LONG_FPS, 30);
  assert.ok(LONG_HORIZON_Y >= 735 && LONG_HORIZON_Y <= 800);

  const parsed = secretWarsLongPropsSchema.parse(SECRET_WARS_LONG_DEFAULT_PROPS);
  assert.equal(parsed.acts.length, 10);
  assert.equal(parsed.blocks.length, 40);
  assert.equal(parsed.silenceDropWindows.length, 9);

  let aCursor = 0;
  for (let i = 0; i < parsed.acts.length; i++) {
    const a = parsed.acts[i];
    assert.equal(a.act, i);
    assert.equal(a.startFrame, aCursor, `Gap/overlap at act ${i}`);
    assert.ok(a.endFrame > a.startFrame);
    aCursor = a.endFrame;
  }
  assert.equal(aCursor, parsed.totalFrames);

  let bCursor = 0;
  const usedWorlds = new Set<string>();
  for (const b of parsed.blocks) {
    assert.equal(b.startFrame, bCursor, `Gap/overlap at block ${b.id}`);
    assert.ok(b.endFrame > b.startFrame);
    usedWorlds.add(b.world);
    bCursor = b.endFrame;
  }
  assert.equal(bCursor, parsed.totalFrames);

  const all10Worlds = [
    "ivory_abyss",
    "cosmic_creation",
    "battleworld_ivory",
    "shield_wall_cobalt",
    "castle_marble",
    "cellar_jade",
    "rebellion_amber",
    "crimson_clash",
    "latveria_sunrise",
    "mcu_blueprint",
  ];
  for (const w of all10Worlds) {
    assert.ok(usedWorlds.has(w), `Missing PuppetStage16x9 color world: ${w}`);
  }
});

test("BgmController volume math enforces 30f intro fade, <= 0.02 silence-drop ducking & end-screen fade to 0", () => {
  const tl = SECRET_WARS_LONG_DEFAULT_PROPS;
  const v0 = computeBgmVolumeAtFrame({
    frame: 0,
    mood: "mystery",
    totalFrames: tl.totalFrames,
    endScreenStartFrame: tl.endScreenStartFrame,
    baseVolume: tl.bgmVolume,
    acts: tl.acts,
    silenceDrops: tl.silenceDropWindows,
    allTracksEqual: true,
  });
  assert.equal(v0, 0, "Frame 0 must fade in from 0");

  const v30 = computeBgmVolumeAtFrame({
    frame: 30,
    mood: "mystery",
    totalFrames: tl.totalFrames,
    endScreenStartFrame: tl.endScreenStartFrame,
    baseVolume: tl.bgmVolume,
    acts: tl.acts,
    silenceDrops: tl.silenceDropWindows,
    allTracksEqual: true,
  });
  assert.ok(Math.abs(v30 - tl.bgmVolume) < 0.005, `Expected ~${tl.bgmVolume} at f30, got ${v30}`);

  // Every silenceDropWindow midpoint must duck strictly <= 0.02
  for (const d of tl.silenceDropWindows) {
    const mid = Math.round((d.startFrame + d.endFrame) * 0.5);
    const vMid = computeBgmVolumeAtFrame({
      frame: mid,
      mood: "mystery",
      totalFrames: tl.totalFrames,
      endScreenStartFrame: tl.endScreenStartFrame,
      baseVolume: tl.bgmVolume,
      acts: tl.acts,
      silenceDrops: tl.silenceDropWindows,
      allTracksEqual: true,
    });
    assert.ok(vMid <= 0.02, `Silence drop ${d.blockId} midpoint volume ${vMid} > 0.02`);
  }

  const vEnd = computeBgmVolumeAtFrame({
    frame: tl.totalFrames,
    mood: "hopeful",
    totalFrames: tl.totalFrames,
    endScreenStartFrame: tl.endScreenStartFrame,
    baseVolume: tl.bgmVolume,
    acts: tl.acts,
    silenceDrops: tl.silenceDropWindows,
    allTracksEqual: false,
  });
  assert.equal(vEnd, 0, "End frame must fade cleanly to 0");
});

test("Pure-code SVG isolation, zero burned-in captions & Root.tsx preservation for SecretWarsLong2026", () => {
  const repoRoot = resolveRepoRoot();
  const relFiles = [
    "remotion-engine/src/explainer25d/puppets/SecretWarsLongCastRigs.tsx",
    "remotion-engine/src/explainer25d/puppets/SecretWarsLongThumbs.tsx",
    "remotion-engine/src/compositions/secretWarsLong/types.ts",
    "remotion-engine/src/compositions/secretWarsLong/BgmController.tsx",
    "remotion-engine/src/compositions/secretWarsLong/Acts0To4.tsx",
    "remotion-engine/src/compositions/secretWarsLong/Acts5To9.tsx",
    "remotion-engine/src/compositions/secretWarsLong/SecretWarsRoverLong2026.tsx",
  ];

  for (const rel of relFiles) {
    const src = stripComments(fs.readFileSync(path.join(repoRoot, rel), "utf8"));
    assert.equal(/<Img\b|OffthreadVideo/.test(src), false, `${rel} must not use <Img>/OffthreadVideo`);
    assert.equal(/\.(png|jpg|jpeg|webp)\b/i.test(src), false, `${rel} must not reference raster images`);
    assert.equal(/Math\.random\s*\(/.test(src), false, `${rel} must not use Math.random()`);
    assert.equal(/@keyframes/i.test(src), false, `${rel} must not use CSS @keyframes`);
    assert.equal(/backdropFilter/.test(src), false, `${rel} must not use backdropFilter`);
    assert.equal(/KineticCaptionBar|captionChunkSchema/.test(src), false, `${rel} must not burn Shorts captions onto 16:9 essay`);
    assert.equal(/NoirAnatomyKit|NoirStage16x9|NoirVisemeMouth|noirMotionV2|noirShotKit/.test(src), false, `${rel} must stay isolated from Track 1 Noir`);
  }

  const rootSrc = fs.readFileSync(path.join(repoRoot, "remotion-engine/src/Root.tsx"), "utf8");
  for (const id of [
    "MasterTalkingHead",
    "DoomsdayExplainedEssay",
    "SecretWarsBurgerVerticalShort",
    "SecretWarsRoverLong2026",
    "SecretWarsLongThumbA",
    "SecretWarsLongThumbB",
    "SecretWarsLongThumbC",
  ]) {
    assert.ok(rootSrc.includes(`id="${id}"`), `Root.tsx missing id="${id}"`);
  }
});

test("Synced secret_wars_long_props.json, SRT & chapters (when present) are valid and BOM-free", () => {
  const repoRoot = resolveRepoRoot();
  const propsPath = path.join(repoRoot, "output/secret_wars_long_2026/secret_wars_long_props.json");
  if (!fs.existsSync(propsPath)) return;

  const raw = fs.readFileSync(propsPath);
  assert.equal(raw.subarray(0, 3).equals(Buffer.from([0xef, 0xbb, 0xbf])), false, "Props must be UTF-8 without BOM");
  const parsed = secretWarsLongPropsSchema.parse(JSON.parse(raw.toString("utf8")));
  assert.equal(parsed.bgmEnabled, true);
  assert.equal(parsed.acts.length, 10);
  assert.equal(parsed.blocks.length, 40);
  assert.equal(parsed.silenceDropWindows.length, 9);

  for (const cue of parsed.sfxCues) {
    assert.ok(cue.volume >= 0 && cue.volume <= 0.42);
    assert.ok(fs.existsSync(path.join(repoRoot, "remotion-engine/public", cue.src)), `Missing SFX: ${cue.src}`);
  }
  for (const src of Object.values(parsed.bgmTracks)) {
    if (src) assert.ok(fs.existsSync(path.join(repoRoot, "remotion-engine/public", src)), `Missing BGM: ${src}`);
  }

  const srtPath = path.join(repoRoot, "output/secret_wars_long_2026/secret_wars_long_en.srt");
  if (fs.existsSync(srtPath)) {
    const srtRaw = fs.readFileSync(srtPath);
    assert.equal(srtRaw.subarray(0, 3).equals(Buffer.from([0xef, 0xbb, 0xbf])), false, "SRT must be UTF-8 without BOM");
    assert.ok(srtRaw.toString("utf8").includes("-->"));
  }
});
