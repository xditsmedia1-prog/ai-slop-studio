import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  ACTING_EXPRESSION_PRESETS,
  type ActingCue,
  type ActingExpression,
  computeComedicBeatPush,
  dampedSpringProgress,
  isContrastingExpressionFlip,
  mapActingToBrowExpression,
  mapActingToFaceExpression,
  resolveActingState,
} from "../explainer25d/puppets/puppetActing";
import {
  applyThumbsUpFaceClearance,
  type GestureType,
} from "../explainer25d/puppets/PuppetGestures";
import {
  SHORTS_SAFE_BOTTOM_Y,
  SHORTS_SAFE_RAIL_X,
  SHORTS_SAFE_TOP_Y,
  clampReactionCalloutBounds,
} from "../explainer25d/puppets/RoverGagPrimitives";

const resolveRepoRoot = (): string => {
  const candidates = [
    path.resolve(process.cwd(), ".."),
    process.cwd(),
  ];
  const hit = candidates.find((c) => fs.existsSync(path.join(c, "remotion-engine/src/Root.tsx")));
  assert.ok(hit, `Could not locate repo root from ${candidates.join(", ")}`);
  return hit;
};

const stripComments = (src: string): string =>
  src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");

test("resolveActingState is deterministic, NaN-free across f0..300, fires 3-frame blink bridge, and handles deadpanFreeze", () => {
  const expressions: ActingExpression[] = [
    "neutral",
    "smug",
    "worried",
    "stern",
    "confident",
    "shocked",
    "deadpan",
    "suspicious",
  ];
  assert.deepEqual(Object.keys(ACTING_EXPRESSION_PRESETS).sort(), [...expressions].sort());
  for (const expr of expressions) {
    assert.ok(typeof mapActingToBrowExpression(expr) === "string");
    assert.ok(typeof mapActingToFaceExpression(expr) === "string");
  }

  assert.equal(isContrastingExpressionFlip("smug", "shocked"), true);
  assert.equal(isContrastingExpressionFlip("confident", "worried"), true);
  assert.equal(isContrastingExpressionFlip("shocked", "deadpan"), true);
  assert.equal(isContrastingExpressionFlip("smug", "smug"), false);

  const cues: ActingCue[] = [
    { atFrame: 0, expression: "smug", gesture: "airQuotes", transitionFrames: 8 },
    { atFrame: 40, expression: "shocked", gesture: "openExplain", transitionFrames: 8 },
    { atFrame: 90, expression: "confident", gesture: "thumbsUpClear", transitionFrames: 8 },
    { atFrame: 130, expression: "worried", sweatDrop: true, gesture: "palmUpShrug", transitionFrames: 8 },
    { atFrame: 180, expression: "deadpan", deadpanFreeze: true, gesture: "facepalm", transitionFrames: 6 },
    { atFrame: 250, expression: "stern", gesture: "dramaticStop", transitionFrames: 7 },
  ];

  // Unsorted input must produce identical output and never mutate caller array.
  const reversed = [...cues].reverse();
  const snapFrame0 = reversed[0].atFrame;
  for (let f = 0; f <= 300; f++) {
    const a = resolveActingState(f, cues, 17);
    const b = resolveActingState(f, reversed, 17);
    assert.deepEqual(a, b, `Non-deterministic or order-sensitive result at frame ${f}`);

    for (const val of [
      a.transitionProgress,
      a.springProgress,
      a.gazeX,
      a.gazeY,
      a.pupilScale,
      a.squint,
      a.upperLidSquint,
      a.lowerLidSquint,
      a.browLift,
      a.browTiltLeftDeg,
      a.browTiltRightDeg,
      a.headTiltDeg,
      a.headBobY,
      a.shoulderLift,
      a.torsoLeanDeg,
      a.breathing,
      a.mouthOpen,
      a.mouthSkew,
      a.popScaleX,
      a.popScaleY,
    ]) {
      assert.ok(Number.isFinite(val), `Non-finite acting field at frame ${f}`);
    }
  }
  assert.equal(reversed[0].atFrame, snapFrame0);

  // Automatic 3-frame blink bridge on smug -> shocked flip at f40 (active strictly f40, f41, f42).
  assert.equal(resolveActingState(39, cues, 17).blinkBridgeActive, false);
  assert.equal(resolveActingState(40, cues, 17).blinkBridgeActive, true);
  assert.equal(resolveActingState(41, cues, 17).blinkBridgeActive, true);
  assert.equal(resolveActingState(42, cues, 17).blinkBridgeActive, true);
  assert.equal(resolveActingState(40, cues, 17).blink, true);
  assert.equal(resolveActingState(43, cues, 17).blinkBridgeActive, false);

  // Also fires on confident -> worried flip at f130.
  assert.equal(resolveActingState(130, cues, 17).blinkBridgeActive, true);
  assert.equal(resolveActingState(132, cues, 17).blinkBridgeActive, true);
  assert.equal(resolveActingState(133, cues, 17).blinkBridgeActive, false);

  // deadpanFreeze (f180..f249): freezes breathing, head-bob, torso, shoulders, and handMotionScale,
  // while keeping slow comedic eye-dart and a single delayed 3-frame blink alive.
  const gazeSamples = new Set<number>();
  let delayedBlinkFrames = 0;
  for (let f = 180; f < 245; f++) {
    const st = resolveActingState(f, cues, 17);
    assert.equal(st.deadpanFreeze, true);
    assert.equal(st.breathing, 0, `breathing must freeze at f${f}`);
    assert.equal(st.headBobY, 0, `headBobY must freeze at f${f}`);
    assert.equal(st.handMotionScale, 0, `handMotionScale must freeze at f${f}`);
    assert.equal(st.headTiltDeg, 0, `headTiltDeg must stay locked at f${f}`);
    assert.equal(st.torsoLeanDeg, 0, `torsoLeanDeg must stay locked at f${f}`);
    gazeSamples.add(st.gazeX);
    if (st.delayedFreezeBlinkActive) {
      delayedBlinkFrames++;
      assert.equal(st.blink, true);
    }
  }
  assert.ok(gazeSamples.size >= 2, "deadpanFreeze must keep comedic eye-dart alive");
  assert.equal(delayedBlinkFrames, 3, `Expected single 3-frame delayed blink, got ${delayedBlinkFrames}`);

  // Spring settles strictly to 0 and 1 endpoints.
  assert.equal(dampedSpringProgress(0), 0);
  assert.equal(dampedSpringProgress(1), 1);

  // Empty cues and NaN frame stay finite and safe.
  const empty = resolveActingState(Number.NaN, [], 3);
  assert.equal(empty.expression, "neutral");
  assert.ok(Number.isFinite(empty.gazeX) && Number.isFinite(empty.pupilScale));
});

