import React, { useId } from "react";
import { spring, useCurrentFrame, type SpringConfig } from "remotion";
import { clamp, WARM_INK } from "./puppetCraft";

export const NOIR_INK_CONTOUR = WARM_INK;

/**
 * Shared pacing rules for Refined Comic-Noir Reels and Shorts.
 */
export const NOIR_PACING_RULES = Object.freeze({
  visualChangeMinSec: 2.5,
  visualChangeMaxSec: 3.5,
  postSpeechTailFrames: 12,
  captionYRange: Object.freeze({ min: 1320, max: 1410 } as const),
  captionTopY: 1320,
  captionBottomY: 1410,
  rightRailMaxX: 910,
  horizonClearancePx: 45,
  grainStepFrames: 2.5,
} as const);

export type NoirPacingRules = typeof NOIR_PACING_RULES;

/**
 * Canonical 9:16 safe zones for Refined Comic-Noir Reels (1080x1920 @ 30fps).
 */
export const NOIR_SAFE_ZONES = Object.freeze({
  canvasWidth: 1080,
  canvasHeight: 1920,
  captionYRange: Object.freeze({ min: 1320, max: 1410 } as const),
  rightRailMaxX: 910,
  horizonClearancePx: 45,
  minCoverSafeMargin: Object.freeze({
    top: 140,
    right: 170,
    bottom: 260,
    left: 72,
  } as const),
  grainStepFrames: 2.5,
} as const);

export type NoirSafeZones = typeof NOIR_SAFE_ZONES;

export type NoirSpringPresetName =
  | "eyelidSnap"
  | "headTurn"
  | "armRaise"
  | "propSlam"
  | "capeSettle";

export interface DampedActingSpringConfig extends Partial<SpringConfig> {
  /** Optional total duration clamp passed to Remotion `spring()`. */
  durationInFrames?: number;
}

/**
 * Tuned acting spring presets with crisp anticipation/overshoot settle
 * (never floaty or over-bouncy).
 */
export const NOIR_SPRING_PRESETS: Readonly<
  Record<NoirSpringPresetName, Readonly<DampedActingSpringConfig>>
> = Object.freeze({
  eyelidSnap: Object.freeze({
    damping: 18,
    stiffness: 320,
    mass: 0.65,
    overshootClamping: false,
  }),
  headTurn: Object.freeze({
    damping: 15,
    stiffness: 210,
    mass: 0.9,
    overshootClamping: false,
  }),
  armRaise: Object.freeze({
    damping: 14,
    stiffness: 195,
    mass: 0.95,
    overshootClamping: false,
  }),
  propSlam: Object.freeze({
    damping: 13,
    stiffness: 280,
    mass: 0.8,
    overshootClamping: false,
  }),
  capeSettle: Object.freeze({
    damping: 16,
    stiffness: 135,
    mass: 1.15,
    overshootClamping: false,
  }),
});

/**
 * Wraps Remotion `spring()` with strict pre-trigger clamping (`0` before `triggerFrame`)
 * and tuned comic-noir acting presets.
 */
export function computeDampedActingSpring(
  frame: number,
  fps: number,
  triggerFrame: number,
  presetOrConfig?: NoirSpringPresetName | DampedActingSpringConfig,
): number {
  if (frame < triggerFrame) {
    return 0;
  }

  const resolvedConfig: DampedActingSpringConfig =
    typeof presetOrConfig === "string"
      ? NOIR_SPRING_PRESETS[presetOrConfig]
      : {
          ...NOIR_SPRING_PRESETS.headTurn,
          ...(presetOrConfig ?? {}),
        };

  const { durationInFrames, ...springConfig } = resolvedConfig;
  const safeFps = Math.max(1, fps);

  return spring({
    frame: frame - triggerFrame,
    fps: safeFps,
    config: {
      damping: springConfig.damping ?? 15,
      stiffness: springConfig.stiffness ?? 210,
      mass: springConfig.mass ?? 0.9,
      overshootClamping: springConfig.overshootClamping ?? false,
    },
    ...(durationInFrames !== undefined ? { durationInFrames } : {}),
  });
}

/**
 * Secondary follow-through helper for hair locks, harness straps, and cloak hems
 * trailing `lagFrames` (typically 2-3 frames) behind primary motion.
 */
