import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  BLACK_HOLE_VERTICAL_DEFAULT_PROPS,
  blackHoleVerticalShortSchema,
  calculateBlackHoleVerticalShortMetadata,
  computeBlackHoleTimeline,
} from "../compositions/BlackHoleVerticalShort";
import {
  BLACK_HOLE_DEFAULT_BEAT_FRAMES,
  BLACK_HOLE_HOOK_BOUNDS,
  BLACK_HOLE_SCENE_CALLOUTS,
  BLACK_HOLE_SCENE_CAMERAS,
  BLACK_HOLE_SCENE_HORIZONS,
  BLACK_HOLE_SCENE_IDS,
} from "../explainer25d/puppets/BlackHoleScenes";
import {
  BLACK_HOLE_COVER_9X16_DEFAULT_PROPS,
  BLACK_HOLE_THUMB_16X9_DEFAULT_PROPS,
  BLACK_HOLE_THUMB_DURATION_SAFE_ZONE,
  blackHoleThumbSchema,
  calculateBlackHoleThumbMetadata,
} from "../explainer25d/puppets/BlackHoleThumb";
import { computeShotCamera } from "../explainer25d/puppets/puppetCraft";

test("BLACK_HOLE_VERTICAL_DEFAULT_PROPS passes schema and syncs metadata to 1624 frames (1080x1920 @ 30fps)", async () => {
  const parsed = blackHoleVerticalShortSchema.safeParse(BLACK_HOLE_VERTICAL_DEFAULT_PROPS);
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));

  const meta = await calculateBlackHoleVerticalShortMetadata({
    props: BLACK_HOLE_VERTICAL_DEFAULT_PROPS,
    defaultProps: BLACK_HOLE_VERTICAL_DEFAULT_PROPS,
    compositionId: "BlackHoleVerticalShort",
    abortSignal: new AbortController().signal,
    isRendering: false,
  });
  assert.equal(meta.width, 1080);
  assert.equal(meta.height, 1920);
  assert.equal(meta.fps, 30);
  assert.equal(meta.durationInFrames, 1624);

  // Optional 5s End-Card toggle adds cta frames cleanly when enabled
  const withCta = {
    ...BLACK_HOLE_VERTICAL_DEFAULT_PROPS,
    includeEndCard: true,
    beatFrames: { ...BLACK_HOLE_DEFAULT_BEAT_FRAMES, cta: 150 },
  };
  assert.equal(blackHoleVerticalShortSchema.safeParse(withCta).success, true);
  const ctaMeta = await calculateBlackHoleVerticalShortMetadata({
    props: withCta,
    defaultProps: BLACK_HOLE_VERTICAL_DEFAULT_PROPS,
    compositionId: "BlackHoleVerticalShort",
    abortSignal: new AbortController().signal,
    isRendering: false,
  });
  assert.equal(ctaMeta.durationInFrames, 1774);
});

test("blackHoleVerticalShortSchema rejects invalid beatFrames, malformed captions, unsafe Y, and invalid sfxCues", () => {
  const base = BLACK_HOLE_VERTICAL_DEFAULT_PROPS;

  assert.equal(
    blackHoleVerticalShortSchema.safeParse({
      ...base,
      beatFrames: { ...base.beatFrames, horizon_hook: 0 },
    }).success,
    false
  );
  assert.equal(
    blackHoleVerticalShortSchema.safeParse({
      ...base,
      includeEndCard: true,
      beatFrames: { ...base.beatFrames, cta: 10 },
    }).success,
    false
  );
  assert.equal(
    blackHoleVerticalShortSchema.safeParse({
      ...base,
      captions: [
        { startFrame: 60, endFrame: 30, words: ["BAD", "RANGE"], accentWordIndex: 0, accentColor: "#FFD166" },
      ],
    }).success,
    false
  );
  assert.equal(
    blackHoleVerticalShortSchema.safeParse({
      ...base,
      captions: [
        { startFrame: 0, endFrame: 60, words: ["ONE", "TWO"], accentWordIndex: 0, accentColor: "#FFD166" },
        { startFrame: 45, endFrame: 90, words: ["THREE", "FOUR"], accentWordIndex: 1, accentColor: "#FF6B6B" },
      ],
    }).success,
    false
  );
  assert.equal(
    blackHoleVerticalShortSchema.safeParse({
      ...base,
      captions: [
        { startFrame: 0, endFrame: 30, words: ["TOO", "LOW"], accentWordIndex: 0, accentColor: "#FFD166", y: 1520 },
      ],
    }).success,
    false
  );
  assert.equal(
    blackHoleVerticalShortSchema.safeParse({
      ...base,
      sfxCues: [{ src: "audio/black_hole/sfx.wav", startFrame: 1624 }],
    }).success,
    false
  );
});

