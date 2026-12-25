import React, { useId } from "react";
import {
  PaperCutoutGroup,
  SplitPinJoint,
} from "./PaperCraftPrimitives";
import {
  ArticulatedGestureArm,
  type GestureType,
} from "./PuppetGestures";
import { type ResolvedActingState } from "./puppetActing";
import {
  ShadowEdgeEllipse,
  ShadowEdgePath,
  ShadowEdgeRect,
  WARM_INK,
  clamp,
} from "./puppetCraft";

/* ============================================================================
 * SecretWarsBurgerRigs.tsx — flat-vector-puppet-studio v2.3.0
 * Pure-code SVG articulated rigs for Asset A (SecretWarsBurgerVerticalShort):
 * - BurgerGodDoomRig (white/gold robe, silver mask, detachable crown, expressive eye slits)
 * - BurgerMilesRig (black/red suit, squinting mask eyes, pocket burger propGrip)
 * - BurgerPeterRig (red/blue classic Spider-Man, side-eye squint, facepalm tuck)
 * - BurgerOwenRig (wild hair, olive ragged tunic, starving puppy eyes -> cosmic glow)
 * - BurgerHostRig (Rover teal-slate studio blazer host for deadpan & Mid-CTA)
 * - FoilBurgerProp, JohnnySunProp, BenWallProp, PocketLintProp, MultiverseOrbCluster
 * Zero <Img>, zero Math.random(), zero CSS @keyframes, zero backdropFilter, zero Noir deps.
 * ============================================================================ */

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

function fullBodyTransform(acting: ResolvedActingState, footY = 308): string {
  return `translate(${acting.bodyShiftX.toFixed(1)}, ${(acting.hipBounceY + footY).toFixed(1)}) scale(${acting.squashX.toFixed(4)}, ${acting.squashY.toFixed(4)}) translate(0, ${-footY})`;
}

/* ============================================================================
 * CHESSBOARD-BENCHMARK SHARED HELPERS
 * - PaperCutRestingArm: DoomChessPuppets-grade tapered arm with mitten/fist/grip/point
 *   (strictly eliminates flat splayed 5-finger waving "jazz-hands"!)
 * - StorybookEyesPair: Clean upper/lower lid shaping, balanced pupils & thick tapered brows
 *   (strictly eliminates wide staring blank white-oval "bug-eyes"!)
 * ============================================================================ */

export type RestingHandPose = "mitten" | "fist" | "grip" | "point";

export interface PaperCutRestingArmProps {
  shoulder: { x: number; y: number };
  handTarget: { x: number; y: number };
  upperLen?: number;
  lowerLen?: number;
  bendDir?: 1 | -1;
  sleeveColor: string;
  sleeveHighlight: string;
  cuffColor?: string;
  handColor: string;
  handPose?: RestingHandPose;
  thickness?: number;
  showSplitPins?: boolean;
  pinVariant?: "brass" | "pewter" | "copper" | "ivory";
  inkColor?: string;
  forearmTint?: string;
  heldProp?: React.ReactNode;
}

export const PaperCutRestingArm: React.FC<PaperCutRestingArmProps> = ({
  shoulder,
  handTarget,
  upperLen = 74,
  lowerLen = 68,
  bendDir = 1,
  sleeveColor,
  sleeveHighlight,
  cuffColor,
  handColor,
  handPose = "fist",
  thickness = 24,
  showSplitPins = true,
  pinVariant = "brass",
  inkColor = WARM_INK,
  forearmTint,
  heldProp,
}) => {
  const dx = handTarget.x - shoulder.x;
  const dy = handTarget.y - shoulder.y;
  const maxReach = Math.max(4, upperLen + lowerLen - 2);
  const minReach = Math.abs(upperLen - lowerLen) + 2;
  const rawDist = Math.hypot(dx, dy);
  const dist = clamp(rawDist, minReach, maxReach);
  const baseAngle = rawDist > 1e-4 ? Math.atan2(dy, dx) : Math.PI * 0.5;
  const cosA = clamp(
    (upperLen * upperLen + dist * dist - lowerLen * lowerLen) / (2 * upperLen * dist),
    -1,
    1
  );
  const upperAngle = baseAngle + bendDir * Math.acos(cosA);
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
      : handTarget;
  const lowerAngleDeg = (Math.atan2(hand.y - elbow.y, hand.x - elbow.x) * 180) / Math.PI;
  const upD = `M ${shoulder.x.toFixed(1)} ${shoulder.y.toFixed(1)} L ${elbow.x.toFixed(1)} ${elbow.y.toFixed(1)}`;
  const foreD = `M ${elbow.x.toFixed(1)} ${elbow.y.toFixed(1)} L ${hand.x.toFixed(1)} ${hand.y.toFixed(1)}`;
  const pathD = `${upD} L ${hand.x.toFixed(1)} ${hand.y.toFixed(1)}`;

  const renderHand = (): React.ReactNode => {
    switch (handPose) {
      case "point":
        return (
          <path
            d="M -9 -10 L 24 -6 Q 29 -1 23 4 L 8 4 L 11 11 Q 6 15 -9 11 Z"
            fill={handColor}
            stroke={inkColor}
            strokeWidth={3.6}
            strokeLinejoin="round"
          />
        );
      case "grip":
        return (
          <g>
            <ellipse cx={4} cy={0} rx={14} ry={12} fill={handColor} stroke={inkColor} strokeWidth={3.6} />
            <path d="M -2 -6 Q 6 -9 12 -5 M -2 1 Q 6 -1 12 2 M -1 7 Q 6 5 11 8" fill="none" stroke={inkColor} strokeWidth={2.1} strokeLinecap="round" />
          </g>
        );
      case "mitten":
        return (
          <path
            d="M -9 -11 Q 2 -17 12 -11 Q 21 -6 21 1 Q 21 10 9 12 Q -2 14 -9 10 Z"
            fill={handColor}
            stroke={inkColor}
            strokeWidth={3.6}
            strokeLinejoin="round"
          />
        );
      case "fist":
      default:
        return (
          <g>
            <rect x={-9} y={-13} width={25} height={24} rx={10} fill={handColor} stroke={inkColor} strokeWidth={3.6} />
            <line x1={-1} y1={-4} x2={12} y2={-4} stroke={inkColor} strokeWidth={2.2} strokeLinecap="round" />
            <line x1={-1} y1={3} x2={12} y2={3} stroke={inkColor} strokeWidth={2.2} strokeLinecap="round" />
          </g>
        );
    }
  };

  return (
    <g>
      <path d={upD} transform="translate(2.4, 3.0)" fill="none" stroke={inkColor} strokeWidth={thickness + 11} strokeLinecap="round" />
      <path d={foreD} transform="translate(2.4, 3.0)" fill="none" stroke={inkColor} strokeWidth={thickness * 0.8 + 10.5} strokeLinecap="round" />
      <path d={upD} fill="none" stroke={inkColor} strokeWidth={thickness + 7.5} strokeLinecap="round" />
      <path d={foreD} fill="none" stroke={inkColor} strokeWidth={thickness * 0.8 + 7} strokeLinecap="round" />
      <path d={upD} fill="none" stroke={sleeveColor} strokeWidth={thickness} strokeLinecap="round" />
      <path d={foreD} fill="none" stroke={forearmTint ?? sleeveColor} strokeWidth={thickness * 0.8} strokeLinecap="round" />
      <path d={pathD} transform="translate(-1.8, -2.5)" fill="none" stroke={sleeveHighlight} strokeWidth={thickness * 0.28} strokeLinecap="round" strokeLinejoin="round" opacity={0.68} />
      {heldProp ? (
        <g transform={`translate(${hand.x.toFixed(1)}, ${hand.y.toFixed(1)})`}>{heldProp}</g>
      ) : null}
      {cuffColor ? (
        <g transform={`translate(${hand.x.toFixed(1)} ${hand.y.toFixed(1)}) rotate(${(lowerAngleDeg + 90).toFixed(1)})`}>
          <rect x={-thickness * 0.58} y={-5.5} width={thickness * 1.16} height={11} rx={4} fill={cuffColor} stroke={inkColor} strokeWidth={3.1} />
        </g>
      ) : null}
      <g transform={`translate(${hand.x.toFixed(1)} ${hand.y.toFixed(1)}) rotate(${lowerAngleDeg.toFixed(1)})`}>
        {renderHand()}
      </g>
      {showSplitPins ? (
        <>
          <SplitPinJoint cx={shoulder.x} cy={shoulder.y} radius={4.4} variant={pinVariant} />
          <SplitPinJoint cx={elbow.x} cy={elbow.y} radius={3.8} variant={pinVariant} />
        </>
      ) : null}
    </g>
  );
};

export interface StorybookEyesPairProps {
  leftX?: number;
  rightX?: number;
  y: number;
  rx?: number;
  ry?: number;
  skinColor: string;
  irisColor?: string;
  gazeX?: number;
  gazeY?: number;
  blink?: boolean;
  mood?: "neutral" | "smug" | "worried" | "stern" | "confident" | "shocked" | "deadpan" | "happy";
  browColor?: string;
  browYOffset?: number;
  browWidth?: number;
  browThickness?: number;
  browTiltLeft?: number;
  browTiltRight?: number;
  showLowerLid?: boolean;
}

/**
 * Clean Chessboard-benchmark storybook eyes: compact balanced sclera, warm
 * skin-colored upper/lower lid shaping, crisp iris+pupil, dual catchlights,
 * and thick tapered expressive brows (zero staring blank bug-eyes!).
 */
