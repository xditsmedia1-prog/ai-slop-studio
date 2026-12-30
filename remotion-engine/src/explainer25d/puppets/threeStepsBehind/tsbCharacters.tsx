import React, { useId } from "react";
import { PaperCutoutGroup } from "../PaperCraftPrimitives";
import { WARM_INK, clamp, isBlinking } from "../puppetCraft";
import {
  TSB_CHARACTER_COLORS,
  type TsbAgeStage,
  type TsbExpression,
  type TsbFacing,
  type TsbPosture,
  tsbSanitizeId,
} from "./tsbTypes";
import { YellowUmbrellaProp } from "./tsbProps";

/* ============================================================================
 * tsbCharacters.tsx — v2.0 Articulated Pure-Code SVG 2D Puppet Rig System
 * - ZERO cracked shoulder seams: seamless torso-to-sleeve color blending with
 *   exterior-only WARM_INK (#241726) contours.
 * - Fixed Little Sister coral raincoat sleeve anchored cleanly to torso.
 * - 6 real facing planes: front, threeQuarterLeft, threeQuarterRight,
 *   profileLeft, profileRight, overShoulderBack (true head-plane feature shift!).
 * - 6 real postures: stand, seated, seatedLean, walkCycle, runCycle, runToStop
 *   (2-segment knee/elbow articulated limbs + easeOutCubic stop deceleration!).
 * - Dual independent hand sockets: leftHandProp & rightHandProp + umbrellaInHand.
 * - Dedicated first-person TsbPovHandsProp for tactile look-down inserts.
 * - Smooth easeInOutSine breathing, scarf sway, hair breeze & staggered blinks.
 * ============================================================================ */

const easeOutCubic = (t: number): number => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

function resolveFacingShift(facing: TsbFacing): {
  shiftX: number;
  isBack: boolean;
  isProfile: boolean;
  dir: -1 | 0 | 1;
} {
  switch (facing) {
    case "threeQuarterLeft":
      return { shiftX: -18, isBack: false, isProfile: false, dir: -1 };
    case "threeQuarterRight":
      return { shiftX: 18, isBack: false, isProfile: false, dir: 1 };
    case "profileLeft":
      return { shiftX: -32, isBack: false, isProfile: true, dir: -1 };
    case "profileRight":
      return { shiftX: 32, isBack: false, isProfile: true, dir: 1 };
    case "overShoulderBack":
      return { shiftX: 0, isBack: true, isProfile: false, dir: 0 };
    case "front":
    default:
      return { shiftX: 0, isBack: false, isProfile: false, dir: 0 };
  }
}

interface LimbPair {
  lHip: number;
  lKnee: number;
  rHip: number;
  rKnee: number;
  lShoulder: number;
  lElbow: number;
  rShoulder: number;
  rElbow: number;
  hipBob: number;
  lean: number;
}

/** Pure kinematic solver for seamless 2-segment legs & arms across all 6 postures. */
function solvePosture(
  posture: TsbPosture,
  frame: number,
  seed: number,
  phaseOffset: number,
  stopProgress: number,
  torsoTiltDeg: number,
  dir: -1 | 0 | 1 = 0
): LimbPair & { frontSeat: boolean } {
  const breathe = Math.sin(frame * 0.055 + seed) * 1.6;
  const idleSway = Math.sin(frame * 0.042 + seed * 0.7) * 2.5;
  const d = dir === 0 ? 1 : dir;

  if (posture === "seated" || posture === "seatedLean") {
    const isLean = posture === "seatedLean";
    if (dir === 0) {
      // Front-facing seated: knees slightly forward/apart, calves straight down (no sideways jut!)
      return {
        lHip: -10,
        lKnee: 10,
        rHip: 10,
        rKnee: -10,
        lShoulder: isLean ? -26 : 18,
        lElbow: isLean ? -28 : -34,
        rShoulder: isLean ? 26 : -18,
        rElbow: isLean ? 28 : 34,
        hipBob: breathe * 0.6,
        lean: torsoTiltDeg + (isLean ? 4 : 0),
        frontSeat: true,
      };
    }
    return {
      lHip: -82 * d,
      lKnee: 82 * d,
      rHip: -78 * d,
      rKnee: 78 * d,
      lShoulder: (isLean ? -48 : -24) * d,
      lElbow: (isLean ? -36 : -40) * d,
      rShoulder: (isLean ? 42 : 20) * d,
      rElbow: (isLean ? 32 : 36) * d,
      hipBob: breathe * 0.6,
      lean: torsoTiltDeg + (isLean ? 11 : 3) * d,
      frontSeat: false,
    };
  }
  if (posture === "walkCycle") {
    const ph = frame * 0.16 + phaseOffset;
    const s = Math.sin(ph);
    const c = Math.cos(ph);
    return {
      lHip: s * 22 * d,
      lKnee: Math.max(0, -c * 24 + 8) * d,
      rHip: -s * 22 * d,
      rKnee: Math.max(0, c * 24 + 8) * d,
      lShoulder: -s * 18 * d,
      lElbow: (-12 - Math.max(0, s * 14)) * d,
      rShoulder: s * 18 * d,
      rElbow: (-12 - Math.max(0, -s * 14)) * d,
      hipBob: -Math.abs(s) * 8 + breathe * 0.4,
      lean: torsoTiltDeg + 4 * d,
      frontSeat: false,
    };
  }
  if (posture === "runCycle" || posture === "runToStop") {
    const amp = posture === "runToStop" ? 1 - easeOutCubic(stopProgress) : 1;
    const ph = frame * 0.34 + phaseOffset;
    const s = Math.sin(ph);
    const c = Math.cos(ph);
    return {
      lHip: s * 42 * amp * d,
      lKnee: (10 + Math.max(0, -c * 46)) * amp * d,
      rHip: -s * 42 * amp * d,
      rKnee: (10 + Math.max(0, c * 46)) * amp * d,
      lShoulder: (-s * 38 * amp + (1 - amp) * 18) * d,
      lElbow: ((-48 - Math.max(0, s * 18)) * amp + (1 - amp) * -10) * d,
      rShoulder: (s * 38 * amp + (1 - amp) * -18) * d,
      rElbow: ((-48 - Math.max(0, -s * 18)) * amp + (1 - amp) * 10) * d,
      hipBob: -Math.abs(s) * 13 * amp + breathe * 0.5,
      lean: torsoTiltDeg + 14 * amp * d,
      frontSeat: false,
    };
  }
  return {
    lHip: 0,
    lKnee: 0,
    rHip: 0,
    rKnee: 0,
    lShoulder: 10 + idleSway,
    lElbow: -8,
    rShoulder: -10 - idleSway,
    rElbow: 8,
    hipBob: breathe,
    lean: torsoTiltDeg,
    frontSeat: false,
  };
}