test("computeComedicBeatPush clamps to 1.0 pre-trigger, rises monotonically, and settles smoothly", () => {
  // Pre-trigger exact 1.0 clamp
  assert.equal(computeComedicBeatPush(0, 30, 40, "awkwardCreep").scale, 1);
  assert.equal(computeComedicBeatPush(30, 30, 40, "awkwardCreep").scale, 1);
  assert.equal(computeComedicBeatPush(12, 30, 30, "punchlineSnap").scale, 1);
  assert.equal(computeComedicBeatPush(30, 30, 30, "punchlineSnap").scale, 1);

  // awkwardCreep: monotonic 1.0 -> 1.09
  let prevCreep = 1.0;
  for (let f = 30; f <= 75; f++) {
    const res = computeComedicBeatPush(f, 30, 40, "awkwardCreep");
    assert.ok(res.scale + 1e-6 >= prevCreep, `awkwardCreep regressed at f${f}: ${res.scale} < ${prevCreep}`);
    assert.ok(res.scale >= 1.0 && res.scale <= 1.0901);
    prevCreep = res.scale;
  }
  assert.ok(Math.abs(computeComedicBeatPush(70, 30, 40, "awkwardCreep").scale - 1.09) < 1e-4);

  // punchlineSnap: monotonic 5-frame pop 1.0 -> 1.13, then smooth damped settle >= 1.0
  let prevSnap = 1.0;
  for (let f = 30; f <= 35; f++) {
    const res = computeComedicBeatPush(f, 30, 30, "punchlineSnap");
    assert.ok(res.scale + 1e-6 >= prevSnap, `punchlineSnap pop regressed at f${f}`);
    prevSnap = res.scale;
  }
  assert.ok(Math.abs(computeComedicBeatPush(35, 30, 30, "punchlineSnap").scale - 1.13) < 1e-4);

  const settleStart = computeComedicBeatPush(35, 30, 30, "punchlineSnap").scale;
  const settleMid = computeComedicBeatPush(45, 30, 30, "punchlineSnap").scale;
  const settleEnd = computeComedicBeatPush(60, 30, 30, "punchlineSnap").scale;
  assert.ok(settleMid < settleStart && settleEnd <= settleMid + 1e-3);
  assert.ok(settleEnd >= 1.0 && settleEnd <= 1.09);
});

