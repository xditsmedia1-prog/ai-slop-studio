import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  DECEMBER_SKY_VERTICAL_DEFAULT_PROPS,
  calculateDecemberSkyVerticalShortMetadata,
  computeDecemberSkyTimeline,
  decemberSkyVerticalShortSchema,
} from "../compositions/DecemberSkyVerticalShort";
import {
  DECEMBER_SKY_CALLOUTS,
  DECEMBER_SKY_DEFAULT_BEAT_FRAMES,
  DECEMBER_SKY_HOOK_BOUNDS,
  DECEMBER_SKY_SCENE_CAMERAS,
  DECEMBER_SKY_SCENE_HORIZONS,
  DECEMBER_SKY_SCENE_IDS,
} from "../explainer25d/puppets/DecemberSkyScenes";
import {
  DECEMBER_SKY_COVER_9X16_DEFAULT_PROPS,
  DECEMBER_SKY_THUMB_16X9_DEFAULT_PROPS,
  DECEMBER_SKY_THUMB_DURATION_SAFE_ZONE,
  calculateDecemberSkyThumbMetadata,
  decemberSkyThumbSchema,
} from "../explainer25d/puppets/DecemberSkyThumb";
import { computeShotCamera } from "../explainer25d/puppets/puppetCraft";

const REMOTION_ROOT = fs.existsSync(path.resolve(process.cwd(), "src", "Root.tsx"))
  ? process.cwd()
  : path.resolve(process.cwd(), "remotion-engine");
const REPO_ROOT = path.resolve(REMOTION_ROOT, "..");
const PROPS_JSON_PATH = path.join(
  REPO_ROOT,
  "output",
  "december_sky_short",
  "december_sky_props.json"
);

const assertValidRelAssetPath = (relPath: string | undefined, prefix: string) => {
  assert.ok(relPath && relPath.length > 0, "Expected non-empty asset ref");
  assert.equal(relPath.startsWith("/"), false, `Asset path must be relative: ${relPath}`);
  assert.equal(relPath.includes(".."), false, `Asset path must not traverse: ${relPath}`);
  assert.equal(relPath.includes("\\"), false, `Asset path must use POSIX slashes: ${relPath}`);
  assert.ok(relPath.startsWith(prefix), `Asset path ${relPath} must start with ${prefix}`);
};

test("DecemberSkyVerticalShort validates default props, standalone punchline end, and optional CTA", () => {
  const parsed = decemberSkyVerticalShortSchema.safeParse(DECEMBER_SKY_VERTICAL_DEFAULT_PROPS);
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));
  assert.equal(DECEMBER_SKY_VERTICAL_DEFAULT_PROPS.includeEndCard, false);
  assert.equal(DECEMBER_SKY_VERTICAL_DEFAULT_PROPS.beatFrames.cta, 0);

  const timeline = computeDecemberSkyTimeline(
    DECEMBER_SKY_DEFAULT_BEAT_FRAMES,
    DECEMBER_SKY_VERTICAL_DEFAULT_PROPS.includeEndCard
  );
  assert.equal(timeline.scenes.length, 8);
  assert.equal(timeline.scenesEndFrame, 1556);
  assert.equal(timeline.cta.durationFrames, 0);
  assert.equal(timeline.totalFrames, 1556);

  const withEndCard = decemberSkyVerticalShortSchema.safeParse({
    ...DECEMBER_SKY_VERTICAL_DEFAULT_PROPS,
    includeEndCard: true,
    beatFrames: { ...DECEMBER_SKY_DEFAULT_BEAT_FRAMES, cta: 90 },
  });
  assert.equal(withEndCard.success, true);

  const brokenEndCard = decemberSkyVerticalShortSchema.safeParse({
    ...DECEMBER_SKY_VERTICAL_DEFAULT_PROPS,
    includeEndCard: true,
    beatFrames: { ...DECEMBER_SKY_DEFAULT_BEAT_FRAMES, cta: 10 },
  });
  assert.equal(brokenEndCard.success, false);
});

