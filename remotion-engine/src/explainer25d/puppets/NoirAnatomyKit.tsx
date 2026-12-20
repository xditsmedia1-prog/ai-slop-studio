import React, { useId } from "react";
import {
  NOIR_INK_CONTOUR,
  buildTaperedLimbWithShadow,
  computeFollowThroughLag,
  type Point2D,
} from "./noirMotionV2";
import {
  NoirVisemeMouth,
  solveTwoBoneIK,
  type ComputedLightVector,
  type NoirMouthMood,
  type VisemeId,
} from "./noirShotKit";
import { clamp, isBlinking } from "./puppetCraft";

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/* ============================================================================
 * 1. SCULPTED CHIAROSCURO HEAD BASE (ZERO O_O EYES)
 * ============================================================================ */

export interface NoirSculptedHeadBaseProps {
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  tiltDeg?: number;
  lightVector?: ComputedLightVector;
  skinLit?: string;
  skinMid?: string;
  skinShadow?: string;
  irisColor?: string;
  gazeX?: number;
  gazeY?: number;
  blinkSeed?: number;
  viseme?: VisemeId;
  mood?: NoirMouthMood;
  showScar?: boolean;
  childrenHair?: React.ReactNode;
}

/**
 * High-craft graphic-novel sculpted head with angular jaw/cheekbone planes,
 * half-face chiaroscuro shadow mask, narrowed expressive eyes tracking `lightVector`
 * + `gazeX/gazeY`, deterministic blink support, optional cheek scar, and `NoirVisemeMouth`.
 */