test("thumbsUpClear face-clearance guard and DeadpanReactionCallout safe-zone clamping prevent collisions", () => {
  const pushedRight = applyThumbsUpFaceClearance(
    { x: 30, y: -155 },
    { headCenter: { x: 0, y: -162 }, headRadius: 72, handRadius: 36, minMargin: 28, side: "right" }
  );
  assert.ok(
    Math.hypot(pushedRight.x - 0, pushedRight.y - -162) >= 72 + 36 + 27,
    `Right thumbsUpClear stayed too close to head: ${JSON.stringify(pushedRight)}`
  );
  assert.ok(pushedRight.x > 72);

  const pushedLeft = applyThumbsUpFaceClearance(
    { x: -18, y: -150 },
    { headCenter: { x: 0, y: -162 }, headRadius: 72, handRadius: 36, minMargin: 28, side: "left" }
  );
  assert.ok(pushedLeft.x < -72);

  // DeadpanReactionCallout clamps rightEdge <= 910, topEdge >= 200, bottomEdge <= 1280
  const clampedRight = clampReactionCalloutBounds(990, 80, 270, 104, "9x16");
  assert.ok(clampedRight.rightEdge <= SHORTS_SAFE_RAIL_X);
  assert.ok(clampedRight.topEdge >= SHORTS_SAFE_TOP_Y);
  const clampedBottom = clampReactionCalloutBounds(950, 1450, 270, 104, "9x16");
  assert.ok(clampedBottom.rightEdge <= SHORTS_SAFE_RAIL_X);
  assert.ok(clampedBottom.bottomEdge <= SHORTS_SAFE_BOTTOM_Y);

  const gestures: GestureType[] = [
    "point",
    "palmUpShrug",
    "airQuotes",
    "fingerWag",
    "chinRub",
    "facepalm",
    "thumbsUpClear",
    "propGrip",
    "openExplain",
    "dramaticStop",
  ];
  assert.equal(gestures.length, 10);
});

test("v2.2.0 modules obey pure-code SVG hygiene, zero Math.random, zero @keyframes, zero Noir coupling, and right-rail safety", () => {
  const repoRoot = resolveRepoRoot();
  const puppetsDir = path.join(repoRoot, "remotion-engine/src/explainer25d/puppets");
  const files = [
    "puppetActing.ts",
    "PuppetGestures.tsx",
    "RoverGagPrimitives.tsx",
    "RoverV22Showcase.tsx",
  ];

  for (const name of files) {
    const raw = fs.readFileSync(path.join(puppetsDir, name), "utf8");
    const src = stripComments(raw);
    assert.equal(/<Img\b|OffthreadVideo/.test(src), false, `${name} must not use external Img/OffthreadVideo`);
    assert.equal(/Math\.random\s*\(/.test(src), false, `${name} must not use Math.random()`);
    assert.equal(/@keyframes/i.test(src), false, `${name} must not use CSS @keyframes`);
    assert.equal(/backdropFilter/.test(src), false, `${name} must not use backdropFilter`);
    assert.equal(
      /NoirAnatomyKit|NoirStage16x9|NoirVisemeMouth|noirMotionV2|noirShotKit/.test(src),
      false,
      `${name} must stay strictly isolated from Track 1 Noir modules`
    );
    assert.equal(
      /<(filter|clipPath|linearGradient|radialGradient|pattern)[^>]*\sid="/.test(src),
      false,
      `${name} must scope SVG defs IDs via useId(), never static literal IDs`
    );
  }

  const gagSrc = fs.readFileSync(path.join(puppetsDir, "RoverGagPrimitives.tsx"), "utf8");
  assert.ok(gagSrc.includes("SHORTS_SAFE_RAIL_X = 910"), "RoverGagPrimitives must lock x <= 910 safe rail");
  assert.ok(gagSrc.includes("clampReactionCalloutBounds"), "DeadpanReactionCallout must clamp safe bounds");
});

test("SKILL.md v2.2.0 has exact SHA-256 byte-for-byte mirror parity and Root.tsx retains all prior IDs + RoverV22Showcase", () => {
  const repoRoot = resolveRepoRoot();
  const skillA = fs.readFileSync(path.join(repoRoot, ".agents/skills/flat-vector-puppet-studio/SKILL.md"));
  const skillB = fs.readFileSync(path.join(repoRoot, "skill/flat-vector-puppet-studio/SKILL.md"));

  const hashA = crypto.createHash("sha256").update(skillA).digest("hex");
  const hashB = crypto.createHash("sha256").update(skillB).digest("hex");
  assert.equal(hashA, hashB, `SKILL.md mirror mismatch: ${hashA} !== ${hashB}`);

  const skillText = skillA.toString("utf8");
  assert.match(skillText, /^version:\s*2\.(?:[2-9]|\d{2,})\.\d+/m, "SKILL.md must be at version >= 2.2.0");
  assert.ok(skillText.includes("puppetActing.ts"));
  assert.ok(skillText.includes("PuppetGestures.tsx"));
  assert.ok(skillText.includes("RoverGagPrimitives.tsx"));

  const rootSrc = fs.readFileSync(path.join(repoRoot, "remotion-engine/src/Root.tsx"), "utf8");
  for (const id of [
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
    "TobeyPart2VerticalShort",
    "TobeyPart2CoverVertical",
    "TobeyPart2Thumb16x9",
    "DoomChessSpiderVerticalShort",
    "DoomChessSpiderCoverVertical",
    "DoomChessSpiderThumb16x9",
    "RoverV22Showcase",
  ]) {
    assert.ok(rootSrc.includes(`id="${id}"`), `Root.tsx missing composition id="${id}"`);
  }
});
