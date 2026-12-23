import React, { useId } from "react";
import {
  PaperCutoutGroup,
  SplitPinJoint,
  type SplitPinVariant,
} from "../../explainer25d/puppets/PaperCraftPrimitives";
import {
  type ActingHandPose,
  type ActingPose,
  type FaceExpression,
  ShadowEdgeEllipse,
  ShadowEdgePath,
  ShadowEdgeRect,
  WARM_INK,
  buildExpressiveBrowPath,
  clamp,
  expressionPopScale,
  getActingPoseSpec,
  getFaceExpressionSpec,
  isBlinking,
  lerp,
} from "../../explainer25d/puppets/puppetCraft";

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/* ============================================================================
 * INTERNAL ANALYTICAL 2-BONE IK FOR PAPER-CUT PUPPET ARMS + SPLIT-PIN BRADS
 * ============================================================================ */

interface PaperIKResult {
  shoulder: { x: number; y: number };
  elbow: { x: number; y: number };
  hand: { x: number; y: number };
  lowerAngleDeg: number;
}

function solvePaperArmIK(
  shoulder: { x: number; y: number },
  target: { x: number; y: number },
  upperLen: number,
  lowerLen: number,
  bendDir: 1 | -1
): PaperIKResult {
  const dx = target.x - shoulder.x;
  const dy = target.y - shoulder.y;
  const maxReach = Math.max(4, upperLen + lowerLen - 2);
  const minReach = Math.abs(upperLen - lowerLen) + 2;
  const rawDist = Math.hypot(dx, dy);
  const dist = clamp(rawDist, minReach, maxReach);
  const baseAngle = Math.atan2(dy, dx);

  const cosA = clamp(
    (upperLen * upperLen + dist * dist - lowerLen * lowerLen) / (2 * upperLen * dist),
    -1,
    1
  );
  const angleA = Math.acos(cosA);
  const upperAngle = baseAngle + bendDir * angleA;

  const elbow = {
    x: shoulder.x + Math.cos(upperAngle) * upperLen,
    y: shoulder.y + Math.sin(upperAngle) * upperLen,
  };
  const hand =
    rawDist > maxReach
      ? {
          x: shoulder.x + Math.cos(baseAngle) * maxReach,
          y: shoulder.y + Math.sin(baseAngle) * maxReach,
        }
      : { x: target.x, y: target.y };

  const lowerAngleDeg = (Math.atan2(hand.y - elbow.y, hand.x - elbow.x) * 180) / Math.PI;
  return { shoulder, elbow, hand, lowerAngleDeg };
}

interface PaperCutArmProps {
  shoulder: { x: number; y: number };
  handTarget: { x: number; y: number };
  upperLen?: number;
  lowerLen?: number;
  bendDir?: 1 | -1;
  sleeveColor: string;
  sleeveHighlight: string;
  cuffColor?: string;
  handColor: string;
  handPose: ActingHandPose;
  thickness?: number;
  showSplitPins?: boolean;
  pinVariant?: SplitPinVariant;
  inkColor?: string;
  webStitch?: boolean;
}

const PaperCutArm: React.FC<PaperCutArmProps> = ({
  shoulder,
  handTarget,
  upperLen = 68,
  lowerLen = 62,
  bendDir = 1,
  sleeveColor,
  sleeveHighlight,
  cuffColor,
  handColor,
  handPose,
  thickness = 24,
  showSplitPins = true,
  pinVariant = "brass",
  inkColor = WARM_INK,
  webStitch = false,
}) => {
  const ik = solvePaperArmIK(shoulder, handTarget, upperLen, lowerLen, bendDir);
  const pathD = `M ${ik.shoulder.x.toFixed(1)} ${ik.shoulder.y.toFixed(1)} L ${ik.elbow.x.toFixed(1)} ${ik.elbow.y.toFixed(1)} L ${ik.hand.x.toFixed(1)} ${ik.hand.y.toFixed(1)}`;
  const foreD = `M ${ik.elbow.x.toFixed(1)} ${ik.elbow.y.toFixed(1)} L ${ik.hand.x.toFixed(1)} ${ik.hand.y.toFixed(1)}`;

  const renderHand = (): React.ReactNode => {
    switch (handPose) {
      case "point":
        return (
          <path
            d="M -9 -10 L 25 -7 Q 30 -2 24 3 L 8 3 L 12 10 Q 7 15 -9 11 Z"
            fill={handColor}
            stroke={inkColor}
            strokeWidth={3.6}
            strokeLinejoin="round"
          />
        );
      case "fist":
        return (
          <g>
            <rect
              x={-8}
              y={-12}
              width={24}
              height={23}
              rx={9.5}
              fill={handColor}
              stroke={inkColor}
              strokeWidth={3.6}
            />
            <line
              x1={-1}
              y1={-3}
              x2={12}
              y2={-3}
              stroke={inkColor}
              strokeWidth={2.2}
              strokeLinecap="round"
            />
            <line
              x1={-1}
              y1={4}
              x2={12}
              y2={4}
              stroke={inkColor}
              strokeWidth={2.2}
              strokeLinecap="round"
            />
          </g>
        );
      case "grip":
        return (
          <g>
            <ellipse
              cx={4}
              cy={0}
              rx={14}
              ry={12}
              fill={handColor}
              stroke={inkColor}
              strokeWidth={3.6}
            />
            <path
              d="M -2 -6 Q 6 -9 12 -5 M -2 1 Q 6 -1 12 2 M -1 7 Q 6 5 11 8"
              fill="none"
              stroke={inkColor}
              strokeWidth={2.1}
              strokeLinecap="round"
            />
          </g>
        );
      case "mitten":
      default:
        return (
          <path
            d="M -9 -11 Q 2 -18 12 -11 Q 21 -7 21 0 Q 21 10 9 12 Q -2 14 -9 10 Z"
            fill={handColor}
            stroke={inkColor}
            strokeWidth={3.6}
            strokeLinejoin="round"
          />
        );
    }
  };

  return (
    <g>
      {/* Tapered upper arm (wider) & forearm (sleeker) heavy bottom-right shadow ink */}
      <path
        d={`M ${ik.shoulder.x.toFixed(1)} ${ik.shoulder.y.toFixed(1)} L ${ik.elbow.x.toFixed(1)} ${ik.elbow.y.toFixed(1)}`}
        transform="translate(2.4, 3.0)"
        fill="none"
        stroke={inkColor}
        strokeWidth={thickness + 11}
        strokeLinecap="round"
      />
      <path
        d={foreD}
        transform="translate(2.4, 3.0)"
        fill="none"
        stroke={inkColor}
        strokeWidth={thickness * 0.8 + 10.5}
        strokeLinecap="round"
      />
      {/* Lit-side continuous rounded-joint ink */}
      <path
        d={`M ${ik.shoulder.x.toFixed(1)} ${ik.shoulder.y.toFixed(1)} L ${ik.elbow.x.toFixed(1)} ${ik.elbow.y.toFixed(1)}`}
        fill="none"
        stroke={inkColor}
        strokeWidth={thickness + 7.5}
        strokeLinecap="round"
      />
      <path
        d={foreD}
        fill="none"
        stroke={inkColor}
        strokeWidth={thickness * 0.8 + 7}
        strokeLinecap="round"
      />
      {/* Tapered sleeve fill */}
      <path
        d={`M ${ik.shoulder.x.toFixed(1)} ${ik.shoulder.y.toFixed(1)} L ${ik.elbow.x.toFixed(1)} ${ik.elbow.y.toFixed(1)}`}
        fill="none"
        stroke={sleeveColor}
        strokeWidth={thickness}
        strokeLinecap="round"
      />
      <path
        d={foreD}
        fill="none"
        stroke={sleeveColor}
        strokeWidth={thickness * 0.8}
        strokeLinecap="round"
      />
      {/* Forearm glove tint if handColor matches glove */}
      {webStitch ? (
        <path
          d={foreD}
          fill="none"
          stroke={handColor}
          strokeWidth={thickness * 0.74}
          strokeLinecap="round"
        />
      ) : null}
      {/* Cel highlight ribbon */}
      <path
        d={pathD}
        transform="translate(-1.8, -2.5)"
        fill="none"
        stroke={sleeveHighlight}
        strokeWidth={thickness * 0.28}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.72}
      />
      {/* Optional wrist cuff */}
      {cuffColor ? (
        <g
          transform={`translate(${ik.hand.x.toFixed(1)} ${ik.hand.y.toFixed(1)}) rotate(${(ik.lowerAngleDeg + 90).toFixed(1)})`}
        >
          <rect
            x={-thickness * 0.58}
            y={-5.5}
            width={thickness * 1.16}
            height={11}
            rx={4}
            fill={cuffColor}
            stroke={inkColor}
            strokeWidth={3.1}
          />
        </g>
      ) : null}
      {/* Hand */}
      <g
        transform={`translate(${ik.hand.x.toFixed(1)} ${ik.hand.y.toFixed(1)}) rotate(${ik.lowerAngleDeg.toFixed(1)})`}
      >
        {renderHand()}
      </g>
      {/* Tactile marionette split-pin brass/pewter joints */}
      {showSplitPins ? (
        <>
          <SplitPinJoint cx={ik.shoulder.x} cy={ik.shoulder.y} radius={4.5} variant={pinVariant} />
          <SplitPinJoint cx={ik.elbow.x} cy={ik.elbow.y} radius={3.9} variant={pinVariant} />
        </>
      ) : null}
    </g>
  );
};

/* ============================================================================
 * 1. SPIDER-MAN PAPER-CUT PUPPET ("classic" | "black_suit")
 * ============================================================================ */

export interface SpiderManPaperPuppetProps {
  x?: number;
  y?: number;
  scale?: number;
  frame?: number;
  variant?: "classic" | "black_suit";
  pose?: ActingPose;
  expression?: FaceExpression;
  expressionChangeFrame?: number;
  facing?: "left" | "right";
  showLegs?: boolean;
  seed?: number;
  enableCutout?: boolean;
}

export interface SpiderManHandAnchors {
  left: { x: number; y: number };
  right: { x: number; y: number };
  torsoTiltDeg: number;
  torsoDropY: number;
}

interface SpiderManLocalArmSpec {
  leftShoulder: { x: number; y: number };
  leftTarget: { x: number; y: number };
  leftBendDir: 1 | -1;
  leftPose: ActingHandPose;
  rightShoulder: { x: number; y: number };
  rightTarget: { x: number; y: number };
  rightBendDir: 1 | -1;
  rightPose: ActingHandPose;
  torsoTiltDeg: number;
  torsoDropY: number;
  headTiltDeg: number;
  headOffsetY: number;
  drawLeftOverTorso?: boolean;
  drawRightOverTorso?: boolean;
}

/**
 * Clean non-crossing shoulder-aligned local arm targets for `SpiderManPaperPuppet`
 * so rear arms never poke flippers out the opposite hip.
 */
function getSpiderManLocalArms(
  pose: ActingPose,
  facing: "left" | "right",
  frame = 0,
  seed = 11
): SpiderManLocalArmSpec {
  const sway = Math.sin(frame * 0.06 + seed * 1.13);
  const scratchWiggle = pose === "scratch_head" ? Math.sin(frame * 0.28 + seed) * 4.5 : 0;

  switch (pose) {
    case "scratch_head":
      if (facing === "left") {
        return {
          leftShoulder: { x: -38, y: 12 },
          leftTarget: { x: -58 + scratchWiggle * 0.4, y: -88 + scratchWiggle },
          leftBendDir: 1, // elbow bends cleanly OUT-LEFT beside head (angle ~180°)
          leftPose: "mitten",
          rightShoulder: { x: 38, y: 12 },
          rightTarget: { x: 60, y: 108 + sway * 2 },
          rightBendDir: -1,
          rightPose: "mitten",
          torsoTiltDeg: 3 + sway * 0.7,
          torsoDropY: 2,
          headTiltDeg: 7 + sway * 1.1,
          headOffsetY: 2,
          drawLeftOverTorso: true,
        };
      }
      return {
        leftShoulder: { x: -38, y: 12 },
        leftTarget: { x: -60, y: 108 + sway * 2 },
        leftBendDir: 1,
        leftPose: "mitten",
        rightShoulder: { x: 38, y: 12 },
        rightTarget: { x: 58 - scratchWiggle * 0.4, y: -88 + scratchWiggle },
        rightBendDir: -1, // elbow bends cleanly OUT-RIGHT beside head
        rightPose: "mitten",
        torsoTiltDeg: -3 + sway * 0.7,
        torsoDropY: 2,
        headTiltDeg: -7 + sway * 1.1,
        headOffsetY: 2,
        drawRightOverTorso: true,
      };
    case "hand_on_heart":
      return {
        leftShoulder: { x: -38, y: 12 },
        leftTarget: { x: -58, y: 108 + sway * 2 },
        leftBendDir: 1,
        leftPose: "mitten",
        rightShoulder: { x: 38, y: 12 },
        // Rest hand cleanly at upper-right shoulder/pectoral so chest spider emblem stays 100% clear!
        rightTarget: { x: 18, y: 10 + sway * 1.2 },
        rightBendDir: -1, // elbow bends politely down-right
        rightPose: "mitten",
        torsoTiltDeg: 1.5 + sway * 0.6,
        torsoDropY: 1,
        headTiltDeg: 4 + sway * 1.0,
        headOffsetY: 1,
        drawRightOverTorso: true,
      };
    case "pleading_reach":
      return {
        leftShoulder: { x: -38, y: 12 },
        leftTarget: { x: -74, y: 88 + sway * 2 },
        leftBendDir: 1,
        leftPose: "mitten",
        rightShoulder: { x: 38, y: 12 },
        rightTarget: { x: 112 + sway * 3, y: 30 },
        rightBendDir: 1,
        rightPose: "point",
        torsoTiltDeg: 5.5 + sway * 0.7,
        torsoDropY: 3,
        headTiltDeg: -3.5 + sway * 1.0,
        headOffsetY: 0,
        drawRightOverTorso: true,
      };
    case "slumped_sad":
      return {
        leftShoulder: { x: -38, y: 12 },
        leftTarget: { x: -54, y: 116 + sway * 1.5 },
        leftBendDir: 1,
        leftPose: "mitten",
        rightShoulder: { x: 38, y: 12 },
        rightTarget: { x: 54, y: 116 + sway * 1.5 },
        rightBendDir: -1,
        rightPose: "mitten",
        torsoTiltDeg: 6.5 + sway * 0.6,
        torsoDropY: 10,
        headTiltDeg: 11 + sway * 0.9,
        headOffsetY: 8,
      };
    case "hands_on_hips":
      return {
        leftShoulder: { x: -38, y: 12 },
        leftTarget: { x: -46, y: 82 + sway * 1.2 },
        leftBendDir: 1,
        leftPose: "fist",
        rightShoulder: { x: 38, y: 12 },
        rightTarget: { x: 46, y: 82 + sway * 1.2 },
        rightBendDir: -1,
        rightPose: "fist",
        torsoTiltDeg: -1.5 + sway * 0.5,
        torsoDropY: -2,
        headTiltDeg: -2 + sway * 0.7,
        headOffsetY: -2,
        drawLeftOverTorso: true,
        drawRightOverTorso: true,
      };
    case "web_pull_lean":
      // Both arms clearly visible gripping twin taut webs (tug-of-war pull!)
      return {
        leftShoulder: { x: -34, y: 14 },
        leftTarget: { x: 76 + sway * 2.5, y: 40 },
        leftBendDir: 1,
        leftPose: "grip",
        rightShoulder: { x: 38, y: 10 },
        rightTarget: { x: 118 + sway * 2.5, y: -14 },
        rightBendDir: 1,
        rightPose: "grip",
        torsoTiltDeg: -12 + sway * 0.7,
        torsoDropY: 6,
        headTiltDeg: 8 + sway * 0.9,
        headOffsetY: 2,
        drawLeftOverTorso: true,
        drawRightOverTorso: true,
      };
    default: {
      const base = getActingPoseSpec(pose, { frame, seed, facing: "right" });
      return {
        leftShoulder: { x: -38, y: 12 },
        leftTarget: base.leftHandTarget,
        leftBendDir: 1,
        leftPose: base.leftHandPose,
        rightShoulder: { x: 38, y: 12 },
        rightTarget: base.rightHandTarget,
        rightBendDir: -1,
        rightPose: base.rightHandPose,
        torsoTiltDeg: base.torsoTiltDeg,
        torsoDropY: base.torsoDropY,
        headTiltDeg: base.headTiltDeg,
        headOffsetY: base.headOffsetY,
      };
    }
  }
}

