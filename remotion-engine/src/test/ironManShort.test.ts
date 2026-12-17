import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  IRONMAN_STARK_SOLUTIONS_DEFAULT_PROPS,
  calculateIronManStarkSolutionsMetadata,
  computeIronManTimeline,
  ironManStarkSolutionsVerticalShortSchema,
} from "../compositions/IronManVerticalShort";
import {
  IRONMAN_CALLOUTS,
  IRONMAN_DEFAULT_BEAT_FRAMES,
  IRONMAN_FACE_SAFE_BOXES,
  IRONMAN_SCENE_HORIZONS,
  IRONMAN_SCENE_IDS,
  IRONMAN_SUBCUTS,
} from "../explainer25d/puppets/IronManNoirScenes";
import {
  IRONMAN_COVER_9X16_DEFAULT_PROPS,
  IRONMAN_THUMB_16X9_DEFAULT_PROPS,
  IRONMAN_THUMB_DURATION_SAFE_ZONE,
  calculateIronManThumbMetadata,
  ironManThumbSchema,
} from "../explainer25d/puppets/IronManThumb";
import { computeShotCamera } from "../explainer25d/puppets/puppetCraft";

const REMOTION_ROOT = fs.existsSync(path.resolve(process.cwd(), "src", "Root.tsx"))
  ? process.cwd()
  : path.resolve(process.cwd(), "remotion-engine");
const REPO_ROOT = path.resolve(REMOTION_ROOT, "..");
const PROPS_JSON_PATH = path.join(REPO_ROOT, "output", "doomsday_short_2", "ironman_props.json");

const curveIntersectsBox = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  curveBend: number | undefined,
  box: { xMin: number; xMax: number; yMin: number; yMax: number }
): boolean => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / dist;
  const ny = dx / dist;
  const autoMag = Math.min(115, Math.max(46, dist * 0.26));
  const bend = curveBend ?? autoMag * (ny <= 0 ? 1 : -1);
  const cx = (x1 + x2) * 0.5 + nx * bend;
  const cy = (y1 + y2) * 0.5 + ny * bend;

  for (let s = 0; s <= 30; s++) {
    const t = s / 30;
    const mt = 1 - t;
    const x = mt * mt * x1 + 2 * mt * t * cx + t * t * x2;
    const y = mt * mt * y1 + 2 * mt * t * cy + t * t * y2;
    if (x >= box.xMin && x <= box.xMax && y >= box.yMin && y <= box.yMax) {
      return true;
    }
  }
  return false;
};

test("IronManStarkSolutionsVerticalShort is 100% pure-code SVG with zero Img tags or external PNGs", () => {
  const files = [
    path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "IronManNoirRigs.tsx"),
    path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "IronManNoirScenes.tsx"),
    path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "IronManThumb.tsx"),
    path.join(REMOTION_ROOT, "src", "compositions", "IronManVerticalShort.tsx"),
  ];
  for (const filePath of files) {
    const src = fs.readFileSync(filePath, "utf8");
    assert.equal(/<\s*Img\b/i.test(src), false, `Forbidden <Img> tag in ${path.basename(filePath)}`);
    assert.equal(/\.(png|jpg|jpeg|webp)\b/i.test(src), false, `Forbidden external image ref in ${path.basename(filePath)}`);
  }
});

