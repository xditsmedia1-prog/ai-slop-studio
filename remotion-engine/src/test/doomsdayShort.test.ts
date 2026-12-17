import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  DOOMSDAY_SECRETS_VERTICAL_DEFAULT_PROPS,
  calculateDoomsdaySecretsVerticalShortMetadata,
  computeDoomsdayTimeline,
  doomsdaySecretsVerticalShortSchema,
} from "../compositions/DoomsdayVerticalShort";
import {
  DOOMSDAY_CALLOUTS,
  DOOMSDAY_DEFAULT_BEAT_FRAMES,
  DOOMSDAY_FACE_SAFE_BOXES,
  DOOMSDAY_SCENE_HORIZONS,
  DOOMSDAY_SCENE_IDS,
  DOOMSDAY_SUBCUTS,
} from "../explainer25d/puppets/DoomsdayScenes";
import {
  DOOMSDAY_COVER_9X16_DEFAULT_PROPS,
  DOOMSDAY_THUMB_16X9_DEFAULT_PROPS,
  DOOMSDAY_THUMB_DURATION_SAFE_ZONE,
  calculateDoomsdayThumbMetadata,
  doomsdayThumbSchema,
} from "../explainer25d/puppets/DoomsdayThumb";
import { computeShotCamera } from "../explainer25d/puppets/puppetCraft";

const REMOTION_ROOT = fs.existsSync(path.resolve(process.cwd(), "src", "Root.tsx"))
  ? process.cwd()
  : path.resolve(process.cwd(), "remotion-engine");
const REPO_ROOT = path.resolve(REMOTION_ROOT, "..");
const PROPS_JSON_PATH = path.join(REPO_ROOT, "output", "doomsday_short", "doomsday_props.json");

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

test("DoomsdaySecretsVerticalShort is 100% pure-code SVG with zero Img tags or external PNGs", () => {
  const files = [
    path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "DoomsdayRigs.tsx"),
    path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "DoomsdayScenes.tsx"),
    path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "DoomsdayThumb.tsx"),
    path.join(REMOTION_ROOT, "src", "compositions", "DoomsdayVerticalShort.tsx"),
  ];
  for (const filePath of files) {
    const src = fs.readFileSync(filePath, "utf8");
    assert.equal(/<\s*Img\b/i.test(src), false, `Forbidden <Img> tag in ${path.basename(filePath)}`);
    assert.equal(/\.(png|jpg|jpeg|webp)\b/i.test(src), false, `Forbidden external image ref in ${path.basename(filePath)}`);
  }
});

test("DoomsdaySecretsVerticalShort validates default props, standalone end, and optional CTA", () => {
  const parsed = doomsdaySecretsVerticalShortSchema.safeParse(DOOMSDAY_SECRETS_VERTICAL_DEFAULT_PROPS);
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));
  assert.equal(DOOMSDAY_SECRETS_VERTICAL_DEFAULT_PROPS.includeEndCard, false);
  assert.equal(DOOMSDAY_SECRETS_VERTICAL_DEFAULT_PROPS.beatFrames.cta, 0);
  assert.equal(DOOMSDAY_SECRETS_VERTICAL_DEFAULT_PROPS.watermark?.opacity, 0.34);
  assert.equal(DOOMSDAY_SECRETS_VERTICAL_DEFAULT_PROPS.watermark?.y, 148);

  const timeline = computeDoomsdayTimeline(
    DOOMSDAY_DEFAULT_BEAT_FRAMES,
    DOOMSDAY_SECRETS_VERTICAL_DEFAULT_PROPS.includeEndCard
  );
  assert.equal(timeline.scenes.length, 6);
  assert.equal(timeline.scenesEndFrame, 1210);
  assert.equal(timeline.cta.durationFrames, 0);
  assert.equal(timeline.totalFrames, 1210);

  const withEndCard = doomsdaySecretsVerticalShortSchema.safeParse({
    ...DOOMSDAY_SECRETS_VERTICAL_DEFAULT_PROPS,
    includeEndCard: true,
    beatFrames: { ...DOOMSDAY_DEFAULT_BEAT_FRAMES, cta: 90 },
  });
  assert.equal(withEndCard.success, true);

  const brokenEndCard = doomsdaySecretsVerticalShortSchema.safeParse({
    ...DOOMSDAY_SECRETS_VERTICAL_DEFAULT_PROPS,
    includeEndCard: true,
    beatFrames: { ...DOOMSDAY_DEFAULT_BEAT_FRAMES, cta: 10 },
  });
  assert.equal(brokenEndCard.success, false);
});

