import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  INTERNET_SHUTDOWN_VERTICAL_DEFAULT_PROPS,
  calculateInternetShutdownVerticalShortMetadata,
  computeInternetShutdownTimeline,
  internetShutdownVerticalShortSchema,
} from "../compositions/InternetShutdownVerticalShort";
import {
  INTERNET_SHUTDOWN_CALLOUTS,
  INTERNET_SHUTDOWN_DEFAULT_BEAT_FRAMES,
  INTERNET_SHUTDOWN_HOOK_BOUNDS,
  INTERNET_SHUTDOWN_SCENE_CAMERAS,
  INTERNET_SHUTDOWN_SCENE_HORIZONS,
  INTERNET_SHUTDOWN_SCENE_IDS,
  INTERNET_SHUTDOWN_SUBCUTS,
} from "../explainer25d/puppets/InternetShutdownScenes";
import {
  INTERNET_SHUTDOWN_COVER_9X16_DEFAULT_PROPS,
  INTERNET_SHUTDOWN_THUMB_16X9_DEFAULT_PROPS,
  INTERNET_SHUTDOWN_THUMB_DURATION_SAFE_ZONE,
  calculateInternetShutdownThumbMetadata,
  internetShutdownThumbSchema,
} from "../explainer25d/puppets/InternetShutdownThumb";
import {
  BlackoutTimerHUD,
  CinemaMaterialDefs,
  DepthStageLayer,
  ImpactFX,
  RimLightOverlay,
  computeImpactFX,
  computeSpeechEnvelope,
  springPopScale,
} from "../explainer25d/puppets/CinemaFXLayer";
import { computeShotCamera } from "../explainer25d/puppets/puppetCraft";

const REMOTION_ROOT = fs.existsSync(path.resolve(process.cwd(), "src", "Root.tsx"))
  ? process.cwd()
  : path.resolve(process.cwd(), "remotion-engine");
const REPO_ROOT = path.resolve(REMOTION_ROOT, "..");
const PROPS_JSON_PATH = path.join(
  REPO_ROOT,
  "output",
  "internet_shutdown_short",
  "internet_shutdown_props.json"
);

const assertValidRelAssetPath = (relPath: string | undefined, prefix: string) => {
  assert.ok(relPath && relPath.length > 0, "Expected non-empty asset ref");
  assert.equal(relPath.startsWith("/"), false, `Asset path must be relative: ${relPath}`);
  assert.equal(relPath.includes(".."), false, `Asset path must not traverse: ${relPath}`);
  assert.equal(relPath.includes("\\"), false, `Asset path must use POSIX slashes: ${relPath}`);
  assert.ok(relPath.startsWith(prefix), `Asset path ${relPath} must start with ${prefix}`);
};

test("InternetShutdownVerticalShort validates default props, standalone end, and optional CTA", () => {
  const parsed = internetShutdownVerticalShortSchema.safeParse(INTERNET_SHUTDOWN_VERTICAL_DEFAULT_PROPS);
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));
  assert.equal(INTERNET_SHUTDOWN_VERTICAL_DEFAULT_PROPS.includeEndCard, false);
  assert.equal(INTERNET_SHUTDOWN_VERTICAL_DEFAULT_PROPS.beatFrames.cta, 0);

  const timeline = computeInternetShutdownTimeline(
    INTERNET_SHUTDOWN_DEFAULT_BEAT_FRAMES,
    INTERNET_SHUTDOWN_VERTICAL_DEFAULT_PROPS.includeEndCard
  );
  assert.equal(timeline.scenes.length, 8);
  assert.equal(timeline.scenesEndFrame, 1588);
  assert.equal(timeline.cta.durationFrames, 0);
  assert.equal(timeline.totalFrames, 1588);

  const withEndCard = internetShutdownVerticalShortSchema.safeParse({
    ...INTERNET_SHUTDOWN_VERTICAL_DEFAULT_PROPS,
    includeEndCard: true,
    beatFrames: { ...INTERNET_SHUTDOWN_DEFAULT_BEAT_FRAMES, cta: 90 },
  });
  assert.equal(withEndCard.success, true);

  const brokenEndCard = internetShutdownVerticalShortSchema.safeParse({
    ...INTERNET_SHUTDOWN_VERTICAL_DEFAULT_PROPS,
    includeEndCard: true,
    beatFrames: { ...INTERNET_SHUTDOWN_DEFAULT_BEAT_FRAMES, cta: 10 },
  });
  assert.equal(brokenEndCard.success, false);
});