/** Articulated 2-segment leg rendered cleanly with rounded knee cap (zero gaps!). */
const ArticulatedLeg: React.FC<{
  x: number;
  y: number;
  hipDeg: number;
  kneeDeg: number;
  pantsColor: string;
  pantsShade: string;
  shoeColor: string;
  shoeStripe?: string;
  dir: -1 | 0 | 1;
  frontSeat?: boolean;
}> = ({ x, y, hipDeg, kneeDeg, pantsColor, pantsShade, shoeColor, shoeStripe, dir, frontSeat = false }) => {
  const shoeDir = dir === 0 ? 1 : dir;
  if (frontSeat) {
    // Clean front-view bent lap/knee silhouette seated on a bench/chair (feet touch ground!)
    return (
      <g transform={`translate(${x} ${y})`}>
        <path d="M -23 -8 L -25 106 Q 0 114 25 106 L 23 -8 Z" fill={pantsColor} stroke={WARM_INK} strokeWidth={4.6} strokeLinejoin="round" />
        <ellipse cx={0} cy={14} rx={24} ry={22} fill={pantsColor} stroke={WARM_INK} strokeWidth={4.2} />
        <path d="M -10 22 L -9 94" stroke={pantsShade} strokeWidth={5} opacity={0.3} />
        <g transform={`translate(0 100) scale(${shoeDir} 1)`}>
          <path d="M -22 -4 L 22 -4 Q 34 2 32 22 L -26 22 Q -28 8 -22 -4 Z" fill={shoeColor} stroke={WARM_INK} strokeWidth={4.6} strokeLinejoin="round" />
          {shoeStripe && <line x1={-20} y1={14} x2={28} y2={14} stroke={shoeStripe} strokeWidth={4.2} strokeLinecap="round" />}
        </g>
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${hipDeg.toFixed(2)})`}>
      {/* Thigh */}
      <path
        d="M -22 -6 L -20 78 Q 0 86 20 78 L 22 -6 Z"
        fill={pantsColor}
        stroke={WARM_INK}
        strokeWidth={4.8}
        strokeLinejoin="round"
      />
      <path d="M -12 0 L -11 72" stroke={pantsShade} strokeWidth={5} opacity={0.35} />
      {/* Knee pivot + calf + sneaker */}
      <g transform={`translate(0 74) rotate(${kneeDeg.toFixed(2)})`}>
        <circle cx={0} cy={0} r={19.5} fill={pantsColor} />
        <path
          d="M -19 0 L -18 76 Q 0 84 18 76 L 19 0 Z"
          fill={pantsColor}
          stroke={WARM_INK}
          strokeWidth={4.6}
          strokeLinejoin="round"
        />
        {/* Erase inner knee stroke smoothly */}
        <ellipse cx={0} cy={0} rx={16.5} ry={12} fill={pantsColor} />
        {/* Chunky sneaker pointing in walk direction */}
        <g transform={`translate(0 72) scale(${shoeDir} 1)`}>
          <path
            d="M -22 -4 L 22 -4 Q 40 2 38 22 L -26 22 Q -28 8 -22 -4 Z"
            fill={shoeColor}
            stroke={WARM_INK}
            strokeWidth={4.6}
            strokeLinejoin="round"
          />
          {shoeStripe && (
            <line x1={-20} y1={14} x2={34} y2={14} stroke={shoeStripe} strokeWidth={4.4} strokeLinecap="round" />
          )}
        </g>
      </g>
    </g>
  );
};

/**
 * Seamless 2-segment sleeve arm:
 * Draws outer ink silhouette FIRST, then fills seamless sleeve + shoulder cap
 * matching torso color so ZERO cracked shoulder seam circle cuts across hoodies!
 */
const SeamlessArm: React.FC<{
  x: number;
  y: number;
  shoulderDeg: number;
  elbowDeg: number;
  sleeveColor: string;
  skinColor: string;
  upperLen?: number;
  lowerLen?: number;
  width?: number;
  handProp?: React.ReactNode;
  handWorldCancelDeg?: number;
  showCapOverlay?: boolean;
}> = ({
  x,
  y,
  shoulderDeg,
  elbowDeg,
  sleeveColor,
  skinColor,
  upperLen = 68,
  lowerLen = 64,
  width = 34,
  handProp,
  handWorldCancelDeg = 0,
  showCapOverlay = true,
}) => {
  const r = width / 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${shoulderDeg.toFixed(2)})`}>
      {/* Exterior ink underlay pass (slightly wider) */}
      <line x1={0} y1={0} x2={0} y2={upperLen} stroke={WARM_INK} strokeWidth={width + 9} strokeLinecap="round" />
      <g transform={`translate(0 ${upperLen}) rotate(${elbowDeg.toFixed(2)})`}>
        <line x1={0} y1={0} x2={0} y2={lowerLen} stroke={WARM_INK} strokeWidth={width + 8} strokeLinecap="round" />
        {/* Seamless color fill pass */}
        <line x1={0} y1={0} x2={0} y2={lowerLen} stroke={sleeveColor} strokeWidth={width - 1} strokeLinecap="round" />
        {/* Sculpted hand palm */}
        <circle cx={0} cy={lowerLen + 10} r={r * 0.96} fill={skinColor} stroke={WARM_INK} strokeWidth={4.4} />
        {handProp && (
          <g transform={`translate(0 ${lowerLen + 10}) rotate(${(handWorldCancelDeg - shoulderDeg - elbowDeg).toFixed(2)})`}>
            {handProp}
          </g>
        )}
      </g>
      {/* Seamless upper-arm color fill pass overlapping elbow cleanly */}
      <line x1={0} y1={0} x2={0} y2={upperLen} stroke={sleeveColor} strokeWidth={width} strokeLinecap="round" />
      {/* Optional soft patch erasing inner shoulder seam against torso */}
      {showCapOverlay && <circle cx={0} cy={0} r={r + 1.5} fill={sleeveColor} />}
    </g>
  );
};

interface FaceProps {
  expr: TsbExpression;
  frame: number;
  seed: number;
  gazeX?: number;
  gazeY?: number;
  blushLevel?: number;
  tearLevel?: number;
  skinShade: string;
  hairColor: string;
  isGirl?: boolean;
  shiftX?: number;
  isProfile?: boolean;
  uid: string;
}

