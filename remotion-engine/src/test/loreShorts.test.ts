import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  LORE_FRAMED_16X9_DEFAULT_PROPS,
  loreFramed16x9ShortSchema,
} from "../compositions/LoreFramed16x9Short";
import {
  LORE_FULL_VERTICAL_DEFAULT_PROPS,
  loreFullVerticalShortSchema,
} from "../compositions/LoreFullVerticalShort";

const publicDir = fs.existsSync(path.resolve(process.cwd(), "public"))
  ? path.resolve(process.cwd(), "public")
  : path.resolve(process.cwd(), "remotion-engine/public");
const hasLocalAudioAssets = fs.existsSync(path.join(publicDir, "audio"));

const assertValidPublicAssetRef = (relPath: string) => {
  assert.equal(relPath.startsWith("/"), false, `Asset path must be relative: ${relPath}`);
  assert.equal(relPath.includes(".."), false, `Asset path must not traverse: ${relPath}`);
  assert.equal(relPath.includes("\\"), false, `Asset path must use POSIX slashes: ${relPath}`);
  if (hasLocalAudioAssets) {
    assert.equal(
      fs.existsSync(path.join(publicDir, relPath)),
      true,
      `Missing asset on disk: ${relPath}`
    );
  }
};

test("LORE_FRAMED_16X9_DEFAULT_PROPS passes loreFramed16x9ShortSchema and all referenced assets exist", () => {
  const parsed = loreFramed16x9ShortSchema.safeParse(LORE_FRAMED_16X9_DEFAULT_PROPS);
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));
  assert.equal(LORE_FRAMED_16X9_DEFAULT_PROPS.fps * LORE_FRAMED_16X9_DEFAULT_PROPS.durationInSeconds, 1200);
  assert.equal(LORE_FRAMED_16X9_DEFAULT_PROPS.cta.durationFrames, 150);

  if (LORE_FRAMED_16X9_DEFAULT_PROPS.bgmSrc) {
    assertValidPublicAssetRef(LORE_FRAMED_16X9_DEFAULT_PROPS.bgmSrc);
  }
  if (LORE_FRAMED_16X9_DEFAULT_PROPS.videoSrc) {
    assertValidPublicAssetRef(LORE_FRAMED_16X9_DEFAULT_PROPS.videoSrc);
  }
});

test("LORE_FULL_VERTICAL_DEFAULT_PROPS passes loreFullVerticalShortSchema and all referenced assets exist", () => {
  const parsed = loreFullVerticalShortSchema.safeParse(LORE_FULL_VERTICAL_DEFAULT_PROPS);
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));
  assert.equal(LORE_FULL_VERTICAL_DEFAULT_PROPS.fps * LORE_FULL_VERTICAL_DEFAULT_PROPS.durationInSeconds, 1200);
  assert.equal(LORE_FULL_VERTICAL_DEFAULT_PROPS.cta.durationFrames, 150);

  if (LORE_FULL_VERTICAL_DEFAULT_PROPS.bgmSrc) {
    assertValidPublicAssetRef(LORE_FULL_VERTICAL_DEFAULT_PROPS.bgmSrc);
  }
});

test("loreFramed16x9ShortSchema accepts explicit OffthreadVideo clip overrides and rejects invalid inputs", () => {
  const withVideo = {
    ...LORE_FRAMED_16X9_DEFAULT_PROPS,
    videoSrc: "clips/secret_wars_part1_master.mp4",
    hookAccent: "emerald" as const,
  };
  assert.equal(loreFramed16x9ShortSchema.safeParse(withVideo).success, true);

  const emptyClips = { ...LORE_FRAMED_16X9_DEFAULT_PROPS, clips: [] };
  assert.equal(loreFramed16x9ShortSchema.safeParse(emptyClips).success, false);

  const ctaTooLong = {
    ...LORE_FRAMED_16X9_DEFAULT_PROPS,
    durationInSeconds: 5,
    cta: { ...LORE_FRAMED_16X9_DEFAULT_PROPS.cta, durationFrames: 180 },
  };
  assert.equal(loreFramed16x9ShortSchema.safeParse(ctaTooLong).success, false);
});

test("loreFullVerticalShortSchema rejects out-of-bounds accentWordIndex and non-monotonic caption frames", () => {
  const badAccentIdx = {
    ...LORE_FULL_VERTICAL_DEFAULT_PROPS,
    captions: [
      { startFrame: 0, endFrame: 30, words: ["DOOM", "REIGNS"], accentWordIndex: 4, accentColor: "#E63946" },
    ],
  };
  assert.equal(loreFullVerticalShortSchema.safeParse(badAccentIdx).success, false);

  const badTiming = {
    ...LORE_FULL_VERTICAL_DEFAULT_PROPS,
    captions: [
      { startFrame: 60, endFrame: 30, words: ["DOOM", "REIGNS"], accentWordIndex: 0, accentColor: "#E63946" },
    ],
  };
  assert.equal(loreFullVerticalShortSchema.safeParse(badTiming).success, false);
});
