import React, { useId } from "react";
import { SplitPinJoint, type SplitPinVariant } from "./PaperCraftPrimitives";
import type { GestureType } from "./puppetActing";
import {
  WARM_INK,
  clamp,
  getShadowOffsetProps,
  lerp,
  popOvershoot,
} from "./puppetCraft";

export type { GestureType } from "./puppetActing";

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/* ============================================================================
 * INTERNAL ANALYTICAL 2-BONE ARM IK (SELF-CONTAINED, NaN-SAFE, ZERO NOIR DEPS)
 * ============================================================================ */

interface Point2D {
  x: number;
  y: number;
}

interface ArmIKSolution {
  shoulder: Point2D;
  elbow: Point2D;
  wrist: Point2D;
  upperAngleDeg: number;
  lowerAngleDeg: number;
}

function solveTwoBoneArmIK(
  shoulder: Point2D,
  target: Point2D,
  upperLen: number,
  lowerLen: number,
  bendDir: 1 | -1
): ArmIKSolution {
  const sx = Number.isFinite(shoulder.x) ? shoulder.x : 0;
  const sy = Number.isFinite(shoulder.y) ? shoulder.y : 0;
  const tx = Number.isFinite(target.x) ? target.x : sx + 1;
  const ty = Number.isFinite(target.y) ? target.y : sy;

  const l1 = Math.max(4, Math.abs(upperLen));
  const l2 = Math.max(4, Math.abs(lowerLen));
  const dx = tx - sx;
  const dy = ty - sy;
  const rawDist = Math.hypot(dx, dy);
  const baseAngle = rawDist > 1e-5 ? Math.atan2(dy, dx) : 0;
  const maxReach = l1 + l2 - 2;
  const minReach = Math.abs(l1 - l2) + 4;
  const dist = clamp(rawDist, minReach, maxReach);

  const cosA = clamp((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist), -1, 1);
  const upperAngle = baseAngle + bendDir * Math.acos(cosA);

  const elbow: Point2D = {
    x: sx + Math.cos(upperAngle) * l1,
    y: sy + Math.sin(upperAngle) * l1,
  };
  const wrist: Point2D = {
    x: sx + Math.cos(baseAngle) * dist,
    y: sy + Math.sin(baseAngle) * dist,
  };
  const lowerAngle = Math.atan2(wrist.y - elbow.y, wrist.x - elbow.x);

  return {
    shoulder: { x: sx, y: sy },
    elbow,
    wrist,
    upperAngleDeg: (upperAngle * 180) / Math.PI,
    lowerAngleDeg: (lowerAngle * 180) / Math.PI,
  };
}

/**
 * Builds a smooth closed tapered sleeve segment polygon between `a` and `b`
 * with rounded endcaps so shoulder/elbow/wrist joints weld seamlessly with zero gaps.
 */
function buildTaperedTubePath(
  a: Point2D,
  b: Point2D,
  rStart: number,
  rEnd: number
): string {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.max(1e-4, Math.hypot(dx, dy));
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;

  const aTopX = a.x + nx * rStart;
  const aTopY = a.y + ny * rStart;
  const aBotX = a.x - nx * rStart;
  const aBotY = a.y - ny * rStart;

  const bTopX = b.x + nx * rEnd;
  const bTopY = b.y + ny * rEnd;
  const bBotX = b.x - nx * rEnd;
  const bBotY = b.y - ny * rEnd;

  return [
    `M ${aTopX.toFixed(1)} ${aTopY.toFixed(1)}`,
    `L ${bTopX.toFixed(1)} ${bTopY.toFixed(1)}`,
    `A ${rEnd.toFixed(1)} ${rEnd.toFixed(1)} 0 0 1 ${bBotX.toFixed(1)} ${bBotY.toFixed(1)}`,
    `L ${aBotX.toFixed(1)} ${aBotY.toFixed(1)}`,
    `A ${rStart.toFixed(1)} ${rStart.toFixed(1)} 0 0 1 ${aTopX.toFixed(1)} ${aTopY.toFixed(1)}`,
    "Z",
  ].join(" ");
}

/* ============================================================================
 * AUTOMATIC FACE-CLEARANCE GUARD FOR `thumbsUpClear`
 * Guarantees thumbs-up hand stays unmistakably clear of cheeks, eyes, and ears.
 * ============================================================================ */

export interface FaceClearanceOptions {
  headCenter: Point2D;
  headRadius: number;
  handRadius?: number;
  minMargin?: number;
  side: "left" | "right";
}

export function applyThumbsUpFaceClearance(
  target: Point2D,
  opts: FaceClearanceOptions
): Point2D {
  const handR = opts.handRadius ?? 36;
  const margin = opts.minMargin ?? 28;
  const minDist = opts.headRadius + handR + margin;
  const sideDir = opts.side === "left" ? -1 : 1;

  const dx = target.x - opts.headCenter.x;
  const dy = target.y - opts.headCenter.y;
  const dist = Math.hypot(dx, dy);

  if (dist >= minDist && Math.sign(dx || sideDir) === sideDir) {
    return { x: target.x, y: target.y };
  }

  // Push outward laterally on the arm's natural side so it never crosses cheeks/eyes.
  const clampedY = Math.max(opts.headCenter.y + 8, target.y);
  const dyOut = clampedY - opts.headCenter.y;
  const neededDx = Math.sqrt(Math.max(0, minDist * minDist - dyOut * dyOut));
  return {
    x: Number((opts.headCenter.x + sideDir * Math.max(neededDx, opts.headRadius + handR + 18)).toFixed(1)),
    y: Number(clampedY.toFixed(1)),
  };
}

