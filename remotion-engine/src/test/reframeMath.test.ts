import assert from "node:assert/strict";
import test from "node:test";
import { computeCoverRect, computeCoverReframe } from "../editorial/reframeMath";

const assertZeroGutter = (
  srcWidth: number,
  srcHeight: number,
  dstWidth: number,
  dstHeight: number,
  cx: number,
  cy: number,
  targetY = 0.42
) => {
  const pos = computeCoverReframe({
    srcWidth,
    srcHeight,
    dstWidth,
    dstHeight,
    cx,
    cy,
    targetX: 0.5,
    targetY,
  });

  assert.ok(pos.objectPositionX >= 0 && pos.objectPositionX <= 100, `X out of [0,100]: ${pos.objectPositionX}`);
  assert.ok(pos.objectPositionY >= 0 && pos.objectPositionY <= 100, `Y out of [0,100]: ${pos.objectPositionY}`);

  const rect = computeCoverRect({
    srcWidth,
    srcHeight,
    dstWidth,
    dstHeight,
    objectPositionX: pos.objectPositionX,
    objectPositionY: pos.objectPositionY,
  });

  assert.ok(rect.leftGutter <= 1e-3, `leftGutter exposed: ${rect.leftGutter}`);
  assert.ok(rect.rightGutter <= 1e-3, `rightGutter exposed: ${rect.rightGutter}`);
  assert.ok(rect.topGutter <= 1e-3, `topGutter exposed: ${rect.topGutter}`);
  assert.ok(rect.bottomGutter <= 1e-3, `bottomGutter exposed: ${rect.bottomGutter}`);

  return { pos, rect };
};

test("16:9 -> 9:16 centers mid-frame speaker and clamps edges with 0px gutter", () => {
  const center = assertZeroGutter(1920, 1080, 1080, 1920, 0.5, 0.42);
  assert.equal(center.pos.objectPositionX, 50);

  const farLeft = assertZeroGutter(1920, 1080, 1080, 1920, 0.05, 0.42);
  assert.equal(farLeft.pos.objectPositionX, 0);

  const farRight = assertZeroGutter(1920, 1080, 1080, 1920, 0.95, 0.42);
  assert.equal(farRight.pos.objectPositionX, 100);
});

test("9:16 -> 16:9 tracks vertical cy without top/bottom gutter", () => {
  const topFace = assertZeroGutter(1080, 1920, 1920, 1080, 0.5, 0.12, 0.42);
  assert.equal(topFace.pos.objectPositionY, 0);

  const lowFace = assertZeroGutter(1080, 1920, 1920, 1080, 0.5, 0.88, 0.42);
  assert.equal(lowFace.pos.objectPositionY, 100);
});

test("1:1 -> 9:16 reframes horizontally with 0px gutter across motion sweep", () => {
  for (const cx of [0, 0.25, 0.5, 0.75, 1]) {
    assertZeroGutter(1080, 1080, 1080, 1920, cx, 0.42);
  }
});

test("16:9 and 9:16 into split_5050 bottom 1080x960 panel maintain 0px gutter", () => {
  const landscapeSplit = assertZeroGutter(1920, 1080, 1080, 960, 0.35, 0.4, 0.36);
  assert.ok(landscapeSplit.pos.objectPositionX < 50);

  const portraitSplit = assertZeroGutter(1080, 1920, 1080, 960, 0.5, 0.35, 0.36);
  assert.ok(portraitSplit.pos.objectPositionY >= 0 && portraitSplit.pos.objectPositionY <= 100);
});

test("same-aspect 9:16 -> 9:16 returns neutral 50/50 with 0px gutter", () => {
  const same = assertZeroGutter(1080, 1920, 1080, 1920, 0.2, 0.8);
  assert.equal(same.pos.objectPositionX, 50);
  assert.equal(same.pos.objectPositionY, 50);
});
