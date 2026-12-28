import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  DEFAULT_THANOS_CAPTIONS,
  SECRET_WARS_THANOS_DEFAULT_PROPS,
  THANOS_DEFAULT_TOTAL_FRAMES,
  THANOS_FPS,
  calculateSecretWarsThanosMetadata,
  computeBgmVolumeAtFrame,
  secretWarsThanosShortSchema,
} from "../compositions/SecretWarsThanosVerticalShort";
import {
  DEFAULT_THANOS_SCENES,
  THANOS_HORIZON_Y,
  THANOS_SAFE_RAIL_X,
  THANOS_STAGE_HEIGHT,
  THANOS_STAGE_WIDTH,
  THANOS_THUMB_CARD,
  THANOS_TRANSITIONS_IN,
} from "../explainer25d/puppets/SecretWarsThanosScenes";
import {
  VERTICAL_CANVAS,
  VERTICAL_SAFE,
  clampElementToZoomSafe,
  computeAutoFitBadge,
  getCenteredCaptionContainerStyle,
  getCenteredThumbnailCardRect,
  getZoomSafeBounds,
} from "../explainer25d/puppets/verticalLayoutSpec";

const resolveRepoRoot = (): string => {
  const candidates = [path.resolve(process.cwd(), ".."), process.cwd()];
  const hit = candidates.find((c) => fs.existsSync(path.join(c, "remotion-engine/src/Root.tsx")));
  assert.ok(hit, `Could not locate repo root from ${candidates.join(", ")}`);
  return hit;
};

const stripComments = (src: string): string =>
  src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");

test("SecretWarsThanosVerticalShort schema, metadata, horizon, rail & 16 contiguous beats", async () => {
  assert.equal(THANOS_STAGE_WIDTH, 1080);
  assert.equal(THANOS_STAGE_HEIGHT, 1920);
  assert.ok(THANOS_HORIZON_Y >= 1380 && THANOS_HORIZON_Y <= 1460, `Horizon ${THANOS_HORIZON_Y} out of bounds`);
  assert.equal(THANOS_SAFE_RAIL_X, 910);
  assert.equal(DEFAULT_THANOS_SCENES.length, 16);
  assert.equal(THANOS_TRANSITIONS_IN["01_thanos_dare"].frames, 0, "Frame 0 must have fadeInFrames === 0");

  // Beat 16 framed SecretWarsLongThumbA card must clear x <= 910, watermark y=148 & captions y=1320
  const cardLeft = THANOS_THUMB_CARD.x - THANOS_THUMB_CARD.width * 0.5;
  const cardRight = THANOS_THUMB_CARD.x + THANOS_THUMB_CARD.width * 0.5;
  const cardTop = THANOS_THUMB_CARD.y - THANOS_THUMB_CARD.height * 0.5;
  const cardBottom = THANOS_THUMB_CARD.y + THANOS_THUMB_CARD.height * 0.5;
  assert.ok(cardLeft >= 40, `Card left ${cardLeft} too close to edge`);
  assert.ok(cardRight <= THANOS_SAFE_RAIL_X, `Card right ${cardRight} violates x <= ${THANOS_SAFE_RAIL_X}`);
  assert.ok(cardTop >= 220, `Card top ${cardTop} collides with watermark zone`);
  assert.ok(cardBottom <= 1260, `Card bottom ${cardBottom} too close to captions`);

  const parsed = secretWarsThanosShortSchema.parse(SECRET_WARS_THANOS_DEFAULT_PROPS);
  assert.equal(parsed.includeEndCard, false);
  assert.equal(parsed.fps, THANOS_FPS);
  assert.equal(parsed.bgmVolume, 0.15);
  assert.equal(parsed.silenceDrops.length, 3);

  const meta = await calculateSecretWarsThanosMetadata({
    props: parsed,
    defaultProps: SECRET_WARS_THANOS_DEFAULT_PROPS,
    abortSignal: new AbortController().signal,
    compositionId: "SecretWarsThanosVerticalShort",
    isRendering: false,
  });
  assert.equal(meta.durationInFrames, THANOS_DEFAULT_TOTAL_FRAMES);
  assert.equal(meta.width, 1080);
  assert.equal(meta.height, 1920);
  assert.equal(meta.fps, 30);

  let cursor = 0;
  for (const sc of parsed.scenes) {
    assert.equal(sc.startFrame, cursor, `Gap/overlap at scene ${sc.id}`);
    assert.ok(sc.endFrame > sc.startFrame, `Empty scene ${sc.id}`);
    cursor = sc.endFrame;
  }
  assert.equal(cursor, THANOS_DEFAULT_TOTAL_FRAMES);

  // Confirm BGM 0.10s (3f) intro swell + 3 surgical dips to 0.02
  const v0 = computeBgmVolumeAtFrame(0, 0.15, parsed.silenceDrops, parsed.totalFrames);
  const v3 = computeBgmVolumeAtFrame(3, 0.15, parsed.silenceDrops, parsed.totalFrames);
  assert.ok(v0 > 0 && v0 < 0.15, `Expected fast intro swell at f0, got ${v0}`);
  assert.equal(v3, 0.15, `Expected full 0.15 BGM volume at 0.10s (f3), got ${v3}`);
  for (const d of parsed.silenceDrops) {
    const mid = Math.round((d.startFrame + d.endFrame) * 0.5);
    assert.equal(computeBgmVolumeAtFrame(mid, 0.15, parsed.silenceDrops, parsed.totalFrames), 0.02);
  }
});