test("InternetShutdownVerticalShort computes contiguous 1588-frame (52.93s @ 30fps) timeline across 8 scenes", () => {
  const timeline = computeInternetShutdownTimeline(INTERNET_SHUTDOWN_DEFAULT_BEAT_FRAMES, false);
  let cursor = 0;
  for (const win of timeline.scenes) {
    assert.equal(win.startFrame, cursor);
    assert.ok(win.durationFrames > 60, `${win.sceneId} duration too short`);
    assert.equal(win.endFrame, cursor + win.durationFrames);
    cursor = win.endFrame;
  }
  assert.equal(cursor, 1588);
  assert.equal(timeline.scenesEndFrame, 1588);
});

test("InternetShutdownVerticalShort captions cover Hit Like, stay >=13f, punctuation-clean, and y in [1320, 1410]", () => {
  const timeline = computeInternetShutdownTimeline(INTERNET_SHUTDOWN_DEFAULT_BEAT_FRAMES, false);
  const captions = INTERNET_SHUTDOWN_VERTICAL_DEFAULT_PROPS.captions;
  assert.equal(captions.length, 51);

  for (let i = 0; i < captions.length; i++) {
    const cap = captions[i];
    assert.ok(cap.words.length >= 1 && cap.words.length <= 4);
    assert.ok(cap.accentWordIndex < cap.words.length);
    assert.ok(cap.endFrame - cap.startFrame >= 13, `Caption ${i} too brief (${cap.endFrame - cap.startFrame}f)`);
    const y = cap.y ?? 1396;
    assert.ok(y >= 1320 && y <= 1410, `Caption ${i} y=${y} outside Shorts safe band`);
    assert.equal(cap.endFrame <= timeline.scenesEndFrame, true);
    if (i > 0) {
      assert.ok(cap.startFrame >= captions[i - 1].endFrame);
      assert.ok(cap.startFrame - captions[i - 1].endFrame <= 14, `Gap before caption ${i} too long`);
    }
    for (const w of cap.words) {
      assert.equal(w, w.toUpperCase(), `Caption word "${w}" must be uppercase`);
      assert.equal(/[.,;]$/.test(w), false, `Trailing punctuation not allowed in "${w}"`);
    }
  }

  const allText = captions.map((c) => c.words.join(" ")).join(" ");
  assert.ok(allText.includes("42 HOURS"));
  assert.ok(allText.includes("UNDERWATER BACKBONE"));
  assert.ok(allText.includes("HIT LIKE IF"));
});

test("InternetShutdown enforces >=45px caption-horizon clearance, zero trailing periods, and CinemaFXLayer physics", () => {
  const minHorizonY = Math.min(...Object.values(INTERNET_SHUTDOWN_SCENE_HORIZONS));
  const horizonBarTop = minHorizonY - 6;

  for (let i = 0; i < INTERNET_SHUTDOWN_VERTICAL_DEFAULT_PROPS.captions.length; i++) {
    const cap = INTERNET_SHUTDOWN_VERTICAL_DEFAULT_PROPS.captions[i];
    const capBottom = (cap.y ?? 1324) + 66;
    const clearance = horizonBarTop - capBottom;
    assert.ok(clearance >= 45, `Default caption ${i} horizon clearance ${clearance}px < 45px`);
    for (const w of cap.words) {
      assert.equal(/[.,;!]$/.test(w), false, `Default caption word "${w}" has forbidden trailing punctuation`);
    }
  }

  if (fs.existsSync(PROPS_JSON_PATH)) {
    const raw = JSON.parse(fs.readFileSync(PROPS_JSON_PATH, "utf8"));
    for (let i = 0; i < raw.captions.length; i++) {
      const cap = raw.captions[i];
      const capBottom = (cap.y ?? 1324) + 66;
      const clearance = horizonBarTop - capBottom;
      assert.ok(clearance >= 45, `Props JSON caption ${i} horizon clearance ${clearance}px < 45px`);
      for (const w of cap.words) {
        assert.equal(/[.,;!]$/.test(w), false, `Props JSON caption word "${w}" has forbidden trailing punctuation`);
      }
    }
  }

  assert.equal(typeof CinemaMaterialDefs, "function");
  assert.equal(typeof RimLightOverlay, "function");
  assert.equal(typeof DepthStageLayer, "function");
  assert.equal(typeof ImpactFX, "function");
  assert.equal(typeof BlackoutTimerHUD, "function");
  assert.equal(typeof springPopScale, "function");

  const activeSpeech = computeSpeechEnvelope(40, INTERNET_SHUTDOWN_VERTICAL_DEFAULT_PROPS.captions, 30);
  assert.equal(activeSpeech.active, true);
  assert.ok(activeSpeech.talkOpen > 0.05 && activeSpeech.waveformBars.length === 6);

  const restSpeech = computeSpeechEnvelope(0, INTERNET_SHUTDOWN_VERTICAL_DEFAULT_PROPS.captions, 30);
  assert.equal(restSpeech.active, false);
  assert.equal(restSpeech.talkOpen, 0);

  const fxHit = computeImpactFX(35, [{ triggerFrame: 34, type: "glitch", durationFrames: 4 }]);
  assert.equal(fxHit.active, true);
  assert.ok(fxHit.rgbSplitPx > 1);

  const fxAfter = computeImpactFX(40, [{ triggerFrame: 34, type: "glitch", durationFrames: 4 }]);
  assert.equal(fxAfter.active, false);
  assert.equal(fxAfter.rgbSplitPx, 0);
});