const StorybookFace: React.FC<FaceProps> = ({
  expr,
  frame,
  seed,
  gazeX = 0,
  gazeY = 0,
  blushLevel = 0,
  tearLevel = 0,
  skinShade,
  hairColor,
  isGirl = false,
  shiftX = 0,
  isProfile = false,
  uid,
}) => {
  const blink = isBlinking(frame, seed) && expr !== "happy_squint" && expr !== "laugh_tears";
  const gx = Math.max(-5, Math.min(5, gazeX));
  const gy = Math.max(-4, Math.min(4, gazeY));
  const effectiveBlush = Math.max(blushLevel, expr === "shy_blush" ? 0.85 : expr === "warm_smile" ? 0.25 : 0);
  const effectiveTears = Math.max(
    tearLevel,
    expr === "crying" ? 1 : expr === "laugh_tears" ? 0.85 : expr === "sad_soft" ? 0.35 : 0
  );
  const tearDropY = (frame * 1.3 + seed * 11) % 32;

  const browConfig: Record<TsbExpression, { l: string; r: string; dy: number }> = {
    neutral: { l: "M -40 -26 Q -24 -32 -10 -27", r: "M 10 -27 Q 24 -32 40 -26", dy: 0 },
    warm_smile: { l: "M -40 -28 Q -24 -35 -10 -29", r: "M 10 -29 Q 24 -35 40 -28", dy: -1 },
    happy_squint: { l: "M -40 -30 Q -24 -38 -10 -31", r: "M 10 -31 Q 24 -38 40 -30", dy: -2 },
    shy_blush: { l: "M -40 -23 Q -24 -34 -10 -30", r: "M 10 -30 Q 24 -34 40 -23", dy: -1 },
    teasing_grin: { l: "M -40 -25 Q -24 -30 -10 -26", r: "M 10 -32 Q 26 -40 42 -31", dy: -1 },
    confused: { l: "M -40 -32 Q -24 -39 -10 -30", r: "M 10 -24 Q 24 -27 40 -22", dy: -1 },
    curious: { l: "M -40 -31 Q -24 -38 -10 -31", r: "M 10 -31 Q 24 -38 40 -31", dy: -2 },
    shocked: { l: "M -42 -38 Q -25 -48 -9 -37", r: "M 9 -37 Q 25 -48 42 -38", dy: -3 },
    sad_soft: { l: "M -40 -22 Q -25 -29 -9 -34", r: "M 9 -34 Q 25 -29 40 -22", dy: 0 },
    crying: { l: "M -40 -21 Q -25 -28 -9 -36", r: "M 9 -36 Q 25 -28 40 -21", dy: 0 },
    determined: { l: "M -42 -31 Q -24 -25 -9 -22", r: "M 9 -22 Q 24 -25 42 -31", dy: 1 },
    laugh_tears: { l: "M -40 -29 Q -25 -39 -9 -34", r: "M 9 -34 Q 25 -39 40 -29", dy: -2 },
  };
  const bc = browConfig[expr];
  const scaleX = isProfile ? 0.62 : Math.abs(shiftX) > 10 ? 0.88 : 1;

  const renderEye = (side: -1 | 1) => {
    const cx = side * 24;
    const cy = -4;
    if (isProfile && (shiftX > 0 ? side === -1 : side === 1)) return null;
    if (expr === "happy_squint" || expr === "laugh_tears") {
      return (
        <g key={`eye-${side}`}>
          <path d={`M ${cx - 13} ${cy + 4} Q ${cx} ${cy - 12} ${cx + 13} ${cy + 4}`} fill="none" stroke={WARM_INK} strokeWidth={5.2} strokeLinecap="round" />
          {isGirl && <path d={`M ${cx + side * 11} ${cy + 1} L ${cx + side * 17} ${cy - 6}`} stroke={WARM_INK} strokeWidth={3.2} strokeLinecap="round" />}
        </g>
      );
    }
    if (blink) {
      return <path key={`eye-${side}`} d={`M ${cx - 12} ${cy + 2} Q ${cx} ${cy + 8} ${cx + 12} ${cy + 2}`} fill="none" stroke={WARM_INK} strokeWidth={4.6} strokeLinecap="round" />;
    }

    const eyeRx = expr === "shocked" ? 12.5 : 11.5;
    const eyeRy = expr === "shocked" ? 15 : expr === "shy_blush" ? 11 : 12.5;
    const irisR = expr === "shocked" ? 5.4 : 6.8;
    const clipId = `eb2-${uid}-${side > 0 ? "r" : "l"}`;
    return (
      <g key={`eye-${side}`}>
        <defs>
          <clipPath id={clipId}>
            <ellipse cx={cx} cy={cy} rx={eyeRx} ry={eyeRy} />
          </clipPath>
        </defs>
        <ellipse cx={cx} cy={cy} rx={eyeRx} ry={eyeRy} fill="#FFFDF8" stroke={WARM_INK} strokeWidth={3.6} />
        <g clipPath={`url(#${clipId})`}>
          <circle cx={cx + gx} cy={cy + gy + 1} r={irisR + 1.8} fill={isGirl ? "#4C322D" : "#302836"} />
          <circle cx={cx + gx} cy={cy + gy + 1} r={irisR * 0.62} fill="#18121A" />
          <circle cx={cx + gx - 2.4} cy={cy + gy - 2.2} r={2.6} fill="#FFFFFF" />
          <circle cx={cx + gx + 2.6} cy={cy + gy + 2.5} r={1.3} fill="#FFFFFF" opacity={0.82} />
          {(expr === "sad_soft" || expr === "crying" || expr === "shy_blush" || expr === "warm_smile") && (
            <path d={`M ${cx - 16} ${cy - 18} L ${cx + 16} ${cy - 18} L ${cx + 16} ${cy - 4} Q ${cx} ${cy - 9} ${cx - 16} ${cy - 4} Z`} fill={skinShade} opacity={0.44} />
          )}
          {effectiveTears > 0.45 && (
            <path d={`M ${cx - 12} ${cy + 8} Q ${cx} ${cy + 14} ${cx + 12} ${cy + 8}`} fill="none" stroke="#C9ECFF" strokeWidth={4} strokeLinecap="round" opacity={0.92} />
          )}
        </g>
        <path d={`M ${cx - eyeRx - 1} ${cy - 2} Q ${cx} ${cy - eyeRy - 3} ${cx + eyeRx + 1} ${cy - 2}`} fill="none" stroke={WARM_INK} strokeWidth={isGirl ? 5 : 4.4} strokeLinecap="round" />
        {isGirl && <path d={`M ${cx + side * (eyeRx - 1)} ${cy - 4} L ${cx + side * (eyeRx + 6)} ${cy - 10}`} stroke={WARM_INK} strokeWidth={3.1} strokeLinecap="round" />}
      </g>
    );
  };

  const renderMouth = () => {
    switch (expr) {
      case "warm_smile":
      case "shy_blush":
        return <path d="M -14 30 Q 0 42 15 29" fill="none" stroke={WARM_INK} strokeWidth={4.2} strokeLinecap="round" />;
      case "happy_squint":
      case "teasing_grin":
        return <path d="M -19 26 Q 0 46 20 25 Z" fill="#FFFDF8" stroke={WARM_INK} strokeWidth={4} strokeLinejoin="round" />;
      case "laugh_tears":
        return (
          <g>
            <path d="M -22 24 Q 0 52 22 24 Q 0 28 -22 24 Z" fill="#9E484C" stroke={WARM_INK} strokeWidth={4.2} strokeLinejoin="round" />
            <path d="M -15 27 Q 0 34 15 27 Z" fill="#FFFDF8" />
            <ellipse cx={0} cy={39} rx={10} ry={5.5} fill="#E07C7F" />
          </g>
        );
      case "shocked":
        return <ellipse cx={0} cy={35} rx={10.5} ry={13.5} fill="#873D45" stroke={WARM_INK} strokeWidth={4.2} />;
      case "confused":
      case "curious":
        return <path d="M -11 34 Q 2 30 12 35" fill="none" stroke={WARM_INK} strokeWidth={4.2} strokeLinecap="round" />;
      case "sad_soft":
        return <path d="M -13 38 Q 0 28 13 38" fill="none" stroke={WARM_INK} strokeWidth={4.2} strokeLinecap="round" />;
      case "crying":
        return <path d="M -17 40 Q -6 29 0 33 Q 6 29 17 40" fill="none" stroke={WARM_INK} strokeWidth={4.4} strokeLinecap="round" />;
      case "determined":
        return <path d="M -14 35 L 14 33" stroke={WARM_INK} strokeWidth={4.4} strokeLinecap="round" />;
      case "neutral":
      default:
        return <path d="M -12 32 Q 0 36 12 32" fill="none" stroke={WARM_INK} strokeWidth={4} strokeLinecap="round" />;
    }
  };

  return (
    <g transform={`translate(${shiftX} 0) scale(${scaleX} 1)`}>
      {effectiveBlush > 0.05 && (
        <g opacity={(effectiveBlush * 0.68).toFixed(2)}>
          <ellipse cx={-35} cy={18} rx={16} ry={9} fill="#EB7E85" />
          <ellipse cx={35} cy={18} rx={16} ry={9} fill="#EB7E85" />
          {effectiveBlush > 0.55 && (
            <>
              <line x1={-43} y1={14} x2={-39} y2={22} stroke="#DF646E" strokeWidth={2.2} strokeLinecap="round" />
              <line x1={-34} y1={14} x2={-30} y2={22} stroke="#DF646E" strokeWidth={2.2} strokeLinecap="round" />
              <line x1={30} y1={14} x2={34} y2={22} stroke="#DF646E" strokeWidth={2.2} strokeLinecap="round" />
              <line x1={39} y1={14} x2={43} y2={22} stroke="#DF646E" strokeWidth={2.2} strokeLinecap="round" />
            </>
          )}
        </g>
      )}
      <path d={shiftX < 0 ? "M 2 6 Q -6 14 1 17" : "M -2 6 Q 6 14 -1 17"} fill="none" stroke={skinShade} strokeWidth={3.6} strokeLinecap="round" />
      {renderEye(-1)}
      {renderEye(1)}
      <g transform={`translate(0 ${bc.dy})`}>
        {(!isProfile || shiftX <= 0) && <path d={bc.l} fill="none" stroke={hairColor} strokeWidth={isGirl ? 5 : 6.2} strokeLinecap="round" />}
        {(!isProfile || shiftX >= 0) && <path d={bc.r} fill="none" stroke={hairColor} strokeWidth={isGirl ? 5 : 6.2} strokeLinecap="round" />}
      </g>
      {renderMouth()}
      {effectiveTears > 0.3 && (
        <g opacity={Math.min(1, effectiveTears).toFixed(2)}>
          {(!isProfile || shiftX <= 0) && (
            <>
              <path d={`M -28 8 Q -33 ${16 + tearDropY * 0.4} -29 ${22 + tearDropY * 0.75}`} stroke="#BCE6FF" strokeWidth={4.2} strokeLinecap="round" fill="none" />
              <ellipse cx={-29} cy={22 + tearDropY * 0.75} rx={4} ry={6} fill="#D9F2FF" stroke="#7CB6D9" strokeWidth={1.2} />
            </>
          )}
          {(!isProfile || shiftX >= 0) && (
            <>
              <path d={`M 28 8 Q 33 ${16 + tearDropY * 0.3} 29 ${24 + tearDropY * 0.65}`} stroke="#BCE6FF" strokeWidth={4.2} strokeLinecap="round" fill="none" />
              <ellipse cx={29} cy={24 + tearDropY * 0.65} rx={4} ry={6} fill="#D9F2FF" stroke="#7CB6D9" strokeWidth={1.2} />
            </>
          )}
        </g>
      )}
    </g>
  );
};

