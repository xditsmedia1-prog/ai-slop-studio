import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  DOOM_CHESS_SPIDER_DEFAULT_PROPS,
  calculateDoomChessSpiderMetadata,
  doomChessSpiderShortSchema,
} from "../compositions/doomChessSpiderShort/DoomChessSpiderVerticalShort";
import {
  DOOM_CHESS_COVER_HEADLINE,
  DOOM_CHESS_COVER_HEADLINE_Y_9X16,
} from "../compositions/doomChessSpiderShort/DoomChessSpiderThumb";
import {
  DOOM_CHESS_CAPTIONS,
  DOOM_CHESS_ENDCARD_FRAMES,
  DOOM_CHESS_SCENES,
  DOOM_CHESS_SFX_CUES,
  DOOM_CHESS_STANDALONE_FRAMES,
  DOOM_CHESS_TAIL_FRAMES,
  DOOM_CHESS_VISEMES,
  DOOM_CHESS_VO_FRAMES,
} from "../compositions/doomChessSpiderShort/timelineData";

const resolveEngineRoot = (): string => {
  const candidates = [process.cwd(), path.resolve(process.cwd(), "remotion-engine")];
  const hit = candidates.find((c) => fs.existsSync(path.join(c, "src/Root.tsx")));
  assert.ok(hit, `Could not find remotion-engine root in ${candidates.join(", ")}`);
  return hit;
};

const REFERENCE_SCRIPT =
  "The secret to beating Doctor Doom was hiding on the Avengers: Doomsday poster the whole time. " +
  "Everyone stared at the chess pieces and missed the tiny spider in the corner. " +
  "Maybe Doom missed it too. Why wasn't Spider-Man turned into a chess piece? " +
  "The answer hides in No Way Home. " +
  "When Peter had Doctor Strange wipe his identity, MJ, Ned, even Strange forgot him. " +
  "But we forgot something too — the post-credit scene. " +
  "First, remember Doomsday's ending. Doom builds Battleworld and erases everyone's memories of their old worlds. " +
  "Yet one being in Marvel might still remember everything. No, not Captain America. " +
  "He survives in deep space, his Hive Mind spans the multiverse, and he's obsessed with Spider-Man. " +
  "Venom. What if that drop left on the bar finds Peter in Secret Wars — giving him the Black Suit, and every memory Doom erased? " +
  "Now you see why that spider steps off a black square. " +
  "Doom planned every move in chess. But a spider's move isn't written in any chess book. " +
  "And Spider-Man might be the one who finally topples the king.";