test("IronManStarkSolutionsVerticalShort validates default props, standalone end, and optional CTA", () => {
  const parsed = ironManStarkSolutionsVerticalShortSchema.safeParse(IRONMAN_STARK_SOLUTIONS_DEFAULT_PROPS);
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));
  assert.equal(IRONMAN_STARK_SOLUTIONS_DEFAULT_PROPS.includeEndCard, false);
  assert.equal(IRONMAN_STARK_SOLUTIONS_DEFAULT_PROPS.beatFrames.cta, 0);
  assert.equal(IRONMAN_STARK_SOLUTIONS_DEFAULT_PROPS.watermark?.opacity, 0.34);
  assert.equal(IRONMAN_STARK_SOLUTIONS_DEFAULT_PROPS.watermark?.y, 148);

  const timeline = computeIronManTimeline(
    IRONMAN_DEFAULT_BEAT_FRAMES,
    IRONMAN_STARK_SOLUTIONS_DEFAULT_PROPS.includeEndCard
  );
  assert.equal(timeline.scenes.length, 6);
  assert.equal(timeline.scenesEndFrame, 1178);
  assert.equal(timeline.totalFrames, 1178);

  const withEndCard = ironManStarkSolutionsVerticalShortSchema.safeParse({
    ...IRONMAN_STARK_SOLUTIONS_DEFAULT_PROPS,
    includeEndCard: true,
    beatFrames: { ...IRONMAN_DEFAULT_BEAT_FRAMES, cta: 90 },
  });
  assert.equal(withEndCard.success, true);

  const brokenEndCard = ironManStarkSolutionsVerticalShortSchema.safeParse({
    ...IRONMAN_STARK_SOLUTIONS_DEFAULT_PROPS,
    includeEndCard: true,
    beatFrames: { ...IRONMAN_DEFAULT_BEAT_FRAMES, cta: 10 },
  });
  assert.equal(brokenEndCard.success, false);
});

test("IronManNoirScenes enforces contiguous 6-beat timeline, 12 sub-cuts with >=2% motion, and >=160px overscan", () => {
  let totalSubCuts = 0;
  for (const id of IRONMAN_SCENE_IDS) {
    const h = IRONMAN_SCENE_HORIZONS[id];
    assert.ok(h >= 1380 && h <= 1460, `${id} horizon ${h} out of [1380..1460]`);

    const segs = IRONMAN_SUBCUTS[id];
    const beatDur = IRONMAN_DEFAULT_BEAT_FRAMES[id];
    assert.equal(segs.length, 2);
    let cursor = 0;
    for (const seg of segs) {
      assert.equal(seg.startLocal, cursor);
      const dur = seg.endLocal - seg.startLocal;
      assert.ok(dur >= 45, `${id}.${seg.id} too short`);
      const c0 = computeShotCamera(0, dur, seg.camera);
      const c1 = computeShotCamera(dur - 1, dur, seg.camera);
      const motion =
        Math.abs(c1.scale - c0.scale) +
        Math.abs(c1.x - c0.x) * 0.005 +
        Math.abs(c1.y - c0.y) * 0.005;
      assert.ok(motion >= 0.02, `${id}.${seg.id} motion ${motion} < 0.02`);
      cursor = seg.endLocal;
      totalSubCuts++;
    }
    assert.equal(cursor, beatDur);
  }
  assert.equal(totalSubCuts, 12);

  const rigsSrc = fs.readFileSync(path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "IronManNoirRigs.tsx"), "utf8");
  const scenesSrc = fs.readFileSync(path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "IronManNoirScenes.tsx"), "utf8");
  assert.ok(rigsSrc.includes("x={-200} y={-220} width={1480} height={2360}"), "Expected >=160px overscan in IronManNoirRigs");
  assert.ok(scenesSrc.includes("x={-200} y={-220} width={1480} height={2360}"), "Expected >=160px overscan in IronManNoirScenes");
});

test("IronManStarkSolutionsVerticalShort captions uphold spacing, punctuation hygiene, and >=45px horizon clearance", () => {
  const captions = IRONMAN_STARK_SOLUTIONS_DEFAULT_PROPS.captions;
  const minHorizonY = Math.min(...Object.values(IRONMAN_SCENE_HORIZONS));
  const horizonBarTop = minHorizonY - 6;

  for (let i = 0; i < captions.length; i++) {
    const cap = captions[i];
    assert.ok(cap.words.length >= 1 && cap.words.length <= 4);
    assert.ok(cap.accentWordIndex < cap.words.length);
    const y = cap.y ?? 1324;
    assert.ok(y >= 1320 && y <= 1410);
    const clearance = horizonBarTop - (y + 66);
    assert.ok(clearance >= 45, `Caption ${i} horizon clearance ${clearance}px < 45px`);
    for (const w of cap.words) {
      assert.equal(w, w.toUpperCase());
      assert.equal(/[.,;!]$/.test(w), false, `Forbidden trailing punctuation in "${w}"`);
    }
  }

  const compSrc = fs.readFileSync(path.join(REMOTION_ROOT, "src", "compositions", "IronManVerticalShort.tsx"), "utf8");
  assert.ok(compSrc.includes("columnGap: 32"), "Expected generous inter-word columnGap in IronManKineticCaptionBar");
});