export interface LeoPuppetRigProps {
  x?: number;
  y?: number;
  scale?: number;
  expr?: TsbExpression;
  frame?: number;
  seed?: number;
  facing?: TsbFacing;
  posture?: TsbPosture;
  stopProgress?: number;
  phaseOffset?: number;
  gazeX?: number;
  gazeY?: number;
  headTiltDeg?: number;
  torsoTiltDeg?: number;
  wetness?: number;
  age?: TsbAgeStage;
  leftArmDeg?: number;
  rightArmDeg?: number;
  leftElbowDeg?: number;
  rightElbowDeg?: number;
  leftHandProp?: React.ReactNode;
  rightHandProp?: React.ReactNode;
  umbrellaInHand?: { tiltDeg?: number; scale?: number; dripping?: boolean; flipX?: boolean; side?: "left" | "right" };
  showPaperRim?: boolean;
  /** Optional legacy alias */
  pose?: "stand" | "walk" | "sprint" | "sit" | "shrug" | "hold_cups" | "hold_note" | "hold_umbrella" | "reach_tap";
}

/** Leo v2 — Seamless navy hoodie, true 2-segment joints, dual hands, 6 facings & postures! */
export const LeoPuppetRig: React.FC<LeoPuppetRigProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  expr = "neutral",
  frame = 0,
  seed = 11,
  facing = "front",
  posture,
  pose = "stand",
  stopProgress = 0,
  phaseOffset = 0,
  gazeX = 0,
  gazeY = 0,
  headTiltDeg = 0,
  torsoTiltDeg = 0,
  wetness = 0,
  age = "young18",
  leftArmDeg,
  rightArmDeg,
  leftElbowDeg,
  rightElbowDeg,
  leftHandProp,
  rightHandProp,
  umbrellaInHand,
  showPaperRim = true,
}) => {
  const uid = tsbSanitizeId(useId());
  const L = TSB_CHARACTER_COLORS.leo;
  const ageScale = age === "kid10" ? 0.82 : age === "teen16" ? 0.94 : 1.0;
  const fs = resolveFacingShift(facing);
  const resolvedPosture: TsbPosture =
    posture ??
    (pose === "sprint" ? "runCycle" : pose === "walk" ? "walkCycle" : pose === "sit" ? "seated" : "stand");
  const k = solvePosture(resolvedPosture, frame, seed, phaseOffset, stopProgress, torsoTiltDeg, fs.dir);
  const isWet = wetness > 0.45;
  const bodyCol = isWet ? L.hoodieWet : L.hoodie;
  const shadeCol = isWet ? "#121E2E" : L.hoodieShade;

  const umbSide = umbrellaInHand?.side ?? "right";
  const lSh =
    leftArmDeg ??
    (umbSide === "left" && umbrellaInHand
      ? 122
      : pose === "hold_cups"
      ? 36
      : pose === "shrug"
      ? 32
      : k.lShoulder);
  const lEl = leftElbowDeg ?? (umbSide === "left" && umbrellaInHand ? 24 : pose === "hold_cups" ? 56 : k.lElbow);
  const rSh =
    rightArmDeg ??
    (umbSide === "right" && umbrellaInHand
      ? -124
      : pose === "hold_cups"
      ? -36
      : pose === "hold_note"
      ? -44
      : pose === "reach_tap"
      ? -92
      : pose === "shrug"
      ? -32
      : k.rShoulder);
  const rEl =
    rightElbowDeg ??
    (umbSide === "right" && umbrellaInHand ? -20 : pose === "hold_cups" ? -56 : pose === "hold_note" ? -42 : k.rElbow);

  const lPropNode =
    leftHandProp ??
    (umbSide === "left" && umbrellaInHand ? (
      <YellowUmbrellaProp anchor="handle" scale={umbrellaInHand.scale ?? 1.25} tiltDeg={umbrellaInHand.tiltDeg ?? -18} frame={frame} dripping={umbrellaInHand.dripping ?? true} flipX={umbrellaInHand.flipX ?? true} />
    ) : undefined);
  const rPropNode =
    rightHandProp ??
    (umbSide === "right" && umbrellaInHand ? (
      <YellowUmbrellaProp anchor="handle" scale={umbrellaInHand.scale ?? 1.25} tiltDeg={umbrellaInHand.tiltDeg ?? 18} frame={frame} dripping={umbrellaInHand.dripping ?? true} flipX={umbrellaInHand.flipX ?? false} />
    ) : undefined);

  const headBob = Math.sin(frame * 0.055 + seed + 0.5) * 2.2;
  const hairSway = Math.sin(frame * 0.08 + seed) * 2.4;

  return (
    <g transform={`translate(${x} ${y}) scale(${(scale * ageScale).toFixed(3)})`}>
      <PaperCutoutGroup enableRim={showPaperRim} enableShadow={true} rimWidth={1.8} shadowDy={7}>
        {/* Ground shadow only when standing/walking/sprinting */}
        {resolvedPosture !== "seated" && resolvedPosture !== "seatedLean" && (
          <ellipse cx={0} cy={6} rx={resolvedPosture === "runCycle" ? 96 : 78} ry={16} fill="#16101B" opacity={0.34} />
        )}

        {/* Speed streaks during sprint */}
        {resolvedPosture === "runCycle" && (
          <g opacity={0.58}>
            <line x1={-175} y1={-310} x2={-105} y2={-310} stroke="#D8EEFF" strokeWidth={5} strokeLinecap="round" />
            <line x1={-205} y1={-200} x2={-118} y2={-200} stroke="#D8EEFF" strokeWidth={4.5} strokeLinecap="round" />
            <line x1={-148} y1={-70} x2={-85} y2={-70} stroke="#D8EEFF" strokeWidth={4} strokeLinecap="round" />
          </g>
        )}

        {/* Articulated legs pivoted at hips (y = -156) */}
        <g transform={`translate(0 ${k.hipBob.toFixed(1)})`}>
          <ArticulatedLeg x={-23} y={-156} hipDeg={k.lHip} kneeDeg={k.lKnee} pantsColor={L.pants} pantsShade="#202530" shoeColor={L.shoes} shoeStripe={L.shoeAccent} dir={fs.dir} frontSeat={k.frontSeat} />
          <ArticulatedLeg x={23} y={-156} hipDeg={k.rHip} kneeDeg={k.rKnee} pantsColor={L.pants} pantsShade="#202530" shoeColor={L.shoes} shoeStripe={L.shoeAccent} dir={fs.dir} frontSeat={k.frontSeat} />

          {/* Upper Torso + Seamless Hoodie Arms (NO cracked shoulder seams!) */}
          <g transform={`translate(0 -158) rotate(${k.lean.toFixed(2)})`}>
            {/* Far arm rendered slightly behind torso when facing 3/4 */}
            <SeamlessArm x={-62} y={-126} shoulderDeg={lSh} elbowDeg={lEl} sleeveColor={shadeCol} skinColor={L.skin} handProp={lPropNode} handWorldCancelDeg={-k.lean} showCapOverlay={false} />
            <SeamlessArm x={62} y={-126} shoulderDeg={rSh} elbowDeg={rEl} sleeveColor={bodyCol} skinColor={L.skin} handProp={rPropNode} handWorldCancelDeg={-k.lean} showCapOverlay={false} />

            {/* Hoodie torso silhouette overlaps shoulder roots cleanly */}
            <path
              d="M -68 -134 C -74 -152 -46 -160 0 -160 C 46 -160 74 -152 68 -134 L 62 10 Q 0 24 -62 10 Z"
              fill={bodyCol}
              stroke={WARM_INK}
              strokeWidth={5.2}
              strokeLinejoin="round"
            />
            {/* Blend shoulder roots smoothly (stroke-free interior patch -> ZERO cracked seam!) */}
            <ellipse cx={-56} cy={-126} rx={22} ry={22} fill={bodyCol} />
            <ellipse cx={56} cy={-126} rx={22} ry={22} fill={bodyCol} />

            {/* Re-draw front forearms/props ONLY over torso when holding forward props */}
            {(pose === "hold_cups" || pose === "hold_note" || leftHandProp || rightHandProp) && (
              <>
                <SeamlessArm x={-62} y={-126} shoulderDeg={lSh} elbowDeg={lEl} sleeveColor={bodyCol} skinColor={L.skin} handProp={lPropNode} handWorldCancelDeg={-k.lean} showCapOverlay={true} />
                <SeamlessArm x={62} y={-126} shoulderDeg={rSh} elbowDeg={rEl} sleeveColor={bodyCol} skinColor={L.skin} handProp={rPropNode} handWorldCancelDeg={-k.lean} showCapOverlay={true} />
              </>
            )}

            {/* Kangaroo pocket & hood details (hidden on back silhouette) */}
            {!fs.isBack ? (
              <>
                <path d="M -46 -50 L 46 -50 L 38 -4 L -38 -4 Z" fill={shadeCol} stroke={WARM_INK} strokeWidth={3.2} strokeLinejoin="round" opacity={0.82} />
                {wetness > 0.1 && (
                  <path d="M -66 -134 C -62 -104 -32 -92 0 -100 C 32 -92 62 -104 66 -134 Q 0 -160 -66 -134 Z" fill="#0F1A28" opacity={(wetness * 0.58).toFixed(2)} />
                )}
                <path d="M -40 -150 Q 0 -122 40 -150 Q 20 -162 0 -162 Q -20 -162 -40 -150 Z" fill={shadeCol} stroke={WARM_INK} strokeWidth={4.2} />
                <path d={`M -16 -134 L ${(-18 + hairSway * 0.5).toFixed(1)} -96 M 16 -134 L ${(18 + hairSway * 0.5).toFixed(1)} -98`} stroke={L.hoodieTrim} strokeWidth={4} strokeLinecap="round" />
                <circle cx={-18 + hairSway * 0.5} cy={-94} r={3.4} fill={L.hoodieTrim} />
                <circle cx={18 + hairSway * 0.5} cy={-96} r={3.4} fill={L.hoodieTrim} />
              </>
            ) : (
              /* Back draped hoodie hood */
              <path d="M -44 -148 C -48 -98 -28 -74 0 -72 C 28 -74 48 -98 44 -148 Z" fill={shadeCol} stroke={WARM_INK} strokeWidth={4.2} />
            )}

            {/* Neck bridge */}
            <rect x={-17} y={-184} width={34} height={38} rx={12} fill={L.skinShade} stroke={WARM_INK} strokeWidth={4.4} />

            {/* Head */}
            <g transform={`translate(0 ${(-242 + headBob).toFixed(1)}) rotate(${headTiltDeg.toFixed(2)})`}>
              {!fs.isProfile && (
                <>
                  <circle cx={-66} cy={4} r={15} fill={L.skinShade} stroke={WARM_INK} strokeWidth={4.4} />
                  <circle cx={66} cy={4} r={15} fill={L.skinShade} stroke={WARM_INK} strokeWidth={4.4} />
                </>
              )}
              <ellipse cx={0} cy={0} rx={68} ry={72} fill={fs.isBack ? L.hair : L.skin} stroke={WARM_INK} strokeWidth={5.2} />
              {!fs.isBack ? (
                <>
                  <path d="M -58 22 C -46 62 46 62 58 22 C 42 52 -42 52 -58 22 Z" fill={L.skinShade} opacity={0.35} />
                  <path
                    d={`M -72 -8 C -78 -72 -32 -92 6 -90 C 48 -88 78 -62 72 -6 C 58 -30 ${42 + hairSway * 0.4} -42 20 -38 C 6 -48 -14 -36 -30 -44 C -48 -36 -60 -22 -72 -8 Z`}
                    fill={L.hair}
                    stroke={WARM_INK}
                    strokeWidth={4.8}
                    strokeLinejoin="round"
                  />
                  <path d="M -38 -68 Q 0 -80 34 -64" fill="none" stroke={L.hairHighlight} strokeWidth={6.5} strokeLinecap="round" opacity={0.62} />
                  {wetness > 0.35 && (
                    <>
                      <path d="M -18 -40 L -14 -22 M 16 -42 L 22 -24" stroke={L.hair} strokeWidth={4.2} strokeLinecap="round" />
                      <circle cx={-34} cy={14} r={3.2} fill="#CBE9FA" />
                    </>
                  )}
                  <StorybookFace
                    expr={expr}
                    frame={frame}
                    seed={seed}
                    gazeX={gazeX}
                    gazeY={gazeY}
                    skinShade={L.skinShade}
                    hairColor={L.hair}
                    isGirl={false}
                    shiftX={fs.shiftX}
                    isProfile={fs.isProfile}
                    uid={uid}
                  />
                </>
              ) : (
                <path d="M -38 -54 Q 0 -72 38 -54" fill="none" stroke={L.hairHighlight} strokeWidth={7} strokeLinecap="round" opacity={0.5} />
              )}
            </g>
          </g>
        </g>
      </PaperCutoutGroup>
    </g>
  );
};