const normalizeTokens = (text: string): string[] =>
  (text.match(/[A-Za-z0-9'-]+/g) ?? []).map((t) => t.toUpperCase());

const stripComments = (src: string): string =>
  src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");

test("doomChessSpiderShort modules enforce pure-code SVG, useId scoping, zero strobes, and Track C v2.0 reuse", () => {
  const root = resolveEngineRoot();
  const dir = path.join(root, "src/compositions/doomChessSpiderShort");
  const files = [
    "timelineData.ts",
    "DoomChessPuppets.tsx",
    "DoomChessScenes.tsx",
    "DoomChessSpiderThumb.tsx",
    "DoomChessSpiderVerticalShort.tsx",
  ];

  let combined = "";
  for (const name of files) {
    const raw = fs.readFileSync(path.join(dir, name), "utf8");
    const src = stripComments(raw);
    combined += `\n${src}`;

    assert.equal(/<Img\b|OffthreadVideo/.test(src), false, `${name} must not use external Img/OffthreadVideo`);
    assert.equal(/Math\.random\s*\(/.test(src), false, `${name} must not use Math.random()`);
    assert.equal(/backdropFilter/.test(src), false, `${name} must not use backdropFilter`);
    assert.equal(/\b(frame|f|localFrame)\s*%/.test(src), false, `${name} must not use modulo frame strobes`);
    assert.equal(
      /NoirAnatomyKit|NoirStage16x9|NoirVisemeMouth|noirMotionV2|NoirPlanetEarth/.test(src),
      false,
      `${name} must stay strictly isolated from Track 1 Noir visual modules`
    );
    assert.equal(
      /<(filter|clipPath|linearGradient|radialGradient)[^>]*\sid="/.test(src),
      false,
      `${name} must scope SVG defs IDs via useId(), never static string literals`
    );
  }

  for (const token of [
    "VirtualCamera25D",
    "ParallaxPlane",
    "PaperGrainOverlay",
    "PaperCutoutGroup",
    "TornPaperMemoryCard",
    "DrawOnMarkerCallout",
    "SplitPinJoint",
    "PASTEL_CRAFT_PALETTES",
    "getActingPoseSpec",
    "getFaceExpressionSpec",
    "expressionPopScale",
    "useId()",
  ]) {
    assert.ok(combined.includes(token), `doomChessSpiderShort must reuse Track C v2.0 primitive: ${token}`);
  }
});

test("External Music Track Mode defaults bgmEnabled=false and gates BGM audio strictly", async () => {
  assert.equal(DOOM_CHESS_SPIDER_DEFAULT_PROPS.bgmEnabled, false, "bgmEnabled must default to false");
  assert.ok(!DOOM_CHESS_SPIDER_DEFAULT_PROPS.bgmSrc, "Default props must not load any BGM track");

  const parsed = doomChessSpiderShortSchema.safeParse(DOOM_CHESS_SPIDER_DEFAULT_PROPS);
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));

  const root = resolveEngineRoot();
  const compSrc = fs.readFileSync(
    path.join(root, "src/compositions/doomChessSpiderShort/DoomChessSpiderVerticalShort.tsx"),
    "utf8"
  );
  assert.match(compSrc, /bgmEnabled\s*&&\s*.*bgmSrc/, "BGM <Audio> must be gated behind bgmEnabled && bgmSrc");

  // Even if bgmSrc is passed while bgmEnabled is false, schema accepts cleanly without flipping default.
  const overridden = doomChessSpiderShortSchema.parse({
    ...DOOM_CHESS_SPIDER_DEFAULT_PROPS,
    bgmSrc: "audio/unused_bgm.wav",
    bgmEnabled: false,
  });
  assert.equal(overridden.bgmEnabled, false);

  const metaStandalone = await calculateDoomChessSpiderMetadata({
    props: DOOM_CHESS_SPIDER_DEFAULT_PROPS,
    defaultProps: DOOM_CHESS_SPIDER_DEFAULT_PROPS,
    compositionId: "DoomChessSpiderVerticalShort",
    abortSignal: new AbortController().signal,
    isRendering: false,
  });
  assert.equal(metaStandalone.width, 1080);
  assert.equal(metaStandalone.height, 1920);
  assert.equal(metaStandalone.fps, 30);
  assert.equal(metaStandalone.durationInFrames, 1956);

  const metaEndCard = await calculateDoomChessSpiderMetadata({
    props: { ...DOOM_CHESS_SPIDER_DEFAULT_PROPS, includeEndCard: true },
    defaultProps: DOOM_CHESS_SPIDER_DEFAULT_PROPS,
    compositionId: "DoomChessSpiderVerticalShort",
    abortSignal: new AbortController().signal,
    isRendering: false,
  });
  assert.equal(metaEndCard.durationInFrames, 1956 + DOOM_CHESS_ENDCARD_FRAMES);
});

test("Timeline is contiguous across 1956f, VO & >=14 tactile SFX assets exist on disk with <=0.45 cap", () => {
  assert.equal(DOOM_CHESS_VO_FRAMES, 1944);
  assert.equal(DOOM_CHESS_TAIL_FRAMES, 12);
  assert.equal(DOOM_CHESS_STANDALONE_FRAMES, 1956);
  assert.equal(DOOM_CHESS_SCENES.length, 10);
  assert.equal(DOOM_CHESS_VISEMES.length, 486);

  let cursor = 0;
  for (const sc of DOOM_CHESS_SCENES) {
    assert.equal(sc.startFrame, cursor, `Gap/overlap before ${sc.id}`);
    assert.ok(sc.endFrame > sc.startFrame, `${sc.id} must have positive length`);
    cursor = sc.endFrame;
  }
  assert.equal(cursor, DOOM_CHESS_STANDALONE_FRAMES);

  assert.ok(DOOM_CHESS_SFX_CUES.length >= 14, `Expected >= 14 SFX cues, got ${DOOM_CHESS_SFX_CUES.length}`);
  const root = resolveEngineRoot();
  const voPath = path.join(root, "public", DOOM_CHESS_SPIDER_DEFAULT_PROPS.audioSrc);
  assert.equal(fs.existsSync(voPath), true, `Missing master VO asset: ${voPath}`);

  for (const cue of DOOM_CHESS_SFX_CUES) {
    assert.ok(cue.startFrame >= 0 && cue.startFrame < DOOM_CHESS_STANDALONE_FRAMES);
    assert.ok(cue.volume <= 0.45, `SFX ${cue.src} volume ${cue.volume} exceeds 0.45 cap`);
    const sfxPath = path.join(root, "public", cue.src);
    assert.equal(fs.existsSync(sfxPath), true, `Missing SFX asset: ${sfxPath}`);
  }
});

test("Captions preserve 100% of spoken words, fix all Whisper typos, drop trailing punct, and avoid orphans", () => {
  assert.ok(DOOM_CHESS_CAPTIONS.length >= 50);

  let prevEnd = -1;
  const allWords: string[] = [];
  for (let i = 0; i < DOOM_CHESS_CAPTIONS.length; i++) {
    const cap = DOOM_CHESS_CAPTIONS[i];
    assert.ok(cap.startFrame < cap.endFrame, `Caption ${i} invalid span`);
    assert.ok(cap.startFrame >= prevEnd, `Caption ${i} overlaps previous`);
    assert.ok(cap.endFrame <= DOOM_CHESS_STANDALONE_FRAMES, `Caption ${i} exceeds runtime`);
    prevEnd = cap.endFrame;

    assert.ok(cap.words.length >= 1 && cap.words.length <= 4, `Caption ${i} word count out of 1..4`);
    assert.ok(cap.accentWordIndex >= 0 && cap.accentWordIndex < cap.words.length);
    const y = cap.y ?? 1365;
    assert.ok(y >= 1320 && y <= 1410, `Caption ${i} y=${y} outside [1320, 1410]`);

    for (let j = 0; j < cap.words.length; j++) {
      const w = cap.words[j];
      const isLast = j === cap.words.length - 1;
      if (isLast) {
        assert.equal(/[.,;!]$/.test(w), false, `Caption ${i} last word "${w}" has trailing comma/period/semicolon/bang`);
      } else {
        assert.equal(/[.;!]$/.test(w), false, `Caption ${i} mid word "${w}" has bad punctuation`);
      }
      allWords.push(w);
    }

    const lastWordClean = cap.words[cap.words.length - 1].replace(/[^A-Z0-9'-]/gi, "").toUpperCase();
    assert.equal(
      ["A", "AN", "THE", "OF", "TO", "IN", "ON"].includes(lastWordClean),
      false,
      `Caption ${i} ends on orphan article/preposition "${lastWordClean}": ${cap.words.join(" ")}`
    );
  }

  // Final caption must never be an orphan single word.
  const lastCap = DOOM_CHESS_CAPTIONS[DOOM_CHESS_CAPTIONS.length - 1];
  assert.ok(lastCap.words.length >= 2, `Final caption must not be orphan: ${lastCap.words.join(" ")}`);

  // Single-word chunk allowed ONLY for dramatic punchline "VENOM".
  const singles = DOOM_CHESS_CAPTIONS.filter((c) => c.words.length === 1);
  assert.deepEqual(
    singles.map((s) => s.words[0]),
    ["VENOM"]
  );

  // Exact 100% word fidelity against reference script.
  const refTokens = normalizeTokens(REFERENCE_SCRIPT);
  const capTokens = normalizeTokens(allWords.join(" "));
  assert.deepEqual(capTokens, refTokens);

  // Explicitly assert Whisper mishears are gone and internal "MJ, NED" comma is preserved.
  const joined = allWords.join(" ");
  assert.equal(/BLOCK SQUARE|DOOM'S DAYS|BATTLE WORLD|\bDR\./.test(joined), false);
  assert.ok(joined.includes("DOCTOR DOOM"));
  assert.ok(joined.includes("DOOMSDAY'S ENDING"));
  assert.ok(joined.includes("BATTLEWORLD"));
  assert.ok(joined.includes("BLACK SQUARE"));
  assert.ok(joined.includes("POST-CREDIT SCENE"));
  assert.ok(joined.includes("MJ, NED"));
});

test("Dual covers obey universal IG safe headroom, <= 3 words, zero watermarks, and Root.tsx preserves all IDs", () => {
  const headlineWords = DOOM_CHESS_COVER_HEADLINE.trim().split(/\s+/);
  assert.ok(headlineWords.length <= 3, `Cover headline exceeds 3 words: ${DOOM_CHESS_COVER_HEADLINE}`);
  assert.ok(
    DOOM_CHESS_COVER_HEADLINE_Y_9X16 >= 460 && DOOM_CHESS_COVER_HEADLINE_Y_9X16 <= 560,
    `9:16 cover headline y=${DOOM_CHESS_COVER_HEADLINE_Y_9X16} outside universal IG safe zone [460, 560]`
  );

  const root = resolveEngineRoot();
  const thumbSrc = fs.readFileSync(
    path.join(root, "src/compositions/doomChessSpiderShort/DoomChessSpiderThumb.tsx"),
    "utf8"
  );
  assert.equal(/SABLE EXPLAINS/i.test(thumbSrc), false, "Covers must have zero watermarks");
  assert.ok(thumbSrc.includes("fiberOpacity"), "Covers must enable v2.1 two-layer cardstock texture");

  const shortSrc = fs.readFileSync(
    path.join(root, "src/compositions/doomChessSpiderShort/DoomChessSpiderVerticalShort.tsx"),
    "utf8"
  );
  assert.ok(shortSrc.includes("SABLE EXPLAINS"), "Active Short must include ghosted SABLE EXPLAINS watermark");
  assert.ok(shortSrc.includes("fiberOpacity"), "Active Short must enable v2.1 two-layer cardstock texture");

  const scenesSrc = fs.readFileSync(
    path.join(root, "src/compositions/doomChessSpiderShort/DoomChessScenes.tsx"),
    "utf8"
  );
  assert.equal(
    /\bcrossfade\b/.test(stripComments(scenesSrc)),
    false,
    "CinemaToBarScene must use a 1-frame hard handoff, zero overlapping crossfade"
  );
  assert.ok(
    /frame:\s*33[\s\S]{0,200}frame:\s*72/.test(scenesSrc),
    "Opening poster_zoom must contain multi-keyframe 0-3s hook moves (f0..f33..f72..f108)"
  );

  const rootSrc = fs.readFileSync(path.join(root, "src/Root.tsx"), "utf8");
  for (const id of [
    "MasterTalkingHead",
    "AnubisVerticalShort",
    "BattleworldVerticalShort",
    "BlackHoleVerticalShort",
    "DoomsdayExplainedEssay",
    "SpiderMan1127VerticalShort",
    "TobeyPart2VerticalShort",
    "DoomChessSpiderVerticalShort",
    "DoomChessSpiderCoverVertical",
    "DoomChessSpiderThumb16x9",
  ]) {
    assert.ok(rootSrc.includes(`id="${id}"`), `Root.tsx missing composition id="${id}"`);
  }
});
