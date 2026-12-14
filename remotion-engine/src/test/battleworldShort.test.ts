import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  BATTLEWORLD_VERTICAL_DEFAULT_PROPS,
  battleworldVerticalShortSchema,
  calculateBattleworldVerticalShortMetadata,
  computeBattleworldTimeline,
} from "../compositions/BattleworldVerticalShort";
import {
  BATTLEWORLD_DEFAULT_BEAT_FRAMES,
  BATTLEWORLD_HOOK_BOUNDS,
  BATTLEWORLD_SCENE_CALLOUTS,
  BATTLEWORLD_SCENE_CAMERAS,
  BATTLEWORLD_SCENE_HORIZONS,
  BATTLEWORLD_SCENE_IDS,
} from "../explainer25d/puppets/BattleworldScenes";
import {
  BATTLEWORLD_COVER_9X16_DEFAULT_PROPS,
  BATTLEWORLD_THUMB_16X9_DEFAULT_PROPS,
  BATTLEWORLD_THUMB_DURATION_SAFE_ZONE,
  battleworldThumbSchema,
  calculateBattleworldThumbMetadata,
} from "../explainer25d/puppets/BattleworldThumb";
import { computeShotCamera } from "../explainer25d/puppets/puppetCraft";

const REMOTION_ROOT = fs.existsSync(path.resolve(process.cwd(), "src", "Root.tsx"))
  ? process.cwd()
  : path.resolve(process.cwd(), "remotion-engine");
const REPO_ROOT = path.resolve(REMOTION_ROOT, "..");
const PROPS_JSON_PATH = path.join(
  REPO_ROOT,
  "output",
  "battleworld_short",
  "battleworld_props.json"
);

test("BattleworldVerticalShort validates default props, standalone punchline end, and optional CTA", () => {
  const parsed = battleworldVerticalShortSchema.safeParse(BATTLEWORLD_VERTICAL_DEFAULT_PROPS);
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));
  assert.equal(BATTLEWORLD_VERTICAL_DEFAULT_PROPS.includeEndCard, false);
  assert.equal(BATTLEWORLD_VERTICAL_DEFAULT_PROPS.beatFrames.cta, 0);

  const timeline = computeBattleworldTimeline(
    BATTLEWORLD_DEFAULT_BEAT_FRAMES,
    BATTLEWORLD_VERTICAL_DEFAULT_PROPS.includeEndCard
  );
  assert.equal(timeline.scenes.length, 8);
  assert.equal(timeline.scenesEndFrame, 1518);
  assert.equal(timeline.cta.durationFrames, 0);
  assert.equal(timeline.totalFrames, 1518);

  const withEndCard = battleworldVerticalShortSchema.safeParse({
    ...BATTLEWORLD_VERTICAL_DEFAULT_PROPS,
    includeEndCard: true,
    beatFrames: { ...BATTLEWORLD_DEFAULT_BEAT_FRAMES, cta: 90 },
  });
  assert.equal(withEndCard.success, true);

  const brokenEndCard = battleworldVerticalShortSchema.safeParse({
    ...BATTLEWORLD_VERTICAL_DEFAULT_PROPS,
    includeEndCard: true,
    beatFrames: { ...BATTLEWORLD_DEFAULT_BEAT_FRAMES, cta: 10 },
  });
  assert.equal(brokenEndCard.success, false);
});

test("BattleworldVerticalShort computes contiguous 1518-frame (50.60s @ 30fps) timeline across 8 scenes", () => {
  const timeline = computeBattleworldTimeline(BATTLEWORLD_DEFAULT_BEAT_FRAMES, false);
  let cursor = 0;
  for (const win of timeline.scenes) {
    assert.equal(win.startFrame, cursor);
    assert.ok(win.durationFrames > 60, `${win.sceneId} duration too short`);
    assert.equal(win.endFrame, cursor + win.durationFrames);
    cursor = win.endFrame;
  }
  assert.equal(cursor, 1518);
  assert.equal(timeline.scenesEndFrame, 1518);
});