test("DecemberSkyVerticalShort computes contiguous 1556-frame (51.87s @ 30fps) timeline across 8 scenes", () => {
  const timeline = computeDecemberSkyTimeline(DECEMBER_SKY_DEFAULT_BEAT_FRAMES, false);
  let cursor = 0;
  for (const win of timeline.scenes) {
    assert.equal(win.startFrame, cursor);
    assert.ok(win.durationFrames > 60, `${win.sceneId} duration too short`);
    assert.equal(win.endFrame, cursor + win.durationFrames);
    cursor = win.endFrame;
  }
  assert.equal(cursor, 1556);
  assert.equal(timeline.scenesEndFrame, 1556);
});

test("DecemberSkyVerticalShort captions cover Hit Like, stay >=17f, punctuation-clean, and y in [1320, 1410]", () => {
  const timeline = computeDecemberSkyTimeline(DECEMBER_SKY_DEFAULT_BEAT_FRAMES, false);
  const captions = DECEMBER_SKY_VERTICAL_DEFAULT_PROPS.captions;
  assert.equal(captions.length, 46);

  for (let i = 0; i < captions.length; i++) {
    const cap = captions[i];
    assert.ok(cap.words.length >= 1 && cap.words.length <= 4);
    assert.ok(cap.accentWordIndex < cap.words.length);
    assert.ok(cap.endFrame - cap.startFrame >= 17, `Caption ${i} too brief (${cap.endFrame - cap.startFrame}f)`);
    const y = cap.y ?? 1396;
    assert.ok(y >= 1320 && y <= 1410, `caption ${i} y=${y} out of band`);

    for (const word of cap.words) {
      assert.equal(word, word.toUpperCase());
      assert.equal(/[.,]$/.test(word), false, `Trailing punctuation in word ${word}`);
    }

    if (i > 0) {
      const prev = captions[i - 1];
      assert.ok(cap.startFrame >= prev.endFrame, `Overlapping caption ${i}`);
      const gap = cap.startFrame - prev.endFrame;
      assert.ok(gap <= 18, `Gap ${gap} too large before caption ${i}`);

      const prevScene = timeline.scenes.find(
        (s) => prev.endFrame > s.startFrame && prev.endFrame <= s.endFrame
      );
      const curScene = timeline.scenes.find(
        (s) => cap.startFrame >= s.startFrame && cap.startFrame < s.endFrame
      );
      if (prevScene && curScene && prevScene.sceneId === curScene.sceneId) {
        const isRetrogradeCutClear = prev.words.join(" ") === "WILD OPTICAL ILLUSION";
        if (!isRetrogradeCutClear) {
          assert.equal(gap, 0, `Intra-scene gap ${gap} inside ${curScene.sceneId}`);
        }
      }
    }
  }

  const phrases = captions.map((c) => c.words.join(" "));
  assert.ok(phrases.includes("HIT LIKE AND"), "Expected spoken Hit Like CTA caption");
  const illWin = timeline.scenes.find((s) => s.sceneId === "retrograde_illusion")!;
  const illCutB = illWin.startFrame + Math.round(illWin.durationFrames * DECEMBER_SKY_SCENE_CAMERAS.retrograde_illusion.splitRatio);
  const illCap = captions.find((c) => c.words.join(" ") === "WILD OPTICAL ILLUSION")!;
  assert.ok(illCap.endFrame < illCutB, "WILD OPTICAL ILLUSION must clear before Cut B loop diagram");
});

