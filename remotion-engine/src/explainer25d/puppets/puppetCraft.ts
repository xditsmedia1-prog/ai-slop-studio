import React from "react";
import { Easing, interpolate } from "remotion";

export const WARM_INK = "#241726";
export const WARM_INK_SOFT = "#3B2840";

export type BrowExpression = "neutral" | "worried" | "stern" | "confident" | "shocked";
export type PuppetExpression = BrowExpression;

export const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export interface VariableInkStyle {
  stroke: string;
  strokeWidth: number;
  strokeLinecap: "round";
  strokeLinejoin: "round";
}

/**
 * Primary lit/base warm-ink contour style.
 * Pair with `getShadowOffsetProps` or `ShadowEdgePath` to render ~1.8x-2.2x
 * heavier ink along the bottom-right shadow edge.
 */
export const variableInkStyle = (
  baseWidth = 4.5,
  inkColor: string = WARM_INK
): VariableInkStyle => ({
  stroke: inkColor,
  strokeWidth: baseWidth,
  strokeLinecap: "round",
  strokeLinejoin: "round",
});

export interface ShadowOffsetProps {
  dx: number;
  dy: number;
  stroke: string;
  strokeWidth: number;
  strokeLinecap: "round";
  strokeLinejoin: "round";
}

/**
 * Computes offset-underlay stroke parameters so bottom-right edges appear
 * ~1.8x-2.2x heavier than upper-left lit strokes.
 */
export const getShadowOffsetProps = (
  baseWidth = 4.5,
  shadowFactor = 1.95,
  offsetScale = 1,
  inkColor: string = WARM_INK
): ShadowOffsetProps => {
  const clampedFactor = clamp(shadowFactor, 1.8, 2.2);
  return {
    dx: Number((baseWidth * 0.44 * offsetScale).toFixed(2)),
    dy: Number((baseWidth * 0.56 * offsetScale).toFixed(2)),
    stroke: inkColor,
    strokeWidth: Number((baseWidth * clampedFactor).toFixed(2)),
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };
};

export interface ShadowEdgePathProps {
  d: string;
  fill?: string;
  baseWidth?: number;
  shadowFactor?: number;
  offsetScale?: number;
  inkColor?: string;
  opacity?: number;
  transform?: string;
}

/**
 * Renders a crisp SVG path with a bottom-right warm-ink shadow underlay
 * (~1.95x effective weight on the shadow side) and clean lit-side outline.
 */
export const ShadowEdgePath: React.FC<ShadowEdgePathProps> = ({
  d,
  fill = "none",
  baseWidth = 4.5,
  shadowFactor = 1.95,
  offsetScale = 1,
  inkColor = WARM_INK,
  opacity,
  transform,
}) => {
  const shadow = getShadowOffsetProps(baseWidth, shadowFactor, offsetScale, inkColor);
  const shadowFill = fill === "none" ? "none" : inkColor;

  return React.createElement(
    "g",
    { opacity, transform },
    React.createElement("path", {
      d,
      transform: `translate(${shadow.dx}, ${shadow.dy})`,
      fill: shadowFill,
      stroke: shadow.stroke,
      strokeWidth: shadow.strokeWidth,
      strokeLinecap: shadow.strokeLinecap,
      strokeLinejoin: shadow.strokeLinejoin,
    }),
    React.createElement("path", {
      d,
      fill,
      stroke: inkColor,
      strokeWidth: baseWidth,
      strokeLinecap: "round",
      strokeLinejoin: "round",
    })
  );
};

export interface ShadowEdgeEllipseProps {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  fill?: string;
  baseWidth?: number;
  shadowFactor?: number;
  offsetScale?: number;
  inkColor?: string;
  opacity?: number;
  transform?: string;
}

export const ShadowEdgeEllipse: React.FC<ShadowEdgeEllipseProps> = ({
  cx,
  cy,
  rx,
  ry,
  fill = "none",
  baseWidth = 4.5,
  shadowFactor = 1.95,
  offsetScale = 1,
  inkColor = WARM_INK,
  opacity,
  transform,
}) => {
  const shadow = getShadowOffsetProps(baseWidth, shadowFactor, offsetScale, inkColor);
  const shadowFill = fill === "none" ? "none" : inkColor;

  return React.createElement(
    "g",
    { opacity, transform },
    React.createElement("ellipse", {
      cx: cx + shadow.dx,
      cy: cy + shadow.dy,
      rx,
      ry,
      fill: shadowFill,
      stroke: shadow.stroke,
      strokeWidth: shadow.strokeWidth,
    }),
    React.createElement("ellipse", {
      cx,
      cy,
      rx,
      ry,
      fill,
      stroke: inkColor,
      strokeWidth: baseWidth,
    })
  );
};

export interface ShadowEdgeRectProps {
  x: number;
  y: number;
  width: number;
  height: number;
  rx?: number;
  ry?: number;
  fill?: string;
  baseWidth?: number;
  shadowFactor?: number;
  offsetScale?: number;
  inkColor?: string;
  opacity?: number;
  transform?: string;
}

