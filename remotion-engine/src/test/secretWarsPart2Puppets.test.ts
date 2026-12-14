import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { SECRET_WARS_PART2_TOTAL_FRAMES } from "../compositions/secretWars/timelineData";
import {
  SECRET_WARS_PART2_PUPPETS_DEFAULT_PROPS,
  secretWarsPart2PuppetsSchema,
} from "../compositions/SecretWarsPart2Puppets";
import {
  DEFAULT_SABLE_WATERMARK,
  WIDESCREEN_HORIZON_MAX,
  WIDESCREEN_HORIZON_MIN,
  WORLD_PALETTES_16X9,
  clampStage16x9Horizon,
} from "../explainer25d/puppets/PuppetStage16x9";
import {
  PANTHER_GAUNTLET_TARGET_BOUNDS,
  PANTHER_HEAD_SAFE_BOUNDS,
  SW_P2_PUPPETS_BEATS,
  SW_P2_PUPPETS_CALLOUTS,
  SW_P2_PUPPETS_CAMERAS,
  SW_P2_PUPPETS_HORIZONS,
} from "../explainer25d/puppets/SecretWarsPart2Scenes";
import {
  SECRET_WARS_PART2_THUMB_DEFAULT_PROPS,
  THUMB_DURATION_BADGE_SAFE_ZONE,
  secretWarsPart2ThumbSchema,
} from "../explainer25d/puppets/SecretWarsPart2Thumb";
import { computeShotCamera } from "../explainer25d/puppets/puppetCraft";

test("SecretWarsPart2Puppets maintains 100% timeline parity with SecretWarsPart2 (17,760 frames)", () => {
  const parsed = secretWarsPart2PuppetsSchema.safeParse(SECRET_WARS_PART2_PUPPETS_DEFAULT_PROPS);
  assert.equal(parsed.success, true);

  assert.equal(SW_P2_PUPPETS_BEATS.length, 22);
  let cursor = 0;
  for (const beat of SW_P2_PUPPETS_BEATS) {
    assert.equal(beat.from, cursor, `Gap or overlap before beat '${beat.id}': expected ${cursor}, got ${beat.from}`);
    assert.ok(beat.durationInFrames > 0, `Beat '${beat.id}' duration must be positive`);
    cursor += beat.durationInFrames;
  }
  assert.equal(cursor, SECRET_WARS_PART2_TOTAL_FRAMES);
  assert.equal(cursor, 17760);
});

test("SecretWarsPart2Puppets defaults to SABLE EXPLAINS watermark within safe top bounds", () => {
  const wm = SECRET_WARS_PART2_PUPPETS_DEFAULT_PROPS.watermark;
  assert.ok(wm, "Default props must include watermark object");
  assert.equal(wm.text, "SABLE EXPLAINS");
  assert.equal(DEFAULT_SABLE_WATERMARK.text, "SABLE EXPLAINS");
  assert.ok(wm.y >= 36 && wm.y <= 96, `Watermark y=${wm.y} outside [36, 96]`);
  assert.ok(wm.opacity > 0 && wm.opacity <= 0.45, `Watermark opacity=${wm.opacity} must stay subtle`);
});

test("SecretWarsPart2Puppets horizons stay inside 68-74% bounds (y = 735..800)", () => {
  assert.equal(WIDESCREEN_HORIZON_MIN, 735);
  assert.equal(WIDESCREEN_HORIZON_MAX, 800);
  assert.equal(clampStage16x9Horizon(600), 735);
  assert.equal(clampStage16x9Horizon(920), 800);

  for (const [idx, y] of SW_P2_PUPPETS_HORIZONS.entries()) {
    assert.ok(
      y >= WIDESCREEN_HORIZON_MIN && y <= WIDESCREEN_HORIZON_MAX,
      `Beat index ${idx} horizon ${y} outside [${WIDESCREEN_HORIZON_MIN}, ${WIDESCREEN_HORIZON_MAX}]`
    );
  }
});

test("Every SecretWarsPart2Puppets shot enforces >= 2% continuous motion and bright color worlds", () => {
  for (const [idx, beat] of SW_P2_PUPPETS_BEATS.entries()) {
    const cam = SW_P2_PUPPETS_CAMERAS[idx];
    const startState = computeShotCamera(0, beat.durationInFrames, cam);
    const midState = computeShotCamera(Math.floor(beat.durationInFrames * 0.5), beat.durationInFrames, cam);
    const endState = computeShotCamera(beat.durationInFrames, beat.durationInFrames, cam);

    const scaleDelta = Math.abs(endState.scale - startState.scale);
    const panDelta = Math.hypot(endState.x - startState.x, endState.y - startState.y);
    assert.ok(
      scaleDelta >= 0.02 || panDelta >= 6,
      `Beat '${beat.id}' must move continuously >= 2% scale or 6px pan (got scale=${scaleDelta}, pan=${panDelta})`
    );
    assert.ok(midState.scale >= 1.0 && endState.scale >= 1.0);

    const palette = WORLD_PALETTES_16X9[beat.world];
    assert.ok(palette, `Missing color world '${beat.world}'`);
    assert.notEqual(palette.skyTop.toUpperCase(), "#05070B");
    assert.notEqual(palette.skyMid.toUpperCase(), "#080A0E");
  }
});