export const NoirSculptedHeadBase: React.FC<NoirSculptedHeadBaseProps> = ({
  frame,
  x = 0,
  y = 0,
  scale = 1,
  tiltDeg = 0,
  lightVector,
  skinLit = "#DF9263",
  skinMid = "#B26A43",
  skinShadow = "#2C1612",
  irisColor = "#2E78C7",
  gazeX = 0,
  gazeY = 0,
  blinkSeed = 17,
  viseme = "X",
  mood = "stern",
  showScar = false,
  childrenHair,
}) => {
  const uid = sanitizeSvgId(useId());
  const blinking = isBlinking(frame, blinkSeed);
  const rimSide = lightVector?.rimSide ?? "right";
  const rimHex = lightVector?.accentHex ?? "#FFAE42";
  const clDx = lightVector?.catchlightDx ?? 2.2;
  const clDy = lightVector?.catchlightDy ?? -1.8;
  const gx = clamp(gazeX, -5, 5);
  const gy = clamp(gazeY, -4, 4);

  const eyeOpen = mood === "shocked" ? 13 : mood === "furious" ? 8 : 10;
  const browDrop = mood === "furious" ? 10 : mood === "shocked" ? -6 : 5;
  const faceClipId = `noir-head-clip-${uid}`;
  const skinGradId = `noir-head-skin-${uid}`;

  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)}) rotate(${tiltDeg.toFixed(2)})`}>
      <defs>
        <linearGradient
          id={skinGradId}
          x1={rimSide === "left" ? "100%" : "0%"}
          y1={rimSide === "top" ? "100%" : "10%"}
          x2={rimSide === "left" ? "0%" : "100%"}
          y2={rimSide === "top" ? "0%" : "85%"}
        >
          <stop offset="0%" stopColor={skinShadow} />
          <stop offset="48%" stopColor={skinMid} />
          <stop offset="86%" stopColor={skinLit} />
          <stop offset="100%" stopColor={rimHex} />
        </linearGradient>
        <clipPath id={faceClipId}>
          <path d="M -98 -132 C -104 -206 104 -206 98 -132 L 90 -24 Q 82 72 0 104 Q -82 72 -90 -24 Z" />
        </clipPath>
      </defs>

      {/* Ears */}
      <ellipse cx={-98} cy={-24} rx={15} ry={28} fill={rimSide === "left" ? skinLit : skinShadow} stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
      <ellipse cx={98} cy={-24} rx={15} ry={28} fill={rimSide === "right" ? skinLit : skinShadow} stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />

      {/* Sculpted angular jawline & skull */}
      <path
        d="M -98 -132 C -104 -206 104 -206 98 -132 L 90 -24 Q 82 72 0 104 Q -82 72 -90 -24 Z"
        fill={`url(#${skinGradId})`}
        stroke={NOIR_INK_CONTOUR}
        strokeWidth={5.5}
        strokeLinejoin="round"
      />

      {/* Half-face chiaroscuro shadow mask & hard rim highlight */}
      <g clipPath={`url(#${faceClipId})`}>
        {rimSide === "left" ? (
          <>
            <path d="M 10 -206 L 112 -206 L 112 114 L -8 114 L 18 22 L 4 -34 L 22 -96 Z" fill="#180D14" opacity={0.58} />
            <path d="M -78 -132 L -94 -24 L -80 56 L -60 66 L -74 -24 L -60 -132 Z" fill={rimHex} opacity={0.78} />
          </>
        ) : (
          <>
            <path d="M -10 -206 L -112 -206 L -112 114 L 8 114 L -18 22 L -4 -34 L -22 -96 Z" fill="#180D14" opacity={0.58} />
            <path d="M 78 -132 L 94 -24 L 80 56 L 60 66 L 74 -24 L 60 -132 Z" fill={rimHex} opacity={0.78} />
          </>
        )}
        {/* Cheekbone shadow planes */}
        <path d="M -72 6 L -34 18 L -58 46 Z M 72 6 L 34 18 L 58 46 Z" fill={skinShadow} opacity={0.34} />
      </g>

      {/* Optional battle scar slicing brow/cheek */}
      {showScar && (
        <g>
          <path d="M -54 -72 L -40 -14 L -30 22" fill="none" stroke="#4D121D" strokeWidth={5.5} strokeLinecap="round" />
          <path d="M -51 -71 L -37 -14 L -27 21" fill="none" stroke="#F0A59B" strokeWidth={1.8} strokeLinecap="round" opacity={0.82} />
        </g>
      )}

      {/* Narrowed expressive graphic-novel eyes (never round O_O circles) */}
      {[-40, 40].map((ex, i) => (
        <g key={ex} transform={`translate(${ex} -28)`}>
          {blinking ? (
            <path d="M -24 0 Q 0 6 24 0" fill="none" stroke={NOIR_INK_CONTOUR} strokeWidth={5} strokeLinecap="round" />
          ) : (
            <g>
              <path
                d={`M -25 ${-eyeOpen * 0.35} Q 0 ${-eyeOpen * 0.95} 25 ${-eyeOpen * 0.25} L 22 ${eyeOpen * 0.65} Q 0 ${eyeOpen * 0.85} -22 ${eyeOpen * 0.55} Z`}
                fill="#F1F5F9"
                stroke={NOIR_INK_CONTOUR}
                strokeWidth={3.8}
                strokeLinejoin="round"
              />
              <circle cx={gx} cy={gy} r={6.8} fill={irisColor} />
              <circle cx={gx} cy={gy} r={3.2} fill={NOIR_INK_CONTOUR} />
              {/* Dual light-vector catchlights */}
              <circle cx={gx + clDx * 0.7} cy={gy + clDy * 0.7} r={2.2} fill="#FFFFFF" />
              <circle cx={gx - clDx * 0.35} cy={gy - clDy * 0.35} r={1.1} fill={rimHex} opacity={0.85} />
            </g>
          )}
          {/* Tapered wedge brow */}
          <path
            d={
              i === 0
                ? `M -30 ${-16 - browDrop * 0.3} L 24 ${-10 + browDrop} L 20 ${-2 + browDrop} L -28 ${-6 - browDrop * 0.2} Z`
                : `M 30 ${-16 - browDrop * 0.3} L -24 ${-10 + browDrop} L -20 ${-2 + browDrop} L 28 ${-6 - browDrop * 0.2} Z`
            }
            fill={NOIR_INK_CONTOUR}
            stroke={NOIR_INK_CONTOUR}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </g>
      ))}

      {/* Sculpted nose bridge */}
      <path d="M -2 -22 L 8 18 L -4 25" fill="none" stroke={skinShadow} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />

      {/* Integrated 9-shape viseme mouth */}
      <g transform="translate(0 58)">
        <NoirVisemeMouth viseme={viseme} mood={mood} scale={1.08} />
      </g>

      {/* Optional layered hair slot */}
      {childrenHair}
    </g>
  );
};

/* ============================================================================
 * 2. GROUNDED 3/4 BROAD-SHOULDERED TORSO
 * ============================================================================ */

export interface NoirBroadTorso34Props {
  x?: number;
  y?: number;
  scale?: number;
  suitColor?: string;
  suitShadow?: string;
  collarColor?: string;
  rimColor?: string;
  skinMid?: string;
  /** Optional harness/strap accent. */
  accentColor?: string;
}

/**
 * Broad-shouldered 3/4 graphic-novel torso with shaded neck bridge,
 * collar/armor panel seams, and heavy `#241726` shadow-side contour.
 */
