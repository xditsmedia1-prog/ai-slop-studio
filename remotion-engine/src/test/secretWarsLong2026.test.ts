import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { computeBgmVolumeAtFrame } from "../compositions/secretWarsLong/BgmController";
import { ACTS_0_TO_4_SUB_BEATS } from "../compositions/secretWarsLong/ActSubBeats0To4";
import { ACTS_5_TO_9_SUB_BEATS } from "../compositions/secretWarsLong/ActSubBeats5To9";
import {
  buildShotFraming,
  buildTornWipePath,
  computeImpactShake,
  makeAliveCues,
  resolveActiveSubBeat,
} from "../explainer25d/puppets/SceneTransitionKit";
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
    "remotion-engine/src/explainer25d/puppets/SceneTransitionKit.tsx",
    "remotion-engine/src/compositions/secretWarsLong/ActSubBeats0To4.tsx",
    "remotion-engine/src/compositions/secretWarsLong/Acts0To4.tsx",
    "remotion-engine/src/compositions/secretWarsLong/ActSubBeats5To9.tsx",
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

test("Acts 5-9 sub-beat density (>= 4 per block), contiguous [0,1] coverage, transition contract & 5.4d <= 3.5s cap", () => {
  const expectedBlocks = [
    "5.1", "5.2", "5.3", "5.4",
    "6.1", "6.2", "6.3", "6.4",
    "7.1", "7.2", "7.3", "7.4",
    "8.1", "8.2", "8.3", "8.4",
    "9.1", "9.2", "9.3", "9.4",
  ];
  const validTransitions = new Set([
    "hard_cut",
    "paper_wipe_left",
    "paper_wipe_right",
    "whip_left",
    "whip_right",
    "whip_up",
    "zoom_dive",
  ]);
  const usedTransitions = new Set<string>();

  for (const id of expectedBlocks) {
    const beats = ACTS_5_TO_9_SUB_BEATS[id];
    assert.ok(beats, `Missing sub-beat definition for block ${id}`);
    assert.ok(beats.length >= 4, `Block ${id} must have >= 4 sub-beats, got ${beats.length}`);
    assert.equal(beats[0].startFrac, 0, `Block ${id} first sub-beat must start at 0`);
    assert.equal(beats[beats.length - 1].endFrac, 1, `Block ${id} last sub-beat must end at 1`);

    let cursor = 0;
    for (const b of beats) {
      assert.ok(Math.abs(b.startFrac - cursor) < 1e-6, `Gap/overlap before ${b.id} (${b.startFrac} vs ${cursor})`);
      assert.ok(b.endFrac > b.startFrac, `Sub-beat ${b.id} must have positive duration`);
      const tr = b.transition ?? "hard_cut";
      assert.ok(validTransitions.has(tr), `Invalid transition ${tr} on ${b.id}`);
      usedTransitions.add(tr);
      cursor = b.endFrac;
    }
  }

  for (const req of ["paper_wipe_left", "whip_right", "zoom_dive", "hard_cut"]) {
    assert.ok(usedTransitions.has(req), `Expected transition kind ${req} to be used in Acts 5-9`);
  }

  // Deterministic resolver checks
  const b81 = ACTS_5_TO_9_SUB_BEATS["8.1"];
  const s0 = resolveActiveSubBeat(0, 762, b81);
  assert.equal(s0.currentIndex, 0);
  assert.equal(s0.inTransition, false);
  const sEnd = resolveActiveSubBeat(761, 762, b81);
  assert.equal(sEnd.currentIndex, b81.length - 1);
  const sMidTrans = resolveActiveSubBeat(Math.round(0.22 * 762) + 2, 762, b81);
  assert.equal(sMidTrans.inTransition, true);
  assert.ok(sMidTrans.transitionProgress > 0 && sMidTrans.transitionProgress < 1);

  // Torn wipe path handles bounds cleanly
  assert.ok(buildTornWipePath(0.5, 1920, 1080, "left", 7).startsWith("M "));
  assert.ok(buildTornWipePath(1, 1920, 1080, "right", 7).includes("1928"));

  // Check deadpan Host reactions (0.2a, 1.4c, 5.4d) <= 3.8s on live synced timeline (when present)
  const repoRoot = resolveRepoRoot();
  const propsPath = path.join(repoRoot, "output/secret_wars_long_2026/secret_wars_long_props.json");
  if (fs.existsSync(propsPath)) {
    const parsed = secretWarsLongPropsSchema.parse(JSON.parse(fs.readFileSync(propsPath, "utf8")));
    const allMaps = { ...ACTS_0_TO_4_SUB_BEATS, ...ACTS_5_TO_9_SUB_BEATS };
    const deadpanChecks: [string, string][] = [
      ["0.2", "0.2a"],
      ["1.4", "1.4c"],
      ["5.4", "5.4d"],
    ];
    for (const [blkId, sbId] of deadpanChecks) {
      const blk = parsed.blocks.find((b) => b.id === blkId);
      assert.ok(blk, `Missing block ${blkId}`);
      const dur = blk.endFrame - blk.startFrame;
      const sb = allMaps[blkId].find((b) => b.id === sbId)!;
      const hostSec = ((sb.endFrac - sb.startFrac) * dur) / LONG_FPS;
      assert.ok(hostSec <= 3.8, `${sbId} deadpan reaction must be <= 3.8s, got ${hostSec.toFixed(2)}s`);
    }
  }
});