/**
 * Exact world-space hand centers matching `SpiderManPaperPuppet`'s rendered IK arms
 * so taut web lines anchor strictly inside both gripping hands (zero floating ends!).
 */
export function getSpiderManHandWorldCoords(
  x: number,
  y: number,
  scale: number,
  pose: ActingPose,
  facing: "left" | "right" = "right",
  frame = 0,
  seed = 11
): SpiderManHandAnchors {
  const arms = getSpiderManLocalArms(pose, facing, frame, seed);
  const breathe = 1 + Math.sin(frame * 0.055 + seed) * (pose === "web_pull_lean" ? 0.024 : 0.015);
  const rad = (arms.torsoTiltDeg * Math.PI) / 180;
  const toWorld = (lx: number, ly: number) => {
    const sy = ly * breathe;
    const rx = lx * Math.cos(rad) - sy * Math.sin(rad);
    const ry = lx * Math.sin(rad) + sy * Math.cos(rad);
    return {
      x: x + rx * scale,
      y: y + (arms.torsoDropY + ry) * scale,
    };
  };
  return {
    left: toWorld(arms.leftTarget.x, arms.leftTarget.y),
    right: toWorld(arms.rightTarget.x, arms.rightTarget.y),
    torsoTiltDeg: arms.torsoTiltDeg,
    torsoDropY: arms.torsoDropY,
  };
}

export const SpiderManPaperPuppet: React.FC<SpiderManPaperPuppetProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  frame = 0,
  variant = "classic",
  pose = "idle",
  expression = "curious",
  expressionChangeFrame,
  facing = "right",
  showLegs = true,
  seed = 11,
  enableCutout = true,
}) => {
  const uid = sanitizeSvgId(useId());
  const headClipId = `sp-hc-${uid}`;
  const torsoClipId = `sp-tc-${uid}`;

  const isBlack = variant === "black_suit";
  const red = isBlack ? "#2B2E46" : "#B84A42";
  const redHi = isBlack ? "#4A4F73" : "#D46E64";
  const redRim = isBlack ? "#747AA6" : "#E6958A";
  const blue = isBlack ? "#22243A" : "#446284";
  const blueHi = isBlack ? "#4A4F73" : "#6183A8";
  const pinVariant: SplitPinVariant = isBlack ? "pewter" : "brass";
  const emblemColor = isBlack ? "#FAF6EE" : "#221C22";
  const webStroke = isBlack ? "#4D5275" : "#6C2B27";

  const arms = getSpiderManLocalArms(pose, facing, frame, seed);
  const pop =
    expressionChangeFrame !== undefined
      ? expressionPopScale(frame, expressionChangeFrame, { durationFrames: 12, intensity: 1.0 })
      : null;
  const blink = isBlinking(frame, seed);
  const breathe = 1 + Math.sin(frame * 0.055 + seed) * (pose === "web_pull_lean" ? 0.024 : 0.015);

  // Expressive curved Spider-Man mask lens geometry per FaceExpression
  const eyeScaleY = blink
    ? 0.08
    : expression === "sad_closed"
      ? 0.14
      : expression === "happy_squint"
        ? 0.42
        : expression === "shocked_o"
          ? 1.28
          : expression === "worried"
            ? 0.94
            : expression === "scheming"
              ? 0.62
              : expression === "proud_smile"
                ? 0.85
                : 1.0;
  const eyeTilt =
    expression === "worried" || expression === "sad_closed"
      ? -14
      : expression === "curious"
        ? 4
        : expression === "scheming"
          ? 16
          : 0;
  const leftEyeLift = expression === "curious" ? -4 : 0;

  const content = (
    <g
      transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}
    >
      <defs>
        <clipPath id={headClipId}>
          <ellipse cx={0} cy={-66} rx={48} ry={54} />
        </clipPath>
        <clipPath id={torsoClipId}>
          <path d="M -49 -6 Q -44 48 -28 98 L 28 98 Q 44 48 49 -6 Q 0 -20 -49 -6 Z" />
        </clipPath>
      </defs>

      {/* Floor contact shadow */}
      {showLegs ? (
        <ellipse cx={0} cy={222} rx={68} ry={13} fill="#181216" opacity={0.32} />
      ) : null}

      {/* Lower body: tapered thighs -> sleek calves & cuffed boots */}
      {showLegs ? (
        <g>
          {/* Left thigh + calf */}
          <path
            d={pose === "web_pull_lean" ? "M -19 96 L -40 158" : "M -19 96 L -22 158"}
            fill="none"
            stroke={WARM_INK}
            strokeWidth={33}
            strokeLinecap="round"
          />
          <path
            d={pose === "web_pull_lean" ? "M -40 158 L -58 214" : "M -22 158 L -27 212"}
            fill="none"
            stroke={WARM_INK}
            strokeWidth={26}
            strokeLinecap="round"
          />
          <path
            d={pose === "web_pull_lean" ? "M -19 96 L -40 158" : "M -19 96 L -22 158"}
            fill="none"
            stroke={isBlack ? redHi : blue}
            strokeWidth={24}
            strokeLinecap="round"
          />
          <path
            d={pose === "web_pull_lean" ? "M -40 158 L -58 214" : "M -22 158 L -27 212"}
            fill="none"
            stroke={blue}
            strokeWidth={18}
            strokeLinecap="round"
          />
          <path
            d={pose === "web_pull_lean" ? "M -46 176 L -58 214" : "M -24 176 L -27 212"}
            fill="none"
            stroke={red}
            strokeWidth={19}
            strokeLinecap="round"
          />
          {/* Right thigh + calf */}
          <path
            d={pose === "web_pull_lean" ? "M 19 96 L 46 156" : "M 19 96 L 23 158"}
            fill="none"
            stroke={WARM_INK}
            strokeWidth={33}
            strokeLinecap="round"
          />
          <path
            d={pose === "web_pull_lean" ? "M 46 156 L 34 214" : "M 23 158 L 28 212"}
            fill="none"
            stroke={WARM_INK}
            strokeWidth={26}
            strokeLinecap="round"
          />
          <path
            d={pose === "web_pull_lean" ? "M 19 96 L 46 156" : "M 19 96 L 23 158"}
            fill="none"
            stroke={blue}
            strokeWidth={24}
            strokeLinecap="round"
          />
          <path
            d={pose === "web_pull_lean" ? "M 46 156 L 34 214" : "M 23 158 L 28 212"}
            fill="none"
            stroke={blue}
            strokeWidth={18}
            strokeLinecap="round"
          />
          <path
            d={pose === "web_pull_lean" ? "M 43 176 L 34 214" : "M 25 176 L 28 212"}
            fill="none"
            stroke={red}
            strokeWidth={19}
            strokeLinecap="round"
          />
          {/* Boot feet */}
          <ShadowEdgeEllipse
            cx={pose === "web_pull_lean" ? -68 : -33}
            cy={215}
            rx={22}
            ry={11}
            fill={red}
            baseWidth={3.6}
          />
          <ShadowEdgeEllipse
            cx={pose === "web_pull_lean" ? 44 : 35}
            cy={215}
            rx={22}
            ry={11}
            fill={red}
            baseWidth={3.6}
          />
          {/* Knee & hip split pins */}
          <SplitPinJoint cx={-19} cy={98} radius={4.2} variant={pinVariant} />
          <SplitPinJoint cx={19} cy={98} radius={4.2} variant={pinVariant} />
          <SplitPinJoint
            cx={pose === "web_pull_lean" ? -40 : -22}
            cy={158}
            radius={3.8}
            variant={pinVariant}
          />
          <SplitPinJoint
            cx={pose === "web_pull_lean" ? 46 : 23}
            cy={158}
            radius={3.8}
            variant={pinVariant}
          />
        </g>
      ) : null}

      {/* Upper torso / head assembly with acting tilt & emotion pop */}
      <g
        transform={`translate(0 ${arms.torsoDropY.toFixed(1)}) rotate(${arms.torsoTiltDeg.toFixed(2)}) scale(1 ${breathe.toFixed(4)})`}
      >
        {/* Neck bridge */}
        <ShadowEdgeRect x={-13} y={-24} width={26} height={28} rx={10} fill={red} baseWidth={3.6} />

        {/* Left arm behind torso (when not foregrounded) */}
        {!arms.drawLeftOverTorso ? (
          <PaperCutArm
            shoulder={arms.leftShoulder}
            handTarget={arms.leftTarget}
            upperLen={64}
            lowerLen={58}
            bendDir={arms.leftBendDir}
            sleeveColor={blue}
            sleeveHighlight={blueHi}
            handColor={red}
            handPose={arms.leftPose}
            thickness={22}
            pinVariant={pinVariant}
            webStitch={!isBlack}
          />
        ) : null}

        {/* Right arm behind torso (when not foregrounded) */}
        {!arms.drawRightOverTorso ? (
          <PaperCutArm
            shoulder={arms.rightShoulder}
            handTarget={arms.rightTarget}
            upperLen={64}
            lowerLen={58}
            bendDir={arms.rightBendDir}
            sleeveColor={blue}
            sleeveHighlight={blueHi}
            handColor={red}
            handPose={arms.rightPose}
            thickness={22}
            pinVariant={pinVariant}
            webStitch={!isBlack}
          />
        ) : null}

        {/* Sculpted V-tapered comic torso (broad shoulders -> trim waist) */}
        <ShadowEdgePath
          d="M -49 -6 Q -44 48 -28 98 L 28 98 Q 44 48 49 -6 Q 0 -20 -49 -6 Z"
          fill={red}
          baseWidth={4.2}
        />

        {/* Side panels & crisp 2-tone cel lighting clipped to torso */}
        <g clipPath={`url(#${torsoClipId})`}>
          {!isBlack ? (
            <>
              <path d="M -52 24 Q -24 42 -20 102 L -52 102 Z" fill={blue} />
              <path d="M 52 24 Q 24 42 20 102 L 52 102 Z" fill={blue} />
              <path
                d="M -26 92 L 26 92 L 30 104 L -30 104 Z"
                fill={red}
                stroke={WARM_INK}
                strokeWidth={2.5}
              />
              {/* Subtle vertical web stitch lines */}
              <path
                d="M -16 -10 L -10 86 M 0 -12 L 0 88 M 16 -10 L 10 86 M -38 18 Q 0 32 38 18 M -34 48 Q 0 60 34 48"
                fill="none"
                stroke={webStroke}
                strokeWidth={1.6}
                opacity={0.48}
              />
            </>
          ) : (
            /* Strong 2-tone cel lighting so Black Suit arms & chest separate crisply */
            <>
              <path d="M -52 -20 L 2 -18 L -8 104 L -54 104 Z" fill={redHi} opacity={0.92} />
              <path d="M 10 -20 L 54 -20 L 54 104 L 4 104 Z" fill={blue} opacity={0.9} />
              <path
                d="M -45 -2 Q -24 -12 -6 -10"
                fill="none"
                stroke={redRim}
                strokeWidth={3.5}
                strokeLinecap="round"
                opacity={0.78}
              />
            </>
          )}
          {/* Shoulder rim highlights */}
          <ellipse cx={-28} cy={4} rx={19} ry={9} fill={isBlack ? redRim : redHi} opacity={isBlack ? 0.34 : 0.45} />
        </g>

        {/* Belt / waist trim */}
        <path
          d="M -36 86 Q 0 98 36 86"
          fill="none"
          stroke={isBlack ? "#4E5378" : WARM_INK}
          strokeWidth={3.2}
          strokeLinecap="round"
        />

        {/* Chest Spider Emblem (positioned cleanly below collarbone so hand_on_heart leaves it 100% visible) */}
        {isBlack ? (
          /* Crisp ivory wraparound Black-Suit spider emblem */
          <g transform="translate(0 8)" fill="none" stroke={emblemColor} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx={0} cy={38} rx={9} ry={15} fill={emblemColor} stroke="none" />
            <circle cx={0} cy={21} r={5.4} fill={emblemColor} stroke="none" />
            <path d="M -8 29 L -26 11 L -36 -2" />
            <path d="M 8 29 L 26 11 L 36 -2" />
            <path d="M -9 35 L -30 23 L -39 10" />
            <path d="M 9 35 L 30 23 L 39 10" />
            <path d="M -9 42 L -28 50 L -34 65" />
            <path d="M 9 42 L 28 50 L 34 65" />
            <path d="M -7 47 L -20 65 L -20 79" />
            <path d="M 7 47 L 20 65 L 20 79" />
          </g>
        ) : (
          <g fill="none" stroke={emblemColor} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx={0} cy={34} rx={6.5} ry={10} fill={emblemColor} stroke="none" />
            <circle cx={0} cy={23} r={4} fill={emblemColor} stroke="none" />
            <path d="M -6 29 L -18 20 L -21 12" />
            <path d="M 6 29 L 18 20 L 21 12" />
            <path d="M -6 34 L -20 34 L -22 44" />
            <path d="M 6 34 L 20 34 L 22 44" />
            <path d="M -5 39 L -16 48 L -15 56" />
            <path d="M 5 39 L 16 48 L 15 56" />
          </g>
        )}

        {/* Foregrounded arms (clean shoulder-to-hand silhouette!) */}
        {arms.drawLeftOverTorso ? (
          <PaperCutArm
            shoulder={arms.leftShoulder}
            handTarget={arms.leftTarget}
            upperLen={64}
            lowerLen={58}
            bendDir={arms.leftBendDir}
            sleeveColor={blue}
            sleeveHighlight={blueHi}
            handColor={red}
            handPose={arms.leftPose}
            thickness={22}
            pinVariant={pinVariant}
            webStitch={!isBlack}
          />
        ) : null}
        {arms.drawRightOverTorso ? (
          <PaperCutArm
            shoulder={arms.rightShoulder}
            handTarget={arms.rightTarget}
            upperLen={64}
            lowerLen={58}
            bendDir={arms.rightBendDir}
            sleeveColor={blue}
            sleeveHighlight={blueHi}
            handColor={red}
            handPose={arms.rightPose}
            thickness={22}
            pinVariant={pinVariant}
            webStitch={!isBlack}
          />
        ) : null}

        {/* Head with emotion-change pop */}
        <g
          transform={`translate(0 ${arms.headOffsetY.toFixed(1)}) rotate(${arms.headTiltDeg.toFixed(2)}) ${pop ? pop.transform : ""}`}
        >
          <ShadowEdgeEllipse cx={0} cy={-66} rx={48} ry={54} fill={red} baseWidth={4.2} />

          {/* Web stitching & soft cel shading on mask */}
          <g clipPath={`url(#${headClipId})`}>
            <ellipse cx={-20} cy={-86} rx={28} ry={28} fill={redHi} opacity={0.48} />
            {!isBlack ? (
              <g fill="none" stroke={webStroke} strokeWidth={1.65} opacity={0.55}>
                <path d="M 0 -122 L 0 -12" />
                <path d="M -22 -118 Q -12 -66 -18 -14" />
                <path d="M 22 -118 Q 12 -66 18 -14" />
                <path d="M -46 -84 Q 0 -72 46 -84" />
                <path d="M -48 -56 Q 0 -46 48 -56" />
                <path d="M -42 -28 Q 0 -18 42 -28" />
              </g>
            ) : (
              <path
                d="M 24 -120 Q 52 -66 28 -10 L 58 -10 L 58 -120 Z"
                fill="#1D1F2E"
                opacity={0.45}
              />
            )}
          </g>

          {/* Expressive curved mask eyes (sharper, larger jagged sweep on Black Suit!) */}
          <g transform={`translate(-19 ${(-64 + leftEyeLift).toFixed(1)}) rotate(${eyeTilt}) scale(1 ${eyeScaleY.toFixed(3)})`}>
            {isBlack ? (
              <>
                <path
                  d="M -24 -22 Q -2 -16 18 2 Q 2 20 -18 14 Q -24 -2 -24 -22 Z"
                  fill="#181929"
                  stroke="#181929"
                  strokeWidth={6}
                  strokeLinejoin="round"
                />
                <path
                  d="M -21 -18 Q -3 -12 14 2 Q 0 15 -14 10 Q -20 -2 -21 -18 Z"
                  fill="#FAF6EE"
                />
              </>
            ) : (
              <>
                <path
                  d="M -18 -12 Q -4 -22 16 -2 Q 4 17 -14 13 Q -22 4 -18 -12 Z"
                  fill={WARM_INK}
                  stroke={WARM_INK}
                  strokeWidth={6}
                  strokeLinejoin="round"
                />
                <path
                  d="M -15 -9 Q -4 -17 12 -1 Q 2 13 -11 9 Q -17 2 -15 -9 Z"
                  fill="#FAF6EE"
                />
              </>
            )}
          </g>
          <g transform={`translate(19 -64) rotate(${-eyeTilt}) scale(-1 ${eyeScaleY.toFixed(3)})`}>
            {isBlack ? (
              <>
                <path
                  d="M -24 -22 Q -2 -16 18 2 Q 2 20 -18 14 Q -24 -2 -24 -22 Z"
                  fill="#181929"
                  stroke="#181929"
                  strokeWidth={6}
                  strokeLinejoin="round"
                />
                <path
                  d="M -21 -18 Q -3 -12 14 2 Q 0 15 -14 10 Q -20 -2 -21 -18 Z"
                  fill="#FAF6EE"
                />
              </>
            ) : (
              <>
                <path
                  d="M -18 -12 Q -4 -22 16 -2 Q 4 17 -14 13 Q -22 4 -18 -12 Z"
                  fill={WARM_INK}
                  stroke={WARM_INK}
                  strokeWidth={6}
                  strokeLinejoin="round"
                />
                <path
                  d="M -15 -9 Q -4 -17 12 -1 Q 2 13 -11 9 Q -17 2 -15 -9 Z"
                  fill="#FAF6EE"
                />
              </>
            )}
          </g>

          {/* Subtle cute sweat-drop on shocked/worried */}
          {expression === "worried" || expression === "shocked_o" ? (
            <path
              d="M 40 -90 Q 48 -78 44 -70 Q 38 -68 35 -75 Z"
              fill="#C7E4EC"
              stroke={WARM_INK}
              strokeWidth={2.2}
            />
          ) : null}
        </g>
      </g>
    </g>
  );

  return enableCutout ? (
    <PaperCutoutGroup rimWidth={1.9} rimColor="#F3EDE0" shadowDx={4} shadowDy={7}>
      {content}
    </PaperCutoutGroup>
  ) : (
    content
  );
};