test("DecemberSkyScenes enforces lowered horizons [1360..1460], right-rail x<=910 callouts, and clear hook bounds", () => {
  for (const sceneId of DECEMBER_SKY_SCENE_IDS) {
    const horizonY = DECEMBER_SKY_SCENE_HORIZONS[sceneId];
    assert.ok(
      horizonY >= 1360 && horizonY <= 1460,
      `${sceneId} horizonY=${horizonY} outside [1360..1460]`
    );
  }

  const { lineupX, lineupY, heroHeadSafeBox } = DECEMBER_SKY_HOOK_BOUNDS;
  const inHeadX = lineupX >= heroHeadSafeBox.xMin && lineupX <= heroHeadSafeBox.xMax;
  const inHeadY = lineupY >= heroHeadSafeBox.yMin && lineupY <= heroHeadSafeBox.yMax;
  assert.equal(inHeadX && inHeadY, false);

  for (const [sceneId, callout] of Object.entries(DECEMBER_SKY_CALLOUTS)) {
    if (!callout) continue;
    assert.ok(callout.anchorX <= 910, `${sceneId} anchorX=${callout.anchorX} > 910`);
    assert.ok(callout.x <= 910, `${sceneId} callout.x=${callout.x} > 910`);
    const pillInHead =
      callout.x >= heroHeadSafeBox.xMin - 40 &&
      callout.x <= heroHeadSafeBox.xMax + 40 &&
      callout.y >= heroHeadSafeBox.yMin - 40 &&
      callout.y <= heroHeadSafeBox.yMax + 40;
    assert.equal(pillInHead, false, `${sceneId} callout overlaps hero face safe zone`);
  }
});

test("DecemberSkyScenes drives continuous motion in both Rover Cut A and Cut B cameras for all 8 beats", () => {
  for (const sceneId of DECEMBER_SKY_SCENE_IDS) {
    const dur = DECEMBER_SKY_DEFAULT_BEAT_FRAMES[sceneId];
    const pair = DECEMBER_SKY_SCENE_CAMERAS[sceneId];
    const cutADur = Math.max(24, Math.round(dur * pair.splitRatio));
    const cutBDur = Math.max(24, dur - cutADur);

    for (const [spec, subDur] of [
      [pair.cutA, cutADur],
      [pair.cutB, cutBDur],
    ] as const) {
      const s0 = computeShotCamera(0, subDur, spec);
      const sMid = computeShotCamera(Math.floor(subDur / 2), subDur, spec);
      const sEnd = computeShotCamera(subDur - 1, subDur, spec);

      const changed =
        Math.abs(sEnd.scale - s0.scale) > 0.01 ||
        Math.abs(sEnd.x - s0.x) > 2 ||
        Math.abs(sEnd.y - s0.y) > 2 ||
        Math.abs(sEnd.tiltDeg - s0.tiltDeg) > 0.05 ||
        Math.abs(sMid.x - s0.x) > 1 ||
        Math.abs(sMid.y - s0.y) > 1;
      assert.equal(changed, true, `${sceneId} camera stationary`);
    }
  }
});

test("DecemberSkyScenes enforces >=160px overscan backdrop rects and overflow visible on SVGs", () => {
  const scenesSrc = fs.readFileSync(
    path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "DecemberSkyScenes.tsx"),
    "utf-8"
  );
  assert.ok(scenesSrc.includes("x={-200}"));
  assert.ok(scenesSrc.includes("width={1480}"));
  assert.ok(scenesSrc.includes("height={2360}"));
  assert.ok(scenesSrc.includes('overflow: "visible"'));
});