test("InternetShutdownScenes enforces lowered horizons [1360..1460], right-rail x<=910 callouts, and clear hook bounds", () => {
  for (const id of INTERNET_SHUTDOWN_SCENE_IDS) {
    const h = INTERNET_SHUTDOWN_SCENE_HORIZONS[id];
    assert.ok(h >= 1360 && h <= 1460, `${id} horizon ${h} out of lowered band`);
  }

  for (const [sceneId, callout] of Object.entries(INTERNET_SHUTDOWN_CALLOUTS)) {
    if (!callout) continue;
    assert.ok(callout.x <= 910 && callout.anchorX <= 910, `${sceneId} callout invades right rail`);
  }

  const hookCallout = INTERNET_SHUTDOWN_CALLOUTS.hook_blackout!;
  const safe = INTERNET_SHUTDOWN_HOOK_BOUNDS.heroHeadSafeBox;
  const anchorHitsHead =
    hookCallout.anchorX >= safe.xMin &&
    hookCallout.anchorX <= safe.xMax &&
    hookCallout.anchorY >= safe.yMin &&
    hookCallout.anchorY <= safe.yMax;
  assert.equal(anchorHitsHead, false, "Hook callout must target fiber globe, never hero head");
});

test("InternetShutdownScenes drives continuous motion in both Rover Cut A and Cut B cameras for all 8 beats", () => {
  for (const sceneId of INTERNET_SHUTDOWN_SCENE_IDS) {
    const pair = INTERNET_SHUTDOWN_SCENE_CAMERAS[sceneId];
    const total = INTERNET_SHUTDOWN_DEFAULT_BEAT_FRAMES[sceneId];
    const split = Math.round(total * pair.splitRatio);
    assert.ok(split >= 45 && total - split >= 45, `${sceneId} split leaves cramped cut`);

    for (const [label, spec, dur] of [
      ["cutA", pair.cutA, split],
      ["cutB", pair.cutB, total - split],
    ] as const) {
      const c0 = computeShotCamera(0, dur, spec);
      const c1 = computeShotCamera(dur - 1, dur, spec);
      const motion = Math.abs(c1.scale - c0.scale) + Math.abs(c1.x - c0.x) * 0.005 + Math.abs(c1.y - c0.y) * 0.005;
      assert.ok(motion > 0.02, `${sceneId}.${label} camera motion too small (${motion})`);
    }
  }
});

test("InternetShutdownScenes enforces >=160px overscan backdrop rects and overflow visible on SVGs", () => {
  const scenesPath = path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "InternetShutdownScenes.tsx");
  const fxPath = path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "CinemaFXLayer.tsx");
  const combinedSrc = fs.readFileSync(scenesPath, "utf8") + "\n" + fs.readFileSync(fxPath, "utf8");
  assert.ok(combinedSrc.includes('overflow: "visible"'), "Expected overflow: visible on scene SVGs");
  assert.ok(combinedSrc.includes("x={-200} y={-220} width={1480} height={2360}"), "Expected >=160px overscan rect bleed");
});

