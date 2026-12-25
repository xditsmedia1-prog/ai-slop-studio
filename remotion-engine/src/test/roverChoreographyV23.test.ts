import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  FOREGROUND_SILHOUETTE_DEPTH,
  MIN_CAMERA_OVERSCAN_PX,
  type CameraChoreographyPreset,
  buildChoreographedCameraTrack,
  evaluateCameraBgBlur,
  evaluateCameraMotionSpan,
  evaluateCameraStreak,
  evaluateCameraTimeline,
} from "../explainer25d/puppets/cameraCraft";
import {
  computeDrawProgress,
  computeStandeeAngles,
} from "../explainer25d/puppets/DescriptionMotionKit";
import {
  type ActingCue,
  resolveActingState,
} from "../explainer25d/puppets/puppetActing";

const resolveRepoRoot = (): string => {
  const candidates = [path.resolve(process.cwd(), ".."), process.cwd()];
  const hit = candidates.find((c) => fs.existsSync(path.join(c, "remotion-engine/src/Root.tsx")));
  assert.ok(hit, `Could not locate repo root from ${candidates.join(", ")}`);
  return hit;
};

const stripComments = (src: string): string =>
  src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");

test("All 6 v2.3 camera choreography presets are deterministic, bounded, NaN-free, and maintain >= 2% motion", () => {
  assert.equal(FOREGROUND_SILHOUETTE_DEPTH, 1.35);
  assert.equal(MIN_CAMERA_OVERSCAN_PX, 160);

  const presets: CameraChoreographyPreset[] = [
    "wideEstablish",
    "reactionPunch2x",
    "whipPanToProp",
    "dutchShockSnap",
    "slowDreadCreep",
    "setHandoffSlide",
  ];

  for (const preset of presets) {
    const trackA = buildChoreographedCameraTrack([
      { preset, startFrame: 0, durationFrames: 60 },
    ]);
    const trackB = buildChoreographedCameraTrack([
      { preset, startFrame: 0, durationFrames: 60 },
    ]);

    assert.deepEqual(trackA, trackB, `${preset} must be deterministic`);
    assert.ok(trackA.overscanPx >= 160, `${preset} overscan must be >= 160px`);

    for (let f = 0; f <= 60; f++) {
      const cam = evaluateCameraTimeline(f, trackA.keyframes);
      assert.ok(Number.isFinite(cam.x), `${preset} non-finite x at f${f}`);
      assert.ok(Number.isFinite(cam.y), `${preset} non-finite y at f${f}`);
      assert.ok(Number.isFinite(cam.zoom) && cam.zoom >= 0.75 && cam.zoom <= 2.4, `${preset} bad zoom ${cam.zoom} at f${f}`);
      assert.ok(Number.isFinite(cam.rotate), `${preset} non-finite rotate at f${f}`);

      const blur = evaluateCameraBgBlur(f, trackA.bgBlurSchedule);
      assert.ok(Number.isFinite(blur) && blur >= 0 && blur <= 4);

      const streak = evaluateCameraStreak(f, trackA.motionStreakSchedule);
      assert.ok(Number.isFinite(streak.strength) && streak.strength >= 0 && streak.strength <= 1.2);
    }

    const span = evaluateCameraMotionSpan(trackA.keyframes, 1080, 1920);
    assert.ok(
      span.zoomDelta >= 0.02 || span.panDeltaNorm >= 0.02 || span.rotateDeltaDeg >= 2.0,
      `${preset} failed >= 2% motion invariant: ${JSON.stringify(span)}`
    );
  }

  // Verify reactionPunch2x clamps strictly inside [1.85, 2.15] and raises bgBlurPx.
  const punchLow = buildChoreographedCameraTrack([
    { preset: "reactionPunch2x", startFrame: 0, durationFrames: 40, targetZoom: 1.2 },
  ]);
  const punchHigh = buildChoreographedCameraTrack([
    { preset: "reactionPunch2x", startFrame: 0, durationFrames: 40, targetZoom: 3.5 },
  ]);
  assert.ok(Math.max(...punchLow.keyframes.map((k) => k.zoom)) >= 1.85);
  assert.ok(Math.max(...punchHigh.keyframes.map((k) => k.zoom)) <= 2.15);
  assert.ok(evaluateCameraBgBlur(15, punchLow.bgBlurSchedule) >= 2.0);

  // Verify dutchShockSnap hits ±4.5° at +5f and settles cleanly back to 0°.
  const dutch = buildChoreographedCameraTrack([
    { preset: "dutchShockSnap", startFrame: 10, durationFrames: 40, tiltSign: -1 },
  ]);
  const peakCam = evaluateCameraTimeline(15, dutch.keyframes);
  const endCam = evaluateCameraTimeline(50, dutch.keyframes);
  assert.ok(Math.abs(peakCam.rotate - -4.5) < 0.25, `Expected ~-4.5° tilt, got ${peakCam.rotate}`);
  assert.ok(Math.abs(endCam.rotate) < 0.2, `Expected roll settled near 0°, got ${endCam.rotate}`);

  // Verify slowDreadCreep climbs monotonically 1.0 -> 1.12.
  const creep = buildChoreographedCameraTrack([
    { preset: "slowDreadCreep", startFrame: 0, durationFrames: 60 },
  ]);
  let prevZ = 0;
  for (let f = 0; f <= 60; f++) {
    const z = evaluateCameraTimeline(f, creep.keyframes).zoom;
    assert.ok(z + 1e-4 >= prevZ, `slowDreadCreep regressed at f${f}: ${z} < ${prevZ}`);
    prevZ = z;
  }
  assert.ok(Math.abs(evaluateCameraTimeline(60, creep.keyframes).zoom - 1.12) < 0.01);
});