export function computeFollowThroughLag(
  frame: number,
  fps: number,
  triggerFrame: number,
  lagFrames = 2,
  presetOrConfig: NoirSpringPresetName | DampedActingSpringConfig = "capeSettle",
): number {
  const safeLag = Math.max(0, lagFrames);
  return computeDampedActingSpring(frame, fps, triggerFrame + safeLag, presetOrConfig);
}

export interface ImpactShakeOptions {
  /** Peak horizontal shake in pixels (default `10`). */
  intensityPx?: number;
  /** Duration clamped to 3-6 frames when positive (default `5`). */
  durationFrames?: number;
  /** Peak subtle rotational shake in degrees (default `0.75`). */
  maxRotateDeg?: number;
}

export interface ImpactShakeOffset {
  x: number;
  y: number;
  rotateDeg: number;
}

/**
 * Deterministic, frame-pure 3-6 frame damped `x`, `y`, and `rotateDeg`
 * micro-shake for crashes, lightning strikes, and reveal hits.
 */
export function computeImpactShake(
  frame: number,
  triggerFrame: number,
  options?: ImpactShakeOptions,
): ImpactShakeOffset {
  const intensityPx = options?.intensityPx ?? 10;
  const rawDuration = options?.durationFrames ?? 5;
  if (rawDuration <= 0 || intensityPx === 0) {
    return { x: 0, y: 0, rotateDeg: 0 };
  }

  const durationFrames = clamp(Math.round(rawDuration), 3, 6);
  const elapsed = frame - triggerFrame;
  if (elapsed < 0 || elapsed >= durationFrames) {
    return { x: 0, y: 0, rotateDeg: 0 };
  }

  const maxRotateDeg = options?.maxRotateDeg ?? 0.75;
  const progress = elapsed / durationFrames;
  const decay = Math.pow(1 - progress, 2);

  const stepIndex = Math.floor(elapsed);
  const signX = stepIndex % 2 === 0 ? 1 : -1;
  const signY = stepIndex % 2 === 0 ? -1 : 1;
  const signRot = stepIndex % 2 === 0 ? 1 : -1;

  const x = signX * intensityPx * decay;
  const y = signY * intensityPx * 0.68 * decay;
  const rotateDeg = signRot * maxRotateDeg * decay;

  return {
    x: x === 0 ? 0 : Number(x.toFixed(3)),
    y: y === 0 ? 0 : Number(y.toFixed(3)),
    rotateDeg: rotateDeg === 0 ? 0 : Number(rotateDeg.toFixed(4)),
  };
}

export interface SnapPunchOptions {
  /** Target peak scale on impact (default `1.14`). */
  peakScale?: number;
  /** Total punch duration in frames (default `16`). */
  durationFrames?: number;
  /** Frames to reach `peakScale`, clamped 4-6f when within duration (default `5`). */
  hitFrames?: number;
  /** Optional subtle focal X pan at peak (default `0`). */
  panX?: number;
  /** Optional subtle focal Y pan at peak (default `0`). */
  panY?: number;
}

export interface SnapPunchState {
  scale: number;
  panX: number;
  panY: number;
  progress: number;
  active: boolean;
}

/**
 * Fast asymmetric `1.0 -> peakScale` (4-6f hit) snap-zoom eased smoothly back
 * to `1.0` for twist lines and character reveals.
 */
export function computeSnapPunch(
  frame: number,
  triggerFrame: number,
  options?: SnapPunchOptions,
): SnapPunchState {
  const peakScale = options?.peakScale ?? 1.14;
  const durationFrames = Math.max(0, options?.durationFrames ?? 16);
  const elapsed = frame - triggerFrame;

  if (durationFrames <= 0 || elapsed < 0 || elapsed >= durationFrames) {
    return { scale: 1, panX: 0, panY: 0, progress: 0, active: false };
  }

  const targetHit = clamp(Math.round(options?.hitFrames ?? 5), 4, 6);
  const hitFrames = Math.min(targetHit, Math.max(1, durationFrames - 1));
  const targetPanX = options?.panX ?? 0;
  const targetPanY = options?.panY ?? 0;

  let envelope = 0;
  if (elapsed <= hitFrames) {
    const u = clamp(elapsed / hitFrames, 0, 1);
    envelope = 1 - Math.pow(1 - u, 2);
  } else {
    const releaseDur = Math.max(1, durationFrames - hitFrames);
    const u = clamp((elapsed - hitFrames) / releaseDur, 0, 1);
    envelope = 1 - (1 - Math.pow(1 - u, 3));
  }

  return {
    scale: Number((1 + (peakScale - 1) * envelope).toFixed(5)),
    panX: Number((targetPanX * envelope).toFixed(3)),
    panY: Number((targetPanY * envelope).toFixed(3)),
    progress: Number((elapsed / durationFrames).toFixed(4)),
    active: true,
  };
}

