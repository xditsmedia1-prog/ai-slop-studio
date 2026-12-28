import type React from "react";

/**
 * Canonical 9:16 (1080x1920) Shorts Layout, Sizing & Zoom-Safe Geometry Contract.
 * Symmetric 170px X margins -> 740px safe column [170..910]:
 * - Exact horizontal dead-center: x = 540 (aligned with SABLE EXPLAINS watermark)
 * - Strict right-rail clearance: x <= 910 (30px buffer before YouTube right rail at x = 940)
 * - Clean vertical bands: Watermark -> Top Badges -> Hero Stage -> Captions -> Bottom UI
 */
export const VERTICAL_CANVAS = {
  width: 1080,
  height: 1920,
  centerX: 540,
  centerY: 960,
} as const;

export const VERTICAL_SAFE = {
  marginX: 170,
  minX: 170,
  maxX: 910,
  contentWidth: 740,

  /** YouTube Shorts UI exclusion zones */
  topHudEndY: 220,
  rightRailStartX: 940,
  bottomUiStartY: 1460,

  /** Non-overlapping vertical bands */
  watermarkY: 148,
  badgeBand: { minY: 250, centerY: 315, maxY: 390 },
  stageBand: {
    topY: 415,
    centerY: 845,
    heroFeetY: 1275, // Strictly above y = 1320 caption band -> zero boot/bowl overlap
    horizonY: 1380,  // Preserves 1380..1460 background horizon contract
  },
  captionBand: { topY: 1320, centerY: 1365, bottomY: 1410 },
  relatedArrowTarget: { x: 265, y: 1455 },
} as const;

export const VERTICAL_TYPOGRAPHY = {
  watermark: { fontSize: 22, letterSpacing: 4, opacity: 0.36 },
  badgeTitle: { fontSize: 42, minFontSize: 28, padX: 44, padY: 20, maxPillWidth: 720 },
  stickyNote: { fontSize: 36, padX: 28, padY: 20, maxWidth: 320 },
  speechBubble: { fontSize: 36, padX: 34, padY: 20, maxWidth: 460 },
  caption: {
    fontSize: 56,
    lineHeight: 1.12,
    maxWidth: 740, // Exact symmetric safe column [170..910], dead center = 540
    strokeWidth: 10,
  },
} as const;

export const VERTICAL_ELEMENT_SIZES = {
  soloHero: { x: 540, feetY: 1275, scale: 1.04, maxScale: 1.16 },
  dualHeroLeft: { x: 345, feetY: 1275, scale: 0.86 },
  dualHeroRight: { x: 735, feetY: 1275, scale: 0.86 },
  closeupHero: { x: 540, feetY: 1430, scale: 1.24 },
  heroPropSolo: { x: 540, centerY: 815, maxWidth: 540 },
  thumbnailCard: {
    width: 740,
    height: 416, // Exact 16:9 ratio
    centerX: 540, // Spans [170..910] -> dead-center AND strictly <= 910 right-rail safe
    centerY: 790,
    badgeAboveY: 505,
    ctaPillBelowY: 1068,
  },
} as const;

export interface ZoomSafeBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  usableWidth: number;
  usableHeight: number;
}

/**
 * World-space rectangle guaranteed to stay 100% visible (and inside YouTube safe zones)
 * at a scene's peak camera zoom (`maxZoom >= 1.0`). Prevents left/right edge clipping.
 */
export function getZoomSafeBounds(
  maxZoom: number,
  pivotX: number = VERTICAL_CANVAS.centerX,
  pivotY: number = VERTICAL_CANVAS.centerY,
  extraEdgePad: number = 36,
): ZoomSafeBounds {
  const z = Math.max(1, maxZoom);
  const halfVisibleW = (VERTICAL_CANVAS.width / 2 - extraEdgePad) / z;
  const halfVisibleH = (VERTICAL_CANVAS.height / 2 - extraEdgePad) / z;

  const minX = Math.max(VERTICAL_SAFE.minX, Math.round(pivotX - halfVisibleW));
  const maxX = Math.min(VERTICAL_SAFE.maxX, Math.round(pivotX + halfVisibleW));
  const minY = Math.max(VERTICAL_SAFE.topHudEndY + 24, Math.round(pivotY - halfVisibleH));
  const maxY = Math.min(VERTICAL_SAFE.captionBand.topY - 24, Math.round(pivotY + halfVisibleH));

  return {
    minX,
    maxX,
    minY,
    maxY,
    usableWidth: Math.max(120, maxX - minX),
    usableHeight: Math.max(200, maxY - minY),
  };
}