test("DoomsdaySecretsVerticalShort computes contiguous 6-beat timeline and 12 dynamic sub-cuts with >=2% motion", () => {
  const timeline = computeDoomsdayTimeline(DOOMSDAY_DEFAULT_BEAT_FRAMES, false);
  let cursor = 0;
  for (const win of timeline.scenes) {
    assert.equal(win.startFrame, cursor);
    assert.ok(win.durationFrames >= 120, `${win.sceneId} duration too short`);
    assert.equal(win.endFrame, cursor + win.durationFrames);
    cursor = win.endFrame;
  }
  assert.equal(cursor, timeline.scenesEndFrame);

  let totalSubCuts = 0;
  for (const id of DOOMSDAY_SCENE_IDS) {
    const segs = DOOMSDAY_SUBCUTS[id];
    const beatDur = DOOMSDAY_DEFAULT_BEAT_FRAMES[id];
    assert.equal(segs.length, 2, `${id} must have Cut A and Cut B`);
    let segCursor = 0;
    for (const seg of segs) {
      assert.equal(seg.startLocal, segCursor, `${id} sub-cut gap at ${segCursor}`);
      const dur = seg.endLocal - seg.startLocal;
      assert.ok(dur >= 45, `${id}.${seg.id} too brief (${dur}f)`);
      const c0 = computeShotCamera(0, dur, seg.camera);
      const c1 = computeShotCamera(dur - 1, dur, seg.camera);
      const motion =
        Math.abs(c1.scale - c0.scale) +
        Math.abs(c1.x - c0.x) * 0.005 +
        Math.abs(c1.y - c0.y) * 0.005;
      assert.ok(motion >= 0.02, `${id}.${seg.id} camera motion ${motion} < 0.02`);
      segCursor = seg.endLocal;
      totalSubCuts++;
    }
    assert.equal(segCursor, beatDur, `${id} sub-cuts must cover full beat ${beatDur}f`);
  }
  assert.equal(totalSubCuts, 12);
});

test("DoomsdaySecretsVerticalShort captions uphold punctuation hygiene, >=45px horizon clearance, and safe bounds", () => {
  const timeline = computeDoomsdayTimeline(DOOMSDAY_DEFAULT_BEAT_FRAMES, false);
  const captions = DOOMSDAY_SECRETS_VERTICAL_DEFAULT_PROPS.captions;
  const minHorizonY = Math.min(...Object.values(DOOMSDAY_SCENE_HORIZONS));
  const horizonBarTop = minHorizonY - 6;

  for (let i = 0; i < captions.length; i++) {
    const cap = captions[i];
    assert.ok(cap.words.length >= 1 && cap.words.length <= 4);
    assert.ok(cap.accentWordIndex < cap.words.length);
    assert.ok(cap.endFrame - cap.startFrame >= 12, `Caption ${i} too brief`);
    const y = cap.y ?? 1324;
    assert.ok(y >= 1320 && y <= 1410, `Caption ${i} y=${y} outside Shorts safe band`);
    const capBottom = y + 66;
    const clearance = horizonBarTop - capBottom;
    assert.ok(clearance >= 45, `Caption ${i} horizon clearance ${clearance}px < 45px`);
    assert.ok(cap.endFrame <= timeline.scenesEndFrame);
    if (i > 0) {
      assert.ok(cap.startFrame >= captions[i - 1].endFrame);
    }
    for (const w of cap.words) {
      assert.equal(w, w.toUpperCase(), `Caption word "${w}" must be uppercase`);
      assert.equal(/[.,;!]$/.test(w), false, `Forbidden trailing punctuation in "${w}"`);
    }
  }

  const joined = captions.map((c) => c.words.join(" ")).join(" ");
  assert.ok(joined.includes("WHO WAS LEFT?"), "Question mark '?' must be preserved on final question");
});