test("internet_shutdown_props.json matches schema and resolves VO, BGM, and SFX files on disk when present", async () => {
  if (!fs.existsSync(PROPS_JSON_PATH)) {
    return;
  }
  const raw = JSON.parse(fs.readFileSync(PROPS_JSON_PATH, "utf8"));
  const parsed = internetShutdownVerticalShortSchema.safeParse(raw);
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));
  if (!parsed.success) return;

  assertValidRelAssetPath(parsed.data.audioSrc, "audio/internet_shutdown/");
  assertValidRelAssetPath(parsed.data.bgmSrc, "audio/internet_shutdown/");

  const publicDir = path.join(REMOTION_ROOT, "public");
  assert.ok(fs.existsSync(path.join(publicDir, parsed.data.audioSrc!)), "Missing audioSrc on disk");
  assert.ok(fs.existsSync(path.join(publicDir, parsed.data.bgmSrc!)), "Missing bgmSrc on disk");
  for (const cue of parsed.data.sfxCues) {
    assertValidRelAssetPath(cue.src, "audio/internet_shutdown/sfx/");
    assert.ok(fs.existsSync(path.join(publicDir, cue.src)), `Missing SFX file on disk: ${cue.src}`);
  }

  const meta = await calculateInternetShutdownVerticalShortMetadata({
    props: parsed.data,
    defaultProps: INTERNET_SHUTDOWN_VERTICAL_DEFAULT_PROPS,
    abortSignal: new AbortController().signal,
    compositionId: "InternetShutdownVerticalShort",
    isRendering: false,
  });
  assert.equal(meta.width, 1080);
  assert.equal(meta.height, 1920);
  assert.equal(meta.fps, 30);
});

test("InternetShutdownThumb and InternetShutdownCoverVertical validate metadata, safe zone, and zero watermarks", async () => {
  const thumbSrc = fs.readFileSync(
    path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "InternetShutdownThumb.tsx"),
    "utf8"
  );
  assert.equal(/sable\s*explains/i.test(thumbSrc), false, "Thumbnails must contain zero watermarks");
  assert.ok(INTERNET_SHUTDOWN_THUMB_DURATION_SAFE_ZONE.xMin >= 1620);
  assert.ok(INTERNET_SHUTDOWN_THUMB_DURATION_SAFE_ZONE.yMin >= 900);

  for (const [id, props, expW, expH] of [
    ["InternetShutdownThumb", INTERNET_SHUTDOWN_THUMB_16X9_DEFAULT_PROPS, 1920, 1080],
    ["InternetShutdownCoverVertical", INTERNET_SHUTDOWN_COVER_9X16_DEFAULT_PROPS, 1080, 1920],
  ] as const) {
    assert.equal(internetShutdownThumbSchema.safeParse(props).success, true);
    const meta = await calculateInternetShutdownThumbMetadata({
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

test("Root.tsx retains all prior compositions and registers InternetShutdown compositions", () => {
  const rootSrc = fs.readFileSync(path.join(REMOTION_ROOT, "src", "Root.tsx"), "utf8");
  for (const id of [
    "MasterTalkingHead",
    "AnubisVerticalShort",
    "BlackHoleVerticalShort",
    "BattleworldVerticalShort",
    "DecemberSkyVerticalShort",
    "DecemberSkyThumb",
    "DecemberSkyCoverVertical",
    "InternetShutdownVerticalShort",
    "InternetShutdownThumb",
    "InternetShutdownCoverVertical",
  ]) {
    assert.ok(rootSrc.includes(`id="${id}"`), `Missing composition registration: ${id}`);
  }
});

test("InternetShutdownScenes covers 22 contiguous sub-cuts with continuous camera motion", () => {
  let totalSubCuts = 0;
  for (const id of INTERNET_SHUTDOWN_SCENE_IDS) {
    const segs = INTERNET_SHUTDOWN_SUBCUTS[id];
    const beatDur = INTERNET_SHUTDOWN_DEFAULT_BEAT_FRAMES[id];
    assert.ok(segs.length >= 2, `${id} should have at least 2 visual sub-cuts`);
    let cursor = 0;
    for (const seg of segs) {
      assert.equal(seg.startLocal, cursor, `${id} sub-cut gap at ${cursor}`);
      const dur = seg.endLocal - seg.startLocal;
      assert.ok(dur >= 24, `${id} sub-cut [${seg.startLocal}..${seg.endLocal}] too brief`);
      const c0 = computeShotCamera(0, dur, seg.camera);
      const c1 = computeShotCamera(dur - 1, dur, seg.camera);
      const motion = Math.abs(c1.scale - c0.scale) + Math.abs(c1.x - c0.x) * 0.005 + Math.abs(c1.y - c0.y) * 0.005;
      assert.ok(motion > 0.02, `${id} sub-cut motion too low (${motion})`);
      cursor = seg.endLocal;
      totalSubCuts++;
    }
    assert.equal(cursor, beatDur, `${id} sub-cuts must cover full beat ${beatDur}f`);
  }
  assert.equal(totalSubCuts, 22);
});