test("BattleworldVerticalShort captions stay uppercase, punctuation-clean, gapless in beats, and y in [1320, 1410]", () => {
  const timeline = computeBattleworldTimeline(BATTLEWORLD_DEFAULT_BEAT_FRAMES, false);
  const captions = BATTLEWORLD_VERTICAL_DEFAULT_PROPS.captions;
  assert.equal(captions.length, 43);

  for (let i = 0; i < captions.length; i++) {
    const cap = captions[i];
    assert.ok(cap.words.length >= 1 && cap.words.length <= 4);
    assert.ok(cap.accentWordIndex < cap.words.length);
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
      assert.ok(gap <= 24, `Gap ${gap} too large before caption ${i}`);

      const prevScene = timeline.scenes.find(
        (s) => prev.endFrame > s.startFrame && prev.endFrame <= s.endFrame
      );
      const curScene = timeline.scenes.find(
        (s) => cap.startFrame >= s.startFrame && cap.startFrame < s.endFrame
      );
      if (prevScene && curScene && prevScene.sceneId === curScene.sceneId) {
        const isWallCutClearance = prev.words.join(" ") === "STRIKES FROM THE SKY";
        if (!isWallCutClearance) {
          assert.equal(gap, 0, `Intra-scene gap ${gap} inside ${curScene.sceneId}`);
        }
      }
    }
  }

  const joinedPhrases = captions.map((c) => c.words.join(" "));
  const avengersIdx = joinedPhrases.indexOf("THE AVENGERS");
  assert.ok(avengersIdx >= 0 && joinedPhrases[avengersIdx + 1] === "COULDN'T SAVE YOU");
  const memIdx = joinedPhrases.indexOf("EVERYONE'S MEMORIES");
  assert.ok(
    memIdx > 0 &&
      joinedPhrases[memIdx - 1] === "DOOM REWRITES" &&
      joinedPhrases[memIdx + 1] === "WHENEVER REALITY CRACKS"
  );
  const stepWin = timeline.scenes.find((s) => s.sceneId === "step_out_of_line")!;
  const wallCutFrame = stepWin.startFrame + Math.round(stepWin.durationFrames * BATTLEWORLD_SCENE_CAMERAS.step_out_of_line.splitRatio);
  const strikesCap = captions.find((c) => c.words.join(" ") === "STRIKES FROM THE SKY")!;
  assert.ok(
    strikesCap.endFrame < wallCutFrame,
    `STRIKES FROM THE SKY (${strikesCap.endFrame}) must clear before wall cut (${wallCutFrame})`
  );
});