test("DoomsdayScenes enforces lowered horizons [1380..1460], right-rail x<=910 callouts, non-face arrows, and >=160px overscan", () => {
  for (const id of DOOMSDAY_SCENE_IDS) {
    const h = DOOMSDAY_SCENE_HORIZONS[id];
    assert.ok(h >= 1380 && h <= 1460, `${id} horizon ${h} out of [1380..1460]`);
  }

  for (const co of DOOMSDAY_CALLOUTS) {
    assert.ok(co.x <= 910 && co.anchorX <= 910, `${co.sceneId} callout "${co.label}" invades right rail`);
    assert.ok(co.x >= 100 && co.anchorX >= 100, `${co.sceneId} callout "${co.label}" too close to left edge`);
    const boxes = DOOMSDAY_FACE_SAFE_BOXES[co.sceneId];
    const activeBoxes =
      co.sceneId === "hook_double_shock"
        ? [co.label === "TURNED TO WOOD" ? boxes[1] : boxes[0]]
        : boxes;
    for (const box of activeBoxes) {
      assert.equal(
        curveIntersectsBox(co.x, co.y, co.anchorX, co.anchorY, co.curveBend, box),
        false,
        `Callout "${co.label}" in ${co.sceneId} crosses face/eye safe box`
      );
    }
    if (co.label === "TURNED TO WOOD") {
      assert.ok(co.x <= 460, `TURNED TO WOOD pill x=${co.x} must sit upper-left <= 460`);
    }
    if (co.label === "THOUSANDS BURIED") {
      assert.ok(co.x <= 780 && co.anchorY < 1200, `THOUSANDS BURIED must clear right-rail <=780 and stay above captions`);
    }
  }

  const rigsSrc = fs.readFileSync(
    path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "DoomsdayRigs.tsx"),
    "utf8"
  );
  const scenesSrc = fs.readFileSync(
    path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "DoomsdayScenes.tsx"),
    "utf8"
  );
  const fxSrc = fs.readFileSync(
    path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "CinemaFXLayer.tsx"),
    "utf8"
  );
  assert.ok(fxSrc.includes('overflow: "visible"'), "Expected overflow: visible on DepthStageLayer SVGs");
  assert.ok(rigsSrc.includes("x={-200} y={-220} width={1480} height={2360}"), "Expected >=160px overscan in DoomsdayRigs");
  assert.ok(scenesSrc.includes("x={-200} y={-220} width={1480} height={2360}"), "Expected >=160px overscan in DoomsdayScenes");
});

test("DoomsdaySecretsThumb and DoomsdaySecretsCoverVertical validate metadata, safe zone, and zero watermarks", async () => {
  const thumbSrc = fs.readFileSync(
    path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "DoomsdayThumb.tsx"),
    "utf8"
  );
  assert.equal(/sable\s*explains/i.test(thumbSrc), false, "Thumbnails must contain zero watermarks");
  assert.ok(DOOMSDAY_THUMB_DURATION_SAFE_ZONE.xMin >= 1620);
  assert.ok(DOOMSDAY_THUMB_DURATION_SAFE_ZONE.yMin >= 900);

  for (const [id, props, expW, expH] of [
    ["DoomsdaySecretsThumb", DOOMSDAY_THUMB_16X9_DEFAULT_PROPS, 1920, 1080],
    ["DoomsdaySecretsCoverVertical", DOOMSDAY_COVER_9X16_DEFAULT_PROPS, 1080, 1920],
  ] as const) {
    assert.equal(doomsdayThumbSchema.safeParse(props).success, true);
    const meta = await calculateDoomsdayThumbMetadata({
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

test("Root.tsx retains all prior compositions and registers all 3 Doomsday compositions", () => {
  const rootSrc = fs.readFileSync(path.join(REMOTION_ROOT, "src", "Root.tsx"), "utf8");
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
    "SecretWarsPart2Puppets",
    "SecretWarsPart2Thumb",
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
  ]) {
    assert.ok(rootSrc.includes(`id="${id}"`), `Missing composition registration: ${id}`);
  }
});

test("doomsday_props.json matches schema, punctuation hygiene, and >=45px horizon clearance when present", async () => {
  if (!fs.existsSync(PROPS_JSON_PATH)) {
    return;
  }
  const raw = JSON.parse(fs.readFileSync(PROPS_JSON_PATH, "utf8"));
  const parsed = doomsdaySecretsVerticalShortSchema.safeParse(raw);
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));
  if (!parsed.success) return;

  const minHorizonY = Math.min(...Object.values(DOOMSDAY_SCENE_HORIZONS));
  const horizonBarTop = minHorizonY - 6;
  for (let i = 0; i < parsed.data.captions.length; i++) {
    const cap = parsed.data.captions[i];
    const capBottom = (cap.y ?? 1324) + 66;
    const clearance = horizonBarTop - capBottom;
    assert.ok(clearance >= 45, `doomsday_props.json caption ${i} clearance ${clearance}px < 45px`);
    for (const w of cap.words) {
      assert.equal(w, w.toUpperCase(), `doomsday_props.json caption word "${w}" must be uppercase`);
      assert.equal(/[.,;!]$/.test(w), false, `doomsday_props.json caption word "${w}" has forbidden trailing punctuation`);
    }
  }
  const joined = parsed.data.captions.map((c) => c.words.join(" ")).join(" ");
  assert.ok(joined.includes("ONE STARK HE FORGOT TO KILL?"), "Expected repaired Stark question caption");

  const meta = await calculateDoomsdaySecretsVerticalShortMetadata({
    props: parsed.data,
    defaultProps: DOOMSDAY_SECRETS_VERTICAL_DEFAULT_PROPS,
    abortSignal: new AbortController().signal,
    compositionId: "DoomsdaySecretsVerticalShort",
    isRendering: false,
  });
  assert.equal(meta.width, 1080);
  assert.equal(meta.height, 1920);
  assert.equal(meta.fps, 30);
});
