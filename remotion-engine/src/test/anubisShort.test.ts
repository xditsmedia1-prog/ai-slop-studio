import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  ANUBIS_VERTICAL_DEFAULT_PROPS,
  anubisVerticalShortSchema,
  calculateAnubisVerticalShortMetadata,
  computeAnubisTimeline,
} from "../compositions/AnubisVerticalShort";
import {
  ANUBIS_DEFAULT_BEAT_FRAMES,
  ANUBIS_SCALES_HOOK_BOUNDS,
  ANUBIS_SCENE_CALLOUTS,
  ANUBIS_SCENE_CAMERAS,
  ANUBIS_SCENE_HORIZONS,
  ANUBIS_SCENE_IDS,
} from "../explainer25d/puppets/AnubisScenes";
import {
  WARM_INK,
  buildCartoonMouthPath,
  buildWedgeBrowPath,
  computeShotCamera,
  getShadowOffsetProps,
  isBlinking,
  popOvershoot,
  type BrowExpression,
} from "../explainer25d/puppets/puppetCraft";

test("ANUBIS_VERTICAL_DEFAULT_PROPS passes schema and syncs metadata to 1275 frames (1080x1920 @ 30fps)", async () => {
  const parsed = anubisVerticalShortSchema.safeParse(ANUBIS_VERTICAL_DEFAULT_PROPS);
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));

  const meta = await calculateAnubisVerticalShortMetadata({
    props: ANUBIS_VERTICAL_DEFAULT_PROPS,
    defaultProps: ANUBIS_VERTICAL_DEFAULT_PROPS,
    compositionId: "AnubisVerticalShort",
    abortSignal: new AbortController().signal,
    isRendering: false,
  });
  assert.equal(meta.width, 1080);
  assert.equal(meta.height, 1920);
  assert.equal(meta.fps, 30);
  assert.equal(meta.durationInFrames, 1275);

  // Accepts explicit audio, bgm, sfxCues, and custom beatFrames
  const custom = {
    ...ANUBIS_VERTICAL_DEFAULT_PROPS,
    audioSrc: "audio/anubis/anubis_vo.wav",
    bgmSrc: "audio/anubis/anubis_bgm.wav",
    sfxCues: [{ src: "audio/anubis/chomp.wav", startFrame: 868, volume: 0.8 }],
    beatFrames: { ...ANUBIS_DEFAULT_BEAT_FRAMES, scales_hook: 150 },
  };
  assert.equal(anubisVerticalShortSchema.safeParse(custom).success, true);
  const customMeta = await calculateAnubisVerticalShortMetadata({
    props: custom,
    defaultProps: ANUBIS_VERTICAL_DEFAULT_PROPS,
    compositionId: "AnubisVerticalShort",
    abortSignal: new AbortController().signal,
    isRendering: false,
  });
  assert.equal(customMeta.durationInFrames, 1245);
});

