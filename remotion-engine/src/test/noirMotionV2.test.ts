import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  NOIR_INK_CONTOUR,
  NOIR_PACING_RULES,
  NOIR_SAFE_ZONES,
  NOIR_SPRING_PRESETS,
  buildTaperedLimbPath,
  buildTaperedLimbWithShadow,
  computeDampedActingSpring,
  computeDepthPlaneOffset,
  computeFollowThroughLag,
  computeImpactShake,
  computeSnapPunch,
  type NoirSpringPresetName,
} from "../explainer25d/puppets/noirMotionV2";

const REMOTION_ROOT = fs.existsSync(path.resolve(process.cwd(), "src", "Root.tsx"))
  ? process.cwd()
  : path.resolve(process.cwd(), "remotion-engine");

const NOIR_MOTION_PATH = path.join(
  REMOTION_ROOT,
  "src",
  "explainer25d",
  "puppets",
  "noirMotionV2.tsx",
);

test("computeDampedActingSpring returns exact 0 before trigger, is deterministic, and settles near 1", () => {
  const fps = 30;
  const trigger = 24;

  assert.equal(computeDampedActingSpring(0, fps, trigger), 0);
  assert.equal(computeDampedActingSpring(23, fps, trigger, "eyelidSnap"), 0);
  assert.equal(computeDampedActingSpring(23.9, fps, trigger, "propSlam"), 0);

  const presets = Object.keys(NOIR_SPRING_PRESETS) as NoirSpringPresetName[];
  for (const preset of presets) {
    const a = computeDampedActingSpring(trigger + 8, fps, trigger, preset);
    const b = computeDampedActingSpring(trigger + 8, fps, trigger, preset);
    assert.equal(a, b, `Preset ${preset} must be deterministic`);
    assert.ok(a > 0, `Preset ${preset} should advance after trigger`);

    const settled = computeDampedActingSpring(trigger + 60, fps, trigger, preset);
    assert.ok(
      Math.abs(settled - 1) < 0.02,
      `Preset ${preset} should settle near 1 (got ${settled})`,
    );
  }

  const custom = computeDampedActingSpring(trigger + 45, fps, trigger, {
    damping: 16,
    stiffness: 240,
    mass: 0.8,
  });
  assert.ok(Math.abs(custom - 1) < 0.02);
});

test("computeFollowThroughLag strictly lags primary motion by lagFrames", () => {
  const fps = 30;
  const trigger = 30;
  const lagFrames = 3;

  for (let f = 0; f < trigger + lagFrames; f++) {
    assert.equal(
      computeFollowThroughLag(f, fps, trigger, lagFrames, "capeSettle"),
      0,
      `Follow-through must be 0 at frame ${f}`,
    );
  }

  const primaryAtLagStart = computeDampedActingSpring(trigger + lagFrames, fps, trigger, "capeSettle");
  const followAtLagStart = computeFollowThroughLag(trigger + lagFrames, fps, trigger, lagFrames, "capeSettle");
  assert.ok(primaryAtLagStart > followAtLagStart);

  const primary5 = computeDampedActingSpring(trigger + 5, fps, trigger, "capeSettle");
  const follow8 = computeFollowThroughLag(trigger + 8, fps, trigger, lagFrames, "capeSettle");
  assert.equal(follow8, primary5);
});

test("computeImpactShake is zero outside window, peaks at start, and decays monotonically", () => {
  const trigger = 50;
  const durationFrames = 5;

  assert.deepEqual(computeImpactShake(trigger - 1, trigger, { durationFrames }), {
    x: 0,
    y: 0,
    rotateDeg: 0,
  });
  assert.deepEqual(computeImpactShake(trigger + durationFrames, trigger, { durationFrames }), {
    x: 0,
    y: 0,
    rotateDeg: 0,
  });
  assert.deepEqual(computeImpactShake(trigger + 20, trigger, { durationFrames }), {
    x: 0,
    y: 0,
    rotateDeg: 0,
  });

  const magnitudes: number[] = [];
  for (let f = trigger; f < trigger + durationFrames; f++) {
    const offset = computeImpactShake(f, trigger, {
      intensityPx: 12,
      durationFrames,
      maxRotateDeg: 0.9,
    });
    const mag = Math.hypot(offset.x, offset.y);
    magnitudes.push(mag);
  }

  assert.ok(magnitudes[0] > 12, "Peak impact magnitude should occur at triggerFrame");
  for (let i = 1; i < magnitudes.length; i++) {
    assert.ok(
      magnitudes[i] < magnitudes[i - 1],
      `Magnitude should decay monotonically: frame ${i} (${magnitudes[i]}) >= frame ${i - 1} (${magnitudes[i - 1]})`,
    );
  }
});

test("computeSnapPunch stays 1.0 outside its window and hits peakScale on impact", () => {
  const trigger = 100;
  const durationFrames = 16;
  const hitFrames = 5;
  const peakScale = 1.14;

  const before = computeSnapPunch(trigger - 1, trigger, {
    peakScale,
    durationFrames,
    hitFrames,
  });
  assert.equal(before.scale, 1);
  assert.equal(before.active, false);

  const atHit = computeSnapPunch(trigger + hitFrames, trigger, {
    peakScale,
    durationFrames,
    hitFrames,
    panX: -14,
    panY: 8,
  });
  assert.equal(atHit.scale, peakScale);
  assert.equal(atHit.panX, -14);
  assert.equal(atHit.panY, 8);
  assert.equal(atHit.active, true);

  const late = computeSnapPunch(trigger + durationFrames - 1, trigger, {
    peakScale,
    durationFrames,
    hitFrames,
  });
  assert.ok(late.scale > 1 && late.scale < 1.03, `Expected near-settled scale, got ${late.scale}`);

  const after = computeSnapPunch(trigger + durationFrames, trigger, {
    peakScale,
    durationFrames,
    hitFrames,
  });
  assert.equal(after.scale, 1);
  assert.equal(after.active, false);
});

