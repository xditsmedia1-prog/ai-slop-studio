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

/** v2.3 foreground corner silhouette parallax multiplier (desk edges, foliage, pillars). */
export const FOREGROUND_SILHOUETTE_DEPTH = 1.35;

/** Minimum enforced canvas overscan bleed so 2.1x zooms and whip pans never expose edges. */
export const MIN_CAMERA_OVERSCAN_PX = 160;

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

/* ============================================================================
 * v2.3.0 ROVER CAMERA CHOREOGRAPHY PRESETS & 2.5D DOF/STREAK SCHEDULES
 * ============================================================================ */

export type CameraChoreographyPreset =
  | "wideEstablish"
  | "reactionPunch2x"
  | "whipPanToProp"
  | "dutchShockSnap"
  | "slowDreadCreep"
  | "setHandoffSlide";

export interface CameraChoreographySegment {
  preset: CameraChoreographyPreset;
  startFrame: number;
  durationFrames: number;
  /** Target camera offset from stage center in world pixels. */
  targetX?: number;
  targetY?: number;
  /** Optional starting offset; defaults to prior segment's ending state. */
  fromX?: number;
  fromY?: number;
  fromZoom?: number;
  /** Optional target zoom (for `reactionPunch2x` clamped strictly to `[1.85, 2.15]`). */
  targetZoom?: number;
  /** Tilt polarity for `dutchShockSnap` (`1` = +4.5°, `-1` = -4.5°). */
  tiltSign?: 1 | -1;
  /** Direction for `setHandoffSlide` (`1` = pan right, `-1` = pan left). */
  slideDir?: 1 | -1;
}

export interface CameraBlurKeyframe {
  frame: number;
  blurPx: number;
}

export interface CameraStreakSpan {
  startFrame: number;
  endFrame: number;
  strength: number;
  dir: 1 | -1;
}

export interface BuiltChoreographedCamera {
  keyframes: CameraKeyframe[];
  bgBlurSchedule: CameraBlurKeyframe[];
  motionStreakSchedule: CameraStreakSpan[];
  overscanPx: number;
}

const finiteOr = (v: number | undefined, fallback: number): number =>
  typeof v === "number" && Number.isFinite(v) ? v : fallback;

/**
 * Sequences Rover-grade virtual camera choreography presets into a single
 * continuous `CameraKeyframe[]` track plus synchronized background DOF blur
 * and directional whip-pan speed-streak schedules. Guarantees `>= 160px` overscan.
 */