export type NoirDepthPlane = "far" | "mid" | "hero" | "foreground";

export interface DepthPlaneOffset {
  x: number;
  y: number;
  factor: number;
  blurPx: number;
  transform: string;
  filter: string | undefined;
}

const DEPTH_PLANE_FACTORS: Readonly<Record<NoirDepthPlane, { factor: number; blurPx: number }>> =
  Object.freeze({
    far: { factor: 0.45, blurPx: 2.2 },
    mid: { factor: 0.75, blurPx: 0.8 },
    hero: { factor: 1.0, blurPx: 0 },
    foreground: { factor: 1.3, blurPx: 4.0 },
  });

/**
 * 4-plane parallax helper (`far: 0.45x`, `mid: 0.75x`, `hero: 1.0x`, `foreground: 1.30x`)
 * with recommended optical depth blur in pixels.
 */
export function computeDepthPlaneOffset(
  cameraX: number,
  cameraY: number,
  plane: NoirDepthPlane,
): DepthPlaneOffset {
  const spec = DEPTH_PLANE_FACTORS[plane];
  const x = Number((cameraX * spec.factor).toFixed(3));
  const y = Number((cameraY * spec.factor).toFixed(3));
  return {
    x,
    y,
    factor: spec.factor,
    blurPx: spec.blurPx,
    transform: `translate3d(${x}px, ${y}px, 0)`,
    filter: spec.blurPx > 0 ? `blur(${spec.blurPx}px)` : undefined,
  };
}

export interface Point2D {
  x: number;
  y: number;
}

export interface TaperedLimbSpec {
  d: string;
  shadowD: string;
  shadowInk: string;
  shadowOffset: { dx: number; dy: number };
}

/**
 * Builds an organic tapered SVG path (`M ... Z`) between `start` and `end`,
 * eliminating flat uniform-stroke pill tubes.
 */
export function buildTaperedLimbPath(
  start: Point2D,
  end: Point2D,
  startWidth: number,
  endWidth: number,
  bendOffset = 0,
): string {
  const sx = Number.isFinite(start.x) ? start.x : 0;
  const sy = Number.isFinite(start.y) ? start.y : 0;
  const ex = Number.isFinite(end.x) ? end.x : 0;
  const ey = Number.isFinite(end.y) ? end.y : 0;

  const w0 = Math.max(1, Number.isFinite(startWidth) ? Math.abs(startWidth) : 12);
  const w1 = Math.max(1, Number.isFinite(endWidth) ? Math.abs(endWidth) : 8);
  const bend = Number.isFinite(bendOffset) ? bendOffset : 0;

  const dx = ex - sx;
  const dy = ey - sy;
  const rawDist = Math.hypot(dx, dy);
  const ux = rawDist > 1e-4 ? dx / rawDist : 1;
  const uy = rawDist > 1e-4 ? dy / rawDist : 0;
  const nx = -uy;
  const ny = ux;

  const r0 = w0 * 0.5;
  const r1 = w1 * 0.5;
  const rMid = (r0 + r1) * 0.52;

  const sLeftX = sx + nx * r0;
  const sLeftY = sy + ny * r0;
  const sRightX = sx - nx * r0;
  const sRightY = sy - ny * r0;

  const eLeftX = ex + nx * r1;
  const eLeftY = ey + ny * r1;
  const eRightX = ex - nx * r1;
  const eRightY = ey - ny * r1;

  const midX = (sx + ex) * 0.5 + nx * bend;
  const midY = (sy + ey) * 0.5 + ny * bend;

  const midLeftX = midX + nx * rMid;
  const midLeftY = midY + ny * rMid;
  const midRightX = midX - nx * rMid;
  const midRightY = midY - ny * rMid;

  const endCapX = ex + ux * (r1 * 0.72);
  const endCapY = ey + uy * (r1 * 0.72);
  const startCapX = sx - ux * (r0 * 0.72);
  const startCapY = sy - uy * (r0 * 0.72);

  return [
    `M ${sLeftX.toFixed(2)} ${sLeftY.toFixed(2)}`,
    `Q ${midLeftX.toFixed(2)} ${midLeftY.toFixed(2)} ${eLeftX.toFixed(2)} ${eLeftY.toFixed(2)}`,
    `Q ${endCapX.toFixed(2)} ${endCapY.toFixed(2)} ${eRightX.toFixed(2)} ${eRightY.toFixed(2)}`,
    `Q ${midRightX.toFixed(2)} ${midRightY.toFixed(2)} ${sRightX.toFixed(2)} ${sRightY.toFixed(2)}`,
    `Q ${startCapX.toFixed(2)} ${startCapY.toFixed(2)} ${sLeftX.toFixed(2)} ${sLeftY.toFixed(2)}`,
    "Z",
  ].join(" ");
}