test("Pure-code SVG isolation, useId(), <SecretWarsLongThumbA /> usage & Root.tsx registration", () => {
  const repoRoot = resolveRepoRoot();
  const scenesPath = "remotion-engine/src/explainer25d/puppets/SecretWarsThanosScenes.tsx";
  const compPath = "remotion-engine/src/compositions/SecretWarsThanosVerticalShort.tsx";

  for (const rel of [scenesPath, compPath]) {
    const src = stripComments(fs.readFileSync(path.join(repoRoot, rel), "utf8"));
    assert.equal(/<Img\b|OffthreadVideo/.test(src), false, `${rel} must not use <Img>/OffthreadVideo`);
    assert.equal(/\.(png|jpg|jpeg|webp)\b/i.test(src), false, `${rel} must not import raster PNG/JPG/WEBP`);
    assert.equal(/Math\.random\s*\(/.test(src), false, `${rel} must not use Math.random()`);
    assert.equal(/@keyframes/i.test(src), false, `${rel} must not use CSS @keyframes`);
    assert.equal(/backdropFilter/.test(src), false, `${rel} must not use backdropFilter`);
    assert.equal(/\b(frame|localFrame|globalFrame)\s*%/.test(src), false, `${rel} must not contain frame modulo strobes`);
    assert.equal(
      /NoirAnatomyKit|NoirStage16x9|NoirVisemeMouth|noirMotionV2|noirShotKit/.test(src),
      false,
      `${rel} must remain isolated from Track 1 Noir`
    );
  }

  const scenesSrc = fs.readFileSync(path.join(repoRoot, scenesPath), "utf8");
  assert.ok(scenesSrc.includes("useId()"), "SecretWarsThanosScenes.tsx must scope SVG defs with useId()");
  assert.ok(
    scenesSrc.includes("<ThanosFullSkeletonProp"),
    "Beats 2 and 12 must render sculpted <ThanosFullSkeletonProp />"
  );
  assert.ok(
    scenesSrc.includes("<ThanosAshArmorCollapseProp"),
    "Beats 2 and 12 must render collapsing <ThanosAshArmorCollapseProp />"
  );
  assert.equal(/PG-13/i.test(stripComments(scenesSrc)), false, "Must remove all PG-13 sticky-note joke text");
  assert.equal(/spineCutoutPop/.test(scenesSrc), false, "Must remove tiny floating cartoon spine cutout");
  assert.ok(
    scenesSrc.includes("<SecretWarsLongThumbA"),
    "Beat 16 must render live <SecretWarsLongThumbA /> pure-code SVG component"
  );
  assert.ok(scenesSrc.includes("14:06"), "Beat 16 card must display 14:06 duration pill");

  const compSrc = fs.readFileSync(path.join(repoRoot, compPath), "utf8");
  assert.ok(compSrc.includes("data-fade-in-frames={0}"), "Must declare fadeInFrames === 0");
  assert.ok(
    compSrc.includes("getCenteredCaptionContainerStyle()"),
    "Caption bar must use getCenteredCaptionContainerStyle() for symmetric [170..910] dead-center x=540"
  );
  assert.ok(
    scenesSrc.includes("verticalLayoutSpec"),
    "SecretWarsThanosScenes.tsx must import verticalLayoutSpec"
  );
  assert.ok(
    scenesSrc.includes("computeAutoFitBadge"),
    "SecretWarsThanosScenes.tsx must use computeAutoFitBadge for stamp/pill sizing"
  );
  assert.ok(DEFAULT_THANOS_CAPTIONS.every((c) => (c.y ?? 1358) >= 1320 && (c.y ?? 1358) <= 1410));

  const rootSrc = fs.readFileSync(path.join(repoRoot, "remotion-engine/src/Root.tsx"), "utf8");
  for (const id of [
    "SecretWarsRoverLong2026",
    "SecretWarsLongThumbA",
    "SecretWarsBurgerVerticalShort",
    "SecretWarsThanosVerticalShort",
    "SecretWarsThanosCoverVertical",
  ]) {
    assert.ok(rootSrc.includes(`id="${id}"`), `Root.tsx missing id="${id}"`);
  }

  const thumbPath = "remotion-engine/src/explainer25d/puppets/SecretWarsThanosThumb.tsx";
  const thumbSrc = stripComments(fs.readFileSync(path.join(repoRoot, thumbPath), "utf8"));
  assert.equal(/<Img\b|OffthreadVideo/.test(thumbSrc), false, "Cover must not use <Img>/OffthreadVideo");
  assert.equal(/Math\.random\s*\(|@keyframes|backdropFilter/.test(thumbSrc), false, "Cover must stay pure deterministic SVG");
  assert.equal(/SABLE EXPLAINS/i.test(thumbSrc), false, "Cover must have ZERO watermark");
  assert.equal(/PG-13/i.test(thumbSrc), false, "Cover must have zero PG-13 joke text");
  assert.ok(thumbSrc.includes("useId()"), "Cover must scope SVG defs with useId()");
  assert.ok(thumbSrc.includes("ThanosFullSkeletonProp"), "Cover must feature ThanosFullSkeletonProp");
  assert.ok(thumbSrc.includes("ThanosAshArmorCollapseProp"), "Cover must feature ThanosAshArmorCollapseProp");
});

test("Synced secret_wars_thanos_props.json passes schema, Beat 8 <= 3.8s, 100% word parity & SFX checks", () => {
  const repoRoot = resolveRepoRoot();
  const propsPath = path.join(repoRoot, "output/secret_wars_thanos_short/secret_wars_thanos_props.json");
  assert.ok(fs.existsSync(propsPath), `Missing synced props JSON at ${propsPath}`);

  const raw = fs.readFileSync(propsPath);
  assert.equal(raw.subarray(0, 3).equals(Buffer.from([0xef, 0xbb, 0xbf])), false, "Props JSON must be UTF-8 without BOM");
  const json = JSON.parse(raw.toString("utf8"));
  const parsed = secretWarsThanosShortSchema.parse(json);

  assert.equal(parsed.includeEndCard, false);
  assert.equal(parsed.scenes.length, 16);
  assert.equal(parsed.silenceDrops.length, 3);
  assert.ok(parsed.totalFrames >= 1440 && parsed.totalFrames <= 1560, `Expected 48-52s totalFrames, got ${parsed.totalFrames}`);

  let scCursor = 0;
  for (const sc of parsed.scenes) {
    assert.equal(sc.startFrame, scCursor, `Gap/overlap at scene ${sc.id}`);
    assert.equal(parsed.beatFrames[sc.id], sc.endFrame - sc.startFrame, `beatFrames mismatch at ${sc.id}`);
    scCursor = sc.endFrame;
  }
  assert.equal(scCursor, parsed.totalFrames);
  assert.ok(
    parsed.beatFrames["08_rehook_question"] <= 114,
    `08_rehook_question must be <= 3.8s (114f), got ${parsed.beatFrames["08_rehook_question"]}f`
  );

  // Verify SFX files exist & obey <= 0.42 cap
  assert.ok(parsed.sfxCues.length >= 16, "Expected rich retention SFX cues");
  for (const cue of parsed.sfxCues) {
    assert.ok(cue.volume >= 0 && cue.volume <= 0.42, `SFX volume ${cue.volume} > 0.42`);
    const sfxFile = path.join(repoRoot, "remotion-engine/public", cue.src);
    assert.ok(fs.existsSync(sfxFile), `Missing SFX file on disk: ${sfxFile}`);
  }

  // Verify all 3 silence drops target 0.02 and sit inside composition bounds
  for (const drop of parsed.silenceDrops) {
    assert.equal(drop.targetVolume, 0.02);
    assert.ok(drop.startFrame >= 0 && drop.endFrame < parsed.totalFrames && drop.endFrame > drop.startFrame);
  }

  // Caption format & 100% spoken-word parity check against Whisper transcript JSON
  const danglingArticles = new Set(["A", "AN", "THE", "TO"]);
  const norm = (s: string) => {
    const c = s.toLowerCase().replace(/[^a-z0-9]/g, "");
    const eq: Record<string, string> = {
      dr: "doctor",
      three: "3",
      threeweekold: "3weekold",
      top: "tap",
      link: "linked",
    };
    return eq[c] ?? c;
  };

  let capPrev = 0;
  const capNorms: string[] = [];
  for (const cap of parsed.captions) {
    assert.ok(cap.startFrame >= capPrev, `Caption overlap at f${cap.startFrame}`);
    assert.ok((cap.y ?? 1358) >= 1320 && (cap.y ?? 1358) <= 1410);
    assert.ok(cap.words.length >= 2 && cap.words.length <= 4);
    for (const w of cap.words) {
      assert.equal(/[.,;!]$|^-/.test(w), false, `Stray punctuation in token: ${w}`);
      capNorms.push(norm(w));
    }
    const lastBare = cap.words[cap.words.length - 1].replace(/[^A-Za-z]/g, "").toUpperCase();
    assert.equal(danglingArticles.has(lastBare), false, `Dangling article in ${JSON.stringify(cap.words)}`);
    capPrev = cap.endFrame;
  }
  assert.ok(
    parsed.captions.some((c) => c.words.some((w) => w.endsWith("?"))),
    "Must preserve '?' on question captions"
  );

  // Check exact word parity against Faster-Whisper transcript (collapsing 'three -week -old' -> '3weekold')
  const whisperPath = path.join(repoRoot, "output/secret_wars_thanos_short/secret_wars_thanos_whisper_words.json");
  const wWords = JSON.parse(fs.readFileSync(whisperPath, "utf8")) as Array<{ word: string }>;
  const wNorms: string[] = [];
  for (let i = 0; i < wWords.length; i++) {
    const n = norm(wWords[i].word);
    if (n === "3" && i + 2 < wWords.length && norm(wWords[i + 1].word) === "week" && norm(wWords[i + 2].word) === "old") {
      wNorms.push("3weekold");
      i += 2;
    } else if (n) {
      wNorms.push(n);
    }
  }
  assert.deepEqual(capNorms, wNorms, "100% spoken-word caption parity failed against Whisper words");
});

test("verticalLayoutSpec enforces symmetric [170..910] dead-center, zoom-clamping & auto-fit badges", () => {
  assert.equal(VERTICAL_CANVAS.width, 1080);
  assert.equal(VERTICAL_CANVAS.height, 1920);
  assert.equal(VERTICAL_CANVAS.centerX, 540);
  assert.equal(VERTICAL_SAFE.minX, 170);
  assert.equal(VERTICAL_SAFE.maxX, 910);
  assert.equal(VERTICAL_SAFE.contentWidth, 740);
  assert.equal(VERTICAL_SAFE.minX + VERTICAL_SAFE.contentWidth * 0.5, 540);
  assert.equal(VERTICAL_SAFE.stageBand.horizonY, 1380);
  assert.equal(VERTICAL_SAFE.captionBand.topY, 1320);
  assert.equal(VERTICAL_SAFE.captionBand.bottomY, 1410);

  const capStyle = getCenteredCaptionContainerStyle();
  assert.equal(capStyle.left, 170);
  assert.equal(capStyle.width, 740);
  assert.equal(capStyle.top, 1320);
  assert.equal(capStyle.height, 90);

  const cardRect = getCenteredThumbnailCardRect();
  assert.equal(cardRect.centerX, 540);
  assert.equal(cardRect.left, 170);
  assert.equal(cardRect.right, 910);
  assert.equal(cardRect.width, 740);
  assert.equal(cardRect.height, 416);

  const zBounds = getZoomSafeBounds(1.24);
  assert.ok(zBounds.minX >= 170 && zBounds.maxX <= 910);
  assert.ok(zBounds.minY >= VERTICAL_SAFE.topHudEndY && zBounds.maxY <= VERTICAL_SAFE.captionBand.topY);

  const clampedLeft = clampElementToZoomSafe(80, 440, 270, 145, 1.12);
  assert.ok(clampedLeft.x - 135 >= 170, `Clamped left edge ${clampedLeft.x - 135} breached x>=170`);
  const clampedRight = clampElementToZoomSafe(980, 440, 270, 145, 1.12);
  assert.ok(clampedRight.x + 135 <= 910, `Clamped right edge ${clampedRight.x + 135} breached x<=910`);

  const monoBadge = computeAutoFitBadge("NO MONOLOGUE");
  assert.ok(monoBadge.width <= 720 && monoBadge.fontSize >= 28);
  assert.ok("NO MONOLOGUE".length * monoBadge.fontSize * 0.68 + 88 <= monoBadge.width + 2);

  const rehookBadge = computeAutoFitBadge("HOW DO YOU\nBEAT GOD?");
  assert.ok(rehookBadge.width <= 720 && rehookBadge.fontSize >= 28);
  assert.ok("HOW DO YOU".length * rehookBadge.fontSize * 0.68 + 88 <= rehookBadge.width + 2);
});