test("BattleworldScenes enforces lowered horizons [1360..1460], right-rail x<=910 callouts, and clear hook bounds", () => {
  for (const sceneId of BATTLEWORLD_SCENE_IDS) {
    const horizonY = BATTLEWORLD_SCENE_HORIZONS[sceneId];
    assert.ok(
      horizonY >= 1360 && horizonY <= 1460,
      `${sceneId} horizonY=${horizonY} outside [1360..1460]`
    );
  }

  const { crestX, crestY, heroHeadSafeBox } = BATTLEWORLD_HOOK_BOUNDS;
  const inHeadX = crestX >= heroHeadSafeBox.xMin && crestX <= heroHeadSafeBox.xMax;
  const inHeadY = crestY >= heroHeadSafeBox.yMin && crestY <= heroHeadSafeBox.yMax;
  assert.equal(inHeadX && inHeadY, false);

  for (const [sceneId, callout] of Object.entries(BATTLEWORLD_SCENE_CALLOUTS)) {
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

test("BattleworldScenes drives continuous motion in both Rover Cut A and Cut B cameras for all 8 beats", () => {
  for (const sceneId of BATTLEWORLD_SCENE_IDS) {
    const dur = BATTLEWORLD_DEFAULT_BEAT_FRAMES[sceneId];
    const pair = BATTLEWORLD_SCENE_CAMERAS[sceneId];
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

test("BattleworldScenes enforces >=160px overscan backdrop rects and overflow visible on SVGs", () => {
  const scenesSrc = fs.readFileSync(
    path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "BattleworldScenes.tsx"),
    "utf-8"
  );
  assert.ok(scenesSrc.includes("x={-160}") || scenesSrc.includes("x={-200}"));
  assert.ok(scenesSrc.includes("width={1400}") || scenesSrc.includes("width={1480}"));
  assert.ok(scenesSrc.includes("height={2240}") || scenesSrc.includes("height={2360}"));
  assert.ok(scenesSrc.includes('overflow: "visible"'));
});

const assertValidRelAssetPath = (relPath: string | undefined, prefix: string) => {
  assert.ok(relPath && relPath.length > 0, "Expected non-empty asset ref");
  assert.equal(relPath.startsWith("/"), false, `Asset path must be relative: ${relPath}`);
  assert.equal(relPath.includes(".."), false, `Asset path must not traverse: ${relPath}`);
  assert.equal(relPath.includes("\\"), false, `Asset path must use POSIX slashes: ${relPath}`);
  assert.ok(relPath.startsWith(prefix), `Asset path ${relPath} must start with ${prefix}`);
};

test("battleworld_props.json matches schema and resolves VO, BGM, and SFX files on disk when present", async () => {
  assertValidRelAssetPath(BATTLEWORLD_VERTICAL_DEFAULT_PROPS.audioSrc, "audio/battleworld/");
  assertValidRelAssetPath(BATTLEWORLD_VERTICAL_DEFAULT_PROPS.bgmSrc, "audio/battleworld/");

  const publicAudioDir = path.join(REMOTION_ROOT, "public", "audio", "battleworld");
  if (fs.existsSync(PROPS_JSON_PATH)) {
    const propsJson = JSON.parse(fs.readFileSync(PROPS_JSON_PATH, "utf-8"));
    const parsed = battleworldVerticalShortSchema.safeParse(propsJson);
    assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));

    assert.deepEqual(propsJson.beatFrames, BATTLEWORLD_DEFAULT_BEAT_FRAMES);
    assert.equal(propsJson.captions.length, 43);

    const meta = await calculateBattleworldVerticalShortMetadata({
      props: propsJson,
      defaultProps: BATTLEWORLD_VERTICAL_DEFAULT_PROPS,
      abortSignal: new AbortController().signal,
      compositionId: "BattleworldVerticalShort",
      isRendering: true,
    });
    assert.equal(meta.width, 1080);
    assert.equal(meta.height, 1920);
    assert.equal(meta.fps, 30);
    assert.equal(meta.durationInFrames, 1518);

    assertValidRelAssetPath(propsJson.audioSrc, "audio/battleworld/");
    assertValidRelAssetPath(propsJson.bgmSrc, "audio/battleworld/");
    assert.ok(propsJson.sfxCues.length >= 8);
    for (const cue of propsJson.sfxCues) {
      assertValidRelAssetPath(cue.src, "audio/battleworld/");
    }

    if (fs.existsSync(publicAudioDir)) {
      assert.equal(fs.existsSync(path.join(REMOTION_ROOT, "public", propsJson.audioSrc)), true);
      assert.equal(fs.existsSync(path.join(REMOTION_ROOT, "public", propsJson.bgmSrc)), true);
      for (const cue of propsJson.sfxCues) {
        assert.equal(
          fs.existsSync(path.join(REMOTION_ROOT, "public", cue.src)),
          true,
          `Missing SFX ${cue.src}`
        );
      }
    }
  }
});

test("BattleworldThumb and BattleworldCoverVertical validate metadata, safe zone, and zero watermarks", async () => {
  assert.equal(battleworldThumbSchema.safeParse(BATTLEWORLD_THUMB_16X9_DEFAULT_PROPS).success, true);
  assert.equal(battleworldThumbSchema.safeParse(BATTLEWORLD_COVER_9X16_DEFAULT_PROPS).success, true);
  assert.ok(BATTLEWORLD_THUMB_DURATION_SAFE_ZONE.xMin >= 1620);
  assert.ok(BATTLEWORLD_THUMB_DURATION_SAFE_ZONE.yMin >= 900);

  const m16 = await calculateBattleworldThumbMetadata({
    props: BATTLEWORLD_THUMB_16X9_DEFAULT_PROPS,
    defaultProps: BATTLEWORLD_THUMB_16X9_DEFAULT_PROPS,
    abortSignal: new AbortController().signal,
    compositionId: "BattleworldThumb",
    isRendering: true,
  });
  assert.equal(m16.width, 1920);
  assert.equal(m16.height, 1080);
  assert.equal(m16.durationInFrames, 1);

  const m9 = await calculateBattleworldThumbMetadata({
    props: BATTLEWORLD_COVER_9X16_DEFAULT_PROPS,
    defaultProps: BATTLEWORLD_COVER_9X16_DEFAULT_PROPS,
    abortSignal: new AbortController().signal,
    compositionId: "BattleworldCoverVertical",
    isRendering: true,
  });
  assert.equal(m9.width, 1080);
  assert.equal(m9.height, 1920);
  assert.equal(m9.durationInFrames, 1);

  const thumbSrc = fs.readFileSync(
    path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "BattleworldThumb.tsx"),
    "utf-8"
  );
  assert.equal(thumbSrc.includes("Sable Explains"), false);
  assert.equal(thumbSrc.includes("chapterBadge"), false);
  assert.equal(thumbSrc.includes("watermark.text"), false);
});

test("Root.tsx retains all prior compositions and registers Battleworld compositions", () => {
  const rootSrc = fs.readFileSync(path.join(REMOTION_ROOT, "src", "Root.tsx"), "utf-8");
  const requiredIds = [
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
    "SecretWarsPart2Puppets",
    "SecretWarsPart2Thumb",
    "BattleworldVerticalShort",
    "BattleworldThumb",
    "BattleworldCoverVertical",
  ];
  for (const id of requiredIds) {
    assert.ok(rootSrc.includes(`id="${id}"`), `Missing composition ${id}`);
  }
});