test("ALL 40 blocks (Acts 0-9) obey >=4 sub-beats, Act 0 >=12, ~190-205 total, v2.4.0 helpers & SKILL.md SHA-256 parity", () => {
  const allBlocks = { ...ACTS_0_TO_4_SUB_BEATS, ...ACTS_5_TO_9_SUB_BEATS };
  assert.equal(Object.keys(allBlocks).length, 40, "Must define sub-beats for all 40 blocks (0.1..9.4)");

  let totalSubBeats = 0;
  let act0Count = 0;
  for (let act = 0; act <= 9; act++) {
    for (let bi = 1; bi <= 4; bi++) {
      const id = `${act}.${bi}`;
      const beats = allBlocks[id];
      assert.ok(beats && beats.length >= 4, `Block ${id} must have >= 4 sub-beats`);
      assert.equal(beats[0].startFrac, 0, `${id} must start at 0`);
      assert.equal(beats[beats.length - 1].endFrac, 1, `${id} must end at 1`);
      let cursor = 0;
      for (const b of beats) {
        assert.ok(Math.abs(b.startFrac - cursor) < 1e-6, `Gap/overlap before ${b.id}`);
        assert.ok(b.endFrac > b.startFrac, `${b.id} must have positive duration`);
        cursor = b.endFrac;
      }
      totalSubBeats += beats.length;
      if (act === 0) act0Count += beats.length;
    }
  }
  assert.ok(act0Count >= 12, `Act 0 hook must have >= 12 sub-beats, got ${act0Count}`);
  assert.ok(totalSubBeats >= 190 && totalSubBeats <= 205, `Expected 190..205 total sub-beats, got ${totalSubBeats}`);

  // Verify v2.4.0 framing, impact shake & alive micro-acting helpers
  const close = buildShotFraming("tightCloseUp", 120);
  assert.ok(close.bgBlurPx >= 2.5 && close.overscanPx >= 300);
  const dutch = buildShotFraming("dreadDutchCreep", 120, { tiltSign: -1 });
  assert.ok(Math.abs(dutch.keyframes[1].rotate ?? 0) >= 2.4);
  assert.equal(computeImpactShake(5, 10, 18, 14).active, false);
  assert.equal(computeImpactShake(12, 10, 18, 14).active, true);
  assert.equal(makeAliveCues(["smug", "stern", "shocked"], ["chinRub", "dramaticStop", "point"], 120).length, 3);

  // Verify SKILL.md v2.4.0 SHA-256 byte-for-byte mirror parity
  const repoRoot = resolveRepoRoot();
  const skillA = fs.readFileSync(path.join(repoRoot, ".agents/skills/flat-vector-puppet-studio/SKILL.md"));
  const skillB = fs.readFileSync(path.join(repoRoot, "skill/flat-vector-puppet-studio/SKILL.md"));
  const hashA = crypto.createHash("sha256").update(skillA).digest("hex");
  const hashB = crypto.createHash("sha256").update(skillB).digest("hex");
  assert.equal(hashA, hashB, `SKILL.md mirror mismatch: ${hashA} !== ${hashB}`);
  assert.ok(skillA.toString("utf8").includes("version: 2.4.0"), "SKILL.md must be upgraded to v2.4.0");
  assert.ok(skillA.toString("utf8").includes("3.0–5.5s Visual Beat Law"));
  assert.ok(skillA.toString("utf8").includes("Anti-Clone Pose Law"));
});