/**
 * Computes both the organic tapered limb path and a shadow-side heavy-ink contour
 * (`#241726`) offset path for grounded comic-noir depth.
 */
export function buildTaperedLimbWithShadow(
  start: Point2D,
  end: Point2D,
  startWidth: number,
  endWidth: number,
  bendOffset = 0,
  shadowOffsetPx = 2.6,
  shadowInk: string = WARM_INK,
): TaperedLimbSpec {
  const dx = shadowOffsetPx * 0.8;
  const dy = shadowOffsetPx;
  const d = buildTaperedLimbPath(start, end, startWidth, endWidth, bendOffset);
  const shadowD = buildTaperedLimbPath(
    { x: start.x + dx, y: start.y + dy },
    { x: end.x + dx, y: end.y + dy },
    startWidth,
    endWidth,
    bendOffset,
  );
  return {
    d,
    shadowD,
    shadowInk,
    shadowOffset: {
      dx: Number(dx.toFixed(2)),
      dy: Number(dy.toFixed(2)),
    },
  };
}

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

export interface NoirGrainBoilOverlayProps {
  /** Optional explicit frame; defaults to Remotion `useCurrentFrame()`. */
  frame?: number;
  /** Overlay opacity tuned for H.264/bt709 (default `0.05`). */
  opacity?: number;
  /** Optional explicit SVG filter ID; defaults to a unique sanitized `useId()`. */
  filterId?: string;
  /** `feTurbulence` baseFrequency (default `0.85`). */
  baseFrequency?: number;
  /** `feTurbulence` numOctaves (default `2`). */
  numOctaves?: number;
  style?: React.CSSProperties;
}

/**
 * Lightweight pure-SVG `feTurbulence` film-grain overlay stepped at ~12fps
 * (`Math.floor(frame / 2.5)`), tuned to survive H.264/bt709 compression cleanly.
 */
export const NoirGrainBoilOverlay: React.FC<NoirGrainBoilOverlayProps> = ({
  frame: frameProp,
  opacity = 0.05,
  filterId,
  baseFrequency = 0.85,
  numOctaves = 2,
  style,
}) => {
  const reactId = sanitizeSvgId(useId());
  const currentFrame = useCurrentFrame();
  const activeFrame = frameProp ?? currentFrame;
  const boilStep = Math.floor(activeFrame / NOIR_SAFE_ZONES.grainStepFrames);
  const resolvedId = filterId ? sanitizeSvgId(filterId) : `noir-grain-boil-${reactId}`;

  return (
    <svg
      width="100%"
      height="100%"
      aria-hidden={true}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        opacity: clamp(opacity, 0, 1),
        mixBlendMode: "soft-light",
        ...style,
      }}
    >
      <defs>
        <filter id={resolvedId} x="0%" y="0%" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency={baseFrequency}
            numOctaves={numOctaves}
            seed={boilStep}
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
      <rect width="100%" height="100%" filter={`url(#${resolvedId})`} />
    </svg>
  );
};

export type NoirRimTone =
  | "amber"
  | "cyan"
  | "emerald"
  | "electricBlue"
  | "crimson";

const RIM_TONE_HEX: Readonly<Record<NoirRimTone, string>> = Object.freeze({
  amber: "#FFAE42",
  cyan: "#38E8FF",
  emerald: "#2EE59D",
  electricBlue: "#3B82FF",
  crimson: "#FF3355",
});

export type NoirRimKeySide = "left" | "right" | "top";

export interface NoirRimVignetteProps {
  tone?: NoirRimTone;
  vignetteOpacity?: number;
  rimOpacity?: number;
  /** Key/rim edge side (`"left" | "right" | "top"`, default `"right"`). */
  rimSide?: NoirRimKeySide;
  /** Optional deterministic prefix; defaults to unique sanitized `useId()`. */
  idPrefix?: string;
  style?: React.CSSProperties;
}