export const StorybookEyesPair: React.FC<StorybookEyesPairProps> = ({
  leftX = -22,
  rightX = 22,
  y,
  rx = 11.5,
  ry = 11.5,
  skinColor,
  irisColor = "#2E6478",
  gazeX = 0,
  gazeY = 0,
  blink = false,
  mood = "neutral",
  browColor = "#2B222C",
  browYOffset = -21,
  browWidth = 26,
  browThickness = 6.2,
  browTiltLeft = 0,
  browTiltRight = 0,
  showLowerLid = true,
}) => {
  const uid = sanitizeSvgId(useId());
  const effRy =
    mood === "deadpan"
      ? ry * 0.72
      : mood === "smug"
        ? ry * 0.8
        : mood === "shocked"
          ? ry * 1.12
          : ry;
  const upperLidRatio =
    mood === "deadpan"
      ? 0.44
      : mood === "smug"
        ? 0.34
        : mood === "stern"
          ? 0.28
          : mood === "confident"
            ? 0.22
            : mood === "worried"
              ? 0.16
              : mood === "shocked"
                ? 0.08
                : 0.24;
  const lowerLidRatio =
    mood === "smug" || mood === "deadpan"
      ? 0.24
      : mood === "happy"
        ? 0.38
        : mood === "shocked"
          ? 0.04
          : showLowerLid
            ? 0.14
            : 0;
  const gx = clamp(gazeX, -rx * 0.28, rx * 0.28);
  const gy = clamp(gazeY, -effRy * 0.22, effRy * 0.22);
  const irisR = Math.max(3.6, rx * 0.48);
  const pupilR = Math.max(2.1, irisR * (mood === "shocked" ? 0.56 : 0.62));

  return (
    <g>
      {[
        { ex: leftX, side: -1, tilt: browTiltLeft },
        { ex: rightX, side: 1, tilt: browTiltRight },
      ].map(({ ex, side, tilt }, idx) => {
        const clipId = `sbe-${uid}-${idx}`;
        const upperY = y - effRy + effRy * 2 * upperLidRatio;
        const lowerY = y + effRy - effRy * 2 * lowerLidRatio;
        const hw = browWidth * 0.5;
        return (
          <g key={`se-${idx}`}>
            {mood === "happy" ? (
              <path
                d={`M ${(ex - rx).toFixed(1)} ${(y + 2).toFixed(1)} Q ${ex.toFixed(1)} ${(y - effRy * 0.95).toFixed(1)} ${(ex + rx).toFixed(1)} ${(y + 2).toFixed(1)}`}
                fill="none"
                stroke={WARM_INK}
                strokeWidth={3.8}
                strokeLinecap="round"
              />
            ) : blink ? (
              <path
                d={`M ${(ex - rx).toFixed(1)} ${(y + 2).toFixed(1)} Q ${ex.toFixed(1)} ${(y + 7).toFixed(1)} ${(ex + rx).toFixed(1)} ${(y + 2).toFixed(1)}`}
                fill="none"
                stroke={WARM_INK}
                strokeWidth={3.6}
                strokeLinecap="round"
              />
            ) : (
              <g>
                <defs>
                  <clipPath id={clipId}>
                    <ellipse cx={ex} cy={y} rx={rx} ry={effRy} />
                  </clipPath>
                </defs>
                <ellipse cx={ex} cy={y} rx={rx} ry={effRy} fill="#FAF6EE" />
                <g clipPath={`url(#${clipId})`}>
                  <circle cx={(ex + gx).toFixed(1)} cy={(y + gy).toFixed(1)} r={irisR.toFixed(1)} fill={irisColor} />
                  <circle cx={(ex + gx).toFixed(1)} cy={(y + gy).toFixed(1)} r={pupilR.toFixed(1)} fill={WARM_INK} />
                  <circle cx={(ex + gx - irisR * 0.34).toFixed(1)} cy={(y + gy - irisR * 0.38).toFixed(1)} r={(Math.max(1.2, irisR * 0.32)).toFixed(1)} fill="#FFFFFF" />
                  <circle cx={(ex + gx + irisR * 0.3).toFixed(1)} cy={(y + gy + irisR * 0.28).toFixed(1)} r={(Math.max(0.8, irisR * 0.16)).toFixed(1)} fill="#FFFFFF" opacity={0.85} />
                  {/* Warm skin upper lid shaping */}
                  {upperLidRatio > 0.05 ? (
                    <path
                      d={`M ${(ex - rx - 3).toFixed(1)} ${(y - effRy - 4).toFixed(1)} L ${(ex + rx + 3).toFixed(1)} ${(y - effRy - 4).toFixed(1)} L ${(ex + rx + 3).toFixed(1)} ${(upperY - (mood === "stern" ? side * 2.5 : mood === "worried" ? -side * 2.5 : 0)).toFixed(1)} Q ${ex.toFixed(1)} ${(upperY - 2.2).toFixed(1)} ${(ex - rx - 3).toFixed(1)} ${(upperY + (mood === "stern" ? side * 2.5 : mood === "worried" ? -side * 2.5 : 0)).toFixed(1)} Z`}
                      fill={skinColor}
                    />
                  ) : null}
                  {/* Subtle lower lid arc so eyes rest warmly in the face */}
                  {lowerLidRatio > 0.05 ? (
                    <path
                      d={`M ${(ex - rx - 3).toFixed(1)} ${(y + effRy + 4).toFixed(1)} L ${(ex + rx + 3).toFixed(1)} ${(y + effRy + 4).toFixed(1)} L ${(ex + rx + 3).toFixed(1)} ${lowerY.toFixed(1)} Q ${ex.toFixed(1)} ${(lowerY + 1.8).toFixed(1)} ${(ex - rx - 3).toFixed(1)} ${lowerY.toFixed(1)} Z`}
                      fill={skinColor}
                    />
                  ) : null}
                </g>
                {/* Crisp ink rim + thicker top lash line (storybook Chessboard polish!) */}
                <ellipse cx={ex} cy={y} rx={rx} ry={effRy} fill="none" stroke={WARM_INK} strokeWidth={2.5} />
                {upperLidRatio > 0.06 ? (
                  <path
                    d={`M ${(ex - rx - 1).toFixed(1)} ${(upperY + (mood === "stern" ? side * 2.5 : mood === "worried" ? -side * 2.5 : 0)).toFixed(1)} Q ${ex.toFixed(1)} ${(upperY - 2.2).toFixed(1)} ${(ex + rx + 1).toFixed(1)} ${(upperY - (mood === "stern" ? side * 2.5 : mood === "worried" ? -side * 2.5 : 0)).toFixed(1)}`}
                    fill="none"
                    stroke={WARM_INK}
                    strokeWidth={3.3}
                    strokeLinecap="round"
                  />
                ) : null}
              </g>
            )}
            {/* Thick tapered expressive eyebrow */}
            <g transform={`translate(${ex}, ${(y + browYOffset).toFixed(1)}) rotate(${tilt.toFixed(1)})`}>
              <path
                d={`M ${(-hw * side).toFixed(1)} ${(-browThickness * 0.55).toFixed(1)} Q 0 ${(-browThickness * 0.92).toFixed(1)} ${(hw * side).toFixed(1)} ${(-browThickness * 0.1).toFixed(1)} L ${(hw * side).toFixed(1)} ${(browThickness * 0.36).toFixed(1)} Q 0 ${(browThickness * 0.18).toFixed(1)} ${(-hw * side).toFixed(1)} ${(browThickness * 0.56).toFixed(1)} Z`}
                fill={browColor}
                stroke={WARM_INK}
                strokeWidth={1.9}
                strokeLinejoin="round"
              />
            </g>
          </g>
        );
      })}
    </g>
  );
};

/* ============================================================================
 * HERO PROPS: 3-WEEK-OLD FOIL-WRAPPED BURGER + BATTLEWORLD GAG PROPS
 * ============================================================================ */

export const FoilBurgerProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rotationDeg?: number;
  frame?: number;
  glowIntensity?: number;
  squished?: boolean;
  biteTaken?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotationDeg = 0,
  frame = 0,
  glowIntensity = 1,
  squished = true,
  biteTaken = false,
}) => {
  const uid = sanitizeSvgId(useId());
  const glowId = `brg-gl-${uid}`;
  const foilId = `brg-fl-${uid}`;
  const bunId = `brg-bn-${uid}`;
  const pulse = 0.85 + Math.sin(frame * 0.14) * 0.15;
  const sqY = squished ? 0.88 : 1;

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotationDeg.toFixed(2)}) scale(${scale.toFixed(3)}, ${(scale * sqY).toFixed(3)})`}>
      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FDE047" stopOpacity={(0.65 * glowIntensity * pulse).toFixed(2)} />
          <stop offset="48%" stopColor="#52E5A8" stopOpacity={(0.28 * glowIntensity).toFixed(2)} />
          <stop offset="100%" stopColor="#52E5A8" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={foilId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="48%" stopColor="#C8D2DE" />
          <stop offset="100%" stopColor="#8592A6" />
        </linearGradient>
        <linearGradient id={bunId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F2B861" />
          <stop offset="100%" stopColor="#C87E34" />
        </linearGradient>
      </defs>

      {glowIntensity > 0.05 ? <circle cx={0} cy={-4} r={118} fill={`url(#${glowId})`} /> : null}

      <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} rimColor="#F5EFE0" shadowDx={4} shadowDy={8} shadowBlur={5}>
        {/* Back crinkled foil wrapper cradling bottom half */}
        <ShadowEdgePath
          d="M -86 14 L -94 -22 L -62 -12 L -36 -30 L 0 -18 L 38 -32 L 70 -10 L 96 -20 L 84 22 Q 44 64 -2 62 Q -52 62 -86 14 Z"
          fill={`url(#${foilId})`}
          baseWidth={4.2}
        />

        {/* Bottom bun + squished slightly crooked patty */}
        <ShadowEdgePath
          d="M -68 18 Q 0 42 68 18 L 62 2 Q 0 18 -62 2 Z"
          fill="#C98338"
          baseWidth={3.8}
        />
        <ShadowEdgePath
          d="M -72 2 Q 0 16 74 -2 L 70 -18 Q 0 -6 -72 -14 Z"
          fill="#5C3626"
          baseWidth={3.8}
        />

        {/* Wilted olive lettuce wave (comic 3-week aging gag) */}
        <path
          d="M -76 -12 Q -56 -28 -36 -14 Q -14 -24 8 -14 Q 30 -26 52 -14 Q 68 -22 78 -12 Q 66 2 44 -4 Q 20 2 -2 -4 Q -28 2 -50 -5 Q -68 0 -76 -12 Z"
          fill="#7CA253"
          stroke={WARM_INK}
          strokeWidth={3.2}
          strokeLinejoin="round"
        />

        {/* Sesame top bun (slightly lopsided from living in Miles's pocket 3 weeks) */}
        <ShadowEdgePath
          d={
            biteTaken
              ? "M -66 -16 Q -62 -68 -8 -70 Q 12 -70 22 -58 Q 10 -46 24 -36 Q 40 -42 54 -36 Q 68 -28 66 -16 Q 0 -2 -66 -16 Z"
              : "M -68 -16 Q -64 -70 2 -72 Q 66 -70 68 -16 Q 0 -2 -68 -16 Z"
          }
          fill={`url(#${bunId})`}
          baseWidth={4.2}
        />

        {/* Specular highlight + sesame seeds */}
        <path d="M -42 -48 Q -12 -64 24 -56" fill="none" stroke="#FDE5B0" strokeWidth={7} strokeLinecap="round" opacity={0.72} />
        {[
          [-34, -36, -18],
          [-10, -49, 14],
          [16, -42, -24],
          [-20, -28, 8],
          [34, -29, 20],
        ].map(([sx, sy, rot], idx) =>
          biteTaken && sx > 14 ? null : (
            <ellipse
              key={`sd-${idx}`}
              cx={sx}
              cy={sy}
              rx={5.2}
              ry={2.8}
              fill="#FAF2DC"
              stroke={WARM_INK}
              strokeWidth={1.6}
              transform={`rotate(${rot} ${sx} ${sy})`}
            />
          )
        )}

        {/* Front torn foil flaps + crinkle lines */}
        <ShadowEdgePath
          d="M -82 14 L -48 26 L -14 14 L 18 28 L 52 14 L 84 20 Q 48 64 -2 62 Q -52 62 -82 14 Z"
          fill={`url(#${foilId})`}
          baseWidth={4.0}
        />
        <path
          d="M -48 26 L -34 52 M -14 14 L -6 56 M 18 28 L 12 56 M 52 14 L 40 48"
          stroke="#627187"
          strokeWidth={2.4}
          strokeLinecap="round"
        />

        {/* Tiny floating comedic age-sparkles / crumbs */}
        {glowIntensity > 0.25 ? (
          <g fill="#FDE047" stroke={WARM_INK} strokeWidth={2.2}>
            <path d="M -92 -54 L -86 -68 L -80 -54 L -66 -48 L -80 -42 L -86 -28 L -92 -42 L -106 -48 Z" transform={`scale(${(0.85 + Math.sin(frame * 0.2) * 0.12).toFixed(2)})`} />
            <circle cx={88} cy={-56} r={5.5} fill="#52E5A8" />
            <circle cx={-56} cy={-86} r={4.5} fill="#FDE047" />
          </g>
        ) : null}

        {/* Subtle dry wavy cartoon stink-lines on aged burger */}
        {squished ? (
          <g fill="none" stroke="#83BA99" strokeWidth={3.6} strokeLinecap="round" opacity={0.78}>
            <path d={`M -34 ${(-82 - Math.sin(frame * 0.16) * 5).toFixed(1)} Q -42 -96 -30 -110`} />
            <path d={`M 8 ${(-86 - Math.cos(frame * 0.16) * 5).toFixed(1)} Q 16 -102 4 -116`} />
          </g>
        ) : null}
      </PaperCutoutGroup>
    </g>
  );
};

