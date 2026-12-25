import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  BURGER_DEFAULT_DURATION_FRAMES,
  BURGER_FPS,
  DEFAULT_BURGER_CAPTIONS,
  SECRET_WARS_BURGER_DEFAULT_PROPS,
  secretWarsBurgerShortSchema,
} from "../compositions/SecretWarsBurgerVerticalShort";
import {
  BURGER_HORIZON_Y,
  BURGER_SAFE_RAIL_X,
  BURGER_STAGE_HEIGHT,
  BURGER_STAGE_WIDTH,
  DEFAULT_BURGER_SCENES,
} from "../explainer25d/puppets/SecretWarsBurgerScenes";

const resolveRepoRoot = (): string => {
  const candidates = [path.resolve(process.cwd(), ".."), process.cwd()];
  const hit = candidates.find((c) => fs.existsSync(path.join(c, "remotion-engine/src/Root.tsx")));
  assert.ok(hit, `Could not locate repo root from ${candidates.join(", ")}`);
  return hit;
};

const stripComments = (src: string): string =>
  src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");

test("SecretWarsBurgerVerticalShort default props, horizon, safe rail & contiguous 13 beats", () => {
  assert.equal(BURGER_STAGE_WIDTH, 1080);
  assert.equal(BURGER_STAGE_HEIGHT, 1920);
  assert.ok(BURGER_HORIZON_Y >= 1380 && BURGER_HORIZON_Y <= 1460, `Horizon ${BURGER_HORIZON_Y} outside 1380..1460`);
  assert.equal(BURGER_SAFE_RAIL_X, 910);
  assert.equal(DEFAULT_BURGER_SCENES.length, 13);

  const parsed = secretWarsBurgerShortSchema.parse(SECRET_WARS_BURGER_DEFAULT_PROPS);
  assert.equal(parsed.bgmEnabled, false);
  assert.equal(parsed.includeEndCard, false);
  assert.equal(parsed.fps, BURGER_FPS);

  // Frame-contiguous scene windows covering [0 .. BURGER_DEFAULT_DURATION_FRAMES]
  let cursor = 0;
  for (const sc of parsed.scenes) {
    assert.equal(sc.startFrame, cursor, `Gap/overlap at scene ${sc.id}`);
    assert.ok(sc.endFrame - sc.startFrame >= 24, `Scene ${sc.id} too short`);
    cursor = sc.endFrame;
  }
  assert.equal(cursor, BURGER_DEFAULT_DURATION_FRAMES);
});

test("Fallback captions obey y=1320..1410, >=45px horizon clearance, zero trailing '.' or ','", () => {
  let prevEnd = 0;
  for (const cap of DEFAULT_BURGER_CAPTIONS) {
    const cy = cap.y ?? 1355;
    assert.ok(cy >= 1320 && cy <= 1410, `Caption y=${cy} outside safe band`);
    assert.ok(
      BURGER_HORIZON_Y - (cy + 34) >= 45,
      `Caption bottom too close to horizon: ${BURGER_HORIZON_Y} - ${cy + 34} < 45`
    );
    assert.ok(cap.startFrame >= prevEnd, `Overlapping caption at f${cap.startFrame}`);
    assert.ok(cap.words.length >= 1 && cap.words.length <= 4, `Caption chunk size out of 1..4`);
    for (const w of cap.words) {
      assert.equal(/[.,;!]$|^-/.test(w), false, `Forbidden punctuation in caption token: ${w}`);
    }
    prevEnd = cap.endFrame;
  }
  assert.ok(
    DEFAULT_BURGER_CAPTIONS.some((c) => c.words.some((w) => w.endsWith("?"))),
    "Question mark '?' must be preserved in captions"
  );
});