test("computeDepthPlaneOffset matches exact 0.45 / 0.75 / 1.0 / 1.30 parallax ratios", () => {
  const camX = 100;
  const camY = -40;

  const far = computeDepthPlaneOffset(camX, camY, "far");
  assert.equal(far.factor, 0.45);
  assert.equal(far.x, 45);
  assert.equal(far.y, -18);
  assert.ok(far.blurPx > 0);

  const mid = computeDepthPlaneOffset(camX, camY, "mid");
  assert.equal(mid.factor, 0.75);
  assert.equal(mid.x, 75);
  assert.equal(mid.y, -30);

  const hero = computeDepthPlaneOffset(camX, camY, "hero");
  assert.equal(hero.factor, 1.0);
  assert.equal(hero.x, 100);
  assert.equal(hero.y, -40);
  assert.equal(hero.blurPx, 0);
  assert.equal(hero.filter, undefined);

  const fg = computeDepthPlaneOffset(camX, camY, "foreground");
  assert.equal(fg.factor, 1.3);
  assert.equal(fg.x, 130);
  assert.equal(fg.y, -52);
  assert.ok(fg.blurPx > far.blurPx);
});

test("buildTaperedLimbPath returns a valid closed SVG path (M ... Z) with zero NaN values", () => {
  const d = buildTaperedLimbPath({ x: 120, y: 240 }, { x: 260, y: 390 }, 34, 18, 12);
  assert.ok(d.startsWith("M "), `Expected path starting with 'M ': ${d}`);
  assert.ok(d.endsWith(" Z"), `Expected closed path ending with ' Z': ${d}`);
  assert.equal(/NaN|Infinity/i.test(d), false, `Path contains non-finite numbers: ${d}`);

  const zeroLen = buildTaperedLimbPath({ x: 50, y: 50 }, { x: 50, y: 50 }, 24, 12);
  assert.ok(zeroLen.startsWith("M ") && zeroLen.endsWith(" Z"));
  assert.equal(/NaN|Infinity/i.test(zeroLen), false);

  const withShadow = buildTaperedLimbWithShadow({ x: 10, y: 20 }, { x: 90, y: 120 }, 28, 14, -8);
  assert.equal(withShadow.shadowInk, NOIR_INK_CONTOUR);
  assert.ok(withShadow.shadowD.startsWith("M ") && withShadow.shadowD.endsWith(" Z"));
  assert.equal(/NaN|Infinity/i.test(withShadow.shadowD), false);
});

test("NOIR_PACING_RULES and NOIR_SAFE_ZONES lock safe-zone boundaries", () => {
  assert.equal(Object.isFrozen(NOIR_PACING_RULES), true);
  assert.equal(Object.isFrozen(NOIR_SAFE_ZONES), true);

  assert.equal(NOIR_PACING_RULES.visualChangeMinSec, 2.5);
  assert.equal(NOIR_PACING_RULES.visualChangeMaxSec, 3.5);
  assert.equal(NOIR_PACING_RULES.postSpeechTailFrames, 12);
  assert.equal(NOIR_PACING_RULES.horizonClearancePx, 45);
  assert.ok(NOIR_PACING_RULES.rightRailMaxX <= 910);
  assert.ok(NOIR_SAFE_ZONES.rightRailMaxX <= 910);

  assert.ok(NOIR_PACING_RULES.captionYRange.min >= 1320);
  assert.ok(NOIR_PACING_RULES.captionYRange.max <= 1410);
  assert.ok(NOIR_SAFE_ZONES.captionYRange.min >= 1320);
  assert.ok(NOIR_SAFE_ZONES.captionYRange.max <= 1410);
  assert.ok(NOIR_SAFE_ZONES.minCoverSafeMargin.right >= 1080 - NOIR_SAFE_ZONES.rightRailMaxX);
});

test("noirMotionV2.tsx source has zero Img tags, zero Math.random, and deterministic feTurbulence stepping", () => {
  const src = fs.readFileSync(NOIR_MOTION_PATH, "utf8");
  assert.equal(/<\s*Img\b/i.test(src), false, "Forbidden <Img> tag in noirMotionV2.tsx");
  assert.equal(/\.(png|jpg|jpeg|webp)\b/i.test(src), false, "Forbidden external image ref");
  assert.equal(/Math\.random\s*\(/i.test(src), false, "Forbidden Math.random() in noirMotionV2.tsx");
  assert.equal(/@keyframes/i.test(src), false, "Forbidden CSS @keyframes in noirMotionV2.tsx");
  assert.ok(src.includes("feTurbulence"), "Expected SVG feTurbulence grain overlay");
  assert.ok(
    src.includes("Math.floor(activeFrame / NOIR_SAFE_ZONES.grainStepFrames)"),
    "Expected deterministic ~12fps boil step",
  );
});
