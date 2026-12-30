import React, { useId } from "react";
import { PaperCutoutGroup, SplitPinJoint } from "../PaperCraftPrimitives";
import { WARM_INK, isBlinking } from "../puppetCraft";
import {
  TSB_CHARACTER_COLORS,
  type TsbAgeStage,
  type TsbExpression,
  tsbSanitizeId,
} from "./tsbTypes";
import { YellowUmbrellaProp } from "./tsbProps";

/* ============================================================================
 * tsbCharacters.tsx — Flagship Articulated 2D Flat-Vector Puppet Rigs
 * Leo, Maya, and Maya's Little Sister:
 * - Pure-code SVG + WARM_INK (#241726) variable-weight contours + die-cut rims
 * - Clean lidded storybook eyes (ZERO bug-eyes!), dual catchlights, gazeX/Y
 * - 12 emotional expressions (warm_smile, happy_squint, shy_blush, crying,
 *   laugh_tears, shocked, teasing_grin, determined, sad_soft, etc.)
 * - Authentic rain-soaked darkened shoulder overlays + glistening tear streaks
 * - Age progression variants (kid10 / teen16 / young18) + full sprint leg cycle
 * - Strict isolation: ZERO Track 1 Noir imports, ZERO <Img>, ZERO Math.random()
 * ============================================================================ */

interface FaceProps {
  expr: TsbExpression;
  frame: number;
  seed: number;
  gazeX?: number;
  gazeY?: number;
  blushLevel?: number;
  tearLevel?: number;
  skinColor: string;
  skinShade: string;
  hairColor: string;
  isGirl?: boolean;
  uid: string;
}

