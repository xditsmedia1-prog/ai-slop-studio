import { Easing } from "remotion";
import { clamp, lerp } from "./puppetCraft";

export type CameraEasingName =
  | "aeEaseInOut"
  | "aeSnapZoom"
  | "aeSmoothGlide"
  | "aeMatchDive"
  | "aeMicroSettle";

export type CubicBezierTuple = readonly [number, number, number, number];

/**
 * After Effects speed-graph cubic-bezier control points.
 * Every curve satisfies f(0) = 0, f(1) = 1 and stays monotonic within [0, 1]
 * so camera zooms and pans never overshoot into clipped frame edges.
 */
export const AE_CAMERA_BEZIERS: Readonly<Record<CameraEasingName, CubicBezierTuple>> = {
  /** Crisp AE F9 Easy Ease: calm launch, punchy mid-move surge, soft landing. */
  aeEaseInOut: [0.65, 0.0, 0.35, 1.0],
  /** Explosive snap push-in peaking early (~15%) with a long velvety settle. */
  aeSnapZoom: [0.16, 1.0, 0.3, 1.0],
  /** Smooth editorial diorama pan-and-push peaking near ~38% duration. */
  aeSmoothGlide: [0.38, 0.05, 0.24, 1.0],
  /** Screen-dive match-zoom: calm anticipation, steep whip through transition, crisp brake. */
  aeMatchDive: [0.72, 0.0, 0.18, 1.0],
  /** Gentle micro-settle glide for final reading holds and subtle pull-backs. */
  aeMicroSettle: [0.22, 1.0, 0.36, 1.0],
};

/** Evaluatable easing functions corresponding to `AE_CAMERA_BEZIERS`. */
export const AE_CAMERA_EASINGS: Readonly<Record<CameraEasingName, (t: number) => number>> = {
  aeEaseInOut: Easing.bezier(...AE_CAMERA_BEZIERS.aeEaseInOut),
  aeSnapZoom: Easing.bezier(...AE_CAMERA_BEZIERS.aeSnapZoom),
  aeSmoothGlide: Easing.bezier(...AE_CAMERA_BEZIERS.aeSmoothGlide),
  aeMatchDive: Easing.bezier(...AE_CAMERA_BEZIERS.aeMatchDive),
  aeMicroSettle: Easing.bezier(...AE_CAMERA_BEZIERS.aeMicroSettle),
};

export type ParallaxDepthBand = "bg" | "mid" | "hero" | "fg";

/**
 * Multi-plane 2.5D diorama parallax multipliers.
 * - `bg` (0.55x): backdrops, sky washes, far architecture
 * - `mid` (0.85x): secondary props, memory cards, mid walls
 * - `hero` (1.0x): primary puppets, focal props, world-space callouts
 * - `fg` (1.25x): framing silhouettes, dust motes, foreground edges
 */
export const PARALLAX_DEPTH_FACTORS: Readonly<Record<ParallaxDepthBand, number>> = {
  bg: 0.55,
  mid: 0.85,
  hero: 1.0,
  fg: 1.25,
};

export interface CameraKeyframe {
  /** Timeline frame (inclusive) where the camera hits this target. */
  frame: number;
  /** Horizontal offset from stage center in world pixels (+x pans camera right). */
  x: number;
  /** Vertical offset from stage center in world pixels (+y pans camera down). */
  y: number;
  /** Zoom multiplier relative to stage fit (`1.0` = neutral, `2.0` = 2x push-in). */
  zoom: number;
  /** Optional clockwise camera roll in degrees. */
  rotate?: number;
  /** AE speed-graph easing curve controlling interpolation on this segment. */
  easing?: CameraEasingName;
}

export interface CameraDriftSpec {
  ampX?: number;
  ampY?: number;
  ampZoom?: number;
  ampRotate?: number;
  /** Angular frequency in radians per frame for gentle handheld diorama drift. */
  speed?: number;
}

export interface EvaluateCameraOptions {
  defaultEasing?: CameraEasingName;
  clampMinZoom?: number;
  clampMaxZoom?: number;
  drift?: CameraDriftSpec;
}

export interface CameraState25D {
  x: number;
  y: number;
  zoom: number;
  rotate: number;
  activeSegmentIndex: number;
  segmentProgress: number;
  easedProgress: number;
  easing: CameraEasingName;
}