export const JohnnySunProp: React.FC<{
  x?: number;
  y?: number;
  frame: number;
  scale?: number;
}> = ({ x = 0, y = 0, frame, scale = 1 }) => {
  const rot = Math.sin(frame * 0.08) * 5;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <PaperCutoutGroup enableRim enableShadow rimWidth={1.8} shadowDx={3} shadowDy={7} shadowBlur={4.5}>
        <g transform={`rotate(${rot.toFixed(2)})`}>
          {Array.from({ length: 12 }).map((_, i) => {
            const ang = (i / 12) * Math.PI * 2;
            const r1 = 62;
            const r2 = i % 2 === 0 ? 104 : 88;
            const x1 = Math.cos(ang - 0.18) * r1;
            const y1 = Math.sin(ang - 0.18) * r1;
            const xm = Math.cos(ang) * r2;
            const ym = Math.sin(ang) * r2;
            const x2 = Math.cos(ang + 0.18) * r1;
            const y2 = Math.sin(ang + 0.18) * r1;
            return (
              <polygon
                key={`sr-${i}`}
                points={`${x1.toFixed(1)},${y1.toFixed(1)} ${xm.toFixed(1)},${ym.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`}
                fill={i % 2 === 0 ? "#F59E0B" : "#FDE047"}
                stroke={WARM_INK}
                strokeWidth={3.2}
                strokeLinejoin="round"
              />
            );
          })}
        </g>
        <ShadowEdgeEllipse cx={0} cy={0} rx={62} ry={62} fill="#FDE047" baseWidth={4.2} />
        {/* Clean storybook grin on Johnny's sun face (warm lids, zero bug-eyes!) */}
        <path d="M -28 -19 Q -18 -26 -10 -18" fill="none" stroke={WARM_INK} strokeWidth={3.4} strokeLinecap="round" />
        <path d="M 10 -18 Q 18 -26 28 -19" fill="none" stroke={WARM_INK} strokeWidth={3.4} strokeLinecap="round" />
        <ellipse cx={-19} cy={-9} rx={7} ry={6} fill="#FFFDF8" stroke={WARM_INK} strokeWidth={2.4} />
        <circle cx={-18} cy={-9} r={3.2} fill={WARM_INK} />
        <ellipse cx={19} cy={-9} rx={7} ry={6} fill="#FFFDF8" stroke={WARM_INK} strokeWidth={2.4} />
        <circle cx={20} cy={-9} r={3.2} fill={WARM_INK} />
        <path d="M -24 14 Q 0 32 24 14 Z" fill="#FFFDF8" stroke={WARM_INK} strokeWidth={3.2} strokeLinejoin="round" />
        <path d="M -16 20 L 16 20" stroke={WARM_INK} strokeWidth={2} />
        {/* Tiny flame sweat drop */}
        <path d="M 42 -26 Q 50 -14 48 -6 A 8 8 0 1 1 36 -6 Q 34 -14 42 -26 Z" fill="#8AC7DB" stroke={WARM_INK} strokeWidth={2.4} />
      </PaperCutoutGroup>
    </g>
  );
};