export const ShadowEdgeRect: React.FC<ShadowEdgeRectProps> = ({
  x,
  y,
  width,
  height,
  rx = 0,
  ry,
  fill = "none",
  baseWidth = 4.5,
  shadowFactor = 1.95,
  offsetScale = 1,
  inkColor = WARM_INK,
  opacity,
  transform,
}) => {
  const shadow = getShadowOffsetProps(baseWidth, shadowFactor, offsetScale, inkColor);
  const shadowFill = fill === "none" ? "none" : inkColor;

  return React.createElement(
    "g",
    { opacity, transform },
    React.createElement("rect", {
      x: x + shadow.dx,
      y: y + shadow.dy,
      width,
      height,
      rx,
      ry,
      fill: shadowFill,
      stroke: shadow.stroke,
      strokeWidth: shadow.strokeWidth,
      strokeLinejoin: "round",
    }),
    React.createElement("rect", {
      x,
      y,
      width,
      height,
      rx,
      ry,
      fill,
      stroke: inkColor,
      strokeWidth: baseWidth,
      strokeLinejoin: "round",
    })
  );
};

/**
 * Generates a thick-inner-to-sharp-tip tapered wedge eyebrow SVG path.
 * `side === "left"` sits on viewer's left (inner near nose +x, sharp tip -x).
 * `side === "right"` sits on viewer's right (inner near nose -x, sharp tip +x).
 */
export const buildWedgeBrowPath = (
  side: "left" | "right",
  expression: BrowExpression,
  opts?: {
    cx?: number;
    cy?: number;
    width?: number;
    thickness?: number;
  }
): string => {
  const cx = opts?.cx ?? 0;
  const cy = opts?.cy ?? 0;
  const width = opts?.width ?? 34;
  const thick = opts?.thickness ?? 9.5;
  const dir = side === "left" ? -1 : 1;

  let innerY = 0;
  let midY = -3.5;
  let outerY = 2;

  switch (expression) {
    case "neutral":
      innerY = 0;
      midY = -4;
      outerY = 1.5;
      break;
    case "worried":
      innerY = -8.5;
      midY = -3.5;
      outerY = 5.5;
      break;
    case "stern":
      innerY = 7.5;
      midY = -1.5;
      outerY = -7.5;
      break;
    case "confident":
      if (side === "left") {
        innerY = -3.5;
        midY = -9.5;
        outerY = -2.5;
      } else {
        innerY = 2.5;
        midY = -1.8;
        outerY = -3.2;
      }
      break;
    case "shocked":
      innerY = -10.5;
      midY = -13.5;
      outerY = -2.5;
      break;
  }

  const innerX = cx - dir * (width * 0.42);
  const midX = cx + dir * (width * 0.14);
  const outerX = cx + dir * (width * 0.58);

  const innerTopY = cy + innerY - thick * 0.52;
  const innerBotY = cy + innerY + thick * 0.52;
  const midTopY = cy + midY - thick * 0.44;
  const midBotY = cy + midY + thick * 0.28;
  const outerTipY = cy + outerY;
  const innerCapX = innerX - dir * (thick * 0.28);

  return [
    `M ${innerX.toFixed(1)} ${innerTopY.toFixed(1)}`,
    `Q ${midX.toFixed(1)} ${midTopY.toFixed(1)} ${outerX.toFixed(1)} ${outerTipY.toFixed(1)}`,
    `Q ${midX.toFixed(1)} ${midBotY.toFixed(1)} ${innerX.toFixed(1)} ${innerBotY.toFixed(1)}`,
    `Q ${innerCapX.toFixed(1)} ${(cy + innerY).toFixed(1)} ${innerX.toFixed(1)} ${innerTopY.toFixed(1)}`,
    "Z",
  ].join(" ");
};

export interface CartoonMouthSpec {
  d: string;
  fill: string;
  strokeOnly: boolean;
  teethPath?: string;
  tonguePath?: string;
}

/**
 * Generates an off-level asymmetric cartoon mouth + optional talking viseme geometry.
 */
