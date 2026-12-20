import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  computeAnticipationEnvelope,
  computeDynamicLightVector,
  computeSteppedFrame,
  getActiveViseme,
  mapWordToVisemes,
  solveTwoBoneIK,
  type TimedSpokenWord,
} from "../explainer25d/puppets/noirShotKit";

const REMOTION_ROOT = fs.existsSync(path.resolve(process.cwd(), "src", "Root.tsx"))
  ? process.cwd()
  : path.resolve(process.cwd(), "remotion-engine");

const NOIR_SHOT_KIT_PATH = path.join(
  REMOTION_ROOT,
  "src",
  "explainer25d",
  "puppets",
  "noirShotKit.tsx",
);

const NOIR_ANATOMY_KIT_PATH = path.join(
  REMOTION_ROOT,
  "src",
  "explainer25d",
  "puppets",
  "NoirAnatomyKit.tsx",
);

test("computeSteppedFrame posterizes acting frames onto 2s cleanly", () => {
  assert.equal(computeSteppedFrame(0), 0);
  assert.equal(computeSteppedFrame(1), 0);
  assert.equal(computeSteppedFrame(2), 2);
  assert.equal(computeSteppedFrame(3), 2);
  assert.equal(computeSteppedFrame(15, 2), 14);
  assert.equal(computeSteppedFrame(10, 3), 9);
  assert.equal(computeSteppedFrame(Number.NaN, 2), 0);
});

test("computeAnticipationEnvelope enforces 0 -> -pullback -> overshoot -> 1.0 bounds", () => {
  const trigger = 20;
  const opts = {
    anticipationFrames: 3,
    attackFrames: 4,
    settleFrames: 6,
    pullback: 0.25,
    overshoot: 0.15,
  };

  assert.equal(computeAnticipationEnvelope(trigger - 1, trigger, opts), 0);

  const windUp = computeAnticipationEnvelope(trigger + 2, trigger, opts);
  assert.ok(windUp < 0 && windUp >= -0.25, `Expected negative pullback, got ${windUp}`);

  const atPeak = computeAnticipationEnvelope(trigger + 7, trigger, opts);
  assert.ok(atPeak > 1 && atPeak <= 1.1501, `Expected overshoot > 1, got ${atPeak}`);

  const settling = computeAnticipationEnvelope(trigger + 10, trigger, opts);
  assert.ok(settling >= 1 && settling < atPeak, `Expected monotonic settle, got ${settling}`);

  const done = computeAnticipationEnvelope(trigger + 13, trigger, opts);
  assert.equal(done, 1);
  assert.equal(computeAnticipationEnvelope(trigger + 40, trigger, opts), 1);
});

test("solveTwoBoneIK maintains exact segment lengths, target reach, and NaN-safe clamping", () => {
  const shoulder = { x: 100, y: 200 };
  const target = { x: 220, y: 260 };
  const upperLen = 90;
  const lowerLen = 80;

  const ik = solveTwoBoneIK(shoulder, target, upperLen, lowerLen, 1);
  assert.equal(ik.clamped, false);

  const d1 = Math.hypot(ik.elbow.x - ik.shoulder.x, ik.elbow.y - ik.shoulder.y);
  const d2 = Math.hypot(ik.hand.x - ik.elbow.x, ik.hand.y - ik.elbow.y);
  assert.ok(Math.abs(d1 - upperLen) < 0.05, `Upper segment mismatch: ${d1}`);
  assert.ok(Math.abs(d2 - lowerLen) < 0.05, `Lower segment mismatch: ${d2}`);
  assert.ok(Math.hypot(ik.hand.x - target.x, ik.hand.y - target.y) < 0.05);

  const ikFlip = solveTwoBoneIK(shoulder, target, upperLen, lowerLen, -1);
  assert.notEqual(ikFlip.elbow.y, ik.elbow.y);

  // Over-extended target clamps gracefully with zero NaN
  const over = solveTwoBoneIK(shoulder, { x: 900, y: 200 }, upperLen, lowerLen, 1);
  assert.equal(over.clamped, true);
  assert.ok(Math.abs(Math.hypot(over.hand.x - shoulder.x, over.hand.y - shoulder.y) - (upperLen + lowerLen)) < 0.05);

  // Under-extended target clamps gracefully
  const under = solveTwoBoneIK(shoulder, { x: 101, y: 200 }, 90, 60, 1);
  assert.equal(under.clamped, true);
  assert.ok(Number.isFinite(under.elbow.x) && Number.isFinite(under.elbow.y));
  assert.ok(Math.abs(Math.hypot(under.hand.x - shoulder.x, under.hand.y - shoulder.y) - 30) < 0.05);

  // Non-finite input produces safe finite numbers
  const nanSafe = solveTwoBoneIK({ x: Number.NaN, y: Number.NaN }, { x: Number.POSITIVE_INFINITY, y: 0 }, 80, 70, 1);
  assert.ok(Number.isFinite(nanSafe.elbow.x) && Number.isFinite(nanSafe.hand.x));
});

