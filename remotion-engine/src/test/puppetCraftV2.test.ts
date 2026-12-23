import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  ANUBIS_VERTICAL_DEFAULT_PROPS,
  anubisVerticalShortSchema,
  computeAnubisTimeline,
} from "../compositions/AnubisVerticalShort";
import {
  AE_CAMERA_BEZIERS,
  AE_CAMERA_EASINGS,
  PARALLAX_DEPTH_FACTORS,
  computeParallaxPlaneTransform,
  evaluateCameraMotionSpan,
  evaluateCameraTimeline,
  worldPointToCameraOffset,
  type CameraEasingName,
  type CameraKeyframe,
} from "../explainer25d/puppets/cameraCraft";
import {
  PASTEL_CRAFT_PALETTES,
  buildCurvedMarkerArrowPath,
  buildDeckledRectPath,
  buildImperfectCirclePath,
  type PastelCraftPaletteId,
} from "../explainer25d/puppets/PaperCraftPrimitives";
import {
  ACTING_POSE_PRESETS,
  WARM_INK,
  buildCartoonMouthPath,
  buildExpressiveBrowPath,
  buildFaceExpressionMouthSpec,
  buildWedgeBrowPath,
  computeShotCamera,
  expressionPopScale,
  getActingPoseSpec,
  getFaceExpressionSpec,
  isBlinking,
  popOvershoot,
  type ActingPose,
  type FaceExpression,
} from "../explainer25d/puppets/puppetCraft";

const resolvePuppetsDir = (): string => {
  const candidates = [
    path.resolve(process.cwd(), "src/explainer25d/puppets"),
    path.resolve(process.cwd(), "remotion-engine/src/explainer25d/puppets"),
  ];
  const hit = candidates.find((c) => fs.existsSync(c));
  assert.ok(hit, `Could not locate puppets directory in ${candidates.join(", ")}`);
  return hit;
};

test("AE_CAMERA_EASINGS are bounded in [0, 1], pinned at endpoints, and monotonically non-decreasing", () => {
  const names: CameraEasingName[] = [
    "aeEaseInOut",
    "aeSnapZoom",
    "aeSmoothGlide",
    "aeMatchDive",
    "aeMicroSettle",
  ];
  assert.deepEqual(Object.keys(AE_CAMERA_EASINGS).sort(), [...names].sort());
  assert.deepEqual(Object.keys(AE_CAMERA_BEZIERS).sort(), [...names].sort());

  for (const name of names) {
    const fn = AE_CAMERA_EASINGS[name];
    assert.ok(Math.abs(fn(0)) < 1e-4, `${name}(0) expected 0, got ${fn(0)}`);
    assert.ok(Math.abs(fn(1) - 1) < 1e-4, `${name}(1) expected 1, got ${fn(1)}`);

    let prev = -1e-6;
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const y = fn(t);
      assert.ok(y >= -1e-4 && y <= 1.0001, `${name}(${t}) out of [0,1]: ${y}`);
      assert.ok(y + 1e-5 >= prev, `${name} regressed at t=${t}: ${y} < ${prev}`);
      prev = y;
    }
  }

  // Snap zoom launches much faster than match dive (early acceleration vs late whip).
  assert.ok(
    AE_CAMERA_EASINGS.aeSnapZoom(0.25) > AE_CAMERA_EASINGS.aeMatchDive(0.25) + 0.35,
    "aeSnapZoom should lead aeMatchDive strongly at t=0.25"
  );
});