export const BenWallProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
}> = ({ x = 0, y = 0, scale = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <PaperCutoutGroup enableRim enableShadow rimWidth={2} shadowDx={5} shadowDy={9} shadowBlur={5}>
      <ShadowEdgeRect x={-160} y={-230} width={320} height={380} rx={18} fill="#C8743E" baseWidth={4.6} />
      {/* Interlocking rocky orange Thing-brick seams */}
      {[
        [-146, -214, 134, 62], [4, -214, 142, 62],
        [-146, -138, 86, 60], [-46, -138, 128, 60], [96, -138, 50, 60],
        [-146, -64, 142, 62], [10, -64, 136, 62],
        [-146, 12, 92, 60], [-40, 12, 136, 60], [108, 12, 38, 60],
        [-146, 86, 134, 52], [4, 86, 142, 52],
      ].map(([bx, by, bw, bh], i) => (
        <rect
          key={`bw-${i}`}
          x={bx}
          y={by}
          width={bw}
          height={bh}
          rx={8}
          fill={i % 2 === 0 ? "#D98348" : "#BF6B34"}
          stroke={WARM_INK}
          strokeWidth={3.4}
        />
      ))}
      {/* Deep annoyed brow + Chessboard heavy-lidded blue eyes staring from middle of wall */}
      <rect x={-96} y={-114} width={192} height={18} rx={7} fill="#964F24" stroke={WARM_INK} strokeWidth={3.4} />
      {[-48, 48].map((ex, idx) => (
        <g key={`be-${idx}`}>
          <ellipse cx={ex} cy={-84} rx={21} ry={13.5} fill="#FAF6EE" stroke={WARM_INK} strokeWidth={3.4} />
          <circle cx={ex + (idx === 0 ? 2 : 2)} cy={-83} r={7.5} fill="#3E6E91" stroke={WARM_INK} strokeWidth={2} />
          <circle cx={ex + 2} cy={-83} r={3.6} fill={WARM_INK} />
          <circle cx={ex} cy={-86} r={2} fill="#FFFFFF" />
          {/* Heavy stone upper lid shadow for deadpan grumpy Thing read */}
          <path d={`M ${ex - 21} -86 Q ${ex} -96 ${ex + 21} -86 L ${ex + 19} -98 L ${ex - 19} -98 Z`} fill="#B56330" stroke={WARM_INK} strokeWidth={2.4} />
          <path d={`M ${ex - 19} -87 Q ${ex} -93 ${ex + 19} -87`} fill="none" stroke={WARM_INK} strokeWidth={3.2} strokeLinecap="round" />
        </g>
      ))}
      <path d="M -52 -32 L 52 -32" stroke={WARM_INK} strokeWidth={6} strokeLinecap="round" />
      {/* Painted name plaque */}
      <rect x={-72} y={76} width={144} height={46} rx={10} fill="#F4EDE0" stroke={WARM_INK} strokeWidth={3.8} />
      <text x={0} y={101} textAnchor="middle" dominantBaseline="middle" fontFamily="'Archivo Black', sans-serif" fontSize={30} fontWeight={900} fill={WARM_INK}>
        BEN
      </text>
    </PaperCutoutGroup>
  </g>
);

export const PocketLintProp: React.FC<{ x?: number; y?: number; scale?: number }> = ({
  x = 0,
  y = 0,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <PaperCutoutGroup enableRim enableShadow rimWidth={1.8} shadowDx={3} shadowDy={6} shadowBlur={4}>
      <path
        d="M -32 -6 Q -44 -28 -18 -34 Q -6 -48 16 -36 Q 40 -32 34 -10 Q 48 12 22 24 Q 6 40 -18 26 Q -42 22 -32 -6 Z"
        fill="#A4B0BE"
        stroke={WARM_INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path d="M -18 -14 Q 0 -22 14 -6 M -10 8 Q 8 2 18 14" fill="none" stroke="#6B7785" strokeWidth={3} strokeLinecap="round" />
      <circle cx={-12} cy={-2} r={4} fill="#CBD5E1" />
      <circle cx={12} cy={-16} r={3.5} fill="#E2E8F0" />
    </PaperCutoutGroup>
  </g>
);

export const MultiverseOrbCluster: React.FC<{ frame: number; collapseProgress?: number }> = ({
  frame,
  collapseProgress = 0,
}) => {
  const c = clamp(collapseProgress, 0, 1);
  const orbs = [
    { bx: -155, by: -95, r: 44, col: "#52E5A8", label: "616" },
    { bx: 155, by: -80, r: 40, col: "#FDE047", label: "1610" },
    { bx: -120, by: 95, r: 34, col: "#E06D75", label: "2099" },
    { bx: 135, by: 88, r: 36, col: "#7C9BB5", label: "838" },
  ];
  return (
    <g>
      <circle cx={0} cy={0} r={185 - c * 85} fill="none" stroke="#D99A6C" strokeWidth={4} strokeDasharray="12 10" />
      {orbs.map((o, idx) => {
        const tx = o.bx * (1 - c * 0.85);
        const ty = o.by * (1 - c * 0.85) + Math.sin(frame * 0.08 + idx) * 6;
        const sc = Math.max(0.25, 1 - c * 0.72);
        return (
          <g key={`orb-${idx}`} transform={`translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) scale(${sc.toFixed(3)})`}>
            <circle cx={0} cy={0} r={o.r} fill={o.col} stroke={WARM_INK} strokeWidth={4} />
            <path d={`M ${-o.r * 0.6} -8 Q 0 ${o.r * 0.28} ${o.r * 0.6} -4`} fill="none" stroke="#FFFDF8" strokeWidth={3.5} opacity={0.75} />
            <text x={0} y={4} textAnchor="middle" dominantBaseline="middle" fontFamily="'Archivo Black', sans-serif" fontSize={18} fontWeight={900} fill={WARM_INK}>
              {o.label}
            </text>
          </g>
        );
      })}
    </g>
  );
};

/* ============================================================================
 * 1. GOD EMPEROR DOOM RIG (`BurgerGodDoomRig`)
 * ============================================================================ */

export interface BurgerRigCommonProps {
  x?: number;
  y?: number;
  scale?: number;
  frame: number;
  acting: ResolvedActingState;
  leftGesture?: GestureType;
  rightGesture?: GestureType;
  leftTarget?: { x: number; y: number };
  rightTarget?: { x: number; y: number };
  crownCracked?: boolean;
  crownDropped?: boolean;
  showShadow?: boolean;
  visorGlow?: boolean;
  bodyRotateDeg?: number;
}

export const BurgerGodDoomRig: React.FC<BurgerRigCommonProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  frame,
  acting,
  leftGesture = "openExplain",
  rightGesture = "openExplain",
  leftTarget = { x: -72, y: 74 },
  rightTarget = { x: 76, y: 72 },
  crownCracked = false,
  crownDropped = false,
  showShadow = true,
  visorGlow = false,
  bodyRotateDeg = 0,
}) => {
  const uid = sanitizeSvgId(useId());
  const hoodGradId = `gd-hd-${uid}`;
  const maskGradId = `gd-mk-${uid}`;
  const robeGradId = `gd-rb-${uid}`;

  const ivory = "#F2ECDC";
  const ivoryHi = "#FAF6EC";
  const ivoryDark = "#CBC1AA";
  const sage = "#5B7A5C";
  const sageDark = "#354B38";
  const pewter = "#9CA3A3";
  const pewterDark = "#6A7273";
  const pewterHi = "#CFD6D5";
  const brass = "#CFA656";

  const capeSway = acting.deadpanFreeze ? 0 : Math.sin(frame * 0.06) * 4;
  const shoulderY = -44 + acting.shoulderLift;
  const isShocked = acting.expression === "shocked";
  const isDeadpan = acting.expression === "deadpan";
  const isWorried = acting.expression === "worried";
  const crownDropY = crownDropped ? 218 : 0;
  const crownRot = crownDropped ? 52 : crownCracked ? -12 : 0;

  const useLeftRest = leftGesture === "openExplain" || leftGesture === "palmUpShrug";
  const useRightRest = rightGesture === "openExplain" || rightGesture === "palmUpShrug";

  const resolvedLeftTarget = useLeftRest ? { x: -70, y: 74 } : leftTarget;
  const resolvedRightTarget = useRightRest
    ? { x: 74, y: 72 }
    : rightGesture === "chinRub"
      ? { x: 58, y: -112 }
      : rightGesture === "point" && rightTarget.x === 76 && rightTarget.y === 72
        ? { x: 122, y: -28 }
        : rightTarget;

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${bodyRotateDeg.toFixed(2)}) scale(${scale.toFixed(4)})`}>
      {showShadow ? <ellipse cx={0} cy={312} rx={124} ry={22} fill="#18121E" opacity={0.34} /> : null}
      <g transform={fullBodyTransform(acting, 308)}>
        <defs>
          <linearGradient id={hoodGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={ivoryHi} />
            <stop offset="52%" stopColor={ivory} />
            <stop offset="100%" stopColor={ivoryDark} />
          </linearGradient>
          <linearGradient id={maskGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={pewterHi} />
            <stop offset="54%" stopColor={pewter} />
            <stop offset="100%" stopColor={pewterDark} />
          </linearGradient>
          <linearGradient id={robeGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={ivoryHi} />
            <stop offset="56%" stopColor={ivory} />
            <stop offset="100%" stopColor={ivoryDark} />
          </linearGradient>
        </defs>

        <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} rimColor="#F5EFE0" shadowDx={5} shadowDy={9} shadowBlur={5.5}>
          {/* Heavy billowing ivory God Emperor cloak behind torso */}
          <ShadowEdgePath
            d={`M -78 -72 Q -114 114 ${(-102 + capeSway).toFixed(1)} 294 L ${(102 + capeSway).toFixed(1)} 294 Q 114 114 78 -72 Z`}
            fill={ivoryDark}
            baseWidth={4.4}
          />
          <path
            d={`M -70 28 Q -84 162 ${(-76 + capeSway * 0.6).toFixed(1)} 284 M 70 28 Q 84 162 ${(76 + capeSway * 0.6).toFixed(1)} 284`}
            fill="none"
            stroke="#AFA38B"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.7}
          />

          {/* Armored pewter greaves & heavy boots */}
          <ShadowEdgePath d="M -44 106 L -12 106 L -15 262 L -50 262 Z" fill={pewterDark} baseWidth={4.0} />
          <ShadowEdgePath d="M 12 106 L 44 106 L 50 262 L 15 262 Z" fill={pewterDark} baseWidth={4.0} />
          <ShadowEdgePath d="M -56 254 L -14 254 L -10 306 Q -48 318 -76 302 Q -72 276 -56 254 Z" fill="#5A6263" baseWidth={4.2} />
          <ShadowEdgePath d="M 14 254 L 56 254 Q 72 276 76 302 Q 48 318 10 306 Z" fill="#5A6263" baseWidth={4.2} />
          <path d="M -44 186 L -16 186 M 16 186 L 44 186" stroke={pewterHi} strokeWidth={4} strokeLinecap="round" opacity={0.55} />

          {/* Torso & broad armored pauldrons */}
          <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)}) scale(1, ${(1 + acting.breathing).toFixed(4)})`}>
            <ShadowEdgePath d="M -78 -68 Q 0 -90 78 -68 L 62 118 Q 0 132 -62 118 Z" fill={pewter} baseWidth={4.6} />

            {/* Ivory tabard tunic & regal outer sage-gold border trim (no center racing stripes) */}
            <ShadowEdgePath d="M -52 -68 L 52 -68 L 58 214 Q 0 226 -58 214 Z" fill={`url(#${robeGradId})`} baseWidth={3.8} />
            <path d="M -45 -65 L -50 208 M 45 -65 L 50 208" stroke={sage} strokeWidth={6.5} strokeLinecap="round" opacity={0.9} />
            <path d="M -56 198 Q 0 210 56 198" fill="none" stroke={sage} strokeWidth={8} strokeLinecap="round" />
            <path d="M -52 192 Q 0 204 52 192" fill="none" stroke={brass} strokeWidth={2.8} strokeLinecap="round" opacity={0.85} />
            <path d="M -6 -68 L 6 -68 L 7 198 L -7 198 Z" fill={brass} stroke={WARM_INK} strokeWidth={2.4} />
            <path d="M -22 -46 L -18 86 M 22 -46 L 18 86" stroke={ivoryDark} strokeWidth={3.2} strokeLinecap="round" opacity={0.55} />

            {/* Structured brown leather belt & muted brass buckle */}
            <ShadowEdgeRect x={-60} y={94} width={120} height={24} rx={5} fill="#5C4434" baseWidth={3.6} />
            <rect x={-22} y={90} width={44} height={32} rx={6} fill={brass} stroke={WARM_INK} strokeWidth={3.4} />
            <circle cx={0} cy={106} r={7.5} fill={sage} stroke={WARM_INK} strokeWidth={2.2} />

            {/* Broad armored pewter shoulder pauldrons */}
            <ShadowEdgePath d="M -92 -48 Q -84 -86 -44 -76 L -48 -36 Q -72 -26 -92 -48 Z" fill={pewter} baseWidth={3.8} />
            <ShadowEdgePath d="M 92 -48 Q 84 -86 44 -76 L 48 -36 Q 72 -26 92 -48 Z" fill={pewter} baseWidth={3.8} />

            {/* Draped brass medallion clasps & cloak chain */}
            <path d="M -52 -52 Q 0 -18 52 -52" fill="none" stroke={brass} strokeWidth={6.5} strokeLinecap="round" />
            <circle cx={-52} cy={-54} r={16} fill={brass} stroke={WARM_INK} strokeWidth={3.5} />
            <circle cx={52} cy={-54} r={16} fill={brass} stroke={WARM_INK} strokeWidth={3.5} />
            <circle cx={-52} cy={-54} r={6} fill="#8C6A2E" />
            <circle cx={52} cy={-54} r={6} fill="#8C6A2E" />

            {/* Left arm — commanding resting armored gauntlet on belt/hip by default */}
            {useLeftRest ? (
              <PaperCutRestingArm
                shoulder={{ x: -68, y: shoulderY }}
                handTarget={resolvedLeftTarget}
                upperLen={78}
                lowerLen={70}
                bendDir={1}
                sleeveColor={pewterDark}
                sleeveHighlight={pewterHi}
                cuffColor={brass}
                handColor={pewter}
                handPose="fist"
                thickness={28}
                pinVariant="pewter"
              />
            ) : (
              <ArticulatedGestureArm
                side="left"
                shoulder={{ x: -68, y: shoulderY }}
                handTarget={resolvedLeftTarget}
                gesture={leftGesture}
                upperLen={78}
                lowerLen={74}
                upperRadius={20}
                elbowRadius={16}
                wristRadius={13}
                sleeveColor={pewterDark}
                sleeveShade="#4E5556"
                sleeveHighlight={pewterHi}
                cuffColor={brass}
                skinColor={pewter}
                skinShade={pewterDark}
                skinHighlight={pewterHi}
                handScale={1.12}
                frame={frame}
                triggerFrame={acting.gestureTriggerFrame}
                handMotionScale={acting.handMotionScale}
                headCenter={{ x: 0, y: -168 }}
                headRadius={84}
                pinVariant="pewter"
              />
            )}

            {/* Right arm — commanding gauntlet at hip / cloak-grip or explicit gesture */}
            {useRightRest ? (
              <PaperCutRestingArm
                shoulder={{ x: 68, y: shoulderY }}
                handTarget={resolvedRightTarget}
                upperLen={78}
                lowerLen={70}
                bendDir={-1}
                sleeveColor={pewterDark}
                sleeveHighlight={pewterHi}
                cuffColor={brass}
                handColor={pewter}
                handPose="fist"
                thickness={28}
                pinVariant="pewter"
              />
            ) : (
              <ArticulatedGestureArm
                side="right"
                shoulder={{ x: 68, y: shoulderY }}
                handTarget={resolvedRightTarget}
                gesture={rightGesture}
                upperLen={78}
                lowerLen={74}
                upperRadius={20}
                elbowRadius={16}
                wristRadius={13}
                sleeveColor={pewterDark}
                sleeveShade="#4E5556"
                sleeveHighlight={pewterHi}
                cuffColor={brass}
                skinColor={pewter}
                skinShade={pewterDark}
                skinHighlight={pewterHi}
                handScale={1.12}
                frame={frame}
                triggerFrame={acting.gestureTriggerFrame}
                handMotionScale={acting.handMotionScale}
                headCenter={{ x: 0, y: -168 }}
                headRadius={84}
                pinVariant="pewter"
              />
            )}

            {/* Chunky sweeping DoctorDoomPaperPuppet-craft Hood + Angular Pewter Faceplate */}
            <g transform={`translate(0, ${(acting.headBobY - 96).toFixed(1)}) rotate(${(acting.headTiltDeg * 0.65).toFixed(2)}) translate(0, 96)`}>
              {/* Broad sweeping heavy cream-ivory hood with sage-gold trim */}
              <ShadowEdgePath
                d="M -92 -118 Q -108 -254 0 -276 Q 108 -254 92 -118 Q 80 -64 56 -56 L -56 -56 Q -80 -64 -92 -118 Z"
                fill={`url(#${hoodGradId})`}
                baseWidth={4.8}
              />
              <path d="M -78 -142 Q -78 -244 0 -258 Q 78 -244 78 -142" fill="none" stroke={sage} strokeWidth={7} strokeLinecap="round" />
              <path d="M -74 -152 Q -62 -232 0 -244 Q 62 -232 74 -152" fill="none" stroke={brass} strokeWidth={3.2} strokeLinecap="round" opacity={0.85} />

              {/* Deep overhanging inner hood shadow recess */}
              <ellipse cx={0} cy={-160} rx={64} ry={78} fill={sageDark} stroke={WARM_INK} strokeWidth={3.8} />
              <path d="M -64 -192 Q 0 -256 64 -192 Q 26 -218 0 -204 Q -26 -218 -64 -192 Z" fill="#1D2A20" opacity={0.88} />

              {/* Sculpted bold angular pewter faceplate */}
              <path
                d="M -48 -206 Q 0 -226 48 -206 L 52 -128 Q 38 -84 0 -80 Q -38 -84 -52 -128 Z"
                fill={`url(#${maskGradId})`}
                stroke={WARM_INK}
                strokeWidth={4.4}
                strokeLinejoin="round"
              />
              <path d="M -48 -154 L -18 -142 L -30 -114 Z" fill="#767E7F" opacity={0.48} />
              <path d="M 48 -154 L 18 -142 L 30 -114 Z" fill="#767E7F" opacity={0.48} />
              <path d="M 0 -208 L 0 -178" stroke="#6E7677" strokeWidth={3.5} opacity={0.55} />

              {/* Deep dark visor eye slit recess */}
              <rect x={-38} y={-186} width={76} height={isShocked ? 26 : 22} rx={6} fill="#1A1C1F" stroke={WARM_INK} strokeWidth={3.0} />
              {/* Sharp fierce glowing GOLDEN-AMBER visor slits */}
              {visorGlow ? (
                <g opacity={0.62 + Math.sin(frame * 0.2) * 0.14}>
                  <ellipse cx={-19} cy={-174} rx={24} ry={14} fill="#FDE047" opacity={0.34} />
                  <ellipse cx={19} cy={-174} rx={24} ry={14} fill="#FDE047" opacity={0.34} />
                </g>
              ) : null}
              {acting.blink ? (
                <g>
                  <line x1={-30} y1={-175} x2={-8} y2={-175} stroke="#E5C675" strokeWidth={3.5} strokeLinecap="round" />
                  <line x1={8} y1={-175} x2={30} y2={-175} stroke="#E5C675" strokeWidth={3.5} strokeLinecap="round" />
                </g>
              ) : isShocked ? (
                <g>
                  <polygon points="-32,-181 -7,-179 -10,-164 -29,-166" fill="#FFF4CC" />
                  <polygon points="32,-181 7,-179 10,-164 29,-166" fill="#FFF4CC" />
                </g>
              ) : (
                <g>
                  <polygon
                    points={`-32,${isWorried ? -177 : isDeadpan ? -176 : -179} -7,${isWorried ? -180 : -174} -10,${isDeadpan ? -171 : -168} -30,${isDeadpan ? -171 : -170}`}
                    fill="#F0C869"
                  />
                  <polygon
                    points={`32,${isWorried ? -177 : isDeadpan ? -176 : -179} 7,${isWorried ? -180 : -174} 10,${isDeadpan ? -171 : -168} 30,${isDeadpan ? -171 : -170}`}
                    fill="#F0C869"
                  />
                </g>
              )}

              {/* Heavy fierce angular metallic brow plates */}
              <path d={isWorried ? "M -42 -184 L -6 -198 L -10 -189 L -40 -177 Z" : "M -42 -198 L -5 -186 L -9 -178 L -40 -189 Z"} fill={WARM_INK} />
              <path d={isWorried ? "M 42 -184 L 6 -198 L 10 -189 L 40 -177 Z" : "M 42 -198 L 5 -186 L 9 -178 L 40 -189 Z"} fill={WARM_INK} />

              {/* Thick riveted faceplate mouth grille */}
              <rect x={-28} y={-130} width={56} height={isShocked ? 28 : 22} rx={4} fill={isShocked ? "#3A2226" : "#5F6667"} stroke={WARM_INK} strokeWidth={3.4} />
              {[-15, -5, 5, 15].map((gx, i) => (
                <line key={`dgr-${i}`} x1={gx} y1={-130} x2={gx} y2={isShocked ? -102 : -108} stroke={WARM_INK} strokeWidth={3.0} />
              ))}
              <circle cx={-38} cy={-119} r={3.2} fill={WARM_INK} />
              <circle cx={38} cy={-119} r={3.2} fill={WARM_INK} />
              <circle cx={-36} cy={-198} r={2.8} fill="#5C6364" stroke={WARM_INK} strokeWidth={1.6} />
              <circle cx={36} cy={-198} r={2.8} fill="#5C6364" stroke={WARM_INK} strokeWidth={1.6} />

              {/* Regal God Emperor Crown nestled solidly onto hood crest (continuity lock for Block 8.4!) */}
              <g transform={`translate(${crownDropped ? 124 : 0}, ${(-262 + crownDropY).toFixed(1)}) rotate(${crownRot})`}>
                <ShadowEdgePath
                  d={
                    crownCracked
                      ? "M -54 24 L -50 -20 L -20 0 L -2 -34 L 12 -6 L 50 -24 L 54 24 Z"
                      : "M -54 24 L -50 -22 L -20 2 L 0 -36 L 20 2 L 50 -22 L 54 24 Z"
                  }
                  fill={brass}
                  baseWidth={4.0}
                />
                <path d="M -50 14 L 50 14" stroke="#8C6A2E" strokeWidth={3.5} />
                <circle cx={0} cy={-2} r={8} fill={sage} stroke={WARM_INK} strokeWidth={2.4} />
                <circle cx={-28} cy={12} r={4.5} fill="#E5C675" stroke={WARM_INK} strokeWidth={1.8} />
                <circle cx={28} cy={12} r={4.5} fill="#E5C675" stroke={WARM_INK} strokeWidth={1.8} />
                {crownCracked ? (
                  <path d="M -2 -34 L 4 -10 L -6 6 L 6 24" fill="none" stroke={WARM_INK} strokeWidth={3.8} strokeLinejoin="round" />
                ) : null}
              </g>

              {acting.sweatDrop && !acting.deadpanFreeze ? (
                <path
                  d={`M 72 ${(-208 + ((frame * 0.06) - Math.floor(frame * 0.06)) * 18).toFixed(1)} Q 82 -194 81 -187 A 9 9 0 1 1 63 -187 Q 62 -194 72 -208 Z`}
                  fill="#9BC4CF"
                  stroke={WARM_INK}
                  strokeWidth={2.6}
                />
              ) : null}
            </g>
          </g>
        </PaperCutoutGroup>
      </g>
    </g>
  );
};