export const buildChoreographedCameraTrack = (
  segments: readonly CameraChoreographySegment[],
  options?: { overscanPx?: number; stageWidth?: number }
): BuiltChoreographedCamera => {
  const overscanPx = Math.max(MIN_CAMERA_OVERSCAN_PX, finiteOr(options?.overscanPx, 240));
  const stageWidth = Math.max(320, finiteOr(options?.stageWidth, 1080));

  if (segments.length === 0) {
    return {
      keyframes: [
        { frame: 0, x: 0, y: 0, zoom: 1.0, rotate: 0, easing: "aeSmoothGlide" },
        { frame: 60, x: 0, y: 0, zoom: 1.03, rotate: 0, easing: "aeSmoothGlide" },
      ],
      bgBlurSchedule: [{ frame: 0, blurPx: 0 }],
      motionStreakSchedule: [],
      overscanPx,
    };
  }

  const ordered = [...segments].sort(
    (a, b) => finiteOr(a.startFrame, 0) - finiteOr(b.startFrame, 0)
  );
  const keyframes: CameraKeyframe[] = [];
  const bgBlurSchedule: CameraBlurKeyframe[] = [];
  const motionStreakSchedule: CameraStreakSpan[] = [];

  let cursor = { x: 0, y: 0, zoom: 1.0, rotate: 0 };

  const pushKeyframe = (kf: CameraKeyframe) => {
    const prev = keyframes[keyframes.length - 1];
    if (prev && Math.abs(prev.frame - kf.frame) < 0.001) {
      keyframes[keyframes.length - 1] = kf;
    } else {
      keyframes.push(kf);
    }
    cursor = {
      x: kf.x,
      y: kf.y,
      zoom: kf.zoom,
      rotate: kf.rotate ?? 0,
    };
  };

  for (const seg of ordered) {
    const sf = Math.max(0, Math.round(finiteOr(seg.startFrame, 0)));
    const dur = Math.max(6, Math.round(finiteOr(seg.durationFrames, 45)));
    const ef = sf + dur;

    const startX = finiteOr(seg.fromX, cursor.x);
    const startY = finiteOr(seg.fromY, cursor.y);
    const startZ = clamp(finiteOr(seg.fromZoom, cursor.zoom), 0.75, 2.6);

    switch (seg.preset) {
      case "wideEstablish": {
        const tx = finiteOr(seg.targetX, startX);
        const ty = finiteOr(seg.targetY, startY);
        const endZ = clamp(finiteOr(seg.targetZoom, 1.045), 1.0, 1.25);
        pushKeyframe({ frame: sf, x: startX, y: startY, zoom: 1.0, rotate: 0, easing: "aeSmoothGlide" });
        pushKeyframe({ frame: ef, x: tx, y: ty, zoom: endZ, rotate: 0, easing: "aeSmoothGlide" });
        bgBlurSchedule.push({ frame: sf, blurPx: 0 }, { frame: ef, blurPx: 0 });
        break;
      }

      case "reactionPunch2x": {
        const punchZ = clamp(finiteOr(seg.targetZoom, 2.0), 1.85, 2.15);
        const tx = finiteOr(seg.targetX, startX);
        const ty = finiteOr(seg.targetY, startY);
        const snapEnd = sf + Math.min(dur - 2, Math.max(6, Math.round(dur * 0.34)));
        pushKeyframe({ frame: sf, x: startX, y: startY, zoom: startZ, rotate: 0, easing: "aeSnapZoom" });
        pushKeyframe({ frame: snapEnd, x: tx, y: ty, zoom: punchZ, rotate: 0, easing: "aeSnapZoom" });
        pushKeyframe({
          frame: ef,
          x: tx,
          y: ty,
          zoom: Number(clamp(punchZ - 0.04, 1.85, 2.15).toFixed(4)),
          rotate: 0,
          easing: "aeMicroSettle",
        });
        bgBlurSchedule.push(
          { frame: sf, blurPx: 0 },
          { frame: snapEnd, blurPx: 2.6 },
          { frame: ef, blurPx: 2.4 }
        );
        break;
      }

      case "whipPanToProp": {
        const tx = finiteOr(seg.targetX, startX + 240);
        const ty = finiteOr(seg.targetY, startY - 120);
        const tz = clamp(finiteOr(seg.targetZoom, Math.max(1.22, startZ + 0.1)), 1.0, 2.15);
        const whipMid = sf + Math.min(dur - 2, Math.max(6, Math.round(dur * 0.42)));
        pushKeyframe({ frame: sf, x: startX, y: startY, zoom: startZ, rotate: 0, easing: "aeEaseInOut" });
        pushKeyframe({ frame: whipMid, x: tx, y: ty, zoom: tz, rotate: 0, easing: "aeSnapZoom" });
        pushKeyframe({
          frame: ef,
          x: tx,
          y: ty,
          zoom: Number((tz + 0.03).toFixed(4)),
          rotate: 0,
          easing: "aeMicroSettle",
        });
        const dir: 1 | -1 = tx >= startX ? 1 : -1;
        motionStreakSchedule.push({
          startFrame: sf + 1,
          endFrame: whipMid,
          strength: 1.0,
          dir,
        });
        bgBlurSchedule.push(
          { frame: sf, blurPx: 0 },
          { frame: whipMid, blurPx: 1.4 },
          { frame: ef, blurPx: 1.2 }
        );
        break;
      }

      case "dutchShockSnap": {
        const sign: 1 | -1 = seg.tiltSign === -1 ? -1 : 1;
        const tx = finiteOr(seg.targetX, startX);
        const ty = finiteOr(seg.targetY, startY);
        const baseZ = clamp(finiteOr(seg.targetZoom, startZ), 1.0, 2.15);
        const snapZ = clamp(baseZ + 0.12, 1.0, 2.25);
        const peakF = Math.min(ef - 2, sf + 5);
        const settleF = Math.min(ef, sf + Math.max(12, Math.round(dur * 0.72)));
        pushKeyframe({ frame: sf, x: startX, y: startY, zoom: baseZ, rotate: 0, easing: "aeSnapZoom" });
        pushKeyframe({
          frame: peakF,
          x: tx,
          y: ty,
          zoom: snapZ,
          rotate: Number((sign * 4.5).toFixed(3)),
          easing: "aeSnapZoom",
        });
        pushKeyframe({
          frame: settleF,
          x: tx,
          y: ty,
          zoom: Number(clamp(baseZ + 0.04, 1.0, 2.15).toFixed(4)),
          rotate: Number((sign * -0.6).toFixed(3)),
          easing: "aeMicroSettle",
        });
        pushKeyframe({
          frame: ef,
          x: tx,
          y: ty,
          zoom: Number(clamp(baseZ + 0.03, 1.0, 2.15).toFixed(4)),
          rotate: 0,
          easing: "aeMicroSettle",
        });
        bgBlurSchedule.push({ frame: sf, blurPx: 2.2 }, { frame: peakF, blurPx: 2.8 }, { frame: ef, blurPx: 1.8 });
        break;
      }

      case "slowDreadCreep": {
        const tx = finiteOr(seg.targetX, startX);
        const ty = finiteOr(seg.targetY, startY);
        const creepFrom = clamp(finiteOr(seg.fromZoom, 1.0), 0.9, 2.1);
        const creepTo = clamp(finiteOr(seg.targetZoom, creepFrom * 1.12), creepFrom + 0.04, 2.25);
        pushKeyframe({ frame: sf, x: startX, y: startY, zoom: creepFrom, rotate: 0, easing: "aeSmoothGlide" });
        pushKeyframe({ frame: ef, x: tx, y: ty, zoom: Number(creepTo.toFixed(4)), rotate: 0, easing: "aeSmoothGlide" });
        bgBlurSchedule.push({ frame: sf, blurPx: 0.8 }, { frame: ef, blurPx: 1.8 });
        break;
      }

      case "setHandoffSlide": {
        const slideDir: 1 | -1 = seg.slideDir === -1 ? -1 : 1;
        const deltaX = stageWidth * 0.38 * slideDir;
        const tx = finiteOr(seg.targetX, startX + deltaX);
        const ty = finiteOr(seg.targetY, startY);
        const slideZ = clamp(finiteOr(seg.targetZoom, Math.max(1.08, startZ)), 1.06, 1.8);
        pushKeyframe({ frame: sf, x: startX, y: startY, zoom: slideZ, rotate: 0, easing: "aeMatchDive" });
        pushKeyframe({ frame: ef, x: tx, y: ty, zoom: slideZ, rotate: 0, easing: "aeMatchDive" });
        motionStreakSchedule.push({
          startFrame: sf + 2,
          endFrame: ef - 2,
          strength: 1.15,
          dir: slideDir,
        });
        bgBlurSchedule.push({ frame: sf, blurPx: 0.6 }, { frame: Math.round((sf + ef) * 0.5), blurPx: 2.0 }, { frame: ef, blurPx: 0.4 });
        break;
      }
    }
  }

  return { keyframes, bgBlurSchedule, motionStreakSchedule, overscanPx };
};