/* ============================================================================
 * 2. DOCTOR DOOM PAPER-CUT PUPPET
 * ============================================================================ */

export interface DoctorDoomPaperPuppetProps {
  x?: number;
  y?: number;
  scale?: number;
  frame?: number;
  pose?: ActingPose;
  expression?: FaceExpression;
  expressionChangeFrame?: number;
  facing?: "left" | "right";
  bustOnly?: boolean;
  seed?: number;
  enableCutout?: boolean;
}

export const DoctorDoomPaperPuppet: React.FC<DoctorDoomPaperPuppetProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  frame = 0,
  pose = "scheming_reach",
  expression = "scheming",
  expressionChangeFrame,
  facing = "right",
  bustOnly = false,
  seed = 23,
  enableCutout = true,
}) => {
  const uid = sanitizeSvgId(useId());
  const hoodGradId = `dd-hg-${uid}`;
  const maskGradId = `dd-mg-${uid}`;

  const sage = "#5B7A5C";
  const sageDark = "#3E5640";
  const sageHi = "#7B9C7B";
  const pewter = "#9CA3A3";
  const pewterDark = "#6D7576";
  const brass = "#CFA656";

  const poseSpec = getActingPoseSpec(pose, { frame, seed, facing });
  const exprSpec = getFaceExpressionSpec(expression);
  const pop =
    expressionChangeFrame !== undefined
      ? expressionPopScale(frame, expressionChangeFrame, { durationFrames: 12, intensity: 1.1 })
      : null;
  const blink = isBlinking(frame, seed);
  const breathe = 1 + Math.sin(frame * 0.04 + seed) * 0.012;
  const eyeScaleY = blink ? 0.1 : clamp(exprSpec.eyeOpenScale, 0.25, 1.35);

  const content = (
    <g
      transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}
    >
      <defs>
        <linearGradient id={hoodGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={sageHi} />
          <stop offset="48%" stopColor={sage} />
          <stop offset="100%" stopColor={sageDark} />
        </linearGradient>
        <linearGradient id={maskGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#CFD6D5" />
          <stop offset="52%" stopColor={pewter} />
          <stop offset="100%" stopColor={pewterDark} />
        </linearGradient>
      </defs>

      {/* Billowing cloak backdrop */}
      {!bustOnly ? (
        <ShadowEdgePath
          d="M -68 -8 Q -88 122 -74 224 L 74 224 Q 88 122 68 -8 Z"
          fill={sageDark}
          baseWidth={4.2}
        />
      ) : null}

      <g
        transform={`translate(0 ${(poseSpec.torsoDropY * 0.6).toFixed(1)}) rotate(${(poseSpec.torsoTiltDeg * 0.7).toFixed(2)}) scale(1 ${breathe.toFixed(4)})`}
      >
        {/* Armor shoulders & torso */}
        <ShadowEdgePath
          d={
            bustOnly
              ? "M -66 2 Q -74 58 -58 98 L 58 98 Q 74 58 66 2 Q 0 -16 -66 2 Z"
              : "M -58 0 Q -62 66 -46 116 L 46 116 Q 62 66 58 0 Q 0 -16 -58 0 Z"
          }
          fill={pewter}
          baseWidth={4.4}
        />

        {/* Sage tabard tunic */}
        <ShadowEdgePath
          d={
            bustOnly
              ? "M -36 2 L 36 2 L 42 98 L -42 98 Z"
              : "M -34 2 L 34 2 L 40 162 L -40 162 Z"
          }
          fill={sage}
          baseWidth={3.6}
        />
        {/* Chest shadow fold */}
        <path
          d="M -14 14 L -10 92 M 14 14 L 10 92"
          fill="none"
          stroke={sageDark}
          strokeWidth={4}
          strokeLinecap="round"
          opacity={0.55}
        />

        {/* Leather belt & brass buckle */}
        {!bustOnly ? (
          <g>
            <ShadowEdgeRect x={-46} y={96} width={92} height={20} rx={5} fill="#5C4434" baseWidth={3.2} />
            <rect
              x={-16}
              y={94}
              width={32}
              height={24}
              rx={4}
              fill={brass}
              stroke={WARM_INK}
              strokeWidth={3.2}
            />
          </g>
        ) : null}

        {/* Arms */}
        {!bustOnly ? (
          <>
            <PaperCutArm
              shoulder={{ x: -56, y: 18 }}
              handTarget={poseSpec.leftHandTarget}
              upperLen={68}
              lowerLen={62}
              bendDir={poseSpec.leftBendDir}
              sleeveColor={pewterDark}
              sleeveHighlight="#C5CCCC"
              cuffColor={pewter}
              handColor={pewter}
              handPose={poseSpec.leftHandPose}
              thickness={26}
              pinVariant="pewter"
            />
            <PaperCutArm
              shoulder={{ x: 56, y: 18 }}
              handTarget={poseSpec.rightHandTarget}
              upperLen={68}
              lowerLen={62}
              bendDir={poseSpec.rightBendDir}
              sleeveColor={pewterDark}
              sleeveHighlight="#C5CCCC"
              cuffColor={pewter}
              handColor={pewter}
              handPose={poseSpec.rightHandPose}
              thickness={26}
              pinVariant="pewter"
            />
          </>
        ) : null}

        {/* Draped brass clasp medallions & chain */}
        <path
          d="M -38 14 Q 0 42 38 14"
          fill="none"
          stroke={brass}
          strokeWidth={6}
          strokeLinecap="round"
        />
        <circle cx={-38} cy={12} r={14} fill={brass} stroke={WARM_INK} strokeWidth={3.5} />
        <circle cx={38} cy={12} r={14} fill={brass} stroke={WARM_INK} strokeWidth={3.5} />
        <circle cx={-38} cy={12} r={5} fill="#8C6A2E" />
        <circle cx={38} cy={12} r={5} fill="#8C6A2E" />

        {/* Hood & sculpted pewter faceplate */}
        <g
          transform={`translate(0 ${poseSpec.headOffsetY.toFixed(1)}) rotate(${(poseSpec.headTiltDeg * 0.65).toFixed(2)}) ${pop ? pop.transform : ""}`}
        >
        {/* Outer sage hood with sharper menacing brow overhang */}
          <ShadowEdgePath
            d="M -66 -24 Q -74 -120 0 -136 Q 74 -120 66 -24 Q 58 8 42 14 L -42 14 Q -58 8 -66 -24 Z"
            fill={`url(#${hoodGradId})`}
            baseWidth={4.4}
          />
          {/* Hood interior recess & overhanging deep shadow peak */}
          <ellipse cx={0} cy={-58} rx={47} ry={55} fill={sageDark} stroke={WARM_INK} strokeWidth={3.2} />
          <path
            d="M -46 -84 Q 0 -124 46 -84 Q 18 -102 0 -92 Q -18 -102 -46 -84 Z"
            fill="#2B3D2C"
            opacity={0.75}
          />
          {/* Hood fold crest & cape shoulder folds */}
          <path
            d="M -54 -64 Q -42 -114 0 -122 Q 42 -114 54 -64"
            fill="none"
            stroke={sageHi}
            strokeWidth={5}
            strokeLinecap="round"
            opacity={0.55}
          />

          {/* Sculpted pewter faceplate */}
          <path
            d="M -36 -90 Q 0 -106 36 -90 L 38 -36 Q 28 -4 0 -2 Q -28 -4 -38 -36 Z"
            fill={`url(#${maskGradId})`}
            stroke={WARM_INK}
            strokeWidth={4}
            strokeLinejoin="round"
          />
          {/* Cheekbone planes */}
          <path d="M -34 -54 L -14 -46 L -22 -28 Z" fill="#7D8687" opacity={0.42} />
          <path d="M 34 -54 L 14 -46 L 22 -28 Z" fill="#7D8687" opacity={0.42} />

          {/* Visor eye slit */}
          <rect
            x={-28}
            y={-75}
            width={56}
            height={expression === "shocked_o" ? 19 : 16}
            rx={6}
            fill="#1D1E20"
            stroke={WARM_INK}
            strokeWidth={2.5}
          />
          {/* Sleek glowing angled visor slits (zero googly O_O round eyes!) */}
          {expression === "shocked_o" ? (
            <g>
              <polygon
                points="-22,-71 -5,-70 -7,-59 -20,-61"
                fill="#FFF4CC"
                opacity={0.96}
              />
              <polygon
                points="22,-71 5,-70 7,-59 20,-61"
                fill="#FFF4CC"
                opacity={0.96}
              />
            </g>
          ) : (
            <g>
              <polygon
                points={`-22,${(-69 + (blink ? 2 : 0)).toFixed(1)} -6,${(-66 + (blink ? 1 : 0)).toFixed(1)} -8,${(-62 - (blink ? 1 : 0)).toFixed(1)} -21,${(-63 - (blink ? 1 : 0)).toFixed(1)}`}
                fill="#E5C675"
              />
              <polygon
                points={`22,${(-69 + (blink ? 2 : 0)).toFixed(1)} 6,${(-66 + (blink ? 1 : 0)).toFixed(1)} 8,${(-62 - (blink ? 1 : 0)).toFixed(1)} 21,${(-63 - (blink ? 1 : 0)).toFixed(1)}`}
                fill="#E5C675"
              />
            </g>
          )}

          {/* Expressive metallic brow creases */}
          <path
            d={buildExpressiveBrowPath("left", expression, {
              cx: -14,
              cy: -79,
              width: 24,
              thickness: 6.5,
            })}
            fill={WARM_INK}
          />
          <path
            d={buildExpressiveBrowPath("right", expression, {
              cx: 14,
              cy: -79,
              width: 24,
              thickness: 6.5,
            })}
            fill={WARM_INK}
          />

          {/* Riveted faceplate mouth grill */}
          <rect
            x={-20}
            y={-36}
            width={40}
            height={expression === "shocked_o" ? 20 : 14}
            rx={4}
            fill={expression === "shocked_o" ? "#3A2226" : "#5F6667"}
            stroke={WARM_INK}
            strokeWidth={2.6}
          />
          <line x1={-10} y1={-36} x2={-10} y2={expression === "shocked_o" ? -16 : -22} stroke={WARM_INK} strokeWidth={2.5} />
          <line x1={0} y1={-36} x2={0} y2={expression === "shocked_o" ? -16 : -22} stroke={WARM_INK} strokeWidth={2.5} />
          <line x1={10} y1={-36} x2={10} y2={expression === "shocked_o" ? -16 : -22} stroke={WARM_INK} strokeWidth={2.5} />
          <circle cx={-28} cy={-29} r={2.4} fill={WARM_INK} />
          <circle cx={28} cy={-29} r={2.4} fill={WARM_INK} />
        </g>
      </g>
    </g>
  );

  return enableCutout ? (
    <PaperCutoutGroup rimWidth={2.0} rimColor="#F3EDE0" shadowDx={5} shadowDy={8}>
      {content}
    </PaperCutoutGroup>
  ) : (
    content
  );
};

/* ============================================================================
 * 3. DOCTOR STRANGE PAPER-CUT PUPPET
 * ============================================================================ */

export interface DoctorStrangePaperPuppetProps {
  x?: number;
  y?: number;
  scale?: number;
  frame?: number;
  pose?: ActingPose | "empathetic_cast";
  expression?: FaceExpression;
  facing?: "left" | "right";
  showSpellRings?: boolean;
  seed?: number;
}

export const DoctorStrangePaperPuppet: React.FC<DoctorStrangePaperPuppetProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  frame = 0,
  pose = "empathetic_cast",
  expression = "worried",
  facing = "left",
  showSpellRings = true,
  seed = 37,
}) => {
  const uid = sanitizeSvgId(useId());
  const cloakGradId = `ds-cg-${uid}`;
  const skin = "#E6B99A";
  const teal = "#3D6A74";
  const tealHi = "#5C8F99";
  const cloak = "#AE4D44";
  const cloakDark = "#7F342F";
  const gold = "#E5B94C";

  const isEmpathetic = pose === "empathetic_cast";
  const sway = Math.sin(frame * 0.055 + seed) * 2.2;
  const poseSpec = getActingPoseSpec(isEmpathetic ? "idle" : pose, {
    frame,
    seed,
    facing: "right",
  });
  // Asymmetric dynamic casting pose: left arm lower-forward conjuring rune ribbon, right arm RAISED HIGH projecting layered mandala!
  const leftHandTarget = isEmpathetic ? { x: -108, y: 48 + sway } : poseSpec.leftHandTarget;
  const rightHandTarget = isEmpathetic ? { x: 106, y: -34 - sway } : poseSpec.rightHandTarget;
  const leftBendDir: 1 | -1 = 1;
  const rightBendDir: 1 | -1 = isEmpathetic ? 1 : -1;
  const exprSpec = getFaceExpressionSpec(expression, { cx: 0, cy: -42, width: 32 });
  const blink = isBlinking(frame, seed);
  const ringRot = (frame * 1.1) % 360;
  const eyeScaleY = blink ? 0.1 : clamp(exprSpec.eyeOpenScale, 0.16, 1.25);

  return (
    <PaperCutoutGroup rimWidth={1.9} rimColor="#F3EDE0" shadowDx={4} shadowDy={7}>
      <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
        <defs>
          <linearGradient id={cloakGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#C86358" />
            <stop offset="55%" stopColor="#A84940" />
            <stop offset="100%" stopColor="#7B312B" />
          </linearGradient>
        </defs>

        <ellipse cx={0} cy={222} rx={72} ry={13} fill="#161422" opacity={0.3} />

        {/* Layered Cloak of Levitation outer & shaded inner lining */}
        <ShadowEdgePath
          d="M -48 -32 L -78 -62 Q -92 -8 -82 214 L 82 214 Q 92 -8 78 -62 L 48 -32 Z"
          fill={`url(#${cloakGradId})`}
          baseWidth={4.2}
        />
        <path
          d="M -60 -36 L -64 206 L 64 206 L 60 -36 Z"
          fill="#7B312B"
          opacity={0.72}
        />
        {/* Sculpted high flared lapels + scalloped brass-gold trim */}
        <path
          d="M -44 -18 Q -74 -68 -58 -108 Q -38 -94 -24 -56 L -34 -18 Z"
          fill="#A84940"
          stroke={WARM_INK}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        <path
          d="M 44 -18 Q 74 -68 58 -108 Q 38 -94 24 -56 L 34 -18 Z"
          fill="#A84940"
          stroke={WARM_INK}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        <path
          d="M -56 -102 Q -46 -80 -34 -56 Q -46 -26 -42 -12 M 56 -102 Q 46 -80 34 -56 Q 46 -26 42 -12"
          fill="none"
          stroke="#D9B35F"
          strokeWidth={4.5}
          strokeLinecap="round"
        />
        <path
          d="M -78 202 Q -52 190 -26 202 Q 0 190 26 202 Q 52 190 78 202"
          fill="none"
          stroke="#D9B35F"
          strokeWidth={4}
          strokeLinecap="round"
        />

        {/* Lower teal robes & boots */}
        <ShadowEdgePath d="M -38 86 L -48 210 L 48 210 L 38 86 Z" fill={teal} baseWidth={3.6} />
        <ShadowEdgeEllipse cx={-26} cy={214} rx={21} ry={10} fill="#362A29" baseWidth={3.2} />
        <ShadowEdgeEllipse cx={26} cy={214} rx={21} ry={10} fill="#362A29" baseWidth={3.2} />

        {/* Torso tunic */}
        <ShadowEdgePath
          d="M -42 -4 Q -45 64 -35 98 L 35 98 Q 45 64 42 -4 Q 0 -16 -42 -4 Z"
          fill={teal}
          baseWidth={4.0}
        />
        {/* Overlapping sash & belt */}
        <path d="M -36 16 L 14 96" stroke="#284C54" strokeWidth={10} strokeLinecap="round" opacity={0.6} />
        <ShadowEdgeRect x={-39} y={84} width={78} height={15} rx={4} fill="#5C4434" baseWidth={3} />

        {/* Eye of Agamotto pendant */}
        <circle cx={0} cy={14} r={11} fill={gold} stroke={WARM_INK} strokeWidth={3} />
        <ellipse cx={0} cy={14} rx={6} ry={4} fill="#83BA99" stroke={WARM_INK} strokeWidth={1.8} />

        {/* Asymmetric open-palm spell-casting arms */}
        <PaperCutArm
          shoulder={{ x: -40, y: 14 }}
          handTarget={leftHandTarget}
          upperLen={62}
          lowerLen={58}
          bendDir={leftBendDir}
          sleeveColor={teal}
          sleeveHighlight={tealHi}
          cuffColor={gold}
          handColor={skin}
          handPose="mitten"
          thickness={22}
        />
        <PaperCutArm
          shoulder={{ x: 40, y: 14 }}
          handTarget={rightHandTarget}
          upperLen={62}
          lowerLen={58}
          bendDir={rightBendDir}
          sleeveColor={teal}
          sleeveHighlight={tealHi}
          cuffColor={gold}
          handColor={skin}
          handPose="mitten"
          thickness={22}
        />

        {/* Layered multi-ring mandala rune (right raised hand) + sweeping rune ribbon (left lower hand) */}
        {showSpellRings ? (
          <>
            <g
              transform={`translate(${rightHandTarget.x.toFixed(1)} ${(rightHandTarget.y - 12).toFixed(1)}) rotate(${ringRot.toFixed(1)})`}
              opacity={0.92}
            >
              <circle cx={0} cy={0} r={48} fill="none" stroke={gold} strokeWidth={3.5} />
              <circle cx={0} cy={0} r={37} fill="none" stroke="#F7E09B" strokeWidth={2.2} strokeDasharray="8 6" />
              <rect x={-26} y={-26} width={52} height={52} fill="none" stroke={gold} strokeWidth={2.2} />
              <rect x={-26} y={-26} width={52} height={52} transform="rotate(45)" fill="none" stroke="#F7E09B" strokeWidth={2.2} />
              <circle cx={0} cy={0} r={14} fill="none" stroke={gold} strokeWidth={2.4} />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((ang) => {
                const rad = (ang * Math.PI) / 180;
                return (
                  <circle
                    key={`rd-${ang}`}
                    cx={(Math.cos(rad) * 42).toFixed(1)}
                    cy={(Math.sin(rad) * 42).toFixed(1)}
                    r={3.2}
                    fill="#FFF4CC"
                  />
                );
              })}
            </g>
            <g
              transform={`translate(${leftHandTarget.x.toFixed(1)} ${(leftHandTarget.y - 4).toFixed(1)}) rotate(${(-18 + Math.sin(frame * 0.05) * 6).toFixed(1)})`}
              opacity={0.86}
            >
              <ellipse cx={0} cy={0} rx={44} ry={16} fill="none" stroke={gold} strokeWidth={3} />
              <ellipse cx={0} cy={0} rx={30} ry={10} fill="none" stroke="#F7E09B" strokeWidth={2} strokeDasharray="6 4" />
            </g>
          </>
        ) : null}

        {/* Head */}
        <g transform={`translate(0 ${poseSpec.headOffsetY.toFixed(1)}) rotate(${poseSpec.headTiltDeg.toFixed(2)})`}>
          <ShadowEdgeRect x={-12} y={-24} width={24} height={26} rx={9} fill={skin} baseWidth={3.4} />
          <ShadowEdgeEllipse cx={0} cy={-64} rx={44} ry={49} fill={skin} baseWidth={4.0} />
          {/* Dark hair + grey temples */}
          <path
            d="M -45 -68 Q -48 -118 0 -122 Q 48 -118 45 -68 Q 34 -90 0 -92 Q -34 -90 -45 -68 Z"
            fill="#2B2732"
            stroke={WARM_INK}
            strokeWidth={3.6}
          />
          <path d="M -44 -68 Q -42 -80 -34 -84 L -32 -66 Z" fill="#C7C9CC" />
          <path d="M 44 -68 Q 42 -80 34 -84 L 32 -66 Z" fill="#C7C9CC" />

          {/* Eyes */}
          <ellipse cx={-15} cy={-66} rx={7} ry={8 * eyeScaleY} fill="#FAF6EE" stroke={WARM_INK} strokeWidth={2.6} />
          <ellipse cx={15} cy={-66} rx={7} ry={8 * eyeScaleY} fill="#FAF6EE" stroke={WARM_INK} strokeWidth={2.6} />
          {!blink && eyeScaleY > 0.35 ? (
            <>
              <circle cx={-14} cy={-66} r={3.6} fill={WARM_INK} />
              <circle cx={16} cy={-66} r={3.6} fill={WARM_INK} />
              <circle cx={-12.5} cy={-68} r={1.3} fill="#FFFFFF" />
              <circle cx={17.5} cy={-68} r={1.3} fill="#FFFFFF" />
            </>
          ) : null}

          <path d={buildExpressiveBrowPath("left", expression, { cx: -15, cy: -80, width: 22, thickness: 6 })} fill="#2B2732" />
          <path d={buildExpressiveBrowPath("right", expression, { cx: 15, cy: -80, width: 22, thickness: 6 })} fill="#2B2732" />

          {/* Neat goatee */}
          <path
            d="M -18 -38 Q 0 -30 18 -38 L 12 -20 Q 0 -14 -12 -20 Z"
            fill="#2B2732"
            stroke={WARM_INK}
            strokeWidth={2}
          />
          <path
            d={exprSpec.mouth.d}
            fill={exprSpec.mouth.strokeOnly ? "none" : exprSpec.mouth.fill}
            stroke={WARM_INK}
            strokeWidth={3.2}
            strokeLinecap="round"
          />
        </g>
      </g>
    </PaperCutoutGroup>
  );
};