/* ============================================================================
 * 2. MILES MORALES (`BurgerMilesRig`) & PETER PARKER (`BurgerPeterRig`)
 * ============================================================================ */

export const BurgerMilesRig: React.FC<
  BurgerRigCommonProps & { holdingBurger?: boolean }
> = ({
  x = 0,
  y = 0,
  scale = 1,
  frame,
  acting,
  leftGesture = "openExplain",
  rightGesture = "propGrip",
  leftTarget = { x: -64, y: 76 },
  rightTarget = { x: 108, y: -28 },
  holdingBurger = true,
  showShadow = true,
  bodyRotateDeg = 0,
}) => {
  const uid = sanitizeSvgId(useId());
  const headClip = `ml-hc-${uid}`;
  const torsoClip = `ml-tc-${uid}`;
  const shoulderY = -44 + acting.shoulderLift;
  const eyeScaleY = acting.blink ? 0.14 : acting.expression === "shocked" ? 1.24 : acting.expression === "deadpan" ? 0.56 : 1.0;
  const useLeftRest = leftGesture === "openExplain" || leftGesture === "palmUpShrug";
  const useRightRest = !holdingBurger && (rightGesture === "openExplain" || rightGesture === "palmUpShrug");

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${bodyRotateDeg.toFixed(2)}) scale(${scale.toFixed(4)})`}>
      {showShadow ? <ellipse cx={0} cy={288} rx={92} ry={18} fill="#18121E" opacity={0.32} /> : null}
      <g transform={fullBodyTransform(acting, 286)}>
        <defs>
          <clipPath id={headClip}>
            <ellipse cx={0} cy={-158} rx={58} ry={66} />
          </clipPath>
          <clipPath id={torsoClip}>
            <path d="M -58 -60 Q -52 14 -36 98 L 36 98 Q 52 14 58 -60 Q 0 -76 -58 -60 Z" />
          </clipPath>
        </defs>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} rimColor="#F4EEE1" shadowDx={5} shadowDy={8} shadowBlur={5}>
          {/* Chunky SpiderManPaperPuppet-grade tapered legs & cuffed boots */}
          <path d="M -24 94 L -28 178" fill="none" stroke={WARM_INK} strokeWidth={38} strokeLinecap="round" />
          <path d="M -28 178 L -34 260" fill="none" stroke={WARM_INK} strokeWidth={30} strokeLinecap="round" />
          <path d="M -24 94 L -28 178" fill="none" stroke="#2B2E46" strokeWidth={28} strokeLinecap="round" />
          <path d="M -28 178 L -34 260" fill="none" stroke="#22243A" strokeWidth={21} strokeLinecap="round" />
          <path d="M -31 206 L -34 260" fill="none" stroke="#B84A42" strokeWidth={22} strokeLinecap="round" />
          <path d="M 24 94 L 28 178" fill="none" stroke={WARM_INK} strokeWidth={38} strokeLinecap="round" />
          <path d="M 28 178 L 34 260" fill="none" stroke={WARM_INK} strokeWidth={30} strokeLinecap="round" />
          <path d="M 24 94 L 28 178" fill="none" stroke="#2B2E46" strokeWidth={28} strokeLinecap="round" />
          <path d="M 28 178 L 34 260" fill="none" stroke="#22243A" strokeWidth={21} strokeLinecap="round" />
          <path d="M 31 206 L 34 260" fill="none" stroke="#B84A42" strokeWidth={22} strokeLinecap="round" />
          <ShadowEdgeEllipse cx={-40} cy={272} rx={28} ry={14} fill="#B84A42" baseWidth={3.8} />
          <ShadowEdgeEllipse cx={40} cy={272} rx={28} ry={14} fill="#B84A42" baseWidth={3.8} />
          <SplitPinJoint cx={-24} cy={96} radius={4.2} variant="pewter" />
          <SplitPinJoint cx={24} cy={96} radius={4.2} variant="pewter" />

          <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)}) scale(1, ${(1 + acting.breathing).toFixed(4)})`}>
            {useLeftRest ? (
              <PaperCutRestingArm
                shoulder={{ x: -50, y: shoulderY }}
                handTarget={leftTarget}
                upperLen={70}
                lowerLen={64}
                bendDir={1}
                sleeveColor="#22243A"
                sleeveHighlight="#565D88"
                cuffColor="#B84A42"
                handColor="#2B2E46"
                handPose="fist"
                thickness={24}
                pinVariant="pewter"
              />
            ) : (
              <ArticulatedGestureArm
                side="left"
                shoulder={{ x: -50, y: shoulderY }}
                handTarget={leftTarget}
                gesture={leftGesture}
                upperLen={70}
                lowerLen={66}
                sleeveColor="#22243A"
                sleeveShade="#171A26"
                sleeveHighlight="#455073"
                cuffColor="#B84A42"
                skinColor="#2B2E46"
                skinShade="#171A26"
                skinHighlight="#4A567C"
                handScale={1.06}
                frame={frame}
                triggerFrame={acting.gestureTriggerFrame}
                handMotionScale={acting.handMotionScale}
                pinVariant="pewter"
              />
            )}
            {useRightRest ? (
              <PaperCutRestingArm
                shoulder={{ x: 50, y: shoulderY }}
                handTarget={{ x: 64, y: 76 }}
                upperLen={70}
                lowerLen={64}
                bendDir={-1}
                sleeveColor="#22243A"
                sleeveHighlight="#565D88"
                cuffColor="#B84A42"
                handColor="#2B2E46"
                handPose="fist"
                thickness={24}
                pinVariant="pewter"
              />
            ) : (
              <ArticulatedGestureArm
                side="right"
                shoulder={{ x: 50, y: shoulderY }}
                handTarget={rightTarget}
                gesture={rightGesture}
                upperLen={70}
                lowerLen={66}
                sleeveColor="#22243A"
                sleeveShade="#171A26"
                sleeveHighlight="#455073"
                cuffColor="#B84A42"
                skinColor="#2B2E46"
                skinShade="#171A26"
                skinHighlight="#4A567C"
                handScale={1.06}
                frame={frame}
                triggerFrame={acting.gestureTriggerFrame}
                handMotionScale={acting.handMotionScale}
                pinVariant="pewter"
              />
            )}

            {/* V-tapered cel-shaded Miles torso matching SpiderManPaperPuppet */}
            <ShadowEdgePath d="M -58 -60 Q -52 14 -36 98 L 36 98 Q 52 14 58 -60 Q 0 -76 -58 -60 Z" fill="#2B2E46" baseWidth={4.4} />
            <g clipPath={`url(#${torsoClip})`}>
              <path d="M 10 -78 L 62 -78 L 62 104 L 4 104 Z" fill="#22243A" opacity={0.82} />
              <path d="M -60 -58 L -10 -14 L -40 24 L -58 -12 Z" fill="#B84A42" opacity={0.94} />
              <path d="M 60 -58 L 10 -14 L 40 24 L 58 -12 Z" fill="#B84A42" opacity={0.94} />
              <path d="M -46 -44 Q -18 -56 -2 -54" fill="none" stroke="#6E74A0" strokeWidth={3.5} strokeLinecap="round" opacity={0.72} />
            </g>
            <ellipse cx={0} cy={-2} rx={11} ry={16} fill="#B84A42" stroke={WARM_INK} strokeWidth={2.4} />
            <path d="M -10 -12 L -28 -26 M 10 -12 L 28 -26 M -11 -2 L -30 -8 M 11 -2 L 30 -8 M -10 10 L -26 24 M 10 10 L 26 24" stroke="#B84A42" strokeWidth={3.4} strokeLinecap="round" />

            <ShadowEdgeRect x={-16} y={-96} width={32} height={38} rx={10} fill="#1E2334" baseWidth={3.4} />
            <g transform={`translate(0, ${(acting.headBobY - 88).toFixed(1)}) rotate(${acting.headTiltDeg.toFixed(2)}) translate(0, 88)`}>
              <ShadowEdgeEllipse cx={0} cy={-158} rx={58} ry={66} fill="#2B2E46" baseWidth={4.4} />
              <g clipPath={`url(#${headClip})`}>
                <ellipse cx={-24} cy={-182} rx={32} ry={34} fill="#4A4F73" opacity={0.44} />
                <path d="M 28 -226 Q 60 -158 32 -90 L 66 -90 L 66 -226 Z" fill="#1D1F2E" opacity={0.48} />
                <g fill="none" stroke="#B84A42" strokeWidth={1.85} opacity={0.58}>
                  <path d="M 0 -224 L 0 -92" />
                  <path d="M -26 -218 Q -14 -158 -22 -96" />
                  <path d="M 26 -218 Q 14 -158 22 -96" />
                  <path d="M -54 -178 Q 0 -164 54 -178" />
                  <path d="M -56 -144 Q 0 -130 56 -144" />
                </g>
              </g>
              {[-23, 23].map((ex, i) => (
                <g key={`ml-e-${i}`} transform={`translate(${ex}, -156) scale(${i === 0 ? 1 : -1}, ${eyeScaleY.toFixed(3)})`}>
                  <path d="M -26 -22 Q -2 -16 20 2 Q 2 22 -18 16 Q -26 -2 -26 -22 Z" fill="#B84A42" stroke={WARM_INK} strokeWidth={4.6} strokeLinejoin="round" />
                  <path d="M -21 -16 Q -2 -11 14 2 Q 0 15 -14 11 Q -20 -2 -21 -16 Z" fill="#FAF6EE" />
                </g>
              ))}
            </g>

            {holdingBurger ? (
              <FoilBurgerProp x={rightTarget.x + 28} y={rightTarget.y - 34} scale={0.74} rotationDeg={-12} frame={frame} glowIntensity={0.95} />
            ) : null}
          </g>
        </PaperCutoutGroup>
      </g>
    </g>
  );
};