test("evaluateCameraTimeline handles empty, single, unsorted, duplicate-frame, clamping, and drift cases", () => {
  const identity = evaluateCameraTimeline(42, []);
  assert.equal(identity.x, 0);
  assert.equal(identity.y, 0);
  assert.equal(identity.zoom, 1);
  assert.equal(identity.rotate, 0);

  const single = evaluateCameraTimeline(999, [{ frame: 10, x: 50, y: -20, zoom: 1.4, rotate: 2 }]);
  assert.equal(single.x, 50);
  assert.equal(single.y, -20);
  assert.equal(single.zoom, 1.4);
  assert.equal(single.rotate, 2);

  // Unsorted input must not be mutated and must sort properly.
  const kfs: CameraKeyframe[] = [
    { frame: 90, x: 200, y: -120, zoom: 2.2, rotate: -3, easing: "aeMatchDive" },
    { frame: 0, x: 0, y: 0, zoom: 1.0, rotate: 0 },
    { frame: 45, x: -80, y: 60, zoom: 1.5, rotate: 1.5, easing: "aeSnapZoom" },
  ];
  const snapshotFirst = kfs[0].frame;
  const atStart = evaluateCameraTimeline(-10, kfs);
  const atMid = evaluateCameraTimeline(45, kfs);
  const atEnd = evaluateCameraTimeline(120, kfs);
  assert.equal(kfs[0].frame, snapshotFirst, "evaluateCameraTimeline must not mutate input array");
  assert.equal(atStart.zoom, 1.0);
  assert.equal(atMid.x, -80);
  assert.equal(atMid.y, 60);
  assert.equal(atMid.zoom, 1.5);
  assert.equal(atEnd.x, 200);
  assert.equal(atEnd.zoom, 2.2);

  // Duplicate frames avoid NaN / division by zero.
  const dup = evaluateCameraTimeline(20, [
    { frame: 20, x: 10, y: 10, zoom: 1.2 },
    { frame: 20, x: 30, y: 40, zoom: 1.8 },
  ]);
  assert.ok(Number.isFinite(dup.x) && Number.isFinite(dup.zoom));

  // Zoom clamping rejects negative/zero values and extreme outliers.
  const clamped = evaluateCameraTimeline(
    50,
    [
      { frame: 0, x: 0, y: 0, zoom: -2 },
      { frame: 100, x: 0, y: 0, zoom: 99 },
    ],
    { clampMinZoom: 0.4, clampMaxZoom: 6 }
  );
  assert.ok(clamped.zoom >= 0.4 && clamped.zoom <= 6);

  // Drift adds subtle living motion without breaking finiteness.
  const d0 = evaluateCameraTimeline(0, [{ frame: 0, x: 0, y: 0, zoom: 1 }], {
    drift: { ampX: 4, ampY: 3, ampZoom: 0.005, ampRotate: 0.1 },
  });
  const d25 = evaluateCameraTimeline(25, [{ frame: 0, x: 0, y: 0, zoom: 1 }], {
    drift: { ampX: 4, ampY: 3, ampZoom: 0.005, ampRotate: 0.1 },
  });
  assert.ok(Math.abs(d25.x - d0.x) > 0.2 || Math.abs(d25.y - d0.y) > 0.2);

  // World-to-camera offset helper and motion span utility.
  const centerOff = worldPointToCameraOffset(540, 960, 1080, 1920);
  assert.deepEqual(centerOff, { x: 0, y: 0 });
  const span = evaluateCameraMotionSpan(kfs, 1080, 1920);
  assert.ok(span.zoomDelta > 1.0);
  assert.ok(span.panDeltaNorm > 0.1);
  assert.ok(span.rotateDeltaDeg >= 4);
});

test("computeParallaxPlaneTransform separates bg/mid/hero/fg cleanly on zoom-in, zoom-out, and pan", () => {
  assert.deepEqual(PARALLAX_DEPTH_FACTORS, { bg: 0.55, mid: 0.85, hero: 1.0, fg: 1.25 });

  // Zoom-in test
  const zoomInCam = { x: 200, y: -140, zoom: 2.2, rotate: 2 };
  const bgIn = computeParallaxPlaneTransform(zoomInCam, "bg");
  const midIn = computeParallaxPlaneTransform(zoomInCam, "mid");
  const heroIn = computeParallaxPlaneTransform(zoomInCam, "hero");
  const fgIn = computeParallaxPlaneTransform(zoomInCam, "fg");

  assert.ok(bgIn.scale < midIn.scale && midIn.scale < heroIn.scale && heroIn.scale < fgIn.scale);
  assert.ok(Math.abs(bgIn.translateX) < Math.abs(midIn.translateX));
  assert.ok(Math.abs(midIn.translateX) < Math.abs(heroIn.translateX));
  assert.ok(Math.abs(heroIn.translateX) < Math.abs(fgIn.translateX));
  assert.equal(heroIn.scale, 2.2);
  assert.equal(heroIn.translateX, -200);
  assert.equal(heroIn.translateY, 140);

  // Zoom-out test: bg shrinks slower than hero so depth remains coherent.
  const zoomOutCam = { x: 0, y: 0, zoom: 0.6, rotate: 0 };
  const bgOut = computeParallaxPlaneTransform(zoomOutCam, "bg");
  const heroOut = computeParallaxPlaneTransform(zoomOutCam, "hero");
  const fgOut = computeParallaxPlaneTransform(zoomOutCam, "fg");
  assert.ok(bgOut.scale > heroOut.scale && heroOut.scale > fgOut.scale);
});