/**
 * Moody chiaroscuro edge vignette + directional rim-light spill so subjects pop
 * cleanly off low-key comic-noir backdrops.
 */
export const NoirRimVignette: React.FC<NoirRimVignetteProps> = ({
  tone = "amber",
  vignetteOpacity = 0.68,
  rimOpacity = 0.28,
  rimSide = "right",
  idPrefix,
  style,
}) => {
  const reactId = sanitizeSvgId(useId());
  const safePrefix = idPrefix ? sanitizeSvgId(idPrefix) : `noir-rim-${reactId}`;
  const vignetteId = `${safePrefix}-vignette`;
  const rimId = `${safePrefix}-${tone}-${rimSide}`;
  const rimColor = RIM_TONE_HEX[tone];

  const rimCoords =
    rimSide === "left"
      ? { x1: "0%", y1: "50%", x2: "55%", y2: "50%" }
      : rimSide === "top"
        ? { x1: "50%", y1: "0%", x2: "50%", y2: "45%" }
        : { x1: "100%", y1: "50%", x2: "45%", y2: "50%" };

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden={true}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        ...style,
      }}
    >
      <defs>
        <radialGradient id={vignetteId} cx="50%" cy="48%" r="65%">
          <stop offset="45%" stopColor="#09060E" stopOpacity={0} />
          <stop
            offset="100%"
            stopColor="#09060E"
            stopOpacity={clamp(vignetteOpacity, 0, 1)}
          />
        </radialGradient>
        <linearGradient id={rimId} {...rimCoords}>
          <stop
            offset="0%"
            stopColor={rimColor}
            stopOpacity={clamp(rimOpacity, 0, 1)}
          />
          <stop offset="100%" stopColor={rimColor} stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={100} height={100} fill={`url(#${vignetteId})`} />
      <rect x={0} y={0} width={100} height={100} fill={`url(#${rimId})`} />
    </svg>
  );
};

export interface NoirAmbientShadowProps {
  cx?: number;
  cy?: number;
  rx?: number;
  ry?: number;
  /** Optional custom SVG path for collar/chin AO instead of an ellipse. */
  pathD?: string;
  rotationDeg?: number;
  blurStdDev?: number;
  opacity?: number;
  color?: string;
  filterId?: string;
}

/**
 * Soft Gaussian-blurred contact, chin, or collar ambient-occlusion shadow
 * intended for inline SVG character rigs and scenes.
 */
export const NoirAmbientShadow: React.FC<NoirAmbientShadowProps> = ({
  cx = 0,
  cy = 0,
  rx = 58,
  ry = 14,
  pathD,
  rotationDeg = 0,
  blurStdDev = 7,
  opacity = 0.48,
  color = "#110916",
  filterId,
}) => {
  const reactId = sanitizeSvgId(useId());
  const resolvedFilterId = filterId
    ? sanitizeSvgId(filterId)
    : `noir-ao-shadow-${reactId}`;

  const transform =
    rotationDeg !== 0 ? `rotate(${rotationDeg.toFixed(2)} ${cx} ${cy})` : undefined;

  return (
    <g pointerEvents="none" opacity={clamp(opacity, 0, 1)}>
      <defs>
        <filter id={resolvedFilterId} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={Math.max(0.5, blurStdDev)} />
        </filter>
      </defs>
      {pathD ? (
        <path
          d={pathD}
          fill={color}
          transform={transform}
          filter={`url(#${resolvedFilterId})`}
        />
      ) : (
        <ellipse
          cx={cx}
          cy={cy}
          rx={Math.max(1, rx)}
          ry={Math.max(1, ry)}
          fill={color}
          transform={transform}
          filter={`url(#${resolvedFilterId})`}
        />
      )}
    </g>
  );
};

export interface NoirActionSmearArcProps {
  /** Optional explicit frame; defaults to Remotion `useCurrentFrame()`. */
  frame?: number;
  triggerFrame: number;
  /** Clamped to 2-3 frames (default `3`). */
  durationFrames?: number;
  variant?: "smear" | "lightning";
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  curveBend?: number;
  color?: string;
  coreColor?: string;
  strokeWidth?: number;
  filterId?: string;
  opacity?: number;
}

/**
 * 2-3 frame dynamic motion-smear arc or lightning crackle primitive for fast
 * hammer swings, visor flips, or energy impacts.
 */