/* ============================================================================
 * 4. CAPTAIN AMERICA PAPER-CUT PUPPET
 * ============================================================================ */

export interface CaptainAmericaPaperPuppetProps {
  x?: number;
  y?: number;
  scale?: number;
  frame?: number;
  pose?: ActingPose;
  expression?: FaceExpression;
  expressionChangeFrame?: number;
  seed?: number;
}

export const CaptainAmericaPaperPuppet: React.FC<CaptainAmericaPaperPuppetProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  frame = 0,
  pose = "cheerful_hug",
  expression = "happy_squint",
  expressionChangeFrame,
  seed = 41,
}) => {
  const skin = "#E9BA9A";
  const capBlue = "#4B6D91";
  const capBlueHi = "#6C90B5";
  const capRed = "#B84D44";
  const cream = "#F3EDE0";

  const isFriendlyArms = pose === "cheerful_hug" || pose === "hands_on_hips";
  const sway = Math.sin(frame * 0.055 + seed) * 1.8;
  const poseSpec = getActingPoseSpec(pose, { frame, seed });
  const leftHandTarget = isFriendlyArms ? { x: -58, y: 92 + sway } : poseSpec.leftHandTarget;
  const rightHandTarget = isFriendlyArms ? { x: 64, y: 78 - sway } : poseSpec.rightHandTarget;
  const leftBendDir: 1 | -1 = 1; // relaxed outward-down elbow cleanly below shoulder
  const rightBendDir: 1 | -1 = -1; // relaxed outward-down elbow cleanly below shoulder (zero scarecrow spike!)
  const exprSpec = getFaceExpressionSpec(expression, { cx: 0, cy: -38, width: 34 });
  const pop =
    expressionChangeFrame !== undefined
      ? expressionPopScale(frame, expressionChangeFrame, { durationFrames: 12, intensity: 1.15 })
      : null;

  return (
    <PaperCutoutGroup rimWidth={2.0} rimColor="#F5EEE0" shadowDx={5} shadowDy={8}>
      <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
        <ellipse cx={0} cy={222} rx={68} ry={13} fill="#261B16" opacity={0.28} />

        {/* Legs & cuffed crimson boots */}
        <path d="M -20 96 L -22 162 L -26 212" stroke={WARM_INK} strokeWidth={32} strokeLinecap="round" fill="none" />
        <path d="M -20 96 L -22 162 L -26 212" stroke={capBlue} strokeWidth={24} strokeLinecap="round" fill="none" />
        <path d="M -23 176 L -26 212" stroke={capRed} strokeWidth={24} strokeLinecap="round" fill="none" />
        <path d="M 20 96 L 22 162 L 26 212" stroke={WARM_INK} strokeWidth={32} strokeLinecap="round" fill="none" />
        <path d="M 20 96 L 22 162 L 26 212" stroke={capBlue} strokeWidth={24} strokeLinecap="round" fill="none" />
        <path d="M 23 176 L 26 212" stroke={capRed} strokeWidth={24} strokeLinecap="round" fill="none" />
        <ShadowEdgeEllipse cx={-32} cy={215} rx={22} ry={11} fill={capRed} baseWidth={3.6} />
        <ShadowEdgeEllipse cx={32} cy={215} rx={22} ry={11} fill={capRed} baseWidth={3.6} />
        <SplitPinJoint cx={-20} cy={98} radius={4.2} variant="brass" />
        <SplitPinJoint cx={20} cy={98} radius={4.2} variant="brass" />

        <g transform={`rotate(${poseSpec.torsoTiltDeg.toFixed(2)})`}>
          {/* Arms (friendly relaxed outward-down bends below shoulder height) */}
          <PaperCutArm
            shoulder={{ x: -42, y: 12 }}
            handTarget={leftHandTarget}
            bendDir={leftBendDir}
            sleeveColor={capBlue}
            sleeveHighlight={capBlueHi}
            cuffColor={capRed}
            handColor={capRed}
            handPose="mitten"
            thickness={24}
          />
          <PaperCutArm
            shoulder={{ x: 42, y: 12 }}
            handTarget={rightHandTarget}
            bendDir={rightBendDir}
            sleeveColor={capBlue}
            sleeveHighlight={capBlueHi}
            cuffColor={capRed}
            handColor={capRed}
            handPose="mitten"
            thickness={24}
          />

          {/* Sculpted torso with striped waist + chest star */}
          <ShadowEdgePath
            d="M -45 -4 Q -48 64 -34 100 L 34 100 Q 48 64 45 -4 Q 0 -18 -45 -4 Z"
            fill={capBlue}
            baseWidth={4.2}
          />
          <rect x={-36} y={54} width={72} height={34} fill={cream} />
          <rect x={-36} y={54} width={14} height={34} fill={capRed} />
          <rect x={-7} y={54} width={14} height={34} fill={capRed} />
          <rect x={22} y={54} width={14} height={34} fill={capRed} />
          <ShadowEdgeRect x={-40} y={84} width={80} height={16} rx={4} fill="#6E4632" baseWidth={3.2} />
          {/* Chest star */}
          <polygon
            points="0,6 4.5,19 18,19 7,27 11,40 0,32 -11,40 -7,27 -18,19 -4.5,19"
            fill={cream}
            stroke={WARM_INK}
            strokeWidth={2}
          />

          {/* Classic painted paper-cut round shield held cleanly BELOW chin/face */}
          <g transform="translate(88 54)">
            <circle cx={0} cy={0} r={54} fill={capRed} stroke={WARM_INK} strokeWidth={4} />
            <circle cx={0} cy={0} r={40} fill={cream} stroke={WARM_INK} strokeWidth={2.5} />
            <circle cx={0} cy={0} r={27} fill={capRed} stroke={WARM_INK} strokeWidth={2.5} />
            <circle cx={0} cy={0} r={16} fill={capBlue} stroke={WARM_INK} strokeWidth={2.5} />
            <polygon
              points="0,-13 3.5,-3 13,-3 5,3 8,12 0,6 -8,12 -5,3 -13,-3 -3.5,-3"
              fill={cream}
            />
          </g>

          {/* Head + wing helmet */}
          <g transform={`translate(0 ${poseSpec.headOffsetY.toFixed(1)}) rotate(${poseSpec.headTiltDeg.toFixed(2)}) ${pop ? pop.transform : ""}`}>
            <ShadowEdgeRect x={-13} y={-24} width={26} height={26} rx={9} fill={skin} baseWidth={3.5} />
            <ShadowEdgeEllipse cx={0} cy={-64} rx={46} ry={51} fill={skin} baseWidth={4.2} />
            {/* Helmet dome */}
            <path
              d="M -47 -64 Q -49 -120 0 -124 Q 49 -120 47 -64 L 30 -64 L 28 -48 L 16 -64 L -16 -64 L -28 -48 L -30 -64 Z"
              fill={capBlue}
              stroke={WARM_INK}
              strokeWidth={4}
              strokeLinejoin="round"
            />
            {/* Tiny paper helmet wings */}
            <path d="M -46 -80 L -62 -92 L -56 -72 Z" fill={cream} stroke={WARM_INK} strokeWidth={2.6} />
            <path d="M 46 -80 L 62 -92 L 56 -72 Z" fill={cream} stroke={WARM_INK} strokeWidth={2.6} />
            {/* 'A' emblem */}
            <text
              x={0}
              y={-86}
              textAnchor="middle"
              fontFamily="ArchivoBlack, Montserrat, sans-serif"
              fontSize={30}
              fontWeight={900}
              fill={cream}
              stroke={WARM_INK}
              strokeWidth={2}
            >
              A
            </text>

            {/* Happy squint or expressive eyes */}
            {expression === "happy_squint" ? (
              <g fill="none" stroke={WARM_INK} strokeWidth={4.4} strokeLinecap="round">
                <path d="M -24 -54 Q -15 -66 -6 -54" />
                <path d="M 6 -54 Q 15 -66 24 -54" />
              </g>
            ) : (
              <>
                <circle cx={-15} cy={-56} r={5} fill={WARM_INK} />
                <circle cx={15} cy={-56} r={5} fill={WARM_INK} />
              </>
            )}
            <ellipse cx={-26} cy={-44} rx={8} ry={4.5} fill="#C86D63" opacity={0.34} />
            <ellipse cx={26} cy={-44} rx={8} ry={4.5} fill="#C86D63" opacity={0.34} />
            <path
              d={exprSpec.mouth.d}
              fill={exprSpec.mouth.strokeOnly ? "none" : exprSpec.mouth.fill}
              stroke={WARM_INK}
              strokeWidth={3.4}
              strokeLinecap="round"
            />
            {exprSpec.mouth.teethPath ? (
              <path d={exprSpec.mouth.teethPath} fill="#FFFDF8" />
            ) : null}
          </g>
        </g>
      </g>
    </PaperCutoutGroup>
  );
};