test("CardboardStandee3D angles settle cleanly to 0deg and SelfDrawingAnnotation dashoffset progresses 1 -> 0", () => {
  // popUpX hinge settles cleanly to 0deg
  const xStart = computeStandeeAngles(0, 10, 18, "popUpX", 84);
  const xMid = computeStandeeAngles(19, 10, 18, "popUpX", 84);
  const xEnd = computeStandeeAngles(30, 10, 18, "popUpX", 84);
  assert.equal(xStart.rotateXDeg, 84);
  assert.equal(xStart.rotateYDeg, 0);
  assert.ok(xMid.shadowOpacity > xStart.shadowOpacity);
  assert.equal(xEnd.rotateXDeg, 0);
  assert.equal(xEnd.settled, true);

  // flipY turn settles cleanly to 0deg
  const yStart = computeStandeeAngles(5, 10, 18, "flipY", -96);
  const yEnd = computeStandeeAngles(28, 10, 18, "flipY", -96);
  assert.equal(yStart.rotateYDeg, -96);
  assert.equal(yEnd.rotateYDeg, 0);
  assert.equal(yEnd.settled, true);

  // strokeDashoffset normalized progresses strictly 1 -> 0
  let prevOff = 1.0001;
  for (let f = 10; f <= 30; f++) {
    const st = computeDrawProgress(f, 10, 20);
    assert.ok(st.dashOffsetNormalized <= prevOff + 1e-5, `dashoffset rose at f${f}`);
    prevOff = st.dashOffsetNormalized;
  }
  assert.equal(computeDrawProgress(5, 10, 20).dashOffsetNormalized, 1);
  assert.equal(computeDrawProgress(30, 10, 20).dashOffsetNormalized, 0);
});