export const buildCartoonMouthSpec = (
  expression: BrowExpression,
  opts?: {
    cx?: number;
    cy?: number;
    width?: number;
    visemeProgress?: number;
    talkOpen?: number;
  }
): CartoonMouthSpec => {
  const cx = opts?.cx ?? 0;
  const cy = opts?.cy ?? 0;
  const width = opts?.width ?? 36;

  const visemeAmt =
    opts?.visemeProgress !== undefined
      ? Math.abs(Math.sin(opts.visemeProgress * Math.PI))
      : 0;
  const openness = clamp(Math.max(opts?.talkOpen ?? 0, visemeAmt), 0, 1);

  if (openness > 0.08 || expression === "shocked") {
    const effectiveOpen = expression === "shocked" ? Math.max(0.65, openness) : openness;
    const hw = width * (expression === "shocked" ? 0.34 : 0.46);
    const h = 5 + effectiveOpen * (expression === "shocked" ? 20 : 15);
    const skew = expression === "confident" ? -3.2 : expression === "worried" ? 2.6 : -1.5;

    const leftX = cx - hw;
    const rightX = cx + hw;
    const leftY = cy - 1 + skew * 0.5;
    const rightY = cy + 1 - skew * 0.5;
    const topY = cy - h * 0.32;
    const botY = cy + h * 0.96;

    const d = [
      `M ${leftX.toFixed(1)} ${leftY.toFixed(1)}`,
      `Q ${(cx + 2).toFixed(1)} ${topY.toFixed(1)} ${rightX.toFixed(1)} ${rightY.toFixed(1)}`,
      `Q ${(cx - 1.5).toFixed(1)} ${botY.toFixed(1)} ${leftX.toFixed(1)} ${leftY.toFixed(1)}`,
      "Z",
    ].join(" ");

    const teethPath =
      effectiveOpen > 0.32
        ? [
            `M ${(leftX + 3).toFixed(1)} ${(leftY + 1).toFixed(1)}`,
            `Q ${cx.toFixed(1)} ${(topY + 2).toFixed(1)} ${(rightX - 3).toFixed(1)} ${(rightY + 1).toFixed(1)}`,
            `L ${(rightX - 5).toFixed(1)} ${(cy + 3.5).toFixed(1)}`,
            `Q ${cx.toFixed(1)} ${(cy + 4.5).toFixed(1)} ${(leftX + 5).toFixed(1)} ${(cy + 3.5).toFixed(1)}`,
            "Z",
          ].join(" ")
        : undefined;

    const tonguePath =
      effectiveOpen > 0.45
        ? `M ${(cx - hw * 0.48).toFixed(1)} ${(botY - 3).toFixed(1)} Q ${cx.toFixed(1)} ${(cy + h * 0.25).toFixed(1)} ${(cx + hw * 0.48).toFixed(1)} ${(botY - 3).toFixed(1)} Z`
        : undefined;

    return {
      d,
      fill: "#591A2B",
      strokeOnly: false,
      teethPath,
      tonguePath,
    };
  }

  const hw = width * 0.5;
  switch (expression) {
    case "confident": {
      // Off-level knowing smirk hooked higher on viewer's right
      const d = `M ${(cx - hw * 0.85).toFixed(1)} ${(cy + 2.5).toFixed(1)} Q ${(cx + 1).toFixed(1)} ${(cy + 5.5).toFixed(1)} ${(cx + hw).toFixed(1)} ${(cy - 6.5).toFixed(1)} M ${(cx + hw - 2).toFixed(1)} ${(cy - 9.5).toFixed(1)} Q ${(cx + hw + 3).toFixed(1)} ${(cy - 5.5).toFixed(1)} ${(cx + hw - 1).toFixed(1)} ${(cy - 2.5).toFixed(1)}`;
      return { d, fill: "none", strokeOnly: true };
    }
    case "worried": {
      // Asymmetric wavy worried frown sloping down on one side
      const d = `M ${(cx - hw * 0.9).toFixed(1)} ${(cy + 5.5).toFixed(1)} Q ${(cx - hw * 0.2).toFixed(1)} ${(cy - 3.5).toFixed(1)} ${(cx + hw * 0.3).toFixed(1)} ${(cy + 2.0).toFixed(1)} Q ${(cx + hw * 0.7).toFixed(1)} ${(cy + 6.5).toFixed(1)} ${(cx + hw * 0.95).toFixed(1)} ${(cy + 3.0).toFixed(1)}`;
      return { d, fill: "none", strokeOnly: true };
    }
    case "stern": {
      // Sharp off-level grim line
      const d = `M ${(cx - hw * 0.95).toFixed(1)} ${(cy + 5.0).toFixed(1)} Q ${(cx - 2).toFixed(1)} ${(cy - 4.5).toFixed(1)} ${(cx + hw * 0.9).toFixed(1)} ${(cy + 2.5).toFixed(1)}`;
      return { d, fill: "none", strokeOnly: true };
    }
    case "neutral":
    default: {
      // Slight relaxed asymmetry
      const d = `M ${(cx - hw * 0.88).toFixed(1)} ${(cy + 1.8).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(cy + 4.8).toFixed(1)} ${(cx + hw * 0.92).toFixed(1)} ${(cy - 2.2).toFixed(1)}`;
      return { d, fill: "none", strokeOnly: true };
    }
  }
};

export const buildCartoonMouthPath = (
  expression: BrowExpression,
  opts?: {
    cx?: number;
    cy?: number;
    width?: number;
    visemeProgress?: number;
    talkOpen?: number;
  }
): string => buildCartoonMouthSpec(expression, opts).d;

export interface ShotCameraSpec {
  scaleFrom: number;
  scaleTo: number;
  panXFrom: number;
  panXTo: number;
  panYFrom: number;
  panYTo: number;
  tiltFromDeg?: number;
  tiltToDeg?: number;
  arcX?: number;
  arcY?: number;
  creepAmpX?: number;
  creepAmpY?: number;
  creepAmpScale?: number;
  impactFrame?: number;
  impactStrength?: number;
}