export interface ParallaxPlaneTransform {
  factor: number;
  translateX: number;
  translateY: number;
  scale: number;
  rotateDeg: number;
  transform: string;
}

/**
 * Converts a world-space pixel coordinate `(worldX, worldY)` inside a
 * `width x height` stage into a centered camera offset for `CameraKeyframe`.
 */
export const worldPointToCameraOffset = (
  worldX: number,
  worldY: number,
  width = 1080,
  height = 1920
): { x: number; y: number } => ({
  x: Number((worldX - width * 0.5).toFixed(2)),
  y: Number((worldY - height * 0.5).toFixed(2)),
});

/**
 * Evaluates a multi-keyframe After Effects–style virtual camera timeline.
 * - Sorts a shallow copy by `frame` (never mutates the caller's array).
 * - Uses `next.easing ?? prev.easing ?? defaultEasing` per segment so curves
 *   feel natural whether tagged on incoming or outgoing keyframes.
 * - Safely clamps `zoom` to `[clampMinZoom, clampMaxZoom]`.
 * - Adds optional continuous deterministic diorama breathing when `drift` is set.
 */
export const evaluateCameraTimeline = (
  frame: number,
  keyframes: readonly CameraKeyframe[],
  options?: EvaluateCameraOptions
): CameraState25D => {
  const defaultEasing: CameraEasingName = options?.defaultEasing ?? "aeSmoothGlide";
  const minZoom = Math.max(0.1, options?.clampMinZoom ?? 0.25);
  const maxZoom = Math.max(minZoom, options?.clampMaxZoom ?? 12);

  if (keyframes.length === 0) {
    return applyDrift(
      {
        x: 0,
        y: 0,
        zoom: clamp(1, minZoom, maxZoom),
        rotate: 0,
        activeSegmentIndex: 0,
        segmentProgress: 0,
        easedProgress: 0,
        easing: defaultEasing,
      },
      frame,
      options?.drift,
      minZoom,
      maxZoom
    );
  }

  const sorted = [...keyframes].sort((a, b) => a.frame - b.frame);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];

  if (sorted.length === 1 || frame <= first.frame) {
    return applyDrift(
      {
        x: first.x,
        y: first.y,
        zoom: clamp(first.zoom, minZoom, maxZoom),
        rotate: first.rotate ?? 0,
        activeSegmentIndex: 0,
        segmentProgress: 0,
        easedProgress: 0,
        easing: first.easing ?? defaultEasing,
      },
      frame,
      options?.drift,
      minZoom,
      maxZoom
    );
  }

  if (frame >= last.frame) {
    return applyDrift(
      {
        x: last.x,
        y: last.y,
        zoom: clamp(last.zoom, minZoom, maxZoom),
        rotate: last.rotate ?? 0,
        activeSegmentIndex: Math.max(0, sorted.length - 2),
        segmentProgress: 1,
        easedProgress: 1,
        easing: last.easing ?? defaultEasing,
      },
      frame,
      options?.drift,
      minZoom,
      maxZoom
    );
  }

  let segIdx = 0;
  for (let i = 0; i < sorted.length - 1; i++) {
    if (frame >= sorted[i].frame && frame <= sorted[i + 1].frame) {
      segIdx = i;
      break;
    }
  }

  const prev = sorted[segIdx];
  const next = sorted[segIdx + 1];
  const span = next.frame - prev.frame;
  const easingName: CameraEasingName = next.easing ?? prev.easing ?? defaultEasing;

  if (span <= 0) {
    return applyDrift(
      {
        x: next.x,
        y: next.y,
        zoom: clamp(next.zoom, minZoom, maxZoom),
        rotate: next.rotate ?? 0,
        activeSegmentIndex: segIdx,
        segmentProgress: 1,
        easedProgress: 1,
        easing: easingName,
      },
      frame,
      options?.drift,
      minZoom,
      maxZoom
    );
  }

  const t = clamp((frame - prev.frame) / span, 0, 1);
  const eased = clamp(AE_CAMERA_EASINGS[easingName](t), 0, 1);

  return applyDrift(
    {
      x: lerp(prev.x, next.x, eased),
      y: lerp(prev.y, next.y, eased),
      zoom: clamp(lerp(prev.zoom, next.zoom, eased), minZoom, maxZoom),
      rotate: lerp(prev.rotate ?? 0, next.rotate ?? 0, eased),
      activeSegmentIndex: segIdx,
      segmentProgress: Number(t.toFixed(6)),
      easedProgress: Number(eased.toFixed(6)),
      easing: easingName,
    },
    frame,
    options?.drift,
    minZoom,
    maxZoom
  );
};