test("anubisVerticalShortSchema rejects invalid beatFrames, malformed captions, unsafe caption Y, and invalid sfxCues", () => {
  const base = ANUBIS_VERTICAL_DEFAULT_PROPS;

  // 1. Zero or negative beat duration
  assert.equal(
    anubisVerticalShortSchema.safeParse({
      ...base,
      beatFrames: { ...base.beatFrames, scales_hook: 0 },
    }).success,
    false
  );
  assert.equal(
    anubisVerticalShortSchema.safeParse({
      ...base,
      beatFrames: { ...base.beatFrames, ammit_monster: -15 },
    }).success,
    false
  );
  assert.equal(
    anubisVerticalShortSchema.safeParse({
      ...base,
      beatFrames: { ...base.beatFrames, cta: 15 },
    }).success,
    false
  );

  // 2. Malformed caption range (startFrame >= endFrame)
  assert.equal(
    anubisVerticalShortSchema.safeParse({
      ...base,
      captions: [
        { startFrame: 50, endFrame: 30, words: ["ONE", "TWO"], accentWordIndex: 0, accentColor: "#FFD166" },
      ],
    }).success,
    false
  );

  // 3. Overlapping captions
  assert.equal(
    anubisVerticalShortSchema.safeParse({
      ...base,
      captions: [
        { startFrame: 0, endFrame: 60, words: ["ONE", "TWO"], accentWordIndex: 0, accentColor: "#FFD166" },
        { startFrame: 45, endFrame: 90, words: ["THREE", "FOUR"], accentWordIndex: 1, accentColor: "#FF6B6B" },
      ],
    }).success,
    false
  );

  // 4. Out-of-bounds accentWordIndex
  assert.equal(
    anubisVerticalShortSchema.safeParse({
      ...base,
      captions: [
        { startFrame: 0, endFrame: 30, words: ["ONE", "TWO"], accentWordIndex: 3, accentColor: "#FFD166" },
      ],
    }).success,
    false
  );

  // 5. Caption y outside safe zone [1200, 1440]
  assert.equal(
    anubisVerticalShortSchema.safeParse({
      ...base,
      captions: [
        { startFrame: 0, endFrame: 30, words: ["TOO", "HIGH"], accentWordIndex: 0, accentColor: "#FFD166", y: 1120 },
      ],
    }).success,
    false
  );
  assert.equal(
    anubisVerticalShortSchema.safeParse({
      ...base,
      captions: [
        { startFrame: 0, endFrame: 30, words: ["TOO", "LOW"], accentWordIndex: 0, accentColor: "#FFD166", y: 1560 },
      ],
    }).success,
    false
  );

  // 6. Caption exceeding totalFrames
  assert.equal(
    anubisVerticalShortSchema.safeParse({
      ...base,
      captions: [
        { startFrame: 1200, endFrame: 1320, words: ["PAST", "END"], accentWordIndex: 0, accentColor: "#FFD166" },
      ],
    }).success,
    false
  );

  // 7. SFX cue at or past totalFrames
  assert.equal(
    anubisVerticalShortSchema.safeParse({
      ...base,
      sfxCues: [{ src: "audio/sfx.wav", startFrame: 1275 }],
    }).success,
    false
  );

  // 8. Watermark bounds (valid y in 96..220 and opacity in 0.1..0.8; invalid rejected)
  assert.equal(
    anubisVerticalShortSchema.safeParse({
      ...base,
      watermark: { text: "@YOUR_CHANNEL", opacity: 0.36, y: 148 },
    }).success,
    true
  );
  assert.equal(
    anubisVerticalShortSchema.safeParse({
      ...base,
      watermark: { text: "@YOUR_CHANNEL", opacity: 0.36, y: 80 },
    }).success,
    false
  );
  assert.equal(
    anubisVerticalShortSchema.safeParse({
      ...base,
      watermark: { text: "@YOUR_CHANNEL", opacity: 0.36, y: 240 },
    }).success,
    false
  );
  assert.equal(
    anubisVerticalShortSchema.safeParse({
      ...base,
      watermark: { text: "@YOUR_CHANNEL", opacity: 0.9, y: 148 },
    }).success,
    false
  );
});