/* ============================================================================
 * 5. VENOM PAPER-CUT RIG ("bar_drop" | "hivemind_bust")
 * ============================================================================ */

export interface VenomPaperRigProps {
  mode: "bar_drop" | "hivemind_bust";
  x?: number;
  y?: number;
  scale?: number;
  frame?: number;
  /** `0..1` eye opening amount (snaps sharp jagged ivory Venom eyes wide open). */
  eyesOpen?: number;
  popFrame?: number;
}

export const VenomPaperRig: React.FC<VenomPaperRigProps> = ({
  mode,
  x = 0,
  y = 0,
  scale = 1,
  frame = 0,
  eyesOpen = 1,
  popFrame,
}) => {
  const uid = sanitizeSvgId(useId());
  const bodyGradId = `vn-bg-${uid}`;
  const wiggle = Math.sin(frame * 0.14) * 3.2;
  const openAmt = clamp(eyesOpen, 0.05, 1.3);
  const pop =
    popFrame !== undefined
      ? expressionPopScale(frame, popFrame, { durationFrames: 14, intensity: 1.3 })
      : null;

  if (mode === "bar_drop") {
    return (
      <PaperCutoutGroup rimWidth={1.6} rimColor="#F5EDE0" shadowDx={3} shadowDy={5}>
        <g
          transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)}) ${pop ? pop.transform : ""}`}
        >
          <defs>
            <radialGradient id={bodyGradId} cx="38%" cy="32%" r="72%">
              <stop offset="0%" stopColor="#4F406B" />
              <stop offset="55%" stopColor="#2A2036" />
              <stop offset="100%" stopColor="#1B1424" />
            </radialGradient>
          </defs>
          <ellipse cx={0} cy={22} rx={64} ry={12} fill="#160F1C" opacity={0.35} />
          <path
            d={`M -54 18 Q -58 -14 ${(-22 + wiggle * 0.4).toFixed(1)} -32 Q 0 -58 ${(24 - wiggle * 0.4).toFixed(1)} -30 Q 58 -16 54 18 Q 22 28 0 24 Q -24 28 -54 18 Z`}
            fill={`url(#${bodyGradId})`}
            stroke={WARM_INK}
            strokeWidth={3.4}
          />
          {/* Glossy highlight */}
          <path
            d="M -32 -14 Q -18 -34 2 -32"
            fill="none"
            stroke="#A595C2"
            strokeWidth={5}
            strokeLinecap="round"
            opacity={0.48}
          />
          {/* Jagged ivory Venom eyes */}
          <g transform={`translate(-18 -6) scale(1 ${openAmt.toFixed(3)})`}>
            <path d="M -16 -9 L -4 -2 L 8 -7 L 13 6 L -4 8 L -15 2 Z" fill="#F7F3EA" />
          </g>
          <g transform={`translate(18 -6) scale(-1 ${openAmt.toFixed(3)})`}>
            <path d="M -16 -9 L -4 -2 L 8 -7 L 13 6 L -4 8 L -15 2 Z" fill="#F7F3EA" />
          </g>
        </g>
      </PaperCutoutGroup>
    );
  }

  // Menacing angular broad-shouldered matte paper-cut Venom bust (FLAGSHIP REBUILD)
  const tWave1 = Math.sin(frame * 0.065) * 14;
  const tWave2 = Math.cos(frame * 0.058 + 1.2) * 16;
  const eyeScale = clamp(openAmt, 0.06, 1.2);

  return (
    <PaperCutoutGroup rimWidth={2.0} rimColor="#F3EDE0" shadowDx={5} shadowDy={10}>
      <g
        transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)}) ${pop ? pop.transform : ""}`}
      >
        <defs>
          <linearGradient id={bodyGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3D2F52" />
            <stop offset="46%" stopColor="#22192E" />
            <stop offset="100%" stopColor="#181224" />
          </linearGradient>
        </defs>

        {/* Secondary angular tendrils flaring behind deltoids */}
        <path
          d={`M -215 95 C -265 40, ${(-285 + tWave1).toFixed(1)} -18, -252 -96 C -268 -36, -242 28, -195 72 Z`}
          fill="#22192E"
          stroke="#6E5A8E"
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        <path
          d={`M 215 95 C 265 40, ${(285 - tWave2).toFixed(1)} -18, 252 -96 C 268 -36, 242 28, 195 72 Z`}
          fill="#22192E"
          stroke="#6E5A8E"
          strokeWidth={2.2}
          strokeLinejoin="round"
        />

        {/* Broad hunched trapezius, angular deltoids, tapered chest & fierce cranium */}
        <path
          d="M -178 242 L -238 164 L -288 78 L -246 -22 L -162 -56 L -108 -108 L -82 -162 L -46 -196 L 0 -208 L 46 -196 L 82 -162 L 108 -108 L 162 -56 L 246 -22 L 288 78 L 238 164 L 178 242 L 72 268 L -72 268 Z"
          fill={`url(#${bodyGradId})`}
          stroke="#1B1424"
          strokeWidth={5.5}
          strokeLinejoin="round"
        />

        {/* Crisp 2-tone cel lighting: lit left slate-violet plane + cool lavender edge rim */}
        <path
          d="M -276 74 L -238 -18 L -158 -52 L -104 -104 L -78 -158 L -42 -192 L 0 -202 L -18 -148 L -64 -92 L -126 -38 L -208 26 L -226 154 L -172 232 Z"
          fill="#3D2F52"
          opacity={0.94}
        />
        <path
          d="M -242 -18 L -160 -52 L -104 -106 L -80 -158 L -42 -192"
          fill="none"
          stroke="#6E5A8E"
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.78}
        />
        <path
          d="M 160 -52 L 242 -18 L 280 74"
          fill="none"
          stroke="#564473"
          strokeWidth={3.5}
          strokeLinecap="round"
          opacity={0.5}
        />

        {/* Pectoral shadow bevel planes */}
        <path d="M -204 102 L -84 148 L -12 138" fill="none" stroke="#181224" strokeWidth={7} strokeLinecap="round" />
        <path d="M 204 102 L 84 148 L 12 138" fill="none" stroke="#181224" strokeWidth={7} strokeLinecap="round" />

        {/* Crisp ivory #F5F0E6 angular symbiote chest spider crest */}
        <g transform="translate(0 184)" fill="#F5F0E6" stroke="#1B1424" strokeWidth={2} strokeLinejoin="round">
          <polygon points="0,-32 14,-8 0,38 -14,-8" />
          <polygon points="0,-46 8,-28 0,-18 -8,-28" />
          {/* 4 sweeping sharp angular leg pairs */}
          <path d="M -12,-14 L -68,-44 L -118,-78 L -104,-48 L -58,-22 L -12,-2 Z" />
          <path d="M 12,-14 L 68,-44 L 118,-78 L 104,-48 L 58,-22 L 12,-2 Z" />
          <path d="M -14,-2 L -86,-22 L -142,-36 L -126,-8 L -76,-4 L -12,8 Z" />
          <path d="M 14,-2 L 86,-22 L 142,-36 L 126,-8 L 76,-4 L 12,8 Z" />
          <path d="M -12,8 L -72,18 L -114,50 L -94,28 L -56,16 L -10,18 Z" />
          <path d="M 12,8 L 72,18 L 114,50 L 94,28 L 56,16 L 10,18 Z" />
          <path d="M -8,18 L -48,46 L -64,78 L -40,56 L -20,36 L -4,26 Z" />
          <path d="M 8,18 L 48,46 L 64,78 L 40,56 L 20,36 L 4,26 Z" />
        </g>

        {/* BIG bold glowing sweeping asymmetrical jagged ivory symbiote eyes! */}
        <g transform={`translate(-66 -116) scale(1.24 ${(eyeScale * 1.24).toFixed(3)})`}>
          <path
            d="M -92 -66 L -50 -34 L -32 -52 L 16 -14 L 46 28 L 8 36 L -26 16 L -44 26 L -70 -14 Z"
            fill="#FAF6EE"
            stroke="#1B1424"
            strokeWidth={6}
            strokeLinejoin="round"
          />
        </g>
        <g transform={`translate(66 -116) scale(-1.24 ${(eyeScale * 1.24).toFixed(3)})`}>
          <path
            d="M -88 -62 L -48 -32 L -30 -48 L 18 -12 L 44 26 L 8 34 L -24 14 L -42 24 L -66 -12 Z"
            fill="#FAF6EE"
            stroke="#1B1424"
            strokeWidth={6}
            strokeLinejoin="round"
          />
        </g>

        {/* Wide snarling U-shaped jaw + deep burgundy-plum cavity + irregular ivory fangs + curling crimson tongue */}
        <g transform="translate(0 -14)">
          <path
            d="M -104 -18 Q -48 -38 0 -30 Q 48 -38 104 -18 Q 88 76 0 92 Q -88 76 -104 -18 Z"
            fill="#3B1224"
            stroke="#1B1424"
            strokeWidth={5.2}
            strokeLinejoin="round"
          />
          {/* Layered irregular sharp upper fangs */}
          <path
            d="M -92 -18 L -80 18 L -66 -18 L -52 24 L -36 -20 L -20 18 L -4 -22 L 14 20 L 30 -20 L 46 26 L 62 -18 L 78 16 L 92 -18 Z"
            fill="#F7F3EA"
            stroke="#1B1424"
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          {/* Layered irregular lower fangs */}
          <path
            d="M -82 44 L -68 14 L -50 56 L -34 22 L -14 60 L 4 24 L 22 60 L 40 20 L 58 54 L 74 18 L 84 42 Q 0 82 -82 44 Z"
            fill="#EAE2D2"
            stroke="#1B1424"
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          {/* Curving muted-crimson #A83E4B tongue curling slightly out of one side */}
          <path
            d="M -18 50 Q 12 34 42 52 Q 82 68 96 106 Q 68 100 44 82 Q 16 66 -18 70 Z"
            fill="#A83E4B"
            stroke="#1B1424"
            strokeWidth={3.8}
            strokeLinejoin="round"
          />
          <path
            d="M 16 54 Q 48 64 78 90"
            fill="none"
            stroke="#7A2633"
            strokeWidth={3}
            strokeLinecap="round"
          />
          {/* Clean jaw rim re-stroke */}
          <path
            d="M -104 -18 Q -48 -38 0 -30 Q 48 -38 104 -18 Q 88 76 0 92 Q -88 76 -104 -18 Z"
            fill="none"
            stroke="#1B1424"
            strokeWidth={5.2}
            strokeLinejoin="round"
          />
        </g>
      </g>
    </PaperCutoutGroup>
  );
};

