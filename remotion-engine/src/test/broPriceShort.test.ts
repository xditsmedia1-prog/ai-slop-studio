import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  BRO_PRICE_DEFAULT_PROPS,
  BRO_PRICE_DEFAULT_TOTAL_FRAMES,
  BRO_PRICE_FPS,
  DEFAULT_BRO_PRICE_SCENES,
  broPriceShortSchema,
  computeBroBgmVolumeAtFrame,
  calculateBroPriceMetadata,
} from "../compositions/BroPriceVerticalShort";
import {
  RECEIPT_LINE_ITEMS,
  computeReceiptTotal,
} from "../explainer25d/puppets/broPrice/BroPriceProps";
import {
  VERTICAL_CANVAS,
  VERTICAL_SAFE,
  getCenteredCaptionContainerStyle,
} from "../explainer25d/puppets/verticalLayoutSpec";

const resolveRepoRoot = (): string => {
  const candidates = [path.resolve(process.cwd(), ".."), process.cwd()];
  const hit = candidates.find((c) => fs.existsSync(path.join(c, "remotion-engine/src/Root.tsx")));
  assert.ok(hit, `Could not locate repo root from ${candidates.join(", ")}`);
  return hit;
};

const stripComments = (src: string): string =>
  src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");

test("BroPriceVerticalShort schema, metadata, 14 contiguous beats, BGM dips & receipt math", async () => {
  assert.equal(VERTICAL_CANVAS.width, 1080);
  assert.equal(VERTICAL_CANVAS.height, 1920);
  assert.equal(DEFAULT_BRO_PRICE_SCENES.length, 14);
  assert.equal(RECEIPT_LINE_ITEMS.length, 8);
  assert.equal(computeReceiptTotal(), 45_000_000, "Receipt line items must sum exactly to $45,000,000");

  const parsed = broPriceShortSchema.parse(BRO_PRICE_DEFAULT_PROPS);
  assert.equal(parsed.includeEndCard, false);
  assert.equal(parsed.fps, BRO_PRICE_FPS);
  assert.equal(parsed.bgmVolume, 0.14);
  assert.equal(parsed.silenceDrops.length, 3);

  const meta = await calculateBroPriceMetadata({
    props: parsed,
    defaultProps: BRO_PRICE_DEFAULT_PROPS,
    abortSignal: new AbortController().signal,
    compositionId: "BroPriceVerticalShort",
    isRendering: false,
  });
  assert.equal(meta.durationInFrames, BRO_PRICE_DEFAULT_TOTAL_FRAMES);
  assert.equal(meta.width, 1080);
  assert.equal(meta.height, 1920);
  assert.equal(meta.fps, 30);

  let cursor = 0;
  for (const sc of parsed.scenes) {
    assert.equal(sc.startFrame, cursor, `Gap/overlap at scene ${sc.id}`);
    assert.ok(sc.endFrame > sc.startFrame, `Empty scene ${sc.id}`);
    cursor = sc.endFrame;
  }
  assert.equal(cursor, BRO_PRICE_DEFAULT_TOTAL_FRAMES);

  // Confirm fast 3f intro swell + 3 surgical silence dips to 0.02
  const v0 = computeBroBgmVolumeAtFrame(0, 0.14, parsed.silenceDrops, parsed.totalFrames);
  const v3 = computeBroBgmVolumeAtFrame(3, 0.14, parsed.silenceDrops, parsed.totalFrames);
  assert.ok(v0 > 0 && v0 < 0.14, `Expected intro swell at f0, got ${v0}`);
  assert.equal(v3, 0.14, `Expected full 0.14 BGM volume at f3, got ${v3}`);
  for (const d of parsed.silenceDrops) {
    const mid = Math.round((d.startFrame + d.endFrame) * 0.5);
    assert.equal(computeBroBgmVolumeAtFrame(mid, 0.14, parsed.silenceDrops, parsed.totalFrames), 0.02);
  }
});