test("Anubis timeline starts at 0, has zero gaps/overlaps, ends scenes at 1125, and totals 1275 frames", () => {
  const timeline = computeAnubisTimeline(ANUBIS_VERTICAL_DEFAULT_PROPS.beatFrames);
  assert.equal(timeline.scenes.length, 7);
  assert.equal(timeline.scenes[0].startFrame, 0);

  let cursor = 0;
  for (const scene of timeline.scenes) {
    assert.equal(scene.startFrame, cursor, `Gap/overlap before ${scene.sceneId}`);
    assert.ok(scene.durationFrames > 0);
    assert.equal(scene.endFrame, scene.startFrame + scene.durationFrames);
    cursor = scene.endFrame;
  }

  assert.equal(timeline.scenesEndFrame, 1125);
  assert.equal(timeline.cta.startFrame, 1125);
  assert.equal(timeline.cta.durationFrames, 150);
  assert.equal(timeline.cta.endFrame, 1275);
  assert.equal(timeline.totalFrames, 1275);

  // Verify default captions have 2-4 words per chunk and cover the narration cleanly with zero overlaps
  const joinedWords: string[] = [];
  for (let i = 0; i < ANUBIS_VERTICAL_DEFAULT_PROPS.captions.length; i++) {
    const cap = ANUBIS_VERTICAL_DEFAULT_PROPS.captions[i];
    assert.ok(cap.words.length >= 2 && cap.words.length <= 4, `Chunk ${i} word count out of 2..4`);
    assert.ok(cap.endFrame <= timeline.scenesEndFrame, `Caption ${i} overlaps CTA`);
    if (i > 0) {
      assert.ok(cap.startFrame >= ANUBIS_VERTICAL_DEFAULT_PROPS.captions[i - 1].endFrame);
    }
    joinedWords.push(...cap.words);
  }
  const transcript = joinedWords.join(" ");
  assert.ok(transcript.includes("BORN AS ANUBIS"));
  assert.ok(transcript.includes("OSIRIS WAS MURDERED"));
  assert.ok(transcript.includes("HALL OF TWO TRUTHS"));
  assert.ok(transcript.includes("LIGHTER THAN THE FEATHER?"));
  assert.ok(transcript.includes("WALK INTO PARADISE"));
  assert.ok(transcript.includes("HEART TO AMMIT"));
  assert.ok(transcript.includes("COULDN'T BRIBE YOU"));
});

test("Shorts safe-zone, right-rail clearance (x <= 910), clean punctuation, and >= 70% horizon invariants hold", () => {
  for (const cap of ANUBIS_VERTICAL_DEFAULT_PROPS.captions) {
    const y = cap.y ?? 1365;
    assert.ok(y >= 1200 && y <= 1440, `Caption y=${y} violates [1200, 1440]`);
    assert.ok(y >= 1320 && y <= 1410, `Default caption y=${y} expected inside [1320, 1410]`);
    for (const word of cap.words) {
      assert.equal(/[,.]$/.test(word), false, `Caption word "${word}" must not end with trailing comma/period`);
    }
  }

  assert.ok(
    ANUBIS_SCALES_HOOK_BOUNDS.rightPanEdgeSvgX <= 910,
    `Scene 1 rightPanEdgeSvgX (${ANUBIS_SCALES_HOOK_BOUNDS.rightPanEdgeSvgX}) exceeds 910`
  );
  assert.ok(
    ANUBIS_SCALES_HOOK_BOUNDS.maxFeatherPanWorldX <= 910,
    `Scene 1 maxFeatherPanWorldX (${ANUBIS_SCALES_HOOK_BOUNDS.maxFeatherPanWorldX}) exceeds 910`
  );

  for (const sceneId of ANUBIS_SCENE_IDS) {
    const horizonY = ANUBIS_SCENE_HORIZONS[sceneId];
    assert.ok(
      horizonY >= 1344 && horizonY >= 1380 && horizonY <= 1460,
      `${sceneId} horizonY=${horizonY} must lie inside [1380, 1460] (>= 70% of 1920)`
    );
  }

  const minX = 80;
  const maxX = 1080 - 80;
  const minY = 180;
  const maxY = 1920 - 480; // 1440

  const calloutEntries = Object.entries(ANUBIS_SCENE_CALLOUTS);
  assert.ok(calloutEntries.length >= 4);

  for (const [sceneId, callout] of calloutEntries) {
    assert.ok(callout, `Missing callout for ${sceneId}`);
    assert.ok(
      callout.x >= minX && callout.x <= maxX,
      `${sceneId} callout.x (${callout.x}) outside [${minX}, ${maxX}]`
    );
    assert.ok(
      callout.anchorX >= minX && callout.anchorX <= maxX,
      `${sceneId} callout.anchorX (${callout.anchorX}) outside [${minX}, ${maxX}]`
    );
    assert.ok(
      callout.y >= minY && callout.y <= maxY,
      `${sceneId} callout.y (${callout.y}) outside [${minY}, ${maxY}]`
    );
    assert.ok(
      callout.anchorY >= minY && callout.anchorY <= maxY,
      `${sceneId} callout.anchorY (${callout.anchorY}) outside [${minY}, ${maxY}]`
    );
  }
});