/* ============================================================================
 * 5B. DETAILED PASTEL EARTH GLOBES & TAPERED S-CURVED SYMBIOTE TENDRILS
 * ============================================================================ */

export interface DetailedPastelGlobeProps {
  cx: number;
  cy: number;
  radius: number;
  oceanColor: string;
  landColor: string;
  ringColor?: string;
  seed?: number;
}

export const DetailedPastelGlobe: React.FC<DetailedPastelGlobeProps> = ({
  cx,
  cy,
  radius,
  oceanColor,
  landColor,
  ringColor = "#E5CFA3",
  seed = 1,
}) => {
  const uid = sanitizeSvgId(useId());
  const clipId = `gl-cl-${uid}`;
  const shadeId = `gl-sh-${uid}`;
  const r = radius;
  const flip = seed % 2 === 0 ? -1 : 1;

  return (
    <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)})`}>
      <defs>
        <clipPath id={clipId}>
          <circle cx={0} cy={0} r={r} />
        </clipPath>
        <radialGradient id={shadeId} cx="34%" cy="30%" r="74%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.22} />
          <stop offset="62%" stopColor="#000000" stopOpacity={0} />
          <stop offset="100%" stopColor="#141020" stopOpacity={0.44} />
        </radialGradient>
      </defs>

      {/* Back half of tilted elliptical orbital ring */}
      <path
        d={`M ${(-r * 1.48).toFixed(1)} 0 A ${(r * 1.48).toFixed(1)} ${(r * 0.34).toFixed(1)} 0 0 1 ${(r * 1.48).toFixed(1)} 0`}
        transform={`rotate(${(flip * 18).toFixed(0)})`}
        fill="none"
        stroke={ringColor}
        strokeWidth={4}
        opacity={0.48}
      />

      {/* Base ocean sphere */}
      <circle cx={0} cy={0} r={r} fill={oceanColor} stroke={WARM_INK} strokeWidth={4.2} />

      {/* Clipped continent silhouettes, cream cloud wisps & soft inner shading */}
      <g clipPath={`url(#${clipId})`}>
        <path
          d={`M ${(-r * 0.72 * flip).toFixed(1)} ${(-r * 0.45).toFixed(1)} Q ${(-r * 0.2 * flip).toFixed(1)} ${(-r * 0.65).toFixed(1)} ${(r * 0.25 * flip).toFixed(1)} ${(-r * 0.22).toFixed(1)} Q ${(r * 0.08 * flip).toFixed(1)} ${(r * 0.14).toFixed(1)} ${(-r * 0.38 * flip).toFixed(1)} ${(r * 0.26).toFixed(1)} Q ${(-r * 0.78 * flip).toFixed(1)} ${(r * 0.05).toFixed(1)} ${(-r * 0.72 * flip).toFixed(1)} ${(-r * 0.45).toFixed(1)} Z`}
          fill={landColor}
        />
        <path
          d={`M ${(r * 0.28 * flip).toFixed(1)} ${(r * 0.16).toFixed(1)} Q ${(r * 0.72 * flip).toFixed(1)} ${(r * 0.02).toFixed(1)} ${(r * 0.85 * flip).toFixed(1)} ${(r * 0.48).toFixed(1)} Q ${(r * 0.4 * flip).toFixed(1)} ${(r * 0.78).toFixed(1)} ${(r * 0.12 * flip).toFixed(1)} ${(r * 0.45).toFixed(1)} Z`}
          fill={landColor}
          opacity={0.88}
        />
        {/* Soft cream cloud wisps */}
        <path
          d={`M ${(-r * 0.85).toFixed(1)} ${(-r * 0.08).toFixed(1)} Q ${(-r * 0.2).toFixed(1)} ${(-r * 0.22).toFixed(1)} ${(r * 0.42).toFixed(1)} ${(-r * 0.04).toFixed(1)}`}
          fill="none"
          stroke="#FAF6EE"
          strokeWidth={5.5}
          strokeLinecap="round"
          opacity={0.56}
        />
        <path
          d={`M ${(-r * 0.25).toFixed(1)} ${(r * 0.48).toFixed(1)} Q ${(r * 0.22).toFixed(1)} ${(r * 0.36).toFixed(1)} ${(r * 0.72).toFixed(1)} ${(r * 0.52).toFixed(1)}`}
          fill="none"
          stroke="#FAF6EE"
          strokeWidth={4.2}
          strokeLinecap="round"
          opacity={0.44}
        />
        <circle cx={0} cy={0} r={r} fill={`url(#${shadeId})`} />
      </g>

      {/* Outer crisp ring stroke + front half of tilted orbital ring */}
      <circle cx={0} cy={0} r={r} fill="none" stroke={WARM_INK} strokeWidth={4} />
      <path
        d={`M ${(-r * 1.48).toFixed(1)} 0 A ${(r * 1.48).toFixed(1)} ${(r * 0.34).toFixed(1)} 0 0 0 ${(r * 1.48).toFixed(1)} 0`}
        transform={`rotate(${(flip * 18).toFixed(0)})`}
        fill="none"
        stroke={ringColor}
        strokeWidth={4.2}
        opacity={0.78}
      />
    </g>
  );
};

/** Tapered organic S-curved cubic-bezier symbiote tendril with lavender highlight ribbon. */
export const SymbioteTaperedTendril: React.FC<{
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  baseWidth?: number;
  sway?: number;
}> = ({ startX, startY, endX, endY, baseWidth = 30, sway = 0 }) => {
  const dx = endX - startX;
  const dy = endY - startY;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;

  const c1x = lerp(startX, endX, 0.32) + nx * (46 + sway);
  const c1y = lerp(startY, endY, 0.25) + ny * (46 + sway);
  const c2x = lerp(startX, endX, 0.68) - nx * (38 - sway * 0.7);
  const c2y = lerp(startY, endY, 0.78) - ny * (38 - sway * 0.7);

  const hb = baseWidth * 0.5;
  const ht = 4.5;
  const polyD = [
    `M ${(startX + nx * hb).toFixed(1)} ${(startY + ny * hb).toFixed(1)}`,
    `C ${(c1x + nx * hb * 0.7).toFixed(1)} ${(c1y + ny * hb * 0.7).toFixed(1)}, ${(c2x + nx * ht * 2.2).toFixed(1)} ${(c2y + ny * ht * 2.2).toFixed(1)}, ${(endX + nx * ht).toFixed(1)} ${(endY + ny * ht).toFixed(1)}`,
    `Q ${(endX + dx * 0.04).toFixed(1)} ${(endY + dy * 0.04).toFixed(1)}, ${(endX - nx * ht).toFixed(1)} ${(endY - ny * ht).toFixed(1)}`,
    `C ${(c2x - nx * ht * 1.8).toFixed(1)} ${(c2y - ny * ht * 1.8).toFixed(1)}, ${(c1x - nx * hb * 0.65).toFixed(1)} ${(c1y - ny * hb * 0.65).toFixed(1)}, ${(startX - nx * hb).toFixed(1)} ${(startY - ny * hb).toFixed(1)}`,
    "Z",
  ].join(" ");

  return (
    <g>
      <path d={polyD} fill="#22192E" stroke="#181224" strokeWidth={3.2} strokeLinejoin="round" />
      <path
        d={`M ${(startX + nx * hb * 0.45).toFixed(1)} ${(startY + ny * hb * 0.45).toFixed(1)} C ${(c1x + nx * hb * 0.35).toFixed(1)} ${(c1y + ny * hb * 0.35).toFixed(1)}, ${(c2x + nx * ht).toFixed(1)} ${(c2y + ny * ht).toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`}
        fill="none"
        stroke="#6E5A8E"
        strokeWidth={3.8}
        strokeLinecap="round"
        opacity={0.72}
      />
    </g>
  );
};

/* ============================================================================
 * 6. CHESSBOARD DIORAMA PROPS & MEMORY ILLUSTRATIONS
 * ============================================================================ */

/** Computes exact world-space center `(x, y)` of any square on `TiltedChessboard`. */
export const getChessTileCenter = (
  boardX: number,
  boardY: number,
  scale = 1,
  row = 4,
  col = 0,
  cols = 6,
  rows = 5
): { x: number; y: number } => {
  const topW = 540;
  const botW = 920;
  const boardH = 440;
  const topY = -boardH * 0.5;
  const rowT = (row + 0.5) / rows;
  const colT = (col + 0.5) / cols;
  const perspT = Math.pow(rowT, 1.18);
  const wAtRow = lerp(topW, botW, perspT);
  return {
    x: Number((boardX + lerp(-wAtRow * 0.5, wAtRow * 0.5, colT) * scale).toFixed(1)),
    y: Number((boardY + lerp(topY, boardH * 0.5, perspT) * scale).toFixed(1)),
  };
};