export interface MayaPuppetRigProps {
  x?: number;
  y?: number;
  scale?: number;
  expr?: TsbExpression;
  frame?: number;
  seed?: number;
  facing?: TsbFacing;
  posture?: TsbPosture;
  stopProgress?: number;
  phaseOffset?: number;
  gazeX?: number;
  gazeY?: number;
  headTiltDeg?: number;
  torsoTiltDeg?: number;
  leftShoulderWet?: number;
  blushLevel?: number;
  tearLevel?: number;
  age?: TsbAgeStage;
  hasEarbuds?: boolean;
  leftArmDeg?: number;
  rightArmDeg?: number;
  leftElbowDeg?: number;
  rightElbowDeg?: number;
  leftHandProp?: React.ReactNode;
  rightHandProp?: React.ReactNode;
  umbrellaInHand?: { tiltDeg?: number; scale?: number; dripping?: boolean; flipX?: boolean; side?: "left" | "right" };
  showPaperRim?: boolean;
  /** Shows rear cardigan torso while head can turn back in an over-the-shoulder glance! */
  backBody?: boolean;
  pose?: "stand" | "walk" | "run" | "sit" | "shrug" | "slide_plate" | "pocket_strip" | "hold_umbrella";
}

/** Maya v2 — Seamless sage cardigan, coral scarf sway, 6 facings (incl. overShoulderBack!), 6 postures! */
export const MayaPuppetRig: React.FC<MayaPuppetRigProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  expr = "warm_smile",
  frame = 0,
  seed = 23,
  facing = "front",
  posture,
  pose = "stand",
  stopProgress = 0,
  phaseOffset = 0,
  gazeX = 0,
  gazeY = 0,
  headTiltDeg = 0,
  torsoTiltDeg = 0,
  leftShoulderWet = 0,
  blushLevel = 0,
  tearLevel = 0,
  age = "young18",
  hasEarbuds = false,
  leftArmDeg,
  rightArmDeg,
  leftElbowDeg,
  rightElbowDeg,
  leftHandProp,
  rightHandProp,
  umbrellaInHand,
  showPaperRim = true,
  backBody = false,
}) => {
  const uid = tsbSanitizeId(useId());
  const M = TSB_CHARACTER_COLORS.maya;
  const ageScale = age === "kid10" ? 0.80 : age === "teen16" ? 0.92 : 0.97;
  const fs = resolveFacingShift(facing);
  const resolvedPosture: TsbPosture =
    posture ??
    (pose === "run" ? "runCycle" : pose === "walk" ? "walkCycle" : pose === "sit" ? "seated" : "stand");
  const k = solvePosture(resolvedPosture, frame, seed, phaseOffset, stopProgress, torsoTiltDeg, fs.dir);
  const umbSide = umbrellaInHand?.side ?? "right";

  const lSh =
    leftArmDeg ??
    (umbSide === "left" && umbrellaInHand ? 124 : pose === "shrug" ? 28 : k.lShoulder);
  const lEl = leftElbowDeg ?? (umbSide === "left" && umbrellaInHand ? 22 : k.lElbow);
  const rSh =
    rightArmDeg ??
    (umbSide === "right" && umbrellaInHand
      ? -126
      : pose === "slide_plate"
      ? -52
      : pose === "pocket_strip"
      ? 18
      : pose === "shrug"
      ? -28
      : k.rShoulder);
  const rEl =
    rightElbowDeg ?? (umbSide === "right" && umbrellaInHand ? -22 : pose === "slide_plate" ? -28 : k.rElbow);

  const lPropNode =
    leftHandProp ??
    (umbSide === "left" && umbrellaInHand ? (
      <YellowUmbrellaProp anchor="handle" scale={umbrellaInHand.scale ?? 1.24} tiltDeg={umbrellaInHand.tiltDeg ?? -20} frame={frame} dripping={umbrellaInHand.dripping ?? true} flipX={umbrellaInHand.flipX ?? true} />
    ) : undefined);
  const rPropNode =
    rightHandProp ??
    (umbSide === "right" && umbrellaInHand ? (
      <YellowUmbrellaProp anchor="handle" scale={umbrellaInHand.scale ?? 1.24} tiltDeg={umbrellaInHand.tiltDeg ?? 20} frame={frame} dripping={umbrellaInHand.dripping ?? true} flipX={umbrellaInHand.flipX ?? false} />
    ) : undefined);

  const headBob = Math.sin(frame * 0.055 + seed + 0.6) * 2;
  const scarfSway = Math.sin(frame * 0.08 + seed) * 5;
  const bunShift = fs.isBack ? 0 : fs.shiftX < 0 ? 44 : -44;

  return (
    <g transform={`translate(${x} ${y}) scale(${(scale * ageScale).toFixed(3)})`}>
      <PaperCutoutGroup enableRim={showPaperRim} enableShadow={true} rimWidth={1.8} shadowDy={7}>
        {resolvedPosture !== "seated" && resolvedPosture !== "seatedLean" && (
          <ellipse cx={0} cy={6} rx={72} ry={15} fill="#16101B" opacity={0.32} />
        )}

        <g transform={`translate(0 ${k.hipBob.toFixed(1)})`}>
          <ArticulatedLeg x={-21} y={-152} hipDeg={k.lHip} kneeDeg={k.lKnee} pantsColor={M.skirtOrPants} pantsShade="#312C38" shoeColor={M.shoes} dir={fs.dir} frontSeat={k.frontSeat} />
          <ArticulatedLeg x={21} y={-152} hipDeg={k.rHip} kneeDeg={k.rKnee} pantsColor={M.skirtOrPants} pantsShade="#312C38" shoeColor={M.shoes} dir={fs.dir} frontSeat={k.frontSeat} />

          <g transform={`translate(0 -154) rotate(${k.lean.toFixed(2)})`}>
            {/* Seamless arms behind torso */}
            <SeamlessArm x={-56} y={-122} shoulderDeg={lSh} elbowDeg={lEl} sleeveColor={leftShoulderWet > 0.4 ? M.cardiganWet : M.cardiganShade} skinColor={M.skin} width={30} upperLen={64} lowerLen={60} handProp={lPropNode} handWorldCancelDeg={-k.lean} showCapOverlay={false} />
            <SeamlessArm x={56} y={-122} shoulderDeg={rSh} elbowDeg={rEl} sleeveColor={M.cardigan} skinColor={M.skin} width={30} upperLen={64} lowerLen={60} handProp={rPropNode} handWorldCancelDeg={-k.lean} showCapOverlay={false} />

            {/* Cardigan + cream tee torso */}
            <path d="M -60 -130 C -66 -146 -40 -154 0 -154 C 40 -154 66 -146 60 -130 L 54 12 Q 0 24 -54 12 Z" fill={fs.isBack || backBody ? M.cardigan : M.tee} stroke={WARM_INK} strokeWidth={5} strokeLinejoin="round" />
            {!fs.isBack && !backBody && (
              <>
                <path d="M -60 -130 C -66 -70 -62 -14 -54 12 L -12 14 L -18 -142 Z" fill={M.cardigan} stroke={WARM_INK} strokeWidth={4.2} strokeLinejoin="round" />
                <path d="M 60 -130 C 66 -70 62 -14 54 12 L 12 14 L 18 -142 Z" fill={M.cardigan} stroke={WARM_INK} strokeWidth={4.2} strokeLinejoin="round" />
                <circle cx={-25} cy={-72} r={4.2} fill={M.hairTie} stroke={WARM_INK} strokeWidth={2.2} />
                <circle cx={-23} cy={-38} r={4.2} fill={M.hairTie} stroke={WARM_INK} strokeWidth={2.2} />
              </>
            )}
            {/* Smooth shoulder color blend (no cracked circles!) */}
            <ellipse cx={-50} cy={-120} rx={18} ry={18} fill={leftShoulderWet > 0.4 ? M.cardiganWet : M.cardigan} />
            <ellipse cx={50} cy={-120} rx={18} ry={18} fill={M.cardigan} />

            {/* Dramatic rain-soaked LEFT shoulder stain */}
            {leftShoulderWet > 0.08 && (
              <path d="M -62 -130 C -68 -96 -54 -60 -20 -64 C -16 -92 -16 -120 -20 -140 Z" fill={M.cardiganWet} opacity={Math.min(0.92, leftShoulderWet).toFixed(2)} />
            )}

            {/* Cozy coral scarf with gentle wind sway */}
            <path d="M -42 -146 Q 0 -114 42 -146 Q 46 -128 32 -118 Q 0 -96 -32 -118 Q -46 -128 -42 -146 Z" fill={M.scarf} stroke={WARM_INK} strokeWidth={4.4} strokeLinejoin="round" />
            {backBody && (
              <>
                <line x1={0} y1={-96} x2={0} y2={14} stroke={M.cardiganShade} strokeWidth={4} strokeLinecap="round" opacity={0.55} />
                <path d="M -30 -122 Q 0 -86 30 -122" fill="none" stroke="#B66B59" strokeWidth={4.2} strokeLinecap="round" opacity={0.75} />
              </>
            )}
            {!fs.isBack && !backBody && (
              <path d={`M 14 -120 L ${(24 + scarfSway).toFixed(1)} -54 Q ${(14 + scarfSway).toFixed(1)} -48 ${(4 + scarfSway).toFixed(1)} -54 L 2 -116 Z`} fill={M.scarf} stroke={WARM_INK} strokeWidth={4} strokeLinejoin="round" />
            )}

            {/* Foreground hand/prop override when holding forward props */}
            {(pose === "slide_plate" || leftHandProp || rightHandProp) && (
              <>
                {leftHandProp && <SeamlessArm x={-56} y={-122} shoulderDeg={lSh} elbowDeg={lEl} sleeveColor={leftShoulderWet > 0.4 ? M.cardiganWet : M.cardiganShade} skinColor={M.skin} width={30} upperLen={64} lowerLen={60} handProp={lPropNode} handWorldCancelDeg={-k.lean} showCapOverlay={true} />}
                {(pose === "slide_plate" || rightHandProp) && <SeamlessArm x={56} y={-122} shoulderDeg={rSh} elbowDeg={rEl} sleeveColor={M.cardigan} skinColor={M.skin} width={30} upperLen={64} lowerLen={60} handProp={rPropNode} handWorldCancelDeg={-k.lean} showCapOverlay={true} />}
              </>
            )}

            <rect x={-15} y={-180} width={30} height={36} rx={10} fill={M.skinShade} stroke={WARM_INK} strokeWidth={4.2} />

            {/* Head + Bun */}
            <g transform={`translate(0 ${(-238 + headBob).toFixed(1)}) rotate(${headTiltDeg.toFixed(2)})`}>
              <g transform={`translate(${bunShift} -58)`}>
                <circle cx={0} cy={0} r={29} fill={M.hair} stroke={WARM_INK} strokeWidth={4.6} />
                <ellipse cx={bunShift < 0 ? 15 : -15} cy={14} rx={12} ry={7} fill={M.hairTie} stroke={WARM_INK} strokeWidth={3} transform={`rotate(${bunShift < 0 ? -34 : 34} ${bunShift < 0 ? 15 : -15} 14)`} />
              </g>
              {!fs.isProfile && (
                <>
                  <circle cx={-62} cy={4} r={14} fill={M.skinShade} stroke={WARM_INK} strokeWidth={4.2} />
                  <circle cx={62} cy={4} r={14} fill={M.skinShade} stroke={WARM_INK} strokeWidth={4.2} />
                </>
              )}
              <ellipse cx={0} cy={0} rx={64} ry={68} fill={fs.isBack ? M.hair : M.skin} stroke={WARM_INK} strokeWidth={5} />
              {!fs.isBack ? (
                <>
                  <path d="M -68 -8 C -72 -68 -30 -88 0 -86 C 34 -88 72 -66 68 -8 C 52 -32 32 -40 8 -34 C -8 -44 -34 -34 -68 -8 Z" fill={M.hair} stroke={WARM_INK} strokeWidth={4.6} strokeLinejoin="round" />
                  <path d="M -64 -6 C -68 20 -58 46 -46 56 M 64 -6 C 68 20 58 46 46 56" fill="none" stroke={M.hair} strokeWidth={11} strokeLinecap="round" />
                  <path d="M -34 -64 Q 0 -76 30 -60" fill="none" stroke={M.hairHighlight} strokeWidth={6} strokeLinecap="round" opacity={0.58} />
                  {hasEarbuds && (
                    <>
                      <rect x={-64} y={2} width={10} height={24} rx={5} fill="#FFFFFF" stroke={WARM_INK} strokeWidth={2.5} />
                      <rect x={54} y={2} width={10} height={24} rx={5} fill="#FFFFFF" stroke={WARM_INK} strokeWidth={2.5} />
                    </>
                  )}
                  <StorybookFace
                    expr={expr}
                    frame={frame}
                    seed={seed}
                    gazeX={gazeX}
                    gazeY={gazeY}
                    blushLevel={blushLevel}
                    tearLevel={tearLevel}
                    skinShade={M.skinShade}
                    hairColor={M.hair}
                    isGirl={true}
                    shiftX={fs.shiftX}
                    isProfile={fs.isProfile}
                    uid={uid}
                  />
                </>
              ) : (
                <path d="M -34 -48 Q 0 -64 34 -48" fill="none" stroke={M.hairHighlight} strokeWidth={6.5} strokeLinecap="round" opacity={0.5} />
              )}
            </g>
          </g>
        </g>
      </PaperCutoutGroup>
    </g>
  );
};