test("Full-body acting squashX * squashY stays volume-preserving, torsoLeanDeg clamps [-8, 8], and deadpanFreeze locks body", () => {
  const cues: ActingCue[] = [
    { atFrame: 0, expression: "confident", torsoLeanDeg: -14, gesture: "openExplain", transitionFrames: 8 },
    { atFrame: 30, expression: "shocked", torsoLeanDeg: 14, gesture: "dramaticStop", transitionFrames: 7 },
    { atFrame: 70, expression: "deadpan", deadpanFreeze: true, torsoLeanDeg: 6, gesture: "thumbsUpClear", transitionFrames: 5 },
  ];

  for (let f = 0; f <= 110; f++) {
    const st = resolveActingState(f, cues, 23);
    assert.ok(st.torsoLeanDeg >= -8 && st.torsoLeanDeg <= 8, `torsoLeanDeg out of [-8, 8] at f${f}: ${st.torsoLeanDeg}`);
    const vol = st.squashX * st.squashY;
    assert.ok(vol >= 0.99 && vol <= 1.01, `squash volume drift at f${f}: ${vol}`);
    assert.ok(Number.isFinite(st.bodyShiftX) && Number.isFinite(st.hipBounceY));
  }

  // Bounce fires visibly right after contrasting cue flip at f30.
  const bouncePeak = resolveActingState(32, cues, 23);
  assert.ok(Math.abs(bouncePeak.squashX - 1) > 0.01 || Math.abs(bouncePeak.hipBounceY) > 1.5);

  // deadpanFreeze strictly locks torsoLeanDeg, squash, shift, and hipBounce.
  for (let f = 70; f <= 105; f++) {
    const st = resolveActingState(f, cues, 23);
    assert.equal(st.torsoLeanDeg, 0, `torsoLeanDeg must lock to 0 at f${f}`);
    assert.equal(st.squashX, 1, `squashX must lock to 1 at f${f}`);
    assert.equal(st.squashY, 1, `squashY must lock to 1 at f${f}`);
    assert.equal(st.bodyShiftX, 0, `bodyShiftX must lock to 0 at f${f}`);
    assert.equal(st.hipBounceY, 0, `hipBounceY must lock to 0 at f${f}`);
  }
});

test("v2.3.0 files stay pure-code SVG, SKILL.md SHA-256 parity holds, and Root.tsx registers RoverV23MotionTest", () => {
  const repoRoot = resolveRepoRoot();
  const dir = path.join(repoRoot, "remotion-engine/src/explainer25d/puppets");
  const files = [
    "cameraCraft.ts",
    "VirtualCamera25D.tsx",
    "DescriptionMotionKit.tsx",
    "puppetActing.ts",
    "PuppetGestures.tsx",
    "RoverV23MotionTest.tsx",
  ];

  for (const name of files) {
    const src = stripComments(fs.readFileSync(path.join(dir, name), "utf8"));
    assert.equal(/<Img\b|OffthreadVideo/.test(src), false, `${name} must not use external Img/OffthreadVideo`);
    assert.equal(/Math\.random\s*\(/.test(src), false, `${name} must not use Math.random()`);
    assert.equal(/@keyframes/i.test(src), false, `${name} must not use CSS @keyframes`);
    assert.equal(/backdropFilter/.test(src), false, `${name} must not use backdropFilter`);
    assert.equal(
      /NoirAnatomyKit|NoirStage16x9|NoirVisemeMouth|noirMotionV2|noirShotKit/.test(src),
      false,
      `${name} must stay isolated from Track 1 Noir modules`
    );
  }

  const skillA = fs.readFileSync(path.join(repoRoot, ".agents/skills/flat-vector-puppet-studio/SKILL.md"));
  const skillB = fs.readFileSync(path.join(repoRoot, "skill/flat-vector-puppet-studio/SKILL.md"));
  const hashA = crypto.createHash("sha256").update(skillA).digest("hex");
  const hashB = crypto.createHash("sha256").update(skillB).digest("hex");
  assert.equal(hashA, hashB, `SKILL.md mirror mismatch: ${hashA} !== ${hashB}`);
  assert.match(skillA.toString("utf8"), /^version:\s*2\.(?:[3-9]|\d{2,})\.\d+/m, "SKILL.md must be at version >= 2.3.0");
  assert.ok(skillA.toString("utf8").includes("DescriptionMotionKit.tsx"));
  assert.ok(skillA.toString("utf8").includes("buildChoreographedCameraTrack"));

  const rootSrc = fs.readFileSync(path.join(repoRoot, "remotion-engine/src/Root.tsx"), "utf8");
  for (const id of [
    "MasterTalkingHead",
    "DoomsdayExplainedEssay",
    "DoomChessSpiderVerticalShort",
    "RoverV22Showcase",
    "RoverV23MotionTest",
  ]) {
    assert.ok(rootSrc.includes(`id="${id}"`), `Root.tsx missing composition id="${id}"`);
  }
});