test("computeShotCamera maintains continuous non-zero motion (> 0.015 scale or pan delta) across all 7 scenes", () => {
  for (const sceneId of ANUBIS_SCENE_IDS) {
    const dur = ANUBIS_DEFAULT_BEAT_FRAMES[sceneId];
    const spec = ANUBIS_SCENE_CAMERAS[sceneId];
    const startCam = computeShotCamera(0, dur, spec);
    const midCam = computeShotCamera(Math.round(dur * 0.4), dur, spec);
    const endCam = computeShotCamera(dur - 1, dur, spec);

    const scaleDelta = Math.abs(endCam.scale - startCam.scale);
    const panDeltaNorm = Math.hypot(endCam.x - startCam.x, endCam.y - startCam.y) / 1080;

    assert.ok(
      scaleDelta > 0.015 || panDeltaNorm > 0.015,
      `${sceneId} lacks continuous motion: scaleDelta=${scaleDelta.toFixed(4)}, panDeltaNorm=${panDeltaNorm.toFixed(4)}`
    );

    // Ensure midpoint actually moves (not frozen until last frame)
    const midMove = Math.abs(midCam.scale - startCam.scale) + Math.hypot(midCam.x - startCam.x, midCam.y - startCam.y);
    assert.ok(midMove > 0.5, `${sceneId} frozen at 40% midpoint`);
  }
});

test("puppetCraft helpers enforce warm ink weight ratio, tapered brows, asymmetric mouths, popOvershoot, and staggered blink", () => {
  assert.equal(WARM_INK, "#241726");
  const shadow = getShadowOffsetProps(4.5, 1.95);
  assert.ok(shadow.strokeWidth / 4.5 >= 1.8 && shadow.strokeWidth / 4.5 <= 2.2);
  assert.ok(shadow.dx > 0 && shadow.dy > 0);

  const expressions: BrowExpression[] = ["neutral", "worried", "stern", "confident", "shocked"];
  for (const exp of expressions) {
    const lb = buildWedgeBrowPath("left", exp);
    const rb = buildWedgeBrowPath("right", exp);
    const m = buildCartoonMouthPath(exp);
    assert.ok(lb.startsWith("M ") && lb.endsWith("Z"));
    assert.ok(rb.startsWith("M ") && rb.endsWith("Z"));
    assert.ok(m.startsWith("M "));
  }
  const talkingMouth = buildCartoonMouthPath("neutral", { talkOpen: 0.7 });
  assert.ok(talkingMouth.endsWith("Z"));

  // popOvershoot curve check: 0.72 -> ~1.12 -> ~0.96 -> 1.0
  assert.equal(Number(popOvershoot(0, 0, 14).toFixed(2)), 0.72);
  assert.ok(popOvershoot(5, 0, 14) > 1.08);
  assert.ok(popOvershoot(10, 0, 14) <= 1.0);
  assert.equal(Number(popOvershoot(14, 0, 14).toFixed(2)), 1.0);

  // Deterministic blink: 3-frame closed blink inside [96, 120] window, staggered across seeds
  let blinksSeedA = 0;
  let blinksSeedB = 0;
  let syncCount = 0;
  for (let f = 0; f < 240; f++) {
    const a = isBlinking(f, 7);
    const b = isBlinking(f, 41);
    if (a) blinksSeedA++;
    if (b) blinksSeedB++;
    if (a && b) syncCount++;
  }
  assert.ok(blinksSeedA >= 6 && blinksSeedA <= 9);
  assert.ok(blinksSeedB >= 6 && blinksSeedB <= 9);
  assert.equal(syncCount, 0, "Different character seeds must not blink in sync");
});

test("Root.tsx retains all 14 existing compositions plus #15 AnubisVerticalShort", () => {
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
  ];
  for (const id of expectedIds) {
    assert.ok(rootSrc.includes(`id="${id}"`), `Root.tsx missing composition id="${id}"`);
  }
});