test("mapWordToVisemes enforces >=2f min holds and getActiveViseme applies 1f lead + X rest", () => {
  const spans = mapWordToVisemes("Doomsday", 10, 26, 2);
  assert.ok(spans.length >= 2);
  assert.equal(spans[0].startFrame, 10);
  assert.equal(spans[spans.length - 1].endFrame, 26);

  for (const s of spans) {
    assert.ok(s.endFrame - s.startFrame >= 2, `Viseme hold shorter than 2f: ${JSON.stringify(s)}`);
  }

  const words: TimedSpokenWord[] = [
    { word: "boom", startFrame: 20, endFrame: 32 },
  ];
  assert.equal(getActiveViseme(words, 18, 1), "X");
  // With 1f audio lead, frame 19 looks up frame 20 -> active word onset
  const leadHit = getActiveViseme(words, 19, 1);
  assert.notEqual(leadHit, "X");
  assert.equal(leadHit, "A"); // "b" plosive onset
  assert.equal(getActiveViseme(words, 31, 1), "X");
});

test("computeDynamicLightVector switches rimSide cleanly across left, right, and top", () => {
  const left = computeDynamicLightVector({ x: 100, y: 900, tone: "cyan" }, 540, 900);
  assert.equal(left.rimSide, "left");
  assert.equal(left.accentHex, "#38E8FF");
  assert.ok(left.catchlightDx < 0);
  assert.ok(left.shadowSkewX > 0);

  const right = computeDynamicLightVector({ x: 980, y: 920, tone: "amber" }, 540, 920);
  assert.equal(right.rimSide, "right");
  assert.equal(right.accentHex, "#FFAE42");
  assert.ok(right.catchlightDx > 0);

  const top = computeDynamicLightVector({ x: 540, y: 120, tone: "emerald" }, 540, 960);
  assert.equal(top.rimSide, "top");
  assert.equal(top.accentHex, "#2EE59D");
  assert.ok(top.catchlightDy < 0);
});

test("noirShotKit.tsx and NoirAnatomyKit.tsx satisfy pure-code SVG and safety audits", () => {
  const shotSrc = fs.readFileSync(NOIR_SHOT_KIT_PATH, "utf8");
  const anatSrc = fs.readFileSync(NOIR_ANATOMY_KIT_PATH, "utf8");

  for (const [label, src] of [
    ["noirShotKit.tsx", shotSrc],
    ["NoirAnatomyKit.tsx", anatSrc],
  ] as const) {
    assert.equal(/<\s*Img\b/i.test(src), false, `Forbidden <Img> in ${label}`);
    assert.equal(/\.(png|jpg|jpeg|webp)\b/i.test(src), false, `Forbidden external image ref in ${label}`);
    assert.equal(/Math\.random\s*\(/i.test(src), false, `Forbidden Math.random() in ${label}`);
    assert.equal(/@keyframes/i.test(src), false, `Forbidden CSS @keyframes in ${label}`);
    assert.ok(src.includes("useId()"), `Expected useId() scoping in ${label}`);
  }

  // Verify NoirImpactFlash hard-clamps duration to <= 2 frames
  assert.ok(
    shotSrc.includes("Math.max(1, Math.min(2, Math.round(durationFrames)))"),
    "NoirImpactFlash must hard-clamp durationFrames to <= 2",
  );

  // Verify NoirComicStamp clamps to NOIR_SAFE_ZONES.rightRailMaxX (<= 910)
  assert.ok(
    shotSrc.includes("NOIR_SAFE_ZONES.rightRailMaxX"),
    "NoirComicStamp must clamp against NOIR_SAFE_ZONES.rightRailMaxX (<= 910)",
  );
  assert.ok(
    shotSrc.includes("Math.max(1200, safeFinite(startY, 1200))"),
    "NoirCaptionScrim must start at or below y=1200",
  );
});