/**
 * Clamps an element's center (x, y) given its rendered (width, height) so its outer edges
 * never clip off-screen at `maxZoom` and never collide with watermark, captions, or right rail.
 */
export function clampElementToZoomSafe(
  x: number,
  y: number,
  elementWidth: number,
  elementHeight: number,
  maxZoom: number = 1.16,
  pivotX: number = VERTICAL_CANVAS.centerX,
  pivotY: number = VERTICAL_CANVAS.centerY,
): { x: number; y: number } {
  const bounds = getZoomSafeBounds(maxZoom, pivotX, pivotY);
  const halfW = elementWidth / 2;
  const halfH = elementHeight / 2;

  const safeMinX = Math.min(VERTICAL_CANVAS.centerX, bounds.minX + halfW);
  const safeMaxX = Math.max(VERTICAL_CANVAS.centerX, bounds.maxX - halfW);
  const safeMinY = Math.min(VERTICAL_SAFE.stageBand.centerY, bounds.minY + halfH);
  const safeMaxY = Math.max(VERTICAL_SAFE.stageBand.centerY, bounds.maxY - halfH);

  return {
    x: Math.round(Math.max(safeMinX, Math.min(safeMaxX, x))),
    y: Math.round(Math.max(safeMinY, Math.min(safeMaxY, y))),
  };
}

/**
 * Auto-fits pill/stamp box width & font size from the text string so labels like
 * "NO MONOLOGUE" or "HOW DO YOU BEAT GOD?" NEVER overflow their borders.
 */
export function computeAutoFitBadge(
  text: string,
  options?: { maxWidth?: number; baseFontSize?: number; padX?: number; padY?: number },
): { width: number; height: number; fontSize: number } {
  const maxWidth = options?.maxWidth ?? VERTICAL_TYPOGRAPHY.badgeTitle.maxPillWidth;
  const baseFont = options?.baseFontSize ?? VERTICAL_TYPOGRAPHY.badgeTitle.fontSize;
  const padX = options?.padX ?? VERTICAL_TYPOGRAPHY.badgeTitle.padX;
  const padY = options?.padY ?? VERTICAL_TYPOGRAPHY.badgeTitle.padY;

  const lines = text.split("\n");
  const longestChars = Math.max(...lines.map((l) => l.trim().length), 1);

  // Conservative 0.68em uppercase bold glyph width factor prevents horizontal border overflow
  let fontSize = baseFont;
  let contentW = longestChars * fontSize * 0.68;
  if (contentW + padX * 2 > maxWidth) {
    fontSize = Math.max(
      VERTICAL_TYPOGRAPHY.badgeTitle.minFontSize,
      Math.floor((maxWidth - padX * 2) / (longestChars * 0.68)),
    );
    contentW = longestChars * fontSize * 0.68;
  }

  const width = Math.min(maxWidth, Math.ceil(contentW + padX * 2));
  const height = Math.ceil(lines.length * fontSize * 1.18 + padY * 2);
  return { width, height, fontSize };
}

/**
 * Drop-in React style for dead-center kinetic captions (exact x = 540, x in [170..910], y in [1320..1410]).
 */
export function getCenteredCaptionContainerStyle(): React.CSSProperties {
  return {
    position: "absolute",
    left: VERTICAL_SAFE.minX,
    width: VERTICAL_SAFE.contentWidth, // 740px -> spans [170..910], dead center = 540
    top: VERTICAL_SAFE.captionBand.topY,
    height: VERTICAL_SAFE.captionBand.bottomY - VERTICAL_SAFE.captionBand.topY,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    pointerEvents: "none",
    zIndex: 40,
  };
}

/**
 * Drop-in frame rect for the Beat 16 Thumbnail Card (exact dead-center x = 540, spans [170..910]).
 */
export function getCenteredThumbnailCardRect() {
  const { width, height, centerX, centerY } = VERTICAL_ELEMENT_SIZES.thumbnailCard;
  return {
    left: Math.round(centerX - width / 2),  // 170
    top: Math.round(centerY - height / 2),  // 582
    width,  // 740
    height, // 416
    centerX, // 540
    centerY, // 790
    right: Math.round(centerX + width / 2),  // 910 (strictly <= 910 right-rail safe)
    bottom: Math.round(centerY + height / 2), // 998
  };
}
