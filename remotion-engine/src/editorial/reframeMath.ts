export interface CoverReframeInput {
  srcWidth: number;
  srcHeight: number;
  dstWidth: number;
  dstHeight: number;
  cx: number;
  cy: number;
  targetX?: number;
  targetY?: number;
}

export interface CoverReframeResult {
  objectPositionX: number;
  objectPositionY: number;
}

export interface CoverRect {
  left: number;
  top: number;
  width: number;
  height: number;
  leftGutter: number;
  rightGutter: number;
  topGutter: number;
  bottomGutter: number;
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/**
 * Compute CSS `object-fit: cover` `object-position` percentages (0..100%)
 * that steer normalized source face coordinates `(cx, cy)` toward `(targetX, targetY)`
 * in the destination frame while guaranteeing zero exposed edge gutter.
 */
export function computeCoverReframe({
  srcWidth,
  srcHeight,
  dstWidth,
  dstHeight,
  cx,
  cy,
  targetX = 0.5,
  targetY = 0.42,
}: CoverReframeInput): CoverReframeResult {
  const safeSrcW = Math.max(1, srcWidth);
  const safeSrcH = Math.max(1, srcHeight);
  const safeDstW = Math.max(1, dstWidth);
  const safeDstH = Math.max(1, dstHeight);

  const clampedCx = clamp(cx, 0, 1);
  const clampedCy = clamp(cy, 0, 1);
  const clampedTargetX = clamp(targetX, 0, 1);
  const clampedTargetY = clamp(targetY, 0, 1);

  const scale = Math.max(safeDstW / safeSrcW, safeDstH / safeSrcH);
  const scaledW = safeSrcW * scale;
  const scaledH = safeSrcH * scale;

  const slackX = scaledW - safeDstW;
  const slackY = scaledH - safeDstH;

  const objectPositionX =
    slackX <= 1e-6
      ? 50
      : clamp(((clampedCx * scaledW - clampedTargetX * safeDstW) / slackX) * 100, 0, 100);

  const objectPositionY =
    slackY <= 1e-6
      ? 50
      : clamp(((clampedCy * scaledH - clampedTargetY * safeDstH) / slackY) * 100, 0, 100);

  return {
    objectPositionX: Number(objectPositionX.toFixed(3)),
    objectPositionY: Number(objectPositionY.toFixed(3)),
  };
}

/**
 * Compute the rendered pixel bounds and edge gutters for a cover-fitted layer
 * given `objectPositionX` and `objectPositionY` in [0, 100].
 */
export function computeCoverRect(params: {
  srcWidth: number;
  srcHeight: number;
  dstWidth: number;
  dstHeight: number;
  objectPositionX: number;
  objectPositionY: number;
}): CoverRect {
  const safeSrcW = Math.max(1, params.srcWidth);
  const safeSrcH = Math.max(1, params.srcHeight);
  const safeDstW = Math.max(1, params.dstWidth);
  const safeDstH = Math.max(1, params.dstHeight);

  const scale = Math.max(safeDstW / safeSrcW, safeDstH / safeSrcH);
  const width = safeSrcW * scale;
  const height = safeSrcH * scale;

  const posX = clamp(params.objectPositionX, 0, 100) / 100;
  const posY = clamp(params.objectPositionY, 0, 100) / 100;

  const left = (safeDstW - width) * posX;
  const top = (safeDstH - height) * posY;

  return {
    left,
    top,
    width,
    height,
    leftGutter: Math.max(0, left),
    rightGutter: Math.max(0, safeDstW - (left + width)),
    topGutter: Math.max(0, top),
    bottomGutter: Math.max(0, safeDstH - (top + height)),
  };
}