test("PASTEL_CRAFT_PALETTES defines all 7 harmonized matte pastel worlds with valid hex tokens", () => {
  const requiredIds: PastelCraftPaletteId[] = [
    "sage_chess",
    "twilight_rooftop",
    "terracotta_street",
    "sunset_bar",
    "slate_battleworld",
    "velvet_hivemind",
    "parchment_book",
  ];
  assert.deepEqual(Object.keys(PASTEL_CRAFT_PALETTES).sort(), [...requiredIds].sort());

  const hexRe = /^#[0-9A-Fa-f]{6}$/;
  const colorKeys = [
    "skyTop",
    "skyBottom",
    "mid",
    "midAccent",
    "floor",
    "floorAccent",
    "ink",
    "paperRim",
    "accent",
    "accentSecondary",
    "shadowColor",
    "highlight",
    "vignetteColor",
  ] as const;

  for (const id of requiredIds) {
    const pal = PASTEL_CRAFT_PALETTES[id];
    assert.equal(pal.id, id);
    assert.ok(pal.label.length >= 6);
    assert.ok(
      pal.grainOpacity >= 0.06 && pal.grainOpacity <= 0.1,
      `${id} grainOpacity=${pal.grainOpacity} outside [0.06, 0.10]`
    );
    assert.ok(pal.vignetteOpacity > 0 && pal.vignetteOpacity <= 0.6);

    for (const key of colorKeys) {
      const val = pal[key];
      assert.match(val, hexRe, `${id}.${key} invalid hex: ${val}`);
      assert.notEqual(val.toLowerCase(), "#000000", `${id}.${key} must not use pure black`);
      assert.notEqual(val.toLowerCase(), "#00ff00", `${id}.${key} must not use neon green`);
    }
  }
});

test("PaperCraftPrimitives procedural geometry helpers are deterministic and valid SVG paths", () => {
  const cardA = buildDeckledRectPath(-100, -80, 200, 160, 5);
  const cardB = buildDeckledRectPath(-100, -80, 200, 160, 5);
  const cardC = buildDeckledRectPath(-100, -80, 200, 160, 19);
  assert.equal(cardA, cardB);
  assert.notEqual(cardA, cardC);
  assert.ok(cardA.startsWith("M ") && cardA.endsWith(" Z"));

  const circA = buildImperfectCirclePath(200, 300, 80, 65, 3);
  const circB = buildImperfectCirclePath(200, 300, 80, 65, 3);
  assert.equal(circA, circB);
  assert.ok(circA.startsWith("M ") && circA.includes(" Q "));

  const arrow = buildCurvedMarkerArrowPath(120, 420, 340, 210, 42, 24);
  assert.ok(arrow.shaft.startsWith("M ") && arrow.shaft.includes(" Q "));
  assert.ok(arrow.head.startsWith("M ") && arrow.head.includes(" L "));
  assert.ok(arrow.shaftLength > 200);
  assert.ok(arrow.headLength > 30);
});