export interface TiltedChessboardProps {
  x?: number;
  y?: number;
  scale?: number;
  cols?: number;
  rows?: number;
  highlightCornerSquare?: boolean;
  highlightTile?: { row: number; col: number };
  pulse?: number;
}

export const TiltedChessboard: React.FC<TiltedChessboardProps> = ({
  x = 540,
  y = 1120,
  scale = 1,
  cols = 6,
  rows = 5,
  highlightCornerSquare = false,
  highlightTile,
  pulse = 0,
}) => {
  const topW = 540;
  const botW = 920;
  const boardH = 440;
  const topY = -boardH * 0.5;

  const project = (colT: number, rowT: number) => {
    const perspT = Math.pow(rowT, 1.18);
    const wAtRow = lerp(topW, botW, perspT);
    return {
      px: lerp(-wAtRow * 0.5, wAtRow * 0.5, colT),
      py: lerp(topY, boardH * 0.5, perspT),
    };
  };

  const targetRow = highlightTile?.row ?? rows - 1;
  const targetCol = highlightTile?.col ?? 0;

  const tiles: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const p0 = project(c / cols, r / rows);
      const p1 = project((c + 1) / cols, r / rows);
      const p2 = project((c + 1) / cols, (r + 1) / rows);
      const p3 = project(c / cols, (r + 1) / rows);
      // Inverted parity so bottom-left corner (row=4, col=0) is ALWAYS a rich glossy BLACK square!
      const isDark = (r + c) % 2 === 0;
      const isHighlight = highlightCornerSquare && r === targetRow && c === targetCol;
      const fill = isDark ? "#2C2826" : "#E7DFCA";

      tiles.push(
        <g key={`tile-${r}-${c}`}>
          <polygon
            points={`${p0.px.toFixed(1)},${p0.py.toFixed(1)} ${p1.px.toFixed(1)},${p1.py.toFixed(1)} ${p2.px.toFixed(1)},${p2.py.toFixed(1)} ${p3.px.toFixed(1)},${p3.py.toFixed(1)}`}
            fill={fill}
            stroke={isDark ? "#1C1816" : "#CFC4AB"}
            strokeWidth={1.6}
          />
          {isHighlight ? (
            <polygon
              points={`${p0.px.toFixed(1)},${p0.py.toFixed(1)} ${p1.px.toFixed(1)},${p1.py.toFixed(1)} ${p2.px.toFixed(1)},${p2.py.toFixed(1)} ${p3.px.toFixed(1)},${p3.py.toFixed(1)}`}
              fill="#D9B35F"
              opacity={0.18 + pulse * 0.14}
              stroke="#E5B94C"
              strokeWidth={4.5}
            />
          ) : null}
        </g>
      );
    }
  }

  const tl = project(0, 0);
  const tr = project(1, 0);
  const br = project(1, 1);
  const bl = project(0, 1);

  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      {/* Table drop shadow */}
      <polygon
        points={`${bl.px - 28},${bl.py + 58} ${br.px + 28},${br.py + 58} ${br.px + 42},${br.py + 90} ${bl.px - 42},${bl.py + 90}`}
        fill="#15140F"
        opacity={0.4}
      />
      {/* Walnut beveled wooden side edge */}
      <polygon
        points={`${bl.px - 26},${bl.py + 12} ${br.px + 26},${br.py + 12} ${br.px + 26},${br.py + 58} ${bl.px - 26},${bl.py + 58}`}
        fill="#4A3426"
        stroke={WARM_INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {/* Brass corner rivets on front bevel */}
      <circle cx={bl.px + 10} cy={bl.py + 35} r={5} fill="#CFA656" stroke={WARM_INK} strokeWidth={1.8} />
      <circle cx={br.px - 10} cy={br.py + 35} r={5} fill="#CFA656" stroke={WARM_INK} strokeWidth={1.8} />
      {/* Board top wooden bezel */}
      <polygon
        points={`${tl.px - 18},${tl.py - 12} ${tr.px + 18},${tr.py - 12} ${br.px + 26},${br.py + 12} ${bl.px - 26},${bl.py + 12}`}
        fill="#694B38"
        stroke={WARM_INK}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      {tiles}
    </g>
  );
};

export interface HeroChessPieceProps {
  kind: "king_doom" | "thor" | "loki" | "cap" | "strange" | "pawn" | "rook";
  x: number;
  y: number;
  scale?: number;
  tone?: "cream" | "ebony";
  rotateDeg?: number;
  frame?: number;
  shocked?: boolean;
  shockFrame?: number;
  crownCracked?: boolean;
}

export const HeroChessPiece: React.FC<HeroChessPieceProps> = ({
  kind,
  x,
  y,
  scale = 1,
  tone = "cream",
  rotateDeg = 0,
  frame = 0,
  shocked = false,
  shockFrame,
  crownCracked = false,
}) => {
  const baseFill = tone === "ebony" ? "#3A3634" : "#EAE2CE";
  const baseHi = tone === "ebony" ? "#5A5450" : "#F7F2E4";

  const renderTop = (): React.ReactNode => {
    switch (kind) {
      case "king_doom":
        return (
          <g transform="translate(0 -92) scale(0.86)">
            {/* Crown finials above Doom hood (+ optional jagged crack & tilted shard on impact!) */}
            <path
              d={
                crownCracked
                  ? "M -36 -112 L -28 -142 L -10 -122 L 0 -150 L 7 -134 L 18 -124 L 36 -112 Z"
                  : "M -36 -112 L -28 -142 L -10 -122 L 0 -150 L 10 -122 L 28 -142 L 36 -112 Z"
              }
              fill="#CFA656"
              stroke={WARM_INK}
              strokeWidth={3.6}
              strokeLinejoin="round"
            />
            {crownCracked ? (
              <>
                {/* Splintered tilted crown shard flying free on topple impact */}
                <g transform="translate(26 -146) rotate(28)">
                  <polygon
                    points="-12,24 -4,-16 14,16"
                    fill="#E5C068"
                    stroke={WARM_INK}
                    strokeWidth={3}
                    strokeLinejoin="round"
                  />
                </g>
                {/* Jagged crack lines across brow of crown */}
                <path
                  d="M -18 -128 L -10 -116 L -15 -106 M 4 -144 L -2 -128 L 8 -116"
                  fill="none"
                  stroke={WARM_INK}
                  strokeWidth={2.8}
                  strokeLinecap="round"
                />
              </>
            ) : null}
            <DoctorDoomPaperPuppet
              bustOnly
              frame={frame}
              expression={shocked ? "shocked_o" : "scheming"}
              expressionChangeFrame={shockFrame}
              enableCutout={false}
            />
          </g>
        );
      case "thor":
        return (
          <g transform="translate(0 -76)">
            <path d="M -28 -20 L 28 -20 L 34 38 L -34 38 Z" fill="#A6463D" stroke={WARM_INK} strokeWidth={3.4} />
            <rect x={-22} y={-20} width={44} height={54} rx={8} fill="#4E5866" stroke={WARM_INK} strokeWidth={3.2} />
            <circle cx={0} cy={-44} r={24} fill="#E7BC9B" stroke={WARM_INK} strokeWidth={3.2} />
            <path d="M -26 -46 Q 0 -76 26 -46 L 28 -28 L 16 -40 L -16 -40 L -28 -28 Z" fill="#DFC07A" stroke={WARM_INK} strokeWidth={2.8} />
            <circle cx={-8} cy={-44} r={3.2} fill={WARM_INK} />
            <circle cx={8} cy={-44} r={3.2} fill={WARM_INK} />
            <path d="M -10 -34 Q 0 -30 10 -34" stroke={WARM_INK} strokeWidth={2.8} fill="none" />
          </g>
        );
      case "loki":
        return (
          <g transform="translate(0 -76)">
            <path d="M -24 -18 L 24 -18 L 28 38 L -28 38 Z" fill="#466B54" stroke={WARM_INK} strokeWidth={3.2} />
            <circle cx={0} cy={-44} r={22} fill="#E7BC9B" stroke={WARM_INK} strokeWidth={3.2} />
            {/* Iconic curved gold horns */}
            <path d="M -20 -58 Q -38 -90 -18 -108 Q -18 -82 -8 -62 Z" fill="#CFA656" stroke={WARM_INK} strokeWidth={3} />
            <path d="M 20 -58 Q 38 -90 18 -108 Q 18 -82 8 -62 Z" fill="#CFA656" stroke={WARM_INK} strokeWidth={3} />
            <circle cx={-7} cy={-43} r={3} fill={WARM_INK} />
            <circle cx={7} cy={-43} r={3} fill={WARM_INK} />
          </g>
        );
      case "cap":
        return (
          <g transform="translate(0 -76)">
            <rect x={-22} y={-20} width={44} height={56} rx={8} fill="#4B6D91" stroke={WARM_INK} strokeWidth={3.2} />
            <circle cx={0} cy={-44} r={23} fill="#E9BA9A" stroke={WARM_INK} strokeWidth={3.2} />
            <path d="M -24 -46 Q 0 -76 24 -46 Z" fill="#4B6D91" stroke={WARM_INK} strokeWidth={3} />
            <circle cx={22} cy={14} r={18} fill="#B84D44" stroke={WARM_INK} strokeWidth={3} />
            <circle cx={22} cy={14} r={10} fill="#F3EDE0" />
            <circle cx={22} cy={14} r={5} fill="#4B6D91" />
          </g>
        );
      case "strange":
        return (
          <g transform="translate(0 -76)">
            <path d="M -26 -28 L 26 -28 L 32 38 L -32 38 Z" fill="#AE4D44" stroke={WARM_INK} strokeWidth={3.2} />
            <rect x={-18} y={-18} width={36} height={52} rx={6} fill="#3D6A74" stroke={WARM_INK} strokeWidth={3} />
            <circle cx={0} cy={-44} r={22} fill="#E6B99A" stroke={WARM_INK} strokeWidth={3.2} />
            <path d="M -23 -48 Q 0 -72 23 -48 Z" fill="#2B2732" />
            <circle cx={-7} cy={-44} r={3} fill={WARM_INK} />
            <circle cx={7} cy={-44} r={3} fill={WARM_INK} />
          </g>
        );
      case "rook":
        return (
          <g transform="translate(0 -84)">
            <path
              d="M -24 44 L -20 -18 L -30 -24 L -30 -44 L -16 -44 L -16 -32 L -6 -32 L -6 -44 L 6 -44 L 6 -32 L 16 -32 L 16 -44 L 30 -44 L 30 -24 L 20 -18 L 24 44 Z"
              fill={baseFill}
              stroke={WARM_INK}
              strokeWidth={3.8}
              strokeLinejoin="round"
            />
            <rect x={-10} y={-14} width={9} height={52} fill={baseHi} opacity={0.55} />
          </g>
        );
      case "pawn":
      default:
        return (
          <g transform="translate(0 -70)">
            <path d="M -18 30 L -10 -12 L 10 -12 L 18 30 Z" fill={baseFill} stroke={WARM_INK} strokeWidth={3.5} />
            <circle cx={0} cy={-26} r={19} fill={baseFill} stroke={WARM_INK} strokeWidth={3.5} />
            <circle cx={-6} cy={-32} r={6} fill={baseHi} opacity={0.6} />
          </g>
        );
    }
  };

  return (
    <PaperCutoutGroup rimWidth={1.6} rimColor="#F3EDE0" shadowDx={3} shadowDy={6}>
      <g
        transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rotateDeg.toFixed(2)}) scale(${scale.toFixed(3)})`}
      >
        <ellipse cx={0} cy={6} rx={42} ry={13} fill="#161410" opacity={0.34} />
        {/* Turned pedestal */}
        <path
          d="M -38 0 Q -42 -18 -24 -26 L -22 -42 L 22 -42 L 24 -26 Q 42 -18 38 0 Q 0 12 -38 0 Z"
          fill={baseFill}
          stroke={WARM_INK}
          strokeWidth={3.8}
          strokeLinejoin="round"
        />
        <ellipse cx={0} cy={-42} rx={26} ry={8} fill={baseHi} stroke={WARM_INK} strokeWidth={3} />
        {renderTop()}
      </g>
    </PaperCutoutGroup>
  );
};

export interface TinyCornerSpiderProps {
  x?: number;
  y?: number;
  scale?: number;
  frame?: number;
  silkDropLen?: number;
  rotateDeg?: number;
}

export const TinyCornerSpider: React.FC<TinyCornerSpiderProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  frame = 0,
  silkDropLen = 0,
  rotateDeg = 0,
}) => {
  const wiggle = Math.sin(frame * 0.24) * 4.5;
  const blink = isBlinking(frame, 77);

  return (
    <PaperCutoutGroup rimWidth={1.6} rimColor="#F7F2E7" shadowDx={2} shadowDy={4}>
      <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rotateDeg.toFixed(1)}) scale(${scale.toFixed(3)})`}>
        {silkDropLen > 0 ? (
          <line
            x1={0}
            y1={-silkDropLen}
            x2={0}
            y2={-22}
            stroke="#FAF6EE"
            strokeWidth={3.2}
            strokeLinecap="round"
          />
        ) : null}

        {/* 8 cute jointed legs */}
        <g fill="none" stroke="#241E22" strokeWidth={5.2} strokeLinecap="round" strokeLinejoin="round">
          {/* Left 4 */}
          <path d={`M -14 -8 L -34 ${(-26 + wiggle).toFixed(1)} L -44 ${(-4 + wiggle * 0.5).toFixed(1)}`} />
          <path d={`M -16 -1 L -38 ${(-6 - wiggle * 0.6).toFixed(1)} L -48 ${(18 - wiggle * 0.3).toFixed(1)}`} />
          <path d={`M -15 8 L -36 ${(16 + wiggle * 0.5).toFixed(1)} L -42 ${(38 + wiggle * 0.4).toFixed(1)}`} />
          <path d={`M -11 16 L -24 ${(34 - wiggle * 0.4).toFixed(1)} L -22 ${(52).toFixed(1)}`} />
          {/* Right 4 */}
          <path d={`M 14 -8 L 34 ${(-26 - wiggle).toFixed(1)} L 44 ${(-4 - wiggle * 0.5).toFixed(1)}`} />
          <path d={`M 16 -1 L 38 ${(-6 + wiggle * 0.6).toFixed(1)} L 48 ${(18 + wiggle * 0.3).toFixed(1)}`} />
          <path d={`M 15 8 L 36 ${(16 - wiggle * 0.5).toFixed(1)} L 42 ${(38 - wiggle * 0.4).toFixed(1)}`} />
          <path d={`M 11 16 L 24 ${(34 + wiggle * 0.4).toFixed(1)} L 22 ${(52).toFixed(1)}`} />
        </g>

        {/* Abdomen & crimson hourglass mark */}
        <ellipse cx={0} cy={14} rx={21} ry={24} fill="#B84A42" stroke={WARM_INK} strokeWidth={3.8} />
        <ellipse cx={-6} cy={6} rx={7} ry={9} fill="#D46E64" opacity={0.55} />
        <path d="M -5 10 L 5 10 L 0 18 L 5 26 L -5 26 L 0 18 Z" fill="#2A2024" opacity={0.72} />

        {/* Cute cephalothorax head */}
        <circle cx={0} cy={-14} r={16} fill="#2A2226" stroke={WARM_INK} strokeWidth={3.6} />
        {/* Big adorable white cartoon eyes */}
        <ellipse cx={-6.5} cy={-16} rx={5.2} ry={blink ? 1 : 6.2} fill="#FAF6EE" />
        <ellipse cx={6.5} cy={-16} rx={5.2} ry={blink ? 1 : 6.2} fill="#FAF6EE" />
        {!blink ? (
          <>
            <circle cx={-6} cy={-15.5} r={2.6} fill={WARM_INK} />
            <circle cx={7} cy={-15.5} r={2.6} fill={WARM_INK} />
            <circle cx={-5} cy={-17.2} r={1.0} fill="#FFFFFF" />
            <circle cx={8} cy={-17.2} r={1.0} fill="#FFFFFF" />
          </>
        ) : null}
      </g>
    </PaperCutoutGroup>
  );
};