export const NoirActionSmearArc: React.FC<NoirActionSmearArcProps> = ({
  frame: frameProp,
  triggerFrame,
  durationFrames = 3,
  variant = "smear",
  startX,
  startY,
  endX,
  endY,
  curveBend = -90,
  color = "#38E8FF",
  coreColor = "#F8FAFC",
  strokeWidth = 18,
  filterId,
  opacity = 0.9,
}) => {
  const reactId = sanitizeSvgId(useId());
  const currentFrame = useCurrentFrame();
  const activeFrame = frameProp ?? currentFrame;
  const clampedDur = clamp(Math.round(durationFrames), 2, 3);
  const elapsed = activeFrame - triggerFrame;

  if (elapsed < 0 || elapsed >= clampedDur) {
    return null;
  }

  const resolvedFilterId = filterId
    ? sanitizeSvgId(filterId)
    : `noir-smear-glow-${reactId}`;

  const dx = endX - startX;
  const dy = endY - startY;
  const dist = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / dist;
  const ny = dx / dist;

  const progress = elapsed / clampedDur;
  const frameOpacity = clamp(opacity * (1 - progress * 0.45), 0, 1);

  if (variant === "lightning") {
    const stepShift = (Math.floor(elapsed) % 2 === 0 ? 1 : -1) * 14;
    const p1x = startX + dx * 0.28 + nx * (curveBend * 0.35 + stepShift);
    const p1y = startY + dy * 0.28 + ny * (curveBend * 0.35 + stepShift);
    const p2x = startX + dx * 0.54 - nx * (curveBend * 0.28 + stepShift * 0.7);
    const p2y = startY + dy * 0.54 - ny * (curveBend * 0.28 + stepShift * 0.7);
    const p3x = startX + dx * 0.78 + nx * (curveBend * 0.22 - stepShift * 0.5);
    const p3y = startY + dy * 0.78 + ny * (curveBend * 0.22 - stepShift * 0.5);
    const boltD = [
      `M ${startX.toFixed(1)} ${startY.toFixed(1)}`,
      `L ${p1x.toFixed(1)} ${p1y.toFixed(1)}`,
      `L ${p2x.toFixed(1)} ${p2y.toFixed(1)}`,
      `L ${p3x.toFixed(1)} ${p3y.toFixed(1)}`,
      `L ${endX.toFixed(1)} ${endY.toFixed(1)}`,
    ].join(" ");

    return (
      <g pointerEvents="none" opacity={frameOpacity}>
        <defs>
          <filter id={resolvedFilterId} x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation={4.5} />
          </filter>
        </defs>
        <path
          d={boltD}
          fill="none"
          stroke={color}
          strokeWidth={Math.max(4, strokeWidth * 0.65)}
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={`url(#${resolvedFilterId})`}
        />
        <path
          d={boltD}
          fill="none"
          stroke={coreColor}
          strokeWidth={Math.max(2, strokeWidth * 0.26)}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  }

  const outerCtrlX = (startX + endX) * 0.5 + nx * curveBend;
  const outerCtrlY = (startY + endY) * 0.5 + ny * curveBend;
  const innerBend = curveBend - Math.sign(curveBend || 1) * Math.max(8, strokeWidth);
  const innerCtrlX = (startX + endX) * 0.5 + nx * innerBend;
  const innerCtrlY = (startY + endY) * 0.5 + ny * innerBend;

  const crescentD = [
    `M ${startX.toFixed(1)} ${startY.toFixed(1)}`,
    `Q ${outerCtrlX.toFixed(1)} ${outerCtrlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`,
    `Q ${innerCtrlX.toFixed(1)} ${innerCtrlY.toFixed(1)} ${startX.toFixed(1)} ${startY.toFixed(1)}`,
    "Z",
  ].join(" ");

  return (
    <g pointerEvents="none" opacity={frameOpacity}>
      <defs>
        <filter id={resolvedFilterId} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={3} />
        </filter>
      </defs>
      <path d={crescentD} fill={color} filter={`url(#${resolvedFilterId})`} />
      <path
        d={`M ${startX.toFixed(1)} ${startY.toFixed(1)} Q ${outerCtrlX.toFixed(1)} ${outerCtrlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`}
        fill="none"
        stroke={coreColor}
        strokeWidth={Math.max(2, strokeWidth * 0.18)}
        strokeLinecap="round"
        opacity={0.85}
      />
    </g>
  );
};