/* ============================================================================
 * EXPRESSIVE SCULPTED HAND ANATOMY (`PuppetHandGesture`)
 * Local coordinate space:
 * - `(0, 0)` = wrist pivot where cuff joins the palm base
 * - `-y` = upward (fingers extended toward sky on upright gestures)
 * - `+x` = outer side of a viewer-right hand (mirrored automatically for left!)
 * - `-x` = inner/thumb side toward character body so thumbs are NEVER backwards
 * ============================================================================ */

export interface PuppetHandGestureProps {
  gesture: GestureType;
  side?: "left" | "right";
  skinColor?: string;
  skinShade?: string;
  skinHighlight?: string;
  sleeveColor?: string;
  cuffColor?: string;
  cuffShade?: string;
  frame?: number;
  triggerFrame?: number;
  scale?: number;
  flipX?: boolean;
  x?: number;
  y?: number;
  rotationDeg?: number;
  showCuff?: boolean;
  /** Set `0` during `deadpanFreeze` to hold gesture micro-motion completely still. */
  handMotionScale?: number;
  inkColor?: string;
}

interface FingerShapeProps {
  d: string;
  fill: string;
  shade?: string;
  ink: string;
  baseWidth?: number;
  creaseD?: string;
}

const InkedCardstockPart: React.FC<FingerShapeProps> = ({
  d,
  fill,
  shade,
  ink,
  baseWidth = 3.2,
  creaseD,
}) => {
  const shadow = getShadowOffsetProps(baseWidth, 1.98, 0.72, ink);
  return (
    <g>
      <path
        d={d}
        transform={`translate(${shadow.dx.toFixed(2)}, ${shadow.dy.toFixed(2)})`}
        fill={ink}
        stroke={ink}
        strokeWidth={shadow.strokeWidth * 0.72}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d={d}
        fill={fill}
        stroke={ink}
        strokeWidth={baseWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {shade ? (
        <path
          d={d}
          fill={shade}
          opacity={0.28}
          transform="translate(1.5, 2.2) scale(0.92)"
          pointerEvents="none"
        />
      ) : null}
      {creaseD ? (
        <path
          d={creaseD}
          fill="none"
          stroke={ink}
          strokeWidth={Math.max(1.8, baseWidth * 0.56)}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.78}
        />
      ) : null}
    </g>
  );
};

/**
 * Reusable pure-code SVG hand gesture library with sculpted tapered fingers,
 * thumb creases, two-layer cardstock cel-shading, warm `#241726` shadow ink
 * (`~1.98x` heavier bottom-right), cuff rim, and deterministic micro-motion.
 */