function applyDrift(
  state: CameraState25D,
  frame: number,
  drift: CameraDriftSpec | undefined,
  minZoom: number,
  maxZoom: number
): CameraState25D {
  if (!drift) return state;
  const speed = drift.speed ?? 0.028;
  const dx = Math.sin(frame * speed + 0.4) * (drift.ampX ?? 0);
  const dy = Math.cos(frame * speed * 0.82 + 1.1) * (drift.ampY ?? 0);
  const dz = Math.sin(frame * speed * 0.64) * (drift.ampZoom ?? 0);
  const dr = Math.sin(frame * speed * 0.55 + 0.7) * (drift.ampRotate ?? 0);

  return {
    ...state,
    x: state.x + dx,
    y: state.y + dy,
    zoom: clamp(state.zoom + dz, minZoom, maxZoom),
    rotate: state.rotate + dr,
  };
}

/**
 * Computes the GPU-composited transform for a multi-plane diorama layer.
 * Uses right-to-left CSS order `rotate -> scale -> translate3d` around stage
 * center `50% 50%` so zooming onto `(camera.x, camera.y)` locks that world point
 * dead center while `bg` (`0.55x`), `mid` (`0.85x`), `hero` (`1.0x`), and
 * `fg` (`1.25x`) separate naturally in 2.5D depth.
 */
export const computeParallaxPlaneTransform = (
  camera: Pick<CameraState25D, "x" | "y" | "zoom" | "rotate">,
  depth: ParallaxDepthBand | number,
  clampMinScale = 0.25
): ParallaxPlaneTransform => {
  const factor = typeof depth === "number" ? depth : PARALLAX_DEPTH_FACTORS[depth];
  const translateX = -camera.x * factor;
  const translateY = -camera.y * factor;
  const scale = Math.max(clampMinScale, 1 + (camera.zoom - 1) * factor);
  const rotateDeg = camera.rotate * (0.45 + 0.55 * factor);

  return {
    factor,
    translateX: Number(translateX.toFixed(3)),
    translateY: Number(translateY.toFixed(3)),
    scale: Number(scale.toFixed(5)),
    rotateDeg: Number(rotateDeg.toFixed(4)),
    transform: `rotate(${rotateDeg.toFixed(3)}deg) scale(${scale.toFixed(4)}) translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(2)}px, 0)`,
  };
};

/**
 * Utility returning the peak normalized delta across a camera timeline so tests
 * can assert continuous AE-style camera travel (zero accidental static shots).
 */
export const evaluateCameraMotionSpan = (
  keyframes: readonly CameraKeyframe[],
  stageWidth = 1080,
  stageHeight = 1920
): { zoomDelta: number; panDeltaNorm: number; rotateDeltaDeg: number } => {
  if (keyframes.length < 2) {
    return { zoomDelta: 0, panDeltaNorm: 0, rotateDeltaDeg: 0 };
  }
  let minZ = Infinity;
  let maxZ = -Infinity;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minR = Infinity;
  let maxR = -Infinity;
  for (const kf of keyframes) {
    minZ = Math.min(minZ, kf.zoom);
    maxZ = Math.max(maxZ, kf.zoom);
    minX = Math.min(minX, kf.x);
    maxX = Math.max(maxX, kf.x);
    minY = Math.min(minY, kf.y);
    maxY = Math.max(maxY, kf.y);
    const r = kf.rotate ?? 0;
    minR = Math.min(minR, r);
    maxR = Math.max(maxR, r);
  }
  const diag = Math.hypot(stageWidth, stageHeight);
  return {
    zoomDelta: Number((maxZ - minZ).toFixed(4)),
    panDeltaNorm: Number((Math.hypot(maxX - minX, maxY - minY) / Math.max(1, diag)).toFixed(4)),
    rotateDeltaDeg: Number((maxR - minR).toFixed(3)),
  };
};