export interface SisterPuppetRigProps {
  x?: number;
  y?: number;
  scale?: number;
  expr?: TsbExpression;
  frame?: number;
  propNode?: React.ReactNode;
  umbrellaInHand?: { tiltDeg?: number; scale?: number; dripping?: boolean; flipX?: boolean };
}

/** Maya's Little Sister v2 — FIXED seamless coral raincoat sleeve anchored cleanly to torso! */
export const SisterPuppetRig: React.FC<SisterPuppetRigProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  expr = "crying",
  frame = 0,
  propNode,
  umbrellaInHand,
}) => {
  const uid = tsbSanitizeId(useId());
  const S = TSB_CHARACTER_COLORS.sister;
  const trembleX = Math.sin(frame * 0.65) * 1.4;
  const breathe = Math.sin(frame * 0.12) * 2.5;
  return (
    <g transform={`translate(${(x + trembleX).toFixed(1)} ${y}) scale(${scale})`}>
      <PaperCutoutGroup enableRim={true} enableShadow={true} rimWidth={1.8} shadowDy={7}>
        <ellipse cx={0} cy={5} rx={62} ry={14} fill="#16101B" opacity={0.34} />
        <g>
          <path d="M -26 -110 L -24 0 L 2 0 L -2 -110 Z" fill="#3D3846" stroke={WARM_INK} strokeWidth={4.2} />
          <path d="M 4 -110 L 4 0 L 28 0 L 28 -110 Z" fill="#3D3846" stroke={WARM_INK} strokeWidth={4.2} />
          <rect x={-32} y={-44} width={38} height={46} rx={10} fill={S.boots} stroke={WARM_INK} strokeWidth={4.2} />
          <rect x={-2} y={-44} width={38} height={46} rx={10} fill={S.boots} stroke={WARM_INK} strokeWidth={4.2} />
        </g>
        <g transform={`translate(0 ${(-108 + breathe).toFixed(1)})`}>
          {/* Both sleeves anchored cleanly WITH matched coral raincoat fill (#CC7872!) */}
          <SeamlessArm
            x={-50}
            y={-106}
            shoulderDeg={umbrellaInHand ? 128 : 14}
            elbowDeg={umbrellaInHand ? 24 : -8}
            sleeveColor={S.coat}
            skinColor={S.skin}
            width={28}
            upperLen={54}
            lowerLen={50}
            handProp={
              umbrellaInHand ? (
                <YellowUmbrellaProp anchor="handle" scale={umbrellaInHand.scale ?? 1.1} tiltDeg={umbrellaInHand.tiltDeg ?? -10} frame={frame} dripping={umbrellaInHand.dripping ?? true} flipX={umbrellaInHand.flipX ?? true} />
              ) : undefined
            }
            showCapOverlay={false}
          />
          <SeamlessArm
            x={50}
            y={-106}
            shoulderDeg={-38}
            elbowDeg={-44}
            sleeveColor={S.coat}
            skinColor={S.skin}
            width={28}
            upperLen={52}
            lowerLen={48}
            showCapOverlay={false}
          />

          {/* A-line coral raincoat overlapping shoulder roots seamlessly */}
          <path
            d="M -54 -124 C -70 -52 -74 0 -76 26 Q 0 38 76 26 C 74 0 70 -52 54 -124 Q 0 -142 -54 -124 Z"
            fill={S.coat}
            stroke={WARM_INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <ellipse cx={-48} cy={-108} rx={18} ry={18} fill={S.coat} />
          <ellipse cx={48} cy={-108} rx={18} ry={18} fill={S.coat} />
          <line x1={0} y1={-124} x2={0} y2={30} stroke={S.coatShade} strokeWidth={4} />
          {[-86, -46, -6].map((by) => (
            <circle key={by} cx={-10} cy={by} r={5} fill="#F3EDE0" stroke={WARM_INK} strokeWidth={2.4} />
          ))}
          {propNode && <g transform="translate(8 -12)">{propNode}</g>}

          {/* Head + ponytail */}
          <g transform="translate(0 -208)">
            <path d="M 38 -52 C 74 -72 86 -36 74 8 C 60 -10 52 -24 38 -36 Z" fill={S.hair} stroke={WARM_INK} strokeWidth={4.4} />
            <ellipse cx={36} cy={-48} rx={14} ry={9} fill={S.ribbon} stroke={WARM_INK} strokeWidth={3} />
            <ellipse cx={0} cy={0} rx={60} ry={62} fill={S.skin} stroke={WARM_INK} strokeWidth={5} />
            <path d="M -62 -10 C -66 -66 -26 -82 0 -80 C 30 -82 66 -62 62 -10 C 42 -28 18 -34 0 -28 C -20 -34 -44 -26 -62 -10 Z" fill={S.hair} stroke={WARM_INK} strokeWidth={4.4} strokeLinejoin="round" />
            <StorybookFace expr={expr} frame={frame} seed={47} tearLevel={0.98} skinShade={S.skinShade} hairColor={S.hair} isGirl={true} uid={uid} />
          </g>
        </g>
      </PaperCutoutGroup>
    </g>
  );
};

export interface TsbPovHandsPropProps {
  /** Which hand grip silhouette matches the insert */
  variant?: "two_hands_hold" | "phone_grip" | "umbrella_hand" | "reach_card";
  sleeveColor?: string;
  wetness?: number;
  frame?: number;
  children?: React.ReactNode;
}

/**
 * First-person POV hands (modeled on IMG_2705 00:24 look-down inserts!)
 * Wraps envelopes, photo strips, sticky notes, boarding passes, and phones
 * so NO hero prop ever floats disconnected in empty sky!
 */
export const TsbPovHandsProp: React.FC<TsbPovHandsPropProps> = ({
  variant = "two_hands_hold",
  sleeveColor = TSB_CHARACTER_COLORS.leo.hoodieWet,
  wetness = 0.7,
  frame = 0,
  children,
}) => {
  const skin = TSB_CHARACTER_COLORS.leo.skin;
  const shade = TSB_CHARACTER_COLORS.leo.skinShade;
  const tremor = wetness > 0.5 ? Math.sin(frame * 0.45) * 2.2 : Math.sin(frame * 0.08) * 1.2;

  return (
    <g transform={`translate(${tremor.toFixed(1)} 0)`}>
      {children}
      {variant === "two_hands_hold" && (
        <g pointerEvents="none">
          {/* Left sleeve extending cleanly off bottom screen edge (y=2120!) */}
          <path d="M 38 2120 L 182 920 L 290 945 L 214 2120 Z" fill={sleeveColor} stroke={WARM_INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M 178 930 L 292 955 L 286 994 L 172 969 Z" fill={sleeveColor} stroke={WARM_INK} strokeWidth={5} opacity={0.85} />
          {/* Left thumb/palm pinching OUTER border (leaves text 100% unobstructed!) */}
          <ellipse cx={244} cy={878} rx={44} ry={58} transform="rotate(-12 244 878)" fill={skin} stroke={WARM_INK} strokeWidth={5.2} />
          <path d="M 226 852 Q 242 868 236 898" fill="none" stroke={shade} strokeWidth={3.8} strokeLinecap="round" />

          {/* Right sleeve extending cleanly off bottom screen edge (y=2120!) */}
          <path d="M 1042 2120 L 898 920 L 790 945 L 866 2120 Z" fill={sleeveColor} stroke={WARM_INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M 902 930 L 788 955 L 794 994 L 908 969 Z" fill={sleeveColor} stroke={WARM_INK} strokeWidth={5} opacity={0.85} />
          <ellipse cx={836} cy={878} rx={44} ry={58} transform="rotate(12 836 878)" fill={skin} stroke={WARM_INK} strokeWidth={5.2} />
          <path d="M 854 852 Q 838 868 844 898" fill="none" stroke={shade} strokeWidth={3.8} strokeLinecap="round" />
        </g>
      )}
      {variant === "phone_grip" && (
        <g pointerEvents="none">
          {/* Sleeve extends cleanly off bottom edge (y=2120) */}
          <path d="M 215 2120 L 320 970 L 442 992 L 378 2120 Z" fill={sleeveColor} stroke={WARM_INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M 318 980 L 446 1002 L 438 1042 L 310 1020 Z" fill={sleeveColor} stroke={WARM_INK} strokeWidth={5} opacity={0.85} />
          {/* Fingers hugging OUTER right bezel (clear of 8:24 & RAINING!) */}
          {[710, 775, 840].map((fy) => (
            <ellipse key={fy} cx={712} cy={fy} rx={30} ry={21} fill={skin} stroke={WARM_INK} strokeWidth={5} />
          ))}
          {/* Thumb hugging OUTER left edge (clear of 41 MIN!) */}
          <ellipse cx={366} cy={872} rx={34} ry={54} transform="rotate(-14 366 872)" fill={skin} stroke={WARM_INK} strokeWidth={5.2} />
        </g>
      )}
      {variant === "umbrella_hand" && (
        <g pointerEvents="none">
          {/* Sleeve extends cleanly off bottom edge (y=2120) */}
          <path d="M 95 2120 L 348 970 L 460 1012 L 265 2120 Z" fill={sleeveColor} stroke={WARM_INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M 342 978 L 464 1020 L 450 1058 L 328 1016 Z" fill={sleeveColor} stroke={WARM_INK} strokeWidth={5} opacity={0.85} />
          <ellipse cx={435} cy={955} rx={56} ry={46} fill={skin} stroke={WARM_INK} strokeWidth={5.4} />
          <path d="M 412 940 Q 438 954 422 978" fill="none" stroke={shade} strokeWidth={4} strokeLinecap="round" />
        </g>
      )}
      {variant === "reach_card" && (
        <g pointerEvents="none">
          <path d="M 90 2120 L 245 975 L 352 998 L 235 2120 Z" fill={sleeveColor} stroke={WARM_INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M 240 985 L 356 1008 L 348 1046 L 232 1023 Z" fill={sleeveColor} stroke={WARM_INK} strokeWidth={5} opacity={0.85} />
          <ellipse cx={292} cy={926} rx={44} ry={56} transform="rotate(14 292 926)" fill={skin} stroke={WARM_INK} strokeWidth={5.2} />
        </g>
      )}
    </g>
  );
};