test("Black Hole timeline has 8 contiguous scenes, zero mid-sentence caption gaps, and 44 clean 2-4 word captions", () => {
  const timeline = computeBlackHoleTimeline(BLACK_HOLE_VERTICAL_DEFAULT_PROPS.beatFrames, false);
  assert.equal(timeline.scenes.length, 8);
  assert.equal(timeline.scenes[0].startFrame, 0);

  let cursor = 0;
  for (const scene of timeline.scenes) {
    assert.equal(scene.startFrame, cursor, `Gap/overlap before ${scene.sceneId}`);
    assert.ok(scene.durationFrames > 0);
    assert.equal(scene.endFrame, scene.startFrame + scene.durationFrames);
    cursor = scene.endFrame;
  }

  assert.equal(timeline.scenesEndFrame, 1624);
  assert.equal(timeline.totalFrames, 1624);
  assert.equal(BLACK_HOLE_VERTICAL_DEFAULT_PROPS.captions.length, 44);

  const joinedWords: string[] = [];
  for (let i = 0; i < BLACK_HOLE_VERTICAL_DEFAULT_PROPS.captions.length; i++) {
    const cap = BLACK_HOLE_VERTICAL_DEFAULT_PROPS.captions[i];
    assert.ok(cap.words.length >= 2 && cap.words.length <= 4, `Chunk ${i} word count out of 2..4`);
    assert.ok(cap.endFrame <= timeline.scenesEndFrame, `Caption ${i} exceeds scenesEndFrame`);
    if (i > 0) {
      const gap = cap.startFrame - BLACK_HOLE_VERTICAL_DEFAULT_PROPS.captions[i - 1].endFrame;
      assert.ok(gap >= 0, `Caption ${i} overlaps previous caption`);
      assert.ok(gap <= 16, `Caption ${i} has excessive blank gap of ${gap} frames (> 0.53s)`);
    }
    joinedWords.push(...cap.words);
  }

  const transcript = joinedWords.join(" ");
  assert.ok(transcript.includes("IF YOU FELL INTO A BLACK HOLE"));
  assert.ok(transcript.includes("IN LIKE A COSMIC VACUUM"));
  assert.ok(transcript.includes("OF SUPERHEATED PLASMA WHIPPING AROUND AT NEAR LIGHT SPEED"));
  assert.ok(transcript.includes("YOU SLIP PAST THE EVENT HORIZON"));
  assert.ok(transcript.includes("SPACE ITSELF BETRAYS YOU"));
  assert.ok(transcript.includes("TEN THOUSAND TIMES HARDER ON YOUR BOOTS"));
  assert.ok(transcript.includes("YOU NEVER FELL IN AT ALL"));
  assert.ok(transcript.includes("THAT YOU FREEZE AT THE BORDER FADING TO A RED GHOST"));
  assert.ok(transcript.includes("FAST-FORWARDS STRAIGHT TO ITS DYING LIGHT"));
});