test("december_sky_props.json matches schema and resolves VO, BGM, and SFX files on disk when present", async () => {
  assertValidRelAssetPath(DECEMBER_SKY_VERTICAL_DEFAULT_PROPS.audioSrc, "audio/december_sky/");
  assertValidRelAssetPath(DECEMBER_SKY_VERTICAL_DEFAULT_PROPS.bgmSrc, "audio/december_sky/");

  const publicAudioDir = path.join(REMOTION_ROOT, "public", "audio", "december_sky");
  if (fs.existsSync(PROPS_JSON_PATH)) {
    const propsJson = JSON.parse(fs.readFileSync(PROPS_JSON_PATH, "utf-8"));
    const parsed = decemberSkyVerticalShortSchema.safeParse(propsJson);
    assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));

    assert.deepEqual(propsJson.beatFrames, DECEMBER_SKY_DEFAULT_BEAT_FRAMES);
    assert.equal(propsJson.captions.length, 46);
    assert.equal(propsJson.likePopFrame, 1394);

    const meta = await calculateDecemberSkyVerticalShortMetadata({
      props: propsJson,
      defaultProps: DECEMBER_SKY_VERTICAL_DEFAULT_PROPS,
      abortSignal: new AbortController().signal,
      compositionId: "DecemberSkyVerticalShort",
      isRendering: true,
    });
    assert.equal(meta.width, 1080);
    assert.equal(meta.height, 1920);
    assert.equal(meta.fps, 30);
    assert.equal(meta.durationInFrames, 1556);

    assertValidRelAssetPath(propsJson.audioSrc, "audio/december_sky/");
    assertValidRelAssetPath(propsJson.bgmSrc, "audio/december_sky/");
    assert.ok(propsJson.sfxCues.length >= 8);
    for (const cue of propsJson.sfxCues) {
      assertValidRelAssetPath(cue.src, "audio/december_sky/");
    }

    if (fs.existsSync(publicAudioDir)) {
      assert.equal(fs.existsSync(path.join(REMOTION_ROOT, "public", propsJson.audioSrc)), true);
      assert.equal(fs.existsSync(path.join(REMOTION_ROOT, "public", propsJson.bgmSrc)), true);
      for (const cue of propsJson.sfxCues) {
        assert.equal(fs.existsSync(path.join(REMOTION_ROOT, "public", cue.src)), true);
      }
    }
  }
});

test("DecemberSkyThumb and DecemberSkyCoverVertical validate metadata, safe zone, and zero watermarks", async () => {
  assert.equal(decemberSkyThumbSchema.safeParse(DECEMBER_SKY_THUMB_16X9_DEFAULT_PROPS).success, true);
  assert.equal(decemberSkyThumbSchema.safeParse(DECEMBER_SKY_COVER_9X16_DEFAULT_PROPS).success, true);
  assert.ok(DECEMBER_SKY_THUMB_DURATION_SAFE_ZONE.xMin >= 1620);
  assert.ok(DECEMBER_SKY_THUMB_DURATION_SAFE_ZONE.yMin >= 900);

  const m16 = await calculateDecemberSkyThumbMetadata({
    props: DECEMBER_SKY_THUMB_16X9_DEFAULT_PROPS,
    defaultProps: DECEMBER_SKY_THUMB_16X9_DEFAULT_PROPS,
    abortSignal: new AbortController().signal,
    compositionId: "DecemberSkyThumb",
    isRendering: true,
  });
  assert.equal(m16.width, 1920);
  assert.equal(m16.height, 1080);
  assert.equal(m16.durationInFrames, 1);

  const m9 = await calculateDecemberSkyThumbMetadata({
    props: DECEMBER_SKY_COVER_9X16_DEFAULT_PROPS,
    defaultProps: DECEMBER_SKY_COVER_9X16_DEFAULT_PROPS,
    abortSignal: new AbortController().signal,
    compositionId: "DecemberSkyCoverVertical",
    isRendering: true,
  });
  assert.equal(m9.width, 1080);
  assert.equal(m9.height, 1920);
  assert.equal(m9.durationInFrames, 1);

  const thumbSrc = fs.readFileSync(
    path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "DecemberSkyThumb.tsx"),
    "utf-8"
  );
  assert.equal(thumbSrc.includes("Sable Explains"), false);
  assert.equal(thumbSrc.includes("chapterBadge"), false);
});

test("Root.tsx retains all prior compositions and registers DecemberSky compositions", () => {
  const rootSrc = fs.readFileSync(path.join(REMOTION_ROOT, "src", "Root.tsx"), "utf-8");
  const requiredIds = [
    "MasterTalkingHead",
    "StyleShowcase",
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
  ];
  for (const id of requiredIds) {
    assert.ok(rootSrc.includes(`id="${id}"`), `Missing composition ${id}`);
  }
});