test("INFINITY GAUNTLET arrow target lands directly on the Gauntlet and clears Panther's head", () => {
  const gauntletCallout = SW_P2_PUPPETS_CALLOUTS.beat40;
  assert.ok(gauntletCallout, "Missing beat40 INFINITY GAUNTLET callout");
  assert.equal(gauntletCallout.label, "INFINITY GAUNTLET");

  // Strictly inside Golden Gauntlet target bounds
  assert.ok(
    gauntletCallout.anchorX >= PANTHER_GAUNTLET_TARGET_BOUNDS.xMin &&
      gauntletCallout.anchorX <= PANTHER_GAUNTLET_TARGET_BOUNDS.xMax,
    `anchorX=${gauntletCallout.anchorX} missed Gauntlet [${PANTHER_GAUNTLET_TARGET_BOUNDS.xMin}, ${PANTHER_GAUNTLET_TARGET_BOUNDS.xMax}]`
  );
  assert.ok(
    gauntletCallout.anchorY >= PANTHER_GAUNTLET_TARGET_BOUNDS.yMin &&
      gauntletCallout.anchorY <= PANTHER_GAUNTLET_TARGET_BOUNDS.yMax,
    `anchorY=${gauntletCallout.anchorY} missed Gauntlet [${PANTHER_GAUNTLET_TARGET_BOUNDS.yMin}, ${PANTHER_GAUNTLET_TARGET_BOUNDS.yMax}]`
  );

  // Strictly outside Black Panther's head/neck zone
  const hitsHeadX =
    gauntletCallout.anchorX >= PANTHER_HEAD_SAFE_BOUNDS.xMin &&
    gauntletCallout.anchorX <= PANTHER_HEAD_SAFE_BOUNDS.xMax;
  const hitsHeadY =
    gauntletCallout.anchorY >= PANTHER_HEAD_SAFE_BOUNDS.yMin &&
    gauntletCallout.anchorY <= PANTHER_HEAD_SAFE_BOUNDS.yMax;
  assert.equal(hitsHeadX && hitsHeadY, false, "INFINITY GAUNTLET arrow must NOT point inside Panther's head/neck");

  for (const [id, callout] of Object.entries(SW_P2_PUPPETS_CALLOUTS)) {
    if (!callout) continue;
    assert.ok(callout.x >= 120 && callout.x <= 1760, `Callout '${id}' x=${callout.x} unsafe`);
    assert.ok(callout.y >= 160 && callout.y <= 920, `Callout '${id}' y=${callout.y} unsafe`);
    assert.ok(callout.anchorX >= 200 && callout.anchorX <= 1720, `Anchor '${id}' x=${callout.anchorX} unsafe`);
    assert.ok(callout.anchorY >= 360 && callout.anchorY <= 840, `Anchor '${id}' y=${callout.anchorY} unsafe`);
  }
});

test("SecretWarsPart2Thumb supports gauntlet_clash & cheeseburger_twist with safe duration zone", () => {
  assert.equal(secretWarsPart2ThumbSchema.safeParse(SECRET_WARS_PART2_THUMB_DEFAULT_PROPS).success, true);
  assert.equal(secretWarsPart2ThumbSchema.safeParse({ variant: "gauntlet_clash" }).success, true);
  assert.equal(secretWarsPart2ThumbSchema.safeParse({ variant: "cheeseburger_twist", headline: "THIS BEAT DOOM" }).success, true);
  assert.equal(THUMB_DURATION_BADGE_SAFE_ZONE.xMin, 1620);
  assert.equal(THUMB_DURATION_BADGE_SAFE_ZONE.yMin, 900);
});

test("Root.tsx retains all 15 original compositions plus SecretWarsPart2Puppets and SecretWarsPart2Thumb", () => {
  const rootPath = fs.existsSync(path.resolve(process.cwd(), "src/Root.tsx"))
    ? path.resolve(process.cwd(), "src/Root.tsx")
    : path.resolve(process.cwd(), "remotion-engine/src/Root.tsx");
  const rootSrc = fs.readFileSync(rootPath, "utf-8");
  const ids = [...rootSrc.matchAll(/id="([A-Za-z0-9_]+)"/g)].map((m) => m[1]);
  assert.ok(ids.length >= 17, `Expected at least 17 compositions in Root.tsx, found ${ids.length}: ${ids.join(", ")}`);
  for (const expectedId of [
    "MasterTalkingHead",
    "SecretWarsPart2",
    "AnubisVerticalShort",
    "SecretWarsPart2Puppets",
    "SecretWarsPart2Thumb",
  ]) {
    assert.ok(ids.includes(expectedId), `Missing expected composition ID '${expectedId}'`);
  }
});