export const NoirBroadTorso34: React.FC<NoirBroadTorso34Props> = ({
  x = 0,
  y = 0,
  scale = 1,
  suitColor = "#242C40",
  suitShadow = "#121622",
  collarColor = "#1B2030",
  rimColor = "#FFAE42",
  skinMid = "#B26A43",
  accentColor = "#475569",
}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
    {/* Shaded neck bridge */}
    <path
      d="M -46 -40 L 46 -40 L 58 26 L -58 26 Z"
      fill={skinMid}
      stroke={NOIR_INK_CONTOUR}
      strokeWidth={4.8}
    />
    <path d="M -46 -40 L 4 -40 L -8 26 L -58 26 Z" fill="#180D14" opacity={0.48} />

    {/* Broad 3/4 torso silhouette with heavy shadow-side contour */}
    <path
      d="M -242 360 Q -214 96 -108 18 L 108 18 Q 214 96 242 360 Z"
      fill={suitColor}
      stroke={NOIR_INK_CONTOUR}
      strokeWidth={6.5}
      strokeLinejoin="round"
    />
    {/* Cel-shaded left shadow block */}
    <path
      d="M -242 360 Q -214 96 -108 18 L -8 18 L -32 360 Z"
      fill={suitShadow}
      opacity={0.82}
    />
    {/* Armor / jacket panel seams */}
    <path
      d="M -138 56 L -74 340 M 138 56 L 74 340 M -86 124 L 86 124"
      fill="none"
      stroke={accentColor}
      strokeWidth={3.5}
      strokeLinecap="round"
      opacity={0.62}
    />
    {/* Directional shoulder rim edge */}
    <path
      d="M 108 20 Q 208 98 234 346"
      fill="none"
      stroke={rimColor}
      strokeWidth={6}
      strokeLinecap="round"
      opacity={0.88}
    />
    {/* Upturned collar */}
    <path
      d="M -98 14 Q 0 58 98 14 L 84 68 Q 0 108 -84 68 Z"
      fill={collarColor}
      stroke={NOIR_INK_CONTOUR}
      strokeWidth={5}
      strokeLinejoin="round"
    />
  </g>
);

/* ============================================================================
 * 3. ANALYTICAL 2-BONE IK ARM + 4 SCULPTED HAND POSES
 * ============================================================================ */

export type NoirHandPose = "fist" | "open" | "point" | "grip";

export interface NoirArticulatedArmIKProps {
  shoulder: Point2D;
  handTarget: Point2D;
  upperLen?: number;
  lowerLen?: number;
  bendDir?: 1 | -1;
  upperColor?: string;
  forearmColor?: string;
  handColor?: string;
  handPose?: NoirHandPose;
  upperWidth?: number;
  wristWidth?: number;
}

/**
 * Solves 2-bone analytical IK and renders tapered comic-noir upper/forearm limbs
 * via `buildTaperedLimbWithShadow` plus 4 sculpted hand poses (`fist | open | point | grip`).
 */
export const NoirArticulatedArmIK: React.FC<NoirArticulatedArmIKProps> = ({
  shoulder,
  handTarget,
  upperLen = 96,
  lowerLen = 84,
  bendDir = 1,
  upperColor = "#242C40",
  forearmColor = "#B26A43",
  handColor = "#DF9263",
  handPose = "fist",
  upperWidth = 42,
  wristWidth = 24,
}) => {
  const ik = solveTwoBoneIK(shoulder, handTarget, upperLen, lowerLen, bendDir);
  const midWidth = (upperWidth + wristWidth) * 0.56;
  const upperLimb = buildTaperedLimbWithShadow(ik.shoulder, ik.elbow, upperWidth, midWidth, 6 * bendDir);
  const lowerLimb = buildTaperedLimbWithShadow(ik.elbow, ik.hand, midWidth, wristWidth, -4 * bendDir);

  const renderHand = (): React.ReactNode => {
    switch (handPose) {
      case "open":
        return (
          <path
            d="M -8 -10 L 18 -14 L 22 -8 L 6 -4 L 24 -2 L 24 4 L 6 5 L 22 10 L 18 15 L -8 10 Z"
            fill={handColor}
            stroke={NOIR_INK_CONTOUR}
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
        );
      case "point":
        return (
          <path
            d="M -10 -10 L 28 -8 L 28 -1 L 6 0 L 10 10 L -10 10 Z"
            fill={handColor}
            stroke={NOIR_INK_CONTOUR}
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
        );
      case "grip":
        return (
          <g>
            <rect x={-10} y={-13} width={22} height={26} rx={7} fill={handColor} stroke={NOIR_INK_CONTOUR} strokeWidth={3.5} />
            <line x1={-4} y1={-5} x2={11} y2={-5} stroke={NOIR_INK_CONTOUR} strokeWidth={2.4} />
            <line x1={-4} y1={3} x2={11} y2={3} stroke={NOIR_INK_CONTOUR} strokeWidth={2.4} />
          </g>
        );
      case "fist":
      default:
        return (
          <g>
            <rect x={-9} y={-12} width={24} height={24} rx={8} fill={handColor} stroke={NOIR_INK_CONTOUR} strokeWidth={3.8} />
            <line x1={-2} y1={-4} x2={13} y2={-4} stroke={NOIR_INK_CONTOUR} strokeWidth={2.4} />
            <line x1={-2} y1={4} x2={13} y2={4} stroke={NOIR_INK_CONTOUR} strokeWidth={2.4} />
          </g>
        );
    }
  };

  return (
    <g>
      <path d={upperLimb.shadowD} fill={upperLimb.shadowInk} />
      <path d={upperLimb.d} fill={upperColor} stroke={NOIR_INK_CONTOUR} strokeWidth={4.2} />
      <path d={lowerLimb.shadowD} fill={lowerLimb.shadowInk} />
      <path d={lowerLimb.d} fill={forearmColor} stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
      <g transform={`translate(${ik.hand.x.toFixed(1)} ${ik.hand.y.toFixed(1)}) rotate(${ik.lowerAngleDeg.toFixed(1)})`}>
        {renderHand()}
      </g>
    </g>
  );
};