export const BurgerPeterRig: React.FC<BurgerRigCommonProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  frame,
  acting,
  leftGesture = "openExplain",
  rightGesture = "facepalm",
  leftTarget = { x: -64, y: 78 },
  rightTarget = { x: 24, y: -158 },
  showShadow = true,
  bodyRotateDeg = 0,
}) => {
  const uid = sanitizeSvgId(useId());
  const headClip = `pt-hc-${uid}`;
  const torsoClip = `pt-tc-${uid}`;
  const shoulderY = -46 + acting.shoulderLift;
  const eyeScaleY = acting.blink ? 0.14 : acting.expression === "shocked" ? 1.26 : 0.92;
  const useLeftRest = leftGesture === "openExplain" || leftGesture === "palmUpShrug";
  const useRightRest = rightGesture === "openExplain" || rightGesture === "palmUpShrug";

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${bodyRotateDeg.toFixed(2)}) scale(${scale.toFixed(4)})`}>
      {showShadow ? <ellipse cx={0} cy={296} rx={94} ry={18} fill="#18121E" opacity={0.32} /> : null}
      <g transform={fullBodyTransform(acting, 294)}>
        <defs>
          <clipPath id={headClip}>
            <ellipse cx={0} cy={-160} rx={58} ry={66} />
          </clipPath>
          <clipPath id={torsoClip}>
            <path d="M -58 -62 Q -52 14 -36 100 L 36 100 Q 52 14 58 -62 Q 0 -78 -58 -62 Z" />
          </clipPath>
        </defs>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} rimColor="#F4EEE1" shadowDx={5} shadowDy={8} shadowBlur={5}>
          <path d="M -24 96 L -28 182" fill="none" stroke={WARM_INK} strokeWidth={38} strokeLinecap="round" />
          <path d="M -28 182 L -34 266" fill="none" stroke={WARM_INK} strokeWidth={30} strokeLinecap="round" />
          <path d="M -24 96 L -28 182" fill="none" stroke="#446284" strokeWidth={28} strokeLinecap="round" />
          <path d="M -28 182 L -34 266" fill="none" stroke="#446284" strokeWidth={21} strokeLinecap="round" />
          <path d="M -31 208 L -34 266" fill="none" stroke="#B84A42" strokeWidth={22} strokeLinecap="round" />
          <path d="M 24 96 L 28 182" fill="none" stroke={WARM_INK} strokeWidth={38} strokeLinecap="round" />
          <path d="M 28 182 L 34 266" fill="none" stroke={WARM_INK} strokeWidth={30} strokeLinecap="round" />
          <path d="M 24 96 L 28 182" fill="none" stroke="#446284" strokeWidth={28} strokeLinecap="round" />
          <path d="M 28 182 L 34 266" fill="none" stroke="#446284" strokeWidth={21} strokeLinecap="round" />
          <path d="M 31 208 L 34 266" fill="none" stroke="#B84A42" strokeWidth={22} strokeLinecap="round" />
          <ShadowEdgeEllipse cx={-40} cy={278} rx={28} ry={14} fill="#B84A42" baseWidth={3.8} />
          <ShadowEdgeEllipse cx={40} cy={278} rx={28} ry={14} fill="#B84A42" baseWidth={3.8} />
          <SplitPinJoint cx={-24} cy={98} radius={4.2} variant="brass" />
          <SplitPinJoint cx={24} cy={98} radius={4.2} variant="brass" />

          <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)}) scale(1, ${(1 + acting.breathing).toFixed(4)})`}>
            {useLeftRest ? (
              <PaperCutRestingArm
                shoulder={{ x: -50, y: shoulderY }}
                handTarget={leftTarget}
                upperLen={72}
                lowerLen={66}
                bendDir={1}
                sleeveColor="#446284"
                sleeveHighlight="#6183A8"
                forearmTint="#B84A42"
                handColor="#B84A42"
                handPose="fist"
                thickness={24}
                pinVariant="brass"
              />
            ) : (
              <ArticulatedGestureArm
                side="left"
                shoulder={{ x: -50, y: shoulderY }}
                handTarget={leftTarget}
                gesture={leftGesture}
                upperLen={74}
                lowerLen={70}
                sleeveColor="#446284"
                sleeveShade="#2D435C"
                sleeveHighlight="#6183A8"
                cuffColor="#B84A42"
                skinColor="#B84A42"
                skinShade="#842F2A"
                skinHighlight="#D46E64"
                handScale={1.08}
                frame={frame}
                triggerFrame={acting.gestureTriggerFrame}
                handMotionScale={acting.handMotionScale}
              />
            )}

            <ShadowEdgePath d="M -58 -62 Q -52 14 -36 100 L 36 100 Q 52 14 58 -62 Q 0 -78 -58 -62 Z" fill="#B84A42" baseWidth={4.4} />
            <g clipPath={`url(#${torsoClip})`}>
              <path d="M -62 -24 Q -28 -6 -24 104 L -62 104 Z" fill="#446284" />
              <path d="M 62 -24 Q 28 -6 24 104 L 62 104 Z" fill="#446284" />
              <path d="M -32 90 L 32 90 L 36 106 L -36 106 Z" fill="#B84A42" stroke={WARM_INK} strokeWidth={2.5} />
              <path d="M -18 -68 L -12 84 M 0 -70 L 0 88 M 18 -68 L 12 84 M -44 -26 Q 0 -10 44 -26 M -38 22 Q 0 36 38 22" fill="none" stroke="#6C2B27" strokeWidth={1.8} opacity={0.48} />
            </g>
            <ellipse cx={0} cy={-6} rx={9} ry={13} fill={WARM_INK} />
            <path d="M -8 -12 L -22 -24 M 8 -12 L 22 -24 M -9 -2 L -24 -2 M 9 -2 L 24 -2 M -8 8 L -20 22 M 8 8 L 20 22" stroke={WARM_INK} strokeWidth={2.8} strokeLinecap="round" />

            <ShadowEdgeRect x={-16} y={-98} width={32} height={38} rx={10} fill="#9D3B35" baseWidth={3.4} />
            <g transform={`translate(0, ${(acting.headBobY - 90).toFixed(1)}) rotate(${acting.headTiltDeg.toFixed(2)}) translate(0, 90)`}>
              <ShadowEdgeEllipse cx={0} cy={-160} rx={58} ry={66} fill="#B84A42" baseWidth={4.4} />
              <g clipPath={`url(#${headClip})`}>
                <ellipse cx={-24} cy={-184} rx={32} ry={34} fill="#D46E64" opacity={0.48} />
                <g fill="none" stroke="#6C2B27" strokeWidth={1.85} opacity={0.55}>
                  <path d="M 0 -226 L 0 -94" />
                  <path d="M -26 -220 Q -14 -160 -22 -98" />
                  <path d="M 26 -220 Q 14 -160 22 -98" />
                  <path d="M -54 -180 Q 0 -166 54 -180" />
                  <path d="M -56 -148 Q 0 -134 56 -148" />
                  <path d="M -50 -116 Q 0 -104 50 -116" />
                </g>
              </g>
              {[-23, 23].map((ex, i) => (
                <g key={`pt-e-${i}`} transform={`translate(${ex}, -158) scale(${i === 0 ? 1 : -1}, ${eyeScaleY.toFixed(3)})`}>
                  <path d="M -22 -14 Q -4 -26 19 -2 Q 4 21 -17 16 Q -26 6 -22 -14 Z" fill={WARM_INK} stroke={WARM_INK} strokeWidth={6} strokeLinejoin="round" />
                  <path d="M -18 -10 Q -4 -20 14 -1 Q 2 16 -13 11 Q -20 3 -18 -10 Z" fill="#FAF6EE" />
                </g>
              ))}
            </g>

            {useRightRest ? (
              <PaperCutRestingArm
                shoulder={{ x: 50, y: shoulderY }}
                handTarget={{ x: 64, y: 78 }}
                upperLen={72}
                lowerLen={66}
                bendDir={-1}
                sleeveColor="#446284"
                sleeveHighlight="#6183A8"
                forearmTint="#B84A42"
                handColor="#B84A42"
                handPose="fist"
                thickness={24}
                pinVariant="brass"
              />
            ) : (
              <ArticulatedGestureArm
                side="right"
                shoulder={{ x: 50, y: shoulderY }}
                handTarget={rightTarget}
                gesture={rightGesture}
                upperLen={74}
                lowerLen={70}
                sleeveColor="#446284"
                sleeveShade="#2D435C"
                sleeveHighlight="#6183A8"
                cuffColor="#B84A42"
                skinColor="#B84A42"
                skinShade="#842F2A"
                skinHighlight="#D46E64"
                handScale={1.08}
                frame={frame}
                triggerFrame={acting.gestureTriggerFrame}
                handMotionScale={acting.handMotionScale}
              />
            )}
          </g>
        </PaperCutoutGroup>
      </g>
    </g>
  );
};