test("Shorts safe-zone, right-rail clearance (x <= 910), overscan bleed (>= 160px), callouts, and >= 70% horizon invariants hold", () => {
  for (const cap of BLACK_HOLE_VERTICAL_DEFAULT_PROPS.captions) {
    const y = cap.y ?? 1396;
    assert.ok(y >= 1320 && y <= 1410, `Caption y=${y} outside [1320, 1410]`);
    for (const word of cap.words) {
      assert.equal(/[,.]$/.test(word), false, `Caption word "${word}" must not end with trailing comma/period`);
    }
  }

  assert.ok(
    BLACK_HOLE_HOOK_BOUNDS.orbX + BLACK_HOLE_HOOK_BOUNDS.orbOuterRadius <= 910,
    `Scene 1 orb right edge exceeds 910`
  );
  assert.ok(
    BLACK_HOLE_HOOK_BOUNDS.maxOrbWorldX <= 910,
    `Scene 1 maxOrbWorldX (${BLACK_HOLE_HOOK_BOUNDS.maxOrbWorldX}) exceeds 910`
  );

  for (const sceneId of BLACK_HOLE_SCENE_IDS) {
    const horizonY = BLACK_HOLE_SCENE_HORIZONS[sceneId];
    assert.ok(
      horizonY >= 1380 && horizonY <= 1460,
      `${sceneId} horizonY=${horizonY} must lie inside [1380, 1460] (>= 70% of 1920)`
    );
  }

  // Verify callouts stay inside stage safe margin, clear Saturn, match target semantics, and never hit hero head
  const headBox = BLACK_HOLE_HOOK_BOUNDS.heroHeadSafeBox;
  const hHookCallout = BLACK_HOLE_SCENE_CALLOUTS.horizon_hook!;
  const hitsHeroHead =
    hHookCallout.anchorX >= headBox.xMin &&
    hHookCallout.anchorX <= headBox.xMax &&
    hHookCallout.anchorY >= headBox.yMin &&
    hHookCallout.anchorY <= headBox.yMax;
  assert.equal(hitsHeroHead, false, "Scene 1 callout tip must point to prop, never across hero head");
  assert.ok(hHookCallout.y >= 460, "Scene 1 BLACK HOLE callout pill must clear Saturn rings");
  assert.equal(BLACK_HOLE_SCENE_CALLOUTS.outside_watchers?.label, "FROZEN TRAVELER");

  const scenesPath = fs.existsSync(path.resolve(process.cwd(), "src/explainer25d/puppets/BlackHoleScenes.tsx"))
    ? path.resolve(process.cwd(), "src/explainer25d/puppets/BlackHoleScenes.tsx")
    : path.resolve(process.cwd(), "remotion-engine/src/explainer25d/puppets/BlackHoleScenes.tsx");
  const scenesSrc = fs.readFileSync(scenesPath, "utf8");
  const overscanRects = [...scenesSrc.matchAll(/x=\{-200\}[^>]*y=\{-220\}[^>]*width=\{1480\}[^>]*height=\{2360\}/gs)];
  const overflowVisibleSvgs = [...scenesSrc.matchAll(/<svg viewBox="0 0 1080 1920"[^>]*overflow:\s*"visible"/g)];
  assert.ok(overscanRects.length >= 8, `Expected >= 8 scenes with >= 160px overscan bleed rects, found ${overscanRects.length}`);
  assert.equal(overflowVisibleSvgs.length, 8, `Expected all 8 scene <svg> tags to set overflow: "visible"`);

  for (const [sceneId, callout] of Object.entries(BLACK_HOLE_SCENE_CALLOUTS)) {
    assert.ok(callout);
    assert.ok(callout.x >= 80 && callout.x <= 1000, `${sceneId} callout.x out of bounds`);
    assert.ok(callout.anchorX >= 80 && callout.anchorX <= 910, `${sceneId} callout.anchorX exceeds right rail 910`);
    assert.ok(callout.y >= 200 && callout.y <= 1440, `${sceneId} callout.y out of bounds`);
    assert.ok(callout.anchorY >= 200 && callout.anchorY <= 1440, `${sceneId} callout.anchorY out of bounds`);
  }
});

test("computeShotCamera maintains continuous non-zero motion across all 8 cosmic scenes", () => {
  for (const sceneId of BLACK_HOLE_SCENE_IDS) {
    const dur = BLACK_HOLE_DEFAULT_BEAT_FRAMES[sceneId];
    const spec = BLACK_HOLE_SCENE_CAMERAS[sceneId];
    const startCam = computeShotCamera(0, dur, spec);
    const midCam = computeShotCamera(Math.round(dur * 0.4), dur, spec);
    const endCam = computeShotCamera(dur - 1, dur, spec);

    const scaleDelta = Math.abs(endCam.scale - startCam.scale);
    const panDeltaNorm = Math.hypot(endCam.x - startCam.x, endCam.y - startCam.y) / 1080;

    assert.ok(
      scaleDelta > 0.015 || panDeltaNorm > 0.015,
      `${sceneId} lacks continuous motion: scaleDelta=${scaleDelta.toFixed(4)}, panDeltaNorm=${panDeltaNorm.toFixed(4)}`
    );
    const midMove = Math.abs(midCam.scale - startCam.scale) + Math.hypot(midCam.x - startCam.x, midCam.y - startCam.y);
    assert.ok(midMove > 0.5, `${sceneId} frozen at 40% midpoint`);
  }
});

const assertValidBlackHoleRelPath = (relPath: string | undefined) => {
  assert.ok(relPath && relPath.length > 0, "Expected non-empty asset ref");
  assert.equal(relPath.startsWith("/"), false, `Asset path must be relative: ${relPath}`);
  assert.equal(relPath.includes(".."), false, `Asset path must not traverse: ${relPath}`);
  assert.equal(relPath.includes("\\"), false, `Asset path must use POSIX slashes: ${relPath}`);
  assert.ok(relPath.startsWith("audio/black_hole/"), `Unexpected Black Hole asset path: ${relPath}`);
};