/** Shared expressive storybook face (clean lidded eyes, tapered brows, sculpted nose & tears). */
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
  uid,
}) => {
  const blink = isBlinking(frame, seed) && expr !== "happy_squint" && expr !== "laugh_tears";
  const gx = Math.max(-5.5, Math.min(5.5, gazeX));
  const gy = Math.max(-4.5, Math.min(4.5, gazeY));
  const effectiveBlush = Math.max(blushLevel, expr === "shy_blush" ? 0.85 : expr === "warm_smile" ? 0.25 : 0);
  const effectiveTears = Math.max(
    tearLevel,
    expr === "crying" ? 1 : expr === "laugh_tears" ? 0.8 : expr === "sad_soft" ? 0.35 : 0
  );
  const tearDropY = (frame * 1.4 + seed * 11) % 34;

  // Brow geometry per emotion
  const browConfig: Record<TsbExpression, { l: string; r: string; dy: number }> = {
    neutral: { l: "M -42 -26 Q -25 -32 -11 -27", r: "M 11 -27 Q 25 -32 42 -26", dy: 0 },
    warm_smile: { l: "M -42 -28 Q -26 -35 -11 -29", r: "M 11 -29 Q 26 -35 42 -28", dy: -1 },
    happy_squint: { l: "M -42 -30 Q -26 -38 -11 -31", r: "M 11 -31 Q 26 -38 42 -30", dy: -2 },
    shy_blush: { l: "M -42 -23 Q -25 -34 -11 -30", r: "M 11 -30 Q 25 -34 42 -23", dy: -1 },
    teasing_grin: { l: "M -42 -25 Q -25 -30 -11 -26", r: "M 11 -32 Q 27 -40 43 -31", dy: -1 },
    confused: { l: "M -42 -32 Q -25 -39 -11 -30", r: "M 11 -24 Q 25 -27 42 -22", dy: -1 },
    curious: { l: "M -42 -31 Q -26 -38 -11 -31", r: "M 11 -31 Q 26 -38 42 -31", dy: -2 },
    shocked: { l: "M -43 -38 Q -26 -48 -10 -37", r: "M 10 -37 Q 26 -48 43 -38", dy: -3 },
    sad_soft: { l: "M -42 -22 Q -26 -29 -10 -34", r: "M 10 -34 Q 26 -29 42 -22", dy: 0 },
    crying: { l: "M -42 -21 Q -26 -28 -10 -36", r: "M 10 -36 Q 26 -28 42 -21", dy: 0 },
    determined: { l: "M -43 -31 Q -25 -25 -10 -22", r: "M 10 -22 Q 25 -25 43 -31", dy: 1 },
    laugh_tears: { l: "M -42 -29 Q -26 -39 -10 -34", r: "M 10 -34 Q 26 -39 42 -29", dy: -2 },
  };
  const bc = browConfig[expr];

  const renderEye = (side: -1 | 1) => {
    const cx = side * 26;
    const cy = -4;
    if (expr === "happy_squint" || expr === "laugh_tears") {
      return (
        <g key={`eye-${side}`}>
          <path
            d={`M ${cx - 14} ${cy + 4} Q ${cx} ${cy - 13} ${cx + 14} ${cy + 4}`}
            fill="none"
            stroke={WARM_INK}
            strokeWidth={5.2}
            strokeLinecap="round"
          />
          {isGirl && (
            <path
              d={`M ${cx + side * 12} ${cy + 1} L ${cx + side * 18} ${cy - 6}`}
              stroke={WARM_INK}
              strokeWidth={3.2}
              strokeLinecap="round"
            />
          )}
        </g>
      );
    }
    if (blink) {
      return (
        <path
          key={`eye-${side}`}
          d={`M ${cx - 13} ${cy + 2} Q ${cx} ${cy + 8} ${cx + 13} ${cy + 2}`}
          fill="none"
          stroke={WARM_INK}
          strokeWidth={4.6}
          strokeLinecap="round"
        />
      );
    }

    const eyeRx = expr === "shocked" ? 13 : 12;
    const eyeRy = expr === "shocked" ? 15.5 : expr === "shy_blush" ? 11.5 : 13;
    const irisR = expr === "shocked" ? 5.6 : 7.2;
    const clipId = `eb-clip-${uid}-${side > 0 ? "r" : "l"}`;

    return (
      <g key={`eye-${side}`}>
        <defs>
          <clipPath id={clipId}>
            <ellipse cx={cx} cy={cy} rx={eyeRx} ry={eyeRy} />
          </clipPath>
        </defs>
        <ellipse cx={cx} cy={cy} rx={eyeRx} ry={eyeRy} fill="#FFFDF8" stroke={WARM_INK} strokeWidth={3.6} />
        <g clipPath={`url(#${clipId})`}>
          {/* Warm dark iris & pupil */}
          <circle cx={cx + gx} cy={cy + gy + 1} r={irisR + 1.8} fill={isGirl ? "#4C322D" : "#302836"} />
          <circle cx={cx + gx} cy={cy + gy + 1} r={irisR * 0.62} fill="#18121A" />
          {/* Dual storybook catchlights */}
          <circle cx={cx + gx - 2.6} cy={cy + gy - 2.4} r={2.8} fill="#FFFFFF" />
          <circle cx={cx + gx + 2.8} cy={cy + gy + 2.6} r={1.4} fill="#FFFFFF" opacity={0.8} />
          {/* Subtle upper eyelid shadow for soulful depth */}
          {(expr === "sad_soft" || expr === "crying" || expr === "shy_blush" || expr === "warm_smile") && (
            <path
              d={`M ${cx - 16} ${cy - 18} L ${cx + 16} ${cy - 18} L ${cx + 16} ${cy - 4} Q ${cx} ${cy - 9} ${cx - 16} ${cy - 4} Z`}
              fill={skinShade}
              opacity={0.45}
            />
          )}
          {/* Shimmering lower tear rim when crying */}
          {effectiveTears > 0.45 && (
            <path
              d={`M ${cx - 12} ${cy + 8} Q ${cx} ${cy + 14} ${cx + 12} ${cy + 8}`}
              fill="none"
              stroke="#C9ECFF"
              strokeWidth={4.2}
              strokeLinecap="round"
              opacity={0.92}
            />
          )}
        </g>
        {/* Tapered dark upper lash line */}
        <path
          d={`M ${cx - eyeRx - 1} ${cy - 2} Q ${cx} ${cy - eyeRy - 3} ${cx + eyeRx + 1} ${cy - 2}`}
          fill="none"
          stroke={WARM_INK}
          strokeWidth={isGirl ? 5.2 : 4.5}
          strokeLinecap="round"
        />
        {isGirl && (
          <path
            d={`M ${cx + side * (eyeRx - 1)} ${cy - 4} L ${cx + side * (eyeRx + 6)} ${cy - 10}`}
            stroke={WARM_INK}
            strokeWidth={3.2}
            strokeLinecap="round"
          />
        )}
      </g>
    );
  };

  // Mouth shapes
  const renderMouth = () => {
    switch (expr) {
      case "warm_smile":
      case "shy_blush":
        return <path d="M -15 30 Q 0 43 16 29" fill="none" stroke={WARM_INK} strokeWidth={4.2} strokeLinecap="round" />;
      case "happy_squint":
      case "teasing_grin":
        return (
          <g>
            <path d="M -20 26 Q 0 48 21 25 Z" fill="#FFFDF8" stroke={WARM_INK} strokeWidth={4} strokeLinejoin="round" />
          </g>
        );
      case "laugh_tears":
        return (
          <g>
            <path d="M -24 24 Q 0 54 24 24 Q 0 28 -24 24 Z" fill="#9E484C" stroke={WARM_INK} strokeWidth={4.2} strokeLinejoin="round" />
            <path d="M -16 27 Q 0 34 16 27 Z" fill="#FFFDF8" />
            <ellipse cx={0} cy={40} rx={11} ry={6} fill="#E07C7F" />
          </g>
        );
      case "shocked":
        return <ellipse cx={0} cy={35} rx={11} ry={14} fill="#873D45" stroke={WARM_INK} strokeWidth={4.2} />;
      case "confused":
      case "curious":
        return <path d="M -12 34 Q 2 30 12 35" fill="none" stroke={WARM_INK} strokeWidth={4.2} strokeLinecap="round" />;
      case "sad_soft":
        return <path d="M -14 38 Q 0 28 14 38" fill="none" stroke={WARM_INK} strokeWidth={4.2} strokeLinecap="round" />;
      case "crying":
        return (
          <path
            d="M -18 40 Q -6 29 0 33 Q 6 29 18 40"
            fill="none"
            stroke={WARM_INK}
            strokeWidth={4.4}
            strokeLinecap="round"
          />
        );
      case "determined":
        return <path d="M -14 35 L 14 33" stroke={WARM_INK} strokeWidth={4.4} strokeLinecap="round" />;
      case "neutral":
      default:
        return <path d="M -12 32 Q 0 36 12 32" fill="none" stroke={WARM_INK} strokeWidth={4} strokeLinecap="round" />;
    }
  };

  return (
    <g>
      {/* Subtle warm coral cheek blush */}
      {effectiveBlush > 0.05 && (
        <g opacity={(effectiveBlush * 0.65).toFixed(2)}>
          <ellipse cx={-38} cy={18} rx={17} ry={9.5} fill="#EB7E85" />
          <ellipse cx={38} cy={18} rx={17} ry={9.5} fill="#EB7E85" />
          {effectiveBlush > 0.55 && (
            <>
              <line x1={-46} y1={14} x2={-42} y2={22} stroke="#DF646E" strokeWidth={2.2} strokeLinecap="round" />
              <line x1={-37} y1={14} x2={-33} y2={22} stroke="#DF646E" strokeWidth={2.2} strokeLinecap="round" />
              <line x1={33} y1={14} x2={37} y2={22} stroke="#DF646E" strokeWidth={2.2} strokeLinecap="round" />
              <line x1={42} y1={14} x2={46} y2={22} stroke="#DF646E" strokeWidth={2.2} strokeLinecap="round" />
            </>
          )}
        </g>
      )}
      {/* Sculpted little nose */}
      <path
        d="M -2 6 Q 4 14 -1 17"
        fill="none"
        stroke={skinShade}
        strokeWidth={3.6}
        strokeLinecap="round"
      />
      {/* Eyes */}
      {renderEye(-1)}
      {renderEye(1)}
      {/* Expressive tapered brows */}
      <g transform={`translate(0 ${bc.dy})`}>
        <path d={bc.l} fill="none" stroke={hairColor} strokeWidth={isGirl ? 5.2 : 6.4} strokeLinecap="round" />
        <path d={bc.r} fill="none" stroke={hairColor} strokeWidth={isGirl ? 5.2 : 6.4} strokeLinecap="round" />
      </g>
      {/* Mouth */}
      {renderMouth()}
      {/* Animated glistening tear drops sliding down cheeks */}
      {effectiveTears > 0.3 && (
        <g opacity={Math.min(1, effectiveTears).toFixed(2)}>
          <path d={`M -30 8 Q -35 ${16 + tearDropY * 0.4} -31 ${22 + tearDropY * 0.8}`} stroke="#BCE6FF" strokeWidth={4.5} strokeLinecap="round" fill="none" />
          <path d={`M 30 8 Q 35 ${16 + tearDropY * 0.3} 31 ${24 + tearDropY * 0.7}`} stroke="#BCE6FF" strokeWidth={4.5} strokeLinecap="round" fill="none" />
          <ellipse cx={-31} cy={22 + tearDropY * 0.8} rx={4.2} ry={6.2} fill="#D9F2FF" stroke="#7CB6D9" strokeWidth={1.3} />
          <ellipse cx={31} cy={24 + tearDropY * 0.7} rx={4.2} ry={6.2} fill="#D9F2FF" stroke="#7CB6D9" strokeWidth={1.3} />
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
  facing?: "left" | "right";
  gazeX?: number;
  gazeY?: number;
  headTiltDeg?: number;
  torsoTiltDeg?: number;
  /** 0 = dry hoodie, 1 = soaked dark rain-sheen hoodie */
  wetness?: number;
  age?: TsbAgeStage;
  /** Optional pose mode */
  pose?: "stand" | "walk" | "sprint" | "sit" | "reach_tap" | "hold_umbrella" | "hold_cups" | "hold_note" | "shrug";
  /** Optional right-hand prop slot drawn upright (automatically cancels arm rotation) */
  propNode?: React.ReactNode;
  /** Optional umbrella locked directly into character's raised hand grip (zero float/spin!) */
  umbrellaInHand?: { tiltDeg?: number; scale?: number; dripping?: boolean; flipX?: boolean };
  showPaperRim?: boolean;
}

/** Leo — messy dark hair, navy hoodie w/ drawstrings & pouch, warm expressive puppet rig. */
export const LeoPuppetRig: React.FC<LeoPuppetRigProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  expr = "neutral",
  frame = 0,
  seed = 11,
  facing = "right",
  gazeX = 0,
  gazeY = 0,
  headTiltDeg = 0,
  torsoTiltDeg = 0,
  wetness = 0,
  age = "young18",
  pose = "stand",
  propNode,
  umbrellaInHand,
  showPaperRim = true,
}) => {
  const uid = tsbSanitizeId(useId());
  const L = TSB_CHARACTER_COLORS.leo;
  const ageScale = age === "kid10" ? 0.82 : age === "teen16" ? 0.94 : 1.0;
  const flip = facing === "left" ? -1 : 1;
  const breathe = Math.sin(frame * 0.07 + seed) * 3.2;
  const walkCycle = pose === "sprint" ? frame * 0.42 + 0.7 : pose === "walk" ? frame * 0.18 + 0.8 : 0;
  const legSwing = pose === "sprint" ? 44 : pose === "walk" ? 22 : 0;
  const lLeg = Math.sin(walkCycle) * legSwing;
  const rLeg = -Math.sin(walkCycle) * legSwing;
  const lean = torsoTiltDeg + (pose === "sprint" ? 20 : pose === "walk" ? 4 : 0);
  const bodyColor = wetness > 0.5 ? L.hoodieWet : L.hoodie;
  const leftArmAngle = pose === "shrug" ? 28 : pose === "sprint" ? -rLeg * 0.85 : 14 + Math.sin(frame * 0.05) * 3;
  const rightArmAngle =
    umbrellaInHand || pose === "hold_umbrella"
      ? -128
      : pose === "reach_tap"
      ? -88
      : pose === "hold_cups"
      ? -48
      : pose === "hold_note"
      ? -56
      : pose === "shrug"
      ? -28
      : pose === "sprint"
      ? -lLeg * 0.85
      : -14 - Math.sin(frame * 0.05) * 3;

  return (
    <g transform={`translate(${x} ${y}) scale(${(flip * scale * ageScale).toFixed(3)} ${(scale * ageScale).toFixed(3)})`}>
      <PaperCutoutGroup enableRim={showPaperRim} enableShadow={true} rimWidth={1.8} shadowDy={8}>
        {/* Ground contact shadow */}
        {pose !== "sit" && (
          <ellipse cx={0} cy={4} rx={pose === "sprint" ? 96 : 82} ry={18} fill="#18121B" opacity={0.34} />
        )}

        {/* Legs & chunky sneakers */}
        {pose !== "sit" && (
          <g>
            {/* Left leg */}
            <g transform={`translate(-24 -165) rotate(${lLeg.toFixed(1)})`}>
              <path d="M -22 0 L -24 148 Q 0 156 24 148 L 22 0 Z" fill={L.pants} stroke={WARM_INK} strokeWidth={5} strokeLinejoin="round" />
              <path d="M -26 142 L 34 142 Q 44 156 36 168 L -28 168 Z" fill={L.shoes} stroke={WARM_INK} strokeWidth={4.8} strokeLinejoin="round" />
              <line x1={-22} y1={160} x2={34} y2={160} stroke={L.shoeAccent} strokeWidth={4.5} strokeLinecap="round" />
            </g>
            {/* Right leg */}
            <g transform={`translate(24 -165) rotate(${rLeg.toFixed(1)})`}>
              <path d="M -22 0 L -24 148 Q 0 156 24 148 L 22 0 Z" fill={L.pants} stroke={WARM_INK} strokeWidth={5} strokeLinejoin="round" />
              <path d="M -26 142 L 34 142 Q 44 156 36 168 L -28 168 Z" fill={L.shoes} stroke={WARM_INK} strokeWidth={4.8} strokeLinejoin="round" />
              <line x1={-22} y1={160} x2={34} y2={160} stroke={L.shoeAccent} strokeWidth={4.5} strokeLinecap="round" />
            </g>
          </g>
        )}

        {/* Sprint speed streaks */}
        {pose === "sprint" && (
          <g opacity={0.62}>
            <line x1={-155} y1={-320} x2={-90} y2={-320} stroke="#D8EEFF" strokeWidth={5} strokeLinecap="round" />
            <line x1={-185} y1={-210} x2={-105} y2={-210} stroke="#D8EEFF" strokeWidth={4.5} strokeLinecap="round" />
            <line x1={-135} y1={-60} x2={-75} y2={-60} stroke="#D8EEFF" strokeWidth={4} strokeLinecap="round" />
          </g>
        )}

        {/* Upper torso & hoodie */}
        <g transform={`translate(0 ${(-168 + breathe).toFixed(1)}) rotate(${lean.toFixed(1)})`}>
          {/* Sculpted navy hoodie torso */}
          <path
            d="M -70 -144 C -76 -72 -68 -14 -60 12 Q 0 24 60 12 C 68 -14 76 -72 70 -144 Q 0 -168 -70 -144 Z"
            fill={bodyColor}
            stroke={WARM_INK}
            strokeWidth={5.2}
            strokeLinejoin="round"
          />
          {/* Hoodie shadow band & kangaroo pouch */}
          <path d="M -52 -52 L 52 -52 L 42 -4 L -42 -4 Z" fill={L.hoodieShade} stroke={WARM_INK} strokeWidth={3.6} strokeLinejoin="round" opacity={0.85} />
          {/* Rain-soaked darker shoulders */}
          {wetness > 0.1 && (
            <path
              d="M -70 -144 C -66 -110 -34 -96 0 -106 C 34 -96 66 -110 70 -144 Q 0 -168 -70 -144 Z"
              fill="#111C2B"
              opacity={(wetness * 0.65).toFixed(2)}
            />
          )}
          {/* Hoodie rim highlight */}
          <path d="M -60 -138 Q -58 -76 -52 -20" fill="none" stroke="#6B92BD" strokeWidth={4} strokeLinecap="round" opacity={0.5} />
          {/* Hood collar & cream drawstrings */}
          <path d="M -42 -152 Q 0 -122 42 -152 Q 22 -166 0 -164 Q -22 -166 -42 -152 Z" fill={L.hoodieShade} stroke={WARM_INK} strokeWidth={4.4} />
          <path d="M -16 -136 L -20 -96 M 16 -136 L 20 -98" stroke={L.hoodieTrim} strokeWidth={4.2} strokeLinecap="round" />
          <circle cx={-20} cy={-94} r={3.5} fill={L.hoodieTrim} />
          <circle cx={20} cy={-96} r={3.5} fill={L.hoodieTrim} />

          {/* Left arm rendered cleanly IN FRONT with rounded shoulder cap */}
          <g transform={`translate(-66 -130) rotate(${leftArmAngle.toFixed(1)})`}>
            <circle cx={0} cy={4} r={19} fill={L.hoodieShade} stroke={WARM_INK} strokeWidth={4.6} />
            <path d="M -18 4 C -24 52 -20 98 -10 130 L 18 126 C 22 84 22 44 18 4 Z" fill={L.hoodieShade} stroke={WARM_INK} strokeWidth={4.8} strokeLinejoin="round" />
            <circle cx={4} cy={138} r={18} fill={L.skin} stroke={WARM_INK} strokeWidth={4.4} />
          </g>

          {/* Optional pin joints */}
          <SplitPinJoint cx={-66} cy={-126} variant="pewter" radius={4.5} opacity={0.28} />
          <SplitPinJoint cx={66} cy={-126} variant="pewter" radius={4.5} opacity={0.28} />

          {/* Neck bridge */}
          <rect x={-18} y={-188} width={36} height={40} rx={12} fill={L.skinShade} stroke={WARM_INK} strokeWidth={4.5} />

          {/* Right arm + hand + upright-locked umbrella / prop */}
          <g transform={`translate(66 -130) rotate(${rightArmAngle.toFixed(1)})`}>
            <circle cx={0} cy={4} r={19} fill={bodyColor} stroke={WARM_INK} strokeWidth={4.6} />
            <path d="M -18 4 C -22 50 -20 98 -10 130 L 20 126 C 24 84 24 44 18 4 Z" fill={bodyColor} stroke={WARM_INK} strokeWidth={4.8} strokeLinejoin="round" />
            <circle cx={5} cy={138} r={18.5} fill={L.skin} stroke={WARM_INK} strokeWidth={4.4} />
            {umbrellaInHand && (
              <g transform={`translate(5 138) rotate(${(-rightArmAngle - lean).toFixed(1)})`}>
                <YellowUmbrellaProp
                  x={0}
                  y={0}
                  anchor="handle"
                  scale={umbrellaInHand.scale ?? 1.25}
                  tiltDeg={umbrellaInHand.tiltDeg ?? 0}
                  frame={frame}
                  dripping={umbrellaInHand.dripping ?? true}
                  flipX={umbrellaInHand.flipX ?? false}
                />
              </g>
            )}
            {propNode && (
              <g transform={`translate(5 138) rotate(${(-rightArmAngle - lean).toFixed(1)})`}>
                {propNode}
              </g>
            )}
          </g>

          {/* Head pivot */}
          <g transform={`translate(0 -248) rotate(${headTiltDeg.toFixed(1)})`}>
            {/* Ears */}
            <circle cx={-66} cy={4} r={16} fill={L.skinShade} stroke={WARM_INK} strokeWidth={4.4} />
            <circle cx={66} cy={4} r={16} fill={L.skinShade} stroke={WARM_INK} strokeWidth={4.4} />
            {/* Face silhouette */}
            <ellipse cx={0} cy={0} rx={68} ry={72} fill={L.skin} stroke={WARM_INK} strokeWidth={5.2} />
            {/* Soft warm cheek jaw shadow */}
            <path d="M -60 22 C -48 64 48 64 60 22 C 42 54 -42 54 -60 22 Z" fill={L.skinShade} opacity={0.38} />
            {/* Layered messy dark hair */}
            <path
              d="M -72 -8 C -78 -72 -32 -92 6 -90 C 48 -88 78 -62 72 -6 C 58 -30 42 -42 20 -38 C 6 -48 -14 -36 -30 -44 C -48 -36 -60 -22 -72 -8 Z"
              fill={L.hair}
              stroke={WARM_INK}
              strokeWidth={4.8}
              strokeLinejoin="round"
            />
            {/* Forehead swept tuft & sheen */}
            <path d="M -26 -46 C -10 -24 14 -24 28 -44" fill={L.hair} stroke={WARM_INK} strokeWidth={3.8} />
            <path d="M -38 -68 Q 0 -80 34 -64" fill="none" stroke={L.hairHighlight} strokeWidth={7} strokeLinecap="round" opacity={0.62} />
            {/* Wet hair forehead strands when soaked */}
            {wetness > 0.35 && (
              <>
                <path d="M -18 -40 L -14 -22 M 16 -42 L 22 -24" stroke={L.hair} strokeWidth={4.5} strokeLinecap="round" />
                <circle cx={-34} cy={14} r={3.2} fill="#CBE9FA" />
                <circle cx={42} cy={-8} r={3.6} fill="#CBE9FA" />
              </>
            )}
            <StorybookFace
              expr={expr}
              frame={frame}
              seed={seed}
              gazeX={gazeX}
              gazeY={gazeY}
              skinColor={L.skin}
              skinShade={L.skinShade}
              hairColor={L.hair}
              isGirl={false}
              uid={uid}
            />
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
  facing?: "left" | "right";
  gazeX?: number;
  gazeY?: number;
  headTiltDeg?: number;
  torsoTiltDeg?: number;
  /** 0 = dry cardigan, 1 = soaked dark left shoulder! */
  leftShoulderWet?: number;
  blushLevel?: number;
  tearLevel?: number;
  age?: TsbAgeStage;
  hasEarbuds?: boolean;
  pose?: "stand" | "walk" | "run" | "sit" | "hold_umbrella" | "slide_plate" | "pocket_strip" | "shrug" | "hand_cheek";
  propNode?: React.ReactNode;
  umbrellaInHand?: { tiltDeg?: number; scale?: number; dripping?: boolean; flipX?: boolean };
  showPaperRim?: boolean;
}

/** Maya — messy bun w/ yellow tie, sage cardigan, coral scarf, soulful eyes & blush! */
export const MayaPuppetRig: React.FC<MayaPuppetRigProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  expr = "warm_smile",
  frame = 0,
  seed = 23,
  facing = "right",
  gazeX = 0,
  gazeY = 0,
  headTiltDeg = 0,
  torsoTiltDeg = 0,
  leftShoulderWet = 0,
  blushLevel = 0,
  tearLevel = 0,
  age = "young18",
  hasEarbuds = false,
  pose = "stand",
  propNode,
  umbrellaInHand,
  showPaperRim = true,
}) => {
  const uid = tsbSanitizeId(useId());
  const M = TSB_CHARACTER_COLORS.maya;
  const ageScale = age === "kid10" ? 0.80 : age === "teen16" ? 0.92 : 0.97;
  const flip = facing === "left" ? -1 : 1;
  const breathe = Math.sin(frame * 0.068 + seed) * 2.8;
  const walkCycle = pose === "run" ? frame * 0.36 + 0.7 : pose === "walk" ? frame * 0.17 + 0.8 : 0;
  const swing = pose === "run" ? 36 : pose === "walk" ? 20 : 0;
  const lean = torsoTiltDeg + (pose === "run" ? 14 : 0);
  const leftArmAngle = pose === "shrug" ? 26 : pose === "run" ? -Math.sin(walkCycle) * 24 : 14;
  const rightArmAngle =
    umbrellaInHand || pose === "hold_umbrella"
      ? -126
      : pose === "hand_cheek"
      ? -142
      : pose === "slide_plate"
      ? -54
      : pose === "pocket_strip"
      ? 22
      : pose === "shrug"
      ? -26
      : pose === "run"
      ? Math.sin(walkCycle) * 24
      : -14;

  return (
    <g transform={`translate(${x} ${y}) scale(${(flip * scale * ageScale).toFixed(3)} ${(scale * ageScale).toFixed(3)})`}>
      <PaperCutoutGroup enableRim={showPaperRim} enableShadow={true} rimWidth={1.8} shadowDy={8}>
        {pose !== "sit" && <ellipse cx={0} cy={4} rx={76} ry={17} fill="#18121B" opacity={0.32} />}

        {pose !== "sit" && (
          <g>
            <g transform={`translate(-22 -162) rotate(${Math.sin(walkCycle) * swing})`}>
              <path d="M -20 0 L -21 144 Q 0 152 21 144 L 20 0 Z" fill={M.skirtOrPants} stroke={WARM_INK} strokeWidth={4.8} strokeLinejoin="round" />
              <path d="M -24 140 L 30 140 Q 40 154 32 166 L -26 166 Z" fill={M.shoes} stroke={WARM_INK} strokeWidth={4.6} strokeLinejoin="round" />
            </g>
            <g transform={`translate(22 -162) rotate(${-Math.sin(walkCycle) * swing})`}>
              <path d="M -20 0 L -21 144 Q 0 152 21 144 L 20 0 Z" fill={M.skirtOrPants} stroke={WARM_INK} strokeWidth={4.8} strokeLinejoin="round" />
              <path d="M -24 140 L 30 140 Q 40 154 32 166 L -26 166 Z" fill={M.shoes} stroke={WARM_INK} strokeWidth={4.6} strokeLinejoin="round" />
            </g>
          </g>
        )}

        <g transform={`translate(0 ${(-166 + breathe).toFixed(1)}) rotate(${lean.toFixed(1)})`}>
          {/* Back messy hair bun */}
          <g transform={`translate(-46 -306) rotate(${Math.sin(frame * 0.05) * 2})`}>
            <circle cx={0} cy={0} r={30} fill={M.hair} stroke={WARM_INK} strokeWidth={4.6} />
            <ellipse cx={16} cy={14} rx={12} ry={7} fill={M.hairTie} stroke={WARM_INK} strokeWidth={3} transform="rotate(-35 16 14)" />
          </g>

          {/* Cream tee under open sage knit cardigan */}
          <path
            d="M -62 -138 C -68 -70 -62 -14 -54 14 Q 0 24 54 14 C 62 -14 68 -70 62 -138 Q 0 -160 -62 -138 Z"
            fill={M.tee}
            stroke={WARM_INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          {/* Left & right sage cardigan flaps */}
          <path d="M -62 -138 C -68 -70 -62 -14 -54 14 L -12 16 L -18 -144 Z" fill={M.cardigan} stroke={WARM_INK} strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M 62 -138 C 68 -70 62 -14 54 14 L 12 16 L 18 -144 Z" fill={M.cardigan} stroke={WARM_INK} strokeWidth={4.5} strokeLinejoin="round" />
          {/* Buttons */}
          <circle cx={-26} cy={-74} r={4.5} fill={M.hairTie} stroke={WARM_INK} strokeWidth={2.2} />
          <circle cx={-24} cy={-38} r={4.5} fill={M.hairTie} stroke={WARM_INK} strokeWidth={2.2} />
          {/* Dramatic rain-soaked LEFT shoulder stain */}
          {leftShoulderWet > 0.08 && (
            <path
              d="M -64 -138 C -70 -102 -54 -62 -20 -66 C -16 -96 -16 -124 -20 -144 Z"
              fill={M.cardiganWet}
              opacity={Math.min(0.92, leftShoulderWet).toFixed(2)}
            />
          )}
          {/* Cozy coral-terracotta scarf */}
          <path
            d="M -44 -148 Q 0 -116 44 -148 Q 48 -130 34 -120 Q 0 -98 -34 -120 Q -48 -130 -44 -148 Z"
            fill={M.scarf}
            stroke={WARM_INK}
            strokeWidth={4.4}
            strokeLinejoin="round"
          />
          <path
            d="M 14 -122 L 26 -58 Q 16 -52 6 -58 L 2 -118 Z"
            fill={M.scarf}
            stroke={WARM_INK}
            strokeWidth={4}
            strokeLinejoin="round"
          />

          {/* Left arm cleanly IN FRONT with rounded shoulder cap */}
          <g transform={`translate(-60 -126) rotate(${leftArmAngle.toFixed(1)})`}>
            <circle cx={0} cy={4} r={17} fill={leftShoulderWet > 0.4 ? M.cardiganWet : M.cardiganShade} stroke={WARM_INK} strokeWidth={4.4} />
            <path
              d="M -16 4 C -22 48 -18 96 -8 126 L 16 124 C 20 82 20 42 16 4 Z"
              fill={leftShoulderWet > 0.4 ? M.cardiganWet : M.cardiganShade}
              stroke={WARM_INK}
              strokeWidth={4.6}
              strokeLinejoin="round"
            />
            <circle cx={4} cy={132} r={16.5} fill={M.skin} stroke={WARM_INK} strokeWidth={4.2} />
          </g>

          {/* Neck */}
          <rect x={-15} y={-184} width={30} height={38} rx={10} fill={M.skinShade} stroke={WARM_INK} strokeWidth={4.2} />

          {/* Right arm + optional upright-locked umbrella / prop */}
          <g transform={`translate(60 -126) rotate(${rightArmAngle.toFixed(1)})`}>
            <circle cx={0} cy={4} r={17} fill={M.cardigan} stroke={WARM_INK} strokeWidth={4.4} />
            <path d="M -16 4 C -20 48 -18 96 -8 126 L 18 124 C 22 82 22 42 16 4 Z" fill={M.cardigan} stroke={WARM_INK} strokeWidth={4.6} strokeLinejoin="round" />
            <circle cx={5} cy={132} r={16.5} fill={M.skin} stroke={WARM_INK} strokeWidth={4.2} />
            {umbrellaInHand && (
              <g transform={`translate(5 132) rotate(${(-rightArmAngle - lean).toFixed(1)})`}>
                <YellowUmbrellaProp
                  x={0}
                  y={0}
                  anchor="handle"
                  scale={umbrellaInHand.scale ?? 1.24}
                  tiltDeg={umbrellaInHand.tiltDeg ?? 0}
                  frame={frame}
                  dripping={umbrellaInHand.dripping ?? true}
                  flipX={umbrellaInHand.flipX ?? false}
                />
              </g>
            )}
            {propNode && (
              <g transform={`translate(5 132) rotate(${(-rightArmAngle - lean).toFixed(1)})`}>
                {propNode}
              </g>
            )}
          </g>

          {/* Head */}
          <g transform={`translate(0 -244) rotate(${headTiltDeg.toFixed(1)})`}>
            <circle cx={-62} cy={4} r={14} fill={M.skinShade} stroke={WARM_INK} strokeWidth={4.2} />
            <circle cx={62} cy={4} r={14} fill={M.skinShade} stroke={WARM_INK} strokeWidth={4.2} />
            <ellipse cx={0} cy={0} rx={64} ry={68} fill={M.skin} stroke={WARM_INK} strokeWidth={5} />
            {/* Smooth bangs & warm side locks */}
            <path
              d="M -68 -8 C -72 -68 -30 -88 0 -86 C 34 -88 72 -66 68 -8 C 52 -32 32 -40 8 -34 C -8 -44 -34 -34 -68 -8 Z"
              fill={M.hair}
              stroke={WARM_INK}
              strokeWidth={4.6}
              strokeLinejoin="round"
            />
            <path d="M -64 -6 C -68 20 -58 46 -46 56" fill="none" stroke={M.hair} strokeWidth={11} strokeLinecap="round" />
            <path d="M 64 -6 C 68 20 58 46 46 56" fill="none" stroke={M.hair} strokeWidth={11} strokeLinecap="round" />
            <path d="M -34 -64 Q 0 -76 30 -60" fill="none" stroke={M.hairHighlight} strokeWidth={6.5} strokeLinecap="round" opacity={0.58} />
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
              skinColor={M.skin}
              skinShade={M.skinShade}
              hairColor={M.hair}
              isGirl={true}
              uid={uid}
            />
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

/** Maya's Little Sister — smaller raincoat silhouette, high ponytail, yellow boots & tearful eyes. */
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
  const breathe = Math.sin(frame * 0.14) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <PaperCutoutGroup enableRim={true} enableShadow={true} rimWidth={1.8} shadowDy={7}>
        <ellipse cx={0} cy={4} rx={62} ry={14} fill="#18121B" opacity={0.34} />
        {/* Yellow rain boots */}
        <g>
          <path d="M -26 -110 L -24 0 L 2 0 L -2 -110 Z" fill="#3D3846" stroke={WARM_INK} strokeWidth={4.2} />
          <path d="M 4 -110 L 4 0 L 28 0 L 28 -110 Z" fill="#3D3846" stroke={WARM_INK} strokeWidth={4.2} />
          <rect x={-32} y={-44} width={38} height={46} rx={10} fill={S.boots} stroke={WARM_INK} strokeWidth={4.2} />
          <rect x={-2} y={-44} width={38} height={46} rx={10} fill={S.boots} stroke={WARM_INK} strokeWidth={4.2} />
        </g>
        <g transform={`translate(0 ${(-108 + breathe).toFixed(1)})`}>
          {/* A-line dusty coral raincoat */}
          <path
            d="M -52 -124 C -68 -52 -74 0 -76 26 Q 0 38 76 26 C 74 0 68 -52 52 -124 Q 0 -142 -52 -124 Z"
            fill={S.coat}
            stroke={WARM_INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <line x1={0} y1={-124} x2={0} y2={30} stroke={S.coatShade} strokeWidth={4} />
          {[-86, -46, -6].map((by) => (
            <circle key={by} cx={-10} cy={by} r={5} fill="#F3EDE0" stroke={WARM_INK} strokeWidth={2.4} />
          ))}
          {/* Left raised arm gripping Maya's oversized yellow umbrella! */}
          <g transform={`translate(-54 -108) rotate(${umbrellaInHand ? 132 : 12})`}>
            <circle cx={0} cy={4} r={14} fill={S.coatShade} stroke={WARM_INK} strokeWidth={4.2} />
            <path d="M -14 4 L -12 86 L 14 84 L 14 4 Z" fill={S.coatShade} stroke={WARM_INK} strokeWidth={4.4} strokeLinejoin="round" />
            <circle cx={1} cy={92} r={14} fill={S.skin} stroke={WARM_INK} strokeWidth={4} />
            {umbrellaInHand && (
              <g transform={`translate(1 92) rotate(${umbrellaInHand ? -132 : -12})`}>
                <YellowUmbrellaProp
                  x={0}
                  y={0}
                  anchor="handle"
                  scale={umbrellaInHand.scale ?? 1.05}
                  tiltDeg={umbrellaInHand.tiltDeg ?? -12}
                  frame={frame}
                  dripping={umbrellaInHand.dripping ?? true}
                  flipX={umbrellaInHand.flipX ?? true}
                />
              </g>
            )}
          </g>
          {/* Right arm holding out soaked envelope */}
          <path d="M 52 -106 L 78 -54 L 62 -34 L 30 -82 Z" fill={S.coat} stroke={WARM_INK} strokeWidth={4.4} strokeLinejoin="round" />
          <circle cx={68} cy={-44} r={14} fill={S.skin} stroke={WARM_INK} strokeWidth={4} />
          {propNode && <g transform="translate(8 -10)">{propNode}</g>}

          {/* Head & high ponytail */}
          <g transform="translate(0 -208)">
            <path d="M 38 -52 C 74 -72 86 -36 74 8 C 60 -10 52 -24 38 -36 Z" fill={S.hair} stroke={WARM_INK} strokeWidth={4.4} />
            <ellipse cx={36} cy={-48} rx={14} ry={9} fill={S.ribbon} stroke={WARM_INK} strokeWidth={3} />
            <ellipse cx={0} cy={0} rx={60} ry={62} fill={S.skin} stroke={WARM_INK} strokeWidth={5} />
            <path
              d="M -62 -10 C -66 -66 -26 -82 0 -80 C 30 -82 66 -62 62 -10 C 42 -28 18 -34 0 -28 C -20 -34 -44 -26 -62 -10 Z"
              fill={S.hair}
              stroke={WARM_INK}
              strokeWidth={4.4}
              strokeLinejoin="round"
            />
            <StorybookFace
              expr={expr}
              frame={frame}
              seed={47}
              tearLevel={0.95}
              skinColor={S.skin}
              skinShade={S.skinShade}
              hairColor={S.hair}
              isGirl={true}
              uid={uid}
            />
          </g>
        </g>
      </PaperCutoutGroup>
    </g>
  );
};