test("IronManNoirScenes callouts respect right-rail x<=910 and never cross faces or captions", () => {
  for (const co of IRONMAN_CALLOUTS) {
    assert.ok(co.x <= 910 && co.anchorX <= 910, `${co.sceneId} callout "${co.label}" invades right rail`);
    assert.ok(co.x >= 100 && co.anchorX >= 100);
    assert.ok(co.anchorY < 1220, `${co.sceneId} callout "${co.label}" anchorY=${co.anchorY} overlaps caption zone`);
    const boxes = IRONMAN_FACE_SAFE_BOXES[co.sceneId];
    for (const box of boxes) {
      assert.equal(
        curveIntersectsBox(co.x, co.y, co.anchorX, co.anchorY, co.curveBend, box),
        false,
        `Callout "${co.label}" in ${co.sceneId} crosses face safe box`
      );
    }
  }
});

test("IronManThumb and IronManCoverVertical validate metadata, safe zone, and zero watermarks", async () => {
  const thumbSrc = fs.readFileSync(path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "IronManThumb.tsx"), "utf8");
  assert.equal(/sable\s*explains/i.test(thumbSrc), false, "Thumbnails must contain zero watermarks");
  assert.ok(IRONMAN_THUMB_DURATION_SAFE_ZONE.xMin >= 1620);
  assert.ok(IRONMAN_THUMB_DURATION_SAFE_ZONE.yMin >= 900);

  for (const [id, props, expW, expH] of [
    ["IronManStarkSolutionsThumb", IRONMAN_THUMB_16X9_DEFAULT_PROPS, 1920, 1080],
    ["IronManStarkSolutionsCoverVertical", IRONMAN_COVER_9X16_DEFAULT_PROPS, 1080, 1920],
  ] as const) {
    assert.equal(ironManThumbSchema.safeParse(props).success, true);
    const meta = await calculateIronManThumbMetadata({
      props,
      defaultProps: props,
      abortSignal: new AbortController().signal,
      compositionId: id,
      isRendering: false,
    });
    assert.equal(meta.width, expW);
    assert.equal(meta.height, expH);
    assert.equal(meta.durationInFrames, 1);
  }
});

test("Root.tsx retains all prior compositions including DoomsdaySecrets* and registers IronManStarkSolutions*", () => {
  const rootSrc = fs.readFileSync(path.join(REMOTION_ROOT, "src", "Root.tsx"), "utf8");
  for (const id of [
    "MasterTalkingHead",
    "AnubisVerticalShort",
    "BlackHoleVerticalShort",
    "BattleworldVerticalShort",
    "DecemberSkyVerticalShort",
    "InternetShutdownVerticalShort",
    "DoomsdaySecretsVerticalShort",
    "DoomsdaySecretsThumb",
    "DoomsdaySecretsCoverVertical",
    "IronManStarkSolutionsVerticalShort",
    "IronManStarkSolutionsThumb",
    "IronManStarkSolutionsCoverVertical",
  ]) {
    assert.ok(rootSrc.includes(`id="${id}"`), `Missing composition registration: ${id}`);
  }
});

test("ironman_props.json matches schema when present on disk", async () => {
  if (!fs.existsSync(PROPS_JSON_PATH)) {
    return;
  }
  const raw = JSON.parse(fs.readFileSync(PROPS_JSON_PATH, "utf8"));
  const parsed = ironManStarkSolutionsVerticalShortSchema.safeParse(raw);
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));
  if (!parsed.success) return;

  const meta = await calculateIronManStarkSolutionsMetadata({
    props: parsed.data,
    defaultProps: IRONMAN_STARK_SOLUTIONS_DEFAULT_PROPS,
    abortSignal: new AbortController().signal,
    compositionId: "IronManStarkSolutionsVerticalShort",
    isRendering: false,
  });
  assert.equal(meta.width, 1080);
  assert.equal(meta.height, 1920);
  assert.equal(meta.fps, 30);
});