/* ============================================================================
 * 7. OPEN CHESS GUIDE BOOK (OVERHEAD PARCHMENT SPREAD)
 * ============================================================================ */

export const OpenChessGuideBook: React.FC<{ x?: number; y?: number; scale?: number }> = ({
  x = 540,
  y = 860,
  scale = 1,
}) => {
  const uid = sanitizeSvgId(useId());
  const creaseGradId = `ocg-cr-${uid}`;

  const renderMiniGrid = (gx: number, gy: number, seed: number) => {
    const cells: React.ReactNode[] = [];
    const s = 34;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        cells.push(
          <rect
            key={`mc-${seed}-${r}-${c}`}
            x={gx + c * s}
            y={gy + r * s}
            width={s}
            height={s}
            fill={(r + c) % 2 === 1 ? "#C2AE86" : "#F3EBDA"}
            stroke="#8B7455"
            strokeWidth={1.2}
          />
        );
      }
    }
    return (
      <g>
        <rect x={gx - 5} y={gy - 5} width={s * 4 + 10} height={s * 4 + 10} fill="#9A815E" rx={4} />
        {cells}
        {/* Tiny pawn & rook glyphs */}
        <circle cx={gx + s * ((seed % 3) + 0.5)} cy={gy + s * 1.5} r={9} fill="#362C24" />
        <rect
          x={gx + s * (((seed + 2) % 3) + 0.25)}
          y={gy + s * 2.25}
          width={17}
          height={18}
          rx={3}
          fill="#EAE1C9"
          stroke="#362C24"
          strokeWidth={2}
        />
      </g>
    );
  };

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <defs>
        <linearGradient id={creaseGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6D573B" stopOpacity={0} />
          <stop offset="50%" stopColor="#5C4830" stopOpacity={0.34} />
          <stop offset="100%" stopColor="#6D573B" stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* Book shadow & hard cover rim */}
      <rect x={-446} y={-356} width={892} height={734} rx={18} fill="#241912" opacity={0.42} />
      <rect x={-434} y={-368} width={868} height={720} rx={14} fill="#5C402D" stroke={WARM_INK} strokeWidth={4} />
      {/* Layered cream page stack */}
      <rect x={-416} y={-352} width={832} height={684} rx={8} fill="#D9CCB0" stroke="#9B8866" strokeWidth={2} />
      <rect x={-408} y={-346} width={816} height={668} rx={6} fill="#EAE1C9" />
      {/* Gutter crease */}
      <rect x={-44} y={-346} width={88} height={668} fill={`url(#${creaseGradId})`} />
      <line x1={0} y1={-346} x2={0} y2={322} stroke="#8B7455" strokeWidth={2.5} opacity={0.65} />

      {/* Title header */}
      <text
        x={-206}
        y={-278}
        textAnchor="middle"
        fontFamily="ArchivoBlack, Montserrat, sans-serif"
        fontSize={36}
        fontWeight={900}
        letterSpacing="0.06em"
        fill="#3A2D22"
      >
        CHESS
      </text>
      <text
        x={206}
        y={-278}
        textAnchor="middle"
        fontFamily="ArchivoBlack, Montserrat, sans-serif"
        fontSize={36}
        fontWeight={900}
        letterSpacing="0.06em"
        fill="#3A2D22"
      >
        GUIDE
      </text>

      {/* Faux rule lines */}
      <g stroke="#B8A684" strokeWidth={4} strokeLinecap="round">
        <line x1={-340} y1={-246} x2={-72} y2={-246} />
        <line x1={72} y1={-246} x2={340} y2={-246} />
        <line x1={-340} y1={-28} x2={-110} y2={-28} />
        <line x1={-340} y1={-4} x2={-90} y2={-4} />
        <line x1={74} y1={-28} x2={326} y2={-28} />
        <line x1={74} y1={-4} x2={290} y2={-4} />
        <line x1={-340} y1={242} x2={-90} y2={242} />
        <line x1={74} y1={242} x2={330} y2={242} />
      </g>

      {/* 4 miniature chess diagrams */}
      {renderMiniGrid(-290, -214, 1)}
      {renderMiniGrid(124, -214, 2)}
      {renderMiniGrid(-290, 44, 3)}
      {renderMiniGrid(124, 44, 4)}
    </g>
  );
};

/* ============================================================================
 * 8. MEMORY SCRAP ILLUSTRATIONS (USED INSIDE TornPaperMemoryCard)
 * ============================================================================ */

export type MemoryScrapKind =
  | "mj_ned"
  | "friends_house"
  | "beach_trip"
  | "spidey_swing"
  | "strange_spell"
  | "family";

export const MemoryScrapArt: React.FC<{
  kind: MemoryScrapKind;
  width?: number;
  height?: number;
  /** `0` = vibrant full color, `1` = washed desaturated erased monochrome */
  desaturate?: number;
}> = ({ kind, width = 200, height = 140, desaturate = 0 }) => {
  const hw = width * 0.5;
  const hh = height * 0.5;
  const washOp = clamp(desaturate, 0, 1);

  const renderArt = (): React.ReactNode => {
    switch (kind) {
      case "mj_ned":
        return (
          <g>
            <rect x={-hw} y={-hh} width={width} height={height} fill="#8FA8B8" />
            <rect x={-hw} y={hh * 0.36} width={width} height={hh} fill="#7B8D6A" />
            {/* MJ */}
            <circle cx={-36} cy={-8} r={22} fill="#C68E68" stroke={WARM_INK} strokeWidth={2.8} />
            <path d="M -58 -10 Q -52 -42 -22 -32 L -14 -4 Z" fill="#3D261C" />
            <rect x={-56} y={14} width={40} height={46} rx={10} fill="#B84A42" stroke={WARM_INK} strokeWidth={2.6} />
            {/* Ned */}
            <circle cx={34} cy={-4} r={23} fill="#D8A77E" stroke={WARM_INK} strokeWidth={2.8} />
            <path d="M 12 -14 Q 34 -38 56 -14 Z" fill="#2A201E" />
            <rect x={10} y={18} width={48} height={46} rx={10} fill="#DFAC68" stroke={WARM_INK} strokeWidth={2.6} />
            {/* Smiles */}
            <path d="M -42 -2 Q -36 4 -30 -2 M 27 2 Q 34 8 41 2" stroke={WARM_INK} strokeWidth={2.4} fill="none" />
          </g>
        );
      case "friends_house":
        return (
          <g>
            <rect x={-hw} y={-hh} width={width} height={height} fill="#8EB6B8" />
            <rect x={-hw} y={hh * 0.32} width={width} height={hh} fill="#7FA16F" />
            <rect x={-48} y={-10} width={96} height={62} fill="#EFE2C4" stroke={WARM_INK} strokeWidth={2.6} />
            <polygon points="-60,-10 0,-52 60,-10" fill="#B85D4B" stroke={WARM_INK} strokeWidth={2.8} />
            <rect x={-12} y={20} width={24} height={32} fill="#7A5638" />
            <circle cx={58} cy={-38} r={16} fill="#E5B94C" />
          </g>
        );
      case "beach_trip":
        return (
          <g>
            <rect x={-hw} y={-hh} width={width} height={height} fill="#DDA27E" />
            <rect x={-hw} y={0} width={width} height={hh * 0.45} fill="#5E9AA0" />
            <rect x={-hw} y={hh * 0.42} width={width} height={hh} fill="#DFC79A" />
            <circle cx={26} cy={-24} r={20} fill="#F5DF9A" />
            <path d="M -60 44 L -38 -18 L -18 -18 L 0 44" stroke="#B85D4B" strokeWidth={5} fill="none" />
          </g>
        );
      case "spidey_swing":
        return (
          <g>
            <rect x={-hw} y={-hh} width={width} height={height} fill="#5E7394" />
            <rect x={-86} y={-20} width={34} height={90} fill="#39415D" />
            <rect x={54} y={-34} width={36} height={106} fill="#39415D" />
            <line x1={-60} y1={-60} x2={8} y2={-4} stroke="#FAF6EE" strokeWidth={3} />
            <circle cx={8} cy={-6} r={16} fill="#B84A42" stroke={WARM_INK} strokeWidth={2.6} />
            <ellipse cx={4} cy={-8} rx={4.5} ry={3} fill="#FAF6EE" />
            <ellipse cx={14} cy={-8} rx={4.5} ry={3} fill="#FAF6EE" />
            <rect x={-4} y={10} width={22} height={32} rx={8} fill="#446284" stroke={WARM_INK} strokeWidth={2.4} />
          </g>
        );
      case "strange_spell":
        return (
          <g>
            <rect x={-hw} y={-hh} width={width} height={height} fill="#393252" />
            <circle cx={0} cy={0} r={42} fill="none" stroke="#E5B94C" strokeWidth={4} />
            <rect x={-28} y={-28} width={56} height={56} fill="none" stroke="#F7E09B" strokeWidth={2.5} transform="rotate(45)" />
            <circle cx={0} cy={0} r={14} fill="#AE4D44" stroke="#E5B94C" strokeWidth={2.6} />
          </g>
        );
      case "family":
      default:
        return (
          <g>
            <rect x={-hw} y={-hh} width={width} height={height} fill="#9FB6A6" />
            <rect x={-hw} y={hh * 0.42} width={width} height={hh} fill="#6E8268" />
            <circle cx={-48} cy={-6} r={18} fill="#E4B898" stroke={WARM_INK} strokeWidth={2.4} />
            <circle cx={0} cy={-14} r={20} fill="#D8A77E" stroke={WARM_INK} strokeWidth={2.4} />
            <circle cx={48} cy={-6} r={18} fill="#E9C3A4" stroke={WARM_INK} strokeWidth={2.4} />
            <rect x={-64} y={14} width={32} height={46} rx={8} fill="#C86D63" stroke={WARM_INK} strokeWidth={2.4} />
            <rect x={-18} y={8} width={36} height={52} rx={8} fill="#4B6D91" stroke={WARM_INK} strokeWidth={2.4} />
            <rect x={32} y={14} width={32} height={46} rx={8} fill="#DFAC68" stroke={WARM_INK} strokeWidth={2.4} />
          </g>
        );
    }
  };

  return (
    <g>
      {renderArt()}
      {washOp > 0.01 ? (
        <rect
          x={-hw}
          y={-hh}
          width={width}
          height={height}
          fill="#7D7872"
          opacity={washOp * 0.78}
        />
      ) : null}
    </g>
  );
};

/* ============================================================================
 * 9. CINEMA AUDIENCE FOREGROUND ROW (1.25x parallax for cinema_to_bar)
 * ============================================================================ */

export const CinemaAudienceRow: React.FC<{ y?: number }> = ({ y = 1360 }) => {
  const seatXs = [-40, 150, 340, 530, 720, 910, 1100];
  const hairs = ["#2C1E26", "#5D3B2C", "#DFB36E", "#241921", "#7D4E3B", "#2F2633", "#4B3529"];

  return (
    <g transform={`translate(0 ${y})`}>
      {/* Back theater floor */}
      <rect x={-260} y={80} width={1600} height={680} fill="#1E131D" />
      {/* Back row seats & silhouettes */}
      {seatXs.map((sx, idx) => (
        <g key={`seat-back-${sx}`} transform={`translate(${sx} 0)`}>
          <rect x={-72} y={0} width={144} height={190} rx={26} fill="#5C2D36" stroke={WARM_INK} strokeWidth={4} />
          {/* Head & shoulders */}
          <ellipse cx={0} cy={-44} rx={58} ry={34} fill="#3E3242" />
          <circle cx={0} cy={-74} r={34} fill={hairs[idx]} stroke={WARM_INK} strokeWidth={3.5} />
        </g>
      ))}
      {/* Front row larger seats */}
      {[-120, 90, 300, 510, 720, 930, 1140].map((sx, idx) => (
        <g key={`seat-front-${sx}`} transform={`translate(${sx} 170)`}>
          <rect x={-86} y={0} width={172} height={240} rx={30} fill="#462028" stroke={WARM_INK} strokeWidth={4.5} />
          <circle cx={0} cy={-56} r={38} fill={hairs[(idx + 2) % hairs.length]} opacity={0.92} />
        </g>
      ))}
    </g>
  );
};