/* ============================================================================
 * 3. MOLECULE MAN / OWEN REECE (`BurgerOwenRig`)
 * ============================================================================ */

export const BurgerOwenRig: React.FC<
  BurgerRigCommonProps & { powerGlow?: boolean; chewing?: boolean; starving?: boolean }
> = ({
  x = 0,
  y = 0,
  scale = 1,
  frame,
  acting,
  leftGesture = "openExplain",
  rightGesture = "openExplain",
  leftTarget = { x: -72, y: 74 },
  rightTarget = { x: 72, y: 74 },
  powerGlow = false,
  chewing = false,
  starving = false,
  showShadow = true,
  bodyRotateDeg = 0,
}) => {
  const uid = sanitizeSvgId(useId());
  const auraId = `ow-au-${uid}`;
  const shoulderY = -44 + acting.shoulderLift;
  const chewSquash = chewing ? Math.sin(frame * 0.65) * 4 : 0;
  const skin = "#EBC09D";
  const useLeftRest = leftGesture === "openExplain" || leftGesture === "palmUpShrug";
  const useRightRest = rightGesture === "openExplain" || rightGesture === "palmUpShrug";
  const resolvedRightTarget =
    rightGesture === "chinRub"
      ? { x: 54, y: -112 }
      : rightGesture === "facepalm"
        ? { x: 24, y: -154 }
        : rightTarget;
  const eyeMood = chewing
    ? "happy"
    : starving || acting.expression === "worried"
      ? "worried"
      : acting.expression === "smug"
        ? "smug"
        : acting.expression === "shocked"
          ? "shocked"
          : acting.expression === "deadpan"
            ? "deadpan"
            : "neutral";

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${bodyRotateDeg.toFixed(2)}) scale(${scale.toFixed(4)})`}>
      {powerGlow ? (
        <>
          <defs>
            <radialGradient id={auraId} cx="50%" cy="46%" r="50%">
              <stop offset="0%" stopColor="#52E5A8" stopOpacity={0.58} />
              <stop offset="54%" stopColor="#FDE047" stopOpacity={0.18} />
              <stop offset="100%" stopColor="#52E5A8" stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx={0} cy={-40} r={240} fill={`url(#${auraId})`} />
        </>
      ) : null}
      {showShadow ? <ellipse cx={0} cy={286} rx={94} ry={18} fill="#18121E" opacity={0.32} /> : null}
      <g transform={fullBodyTransform(acting, 284)}>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} rimColor="#F4EEE1" shadowDx={5} shadowDy={8} shadowBlur={5}>
          {/* Ragged cellar pants & bare/slippered feet */}
          <ShadowEdgePath d="M -38 92 L -12 92 L -16 250 L -42 250 Z" fill="#5D5566" baseWidth={4} />
          <ShadowEdgePath d="M 12 92 L 38 92 L 42 250 L 16 250 Z" fill="#5D5566" baseWidth={4} />
          <ShadowEdgeEllipse cx={-34} cy={266} rx={26} ry={14} fill="#8B6F52" baseWidth={3.6} />
          <ShadowEdgeEllipse cx={34} cy={266} rx={26} ry={14} fill="#8B6F52" baseWidth={3.6} />

          <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)}) scale(1, ${(1 + acting.breathing).toFixed(4)})`}>
            {useLeftRest ? (
              <PaperCutRestingArm
                shoulder={{ x: -48, y: shoulderY }}
                handTarget={leftTarget}
                upperLen={72}
                lowerLen={68}
                bendDir={1}
                sleeveColor="#60755C"
                sleeveHighlight="#859E80"
                cuffColor="#859E80"
                handColor={powerGlow ? "#68B894" : skin}
                handPose="mitten"
                thickness={23}
              />
            ) : (
              <ArticulatedGestureArm
                side="left"
                shoulder={{ x: -48, y: shoulderY }}
                handTarget={leftTarget}
                gesture={leftGesture}
                upperLen={72}
                lowerLen={68}
                sleeveColor="#60755C"
                sleeveShade="#42543F"
                sleeveHighlight="#859E80"
                cuffColor="#859E80"
                skinColor={powerGlow ? "#68B894" : skin}
                skinShade="#C4906B"
                skinHighlight="#FDE8D4"
                handScale={1.06}
                frame={frame}
                triggerFrame={acting.gestureTriggerFrame}
                handMotionScale={acting.handMotionScale}
              />
            )}
            {useRightRest ? (
              <PaperCutRestingArm
                shoulder={{ x: 48, y: shoulderY }}
                handTarget={resolvedRightTarget}
                upperLen={72}
                lowerLen={68}
                bendDir={-1}
                sleeveColor="#60755C"
                sleeveHighlight="#859E80"
                cuffColor="#859E80"
                handColor={powerGlow ? "#68B894" : skin}
                handPose="fist"
                thickness={23}
              />
            ) : (
              <ArticulatedGestureArm
                side="right"
                shoulder={{ x: 48, y: shoulderY }}
                handTarget={resolvedRightTarget}
                gesture={rightGesture}
                upperLen={72}
                lowerLen={68}
                sleeveColor="#60755C"
                sleeveShade="#42543F"
                sleeveHighlight="#859E80"
                cuffColor="#859E80"
                skinColor={powerGlow ? "#68B894" : skin}
                skinShade="#C4906B"
                skinHighlight="#FDE8D4"
                handScale={1.06}
                frame={frame}
                triggerFrame={acting.gestureTriggerFrame}
                handMotionScale={acting.handMotionScale}
              />
            )}

            {/* Olive Molecule Man tunic */}
            <ShadowEdgePath d="M -58 -60 Q 0 -74 58 -60 L 48 100 L 22 92 L 0 106 L -24 92 L -48 100 Z" fill="#60755C" baseWidth={4.2} />
            <path d="M -18 -64 L 0 -18 L 18 -64" fill="#325859" stroke={WARM_INK} strokeWidth={3} />
            {/* Tiny comedic stomach-rumble wave lines when starving */}
            {starving ? (
              <g fill="none" stroke="#E5C675" strokeWidth={4} strokeLinecap="round">
                <path d={`M -68 ${(32 + Math.sin(frame * 0.5) * 4).toFixed(1)} Q -82 44 -68 56`} />
                <path d={`M 68 ${(32 + Math.cos(frame * 0.5) * 4).toFixed(1)} Q 82 44 68 56`} />
              </g>
            ) : null}

            {/* Head + wild disheveled hair */}
            <ShadowEdgeRect x={-18} y={-96} width={36} height={38} rx={10} fill="#C99874" baseWidth={3.4} />
            <g transform={`translate(0, ${(acting.headBobY - 88).toFixed(1)}) rotate(${acting.headTiltDeg.toFixed(2)}) translate(0, 88)`}>
              {/* Wild spiky brown hair behind face */}
              <ShadowEdgePath
                d="M -78 -178 L -88 -216 L -54 -212 L -56 -254 L -18 -234 L 12 -262 L 32 -232 L 72 -246 L 62 -208 L 88 -196 L 64 -162 Z"
                fill="#594030"
                baseWidth={3.8}
              />
              <ShadowEdgePath d="M -64 -158 Q -66 -218 0 -224 Q 66 -218 64 -158 Q 62 -98 0 -92 Q -62 -98 -64 -158 Z" fill={skin} baseWidth={4.2} />
              {/* Puffy chewing cheeks */}
              {chewing ? (
                <>
                  <ellipse cx={-34} cy={-124 + chewSquash * 0.4} rx={18} ry={14} fill="#F3CBB0" stroke={WARM_INK} strokeWidth={2.8} />
                  <ellipse cx={34} cy={-124 - chewSquash * 0.4} rx={18} ry={14} fill="#F3CBB0" stroke={WARM_INK} strokeWidth={2.8} />
                </>
              ) : null}
              {/* Iconic Molecule Man forehead lightning bolts */}
              <path d="M -26 -208 L -18 -196 L -28 -192 L -16 -180" fill="none" stroke="#5EBA96" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
              <path d="M 26 -208 L 18 -196 L 28 -192 L 16 -180" fill="none" stroke="#5EBA96" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />

              {/* Clean Chessboard-benchmark storybook eyes (zero bug-eyes!) */}
              <StorybookEyesPair
                leftX={-22}
                rightX={22}
                y={-158}
                rx={12}
                ry={11.5}
                skinColor={skin}
                irisColor={powerGlow ? "#1E8560" : "#3E6288"}
                gazeX={acting.gazeX}
                gazeY={acting.gazeY}
                blink={acting.blink}
                mood={eyeMood}
                browColor="#463226"
                browYOffset={-22}
                browWidth={26}
                browThickness={5.8}
                browTiltLeft={starving ? -13 : acting.browTiltLeftDeg * 0.55}
                browTiltRight={starving ? 13 : acting.browTiltRightDeg * 0.55}
              />
              {/* Mouth */}
              {chewing ? (
                <path d={`M -20 ${(-122 + chewSquash * 0.5).toFixed(1)} Q 0 ${(-110 + chewSquash).toFixed(1)} 20 ${(-122 + chewSquash * 0.5).toFixed(1)}`} fill="none" stroke={WARM_INK} strokeWidth={4.2} strokeLinecap="round" />
              ) : starving ? (
                <path d="M -22 -118 Q -10 -128 0 -120 Q 10 -128 22 -118" fill="none" stroke={WARM_INK} strokeWidth={4} strokeLinecap="round" />
              ) : (
                <path d="M -18 -120 Q 0 -114 18 -124" fill="none" stroke={WARM_INK} strokeWidth={4} strokeLinecap="round" />
              )}
            </g>
          </g>
        </PaperCutoutGroup>
      </g>
    </g>
  );
};

/* ============================================================================
 * 4. ROVER HOST NARRATOR (`BurgerHostRig` — matches RoverV23MotionTest brand)
 * ============================================================================ */

export const BurgerHostRig: React.FC<BurgerRigCommonProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  frame,
  acting,
  leftGesture = "openExplain",
  rightGesture = "openExplain",
  leftTarget = { x: -68, y: 76 },
  rightTarget = { x: 74, y: 74 },
  showShadow = true,
  bodyRotateDeg = 0,
}) => {
  const skin = "#E6B490";
  const blazer = "#2E607A";
  const hair = "#362738";
  const eyeY = -166;
  const shoulderY = -48 + acting.shoulderLift;
  const useLeftRest = leftGesture === "openExplain" || leftGesture === "palmUpShrug";
  const useRightRest = rightGesture === "openExplain" || rightGesture === "palmUpShrug";
  const resolvedRightTarget = rightGesture === "thumbsUpClear" ? { x: 118, y: -112 } : rightTarget;
  const eyeMood =
    acting.expression === "deadpan"
      ? "deadpan"
      : acting.expression === "smug"
        ? "smug"
        : acting.expression === "shocked"
          ? "shocked"
          : acting.expression === "worried"
            ? "worried"
            : acting.expression === "confident"
              ? "confident"
              : "neutral";

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${bodyRotateDeg.toFixed(2)}) scale(${scale.toFixed(4)})`}>
      {showShadow ? <ellipse cx={0} cy={312} rx={104} ry={20} fill="#18121E" opacity={0.32} /> : null}
      <g transform={fullBodyTransform(acting, 308)}>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} rimColor="#F4EEE1" shadowDx={5} shadowDy={9} shadowBlur={5.5}>
          <ShadowEdgePath d="M -40 96 L -12 96 L -16 266 L -48 266 Z" fill="#323846" baseWidth={4} />
          <ShadowEdgePath d="M 12 96 L 40 96 L 48 266 L 16 266 Z" fill="#323846" baseWidth={4} />
          <ShadowEdgePath d="M -52 262 L -14 262 L -10 306 Q -44 318 -72 304 Z" fill="#6C4330" baseWidth={4} />
          <ShadowEdgePath d="M 14 262 L 52 262 Q 68 278 72 304 Q 44 318 10 306 Z" fill="#6C4330" baseWidth={4} />

          <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)}) scale(1, ${(1 + acting.breathing).toFixed(4)})`}>
            {useLeftRest ? (
              <PaperCutRestingArm
                shoulder={{ x: -50, y: shoulderY }}
                handTarget={leftTarget}
                upperLen={74}
                lowerLen={68}
                bendDir={1}
                sleeveColor={blazer}
                sleeveHighlight="#5E93AE"
                cuffColor="#F6F0E3"
                handColor={skin}
                handPose="fist"
                thickness={24}
              />
            ) : (
              <ArticulatedGestureArm
                side="left"
                shoulder={{ x: -50, y: shoulderY }}
                handTarget={leftTarget}
                gesture={leftGesture}
                upperLen={78}
                lowerLen={74}
                sleeveColor={blazer}
                sleeveShade="#1D3F52"
                sleeveHighlight="#5E93AE"
                cuffColor="#F6F0E3"
                skinColor={skin}
                skinShade="#CE8B61"
                skinHighlight="#FDE0C6"
                handScale={1.1}
                frame={frame}
                triggerFrame={acting.gestureTriggerFrame}
                handMotionScale={acting.handMotionScale}
                headCenter={{ x: 0, y: -162 }}
                headRadius={72}
              />
            )}
            {useRightRest ? (
              <PaperCutRestingArm
                shoulder={{ x: 50, y: shoulderY }}
                handTarget={resolvedRightTarget}
                upperLen={74}
                lowerLen={68}
                bendDir={-1}
                sleeveColor={blazer}
                sleeveHighlight="#5E93AE"
                cuffColor="#F6F0E3"
                handColor={skin}
                handPose="fist"
                thickness={24}
              />
            ) : (
              <ArticulatedGestureArm
                side="right"
                shoulder={{ x: 50, y: shoulderY }}
                handTarget={resolvedRightTarget}
                gesture={rightGesture}
                upperLen={78}
                lowerLen={74}
                sleeveColor={blazer}
                sleeveShade="#1D3F52"
                sleeveHighlight="#5E93AE"
                cuffColor="#F6F0E3"
                skinColor={skin}
                skinShade="#CE8B61"
                skinHighlight="#FDE0C6"
                handScale={1.1}
                frame={frame}
                triggerFrame={acting.gestureTriggerFrame}
                handMotionScale={acting.handMotionScale}
                headCenter={{ x: 0, y: -162 }}
                headRadius={72}
              />
            )}

            <ShadowEdgePath d="M -68 -68 Q 0 -86 68 -68 L 56 104 Q 0 116 -56 104 Z" fill={blazer} baseWidth={4.2} />
            <path d="M -26 -72 L 0 14 L 26 -72 Z" fill="#F6F0E3" stroke={WARM_INK} strokeWidth={3.4} strokeLinejoin="round" />
            <path d="M -7 -54 L 7 -54 L 11 4 L 0 22 L -11 4 Z" fill="#B85343" stroke={WARM_INK} strokeWidth={2.8} />
            <SplitPinJoint cx={0} cy={46} radius={4.4} variant="brass" />
            <SplitPinJoint cx={0} cy={76} radius={4.4} variant="brass" />
            <ShadowEdgeRect x={-56} y={92} width={112} height={18} rx={4} fill="#5C3B28" baseWidth={3.2} />
            <rect x={-14} y={89} width={28} height={24} rx={5} fill="#CFA656" stroke={WARM_INK} strokeWidth={3} />
            <ShadowEdgeRect x={-20} y={-106} width={40} height={42} rx={10} fill="#CE8B61" baseWidth={3.6} />

            <g transform={`translate(0, ${(acting.headBobY - 96).toFixed(1)}) rotate(${acting.headTiltDeg.toFixed(2)}) translate(0, 96)`}>
              <ShadowEdgePath d="M -70 -164 Q -72 -232 0 -238 Q 72 -232 70 -164 Q 68 -98 0 -92 Q -68 -98 -70 -164 Z" fill={skin} baseWidth={4.2} />
              <ShadowEdgePath d="M -74 -176 Q -78 -244 -18 -254 Q 24 -264 56 -246 Q 78 -232 74 -176 Q 60 -204 28 -206 Q -8 -208 -34 -194 Q -58 -204 -74 -176 Z" fill={hair} baseWidth={3.8} />
              <StorybookEyesPair
                leftX={-24}
                rightX={24}
                y={eyeY}
                rx={12}
                ry={12}
                skinColor={skin}
                irisColor="#2E6478"
                gazeX={acting.gazeX}
                gazeY={acting.gazeY}
                blink={acting.blink}
                mood={eyeMood}
                browColor={hair}
                browYOffset={-24}
                browWidth={28}
                browThickness={6.4}
                browTiltLeft={acting.browTiltLeftDeg * 0.55}
                browTiltRight={acting.browTiltRightDeg * 0.55}
              />
              {acting.expression === "shocked" ? (
                <ellipse cx={0} cy={-120} rx={12} ry={14} fill="#5C2029" stroke={WARM_INK} strokeWidth={3.8} />
              ) : acting.expression === "smug" ? (
                <path d="M -16 -119 Q 4 -116 20 -128" fill="none" stroke={WARM_INK} strokeWidth={4.2} strokeLinecap="round" />
              ) : acting.expression === "worried" ? (
                <path d="M -18 -116 Q -4 -128 8 -118 Q 16 -114 22 -121" fill="none" stroke={WARM_INK} strokeWidth={4.0} strokeLinecap="round" />
              ) : acting.expression === "confident" ? (
                <path
                  d={`M -20 -122 Q 2 ${(-108 - (acting.mouthOpen > 0.08 ? Math.abs(Math.sin(frame * 0.35)) * 7 : 0)).toFixed(1)} 22 -126`}
                  fill={acting.mouthOpen > 0.12 ? "#5C2029" : "none"}
                  stroke={WARM_INK}
                  strokeWidth={4.2}
                  strokeLinecap="round"
                />
              ) : !acting.deadpanFreeze && acting.mouthOpen > 0.08 ? (
                <ellipse cx={0} cy={-120} rx={13} ry={(5 + Math.abs(Math.sin(frame * 0.38)) * 6).toFixed(1)} fill="#5C2029" stroke={WARM_INK} strokeWidth={3.6} />
              ) : (
                <line x1={-16} y1={-122} x2={16} y2={-122} stroke={WARM_INK} strokeWidth={4.2} strokeLinecap="round" />
              )}
            </g>
          </g>
        </PaperCutoutGroup>
      </g>
    </g>
  );
};