test("Pure-code SVG isolation, useId(), verticalLayoutSpec centering & Root.tsx registration", () => {
  const repoRoot = resolveRepoRoot();
  const files = [
    "remotion-engine/src/explainer25d/puppets/broPrice/BroPriceLightingFX.tsx",
    "remotion-engine/src/explainer25d/puppets/broPrice/BroPriceRigs.tsx",
    "remotion-engine/src/explainer25d/puppets/broPrice/BroPriceProps.tsx",
    "remotion-engine/src/explainer25d/puppets/broPrice/BroPriceScenesPart1.tsx",
    "remotion-engine/src/explainer25d/puppets/broPrice/BroPriceScenesPart2.tsx",
    "remotion-engine/src/compositions/BroPriceVerticalShort.tsx",
  ];

  for (const rel of files) {
    const raw = fs.readFileSync(path.join(repoRoot, rel), "utf8");
    const src = stripComments(raw);
    assert.equal(/<Img\b|OffthreadVideo/.test(src), false, `${rel} must not use <Img>/OffthreadVideo`);
    assert.equal(/\.(png|jpg|jpeg|webp)\b/i.test(src), false, `${rel} must not import raster PNG/JPG/WEBP`);
    assert.equal(/Math\.random\s*\(/.test(src), false, `${rel} must not use Math.random()`);
    assert.equal(/@keyframes/i.test(src), false, `${rel} must not use CSS @keyframes`);
    assert.equal(/backdropFilter/.test(src), false, `${rel} must not use backdropFilter`);
    assert.equal(/\b(frame|localFrame|globalFrame)\s*%/.test(src), false, `${rel} must not contain frame modulo strobes`);
    assert.equal(/NoirAnatomyKit|NoirStage16x9|NoirVisemeMouth|noirMotionV2|noirShotKit/.test(src), false, `${rel} must stay isolated from Track 1 Noir`);
  }

  for (const rel of files.slice(0, 3)) {
    const raw = fs.readFileSync(path.join(repoRoot, rel), "utf8");
    assert.ok(raw.includes("useId()"), `${rel} must scope SVG defs with useId()`);
  }

  const lightingSrc = fs.readFileSync(path.join(repoRoot, files[0]), "utf8");
  assert.ok(lightingSrc.includes("backdropImageSrc"), "Must expose optional backdropImageSrc hybrid slot");
  assert.ok(lightingSrc.includes("computeAutoFitBadge"), "Must auto-fit badges with computeAutoFitBadge");

  const compSrc = fs.readFileSync(path.join(repoRoot, files[5]), "utf8");
  assert.ok(compSrc.includes("data-fade-in-frames={0}"), "Must lock fadeInFrames === 0");
  assert.ok(compSrc.includes("getCenteredCaptionContainerStyle()"), "Must center captions via getCenteredCaptionContainerStyle()");

  const capStyle = getCenteredCaptionContainerStyle();
  assert.equal(capStyle.left, VERTICAL_SAFE.minX);
  assert.equal(capStyle.width, VERTICAL_SAFE.contentWidth);
  assert.equal(capStyle.top, VERTICAL_SAFE.captionBand.topY);
  assert.equal(capStyle.height, VERTICAL_SAFE.captionBand.bottomY - VERTICAL_SAFE.captionBand.topY);

  const rootSrc = fs.readFileSync(path.join(repoRoot, "remotion-engine/src/Root.tsx"), "utf8");
  assert.ok(rootSrc.includes('id="BroPriceVerticalShort"'), "Root.tsx missing BroPriceVerticalShort");
});

test("Synced bro_price_props.json passes schema, 14 beats, 100% spoken-word parity & SFX checks", () => {
  const repoRoot = resolveRepoRoot();
  const propsPath = path.join(repoRoot, "output/bro_price_short/bro_price_props.json");
  assert.ok(fs.existsSync(propsPath), `Missing synced props JSON at ${propsPath}`);

  const raw = fs.readFileSync(propsPath);
  assert.equal(raw.subarray(0, 3).equals(Buffer.from([0xef, 0xbb, 0xbf])), false, "Props JSON must be UTF-8 without BOM");
  const json = JSON.parse(raw.toString("utf8"));
  const parsed = broPriceShortSchema.parse(json);

  assert.equal(parsed.includeEndCard, false);
  assert.equal(parsed.scenes.length, 14);
  assert.equal(parsed.silenceDrops.length, 3);
  assert.ok(parsed.totalFrames >= 1200 && parsed.totalFrames <= 1560, `Unexpected runtime totalFrames=${parsed.totalFrames}`);

  let cursor = 0;
  for (const sc of parsed.scenes) {
    assert.equal(sc.startFrame, cursor, `Gap/overlap at scene ${sc.id}`);
    assert.equal(parsed.beatFrames[sc.id], sc.endFrame - sc.startFrame, `beatFrames mismatch at ${sc.id}`);
    cursor = sc.endFrame;
  }
  assert.equal(cursor, parsed.totalFrames);

  for (const cue of parsed.sfxCues) {
    assert.ok(cue.volume >= 0 && cue.volume <= 0.42, `SFX volume ${cue.volume} > 0.42`);
    const sfxFile = path.join(repoRoot, "remotion-engine/public", cue.src);
    assert.ok(fs.existsSync(sfxFile), `Missing SFX file: ${sfxFile}`);
  }

  for (const drop of parsed.silenceDrops) {
    assert.equal(drop.targetVolume, 0.02);
    assert.ok(drop.startFrame >= 0 && drop.endFrame < parsed.totalFrames && drop.endFrame > drop.startFrame);
  }

  // Exact 100% spoken-word parity check against Whisper transcript
  const eq: Record<string, string> = {
    wantto: "wanna",
    fifty: "50",
    percent: "",
    ten: "10",
    twentythree: "23",
    fortyfive: "45",
    "1": "one",
    crow: "crore",
    core: "crore",
    kror: "crore",
  };
  const norm = (s: string) => {
    const c = s.toLowerCase().replace(/[^a-z0-9]/g, "");
    return eq[c] ?? c;
  };

  let capPrev = 0;
  const capNorms: string[] = [];
  for (const cap of parsed.captions) {
    assert.ok(cap.startFrame >= capPrev, `Caption overlap at f${cap.startFrame}`);
    assert.ok((cap.y ?? 1365) >= 1320 && (cap.y ?? 1365) <= 1410);
    assert.ok(cap.words.length >= 1 && cap.words.length <= 2);
    for (const w of cap.words) {
      assert.equal(/[.,;!]$|^-/.test(w), false, `Stray punctuation in token: ${w}`);
      const n = norm(w);
      if (n) capNorms.push(n);
    }
    capPrev = cap.endFrame;
  }
  assert.ok(parsed.captions.some((c) => c.words.some((w) => w.endsWith("?"))), "Must preserve '?'");

  const whisperPath = path.join(repoRoot, "output/bro_price_short/bro_price_whisper_words.json");
  const wWords = JSON.parse(fs.readFileSync(whisperPath, "utf8")) as Array<{ word: string }>;
  const wNorms = wWords.map((w) => norm(w.word)).filter((s) => s.length > 0);
  assert.deepEqual(capNorms, wNorms, "100% spoken-word caption parity failed against Whisper transcript");
});