export const PuppetHandGesture: React.FC<PuppetHandGestureProps> = ({
  gesture,
  side = "right",
  skinColor = "#F0BA92",
  skinShade = "#D08D63",
  skinHighlight = "#FDE0C6",
  sleeveColor = "#3B6C88",
  cuffColor = "#F3EDE0",
  cuffShade = "#D3C6B0",
  frame = 0,
  triggerFrame = 0,
  scale = 1,
  flipX = false,
  x = 0,
  y = 0,
  rotationDeg = 0,
  showCuff = true,
  handMotionScale = 1,
  inkColor = WARM_INK,
}) => {
  const uid = sanitizeSvgId(useId());
  const shadeGradId = `hand-grad-${uid}`;
  const m = clamp(handMotionScale, 0, 1);

  const popScale =
    triggerFrame > 0 && frame < triggerFrame + 16
      ? popOvershoot(frame, triggerFrame, 12)
      : 1;

  // Deterministic gesture-specific micro-motion (zero Math.random, zero % strobes).
  const localT = frame - triggerFrame;
  const wagDeg =
    gesture === "fingerWag" ? Math.sin(frame * 0.34) * 14 * m : 0;
  const quoteBob =
    gesture === "airQuotes"
      ? (Math.sin(localT * 0.42) > 0.15 ? Math.sin(localT * 0.42) : 0) * 6.5 * m
      : 0;
  const pointJab =
    gesture === "point" ? Math.sin(frame * 0.22) * 3.5 * m : 0;
  const shrugFloat =
    gesture === "palmUpShrug" ? Math.sin(frame * 0.14) * 4 * m : 0;
  const rubX =
    gesture === "chinRub" ? Math.sin(frame * 0.18) * 3.2 * m : 0;
  const rubY =
    gesture === "chinRub" ? Math.cos(frame * 0.18) * 2.2 * m : 0;
  const thumbBounce =
    gesture === "thumbsUpClear" ? Math.sin(frame * 0.2) * 3.5 * m : 0;
  const stopBrace =
    gesture === "dramaticStop" ? Math.sin(frame * 0.16) * 2 * m : 0;
  const explainSway =
    gesture === "openExplain" ? Math.sin(frame * 0.12) * 5.5 * m : 0;

  const mirrorSign = (side === "left" ? -1 : 1) * (flipX ? -1 : 1);
  const rot = rotationDeg + wagDeg + explainSway;
  const ty = -shrugFloat - thumbBounce - pointJab * 0.5 + rubY - stopBrace * 0.4;
  const tx = rubX;

  const renderPalmBase = () => {
    switch (gesture) {
      case "point":
        return (
          <g>
            {/* Sculpted palm + extended tapered index finger + curled fingers + folded thumb */}
            <InkedCardstockPart
              d="M -13 4 Q -17 -6 -13 -16 L -12 -43 Q -11 -50 -5.5 -50 Q 0 -50 0.5 -43 L 1.5 -16 Q 11 -18 17 -10 Q 22 -2 17 8 Q 11 16 -2 15 Q -12 13 -13 4 Z"
              fill={`url(#${shadeGradId})`}
              ink={inkColor}
            />
            {/* Highlight ribbon along extended index finger */}
            <path
              d="M -8.5 -20 L -7.5 -42"
              stroke={skinHighlight}
              strokeWidth={2.8}
              strokeLinecap="round"
              opacity={0.78}
            />
            {/* Three sculpted curled knuckles (middle, ring, pinky) */}
            <path
              d="M 1.5 -14 Q 8 -14 9 -6 Q 9 1 1.5 1 Z"
              fill={skinColor}
              stroke={inkColor}
              strokeWidth={2.6}
              strokeLinejoin="round"
            />
            <path
              d="M 6.5 -9 Q 14 -9 14.5 -1 Q 14 6 6.5 6 Z"
              fill={skinColor}
              stroke={inkColor}
              strokeWidth={2.5}
              strokeLinejoin="round"
            />
            <path
              d="M 11 -4 Q 18 -3 17.5 4 Q 16.5 10 10.5 9 Z"
              fill={skinColor}
              stroke={inkColor}
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
            {/* Folded thumb across base of curled fingers */}
            <path
              d="M -14 2 Q -10 -7 -1 -6 Q 4 -5 3 2 Q 2 7 -8 7 Q -13 6 -14 2 Z"
              fill={skinColor}
              stroke={inkColor}
              strokeWidth={2.7}
              strokeLinejoin="round"
            />
            <path
              d="M -10 -1 Q -5 -3 -2 -1"
              fill="none"
              stroke={inkColor}
              strokeWidth={1.6}
              strokeLinecap="round"
              opacity={0.62}
            />
          </g>
        );

      case "fingerWag":
        return (
          <g>
            {/* Assertive upright wagging index finger + neat tucked knuckles */}
            <InkedCardstockPart
              d="M -14 5 Q -17 -5 -13 -15 L -9 -47 Q -8 -55 -2 -55 Q 4 -54 3.5 -46 L 2.5 -17 Q 13 -17 18 -8 Q 21 2 14 11 Q 6 16 -6 14 Q -13 12 -14 5 Z"
              fill={`url(#${shadeGradId})`}
              ink={inkColor}
            />
            <path
              d="M -5 -22 L -3 -46"
              stroke={skinHighlight}
              strokeWidth={2.8}
              strokeLinecap="round"
              opacity={0.82}
            />
            {/* Finger crease lines on upright index */}
            <path
              d="M -6.5 -32 Q -2 -34 1 -32 M -7.5 -21 Q -2.5 -23 0.5 -21"
              fill="none"
              stroke={inkColor}
              strokeWidth={1.5}
              strokeLinecap="round"
              opacity={0.5}
            />
            {/* Tucked middle/ring/pinky */}
            <path
              d="M 2.5 -13 Q 10 -12 11 -4 Q 10 2 3 2 Z"
              fill={skinColor}
              stroke={inkColor}
              strokeWidth={2.5}
            />
            <path
              d="M 8 -7 Q 15 -6 15.5 1 Q 15 7 8 7 Z"
              fill={skinColor}
              stroke={inkColor}
              strokeWidth={2.4}
            />
            {/* Wrapped thumb */}
            <path
              d="M -14 2 Q -8 -7 2 -5 Q 6 -4 5 2 Q 3 7 -7 7 Q -13 6 -14 2 Z"
              fill={skinColor}
              stroke={inkColor}
              strokeWidth={2.7}
            />
          </g>
        );

      case "airQuotes":
        return (
          <g>
            {/* Fist base */}
            <InkedCardstockPart
              d="M -16 8 Q -19 -5 -14 -14 Q -3 -19 12 -14 Q 20 -6 17 7 Q 12 16 -4 15 Q -14 14 -16 8 Z"
              fill={`url(#${shadeGradId})`}
              ink={inkColor}
            />
            {/* Animated hooked index & middle fingers doing double quote bob (bold at 320px) */}
            <g transform={`translate(0, ${quoteBob.toFixed(1)}) scale(1.16)`}>
              <InkedCardstockPart
                d="M -11 -9 Q -16 -27 -8 -37 Q 0 -43 4 -33 Q 5 -24 1 -16 Q -4 -26 -7 -27 Q -9 -22 -4 -9 Z"
                fill={skinColor}
                ink={inkColor}
                baseWidth={2.9}
              />
              <InkedCardstockPart
                d="M 1 -9 Q -1 -28 7 -37 Q 14 -42 17 -32 Q 18 -23 12 -15 Q 9 -25 7 -26 Q 4 -21 9 -9 Z"
                fill={skinColor}
                ink={inkColor}
                baseWidth={2.9}
              />
            </g>
            {/* Curled ring/pinky knuckles */}
            <path
              d="M 9 -5 Q 16 -5 16 2 Q 15 8 9 7 Z"
              fill={skinShade}
              opacity={0.42}
            />
            <path
              d="M 9 -5 Q 16 -5 16 2 Q 15 8 9 7 Z"
              fill="none"
              stroke={inkColor}
              strokeWidth={2.3}
            />
            {/* Inner folded thumb */}
            <path
              d="M -16 3 Q -11 -5 -2 -4 Q 3 -3 2 3 Q 0 8 -10 8 Q -15 7 -16 3 Z"
              fill={skinColor}
              stroke={inkColor}
              strokeWidth={2.6}
            />
          </g>
        );

      case "palmUpShrug":
        return (
          <g>
            {/* Wide inviting upward-cupped palm with fanned tapered fingers */}
            <InkedCardstockPart
              d="M -15 6 Q -22 -1 -28 -10 Q -32 -16 -25 -19 Q -19 -20 -13 -12 Q -11 -26 -7 -36 Q -4 -43 1 -40 Q 4 -37 1 -21 Q 5 -35 11 -40 Q 16 -42 18 -36 Q 19 -31 12 -16 Q 19 -28 24 -30 Q 29 -31 28 -25 Q 27 -19 18 -6 Q 23 -12 27 -11 Q 31 -9 27 -3 Q 20 8 8 13 Q -6 16 -15 6 Z"
              fill={`url(#${shadeGradId})`}
              ink={inkColor}
            />
            {/* Palm pad cup shadow & life line crease */}
            <path
              d="M -10 4 Q -1 -2 10 3"
              fill="none"
              stroke={inkColor}
              strokeWidth={1.8}
              strokeLinecap="round"
              opacity={0.55}
            />
            <path
              d="M -5 -6 Q 2 -11 10 -6"
              fill="none"
              stroke={skinHighlight}
              strokeWidth={3.2}
              strokeLinecap="round"
              opacity={0.62}
            />
            {/* Finger separation creases */}
            <path
              d="M -11 -13 L -7 -2 M 1 -14 L 2 -4 M 11 -11 L 9 -2"
              stroke={inkColor}
              strokeWidth={1.6}
              strokeLinecap="round"
              opacity={0.45}
            />
          </g>
        );

      case "openExplain":
        return (
          <g>
            {/* Sculpted conversational 3/4 open hand with relaxed splayed thumb */}
            <InkedCardstockPart
              d="M -13 6 Q -18 -2 -26 -9 Q -31 -14 -25 -19 Q -19 -21 -12 -12 L -11 -35 Q -10 -43 -4 -42 Q 1 -41 0 -33 L 1 -16 L 5 -39 Q 6 -46 11 -45 Q 16 -43 14 -35 L 11 -15 L 17 -33 Q 20 -39 24 -36 Q 28 -33 24 -25 L 18 -9 L 25 -21 Q 29 -25 32 -21 Q 34 -16 26 -6 Q 19 8 8 13 Q -5 16 -13 6 Z"
              fill={`url(#${shadeGradId})`}
              ink={inkColor}
            />
            {/* Soft palm fold & highlight */}
            <path
              d="M -8 1 Q 1 -5 12 -1"
              fill="none"
              stroke={inkColor}
              strokeWidth={1.7}
              strokeLinecap="round"
              opacity={0.5}
            />
            <path
              d="M -7 -16 L -5 -33 M 6 -16 L 9 -35"
              stroke={skinHighlight}
              strokeWidth={2.2}
              strokeLinecap="round"
              opacity={0.68}
            />
            <path
              d="M -13 -8 Q -15 -2 -10 2"
              fill="none"
              stroke={inkColor}
              strokeWidth={1.5}
              strokeLinecap="round"
              opacity={0.42}
            />
          </g>
        );

      case "dramaticStop":
        return (
          <g>
            {/* Tall flat halt palm facing viewer with bold finger fan */}
            <InkedCardstockPart
              d="M -14 8 Q -24 2 -30 -8 Q -34 -14 -28 -18 Q -22 -20 -15 -10 L -14 -38 Q -13 -46 -7 -46 Q -2 -45 -2 -37 L -1 -17 L 0 -43 Q 1 -51 7 -51 Q 12 -50 12 -42 L 10 -16 L 14 -39 Q 16 -46 21 -44 Q 26 -42 23 -34 L 18 -13 L 24 -29 Q 28 -34 32 -30 Q 35 -25 28 -14 Q 21 7 9 14 Q -4 17 -14 8 Z"
              fill={`url(#${shadeGradId})`}
              ink={inkColor}
            />
            {/* Strong palm mound crease */}
            <path
              d="M -9 -2 Q 3 -9 14 -3 M -7 6 Q 2 2 11 5"
              fill="none"
              stroke={inkColor}
              strokeWidth={1.8}
              strokeLinecap="round"
              opacity={0.56}
            />
            <path
              d="M -9 -21 L -8 -38 M 4 -22 L 5 -42"
              stroke={skinHighlight}
              strokeWidth={2.5}
              strokeLinecap="round"
              opacity={0.62}
            />
          </g>
        );

      case "thumbsUpClear":
        return (
          <g>
            {/* Chunky side-view curled-finger fist + prominent angled thumb (unmistakably thumbs-up, never an index finger) */}
            <InkedCardstockPart
              d="M -18 8 Q -22 -4 -17 -14 Q -13 -22 -14 -31 Q -18 -40 -14 -45 Q -9 -50 -3 -45 Q 2 -39 3 -28 Q 4 -18 11 -16 Q 20 -13 21 -3 Q 22 9 13 15 Q 2 18 -11 15 Q -16 13 -18 8 Z"
              fill={`url(#${shadeGradId})`}
              ink={inkColor}
            />
            {/* Thick curved thumb web / saddle crease separating thumb from fist */}
            <path
              d="M -12 -18 Q -3 -16 3 -12"
              fill="none"
              stroke={inkColor}
              strokeWidth={2.4}
              strokeLinecap="round"
              opacity={0.78}
            />
            {/* Angled thumbnail highlight facing viewer near rounded thumb tip */}
            <path
              d="M -13.5 -36 Q -11.5 -43 -6 -41.5 Q -3.5 -38 -5 -33 Q -9.5 -31.5 -13.5 -36 Z"
              fill={skinHighlight}
              opacity={0.86}
              stroke={inkColor}
              strokeWidth={1.7}
            />
            {/* Thumb inner knuckle bend crease */}
            <path
              d="M -12 -25 Q -6 -27 -1 -23"
              fill="none"
              stroke={inkColor}
              strokeWidth={1.8}
              strokeLinecap="round"
              opacity={0.62}
            />
            {/* Four prominent horizontal stacked curled fingers across front of fist */}
            {[
              { y: -15, w: 23 },
              { y: -7.5, w: 25 },
              { y: 0, w: 24 },
              { y: 7.2, w: 20 },
            ].map((f, idx) => (
              <g key={`tu-f-${idx}`}>
                <rect
                  x={-2}
                  y={f.y}
                  width={f.w}
                  height={7.6}
                  rx={3.8}
                  fill={skinColor}
                  stroke={inkColor}
                  strokeWidth={2.7}
                />
                {/* Curled fingertip tuck shadow dot on inner side */}
                <path
                  d={`M 2.5 ${(f.y + 1.8).toFixed(1)} Q 1.2 ${(f.y + 3.8).toFixed(1)} 2.5 ${(f.y + 5.8).toFixed(1)}`}
                  fill="none"
                  stroke={skinShade}
                  strokeWidth={2.0}
                  strokeLinecap="round"
                  opacity={0.65}
                />
                <line
                  x1={5}
                  y1={f.y + 2.2}
                  x2={f.w - 6}
                  y2={f.y + 2.2}
                  stroke={skinHighlight}
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  opacity={0.68}
                />
              </g>
            ))}
          </g>
        );

      case "chinRub":
        return (
          <g>
            {/* L-cupped thoughtful hand: thumb tucked to cheek, curled index stroking chin */}
            <InkedCardstockPart
              d="M -14 7 Q -22 0 -24 -12 Q -25 -20 -18 -20 Q -12 -19 -11 -9 Q -9 -21 -2 -30 Q 4 -36 10 -31 Q 15 -26 7 -15 Q 15 -20 18 -13 Q 21 -6 14 6 Q 7 15 -5 14 Q -12 13 -14 7 Z"
              fill={`url(#${shadeGradId})`}
              ink={inkColor}
            />
            {/* Bent index tip crease */}
            <path
              d="M -6 -18 Q 1 -27 6 -25"
              fill="none"
              stroke={skinHighlight}
              strokeWidth={2.4}
              strokeLinecap="round"
              opacity={0.7}
            />
            {/* Curled secondary knuckles */}
            <path
              d="M 5 -11 Q 13 -11 13 -4 Q 12 2 5 2 Z"
              fill={skinColor}
              stroke={inkColor}
              strokeWidth={2.4}
            />
            <path
              d="M 6 -3 Q 14 -3 13 4 Q 11 10 5 9 Z"
              fill={skinColor}
              stroke={inkColor}
              strokeWidth={2.3}
            />
            {/* Thumb crease */}
            <path
              d="M -17 -7 Q -12 -4 -9 1"
              fill="none"
              stroke={inkColor}
              strokeWidth={1.6}
              strokeLinecap="round"
              opacity={0.58}
            />
          </g>
        );

      case "facepalm":
        return (
          <g>
            {/* Broad slightly cupped palm angled flat across forehead/brow */}
            <InkedCardstockPart
              d="M -15 8 Q -21 0 -22 -11 Q -22 -17 -16 -17 Q -12 -16 -11 -9 L -10 -33 Q -9 -41 -3 -41 Q 2 -41 2 -33 L 3 -14 L 4 -38 Q 6 -45 11 -44 Q 16 -43 15 -35 L 14 -14 L 18 -34 Q 21 -40 25 -37 Q 29 -34 26 -26 L 20 -6 Q 17 8 5 14 Q -7 16 -15 8 Z"
              fill={`url(#${shadeGradId})`}
              ink={inkColor}
            />
            {/* Back-of-hand knuckle arcs so palm clearly presses INWARD toward brow */}
            <path
              d="M -8 -10 Q -3 -14 2 -10 M 2 -10 Q 8 -14 13 -10 M 12 -9 Q 17 -12 21 -8"
              fill="none"
              stroke={inkColor}
              strokeWidth={1.8}
              strokeLinecap="round"
              opacity={0.6}
            />
            <path
              d="M -6 -19 Q 6 -23 18 -17"
              fill="none"
              stroke={skinHighlight}
              strokeWidth={3.0}
              strokeLinecap="round"
              opacity={0.52}
            />
          </g>
        );

      case "propGrip":
      default:
        return (
          <g>
            {/* Sculpted C-clamp grip wrapped around prop shaft */}
            <InkedCardstockPart
              d="M -14 7 Q -19 -2 -15 -12 Q -8 -19 4 -18 Q 16 -16 19 -6 Q 21 5 13 13 Q 4 17 -6 14 Q -12 12 -14 7 Z"
              fill={`url(#${shadeGradId})`}
              ink={inkColor}
            />
            {/* Wrapped stacked finger bands */}
            {[
              { y: -12, h: 7 },
              { y: -4.5, h: 7 },
              { y: 3, h: 7 },
            ].map((band, idx) => (
              <rect
                key={`pg-b-${idx}`}
                x={-3}
                y={band.y}
                width={19}
                height={band.h}
                rx={3.5}
                fill={skinColor}
                stroke={inkColor}
                strokeWidth={2.4}
              />
            ))}
            {/* Locking thumb across top of grip */}
            <path
              d="M -16 -3 Q -9 -14 3 -12 Q 9 -11 8 -4 Q 6 1 -6 1 Q -14 1 -16 -3 Z"
              fill={skinColor}
              stroke={inkColor}
              strokeWidth={2.7}
              strokeLinejoin="round"
            />
            <path
              d="M -8 -9 Q -2 -10 2 -8"
              stroke={skinHighlight}
              strokeWidth={1.9}
              strokeLinecap="round"
              opacity={0.65}
            />
          </g>
        );
    }
  };

  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${(mirrorSign * scale * popScale).toFixed(4)}, ${(scale * popScale).toFixed(4)}) translate(${tx.toFixed(1)}, ${ty.toFixed(1)})`}
    >
      <defs>
        <linearGradient id={shadeGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={skinHighlight} />
          <stop offset="36%" stopColor={skinColor} />
          <stop offset="100%" stopColor={skinShade} />
        </linearGradient>
      </defs>

      {renderPalmBase()}

      {showCuff ? (
        <g transform="translate(0, 6)">
          {/* Subtle sleeve lip welded cleanly around forearm wrist end */}
          <rect
            x={-16}
            y={2}
            width={32}
            height={14}
            rx={5}
            fill={sleeveColor}
            stroke={inkColor}
            strokeWidth={3}
          />
          {/* Crisp cardstock shirt cuff rim */}
          <path
            d="M -17 -2 L 17 -2 L 15 9 Q 0 12 -15 9 Z"
            fill={cuffColor}
            stroke={inkColor}
            strokeWidth={3.1}
            strokeLinejoin="round"
          />
          <path
            d="M -13 4 Q 0 7 13 4"
            fill="none"
            stroke={cuffShade}
            strokeWidth={2.6}
            strokeLinecap="round"
          />
          <circle cx={8} cy={3.5} r={2} fill={cuffShade} stroke={inkColor} strokeWidth={1.1} />
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
 * ARTICULATED TAPERED ARM (`ArticulatedGestureArm`)
 * shoulder -> tapered upper arm -> seamless rounded elbow -> tapered forearm
 * -> cuff -> PuppetHandGesture (zero elbow gaps, automatic thumbsUpClear guard!)
 * ============================================================================ */

export interface ArticulatedGestureArmProps {
  side: "left" | "right";
  shoulder: Point2D;
  handTarget: Point2D;
  gesture: GestureType;
  previousGesture?: GestureType;
  previousHandTarget?: Point2D;
  /** `0..1` pose interpolation progress when transitioning mid-sentence. */
  transitionProgress?: number;
  upperLen?: number;
  lowerLen?: number;
  bendDir?: 1 | -1;
  sleeveColor?: string;
  sleeveShade?: string;
  sleeveHighlight?: string;
  cuffColor?: string;
  skinColor?: string;
  skinShade?: string;
  skinHighlight?: string;
  upperRadius?: number;
  elbowRadius?: number;
  wristRadius?: number;
  handScale?: number;
  handRotationDeg?: number;
  frame?: number;
  triggerFrame?: number;
  handMotionScale?: number;
  showSplitPins?: boolean;
  pinVariant?: SplitPinVariant;
  /** Head center + radius used to guard `thumbsUpClear` against cheek/eye/ear overlap. */
  headCenter?: Point2D;
  headRadius?: number;
  inkColor?: string;
  /** Optional prop element anchored directly inside the hand for `propGrip`. */
  heldProp?: React.ReactNode;
}

const getDefaultHandAngle = (gesture: GestureType, side: "left" | "right"): number => {
  const s = side === "left" ? -1 : 1;
  switch (gesture) {
    case "palmUpShrug":
      return 12 * s;
    case "airQuotes":
      return -4 * s;
    case "fingerWag":
      return 6 * s;
    case "chinRub":
      return -22 * s;
    case "facepalm":
      return -28 * s;
    case "thumbsUpClear":
      return -4 * s;
    case "point":
      return 52 * s;
    case "dramaticStop":
      return 8 * s;
    case "propGrip":
      return 10 * s;
    case "openExplain":
    default:
      return 18 * s;
  }
};

export const ArticulatedGestureArm: React.FC<ArticulatedGestureArmProps> = ({
  side,
  shoulder,
  handTarget,
  gesture,
  previousHandTarget,
  transitionProgress = 1,
  upperLen = 78,
  lowerLen = 72,
  bendDir,
  sleeveColor = "#3B6C88",
  sleeveShade = "#274B60",
  sleeveHighlight = "#70A3BE",
  cuffColor = "#F3EDE0",
  skinColor = "#F0BA92",
  skinShade = "#D08D63",
  skinHighlight = "#FDE0C6",
  upperRadius = 19,
  elbowRadius = 15,
  wristRadius = 11.5,
  handScale = 1.05,
  handRotationDeg,
  frame = 0,
  triggerFrame = 0,
  handMotionScale = 1,
  showSplitPins = true,
  pinVariant = "brass",
  headCenter,
  headRadius = 72,
  inkColor = WARM_INK,
  heldProp,
}) => {
  const uid = sanitizeSvgId(useId());
  const sleeveGradId = `arm-grad-${uid}`;

  // Interpolate smoothly from prior target if provided.
  const t = clamp(transitionProgress, 0, 1);
  const rawTarget: Point2D = previousHandTarget
    ? {
        x: lerp(previousHandTarget.x, handTarget.x, t),
        y: lerp(previousHandTarget.y, handTarget.y, t),
      }
    : handTarget;

  // Enforce automatic face-clearance guard on `thumbsUpClear`.
  const resolvedTarget =
    gesture === "thumbsUpClear" && headCenter
      ? applyThumbsUpFaceClearance(rawTarget, {
          headCenter,
          headRadius,
          handRadius: 34 * handScale,
          minMargin: 28,
          side,
        })
      : rawTarget;

  // In SVG Y-down coordinates:
  // - viewer-left arm (baseAngle ~ 135..200°): -1 rotates CCW toward +90° (natural DOWN-OUT elbow)
  // - viewer-right arm (baseAngle ~ -20..+45°): +1 rotates CW toward +90° (natural DOWN-OUT elbow)
  const resolvedBend: 1 | -1 = bendDir ?? (side === "left" ? -1 : 1);
  const rawIk = solveTwoBoneArmIK(shoulder, resolvedTarget, upperLen, lowerLen, resolvedBend);

  // Drop the elbow tuck slightly on chinRub & facepalm so the upper arm hangs
  // naturally down near the ribs instead of poking straight sideways.
  const ik: ArmIKSolution =
    gesture === "chinRub" || gesture === "facepalm"
      ? (() => {
          const sDir = side === "left" ? -1 : 1;
          const tuckDropY = gesture === "chinRub" ? 34 : 26;
          const tuckedX = lerp(rawIk.elbow.x, rawIk.shoulder.x + sDir * 44, 0.56);
          const tuckedY = Math.max(rawIk.elbow.y, rawIk.shoulder.y + (gesture === "chinRub" ? 18 : 6)) + tuckDropY * 0.45;
          const clampedX =
            side === "left"
              ? Math.min(rawIk.shoulder.x - 16, tuckedX)
              : Math.max(rawIk.shoulder.x + 16, tuckedX);
          return {
            ...rawIk,
            elbow: { x: Number(clampedX.toFixed(1)), y: Number(tuckedY.toFixed(1)) },
          };
        })()
      : rawIk;

  const upperTube = buildTaperedTubePath(ik.shoulder, ik.elbow, upperRadius, elbowRadius);
  const foreTube = buildTaperedTubePath(ik.elbow, ik.wrist, elbowRadius, wristRadius);

  const shadow = getShadowOffsetProps(4.2, 2.0, 0.9, inkColor);

  // Auto-tilt cuff along forearm angle only gently so hand silhouette stays readable & upright.
  const handAngle = handRotationDeg ?? getDefaultHandAngle(gesture, side);

  // Inner elbow fabric fold crease for tactile comic illustration polish.
  const foldMidX = ik.elbow.x + (ik.shoulder.x - ik.elbow.x) * 0.14 + (ik.wrist.x - ik.elbow.x) * 0.14;
  const foldMidY = ik.elbow.y + (ik.shoulder.y - ik.elbow.y) * 0.14 + (ik.wrist.y - ik.elbow.y) * 0.14;

  // Upper highlight centerline along upper & fore arms.
  const hiUpperX1 = ik.shoulder.x - 3.5;
  const hiUpperY1 = ik.shoulder.y - 3.5;
  const hiElbowX = ik.elbow.x - 3.0;
  const hiElbowY = ik.elbow.y - 3.0;
  const hiWristX = ik.wrist.x - 2.2;
  const hiWristY = ik.wrist.y - 2.2;

  return (
    <g>
      <defs>
        <linearGradient id={sleeveGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={sleeveHighlight} stopOpacity={0.32} />
          <stop offset="35%" stopColor={sleeveColor} stopOpacity={0} />
          <stop offset="100%" stopColor={sleeveShade} stopOpacity={0.48} />
        </linearGradient>
      </defs>

      {/* 1) Heavy bottom-right warm-ink shadow underlay (~2.0x weight) */}
      <g transform={`translate(${shadow.dx.toFixed(1)}, ${shadow.dy.toFixed(1)})`}>
        <path
          d={upperTube}
          fill={inkColor}
          stroke={inkColor}
          strokeWidth={shadow.strokeWidth}
          strokeLinejoin="round"
        />
        <path
          d={foreTube}
          fill={inkColor}
          stroke={inkColor}
          strokeWidth={shadow.strokeWidth * 0.94}
          strokeLinejoin="round"
        />
        <circle cx={ik.elbow.x} cy={ik.elbow.y} r={elbowRadius + 2.8} fill={inkColor} />
      </g>

      {/* 2) Lit-side warm-ink continuous silhouette */}
      <path
        d={upperTube}
        fill={inkColor}
        stroke={inkColor}
        strokeWidth={7.8}
        strokeLinejoin="round"
      />
      <path
        d={foreTube}
        fill={inkColor}
        stroke={inkColor}
        strokeWidth={7.4}
        strokeLinejoin="round"
      />
      <circle cx={ik.elbow.x} cy={ik.elbow.y} r={elbowRadius + 3.9} fill={inkColor} />

      {/* 3) Seamless tapered cardstock sleeve fill + shoulder cap (zero elbow/shoulder gaps) */}
      <circle cx={ik.shoulder.x} cy={ik.shoulder.y} r={upperRadius} fill={sleeveColor} />
      <path d={upperTube} fill={sleeveColor} />
      <path d={foreTube} fill={sleeveColor} />
      <circle cx={ik.elbow.x} cy={ik.elbow.y} r={elbowRadius} fill={sleeveColor} />
      <circle cx={ik.wrist.x} cy={ik.wrist.y} r={wristRadius} fill={sleeveColor} />

      {/* 4) Two-layer cardstock shading wash + subtle crease fold */}
      <path d={upperTube} fill={`url(#${sleeveGradId})`} />
      <path d={foreTube} fill={`url(#${sleeveGradId})`} />

      {/* 5) Upper-left cel highlight ribbon */}
      <path
        d={`M ${hiUpperX1.toFixed(1)} ${hiUpperY1.toFixed(1)} L ${hiElbowX.toFixed(1)} ${hiElbowY.toFixed(1)} L ${hiWristX.toFixed(1)} ${hiWristY.toFixed(1)}`}
        fill="none"
        stroke={sleeveHighlight}
        strokeWidth={5.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.58}
      />

      {/* 6) Inner elbow crease fold */}
      <path
        d={`M ${(foldMidX - 5).toFixed(1)} ${(foldMidY - 2).toFixed(1)} Q ${foldMidX.toFixed(1)} ${(foldMidY + 4).toFixed(1)} ${(foldMidX + 5).toFixed(1)} ${(foldMidY + 1).toFixed(1)}`}
        fill="none"
        stroke={inkColor}
        strokeWidth={2.3}
        strokeLinecap="round"
        opacity={0.46}
      />

      {/* 7) Optional prop rendered behind gripping fingers */}
      {heldProp ? (
        <g transform={`translate(${ik.wrist.x.toFixed(1)}, ${ik.wrist.y.toFixed(1)})`}>
          {heldProp}
        </g>
      ) : null}

      {/* 8) Sculpted wrist cuff + expressive tapered hand */}
      <PuppetHandGesture
        gesture={gesture}
        side={side}
        x={ik.wrist.x}
        y={ik.wrist.y}
        rotationDeg={handAngle}
        scale={handScale}
        skinColor={skinColor}
        skinShade={skinShade}
        skinHighlight={skinHighlight}
        sleeveColor={sleeveColor}
        cuffColor={cuffColor}
        frame={frame}
        triggerFrame={triggerFrame}
        handMotionScale={handMotionScale}
        inkColor={inkColor}
      />

      {/* 9) Tactile marionette split-pin brass/pewter joints */}
      {showSplitPins ? (
        <>
          <SplitPinJoint cx={ik.shoulder.x} cy={ik.shoulder.y} radius={4.4} variant={pinVariant} />
          <SplitPinJoint cx={ik.elbow.x} cy={ik.elbow.y} radius={3.8} variant={pinVariant} />
        </>
      ) : null}
    </g>
  );
};