export interface ShotCameraState {
  scale: number;
  x: number;
  y: number;
  tiltDeg: number;
  progress: number;
  easedProgress: number;
  transform: string;
}

// Bezier tuned so velocity peaks around ~40% of move duration and settles gently.
const CAMERA_PEAK_40_EASE = Easing.bezier(0.36, 0.1, 0.24, 1.0);

/**
 * Continuous shot camera solver guaranteeing non-zero life across every frame,
 * eased push/pull/arc moves peaking near ~40% duration, and optional damped shake.
 */
export const computeShotCamera = (
  frame: number,
  durationFrames: number,
  spec: ShotCameraSpec
): ShotCameraState => {
  const safeDur = Math.max(2, durationFrames);
  const progress = clamp(frame / (safeDur - 1), 0, 1);
  const easedProgress = CAMERA_PEAK_40_EASE(progress);

  const baseScale = lerp(spec.scaleFrom, spec.scaleTo, easedProgress);
  const baseX = lerp(spec.panXFrom, spec.panXTo, easedProgress);
  const baseY = lerp(spec.panYFrom, spec.panYTo, easedProgress);
  const baseTilt = lerp(spec.tiltFromDeg ?? 0, spec.tiltToDeg ?? 0, easedProgress);

  const arcPhase = Math.sin(progress * Math.PI);
  const arcOffsetX = (spec.arcX ?? 0) * arcPhase;
  const arcOffsetY = (spec.arcY ?? 0) * arcPhase;

  const creepAmpX = spec.creepAmpX ?? 6;
  const creepAmpY = spec.creepAmpY ?? 5;
  const creepAmpScale = spec.creepAmpScale ?? 0.005;

  const creepX = Math.sin(frame * 0.032 + 0.35) * creepAmpX;
  const creepY = Math.cos(frame * 0.026) * creepAmpY;
  const creepScale = (1 - Math.cos(progress * Math.PI)) * 0.5 * creepAmpScale;

  let shakeX = 0;
  let shakeY = 0;
  let shakeTilt = 0;
  if (spec.impactFrame !== undefined && frame >= spec.impactFrame) {
    const dt = frame - spec.impactFrame;
    if (dt <= 14) {
      const strength = spec.impactStrength ?? 9;
      const decay = Math.exp(-dt * 0.32);
      shakeX = Math.sin(dt * 2.8) * strength * decay;
      shakeY = Math.cos(dt * 3.5) * strength * 0.65 * decay;
      shakeTilt = Math.sin(dt * 2.2) * 1.15 * decay;
    }
  }

  const scale = baseScale + creepScale;
  const x = baseX + arcOffsetX + creepX + shakeX;
  const y = baseY + arcOffsetY + creepY + shakeY;
  const tiltDeg = baseTilt + shakeTilt;

  return {
    scale,
    x,
    y,
    tiltDeg,
    progress,
    easedProgress,
    transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${tiltDeg.toFixed(3)}deg) scale(${scale.toFixed(4)})`,
  };
};

/**
 * Deterministic squash/overshoot curve (`0.72 -> 1.12 -> 0.96 -> 1.0`) for prop & beat reveals.
 */
export const popOvershoot = (
  frame: number,
  startFrame = 0,
  durationFrames = 14
): number => {
  const local = frame - startFrame;
  if (local <= 0) return 0.72;
  const dur = Math.max(4, durationFrames);
  const t = clamp(local / dur, 0, 1);

  if (t < 0.38) {
    return interpolate(t, [0, 0.38], [0.72, 1.12], {
      easing: Easing.out(Easing.quad),
    });
  }
  if (t < 0.72) {
    return interpolate(t, [0.38, 0.72], [1.12, 0.96], {
      easing: Easing.inOut(Easing.sin),
    });
  }
  return interpolate(t, [0.72, 1], [0.96, 1.0], {
    easing: Easing.out(Easing.sin),
  });
};

/**
 * Deterministic 3-frame blink every ~95-120 frames with per-character seed offset
 * so no two characters blink in sync.
 */
export const isBlinking = (frame: number, seed: number): boolean => {
  const s = Math.abs(Math.trunc(seed));
  const period = 97 + ((s * 7) % 23); // 97..119 frames
  const offset = 14 + ((s * 29 + 13) % 79); // 14..92 phase stagger
  const phase = ((Math.floor(frame) + offset) % period + period) % period;
  return phase >= period - 3;
};

/* ============================================================================
 * v2.0 EXPRESSIVE ACTING POSES, FACE EXPRESSIONS & EMOTION POP SPRING
 * (Additive & strictly backward-compatible with v1.x exports above.)
 * ============================================================================ */

export type ActingPose =
  | "idle"
  | "scratch_head"
  | "hand_on_heart"
  | "pleading_reach"
  | "slumped_sad"
  | "hands_on_hips"
  | "cheerful_hug"
  | "web_pull_lean"
  | "scheming_reach";

export type FaceExpression =
  | "neutral"
  | "curious"
  | "worried"
  | "sad_closed"
  | "happy_squint"
  | "shocked_o"
  | "proud_smile"
  | "scheming";

export type ActingHandPose = "mitten" | "point" | "fist" | "grip";

export interface ActingPoseSpec {
  id: ActingPose;
  torsoTiltDeg: number;
  torsoDropY: number;
  shoulderSlopeDeg: number;
  headTiltDeg: number;
  headOffsetY: number;
  /** Target hand coordinates relative to character shoulder-center origin `(0, 0)`. */
  leftHandTarget: { x: number; y: number };
  rightHandTarget: { x: number; y: number };
  leftHandPose: ActingHandPose;
  rightHandPose: ActingHandPose;
  leftBendDir: 1 | -1;
  rightBendDir: 1 | -1;
  breathingAmp: number;
}

export const ACTING_POSE_PRESETS: Readonly<Record<ActingPose, ActingPoseSpec>> = {
  idle: {
    id: "idle",
    torsoTiltDeg: 0,
    torsoDropY: 0,
    shoulderSlopeDeg: 0,
    headTiltDeg: 0,
    headOffsetY: 0,
    leftHandTarget: { x: -64, y: 112 },
    rightHandTarget: { x: 64, y: 112 },
    leftHandPose: "mitten",
    rightHandPose: "mitten",
    leftBendDir: -1,
    rightBendDir: 1,
    breathingAmp: 0.015,
  },
  scratch_head: {
    id: "scratch_head",
    torsoTiltDeg: -3.5,
    torsoDropY: 2,
    shoulderSlopeDeg: -4,
    headTiltDeg: -8.5,
    headOffsetY: 2,
    leftHandTarget: { x: -66, y: 108 },
    rightHandTarget: { x: 46, y: -96 },
    leftHandPose: "mitten",
    rightHandPose: "point",
    leftBendDir: -1,
    rightBendDir: 1,
    breathingAmp: 0.018,
  },
  hand_on_heart: {
    id: "hand_on_heart",
    torsoTiltDeg: 2,
    torsoDropY: 1,
    shoulderSlopeDeg: 2.5,
    headTiltDeg: 5,
    headOffsetY: 2,
    leftHandTarget: { x: -60, y: 110 },
    rightHandTarget: { x: -8, y: 34 },
    leftHandPose: "mitten",
    rightHandPose: "mitten",
    leftBendDir: -1,
    rightBendDir: 1,
    breathingAmp: 0.02,
  },
  pleading_reach: {
    id: "pleading_reach",
    torsoTiltDeg: 6.5,
    torsoDropY: 4,
    shoulderSlopeDeg: -2,
    headTiltDeg: -4,
    headOffsetY: 0,
    leftHandTarget: { x: -72, y: 92 },
    rightHandTarget: { x: 118, y: 26 },
    leftHandPose: "mitten",
    rightHandPose: "point",
    leftBendDir: -1,
    rightBendDir: 1,
    breathingAmp: 0.022,
  },
  slumped_sad: {
    id: "slumped_sad",
    torsoTiltDeg: 8.5,
    torsoDropY: 14,
    shoulderSlopeDeg: 9,
    headTiltDeg: 13,
    headOffsetY: 11,
    leftHandTarget: { x: -46, y: 126 },
    rightHandTarget: { x: 46, y: 126 },
    leftHandPose: "mitten",
    rightHandPose: "mitten",
    leftBendDir: -1,
    rightBendDir: 1,
    breathingAmp: 0.012,
  },
  hands_on_hips: {
    id: "hands_on_hips",
    torsoTiltDeg: -2,
    torsoDropY: -3,
    shoulderSlopeDeg: -3,
    headTiltDeg: -3,
    headOffsetY: -2,
    leftHandTarget: { x: -50, y: 86 },
    rightHandTarget: { x: 50, y: 86 },
    leftHandPose: "fist",
    rightHandPose: "fist",
    leftBendDir: 1,
    rightBendDir: -1,
    breathingAmp: 0.018,
  },
  cheerful_hug: {
    id: "cheerful_hug",
    torsoTiltDeg: -2.5,
    torsoDropY: -4,
    shoulderSlopeDeg: -2,
    headTiltDeg: 4,
    headOffsetY: -3,
    leftHandTarget: { x: -96, y: 42 },
    rightHandTarget: { x: 96, y: 42 },
    leftHandPose: "mitten",
    rightHandPose: "mitten",
    leftBendDir: -1,
    rightBendDir: 1,
    breathingAmp: 0.022,
  },
  web_pull_lean: {
    id: "web_pull_lean",
    torsoTiltDeg: -11,
    torsoDropY: 6,
    shoulderSlopeDeg: -6,
    headTiltDeg: 7.5,
    headOffsetY: 2,
    leftHandTarget: { x: 92, y: 24 },
    rightHandTarget: { x: 118, y: -20 },
    leftHandPose: "grip",
    rightHandPose: "grip",
    leftBendDir: -1,
    rightBendDir: 1,
    breathingAmp: 0.024,
  },
  scheming_reach: {
    id: "scheming_reach",
    torsoTiltDeg: 5,
    torsoDropY: 3,
    shoulderSlopeDeg: -5,
    headTiltDeg: -6,
    headOffsetY: 4,
    leftHandTarget: { x: -64, y: 66 },
    rightHandTarget: { x: 108, y: 12 },
    leftHandPose: "fist",
    rightHandPose: "grip",
    leftBendDir: -1,
    rightBendDir: 1,
    breathingAmp: 0.014,
  },
};

/**
 * Returns the acting pose kinematics for a puppet rig. Optionally mirrors the
 * pose horizontally (`facing: "left"`) and layers subtle living secondary sway
 * when `frame` is passed.
 */
export const getActingPoseSpec = (
  pose: ActingPose,
  opts?: { frame?: number; seed?: number; facing?: "left" | "right" }
): ActingPoseSpec => {
  const base = ACTING_POSE_PRESETS[pose];
  const f = opts?.frame;
  const seed = opts?.seed ?? 1;
  const mirror = opts?.facing === "left" ? -1 : 1;

  const sway = f === undefined ? 0 : Math.sin(f * 0.06 + seed * 1.13);
  const scratchWiggle =
    pose === "scratch_head" && f !== undefined ? Math.sin(f * 0.34 + seed) * 5.5 : 0;
  const reachPulse =
    (pose === "pleading_reach" || pose === "scheming_reach" || pose === "web_pull_lean") &&
    f !== undefined
      ? Math.sin(f * 0.14 + seed) * 4.0
      : 0;

  return {
    ...base,
    torsoTiltDeg: Number((base.torsoTiltDeg * mirror + sway * 0.85).toFixed(2)),
    headTiltDeg: Number((base.headTiltDeg * mirror + sway * 1.4).toFixed(2)),
    leftHandTarget: {
      x: Number((base.leftHandTarget.x * mirror).toFixed(1)),
      y: Number((base.leftHandTarget.y + sway * 2.2).toFixed(1)),
    },
    rightHandTarget: {
      x: Number(((base.rightHandTarget.x + reachPulse) * mirror).toFixed(1)),
      y: Number((base.rightHandTarget.y + scratchWiggle - sway * 1.8).toFixed(1)),
    },
    leftBendDir: (mirror === 1 ? base.leftBendDir : -base.leftBendDir) as 1 | -1,
    rightBendDir: (mirror === 1 ? base.rightBendDir : -base.rightBendDir) as 1 | -1,
  };
};

export interface FaceExpressionSpec {
  id: FaceExpression;
  browExpression: BrowExpression;
  leftBrowTiltDeg: number;
  rightBrowTiltDeg: number;
  browLiftY: number;
  eyeOpenScale: number;
  upperLidSquint: number;
  lowerLidSquint: number;
  pupilScale: number;
  cheekBlushOpacity: number;
  mouth: CartoonMouthSpec;
  sweatDropSuggested: boolean;
}

const FACE_EXPRESSION_CONFIG: Readonly<
  Record<
    FaceExpression,
    {
      browExpression: BrowExpression;
      leftBrowTiltDeg: number;
      rightBrowTiltDeg: number;
      browLiftY: number;
      eyeOpenScale: number;
      upperLidSquint: number;
      lowerLidSquint: number;
      pupilScale: number;
      cheekBlushOpacity: number;
      sweatDropSuggested: boolean;
    }
  >
> = {
  neutral: {
    browExpression: "neutral",
    leftBrowTiltDeg: 0,
    rightBrowTiltDeg: 0,
    browLiftY: 0,
    eyeOpenScale: 1.0,
    upperLidSquint: 0.0,
    lowerLidSquint: 0.0,
    pupilScale: 1.0,
    cheekBlushOpacity: 0.14,
    sweatDropSuggested: false,
  },
  curious: {
    browExpression: "confident",
    leftBrowTiltDeg: -8,
    rightBrowTiltDeg: 4,
    browLiftY: -4,
    eyeOpenScale: 1.06,
    upperLidSquint: 0.0,
    lowerLidSquint: 0.08,
    pupilScale: 1.04,
    cheekBlushOpacity: 0.16,
    sweatDropSuggested: false,
  },
  worried: {
    browExpression: "worried",
    leftBrowTiltDeg: -16,
    rightBrowTiltDeg: 16,
    browLiftY: -3,
    eyeOpenScale: 1.02,
    upperLidSquint: 0.14,
    lowerLidSquint: 0.18,
    pupilScale: 0.72,
    cheekBlushOpacity: 0.08,
    sweatDropSuggested: true,
  },
  sad_closed: {
    browExpression: "worried",
    leftBrowTiltDeg: -18,
    rightBrowTiltDeg: 18,
    browLiftY: 3,
    eyeOpenScale: 0.08,
    upperLidSquint: 0.92,
    lowerLidSquint: 0.35,
    pupilScale: 0.9,
    cheekBlushOpacity: 0.12,
    sweatDropSuggested: false,
  },
  happy_squint: {
    browExpression: "confident",
    leftBrowTiltDeg: -5,
    rightBrowTiltDeg: 5,
    browLiftY: -5,
    eyeOpenScale: 0.22,
    upperLidSquint: 0.25,
    lowerLidSquint: 0.75,
    pupilScale: 1.08,
    cheekBlushOpacity: 0.42,
    sweatDropSuggested: false,
  },
  shocked_o: {
    browExpression: "shocked",
    leftBrowTiltDeg: -10,
    rightBrowTiltDeg: 10,
    browLiftY: -10,
    eyeOpenScale: 1.24,
    upperLidSquint: 0.0,
    lowerLidSquint: 0.0,
    pupilScale: 0.62,
    cheekBlushOpacity: 0.06,
    sweatDropSuggested: true,
  },
  proud_smile: {
    browExpression: "confident",
    leftBrowTiltDeg: -4,
    rightBrowTiltDeg: -2,
    browLiftY: -2,
    eyeOpenScale: 0.86,
    upperLidSquint: 0.18,
    lowerLidSquint: 0.26,
    pupilScale: 1.0,
    cheekBlushOpacity: 0.3,
    sweatDropSuggested: false,
  },
  scheming: {
    browExpression: "stern",
    leftBrowTiltDeg: 15,
    rightBrowTiltDeg: -15,
    browLiftY: 4,
    eyeOpenScale: 0.76,
    upperLidSquint: 0.42,
    lowerLidSquint: 0.24,
    pupilScale: 0.88,
    cheekBlushOpacity: 0.05,
    sweatDropSuggested: false,
  },
};

/**
 * Generates an expressive mouth path spec for all 8 v2.0 `FaceExpression` states,
 * including crisp `shocked_o` oval O-mouth, `sad_closed` droop, `happy_squint`
 * wide joyful grin, `proud_smile`, and `scheming` smirk, with seamless `talkOpen`.
 */
export const buildFaceExpressionMouthSpec = (
  expression: FaceExpression,
  opts?: {
    cx?: number;
    cy?: number;
    width?: number;
    talkOpen?: number;
  }
): CartoonMouthSpec => {
  const cx = opts?.cx ?? 0;
  const cy = opts?.cy ?? 0;
  const width = opts?.width ?? 36;
  const hw = width * 0.5;
  const talkOpen = clamp(opts?.talkOpen ?? 0, 0, 1);

  if (expression === "shocked_o") {
    const rx = width * (0.28 + talkOpen * 0.08);
    const ry = 10.5 + talkOpen * 8.5;
    const d = [
      `M ${(cx - rx).toFixed(1)} ${cy.toFixed(1)}`,
      `A ${rx.toFixed(1)} ${ry.toFixed(1)} 0 1 0 ${(cx + rx).toFixed(1)} ${cy.toFixed(1)}`,
      `A ${rx.toFixed(1)} ${ry.toFixed(1)} 0 1 0 ${(cx - rx).toFixed(1)} ${cy.toFixed(1)}`,
      "Z",
    ].join(" ");
    const tonguePath = `M ${(cx - rx * 0.55).toFixed(1)} ${(cy + ry * 0.65).toFixed(1)} Q ${cx.toFixed(1)} ${(cy + ry * 0.1).toFixed(1)} ${(cx + rx * 0.55).toFixed(1)} ${(cy + ry * 0.65).toFixed(1)} Z`;
    return { d, fill: "#591A2B", strokeOnly: false, tonguePath };
  }

  if (talkOpen > 0.12) {
    return buildCartoonMouthSpec(FACE_EXPRESSION_CONFIG[expression].browExpression, {
      cx,
      cy,
      width,
      talkOpen,
    });
  }

  switch (expression) {
    case "curious":
      return {
        d: `M ${(cx - hw * 0.55).toFixed(1)} ${(cy + 2.5).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(cy + 5.2).toFixed(1)} ${(cx + hw * 0.65).toFixed(1)} ${(cy - 2.0).toFixed(1)}`,
        fill: "none",
        strokeOnly: true,
      };
    case "sad_closed":
      return {
        d: `M ${(cx - hw * 0.85).toFixed(1)} ${(cy + 7.5).toFixed(1)} Q ${cx.toFixed(1)} ${(cy - 6.5).toFixed(1)} ${(cx + hw * 0.85).toFixed(1)} ${(cy + 7.5).toFixed(1)}`,
        fill: "none",
        strokeOnly: true,
      };
    case "happy_squint": {
      const d = `M ${(cx - hw * 0.98).toFixed(1)} ${(cy - 3.5).toFixed(1)} Q ${cx.toFixed(1)} ${(cy + 16.5).toFixed(1)} ${(cx + hw * 0.98).toFixed(1)} ${(cy - 3.5).toFixed(1)} Q ${cx.toFixed(1)} ${(cy + 1.0).toFixed(1)} ${(cx - hw * 0.98).toFixed(1)} ${(cy - 3.5).toFixed(1)} Z`;
      const teethPath = `M ${(cx - hw * 0.8).toFixed(1)} ${(cy - 2.2).toFixed(1)} Q ${cx.toFixed(1)} ${(cy + 1.4).toFixed(1)} ${(cx + hw * 0.8).toFixed(1)} ${(cy - 2.2).toFixed(1)} L ${(cx + hw * 0.65).toFixed(1)} ${(cy + 3.2).toFixed(1)} Q ${cx.toFixed(1)} ${(cy + 6.0).toFixed(1)} ${(cx - hw * 0.65).toFixed(1)} ${(cy + 3.2).toFixed(1)} Z`;
      return { d, fill: "#6B1F33", strokeOnly: false, teethPath };
    }
    case "proud_smile":
      return {
        d: `M ${(cx - hw * 0.88).toFixed(1)} ${(cy + 1.0).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(cy + 11.5).toFixed(1)} ${(cx + hw * 0.96).toFixed(1)} ${(cy - 4.5).toFixed(1)}`,
        fill: "none",
        strokeOnly: true,
      };
    case "scheming": {
      const d = `M ${(cx - hw * 0.92).toFixed(1)} ${(cy + 2.5).toFixed(1)} Q ${(cx + 1).toFixed(1)} ${(cy + 7.5).toFixed(1)} ${(cx + hw).toFixed(1)} ${(cy - 7.5).toFixed(1)} Q ${(cx + hw * 0.2).toFixed(1)} ${(cy + 1.0).toFixed(1)} ${(cx - hw * 0.92).toFixed(1)} ${(cy + 2.5).toFixed(1)} Z`;
      return { d, fill: "#FFFDF8", strokeOnly: false };
    }
    case "worried":
    case "neutral":
    default:
      return buildCartoonMouthSpec(FACE_EXPRESSION_CONFIG[expression].browExpression, {
        cx,
        cy,
        width,
        talkOpen: 0,
      });
  }
};

/** Returns complete brow, eyelid, pupil, cheek-blush, and mouth spec for a `FaceExpression`. */
export const getFaceExpressionSpec = (
  expression: FaceExpression,
  opts?: { cx?: number; cy?: number; width?: number; talkOpen?: number }
): FaceExpressionSpec => {
  const cfg = FACE_EXPRESSION_CONFIG[expression];
  return {
    id: expression,
    ...cfg,
    mouth: buildFaceExpressionMouthSpec(expression, opts),
  };
};

/** Builds a tapered wedge eyebrow path directly from a v2.0 `FaceExpression`. */
export const buildExpressiveBrowPath = (
  side: "left" | "right",
  expression: FaceExpression,
  opts?: { cx?: number; cy?: number; width?: number; thickness?: number }
): string => {
  const cfg = FACE_EXPRESSION_CONFIG[expression];
  return buildWedgeBrowPath(side, cfg.browExpression, {
    cx: opts?.cx,
    cy: (opts?.cy ?? 0) + cfg.browLiftY,
    width: opts?.width,
    thickness: opts?.thickness,
  });
};

export interface ExpressionPopScaleResult {
  scaleX: number;
  scaleY: number;
  translateY: number;
  progress: number;
  transform: string;
}

/**
 * Deterministic micro squash-and-stretch spring pulse fired when a puppet changes
 * facial expression (`changeFrame`). Volume-preserving (~scaleX * scaleY ≈ 1)
 * and settles cleanly to `(1, 1, 0)` within `durationFrames`.
 */
export const expressionPopScale = (
  frame: number,
  changeFrame: number,
  opts?: { durationFrames?: number; intensity?: number }
): ExpressionPopScaleResult => {
  const dur = Math.max(4, opts?.durationFrames ?? 12);
  const intensity = clamp(opts?.intensity ?? 1, 0, 2);
  const dt = frame - changeFrame;

  if (dt < 0 || dt >= dur) {
    return {
      scaleX: 1,
      scaleY: 1,
      translateY: 0,
      progress: 1,
      transform: "translate(0, 0) scale(1, 1)",
    };
  }

  const t = clamp(dt / dur, 0, 1);
  // Damped spring pulse: stretches vertically on frame 1–2, rebounds wider, settles cleanly to 1.
  const envelope = Math.exp(-t * 4.2) * (1 - t);
  const wave = Math.sin(t * Math.PI * 2.5);
  const stretch = wave * 0.1 * intensity * envelope;

  const scaleY = Number(clamp(1 + stretch, 0.85, 1.18).toFixed(4));
  const scaleX = Number(clamp(1 - stretch * 0.9, 0.86, 1.16).toFixed(4));
  const translateY = Number((-stretch * 28).toFixed(2));

  return {
    scaleX,
    scaleY,
    translateY,
    progress: Number(t.toFixed(4)),
    transform: `translate(0, ${translateY}) scale(${scaleX}, ${scaleY})`,
  };
};