test("Pure-code SVG isolation & Root.tsx preservation across SecretWarsBurger files", () => {
  const repoRoot = resolveRepoRoot();
  const relFiles = [
    "remotion-engine/src/explainer25d/puppets/SecretWarsBurgerRigs.tsx",
    "remotion-engine/src/explainer25d/puppets/SecretWarsBurgerScenes.tsx",
    "remotion-engine/src/explainer25d/puppets/SecretWarsBurgerThumb.tsx",
    "remotion-engine/src/compositions/SecretWarsBurgerVerticalShort.tsx",
  ];

  for (const rel of relFiles) {
    const src = stripComments(fs.readFileSync(path.join(repoRoot, rel), "utf8"));
    assert.equal(/<Img\b|OffthreadVideo/.test(src), false, `${rel} must not use <Img>/OffthreadVideo`);
    assert.equal(/\.(png|jpg|jpeg|webp)\b/i.test(src), false, `${rel} must not reference raster images`);
    assert.equal(/Math\.random\s*\(/.test(src), false, `${rel} must not use Math.random()`);
    assert.equal(/@keyframes/i.test(src), false, `${rel} must not use CSS @keyframes`);
    assert.equal(/backdropFilter/.test(src), false, `${rel} must not use backdropFilter`);
    assert.equal(
      /NoirAnatomyKit|NoirStage16x9|NoirVisemeMouth|noirMotionV2|noirShotKit/.test(src),
      false,
      `${rel} must stay isolated from Track 1 Noir`
    );
  }

  const rootSrc = fs.readFileSync(path.join(repoRoot, "remotion-engine/src/Root.tsx"), "utf8");
  for (const id of [
    "MasterTalkingHead",
    "DoomsdayExplainedEssay",
    "DoomChessSpiderVerticalShort",
    "RoverV22Showcase",
    "RoverV23MotionTest",
    "SecretWarsBurgerVerticalShort",
    "SecretWarsBurgerCoverVertical",
    "SecretWarsBurgerThumb",
  ]) {
    assert.ok(rootSrc.includes(`id="${id}"`), `Root.tsx missing id="${id}"`);
  }
});

test("Synced secret_wars_burger_props.json (when present) passes schema, bgmEnabled:false & SFX checks", () => {
  const repoRoot = resolveRepoRoot();
  const propsPath = path.join(repoRoot, "output/secret_wars_burger_short/secret_wars_burger_props.json");
  if (!fs.existsSync(propsPath)) return;

  const raw = fs.readFileSync(propsPath);
  assert.equal(raw.subarray(0, 3).equals(Buffer.from([0xef, 0xbb, 0xbf])), false, "Props JSON must be UTF-8 without BOM");
  const json = JSON.parse(raw.toString("utf8"));
  const parsed = secretWarsBurgerShortSchema.parse(json);

  assert.equal(parsed.bgmEnabled, false, "bgmEnabled must be false (External Music Track Mode)");
  assert.equal(parsed.includeEndCard, false, "includeEndCard must be false (standalone cut)");
  assert.ok(parsed.scenes.length >= 12 && parsed.scenes.length <= 13, `Expected 12-13 spoken scenes, got ${parsed.scenes.length}`);

  let scCursor = 0;
  for (const sc of parsed.scenes) {
    assert.equal(sc.startFrame, scCursor);
    assert.ok(sc.endFrame > sc.startFrame);
    scCursor = sc.endFrame;
  }
  assert.equal(scCursor, parsed.durationInFrames);

  assert.ok(parsed.sfxCues.length >= 10, "Expected >= 10 foley SFX cues");
  for (const cue of parsed.sfxCues) {
    assert.ok(cue.volume >= 0 && cue.volume <= 0.42, `SFX volume ${cue.volume} > 0.42`);
    const sfxFile = path.join(repoRoot, "remotion-engine/public", cue.src);
    assert.ok(fs.existsSync(sfxFile), `Missing SFX file on disk: ${sfxFile}`);
  }

  let capPrev = 0;
  const danglingArticles = new Set(["A", "AN", "THE", "TO"]);
  let victorCount = 0;
  for (const cap of parsed.captions) {
    assert.ok(cap.startFrame >= capPrev, `Caption overlap at f${cap.startFrame}`);
    assert.ok((cap.y ?? 1355) >= 1320 && (cap.y ?? 1355) <= 1410);
    for (const w of cap.words) {
      assert.equal(/[.,;!]$|^-/.test(w), false, `Stray punctuation in synced caption token: ${w}`);
      if (w.toUpperCase() === "VICTOR") victorCount += 1;
    }
    const lastBare = cap.words[cap.words.length - 1].replace(/[^A-Za-z]/g, "").toUpperCase();
    assert.equal(
      danglingArticles.has(lastBare),
      false,
      `Dangling article at end of caption chunk: ${JSON.stringify(cap.words)}`
    );
    capPrev = cap.endFrame;
  }
  assert.equal(victorCount, 1, `Expected ending phrase once (zero repeat), saw VICTOR ${victorCount}x`);
});