test("v2.0 modules enforce useId() scoping, zero f % N strobes, zero external media, and zero backdropFilter", () => {
  const dir = resolvePuppetsDir();
  const files = ["cameraCraft.ts", "VirtualCamera25D.tsx", "PaperCraftPrimitives.tsx"];

  for (const name of files) {
    const src = fs.readFileSync(path.join(dir, name), "utf8");
    assert.equal(/\b(frame|f)\s*%/.test(src), false, `${name} must not contain f % N strobe math`);
    assert.equal(/Math\.random\s*\(/.test(src), false, `${name} must be 100% deterministic (no Math.random)`);
    assert.equal(/<Img\b|OffthreadVideo/.test(src), false, `${name} must be 100% pure-code SVG`);
    assert.equal(/backdropFilter/.test(src), false, `${name} must not use full-screen backdropFilter`);
  }

  const paperSrc = fs.readFileSync(path.join(dir, "PaperCraftPrimitives.tsx"), "utf8");
  const useIdCalls = paperSrc.match(/useId\(\)/g) ?? [];
  assert.ok(
    useIdCalls.length >= 4,
    `PaperCraftPrimitives.tsx expected >= 4 useId() calls (found ${useIdCalls.length})`
  );
  // Every SVG defs filter/clipPath/gradient id must be interpolated dynamically, never static string literal.
  assert.equal(
    /<(filter|clipPath|linearGradient|radialGradient|pattern)[^>]*\sid="/.test(paperSrc),
    false,
    "PaperCraftPrimitives.tsx must scope all SVG defs IDs via useId(), never static id=\"...\""
  );

  // v2.1 two-layer H.264-surviving cardstock texture invariants
  assert.ok(paperSrc.includes("fiberOpacity"), "PaperGrainOverlay must expose fiberOpacity Layer B");
  assert.ok(paperSrc.includes("pg-fiber-"), "PaperGrainOverlay must define useId()-scoped kraft fiber pattern");
  assert.ok(paperSrc.includes("0.032 0.042"), "PaperGrainOverlay must default to medium-scale cardstock tooth");
  assert.ok(paperSrc.includes("Math.floor(frame / 5)"), "PaperGrainOverlay must step kraft fibers at 6fps boil");
});

test("puppetCraft v2.0 ActingPose, FaceExpression, and expressionPopScale work cleanly", () => {
  const poses: ActingPose[] = [
    "idle",
    "scratch_head",
    "hand_on_heart",
    "pleading_reach",
    "slumped_sad",
    "hands_on_hips",
    "cheerful_hug",
    "web_pull_lean",
    "scheming_reach",
  ];
  assert.deepEqual(Object.keys(ACTING_POSE_PRESETS).sort(), [...poses].sort());

  for (const pose of poses) {
    const right = getActingPoseSpec(pose, { frame: 18, facing: "right" });
    const left = getActingPoseSpec(pose, { frame: 18, facing: "left" });
    assert.equal(right.id, pose);
    assert.ok(Number.isFinite(right.leftHandTarget.x) && Number.isFinite(right.rightHandTarget.y));
    assert.ok(right.breathingAmp >= 0.01 && right.breathingAmp <= 0.03);
    assert.equal(left.leftBendDir, -right.leftBendDir);
    assert.equal(left.rightBendDir, -right.rightBendDir);
  }

  const expressions: FaceExpression[] = [
    "neutral",
    "curious",
    "worried",
    "sad_closed",
    "happy_squint",
    "shocked_o",
    "proud_smile",
    "scheming",
  ];
  for (const expr of expressions) {
    const spec = getFaceExpressionSpec(expr, { cx: 0, cy: 0, width: 38 });
    assert.equal(spec.id, expr);
    assert.ok(spec.mouth.d.startsWith("M "));
    assert.ok(buildExpressiveBrowPath("left", expr).endsWith("Z"));
    assert.ok(buildExpressiveBrowPath("right", expr).endsWith("Z"));
    assert.ok(spec.pupilScale >= 0.5 && spec.pupilScale <= 1.2);
  }

  // Distinct signature expressions
  const shocked = buildFaceExpressionMouthSpec("shocked_o");
  assert.ok(shocked.d.includes(" A ") && shocked.d.endsWith(" Z"));
  assert.equal(shocked.strokeOnly, false);
  assert.ok(getFaceExpressionSpec("sad_closed").eyeOpenScale < 0.15);
  assert.ok(getFaceExpressionSpec("happy_squint").lowerLidSquint > 0.5);
  assert.equal(getFaceExpressionSpec("worried").sweatDropSuggested, true);

  // Micro squash-and-stretch spring pulse
  const before = expressionPopScale(9, 10);
  const peak = expressionPopScale(11, 10);
  const after = expressionPopScale(30, 10);
  assert.deepEqual(
    { sx: before.scaleX, sy: before.scaleY, ty: before.translateY },
    { sx: 1, sy: 1, ty: 0 }
  );
  assert.ok(Math.abs(peak.scaleY - 1) > 0.02, "Peak frame must exhibit squash/stretch");
  const vol = peak.scaleX * peak.scaleY;
  assert.ok(vol >= 0.92 && vol <= 1.08, `Volume preservation drifted: ${vol}`);
  assert.deepEqual(
    { sx: after.scaleX, sy: after.scaleY, ty: after.translateY },
    { sx: 1, sy: 1, ty: 0 }
  );
});

test("v2.0 upgrade preserves full backward compatibility with AnubisVerticalShort and legacy puppetCraft API", () => {
  assert.equal(WARM_INK, "#241726");
  assert.ok(buildWedgeBrowPath("left", "stern").endsWith("Z"));
  assert.ok(buildCartoonMouthPath("confident").startsWith("M "));
  assert.ok(popOvershoot(14, 0, 14) === 1);
  assert.equal(typeof isBlinking(0, 7), "boolean");
  const cam = computeShotCamera(15, 90, {
    scaleFrom: 1,
    scaleTo: 1.12,
    panXFrom: 0,
    panXTo: 24,
    panYFrom: 0,
    panYTo: -16,
  });
  assert.ok(cam.scale > 1 && cam.transform.includes("translate3d("));

  const parsed = anubisVerticalShortSchema.safeParse(ANUBIS_VERTICAL_DEFAULT_PROPS);
  assert.equal(parsed.success, true);
  const tl = computeAnubisTimeline(ANUBIS_VERTICAL_DEFAULT_PROPS.beatFrames);
  assert.equal(tl.scenesEndFrame, 1125);
  assert.equal(tl.totalFrames, 1275);
});