/* ============================================================================
 * 4. LAYERED GRAPHIC-NOVEL HAIR PACK (3 SILHOUETTES + FOLLOW-THROUGH LAG)
 * ============================================================================ */

export type NoirHairStyle = "swept_noir" | "nomad_shag" | "slick_commander";

export interface NoirLayeredHairPackProps {
  style: NoirHairStyle;
  frame: number;
  fps?: number;
  triggerFrame?: number;
  baseColor?: string;
  litColor?: string;
  rimColor?: string;
  lagFrames?: number;
}

/**
 * Three tousled graphic-novel hair silhouettes (`swept_noir | nomad_shag | slick_commander`)
 * with rim highlights and `2–3f` lagged hair-lock sway driven by `computeFollowThroughLag`.
 */
export const NoirLayeredHairPack: React.FC<NoirLayeredHairPackProps> = ({
  style,
  frame,
  fps = 30,
  triggerFrame = 0,
  baseColor = "#1F1715",
  litColor = "#4A362C",
  rimColor = "#FFAE42",
  lagFrames = 2,
}) => {
  const sway = (computeFollowThroughLag(frame, fps, triggerFrame, lagFrames, "capeSettle") - 0.5) * 6;
  const tx = Number((sway + Math.sin(frame * 0.08) * 1.8).toFixed(2));

  if (style === "nomad_shag") {
    return (
      <g transform={`translate(${tx} 0)`}>
        <path
          d="M -112 -64 C -126 -172 -82 -246 4 -242 C 88 -238 124 -172 108 -58 C 96 -104 78 -134 50 -148 C 28 -120 4 -110 -20 -120 C -44 -146 -68 -144 -90 -122 Z"
          fill={baseColor}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={5.2}
          strokeLinejoin="round"
        />
        <path d="M -26 -156 C -8 -110 14 -88 30 -74 C 4 -94 -18 -112 -42 -140 Z" fill={litColor} stroke={NOIR_INK_CONTOUR} strokeWidth={3} />
        <path d="M -4 -238 C 72 -232 114 -172 106 -76" fill="none" stroke={rimColor} strokeWidth={4.8} strokeLinecap="round" opacity={0.9} />
      </g>
    );
  }

  if (style === "slick_commander") {
    return (
      <g transform={`translate(${(tx * 0.4).toFixed(2)} 0)`}>
        <path
          d="M -104 -96 C -112 -184 -68 -226 0 -228 C 74 -226 112 -182 104 -94 L 90 -126 Q 48 -154 0 -144 Q -52 -156 -90 -126 Z"
          fill={baseColor}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        <path d="M -52 -198 Q 0 -216 58 -196 M -26 -176 Q 22 -192 70 -174" fill="none" stroke={litColor} strokeWidth={4.5} strokeLinecap="round" />
        <path d="M 10 -226 C 68 -220 102 -176 102 -106" fill="none" stroke={rimColor} strokeWidth={4.5} strokeLinecap="round" opacity={0.86} />
      </g>
    );
  }

  // Default: "swept_noir"
  return (
    <g transform={`translate(${tx} 0)`}>
      <path
        d="M -108 -72 C -122 -154 -96 -222 -30 -238 C 36 -252 118 -208 110 -86 L 94 -48 L 84 -106 C 64 -144 32 -148 4 -128 Q -18 -156 -48 -134 C -74 -146 -88 -126 -96 -74 Z"
        fill={baseColor}
        stroke={NOIR_INK_CONTOUR}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <path d="M -68 -164 C -36 -208 22 -224 72 -184 M -18 -192 C 20 -208 58 -198 84 -162" fill="none" stroke={litColor} strokeWidth={5} strokeLinecap="round" />
      <path d="M 12 -234 C 76 -220 112 -170 108 -96" fill="none" stroke={rimColor} strokeWidth={4.8} strokeLinecap="round" opacity={0.88} />
    </g>
  );
};