test("output/black_hole_short/black_hole_props.json passes schema and all audio assets exist on disk when present", () => {
  assertValidBlackHoleRelPath(BLACK_HOLE_VERTICAL_DEFAULT_PROPS.audioSrc);
  assertValidBlackHoleRelPath(BLACK_HOLE_VERTICAL_DEFAULT_PROPS.bgmSrc);

  const repoRoot = fs.existsSync(path.resolve(process.cwd(), "remotion-engine"))
    ? process.cwd()
    : path.resolve(process.cwd(), "..");
  const propsPath = path.join(repoRoot, "output", "black_hole_short", "black_hole_props.json");
  if (!fs.existsSync(propsPath)) {
    return;
  }

  const props = JSON.parse(fs.readFileSync(propsPath, "utf8"));
  const parsed = blackHoleVerticalShortSchema.safeParse(props);
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));
  assertValidBlackHoleRelPath(props.audioSrc);
  assertValidBlackHoleRelPath(props.bgmSrc);
  for (const cue of props.sfxCues) {
    assertValidBlackHoleRelPath(cue.src);
  }

  const publicDir = path.join(repoRoot, "remotion-engine", "public");
  if (fs.existsSync(path.join(publicDir, "audio", "black_hole"))) {
    assert.ok(fs.existsSync(path.join(publicDir, props.audioSrc)), `Missing ${props.audioSrc}`);
    assert.ok(fs.existsSync(path.join(publicDir, props.bgmSrc)), `Missing ${props.bgmSrc}`);
    for (const cue of props.sfxCues) {
      assert.ok(fs.existsSync(path.join(publicDir, cue.src)), `Missing SFX ${cue.src}`);
    }
  }
});

test("BlackHoleThumb supports 16:9 YouTube and 9:16 Reels cover with safe duration corner and zero watermarks", async () => {
  assert.equal(blackHoleThumbSchema.safeParse(BLACK_HOLE_THUMB_16X9_DEFAULT_PROPS).success, true);
  assert.equal(blackHoleThumbSchema.safeParse(BLACK_HOLE_COVER_9X16_DEFAULT_PROPS).success, true);
  assert.equal(
    blackHoleThumbSchema.safeParse({ aspect: "16x9", variant: "never_fall_in", headline: "NEVER FALL IN?" }).success,
    true
  );

  const meta16x9 = await calculateBlackHoleThumbMetadata({
    props: BLACK_HOLE_THUMB_16X9_DEFAULT_PROPS,
    defaultProps: BLACK_HOLE_THUMB_16X9_DEFAULT_PROPS,
    compositionId: "BlackHoleThumb",
    abortSignal: new AbortController().signal,
    isRendering: false,
  });
  assert.equal(meta16x9.width, 1920);
  assert.equal(meta16x9.height, 1080);
  assert.equal(meta16x9.durationInFrames, 1);

  const meta9x16 = await calculateBlackHoleThumbMetadata({
    props: BLACK_HOLE_COVER_9X16_DEFAULT_PROPS,
    defaultProps: BLACK_HOLE_COVER_9X16_DEFAULT_PROPS,
    compositionId: "BlackHoleCoverVertical",
    abortSignal: new AbortController().signal,
    isRendering: false,
  });
  assert.equal(meta9x16.width, 1080);
  assert.equal(meta9x16.height, 1920);
  assert.equal(meta9x16.durationInFrames, 1);

  assert.equal(BLACK_HOLE_THUMB_DURATION_SAFE_ZONE.xMin, 1620);
  assert.equal(BLACK_HOLE_THUMB_DURATION_SAFE_ZONE.yMin, 900);

  const thumbPath = fs.existsSync(path.resolve(process.cwd(), "src/explainer25d/puppets/BlackHoleThumb.tsx"))
    ? path.resolve(process.cwd(), "src/explainer25d/puppets/BlackHoleThumb.tsx")
    : path.resolve(process.cwd(), "remotion-engine/src/explainer25d/puppets/BlackHoleThumb.tsx");
  const thumbSrc = fs.readFileSync(thumbPath, "utf8");
  assert.equal(thumbSrc.toLowerCase().includes("sable explains"), false, "Thumbnails must not render channel watermark");
});

test("Root.tsx retains all 15 baseline compositions plus SecretWarsPart2* and BlackHole*", () => {
  const rootPath = fs.existsSync(path.resolve(process.cwd(), "src/Root.tsx"))
    ? path.resolve(process.cwd(), "src/Root.tsx")
    : path.resolve(process.cwd(), "remotion-engine/src/Root.tsx");
  const rootSrc = fs.readFileSync(rootPath, "utf8");
  const expectedIds = [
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
  ];
  for (const id of expectedIds) {
    assert.ok(rootSrc.includes(`id="${id}"`), `Root.tsx missing composition id="${id}"`);
  }
});