/**
 * Evaluates smooth background depth-of-field blur (`0..3px`) at `frame`.
 */
export const evaluateCameraBgBlur = (
  frame: number,
  schedule: readonly CameraBlurKeyframe[]
): number => {
  if (schedule.length === 0) return 0;
  const sorted = [...schedule].sort((a, b) => a.frame - b.frame);
  if (frame <= sorted[0].frame) return clamp(sorted[0].blurPx, 0, 4);
  if (frame >= sorted[sorted.length - 1].frame) return clamp(sorted[sorted.length - 1].blurPx, 0, 4);
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const span = b.frame - a.frame;
      if (span <= 0) return clamp(b.blurPx, 0, 4);
      const t = clamp((frame - a.frame) / span, 0, 1);
      return Number(clamp(lerp(a.blurPx, b.blurPx, t), 0, 4).toFixed(3));
    }
  }
  return 0;
};

/**
 * Evaluates subtle directional speed-streak intensity during whip pans/slides.
 */
export const evaluateCameraStreak = (
  frame: number,
  schedule: readonly CameraStreakSpan[]
): { strength: number; dir: 1 | -1 } => {
  for (const span of schedule) {
    if (frame >= span.startFrame && frame <= span.endFrame) {
      const len = Math.max(1, span.endFrame - span.startFrame);
      const t = clamp((frame - span.startFrame) / len, 0, 1);
      const bell = Math.sin(t * Math.PI);
      return { strength: Number(clamp(bell * span.strength, 0, 1.2).toFixed(3)), dir: span.dir };
    }
  }
  return { strength: 0, dir: 1 };
};
