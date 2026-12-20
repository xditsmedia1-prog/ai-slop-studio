import React, { useId } from "react";
import { solveTwoBoneIK, type VisemeId } from "./noirShotKit";
import { WARM_INK, clamp, getShadowOffsetProps, lerp } from "./puppetCraft";

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/* ============================================================================
 * 1. CLASSIC EYE-LEAD HEAD TURN & SECONDARY FOLLOW-THROUGH TIMING
 * ============================================================================ */

export interface EyeLeadState {
  gazeX: number;
  headAngleDeg: number;
  followThroughDeg: number;
  eyeProgress: number;
  headProgress: number;
  followProgress: number;
}

function easeOutCubic(u: number): number {
  const t = clamp(u, 0, 1);
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Classic 2D cartoon animation timing:
 * - Eyes dart **3 frames before** `triggerFrame`
 * - Head turns starting on `triggerFrame`
 * - Secondary hair/cape/collar follow-through trails **2–3 frames after** `triggerFrame`
 */
export function computeEyeLeadState(
  frame: number,
  triggerFrame: number,
  fromGazeX: number,
  toGazeX: number,
  headTurnDeg: number,
  options?: {
    eyeLeadFrames?: number;
    eyeDurationFrames?: number;
    headDurationFrames?: number;
    followLagFrames?: number;
    followDurationFrames?: number;
  },
): EyeLeadState {
  const eyeLead = Math.max(1, Math.round(options?.eyeLeadFrames ?? 3));
  const eyeDur = Math.max(1, Math.round(options?.eyeDurationFrames ?? 4));
  const headDur = Math.max(1, Math.round(options?.headDurationFrames ?? 8));
  const followLag = clamp(Math.round(options?.followLagFrames ?? 3), 2, 3);
  const followDur = Math.max(1, Math.round(options?.followDurationFrames ?? 10));

  const eyeProgress = easeOutCubic((frame - (triggerFrame - eyeLead)) / eyeDur);
  const headProgress = easeOutCubic((frame - triggerFrame) / headDur);
  const followProgress = easeOutCubic((frame - (triggerFrame + followLag)) / followDur);

  return {
    gazeX: Number(lerp(fromGazeX, toGazeX, eyeProgress).toFixed(3)),
    headAngleDeg: Number((headTurnDeg * headProgress).toFixed(3)),
    followThroughDeg: Number((headTurnDeg * followProgress).toFixed(3)),
    eyeProgress: Number(eyeProgress.toFixed(4)),
    headProgress: Number(headProgress.toFixed(4)),
    followProgress: Number(followProgress.toFixed(4)),
  };
}

/* ============================================================================
 * 2. BRIGHT 2D CARTOON 9-SHAPE PRESTON BLAIR VISEME MOUTH
 * ============================================================================ */

export type PuppetMouthMood = "happy" | "curious" | "determined" | "worried" | "neutral";

export interface PuppetVisemeMouthProps {
  viseme: VisemeId;
  mood?: PuppetMouthMood;
  scale?: number;
  /** Optional subtle blush/cheek squash-and-stretch multiplier on wide vowels D/E. */
  showCheeks?: boolean;
  cheekColor?: string;
}

/**
 * Bright, bold 2D cartoon 9-shape Preston Blair mouth renderer (`X`, `A–H`) using
 * `WARM_INK = "#241726"`, 2-tone cel tongue/teeth, and subtle cheek squash-and-stretch
 * on wide vowels (`D`/`E`). Pairs directly with `getActiveViseme` & `lookupPrebakedViseme`.
 */
export const PuppetVisemeMouth: React.FC<PuppetVisemeMouthProps> = ({
  viseme,
  mood = "neutral",
  scale = 1,
  showCheeks = true,
  cheekColor = "#FB7185",
}) => {
  const uid = sanitizeSvgId(useId());
  const isWideVowel = viseme === "D" || viseme === "E";
  const squashX = isWideVowel ? 1.08 : viseme === "F" ? 0.9 : 1.0;
  const stretchY = isWideVowel ? 1.06 : viseme === "F" ? 1.04 : 1.0;
  const mouthClipId = `pm-clip-${uid}`;

  const renderInnerMouth = (): React.ReactNode => {
    switch (viseme) {
      case "A":
        return (
          <path
            d="M -24 0 Q 0 -4 24 0 Q 0 5 -24 0 Z"
            fill="#9F1239"
            stroke={WARM_INK}
            strokeWidth={4.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      case "B":
        return (
          <g>
            <path
              d="M -26 -6 Q 0 -9 26 -6 Q 24 10 0 12 Q -24 10 -26 -6 Z"
              fill="#FFFDF8"
              stroke={WARM_INK}
              strokeWidth={4.2}
              strokeLinejoin="round"
            />
            <line x1={-21} y1={2} x2={21} y2={2} stroke="#CBD5E1" strokeWidth={2.5} />
          </g>
        );
      case "C":
        return (
          <g>
            <defs>
              <clipPath id={mouthClipId}>
                <path d="M -28 -8 Q 0 -11 28 -8 Q 25 14 0 17 Q -25 14 -28 -8 Z" />
              </clipPath>
            </defs>
            <path
              d="M -28 -8 Q 0 -11 28 -8 Q 25 14 0 17 Q -25 14 -28 -8 Z"
              fill="#881337"
              stroke={WARM_INK}
              strokeWidth={4.4}
              strokeLinejoin="round"
            />
            <g clipPath={`url(#${mouthClipId})`}>
              <rect x={-26} y={-11} width={52} height={9} rx={3} fill="#FFFDF8" />
              <ellipse cx={0} cy={17} rx={16} ry={9} fill="#FB7185" />
            </g>
          </g>
        );
      case "D":
        return (
          <g>
            <defs>
              <clipPath id={mouthClipId}>
                <path d="M -26 -11 Q 0 -15 26 -11 Q 24 22 0 26 Q -24 22 -26 -11 Z" />
              </clipPath>
            </defs>
            <path
              d="M -26 -11 Q 0 -15 26 -11 Q 24 22 0 26 Q -24 22 -26 -11 Z"
              fill="#7F1D3A"
              stroke={WARM_INK}
              strokeWidth={4.6}
              strokeLinejoin="round"
            />
            <g clipPath={`url(#${mouthClipId})`}>
              <rect x={-24} y={-14} width={48} height={11} rx={3} fill="#FFFDF8" />
              <ellipse cx={0} cy={22} rx={18} ry={12} fill="#F43F5E" />
              <ellipse cx={0} cy={25} rx={12} ry={8} fill="#FDA4AF" opacity={0.72} />
            </g>
          </g>
        );
      case "E":
        return (
          <g>
            <ellipse cx={0} cy={3} rx={17} ry={15} fill="#881337" stroke={WARM_INK} strokeWidth={4.4} />
            <path d="M -11 -9 Q 0 -5 11 -9" stroke="#FFFDF8" strokeWidth={4} strokeLinecap="round" />
            <ellipse cx={0} cy={12} rx={9} ry={5} fill="#FB7185" />
          </g>
        );
      case "F":
        return (
          <ellipse cx={0} cy={2} rx={11} ry={10} fill="#7F1D3A" stroke={WARM_INK} strokeWidth={4.2} />
        );
      case "G":
        return (
          <g>
            <path
              d="M -23 -5 Q 0 -8 23 -5 Q 19 10 0 11 Q -19 10 -23 -5 Z"
              fill="#9F1239"
              stroke={WARM_INK}
              strokeWidth={4.2}
            />
            <rect x={-16} y={-5} width={32} height={8} rx={2} fill="#FFFDF8" />
          </g>
        );
      case "H":
        return (
          <g>
            <path
              d="M -24 -7 Q 0 -10 24 -7 Q 22 14 0 16 Q -22 14 -24 -7 Z"
              fill="#881337"
              stroke={WARM_INK}
              strokeWidth={4.4}
            />
            <rect x={-19} y={-7} width={38} height={7} rx={2} fill="#FFFDF8" />
            <path d="M -11 13 Q 0 -2 11 13 Z" fill="#FB7185" stroke={WARM_INK} strokeWidth={2.2} />
          </g>
        );
      case "X":
      default: {
        const d =
          mood === "happy"
            ? "M -24 -2 Q 0 14 24 -2"
            : mood === "worried"
              ? "M -22 5 Q -6 -4 6 4 Q 16 9 23 2"
              : mood === "determined"
                ? "M -22 3 Q 0 -3 22 2"
                : mood === "curious"
                  ? "M -18 2 Q 2 5 20 -3"
                  : "M -20 1 Q 0 6 20 0";
        return (
          <path
            d={d}
            fill="none"
            stroke={WARM_INK}
            strokeWidth={4.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      }
    }
  };

  return (
    <g transform={`scale(${(scale * squashX).toFixed(3)} ${(scale * stretchY).toFixed(3)})`}>
      {showCheeks && (
        <g opacity={isWideVowel ? 0.52 : 0.28}>
          <ellipse cx={-34} cy={-4} rx={10} ry={6} fill={cheekColor} />
          <ellipse cx={34} cy={-4} rx={10} ry={6} fill={cheekColor} />
        </g>
      )}
      {renderInnerMouth()}
    </g>
  );
};

/* ============================================================================
 * 3. ANALYTICAL 2-BONE IK CARTOON ARM (SEAMLESS TAPERED SLEEVES + 4 HAND POSES)
 * ============================================================================ */

export type PuppetHandPose = "mitten" | "point" | "fist" | "grip";

export interface PuppetArmIKProps {
  shoulder: { x: number; y: number };
  handTarget: { x: number; y: number };
  upperLen?: number;
  lowerLen?: number;
  bendDir?: 1 | -1;
  sleeveColor?: string;
  sleeveHighlight?: string;
  cuffColor?: string;
  handColor?: string;
  handPose?: PuppetHandPose;
  thickness?: number;
}

/**
 * Analytical 2-bone IK bright cartoon arm using `solveTwoBoneIK` math with
 * rounded-joint seamless sleeves, `1.8x–2.2x` heavier bottom-right `#241726`
 * shadow ink (zero elbow seams, zero stick arms), wrist cuff, and 4 expressive hand poses.
 */
export const PuppetArmIK: React.FC<PuppetArmIKProps> = ({
  shoulder,
  handTarget,
  upperLen = 78,
  lowerLen = 70,
  bendDir = 1,
  sleeveColor = "#3B82F6",
  sleeveHighlight = "#93C5FD",
  cuffColor = "#FEF3C7",
  handColor = "#FCD5B5",
  handPose = "mitten",
  thickness = 28,
}) => {
  const ik = solveTwoBoneIK(shoulder, handTarget, upperLen, lowerLen, bendDir);
  const fullD = `M ${ik.shoulder.x.toFixed(1)} ${ik.shoulder.y.toFixed(1)} L ${ik.elbow.x.toFixed(1)} ${ik.elbow.y.toFixed(1)} L ${ik.hand.x.toFixed(1)} ${ik.hand.y.toFixed(1)}`;
  const shadow = getShadowOffsetProps(4.6, 2.0, 1, WARM_INK);

  const renderHand = (): React.ReactNode => {
    switch (handPose) {
      case "point":
        return (
          <path
            d="M -10 -12 L 30 -9 Q 36 -4 30 1 L 8 2 L 14 10 Q 10 17 -10 13 Z"
            fill={handColor}
            stroke={WARM_INK}
            strokeWidth={4.2}
            strokeLinejoin="round"
          />
        );
      case "fist":
        return (
          <g>
            <rect x={-10} y={-13} width={28} height={26} rx={11} fill={handColor} stroke={WARM_INK} strokeWidth={4.4} />
            <line x1={-1} y1={-4} x2={14} y2={-4} stroke={WARM_INK} strokeWidth={2.6} strokeLinecap="round" />
            <line x1={-1} y1={4} x2={14} y2={4} stroke={WARM_INK} strokeWidth={2.6} strokeLinecap="round" />
          </g>
        );
      case "grip":
        return (
          <g>
            <ellipse cx={4} cy={0} rx={16} ry={13} fill={handColor} stroke={WARM_INK} strokeWidth={4.4} />
            <path d="M -3 -7 Q 6 -10 14 -6 M -3 1 Q 6 -2 14 2 M -2 8 Q 6 6 13 9" fill="none" stroke={WARM_INK} strokeWidth={2.6} strokeLinecap="round" />
          </g>
        );
      case "mitten":
      default:
        return (
          <path
            d="M -10 -12 Q 2 -20 14 -12 Q 24 -8 24 0 Q 24 12 10 14 Q -2 16 -10 11 Z"
            fill={handColor}
            stroke={WARM_INK}
            strokeWidth={4.4}
            strokeLinejoin="round"
          />
        );
    }
  };

  return (
    <g>
      {/* Heavy bottom-right warm ink shadow underlay (~2.0x contour weight) */}
      <path
        d={fullD}
        transform={`translate(${shadow.dx}, ${shadow.dy})`}
        fill="none"
        stroke={WARM_INK}
        strokeWidth={thickness + shadow.strokeWidth * 1.15}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lit-side continuous rounded-joint ink */}
      <path
        d={fullD}
        fill="none"
        stroke={WARM_INK}
        strokeWidth={thickness + 8.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Primary bright sleeve fill (seamless across elbow) */}
      <path
        d={fullD}
        fill="none"
        stroke={sleeveColor}
        strokeWidth={thickness}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Top cel-highlight band */}
      <path
        d={fullD}
        transform="translate(-2.2, -3.2)"
        fill="none"
        stroke={sleeveHighlight}
        strokeWidth={thickness * 0.28}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.62}
      />
      {/* Wrist cuff */}
      <g transform={`translate(${ik.hand.x.toFixed(1)} ${ik.hand.y.toFixed(1)}) rotate(${(ik.lowerAngleDeg + 90).toFixed(1)})`}>
        <rect
          x={-thickness * 0.62}
          y={-7}
          width={thickness * 1.24}
          height={14}
          rx={5}
          fill={cuffColor}
          stroke={WARM_INK}
          strokeWidth={3.6}
        />
      </g>
      {/* Expressive hand */}
      <g transform={`translate(${ik.hand.x.toFixed(1)} ${ik.hand.y.toFixed(1)}) rotate(${ik.lowerAngleDeg.toFixed(1)})`}>
        {renderHand()}
      </g>
    </g>
  );
};
