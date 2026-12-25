import React, { useId } from "react";
import {
  PaperCutoutGroup,
  SplitPinJoint,
} from "./PaperCraftPrimitives";
import { ArticulatedGestureArm, type GestureType } from "./PuppetGestures";
import {
  PaperCutRestingArm,
  StorybookEyesPair,
} from "./SecretWarsBurgerRigs";
import {
  mapActingToFaceExpression,
  resolveActingState,
  type ResolvedActingState,
} from "./puppetActing";
import {
  ShadowEdgePath,
  ShadowEdgeRect,
  WARM_INK,
  clamp,
} from "./puppetCraft";

// Re-export shared Rover v2.3.0 cast & props from SecretWarsBurgerRigs so all 10 acts share one rig family.
export {
  BenWallProp,
  BurgerGodDoomRig,
  BurgerHostRig,
  BurgerMilesRig,
  BurgerOwenRig,
  BurgerPeterRig,
  FoilBurgerProp,
  JohnnySunProp,
  MultiverseOrbCluster,
  PocketLintProp,
  type BurgerRigCommonProps,
} from "./SecretWarsBurgerRigs";

/* ============================================================================
 * SecretWarsLongCastRigs.tsx — Complete v2.3.0 Rover 16:9 Cast Library
 * Cinematic Upgrade Pass 1:
 *   - All 5 peg/weak rigs fully rebuilt (Family, Illuminati, Phoenix Cyclops,
 *     broad armored Thanos, articulated Beyonder).
 *   - All 5 mid-tier rigs enriched (Reed, Sheriff Strange, Black Panther w/
 *     attached Gauntlet arm, Maker metallic dome + recognizable visor slices,
 *     aristocratic unmasked Victor von Doom).
 *   - Zero <Img>, zero Math.random(), zero CSS @keyframes, zero backdropFilter,
 *     zero Track 1 Noir imports. Brass SplitPinJoint fasteners on hero joints.
 *   - PG-13 stylized cutouts ONLY (zero gore).
 * ============================================================================ */

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

function bodyXform(acting: ResolvedActingState, footY = 304): string {
  return `translate(${acting.bodyShiftX.toFixed(1)}, ${(acting.hipBounceY + footY).toFixed(1)}) scale(${acting.squashX.toFixed(4)}, ${acting.squashY.toFixed(4)}) translate(0, ${-footY})`;
}

const DEFAULT_STILL_ACTING: ResolvedActingState = resolveActingState(
  0,
  [{ atFrame: 0, expression: "neutral", gesture: "openExplain", transitionFrames: 4 }],
  0
);

/* ============================================================================
 * 1. IVORY KING BEYONDER (`BeyonderStandeeRig`)
 * Regal alabaster-gold celestial bureaucrat with articulated arms visibly
 * gripping the cosmic DATA clipboard + optional acting lean/head tilt.
 * ============================================================================ */

export const BeyonderStandeeRig: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  frame: number;
  seed?: number;
  acting?: ResolvedActingState;
}> = ({ x = 0, y = 0, scale = 1, frame, seed = 0, acting }) => {
  const uid = sanitizeSvgId(useId());
  const robeGradId = `by-rb-${uid}`;
  const haloGradId = `by-hl-${uid}`;
  const a = acting ?? DEFAULT_STILL_ACTING;
  const floatY = Math.sin(frame * 0.06 + seed) * 8;
  const leanDeg = clamp(a.torsoLeanDeg, -6, 6);
  const headTilt = clamp(a.headTiltDeg, -6, 6);

  const clipboardProp = (
    <g transform="translate(8, -26) rotate(-8)">
      <ShadowEdgeRect x={-40} y={-54} width={80} height={106} rx={8} fill="#D9B35F" baseWidth={3.4} />
      <rect x={-16} y={-62} width={32} height={14} rx={4} fill="#F2BA42" stroke={WARM_INK} strokeWidth={2.4} />
      <rect x={-32} y={-40} width={64} height={84} rx={4} fill="#FAF6EE" stroke={WARM_INK} strokeWidth={2.4} />
      <text x={0} y={-22} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={14} fontWeight={900} fill="#5B21B6">
        DATA
      </text>
      <line x1={-22} y1={-8} x2={22} y2={-8} stroke="#7C3AED" strokeWidth={3.6} strokeLinecap="round" />
      <line x1={-22} y1={8} x2={16} y2={8} stroke={WARM_INK} strokeWidth={2.8} strokeLinecap="round" />
      <line x1={-22} y1={22} x2={18} y2={22} stroke={WARM_INK} strokeWidth={2.8} strokeLinecap="round" />
      <rect x={-22} y={32} width={22} height={6} rx={2} fill="#10B981" />
    </g>
  );

  return (
    <g transform={`translate(${x}, ${(y + floatY).toFixed(1)}) scale(${scale})`}>
      <defs>
        <linearGradient id={robeGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="68%" stopColor="#EEF1F8" />
          <stop offset="100%" stopColor="#D8DFEE" />
        </linearGradient>
        <radialGradient id={haloGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity={0.34} />
          <stop offset="100%" stopColor="#7C3AED" stopOpacity={0} />
        </radialGradient>
      </defs>

      <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} rimColor="#FFFDF8" shadowDx={4} shadowDy={10} shadowBlur={6}>
        {/* Radiant celestial back halo */}
        <circle cx={0} cy={-218} r={96} fill={`url(#${haloGradId})`} />
        <circle cx={0} cy={-218} r={80} fill="none" stroke="#F2BA42" strokeWidth={4} strokeDasharray="12 10" transform={`rotate(${(frame * 0.25 + seed * 20).toFixed(1)} 0 -218)`} />
        <circle cx={0} cy={-218} r={66} fill="none" stroke="#D9B35F" strokeWidth={2.4} opacity={0.72} />

        <g transform={`rotate(${leanDeg.toFixed(2)})`}>
          {/* Flared pleated ivory-gold robes */}
          <ShadowEdgePath
            d="M -56 -144 Q 0 -170 56 -144 L 82 232 Q 40 248 0 244 Q -40 248 -82 232 Z"
            fill={`url(#${robeGradId})`}
            baseWidth={4.2}
          />
          {/* Pleat fold shadows */}
          <path d="M -38 -40 L -50 226 M 38 -40 L 50 226" stroke="#C5CFE2" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
          {/* Vertical gold imperial sash + chevron trim */}
          <path d="M -18 -148 L -14 236 L 14 236 L 18 -148 Z" fill="#F2BA42" stroke={WARM_INK} strokeWidth={3} />
          <path d="M -10 -144 L 0 232 L 10 -144" fill="none" stroke="#FEF08A" strokeWidth={3.2} opacity={0.85} />
          <path d="M -62 -118 L 0 -76 L 62 -118" fill="none" stroke="#D9B35F" strokeWidth={6} strokeLinejoin="round" />
          <path d="M -68 188 Q 0 202 68 188" fill="none" stroke="#D9B35F" strokeWidth={6} strokeLinecap="round" />

          {/* High pointed ivory-gold collar */}
          <ShadowEdgePath d="M -66 -152 L -84 -216 L -38 -182 L 0 -164 L 38 -182 L 84 -216 L 66 -152 Z" fill="#FFFFFF" baseWidth={3.8} />
          <path d="M -72 -200 L -38 -176 L 0 -158 L 38 -176 L 72 -200" fill="none" stroke="#F2BA42" strokeWidth={3.6} strokeLinejoin="round" />

          {/* Articulated sleek white-gold arms: relaxed off-arm + clipboard grip (zero jazz-hands!) */}
          <PaperCutRestingArm
            shoulder={{ x: -56, y: -124 }}
            handTarget={{ x: -86, y: 12 }}
            upperLen={72}
            lowerLen={68}
            bendDir={1}
            sleeveColor="#EAEFF7"
            sleeveHighlight="#FFFFFF"
            cuffColor="#CFA656"
            handColor="#F4F6FA"
            handPose="fist"
            thickness={24}
            showSplitPins
            pinVariant="brass"
          />
          <ArticulatedGestureArm
            side="right"
            shoulder={{ x: 56, y: -124 }}
            handTarget={{ x: 102, y: -64 }}
            gesture="propGrip"
            upperLen={68}
            lowerLen={64}
            upperRadius={15}
            elbowRadius={12}
            wristRadius={10}
            sleeveColor="#F4F6FA"
            sleeveShade="#D4DCEB"
            sleeveHighlight="#FFFFFF"
            cuffColor="#F2BA42"
            skinColor="#FFFFFF"
            skinShade="#DCE3F0"
            skinHighlight="#FFFFFF"
            frame={frame}
            showSplitPins
            pinVariant="brass"
            heldProp={clipboardProp}
            handMotionScale={a.handMotionScale}
          />

          {/* Sculpted shoulder mantle pauldrons + brass fasteners */}
          <ShadowEdgePath d="M -74 -144 Q -36 -166 0 -152 Q 36 -166 74 -144 L 62 -106 Q 0 -92 -62 -106 Z" fill="#F8FAFC" baseWidth={3.8} />
          <SplitPinJoint cx={-56} cy={-124} radius={4.8} variant="brass" showSlot />
          <SplitPinJoint cx={56} cy={-124} radius={4.8} variant="brass" showSlot />

          {/* Serene celestial head with subtle brow tilt */}
          <g transform={`translate(0, -166) rotate(${headTilt.toFixed(2)}) translate(0, 166)`}>
            <ShadowEdgeRect x={-14} y={-178} width={28} height={28} rx={6} fill="#DCE3F0" baseWidth={3} />
            <ShadowEdgePath d="M -46 -224 Q -48 -272 0 -276 Q 48 -272 46 -224 Q 44 -176 0 -170 Q -44 -176 -46 -224 Z" fill="#FFFFFF" baseWidth={4} />
            {/* Gold temple crown crest */}
            <path d="M -40 -252 Q 0 -272 40 -252" fill="none" stroke="#F2BA42" strokeWidth={5} strokeLinecap="round" />
            <polygon points="0,-272 9,-256 0,-244 -9,-256" fill="#7C3AED" stroke={WARM_INK} strokeWidth={2.2} />
            {/* Glowing serene visor eyes & calm brows */}
            <path d="M -30 -234 L -10 -229" stroke="#7C3AED" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
            <path d="M 30 -234 L 10 -229" stroke="#7C3AED" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
            <ellipse cx={-17} cy={-218} rx={11} ry={5.5} fill="#7C3AED" />
            <ellipse cx={17} cy={-218} rx={11} ry={5.5} fill="#7C3AED" />
            <ellipse cx={-17} cy={-218} rx={4} ry={2.2} fill="#EDE9FE" />
            <ellipse cx={17} cy={-218} rx={4} ry={2.2} fill="#EDE9FE" />
            <path d="M -12 -194 Q 0 -192 12 -194" stroke="#94A3B8" strokeWidth={2.8} strokeLinecap="round" />
          </g>
        </g>
      </PaperCutoutGroup>
    </g>
  );
};

/* ============================================================================
 * 2. REED RICHARDS (`ReedRichardsRig`)
 * Classic FF4 blue suit, side-parted hair w/ silver temples, expressive brows,
 * 2-tone cel-shaded elastic stretch arm, belt, boots & brass SplitPinJoints.
 * ============================================================================ */

export const ReedRichardsRig: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  frame: number;
  acting: ResolvedActingState;
  stretchReachX?: number;
  stretchReachY?: number;
  leftGesture?: GestureType;
  rightGesture?: GestureType;
  sad?: boolean;
  determined?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  frame,
  acting,
  stretchReachX = 0,
  stretchReachY = 0,
  leftGesture = "openExplain",
  rightGesture = "point",
  sad = false,
  determined = false,
}) => {
  const uid = sanitizeSvgId(useId());
  const suitGradId = `rd-st-${uid}`;
  const skin = "#E6B692";
  const skinShade = "#C28B67";
  const eyeY = -168;
  const stretching = Math.abs(stretchReachX) > 20 || Math.abs(stretchReachY) > 20;
  const faceExpr = determined
    ? "scheming"
    : sad
      ? "worried"
      : mapActingToFaceExpression(acting.expression);
  const eyeMood = determined
    ? "stern"
    : sad
      ? "worried"
      : acting.expression === "shocked"
        ? "shocked"
        : acting.expression === "smug"
          ? "smug"
          : acting.expression === "deadpan"
            ? "deadpan"
            : "confident";
  const useLeftRest = leftGesture === "openExplain" || leftGesture === "palmUpShrug";
  const useRightRest = rightGesture === "openExplain" || rightGesture === "palmUpShrug";

  // Tapered curved elastic stretch path coordinates
  const sx = 50;
  const sy = -46;
  const ex = sx + stretchReachX;
  const ey = sy + stretchReachY;
  const cx1 = sx + stretchReachX * 0.5;
  const cy1 = sy + stretchReachY * 0.35 - 12;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <linearGradient id={suitGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#3B7ECA" />
          <stop offset="60%" stopColor="#2563A8" />
          <stop offset="100%" stopColor="#1A4578" />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={306} rx={98} ry={18} fill="#18121E" opacity={0.3} />
      <g transform={bodyXform(acting, 304)}>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} shadowDx={5} shadowDy={9} shadowBlur={5}>
          {/* Legs & detailed FF4 cuffed boots */}
          <ShadowEdgePath d="M -40 96 L -12 96 L -14 252 L -46 252 Z" fill={`url(#${suitGradId})`} baseWidth={4} />
          <ShadowEdgePath d="M 12 96 L 40 96 L 46 252 L 14 252 Z" fill={`url(#${suitGradId})`} baseWidth={4} />
          {/* Knee brads */}
          <SplitPinJoint cx={-28} cy={176} radius={4.0} variant="brass" />
          <SplitPinJoint cx={28} cy={176} radius={4.0} variant="brass" />
          {/* Boots w/ top cuffs & soles */}
          <ShadowEdgePath d="M -50 246 L -12 246 L -8 298 Q -42 308 -72 296 Q -70 280 -50 274 Z" fill="#1E293B" baseWidth={4} />
          <ShadowEdgeRect x={-52} y={240} width={42} height={14} rx={5} fill="#334155" baseWidth={3} />
          <path d="M -68 292 L -10 294" stroke="#475569" strokeWidth={4} strokeLinecap="round" />
          <ShadowEdgePath d="M 12 246 L 50 246 Q 70 280 72 296 Q 42 308 8 298 Z" fill="#1E293B" baseWidth={4} />
          <ShadowEdgeRect x={10} y={240} width={42} height={14} rx={5} fill="#334155" baseWidth={3} />
          <path d="M 10 294 L 68 292" stroke="#475569" strokeWidth={4} strokeLinecap="round" />

          <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)}) scale(1, ${(1 + acting.breathing).toFixed(4)})`}>
            {/* Left arm braces back / grips parapet when stretching OR rests clenched at hip (ZERO waving jazz-hands!) */}
            {useLeftRest || stretching ? (
              <PaperCutRestingArm
                shoulder={{ x: -52, y: -48 + acting.shoulderLift }}
                handTarget={stretching ? { x: -86, y: 66 } : { x: -76, y: 64 }}
                upperLen={72}
                lowerLen={68}
                bendDir={1}
                sleeveColor="#2563A8"
                sleeveHighlight="#5B95D6"
                cuffColor="#1E293B"
                handColor={skin}
                handPose={stretching ? "grip" : "fist"}
                thickness={24}
                showSplitPins
                pinVariant="brass"
              />
            ) : (
              <ArticulatedGestureArm
                side="left"
                shoulder={{ x: -52, y: -48 + acting.shoulderLift }}
                handTarget={{ x: -116, y: -4 }}
                gesture={leftGesture}
                upperLen={76}
                lowerLen={72}
                sleeveColor="#2563A8"
                sleeveShade="#1A4578"
                sleeveHighlight="#5B95D6"
                cuffColor="#1E293B"
                skinColor={skin}
                skinShade={skinShade}
                skinHighlight="#FDE3CC"
                frame={frame}
                triggerFrame={acting.gestureTriggerFrame}
                handMotionScale={acting.handMotionScale}
                showSplitPins
                pinVariant="brass"
              />
            )}

            {stretching ? (
              <g>
                <path
                  d={`M ${(sx + 56).toFixed(1)} ${(sy - 18).toFixed(1)} Q ${cx1.toFixed(1)} ${(cy1 - 18).toFixed(1)} ${(ex - 52).toFixed(1)} ${(ey - 17).toFixed(1)}`}
                  fill="none"
                  stroke="#93C5FD"
                  strokeWidth={2.8}
                  strokeLinecap="round"
                  opacity={0.4}
                />
                <path
                  d={`M ${sx} ${sy} Q ${cx1.toFixed(1)} ${cy1.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`}
                  fill="none"
                  stroke={WARM_INK}
                  strokeWidth={30}
                  strokeLinecap="round"
                />
                <path
                  d={`M ${sx} ${(sy + 3).toFixed(1)} Q ${cx1.toFixed(1)} ${(cy1 + 3).toFixed(1)} ${ex.toFixed(1)} ${(ey + 2).toFixed(1)}`}
                  fill="none"
                  stroke="#1A4578"
                  strokeWidth={22}
                  strokeLinecap="round"
                />
                <path
                  d={`M ${sx} ${(sy - 1).toFixed(1)} Q ${cx1.toFixed(1)} ${(cy1 - 1).toFixed(1)} ${ex.toFixed(1)} ${(ey - 1).toFixed(1)}`}
                  fill="none"
                  stroke="#2563A8"
                  strokeWidth={18}
                  strokeLinecap="round"
                />
                <path
                  d={`M ${sx + 8} ${(sy - 7).toFixed(1)} Q ${cx1.toFixed(1)} ${(cy1 - 7).toFixed(1)} ${(ex - 10).toFixed(1)} ${(ey - 6).toFixed(1)}`}
                  fill="none"
                  stroke="#6DA8E6"
                  strokeWidth={6}
                  strokeLinecap="round"
                  opacity={0.82}
                />
                {/* Desperate grasping hand reaching across breach */}
                <g transform={`translate(${ex.toFixed(1)}, ${ey.toFixed(1)})`}>
                  <rect x={-10} y={-12} width={16} height={24} rx={5} fill="#1E293B" stroke={WARM_INK} strokeWidth={3} />
                  <path d="M 4 -12 Q 20 -20 34 -12 Q 44 -6 36 1 L 40 4 Q 40 10 31 12 L 20 14 Q 8 14 4 8 Z" fill={skin} stroke={WARM_INK} strokeWidth={3.6} strokeLinejoin="round" />
                  <path d="M 18 -8 L 34 -9 M 19 0 L 36 2 M 17 7 L 31 9" stroke={WARM_INK} strokeWidth={2.5} strokeLinecap="round" />
                </g>
              </g>
            ) : useRightRest ? (
              <PaperCutRestingArm
                shoulder={{ x: 52, y: -48 + acting.shoulderLift }}
                handTarget={{ x: 78, y: 58 }}
                upperLen={72}
                lowerLen={68}
                bendDir={-1}
                sleeveColor="#2563A8"
                sleeveHighlight="#5B95D6"
                cuffColor="#1E293B"
                handColor={skin}
                handPose="fist"
                thickness={24}
                showSplitPins
                pinVariant="brass"
              />
            ) : (
              <ArticulatedGestureArm
                side="right"
                shoulder={{ x: 52, y: -48 + acting.shoulderLift }}
                handTarget={{ x: 118, y: -22 }}
                gesture={rightGesture}
                upperLen={76}
                lowerLen={72}
                sleeveColor="#2563A8"
                sleeveShade="#1A4578"
                sleeveHighlight="#5B95D6"
                cuffColor="#1E293B"
                skinColor={skin}
                skinShade={skinShade}
                skinHighlight="#FDE3CC"
                frame={frame}
                triggerFrame={acting.gestureTriggerFrame}
                handMotionScale={acting.handMotionScale}
                showSplitPins
                pinVariant="brass"
              />
            )}

            {/* Fantastic Four blue torso + angled piping + belt buckle */}
            <ShadowEdgePath d="M -64 -64 Q 0 -82 64 -64 L 50 100 Q 0 112 -50 100 Z" fill={`url(#${suitGradId})`} baseWidth={4.2} />
            {/* Dark navy collar yoke */}
            <path d="M -42 -70 Q 0 -54 42 -70 L 34 -50 Q 0 -38 -34 -50 Z" fill="#1E293B" stroke={WARM_INK} strokeWidth={3} />
            {/* Seam lines */}
            <path d="M -52 -32 L -40 88 M 52 -32 L 40 88" stroke="#1A4578" strokeWidth={2.6} opacity={0.75} />
            {/* Iconic "4" emblem */}
            <circle cx={0} cy={-14} r={25} fill="#F8FAFC" stroke={WARM_INK} strokeWidth={3.6} />
            <text x={0} y={-11} textAnchor="middle" dominantBaseline="middle" fontFamily="'Archivo Black', sans-serif" fontSize={31} fontWeight={900} fill="#1E293B">
              4
            </text>
            {/* Structured utility belt w/ metallic buckle */}
            <ShadowEdgeRect x={-52} y={84} width={104} height={22} rx={5} fill="#1E293B" baseWidth={3.4} />
            <rect x={-16} y={86} width={32} height={18} rx={4} fill="#CBD5E1" stroke={WARM_INK} strokeWidth={2.4} />
            <rect x={-8} y={91} width={16} height={8} rx={2} fill="#334155" />
            {/* Brass shoulder fasteners */}
            <SplitPinJoint cx={-52} cy={-48} radius={4.8} variant="brass" showSlot />
            <SplitPinJoint cx={52} cy={-48} radius={4.8} variant="brass" showSlot />

            {/* Neck bridge */}
            <ShadowEdgeRect x={-18} y={-106} width={36} height={42} rx={10} fill={skinShade} baseWidth={3.4} />

            {/* Head with side-parted hair, distinct silver temples, ears & expressive brows */}
            <g transform={`translate(0, ${(acting.headBobY - 94).toFixed(1)}) rotate(${acting.headTiltDeg.toFixed(2)}) translate(0, 94)`}>
              {/* Ears */}
              <ellipse cx={-63} cy={-158} rx={10} ry={15} fill={skinShade} stroke={WARM_INK} strokeWidth={3} />
              <ellipse cx={63} cy={-158} rx={10} ry={15} fill={skinShade} stroke={WARM_INK} strokeWidth={3} />
              {/* Face silhouette + subtle jawline shadow */}
              <ShadowEdgePath d="M -64 -162 Q -66 -228 0 -234 Q 66 -228 64 -162 Q 62 -98 0 -92 Q -62 -98 -64 -162 Z" fill={skin} baseWidth={4.2} />
              <path d="M 38 -196 Q 60 -160 44 -116 Q 22 -96 -6 -94 Q 42 -114 48 -158 Z" fill={skinShade} opacity={0.28} />
              {/* Sculpted side-parted dark brown hair */}
              <ShadowEdgePath d="M -66 -166 Q -72 -240 -8 -248 Q 52 -252 68 -196 Q 70 -174 66 -162 L 54 -194 Q 18 -206 -22 -214 Q -46 -204 -56 -172 Z" fill="#463226" baseWidth={3.8} />
              <path d="M -18 -216 Q 6 -234 40 -226" fill="none" stroke="#6B4F3B" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
              {/* Distinct layered silver-grey temple sweeps */}
              <path d="M -66 -188 L -58 -138 L -46 -176 L -50 -196 Z" fill="#E2E8F0" stroke={WARM_INK} strokeWidth={2.4} strokeLinejoin="round" />
              <path d="M -61 -180 L -57 -148" stroke="#94A3B8" strokeWidth={2.4} strokeLinecap="round" />
              <path d="M 66 -188 L 58 -138 L 46 -176 L 50 -196 Z" fill="#E2E8F0" stroke={WARM_INK} strokeWidth={2.4} strokeLinejoin="round" />
              <path d="M 61 -180 L 57 -148" stroke="#94A3B8" strokeWidth={2.4} strokeLinecap="round" />

              {/* Clean Chessboard-benchmark storybook eyes with upper/lower lids & tapered brows */}
              <StorybookEyesPair
                leftX={-22}
                rightX={22}
                y={eyeY}
                rx={11.5}
                ry={11}
                skinColor={skin}
                irisColor="#2D5F91"
                gazeX={stretching ? 3 : acting.gazeX}
                gazeY={acting.gazeY}
                blink={acting.blink}
                mood={eyeMood}
                browColor="#3A281E"
                browYOffset={-21}
                browWidth={28}
                browThickness={determined ? 7.2 : 6.2}
                browTiltLeft={sad ? -15 : determined ? 14 : acting.browTiltLeftDeg * 0.5}
                browTiltRight={sad ? 15 : determined ? -14 : acting.browTiltRightDeg * 0.5}
              />

              {/* Subtle nose bridge */}
              <path d="M 0 -158 L -4 -142 L 4 -140" fill="none" stroke={skinShade} strokeWidth={2.6} strokeLinecap="round" />

              {/* Mouth */}
              {sad ? (
                <path d="M -22 -118 Q 0 -138 22 -118" fill="none" stroke={WARM_INK} strokeWidth={4.4} strokeLinecap="round" />
              ) : determined ? (
                <path d="M -22 -120 Q 2 -126 24 -116" fill="none" stroke={WARM_INK} strokeWidth={4.6} strokeLinecap="round" />
              ) : faceExpr === "worried" ? (
                <path d="M -20 -122 Q -8 -128 0 -120 Q 8 -114 20 -122" fill="none" stroke={WARM_INK} strokeWidth={4} strokeLinecap="round" />
              ) : (
                <path d="M -18 -122 L 18 -122" stroke={WARM_INK} strokeWidth={4.2} strokeLinecap="round" />
              )}
            </g>
          </g>
        </PaperCutoutGroup>
      </g>
    </g>
  );
};

/* ============================================================================
 * 3. THE MAKER (`MakerRig`) — Ultimate Reed in elongated silver dome helmet
 *    Metallic sheen highlights, cyan seam, recognizable pizza-sliced helmet!
 * ============================================================================ */

export const MakerRig: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  frame: number;
  acting: ResolvedActingState;
  sliced?: boolean;
}> = ({ x = 0, y = 0, scale = 1, frame, acting, sliced = false }) => {
  const uid = sanitizeSvgId(useId());
  const domeGradId = `mk-dm-${uid}`;

  if (sliced) {
    // Clean PG-13 comic sliced silhouette: recognizable helmet dome + cyan visor + torso slices!
    const drift = (i: number) => (i % 2 === 0 ? 1 : -1) * (10 + (i % 3) * 7) + Math.sin(frame * 0.07 + i) * 3;
    return (
      <g transform={`translate(${x}, ${y}) scale(${scale})`}>
        <defs>
          <linearGradient id={domeGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="55%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
        </defs>
        <ellipse cx={0} cy={272} rx={110} ry={18} fill="#18121E" opacity={0.28} />
        <PaperCutoutGroup enableRim enableShadow rimWidth={1.9} shadowDx={3} shadowDy={7} shadowBlur={4}>
          {/* Top elongated dome crown slice */}
          <g transform={`translate(${drift(0).toFixed(1)}, -46) rotate(-5)`}>
            <ShadowEdgePath d="M -56 -160 Q -50 -238 0 -256 Q 66 -272 96 -222 Q 70 -184 56 -160 Z" fill={`url(#${domeGradId})`} baseWidth={4} />
            <path d="M -56 -160 L 56 -160" stroke="#38BDF8" strokeWidth={5} strokeLinecap="round" />
            <path d="M -18 -232 Q 26 -248 64 -216" fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.75} />
          </g>
          {/* Mid visor slice — unmistakably Maker eyes */}
          <g transform={`translate(${drift(1).toFixed(1)}, -16) rotate(4)`}>
            <ShadowEdgeRect x={-58} y={-152} width={116} height={46} rx={10} fill={`url(#${domeGradId})`} baseWidth={3.8} />
            <path d="M -46 -136 Q 0 -150 46 -136 L 40 -116 Q 0 -126 -40 -116 Z" fill="#0F172A" stroke="#38BDF8" strokeWidth={3} />
            <circle cx={-16} cy={-129} r={5} fill="#38BDF8" />
            <circle cx={16} cy={-129} r={5} fill="#38BDF8" />
            <line x1={-56} y1={-106} x2={56} y2={-106} stroke="#38BDF8" strokeWidth={4.5} strokeLinecap="round" />
          </g>
          {/* Upper chest / shoulder slice */}
          <g transform={`translate(${drift(2).toFixed(1)}, 24) rotate(-3)`}>
            <ShadowEdgePath d="M -62 -86 L 62 -86 L 54 -30 L -54 -30 Z" fill="#1E293B" baseWidth={4} />
            <path d="M -38 -84 L -12 -30 M 38 -84 L 12 -30" stroke="#38BDF8" strokeWidth={5} />
            <line x1={-54} y1={-30} x2={54} y2={-30} stroke="#38BDF8" strokeWidth={4} />
          </g>
          {/* Mid torso slice */}
          <g transform={`translate(${drift(3).toFixed(1)}, 60) rotate(3)`}>
            <ShadowEdgePath d="M -52 -18 L 52 -18 L 46 38 L -46 38 Z" fill="#1E293B" baseWidth={4} />
            <path d="M -12 -18 L 0 36 L 12 -18" fill="none" stroke="#38BDF8" strokeWidth={5} />
            <line x1={-46} y1={38} x2={46} y2={38} stroke="#38BDF8" strokeWidth={4} />
          </g>
          {/* Lower legs / base slice */}
          <g transform={`translate(${drift(4).toFixed(1)}, 96) rotate(-2)`}>
            <ShadowEdgeRect x={-44} y={50} width={88} height={38} rx={8} fill="#1E293B" baseWidth={4} />
            <ShadowEdgePath d="M -38 88 L -10 88 L -14 156 L -42 156 Z" fill="#0F172A" baseWidth={3.6} />
            <ShadowEdgePath d="M 10 88 L 38 88 L 42 156 L 14 156 Z" fill="#0F172A" baseWidth={3.6} />
          </g>
        </PaperCutoutGroup>
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <linearGradient id={domeGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="50%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={302} rx={94} ry={18} fill="#18121E" opacity={0.34} />
      <g transform={bodyXform(acting, 300)}>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} shadowDx={5} shadowDy={9} shadowBlur={5}>
          <ShadowEdgePath d="M -38 92 L -10 92 L -14 252 L -44 252 Z" fill="#1E293B" baseWidth={4} />
          <ShadowEdgePath d="M 10 92 L 38 92 L 44 252 L 14 252 Z" fill="#1E293B" baseWidth={4} />
          <ShadowEdgeRect x={-48} y={248} width={38} height={38} rx={8} fill="#0F172A" baseWidth={3.6} />
          <ShadowEdgeRect x={10} y={248} width={38} height={38} rx={8} fill="#0F172A" baseWidth={3.6} />
          <SplitPinJoint cx={-26} cy={176} radius={3.8} variant="pewter" />
          <SplitPinJoint cx={26} cy={176} radius={3.8} variant="pewter" />

          <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)})`}>
            <PaperCutRestingArm
              shoulder={{ x: -48, y: -48 }}
              handTarget={{ x: -74, y: 64 }}
              upperLen={70}
              lowerLen={66}
              bendDir={1}
              sleeveColor="#1E293B"
              sleeveHighlight="#475569"
              cuffColor="#38BDF8"
              handColor="#1E293B"
              handPose="fist"
              thickness={23}
              showSplitPins
              pinVariant="pewter"
            />
            {(acting.gesture ?? "point") === "openExplain" || (acting.gesture ?? "point") === "palmUpShrug" ? (
              <PaperCutRestingArm
                shoulder={{ x: 48, y: -48 }}
                handTarget={{ x: 74, y: 62 }}
                upperLen={70}
                lowerLen={66}
                bendDir={-1}
                sleeveColor="#1E293B"
                sleeveHighlight="#475569"
                cuffColor="#38BDF8"
                handColor="#1E293B"
                handPose="fist"
                thickness={23}
                showSplitPins
                pinVariant="pewter"
              />
            ) : (
              <ArticulatedGestureArm
                side="right"
                shoulder={{ x: 48, y: -48 }}
                handTarget={{ x: 118, y: -56 }}
                gesture={acting.gesture ?? "point"}
                upperLen={74}
                lowerLen={70}
                sleeveColor="#1E293B"
                sleeveShade="#0F172A"
                sleeveHighlight="#475569"
                cuffColor="#38BDF8"
                skinColor="#1E293B"
                skinShade="#0F172A"
                skinHighlight="#475569"
                frame={frame}
                showSplitPins
                pinVariant="pewter"
              />
            )}
            <ShadowEdgePath d="M -58 -64 Q 0 -78 58 -64 L 46 98 Q 0 110 -46 98 Z" fill="#1E293B" baseWidth={4.2} />
            {/* Glowing cyan Ultimate suit seams */}
            <path d="M -38 -56 L 0 92 L 38 -56" fill="none" stroke="#38BDF8" strokeWidth={6} strokeLinejoin="round" />
            <circle cx={0} cy={-16} r={14} fill="#0F172A" stroke="#38BDF8" strokeWidth={3} />
            <circle cx={0} cy={-16} r={5} fill="#BAE6FD" />
            <ShadowEdgeRect x={-48} y={84} width={96} height={16} rx={4} fill="#0F172A" baseWidth={3} />
            <SplitPinJoint cx={-48} cy={-48} radius={4.6} variant="brass" showSlot />
            <SplitPinJoint cx={48} cy={-48} radius={4.6} variant="brass" showSlot />
            <ShadowEdgeRect x={-16} y={-98} width={32} height={36} rx={8} fill="#64748B" baseWidth={3.4} />

            {/* Iconic elongated metallic dome helmet with sheen + cyan vents */}
            <ShadowEdgePath
              d="M -62 -156 Q -70 -248 -14 -268 Q 52 -286 96 -232 Q 66 -188 60 -150 Q 48 -98 0 -92 Q -52 -98 -62 -156 Z"
              fill={`url(#${domeGradId})`}
              baseWidth={4.2}
            />
            <path d="M -34 -244 Q 24 -266 74 -228" fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.78} />
            <path d="M -52 -196 Q 6 -212 58 -190" fill="none" stroke="#38BDF8" strokeWidth={3.5} opacity={0.7} />
            <path d="M -48 -164 Q 0 -186 48 -164 L 42 -136 Q 0 -150 -42 -136 Z" fill="#0F172A" stroke="#38BDF8" strokeWidth={3.2} />
            <circle cx={-18} cy={-154} r={5.4} fill="#38BDF8" />
            <circle cx={18} cy={-154} r={5.4} fill="#38BDF8" />
            <circle cx={-18} cy={-154} r={2.2} fill="#E0F2FE" />
            <circle cx={18} cy={-154} r={2.2} fill="#E0F2FE" />
            <line x1={-16} y1={-114} x2={-12} y2={-98} stroke="#475569" strokeWidth={3} strokeLinecap="round" />
            <line x1={0} y1={-112} x2={0} y2={-96} stroke="#475569" strokeWidth={3} strokeLinecap="round" />
            <line x1={16} y1={-114} x2={12} y2={-98} stroke="#475569" strokeWidth={3} strokeLinecap="round" />
          </g>
        </PaperCutoutGroup>
      </g>
    </g>
  );
};

/* ============================================================================
 * 4. SHERIFF DOCTOR STRANGE (`SheriffStrangeRig`)
 * Solemn furrowed brows, wired acting.gesture, glowing Eye of Agamotto,
 * ornate crimson collar + curling paper-ash upward dissolution!
 * ============================================================================ */

export const SheriffStrangeRig: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  frame: number;
  acting: ResolvedActingState;
  ashProgress?: number;
}> = ({ x = 0, y = 0, scale = 1, frame, acting, ashProgress = 0 }) => {
  const uid = sanitizeSvgId(useId());
  const eyeGlowId = `st-eg-${uid}`;
  const a = clamp(ashProgress, 0, 1);

  if (a > 0.08) {
    // Dramatic curling paper-ash silhouette dissolving upward (zero flat oval!)
    return (
      <g transform={`translate(${x}, ${y}) scale(${scale})`}>
        <ellipse cx={0} cy={302} rx={92 * (1 - a * 0.55)} ry={14} fill="#18121E" opacity={(0.26 * (1 - a * 0.65)).toFixed(2)} />
        <PaperCutoutGroup enableRim enableShadow rimWidth={1.6} shadowDx={3} shadowDy={6} shadowBlur={4}>
          {/* Shrinking lower crimson cloak wisps */}
          <g opacity={(1 - a * 0.85).toFixed(2)} transform={`translate(0, ${(a * 34).toFixed(1)}) scale(${(1 - a * 0.35).toFixed(2)}, ${(1 - a * 0.45).toFixed(2)})`}>
            <path d="M -56 -32 Q -38 92 -76 264 Q 0 282 76 264 Q 38 92 56 -32 Z" fill="#8C2F35" stroke={WARM_INK} strokeWidth={3.6} />
            <path d="M -28 24 Q 0 -10 28 24 L 22 142 L -22 142 Z" fill="#294787" opacity={0.7} />
          </g>
          {/* Swirling crimson, gold & slate cardstock ash ribbons rising upward */}
          {Array.from({ length: 22 }).map((_, i) => {
            const seedX = Math.sin(i * 1.9 + 0.4) * (40 + a * 125);
            const driftX = seedX + Math.sin(frame * 0.09 + i * 0.8) * (10 + a * 18);
            const py = 190 - i * 19 - a * (140 + (i % 5) * 32);
            const w = 14 + (i % 4) * 6;
            const h = 8 + (i % 3) * 5;
            const col = i % 5 === 0 ? "#F2BA42" : i % 3 === 0 ? "#C83E37" : i % 2 === 0 ? "#64748B" : "#CBD5E1";
            return (
              <path
                key={`ash-rb-${i}`}
                d={`M ${(-w * 0.5).toFixed(1)} 0 Q 0 ${(-h).toFixed(1)} ${(w * 0.5).toFixed(1)} 0 Q 0 ${(h * 0.7).toFixed(1)} ${(-w * 0.5).toFixed(1)} 0 Z`}
                fill={col}
                stroke={WARM_INK}
                strokeWidth={1.8}
                opacity={clamp(1 - a * 0.48 - (i / 48), 0.18, 0.95).toFixed(2)}
                transform={`translate(${driftX.toFixed(1)}, ${py.toFixed(1)}) rotate(${(i * 31 + frame * 1.8).toFixed(1)})`}
              />
            );
          })}
        </PaperCutoutGroup>
      </g>
    );
  }

  const skin = "#E6B692";
  const skinShade = "#C28B67";
  const rightGesture: GestureType = acting.gesture ?? "chinRub";
  const useRightRest = rightGesture === "openExplain" || rightGesture === "palmUpShrug" || rightGesture === "dramaticStop";
  const strangeEyeMood =
    acting.expression === "shocked"
      ? "shocked"
      : acting.expression === "worried"
        ? "worried"
        : acting.expression === "smug"
          ? "smug"
          : acting.expression === "deadpan"
            ? "deadpan"
            : "stern";
  const pulse = 0.85 + Math.sin(frame * 0.16) * 0.15;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <radialGradient id={eyeGlowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#34D399" stopOpacity={0.62} />
          <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={306} rx={106} ry={18} fill="#18121E" opacity={0.32} />
      <g transform={bodyXform(acting, 304)}>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} shadowDx={5} shadowDy={9} shadowBlur={5}>
          {/* Clean solid high-collar crimson Cloak of Levitation (single non-intersecting path!) */}
          <ShadowEdgePath
            d="M -86 -178 Q -54 -194 -32 -140 L 0 -122 L 32 -140 Q 54 -194 86 -178 L 92 -118 L 112 276 Q 0 298 -112 276 L -92 -118 Z"
            fill="#C83E37"
            baseWidth={4.2}
          />
          <path d="M -80 -166 Q -54 -176 -36 -134 L 0 -116 L 36 -134 Q 54 -176 80 -166" fill="none" stroke="#F2BA42" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M -98 258 Q 0 278 98 258" fill="none" stroke="#F2BA42" strokeWidth={4.5} strokeLinecap="round" />

          {/* Legs & boots */}
          <ShadowEdgePath d="M -42 94 L -12 94 L -14 256 L -46 256 Z" fill="#1E293B" baseWidth={4} />
          <ShadowEdgePath d="M 12 94 L 42 94 L 46 256 L 14 256 Z" fill="#1E293B" baseWidth={4} />
          <ShadowEdgeRect x={-52} y={248} width={40} height={36} rx={8} fill="#0F172A" baseWidth={3.6} />
          <ShadowEdgeRect x={12} y={248} width={40} height={36} rx={8} fill="#0F172A" baseWidth={3.6} />

          <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)})`}>
            {/* Left arm grips cloak edge cleanly low at side (ZERO waving jazz-hands!) */}
            <PaperCutRestingArm
              shoulder={{ x: -50, y: -48 + acting.shoulderLift }}
              handTarget={{ x: -74, y: 60 }}
              upperLen={72}
              lowerLen={68}
              bendDir={1}
              sleeveColor="#294787"
              sleeveHighlight="#4A72C4"
              cuffColor="#CFA656"
              handColor={skin}
              handPose="grip"
              thickness={24}
              showSplitPins
              pinVariant="brass"
            />
            {useRightRest ? (
              <PaperCutRestingArm
                shoulder={{ x: 50, y: -48 + acting.shoulderLift }}
                handTarget={{ x: 76, y: 58 }}
                upperLen={72}
                lowerLen={68}
                bendDir={-1}
                sleeveColor="#294787"
                sleeveHighlight="#4A72C4"
                cuffColor="#CFA656"
                handColor={skin}
                handPose="fist"
                thickness={24}
                showSplitPins
                pinVariant="brass"
              />
            ) : (
              <ArticulatedGestureArm
                side="right"
                shoulder={{ x: 50, y: -48 + acting.shoulderLift }}
                handTarget={{ x: rightGesture === "chinRub" ? 96 : 114, y: rightGesture === "chinRub" ? -84 : -26 }}
                gesture={rightGesture}
                upperLen={74}
                lowerLen={70}
                sleeveColor="#294787"
                sleeveShade="#1C3161"
                sleeveHighlight="#4A72C4"
                cuffColor="#CFA656"
                skinColor={skin}
                skinShade={skinShade}
                skinHighlight="#FDE3CC"
                frame={frame}
                triggerFrame={acting.gestureTriggerFrame}
                handMotionScale={acting.handMotionScale}
                showSplitPins
                pinVariant="brass"
              />
            )}

            {/* Tunic + sash + brass fasteners */}
            <ShadowEdgePath d="M -62 -64 Q 0 -78 62 -64 L 50 100 Q 0 112 -50 100 Z" fill="#294787" baseWidth={4.2} />
            <path d="M -38 -62 L 26 96" stroke="#1C3161" strokeWidth={12} opacity={0.55} />
            <ShadowEdgeRect x={-52} y={84} width={104} height={20} rx={5} fill="#5C3A21" baseWidth={3.4} />
            <rect x={-14} y={86} width={28} height={16} rx={3} fill="#F2BA42" stroke={WARM_INK} strokeWidth={2.2} />

            {/* Gold cloak clasp chain + luminous Eye of Agamotto */}
            <path d="M -46 -56 Q 0 -30 46 -56" fill="none" stroke="#F2BA42" strokeWidth={4.5} />
            <circle cx={0} cy={-44} r={34 * pulse} fill={`url(#${eyeGlowId})`} />
            <circle cx={0} cy={-44} r={16} fill="#F2BA42" stroke={WARM_INK} strokeWidth={3.2} />
            <ellipse cx={0} cy={-44} rx={10} ry={6.5} fill="#10B981" stroke={WARM_INK} strokeWidth={1.8} />
            <circle cx={0} cy={-44} r={3} fill="#A7F3D0" />

            {/* Gold Sheriff Star badge */}
            <polygon points="28,-22 33,-10 46,-10 36,-2 39,10 28,2 17,10 20,-2 10,-10 23,-10" fill="#F2BA42" stroke={WARM_INK} strokeWidth={2.5} />
            <SplitPinJoint cx={-50} cy={-48} radius={4.8} variant="brass" showSlot />
            <SplitPinJoint cx={50} cy={-48} radius={4.8} variant="brass" showSlot />

            {/* Neck + Head w/ solemn furrowed brows, goatee & silver temples */}
            <ShadowEdgeRect x={-18} y={-104} width={36} height={40} rx={10} fill={skinShade} baseWidth={3.4} />
            <g transform={`translate(0, ${(acting.headBobY - 94).toFixed(1)}) rotate(${acting.headTiltDeg.toFixed(2)}) translate(0, 94)`}>
              <ellipse cx={-61} cy={-162} rx={9} ry={14} fill={skinShade} stroke={WARM_INK} strokeWidth={2.8} />
              <ellipse cx={61} cy={-162} rx={9} ry={14} fill={skinShade} stroke={WARM_INK} strokeWidth={2.8} />
              <ShadowEdgePath d="M -62 -160 Q -64 -226 0 -230 Q 64 -226 62 -160 Q 60 -98 0 -92 Q -60 -98 -62 -160 Z" fill={skin} baseWidth={4.2} />
              <ShadowEdgePath d="M -66 -170 Q -68 -236 0 -244 Q 68 -236 66 -170 Q 48 -196 0 -202 Q -48 -196 -66 -170 Z" fill="#2D232E" baseWidth={3.8} />
              {/* Distinct silver-white temple sweeps */}
              <path d="M -64 -186 L -56 -140 L -45 -180 Z M 64 -186 L 56 -140 L 45 -180 Z" fill="#E2E8F0" stroke={WARM_INK} strokeWidth={2.2} strokeLinejoin="round" />

              {/* Warm Chessboard-benchmark lidded eyes & solemn tapered brows */}
              <StorybookEyesPair
                leftX={-22}
                rightX={22}
                y={-166}
                rx={11.5}
                ry={11}
                skinColor={skin}
                irisColor="#3F67A6"
                gazeX={acting.gazeX}
                gazeY={acting.gazeY}
                blink={acting.blink}
                mood={strangeEyeMood}
                browColor="#2D232E"
                browYOffset={-21}
                browWidth={28}
                browThickness={6.4}
                browTiltLeft={strangeEyeMood === "worried" ? -14 : 6}
                browTiltRight={strangeEyeMood === "worried" ? 14 : -6}
              />

              {/* Subtle nose + mustache + goatee */}
              <path d="M 0 -156 L -3 -140 L 3 -138" fill="none" stroke={skinShade} strokeWidth={2.4} strokeLinecap="round" />
              <path d="M -22 -128 Q 0 -136 22 -128 L 16 -122 Q 0 -126 -16 -122 Z" fill="#2D232E" />
              <path d="M -18 -122 Q 0 -114 18 -122 L 10 -102 L 0 -94 L -10 -102 Z" fill="#2D232E" stroke={WARM_INK} strokeWidth={2} strokeLinejoin="round" />
              <path d="M -10 -118 Q 0 -116 10 -118" fill="none" stroke="#EFC2A0" strokeWidth={2.4} strokeLinecap="round" />
            </g>
          </g>
        </PaperCutoutGroup>
      </g>
    </g>
  );
};

/* ============================================================================
 * 5. SUE, FRANKLIN & VALERIA (`FamilySilhouetteCluster`) — REBUILT
 * Articulated paper-cut family with faces, blonde hair, pigtails, worried
 * brows, outstretched hands reaching desperately back toward Reed!
 * ============================================================================ */

export const FamilySilhouetteCluster: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  warm?: boolean;
  frame?: number;
  acting?: ResolvedActingState;
  reaching?: boolean;
}> = ({ x = 0, y = 0, scale = 1, warm = true, frame = 0, acting, reaching = false }) => {
  const skin = "#E8BEA0";
  const skinShade = "#C28E6F";
  const sueSuit = warm ? "#3B70A0" : "#517FA8";
  const sueShade = warm ? "#254E75" : "#355C80";
  const hairGold = "#E5C156";
  const hairShade = "#BE9A32";
  const windSway = reaching ? Math.sin(frame * 0.14) * 3.5 : Math.sin(frame * 0.05) * 1.2;
  const reachAngle = reaching ? -14 + windSway * 0.5 : 0;
  const eyeMood = reaching || acting?.expression === "worried" || acting?.expression === "shocked" ? "worried" : "neutral";

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <PaperCutoutGroup enableRim enableShadow rimWidth={1.9} shadowDx={3} shadowDy={8} shadowBlur={4.5}>
        {/* SUE STORM (center — desperate grasping reach toward Reed OR calm natural hold, ZERO jazz-hands!) */}
        <g transform={`translate(0, ${(windSway * 0.4).toFixed(1)}) rotate(${(reachAngle * 0.12).toFixed(2)})`}>
          <ShadowEdgePath d="M -22 92 L -6 92 L -8 142 L -24 142 Z" fill={sueShade} baseWidth={3.2} />
          <ShadowEdgePath d="M 6 92 L 22 92 L 24 142 L 8 142 Z" fill={sueShade} baseWidth={3.2} />
          <PaperCutRestingArm
            shoulder={{ x: -38, y: -38 }}
            handTarget={reaching ? { x: -124, y: -46 } : { x: -58, y: 42 }}
            upperLen={54}
            lowerLen={50}
            bendDir={reaching ? -1 : 1}
            sleeveColor={sueSuit}
            sleeveHighlight="#80AED8"
            cuffColor="#1E293B"
            handColor={skin}
            handPose={reaching ? "grip" : "mitten"}
            thickness={19}
            showSplitPins
            pinVariant="brass"
          />
          <PaperCutRestingArm
            shoulder={{ x: 38, y: -38 }}
            handTarget={{ x: 64, y: 38 }}
            upperLen={46}
            lowerLen={44}
            bendDir={-1}
            sleeveColor={sueSuit}
            sleeveHighlight="#80AED8"
            cuffColor="#1E293B"
            handColor={skin}
            handPose="grip"
            thickness={18}
            showSplitPins
            pinVariant="brass"
          />
          <ShadowEdgePath d="M -42 -48 Q 0 -62 42 -48 L 32 96 Q 0 106 -32 96 Z" fill={sueSuit} baseWidth={3.8} />
          <path d="M -26 -54 Q 0 -42 26 -54 L 22 -38 Q 0 -28 -22 -38 Z" fill="#1E293B" stroke={WARM_INK} strokeWidth={2.4} />
          <circle cx={0} cy={-12} r={14} fill="#F3EDE0" stroke={WARM_INK} strokeWidth={2.4} />
          <text x={0} y={-10} textAnchor="middle" dominantBaseline="middle" fontFamily="'Archivo Black', sans-serif" fontSize={17} fontWeight={900} fill="#1E293B">4</text>
          <ShadowEdgeRect x={-33} y={80} width={66} height={12} rx={3} fill="#1E293B" baseWidth={2.4} />
          <ShadowEdgeRect x={-12} y={-70} width={24} height={24} rx={6} fill={skinShade} baseWidth={2.6} />
          <ShadowEdgePath d="M -52 -106 Q -56 -156 0 -158 Q 56 -156 52 -106 L 56 -66 Q 36 -56 0 -64 Q -36 -56 -56 -66 Z" fill={hairShade} baseWidth={3.4} />
          <circle cx={0} cy={-106} r={39} fill={skin} stroke={WARM_INK} strokeWidth={3.4} />
          <path d="M -44 -116 Q -44 -150 0 -152 Q 44 -150 44 -116 Q 24 -130 -4 -128 Q -28 -124 -44 -116 Z" fill={hairGold} stroke={WARM_INK} strokeWidth={2.8} strokeLinejoin="round" />
          <path d="M -22 -140 Q 2 -148 24 -136" fill="none" stroke="#F8E7A2" strokeWidth={4} strokeLinecap="round" opacity={0.76} />
          <StorybookEyesPair
            leftX={-14}
            rightX={14}
            y={-106}
            rx={7.2}
            ry={6.8}
            skinColor={skin}
            irisColor="#2D5F91"
            gazeX={reaching ? -2 : 0}
            mood={eyeMood}
            browColor="#8B6F1B"
            browYOffset={-14}
            browWidth={16}
            browThickness={3.8}
            browTiltLeft={eyeMood === "worried" ? -12 : 0}
            browTiltRight={eyeMood === "worried" ? 12 : 0}
          />
          <path d={reaching ? "M -12 -82 Q 0 -90 12 -82" : "M -10 -84 Q 0 -78 10 -84"} fill="none" stroke={WARM_INK} strokeWidth={2.8} strokeLinecap="round" />
        </g>

        {/* FRANKLIN RICHARDS (reaching with clenched/grasping hand toward Reed, ZERO waving!) */}
        <g transform={`translate(-100, ${(64 - windSway * 0.5).toFixed(1)}) scale(0.7)`}>
          <ShadowEdgePath d="M -22 86 L -6 86 L -8 134 L -24 134 Z" fill="#2A446E" baseWidth={3.2} />
          <ShadowEdgePath d="M 6 86 L 22 86 L 24 134 L 8 134 Z" fill="#2A446E" baseWidth={3.2} />
          <PaperCutRestingArm
            shoulder={{ x: -34, y: -32 }}
            handTarget={reaching ? { x: -84, y: -22 } : { x: -50, y: 40 }}
            upperLen={46}
            lowerLen={44}
            bendDir={reaching ? -1 : 1}
            sleeveColor="#D99432"
            sleeveHighlight="#F0BD68"
            cuffColor="#F3EDE0"
            handColor={skin}
            handPose={reaching ? "grip" : "mitten"}
            thickness={17}
            showSplitPins
            pinVariant="brass"
          />
          <PaperCutRestingArm
            shoulder={{ x: 34, y: -32 }}
            handTarget={{ x: 50, y: 38 }}
            upperLen={42}
            lowerLen={40}
            bendDir={-1}
            sleeveColor="#D99432"
            sleeveHighlight="#F0BD68"
            cuffColor="#F3EDE0"
            handColor={skin}
            handPose="grip"
            thickness={16}
            showSplitPins
            pinVariant="brass"
          />
          <ShadowEdgePath d="M -38 -42 Q 0 -54 38 -42 L 32 88 L -32 88 Z" fill="#D99432" baseWidth={3.8} />
          <rect x={-32} y={70} width={64} height={22} rx={4} fill="#2A446E" stroke={WARM_INK} strokeWidth={2.6} />
          <circle cx={0} cy={-86} r={38} fill={skin} stroke={WARM_INK} strokeWidth={3.6} />
          <path d="M -40 -96 L -34 -126 L -16 -116 L -4 -138 L 14 -118 L 32 -128 L 40 -96 Q 16 -114 -14 -112 Z" fill={hairGold} stroke={WARM_INK} strokeWidth={3} strokeLinejoin="round" />
          <StorybookEyesPair
            leftX={-13}
            rightX={13}
            y={-86}
            rx={7.2}
            ry={6.8}
            skinColor={skin}
            irisColor="#2D5F91"
            gazeX={reaching ? -2 : 0}
            mood={eyeMood}
            browColor="#8B6F1B"
            browYOffset={-14}
            browWidth={16}
            browThickness={3.8}
            browTiltLeft={eyeMood === "worried" ? -12 : 0}
            browTiltRight={eyeMood === "worried" ? 12 : 0}
          />
          <path d={reaching ? "M -8 -62 Q 0 -70 8 -62" : "M -9 -64 Q 0 -58 9 -64"} fill="none" stroke={WARM_INK} strokeWidth={2.6} strokeLinecap="round" />
        </g>

        {/* VALERIA RICHARDS (holding onto Sue's waist tightly, ZERO waving!) */}
        <g transform={`translate(96, ${(68 + windSway * 0.5).toFixed(1)}) scale(0.62)`}>
          <ShadowEdgePath d="M -20 86 L -6 86 L -8 134 L -22 134 Z" fill="#2A3242" baseWidth={3.2} />
          <ShadowEdgePath d="M 6 86 L 20 86 L 22 134 L 8 134 Z" fill="#2A3242" baseWidth={3.2} />
          <path d="M -38 -96 Q -68 -108 -64 -62 Q -52 -52 -38 -78 Z" fill={hairGold} stroke={WARM_INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M 38 -96 Q 68 -108 64 -62 Q 52 -52 38 -78 Z" fill={hairGold} stroke={WARM_INK} strokeWidth={3} strokeLinejoin="round" />
          <circle cx={-38} cy={-94} r={7} fill="#C26487" stroke={WARM_INK} strokeWidth={2.2} />
          <circle cx={38} cy={-94} r={7} fill="#C26487" stroke={WARM_INK} strokeWidth={2.2} />
          <PaperCutRestingArm
            shoulder={{ x: -34, y: -32 }}
            handTarget={{ x: -58, y: 12 }}
            upperLen={42}
            lowerLen={40}
            bendDir={1}
            sleeveColor="#C26487"
            sleeveHighlight="#DF90AE"
            cuffColor="#F3EDE0"
            handColor={skin}
            handPose="grip"
            thickness={16}
            showSplitPins
            pinVariant="brass"
          />
          <PaperCutRestingArm
            shoulder={{ x: 34, y: -32 }}
            handTarget={{ x: 46, y: 42 }}
            upperLen={40}
            lowerLen={38}
            bendDir={-1}
            sleeveColor="#C26487"
            sleeveHighlight="#DF90AE"
            cuffColor="#F3EDE0"
            handColor={skin}
            handPose="mitten"
            thickness={15}
            showSplitPins
            pinVariant="brass"
          />
          <ShadowEdgePath d="M -38 -42 Q 0 -54 38 -42 L 34 88 L -34 88 Z" fill="#C26487" baseWidth={3.8} />
          <path d="M -20 -46 Q 0 -30 20 -46" fill="none" stroke="#F3EDE0" strokeWidth={5} />
          <circle cx={0} cy={-86} r={38} fill={skin} stroke={WARM_INK} strokeWidth={3.6} />
          <path d="M -38 -96 Q 0 -138 38 -96 Q 16 -110 -16 -108 Z" fill={hairGold} stroke={WARM_INK} strokeWidth={3} strokeLinejoin="round" />
          <StorybookEyesPair
            leftX={-13}
            rightX={13}
            y={-86}
            rx={7.2}
            ry={6.8}
            skinColor={skin}
            irisColor="#2D5F91"
            gazeX={reaching ? -2 : 0}
            mood={eyeMood}
            browColor="#8B6F1B"
            browYOffset={-14}
            browWidth={16}
            browThickness={3.8}
            browTiltLeft={eyeMood === "worried" ? -12 : 0}
            browTiltRight={eyeMood === "worried" ? 12 : 0}
          />
          <path d={reaching ? "M -10 -62 Q 0 -70 10 -62" : "M -10 -66 Q 0 -58 10 -66"} fill="none" stroke={WARM_INK} strokeWidth={2.8} strokeLinecap="round" />
        </g>
      </PaperCutoutGroup>
    </g>
  );
};

/* ============================================================================
 * 6. ILLUMINATI TABLE TRIO (`IlluminatiTableTrio`) — REBUILT
 * Distinct sculpted busts for Iron Man, Black Panther, and Namor behind a
 * detailed matte-wood conference table w/ glowing Incursion hologram globe,
 * coffee mugs, and dossier papers!
 * ============================================================================ */

export const IlluminatiTableTrio: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  frame: number;
  acting?: ResolvedActingState;
}> = ({ x = 0, y = 0, scale = 1, frame }) => {
  const uid = sanitizeSvgId(useId());
  const holoGlowId = `il-hg-${uid}`;
  const bob = (idx: number) => Math.sin(frame * 0.08 + idx * 1.4) * 3;
  const holoPulse = 0.85 + Math.sin(frame * 0.14) * 0.15;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <radialGradient id={holoGlowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.55} />
          <stop offset="60%" stopColor="#F59E0B" stopOpacity={0.18} />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity={0} />
        </radialGradient>
      </defs>

      <PaperCutoutGroup enableRim enableShadow rimWidth={1.9} shadowDx={4} shadowDy={9} shadowBlur={5.5}>
        {/* --- IRON MAN (Left) --- */}
        <g transform={`translate(-235, ${bob(0).toFixed(1)})`}>
          {/* Red/gold armored pauldrons & torso */}
          <ShadowEdgePath d="M -86 -36 Q -66 -74 -36 -56 L -48 84 L -84 84 Z" fill="#C83E37" baseWidth={3.8} />
          <ShadowEdgePath d="M 86 -36 Q 66 -74 36 -56 L 48 84 L 84 84 Z" fill="#C83E37" baseWidth={3.8} />
          <ShadowEdgePath d="M -68 -60 Q 0 -78 68 -60 L 58 88 L -58 88 Z" fill="#C83E37" baseWidth={4.2} />
          <path d="M -42 -48 L 42 -48 L 30 -18 L -30 -18 Z" fill="#F2BA42" stroke={WARM_INK} strokeWidth={2.6} />
          <path d="M -38 14 L -24 58 M 38 14 L 24 58" stroke="#F2BA42" strokeWidth={6} strokeLinecap="round" />
          {/* Glowing chest Arc Reactor */}
          <circle cx={0} cy={-2} r={22} fill="#38BDF8" opacity={0.35 * holoPulse} />
          <circle cx={0} cy={-2} r={14} fill="#E0F2FE" stroke={WARM_INK} strokeWidth={3} />
          <circle cx={0} cy={-2} r={7} fill="#38BDF8" />
          <SplitPinJoint cx={-56} cy={-44} radius={4.4} variant="brass" showSlot />
          <SplitPinJoint cx={56} cy={-44} radius={4.4} variant="brass" showSlot />
          {/* Neck */}
          <rect x={-16} y={-86} width={32} height={28} rx={6} fill="#8C2320" stroke={WARM_INK} strokeWidth={3} />
          {/* Iconic angular Red/Gold Iron Man helmet */}
          <ShadowEdgePath d="M -52 -136 Q -54 -194 0 -198 Q 54 -194 52 -136 L 42 -90 L 0 -78 L -42 -90 Z" fill="#C83E37" baseWidth={4} />
          <path d="M -36 -170 L -14 -162 L 0 -174 L 14 -162 L 36 -170 L 38 -114 L 24 -94 L 0 -86 L -24 -94 L -38 -114 Z" fill="#F2BA42" stroke={WARM_INK} strokeWidth={3} strokeLinejoin="round" />
          {/* Glowing cyan eye slits */}
          <polygon points="-28,-144 -8,-140 -10,-132 -28,-135" fill="#7DD3FC" stroke={WARM_INK} strokeWidth={2} />
          <polygon points="28,-144 8,-140 10,-132 28,-135" fill="#7DD3FC" stroke={WARM_INK} strokeWidth={2} />
          {/* Mouth slit & chin seam */}
          <line x1={-16} y1={-106} x2={16} y2={-106} stroke={WARM_INK} strokeWidth={3.4} strokeLinecap="round" />
          <path d="M -26 -116 L -16 -106 M 26 -116 L 16 -106" stroke="#C89328" strokeWidth={2.4} />
        </g>

        {/* --- BLACK PANTHER (Center) --- */}
        <g transform={`translate(0, ${bob(1).toFixed(1)})`}>
          <ShadowEdgePath d="M -70 -56 Q 0 -76 70 -56 L 60 88 L -60 88 Z" fill="#1E2536" baseWidth={4.2} />
          <path d="M -46 -32 L -20 48 M 46 -32 L 20 48" stroke="#3B4866" strokeWidth={4} strokeLinecap="round" />
          {/* Silver vibranium claw necklace */}
          <path d="M -42 -48 Q 0 -8 42 -48" fill="none" stroke="#E2E8F0" strokeWidth={9} strokeLinecap="round" strokeDasharray="7 8" />
          <path d="M -42 -48 Q 0 -8 42 -48" fill="none" stroke="#94A3B8" strokeWidth={2} />
          <SplitPinJoint cx={-56} cy={-44} radius={4.4} variant="pewter" showSlot />
          <SplitPinJoint cx={56} cy={-44} radius={4.4} variant="pewter" showSlot />
          {/* Cat ears */}
          <polygon points="-42,-174 -48,-216 -14,-184" fill="#1E2536" stroke={WARM_INK} strokeWidth={3.8} strokeLinejoin="round" />
          <polygon points="42,-174 48,-216 14,-184" fill="#1E2536" stroke={WARM_INK} strokeWidth={3.8} strokeLinejoin="round" />
          <polygon points="-38,-178 -42,-204 -22,-184" fill="#3B4866" />
          <polygon points="38,-178 42,-204 22,-184" fill="#3B4866" />
          {/* Sleek vibranium cowl */}
          <ShadowEdgePath d="M -52 -136 Q -54 -192 0 -196 Q 54 -192 52 -136 Q 48 -88 0 -80 Q -48 -88 -52 -136 Z" fill="#1E2536" baseWidth={4} />
          {/* Subtle silver geometric mask lines */}
          <path d="M 0 -190 L 0 -130 M -26 -178 L 0 -158 L 26 -178" fill="none" stroke="#475569" strokeWidth={2.5} strokeLinejoin="round" />
          {/* Narrowed fierce white lenses */}
          <path d="M -34 -146 L -10 -136 L -32 -128 Z" fill="#F1F5F9" stroke={WARM_INK} strokeWidth={2.2} strokeLinejoin="round" />
          <path d="M 34 -146 L 10 -136 L 32 -128 Z" fill="#F1F5F9" stroke={WARM_INK} strokeWidth={2.2} strokeLinejoin="round" />
        </g>

        {/* --- NAMOR (Right) --- */}
        <g transform={`translate(235, ${bob(2).toFixed(1)})`}>
          {/* Gold Trident rising behind right shoulder */}
          <g transform="translate(66, -120) rotate(12)">
            <rect x={-4} y={-20} width={8} height={240} rx={3} fill="#D9A826" stroke={WARM_INK} strokeWidth={2.6} />
            <path d="M -26 -56 L -22 -14 Q -10 -6 0 -14 Q 10 -6 22 -14 L 26 -56 L 14 -24 L 0 -72 L -14 -24 Z" fill="#F2BA42" stroke={WARM_INK} strokeWidth={2.8} strokeLinejoin="round" />
          </g>
          {/* Bronze Atlantean torso + green scaled collar trim */}
          <ShadowEdgePath d="M -68 -54 Q 0 -74 68 -54 L 58 88 L -58 88 Z" fill="#D49A6A" baseWidth={4.2} />
          <path d="M -62 -52 Q 0 -20 62 -52 L 54 -14 Q 0 12 -54 -14 Z" fill="#0F766E" stroke={WARM_INK} strokeWidth={3.2} />
          <path d="M -42 -36 Q -28 -26 -16 -36 M -12 -28 Q 0 -18 12 -28 M 16 -36 Q 28 -26 42 -36" fill="none" stroke="#5EEAD4" strokeWidth={2.4} strokeLinecap="round" opacity={0.85} />
          <path d="M -38 24 Q 0 38 38 24" fill="none" stroke="#A66D42" strokeWidth={3} strokeLinecap="round" opacity={0.65} />
          {/* Gold shoulder collar clasp */}
          <circle cx={-38} cy={-44} r={8} fill="#F2BA42" stroke={WARM_INK} strokeWidth={2.4} />
          <circle cx={38} cy={-44} r={8} fill="#F2BA42" stroke={WARM_INK} strokeWidth={2.4} />
          {/* Neck */}
          <rect x={-18} y={-88} width={36} height={32} rx={7} fill="#B87F52" stroke={WARM_INK} strokeWidth={3} />
          {/* Iconic pointed Atlantean ears */}
          <polygon points="-48,-146 -78,-172 -50,-118" fill="#D49A6A" stroke={WARM_INK} strokeWidth={3.4} strokeLinejoin="round" />
          <polygon points="48,-146 78,-172 50,-118" fill="#D49A6A" stroke={WARM_INK} strokeWidth={3.4} strokeLinejoin="round" />
          {/* Head + jet-black widow's-peak hair */}
          <ShadowEdgePath d="M -50 -138 Q -52 -192 0 -196 Q 52 -192 50 -138 Q 46 -88 0 -82 Q -46 -88 -50 -138 Z" fill="#D49A6A" baseWidth={4} />
          <path d="M -52 -152 Q -52 -200 0 -204 Q 52 -200 52 -152 L 42 -162 Q 16 -180 0 -150 Q -16 -180 -42 -162 Z" fill="#18121E" stroke={WARM_INK} strokeWidth={3} strokeLinejoin="round" />
          {/* Clean Chessboard-style lidded eyes & fierce arched brows */}
          <StorybookEyesPair
            leftX={-19}
            rightX={19}
            y={-129}
            rx={8.8}
            ry={8.2}
            skinColor="#D49A6A"
            irisColor="#0F766E"
            mood="stern"
            browColor="#18121E"
            browYOffset={-16}
            browWidth={22}
            browThickness={5.2}
            browTiltLeft={12}
            browTiltRight={-12}
          />
          <path d="M -16 -102 Q 2 -96 18 -108" fill="none" stroke={WARM_INK} strokeWidth={3.8} strokeLinecap="round" />
        </g>

        {/* --- DETAILED MATTE-WOOD CONFERENCE TABLE --- */}
        {/* Table legs reaching down */}
        <ShadowEdgeRect x={-348} y={136} width={34} height={92} rx={6} fill="#3D2618" baseWidth={3.6} />
        <ShadowEdgeRect x={314} y={136} width={34} height={92} rx={6} fill="#3D2618" baseWidth={3.6} />
        {/* Wood tabletop surface */}
        <ShadowEdgePath d="M -388 86 L 388 86 L 368 62 L -368 62 Z" fill="#7D5234" baseWidth={3.6} />
        {/* Front matte walnut apron */}
        <ShadowEdgeRect x={-392} y={84} width={784} height={62} rx={10} fill="#5C3A24" baseWidth={4.4} />
        <path d="M -364 102 L 364 102 M -340 124 L 340 124" stroke="#422717" strokeWidth={3} strokeLinecap="round" opacity={0.65} />

        {/* Brass nameplates mounted neatly on front apron */}
        {[
          { cx: -235, label: "TONY" },
          { cx: 0, label: "T'CHALLA" },
          { cx: 235, label: "NAMOR" },
        ].map((np, i) => (
          <g key={`il-np-${i}`} transform={`translate(${np.cx}, 115)`}>
            <rect x={-62} y={-17} width={124} height={34} rx={6} fill="#F4EDE0" stroke="#D9A826" strokeWidth={3} />
            <text x={0} y={2} textAnchor="middle" dominantBaseline="middle" fontFamily="'Archivo Black', sans-serif" fontSize={18} fontWeight={900} fill={WARM_INK}>
              {np.label}
            </text>
          </g>
        ))}

        {/* Tabletop props: scattered dossier papers + coffee mugs + glowing Incursion hologram globe */}
        <g transform="translate(-128, 66) rotate(-6)">
          <rect x={-44} y={-10} width={88} height={24} rx={3} fill="#F6EFE1" stroke={WARM_INK} strokeWidth={2.4} />
          <line x1={-30} y1={0} x2={28} y2={0} stroke="#C83E37" strokeWidth={3} />
        </g>
        <g transform="translate(132, 66) rotate(5)">
          <rect x={-42} y={-10} width={84} height={24} rx={3} fill="#F6EFE1" stroke={WARM_INK} strokeWidth={2.4} />
          <line x1={-28} y1={0} x2={26} y2={0} stroke="#2563A8" strokeWidth={3} />
        </g>
        {/* Two coffee mugs */}
        <g transform="translate(-310, 56)">
          <rect x={-14} y={-12} width={28} height={26} rx={4} fill="#E2E8F0" stroke={WARM_INK} strokeWidth={2.6} />
          <path d="M 14 -6 Q 24 -6 24 2 Q 24 10 14 10" fill="none" stroke={WARM_INK} strokeWidth={2.6} />
          <path d={`M -4 -18 Q ${(Math.sin(frame * 0.1) * 4).toFixed(1)} -28 -2 -36`} fill="none" stroke="#FFFDF8" strokeWidth={2.2} opacity={0.55} />
        </g>
        <g transform="translate(308, 56)">
          <rect x={-14} y={-12} width={28} height={26} rx={4} fill="#C83E37" stroke={WARM_INK} strokeWidth={2.6} />
          <path d="M -14 -6 Q -24 -6 -24 2 Q -24 10 -14 10" fill="none" stroke={WARM_INK} strokeWidth={2.6} />
        </g>

        {/* Glowing Incursion hologram globe (twin colliding mini-Earths) */}
        <g transform="translate(0, 40)">
          <circle cx={0} cy={-20} r={62 * holoPulse} fill={`url(#${holoGlowId})`} />
          <rect x={-42} y={24} width={84} height={14} rx={5} fill="#1E293B" stroke={WARM_INK} strokeWidth={2.6} />
          <polygon points="-24,24 24,24 44,-26 -44,-26" fill="#38BDF8" opacity={0.22} />
          <circle cx={-12} cy={-22} r={20} fill="#38BDF8" stroke="#E0F2FE" strokeWidth={2.4} opacity={0.86} />
          <circle cx={14} cy={-26} r={18} fill="#F59E0B" stroke="#FEF08A" strokeWidth={2.4} opacity={0.82} />
          <path d="M 2 -44 L -2 -26 L 6 -16 L -4 -2" stroke="#FFFFFF" strokeWidth={3} fill="none" />
        </g>
      </PaperCutoutGroup>
    </g>
  );
};

/* ============================================================================
 * 7. PHOENIX CYCLOPS (`PhoenixCyclopsRig`) — REBUILT
 * Full articulated ruby-gold Phoenix tactical suit, sculpted jaw/hair cowl,
 * wide gleaming optic visor, TWO ArticulatedGestureArms, layered paper-cut
 * Phoenix flame wings, and clean ash disintegration state!
 * ============================================================================ */

export const PhoenixCyclopsRig: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  frame: number;
  flare?: boolean;
  acting?: ResolvedActingState;
  ashProgress?: number;
}> = ({ x = 0, y = 0, scale = 1, frame, flare = true, acting, ashProgress = 0 }) => {
  const uid = sanitizeSvgId(useId());
  const wingGradId = `px-wg-${uid}`;
  const a = acting ?? DEFAULT_STILL_ACTING;
  const ash = clamp(ashProgress, 0, 1);
  const flap = Math.sin(frame * 0.16) * (flare ? 10 : 3);
  const wingScale = flare ? 1.06 + Math.sin(frame * 0.22) * 0.04 : 0.72;

  if (ash > 0.1) {
    return (
      <g transform={`translate(${x}, ${y}) scale(${scale})`}>
        <PaperCutoutGroup enableRim enableShadow rimWidth={1.6} shadowDx={3} shadowDy={6} shadowBlur={4}>
          <g opacity={(1 - ash * 0.85).toFixed(2)}>
            <path d="M -52 -42 L 52 -42 L 42 96 L -42 96 Z" fill="#991B1B" stroke={WARM_INK} strokeWidth={3} />
          </g>
          {Array.from({ length: 20 }).map((_, i) => {
            const dx = Math.sin(i * 2.4) * (40 + ash * 165);
            const dy = -120 + (i % 6) * 44 - ash * (90 + (i % 4) * 35);
            const col = i % 3 === 0 ? "#FDE047" : i % 2 === 0 ? "#F97316" : "#7F1D1D";
            return (
              <polygon
                key={`px-ash-${i}`}
                points="0,-10 12,0 0,10 -12,0"
                fill={col}
                stroke={WARM_INK}
                strokeWidth={1.8}
                opacity={clamp(1 - ash * 0.45, 0.2, 1).toFixed(2)}
                transform={`translate(${dx.toFixed(1)}, ${dy.toFixed(1)}) rotate(${(i * 27 + frame * 2).toFixed(1)})`}
              />
            );
          })}
        </PaperCutoutGroup>
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <linearGradient id={wingGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="52%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#DC2626" />
        </linearGradient>
      </defs>

      {/* Majestic layered paper-cut Phoenix flame wings (stay regal even when flare=false) */}
      <g transform={`translate(0, -48) scale(${wingScale.toFixed(3)})`}>
        {[-1, 1].map((side) => (
          <g key={`px-w-${side}`} transform={`scale(${side}, 1) rotate(${(-flap * 0.6).toFixed(2)})`}>
            {/* Outer crimson flame feather layer */}
            <path
              d="M 28 0 Q 112 -180 288 -196 Q 238 -96 292 -82 Q 214 -16 254 22 Q 166 28 196 66 Q 112 52 54 14 Z"
              fill="#DC2626"
              stroke={WARM_INK}
              strokeWidth={4}
              strokeLinejoin="round"
              opacity={flare ? 0.96 : 0.68}
            />
            {/* Mid solar-orange feather layer */}
            <path
              d="M 28 -4 Q 108 -134 240 -144 Q 190 -72 228 -52 Q 160 -8 188 18 Q 118 18 46 8 Z"
              fill={`url(#${wingGradId})`}
              stroke="#FEF08A"
              strokeWidth={3.2}
              strokeLinejoin="round"
              opacity={flare ? 0.98 : 0.72}
            />
            {/* Bright golden inner crest feather */}
            <path
              d="M 26 -8 Q 84 -86 164 -92 Q 124 -42 146 -20 Q 94 -2 40 2 Z"
              fill="#FEF08A"
              opacity={flare ? 0.92 : 0.56}
            />
          </g>
        ))}
      </g>

      <ellipse cx={0} cy={292} rx={96} ry={18} fill="#18121E" opacity={0.34} />
      <g transform={bodyXform(a, 290)}>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} shadowDx={5} shadowDy={9} shadowBlur={5}>
          {/* Tactical legs & gold-trimmed boots */}
          <ShadowEdgePath d="M -40 94 L -12 94 L -16 244 L -46 244 Z" fill="#1E293B" baseWidth={4} />
          <ShadowEdgePath d="M 12 94 L 40 94 L 46 244 L 16 244 Z" fill="#1E293B" baseWidth={4} />
          <ShadowEdgePath d="M -50 238 L -14 238 L -10 282 Q -42 290 -68 280 Z" fill="#991B1B" baseWidth={3.8} />
          <ShadowEdgePath d="M 14 238 L 50 238 Q 68 280 10 282 Z" fill="#991B1B" baseWidth={3.8} />
          <path d="M -48 244 L -16 244 M 16 244 L 48 244" stroke="#FDE047" strokeWidth={4} />

          <g transform={`rotate(${a.torsoLeanDeg.toFixed(2)})`}>
            {/* Clenched crimson-gloved fist low at hip + visor-touch/clenched right arm (ZERO waving jazz-hands!) */}
            <PaperCutRestingArm
              shoulder={{ x: -56, y: -48 }}
              handTarget={{ x: -82, y: 58 }}
              upperLen={72}
              lowerLen={68}
              bendDir={1}
              sleeveColor="#A62A2A"
              sleeveHighlight="#D4574D"
              cuffColor="#E5C675"
              handColor="#B91C1C"
              handPose="fist"
              thickness={24}
              showSplitPins
              pinVariant="brass"
            />
            {!flare ? (
              <PaperCutRestingArm
                shoulder={{ x: 56, y: -48 }}
                handTarget={{ x: 82, y: 58 }}
                upperLen={74}
                lowerLen={70}
                bendDir={-1}
                sleeveColor="#A62A2A"
                sleeveHighlight="#D4574D"
                cuffColor="#E5C675"
                handColor="#B91C1C"
                handPose="fist"
                thickness={24}
                showSplitPins
                pinVariant="brass"
              />
            ) : null}

            {/* Ruby-gold Phoenix X-chest tactical torso */}
            <ShadowEdgePath d="M -66 -66 Q 0 -84 66 -66 L 52 98 Q 0 112 -52 98 Z" fill="#B91C1C" baseWidth={4.2} />
            <path d="M -46 -60 L 46 84 M 46 -60 L -46 84" stroke="#FDE047" strokeWidth={13} strokeLinecap="round" />
            <path d="M -46 -60 L 46 84 M 46 -60 L -46 84" stroke="#F97316" strokeWidth={4} strokeLinecap="round" />
            {/* Gold Phoenix chest medallion */}
            <circle cx={0} cy={12} r={19} fill="#FDE047" stroke={WARM_INK} strokeWidth={3.2} />
            <polygon points="0,-2 11,12 0,24 -11,12" fill="#EF4444" />
            {/* Belt + pauldrons + brass fasteners */}
            <ShadowEdgeRect x={-52} y={84} width={104} height={20} rx={5} fill="#1E293B" baseWidth={3.4} />
            <rect x={-14} y={86} width={28} height={16} rx={3} fill="#FDE047" stroke={WARM_INK} strokeWidth={2.2} />
            <ShadowEdgePath d="M -72 -62 Q -58 -84 -36 -66 L -44 -42 L -68 -42 Z" fill="#FDE047" baseWidth={3.4} />
            <ShadowEdgePath d="M 72 -62 Q 58 -84 36 -66 L 44 -42 L 68 -42 Z" fill="#FDE047" baseWidth={3.4} />
            <SplitPinJoint cx={-56} cy={-48} radius={4.8} variant="brass" showSlot />
            <SplitPinJoint cx={56} cy={-48} radius={4.8} variant="brass" showSlot />

            {/* Neck + Head w/ sculpted jaw, cowl, hair crown & blazing optic visor */}
            <ShadowEdgeRect x={-18} y={-106} width={36} height={42} rx={10} fill="#991B1B" baseWidth={3.4} />
            <g transform={`translate(0, -98) rotate(${a.headTiltDeg.toFixed(2)}) translate(0, 98)`}>
              {/* Sculpted crimson cowl */}
              <ShadowEdgePath d="M -60 -158 Q -64 -226 0 -232 Q 64 -226 60 -158 Q 54 -96 0 -92 Q -54 -96 -60 -158 Z" fill="#B91C1C" baseWidth={4.2} />
              {/* Gold brow X-crest */}
              <path d="M -28 -204 L 0 -178 L 28 -204" fill="none" stroke="#FDE047" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
              {/* Exposed sculpted jaw & determined chin */}
              <path d="M -42 -144 L 42 -144 L 36 -108 Q 0 -90 -36 -108 Z" fill="#EFC2A0" stroke={WARM_INK} strokeWidth={3.2} strokeLinejoin="round" />
              <path d="M -18 -118 Q 2 -124 20 -114" fill="none" stroke={WARM_INK} strokeWidth={4} strokeLinecap="round" />
              {/* Dark brown spiky hair crown peeking over top cowl opening */}
              <path d="M -48 -210 L -34 -244 L -12 -228 L 8 -248 L 26 -226 L 46 -236 L 42 -208 Q 0 -224 -48 -210 Z" fill="#463226" stroke={WARM_INK} strokeWidth={3} strokeLinejoin="round" />
              {/* Wide gleaming ruby optic visor */}
              {flare ? (
                <ellipse cx={0} cy={-160} rx={72} ry={28} fill="#F97316" opacity={0.42} />
              ) : null}
              <ShadowEdgeRect x={-56} y={-178} width={112} height={36} rx={12} fill="#FDE047" baseWidth={3.8} />
              <rect x={-46} y={-169} width={92} height={18} rx={7} fill="#EF4444" stroke={WARM_INK} strokeWidth={2.2} />
              <line x1={-36} y1={-163} x2={36} y2={-163} stroke="#FEF08A" strokeWidth={4.5} strokeLinecap="round" opacity={flare ? 0.95 : 0.65} />
            </g>
            {/* Visor-touch arm rendered IN FRONT of cowl/visor rim with natural outward right elbow! */}
            {flare ? (
              <PaperCutRestingArm
                shoulder={{ x: 56, y: -48 }}
                handTarget={{ x: 64, y: -158 }}
                upperLen={74}
                lowerLen={72}
                bendDir={1}
                sleeveColor="#A62A2A"
                sleeveHighlight="#D4574D"
                cuffColor="#E5C675"
                handColor="#B91C1C"
                handPose="grip"
                thickness={24}
                showSplitPins
                pinVariant="brass"
              />
            ) : null}
          </g>
        </PaperCutoutGroup>
      </g>
    </g>
  );
};

/* ============================================================================
 * 8. BLACK PANTHER (INFINITY GAUNTLET) (`BlackPantherGauntletRig`)
 * Proper articulated right arm holding the glowing 6-gem Infinity Gauntlet
 * (zero floating hand!), vibranium chest weave, belt & SplitPinJoints.
 * ============================================================================ */

export const BlackPantherGauntletRig: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  frame: number;
  acting: ResolvedActingState;
}> = ({ x = 0, y = 0, scale = 1, frame, acting }) => {
  const pulse = 0.82 + Math.sin(frame * 0.22) * 0.18;

  const gauntletProp = (
    <g transform="translate(8, -10) rotate(-14)">
      <circle cx={0} cy={0} r={68 * pulse} fill="#FDE047" opacity={0.34} />
      <ShadowEdgeRect x={-32} y={-40} width={64} height={82} rx={18} fill="#F2BA42" baseWidth={4} />
      {/* Knuckle ridges & thumb bevel */}
      <path d="M -24 -28 L 24 -28 M -26 24 L 26 24" stroke="#B47D18" strokeWidth={3} strokeLinecap="round" />
      <rect x={-40} y={-6} width={16} height={32} rx={7} fill="#F2BA42" stroke={WARM_INK} strokeWidth={3} />
      {[
        [-18, -12, "#EF4444"], [0, -16, "#3B82F6"], [18, -12, "#A855F7"],
        [-14, 12, "#10B981"], [14, 12, "#F97316"], [0, 2, "#FDE047"],
      ].map(([gx, gy, col], idx) => (
        <g key={`gm-${idx}`}>
          <circle cx={gx as number} cy={gy as number} r={7.5} fill={col as string} stroke={WARM_INK} strokeWidth={2} />
          <circle cx={(gx as number) - 2} cy={(gy as number) - 2} r={2.2} fill="#FFFFFF" opacity={0.85} />
        </g>
      ))}
    </g>
  );

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={302} rx={98} ry={18} fill="#18121E" opacity={0.34} />
      <g transform={bodyXform(acting, 300)}>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} shadowDx={5} shadowDy={9} shadowBlur={5}>
          {/* Vibranium legs + cuffed boots */}
          <ShadowEdgePath d="M -40 92 L -12 92 L -14 252 L -46 252 Z" fill="#232B3E" baseWidth={4} />
          <ShadowEdgePath d="M 12 92 L 40 92 L 46 252 L 14 252 Z" fill="#232B3E" baseWidth={4} />
          <ShadowEdgeRect x={-50} y={244} width={40} height={42} rx={8} fill="#141926" baseWidth={3.6} />
          <ShadowEdgeRect x={10} y={244} width={40} height={42} rx={8} fill="#141926" baseWidth={3.6} />
          <path d="M -44 252 L -16 252 M 16 252 L 44 252" stroke="#CBD5E1" strokeWidth={3} />
          <SplitPinJoint cx={-28} cy={174} radius={3.8} variant="pewter" />
          <SplitPinJoint cx={28} cy={174} radius={3.8} variant="pewter" />

          <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)})`}>
            {/* Left clenched vibranium fist low at hip (ZERO waving jazz-hands!) */}
            <PaperCutRestingArm
              shoulder={{ x: -54, y: -48 }}
              handTarget={{ x: -76, y: 58 }}
              upperLen={72}
              lowerLen={68}
              bendDir={1}
              sleeveColor="#272F45"
              sleeveHighlight="#4B5980"
              cuffColor="#CBD5E1"
              handColor="#272F45"
              handPose="fist"
              thickness={24}
              showSplitPins
              pinVariant="pewter"
            />
            {/* Proper articulated RIGHT ARM physically wearing the glowing Infinity Gauntlet! */}
            <ArticulatedGestureArm
              side="right"
              shoulder={{ x: 54, y: -48 }}
              handTarget={{ x: 118, y: -42 }}
              gesture="propGrip"
              upperLen={76}
              lowerLen={70}
              upperRadius={20}
              elbowRadius={16}
              wristRadius={14}
              sleeveColor="#272F45"
              sleeveShade="#171C2A"
              sleeveHighlight="#4B5980"
              cuffColor="#F2BA42"
              skinColor="#F2BA42"
              skinShade="#B47D18"
              skinHighlight="#FEF08A"
              frame={frame}
              showSplitPins
              pinVariant="brass"
              heldProp={gauntletProp}
            />

            {/* Torso w/ vibranium kinetic weave + silver claw necklace + utility belt */}
            <ShadowEdgePath d="M -64 -66 Q 0 -82 64 -66 L 50 98 Q 0 110 -50 98 Z" fill="#232B3E" baseWidth={4.2} />
            <path d="M -42 -28 L -18 52 M 42 -28 L 18 52 M -26 4 L 26 4 M -22 30 L 22 30" stroke="#475569" strokeWidth={2.8} strokeLinecap="round" opacity={0.78} />
            <path d="M -38 -56 Q 0 -14 38 -56" fill="none" stroke="#E2E8F0" strokeWidth={11} strokeLinecap="round" strokeDasharray="7 8" />
            <ShadowEdgeRect x={-52} y={82} width={104} height={20} rx={5} fill="#141926" baseWidth={3.4} />
            <rect x={-16} y={84} width={32} height={16} rx={4} fill="#CBD5E1" stroke={WARM_INK} strokeWidth={2.2} />
            <SplitPinJoint cx={-54} cy={-48} radius={4.8} variant="brass" showSlot />
            <SplitPinJoint cx={54} cy={-48} radius={4.8} variant="brass" showSlot />

            {/* Neck + Head with sharp sculpted cat ears & fierce white lenses */}
            <ShadowEdgeRect x={-16} y={-102} width={32} height={38} rx={8} fill="#171C2A" baseWidth={3} />
            <g transform={`translate(0, -98) rotate(${acting.headTiltDeg.toFixed(2)}) translate(0, 98)`}>
              <polygon points="-46,-208 -54,-258 -14,-218" fill="#232B3E" stroke={WARM_INK} strokeWidth={4} strokeLinejoin="round" />
              <polygon points="46,-208 54,-258 14,-218" fill="#232B3E" stroke={WARM_INK} strokeWidth={4} strokeLinejoin="round" />
              <polygon points="-40,-212 -46,-244 -22,-220" fill="#475569" />
              <polygon points="40,-212 46,-244 22,-220" fill="#475569" />
              <ShadowEdgePath d="M -58 -158 Q -60 -224 0 -228 Q 60 -224 58 -158 Q 56 -98 0 -92 Q -56 -98 -58 -158 Z" fill="#232B3E" baseWidth={4.2} />
              <path d="M 0 -224 L 0 -122 M -30 -208 L 0 -184 L 30 -208" fill="none" stroke="#475569" strokeWidth={2.6} strokeLinejoin="round" />
              <path d="M -40 -166 L -12 -152 L -38 -142 Z M 40 -166 L 12 -152 L 38 -142 Z" fill="#F8FAFC" stroke={WARM_INK} strokeWidth={2.4} strokeLinejoin="round" />
            </g>
          </g>
        </PaperCutoutGroup>
      </g>
    </g>
  );
};

/* ============================================================================
 * 9. THANOS (`ThanosRig`) — REBUILT BROAD TOWERING MAD TITAN (~1.25x shoulders)
 * Heavy ribbed purple jaw, fierce brows, glaring gold eyes, layered gold &
 * deep-cobalt Titan shoulder pauldrons, armored chest plate, waist belt,
 * heavy gold gauntlets, armored boots & properly wired acting.gesture!
 * ============================================================================ */

export const ThanosRig: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  frame: number;
  acting: ResolvedActingState;
  spineCutoutPop?: number;
  leftGesture?: GestureType;
  rightGesture?: GestureType;
  leftTarget?: { x: number; y: number };
  rightTarget?: { x: number; y: number };
  bodyRotateDeg?: number;
  shockEyes?: boolean;
  mouthOpen?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  frame,
  acting,
  spineCutoutPop = 0,
  leftGesture,
  rightGesture,
  leftTarget,
  rightTarget,
  bodyRotateDeg = 0,
  shockEyes = false,
  mouthOpen = false,
}) => {
  const uid = sanitizeSvgId(useId());
  const armorGradId = `th-ar-${uid}`;
  const goldGradId = `th-gd-${uid}`;
  const leftG: GestureType = leftGesture ?? "openExplain";
  const rightG: GestureType = rightGesture ?? acting.gesture ?? "point";
  const useLeftRest = leftGesture === undefined || leftG === "openExplain" || leftG === "palmUpShrug";
  const useRightRest = rightGesture === undefined && (rightG === "openExplain" || rightG === "palmUpShrug" || rightG === "dramaticStop");
  const resolvedLT = leftTarget ?? { x: -108, y: 60 };
  const resolvedRT = rightTarget ?? { x: rightG === "point" ? 168 : 156, y: rightG === "point" ? -84 : -18 };

  return (
    <g transform={`translate(${x}, ${y}) rotate(${bodyRotateDeg.toFixed(2)}) scale(${scale})`}>
      <defs>
        <linearGradient id={armorGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#304885" />
          <stop offset="55%" stopColor="#1E305E" />
          <stop offset="100%" stopColor="#142042" />
        </linearGradient>
        <linearGradient id={goldGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="55%" stopColor="#E3A924" />
          <stop offset="100%" stopColor="#A67010" />
        </linearGradient>
      </defs>

      <ellipse cx={0} cy={312} rx={138} ry={24} fill="#18121E" opacity={0.36} />
      <g transform={bodyXform(acting, 310)}>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} shadowDx={5} shadowDy={10} shadowBlur={6}>
          {/* Heavy armored thighs & gold knee-trimmed Titan boots */}
          <ShadowEdgePath d="M -64 96 L -14 96 L -18 238 L -70 238 Z" fill={`url(#${armorGradId})`} baseWidth={4.4} />
          <ShadowEdgePath d="M 14 96 L 64 96 L 70 238 L 18 238 Z" fill={`url(#${armorGradId})`} baseWidth={4.4} />
          {/* Heavy gold knee plates */}
          <ShadowEdgeRect x={-64} y={176} width={44} height={24} rx={7} fill={`url(#${goldGradId})`} baseWidth={3.4} />
          <ShadowEdgeRect x={20} y={176} width={44} height={24} rx={7} fill={`url(#${goldGradId})`} baseWidth={3.4} />
          {/* Heavy gold Titan boots */}
          <ShadowEdgePath d="M -76 232 L -16 232 L -10 296 Q -54 310 -88 294 Z" fill={`url(#${goldGradId})`} baseWidth={4.4} />
          <ShadowEdgePath d="M 16 232 L 76 232 Q 88 294 10 296 Z" fill={`url(#${goldGradId})`} baseWidth={4.4} />
          <path d="M -78 264 L -18 264 M 18 264 L 78 264" stroke="#854D0E" strokeWidth={4} />

          <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)})`}>
            {/* Heavy left armored Titan arm (explicit gesture or resting clenched fist) */}
            {useLeftRest ? (
              <PaperCutRestingArm
                shoulder={{ x: -84, y: -58 + acting.shoulderLift }}
                handTarget={resolvedLT}
                upperLen={84}
                lowerLen={76}
                bendDir={1}
                sleeveColor="#1E305E"
                sleeveHighlight="#3B569E"
                cuffColor="#E3A924"
                handColor="#E3A924"
                handPose="fist"
                thickness={34}
                showSplitPins
                pinVariant="brass"
              />
            ) : (
              <ArticulatedGestureArm
                side="left"
                shoulder={{ x: -84, y: -58 + acting.shoulderLift }}
                handTarget={resolvedLT}
                gesture={leftG}
                upperLen={84}
                lowerLen={76}
                upperRadius={24}
                elbowRadius={19}
                wristRadius={17}
                sleeveColor="#1E305E"
                sleeveShade="#142042"
                sleeveHighlight="#3B569E"
                cuffColor="#E3A924"
                skinColor="#8D66B8"
                skinShade="#664390"
                skinHighlight="#B691E0"
                frame={frame}
                triggerFrame={acting.gestureTriggerFrame}
                handMotionScale={acting.handMotionScale}
                showSplitPins
                pinVariant="brass"
              />
            )}
            {useRightRest ? (
              <PaperCutRestingArm
                shoulder={{ x: 84, y: -58 + acting.shoulderLift }}
                handTarget={rightTarget ?? { x: 108, y: 58 }}
                upperLen={84}
                lowerLen={76}
                bendDir={-1}
                sleeveColor="#1E305E"
                sleeveHighlight="#3B569E"
                cuffColor="#E3A924"
                handColor="#E3A924"
                handPose="fist"
                thickness={34}
                showSplitPins
                pinVariant="brass"
              />
            ) : (
              <ArticulatedGestureArm
                side="right"
                shoulder={{ x: 84, y: -58 + acting.shoulderLift }}
                handTarget={resolvedRT}
                gesture={rightG}
                upperLen={84}
                lowerLen={76}
                upperRadius={24}
                elbowRadius={19}
                wristRadius={17}
                sleeveColor="#1E305E"
                sleeveShade="#142042"
                sleeveHighlight="#3B569E"
                cuffColor="#E3A924"
                skinColor="#8D66B8"
                skinShade="#664390"
                skinHighlight="#B691E0"
                frame={frame}
                triggerFrame={acting.gestureTriggerFrame}
                handMotionScale={acting.handMotionScale}
                showSplitPins
                pinVariant="brass"
              />
            )}

            {/* Broad towering armored chest (~1.25x width) */}
            <ShadowEdgePath d="M -102 -84 Q 0 -106 102 -84 L 78 106 Q 0 122 -78 106 Z" fill={`url(#${armorGradId})`} baseWidth={4.8} />
            {/* Iconic armored gold chest harness & center medallion */}
            <path d="M -88 -74 L -48 -18 L 0 14 L 48 -18 L 88 -74 L 94 -40 L 0 38 L -94 -40 Z" fill={`url(#${goldGradId})`} stroke={WARM_INK} strokeWidth={4} strokeLinejoin="round" />
            <rect x={-18} y={-24} width={36} height={44} rx={8} fill="#1E305E" stroke={WARM_INK} strokeWidth={3.2} />
            <circle cx={0} cy={-2} r={8} fill="#FDE047" />
            {/* Vertical gold breastplate stripes */}
            <path d="M -52 24 L -46 84 M 52 24 L 46 84" stroke="#E3A924" strokeWidth={8} strokeLinecap="round" />
            {/* Gold ribbed Titan waist belt */}
            <ShadowEdgeRect x={-82} y={76} width={164} height={32} rx={8} fill={`url(#${goldGradId})`} baseWidth={4.2} />
            <rect x={-26} y={78} width={52} height={28} rx={6} fill="#142042" stroke={WARM_INK} strokeWidth={3} />
            <polygon points="0,84 12,92 0,100 -12,92" fill="#FDE047" />

            {/* Towering layered gold Titan shoulder pauldrons */}
            <ShadowEdgePath d="M -126 -46 Q -114 -116 -52 -96 L -58 -40 Q -92 -24 -126 -46 Z" fill={`url(#${goldGradId})`} baseWidth={4.4} />
            <path d="M -112 -64 Q -92 -92 -66 -78" fill="none" stroke="#FEF08A" strokeWidth={5} strokeLinecap="round" />
            <ShadowEdgePath d="M 126 -46 Q 114 -116 52 -96 L 58 -40 Q 92 -24 126 -46 Z" fill={`url(#${goldGradId})`} baseWidth={4.4} />
            <path d="M 112 -64 Q 92 -92 66 -78" fill="none" stroke="#FEF08A" strokeWidth={5} strokeLinecap="round" />
            <SplitPinJoint cx={-84} cy={-58} radius={5.2} variant="brass" showSlot />
            <SplitPinJoint cx={84} cy={-58} radius={5.2} variant="brass" showSlot />

            {/* Thick Titan neck + broad heavy purple head & ribbed chin */}
            <ShadowEdgeRect x={-30} y={-114} width={60} height={36} rx={8} fill="#664390" baseWidth={3.8} />
            <g transform={`translate(0, -108) rotate(${acting.headTiltDeg.toFixed(2)}) translate(0, 108)`}>
              {/* Sculpted golden neck-collar rim */}
              <path d="M -58 -92 Q 0 -70 58 -92 L 50 -74 Q 0 -54 -50 -74 Z" fill={`url(#${goldGradId})`} stroke={WARM_INK} strokeWidth={3.4} />
              {/* Broad square-jawed purple Titan head */}
              <ShadowEdgePath d="M -68 -166 Q -70 -238 0 -244 Q 70 -238 68 -166 L 60 -114 Q 0 -86 -60 -114 Z" fill="#8D66B8" baseWidth={4.6} />
              <path d="M 38 -216 Q 66 -170 54 -118 Q 30 -96 0 -92 Q 44 -118 48 -168 Z" fill="#664390" opacity={0.34} />
              {/* Iconic deep Titan brow ridge */}
              <path d="M -56 -184 Q 0 -174 56 -184" fill="none" stroke="#664390" strokeWidth={7} strokeLinecap="round" opacity={0.65} />
              {/* Fierce furrowed angular brow plates */}
              <path d="M -42 -192 L -6 -180 L -10 -171 L -40 -182 Z" fill="#462866" stroke={WARM_INK} strokeWidth={2.2} strokeLinejoin="round" />
              <path d="M 42 -192 L 6 -180 L 10 -171 L 40 -182 Z" fill="#462866" stroke={WARM_INK} strokeWidth={2.2} strokeLinejoin="round" />
              {/* Glaring gold-amber Titan eyes (widened white shock rings when stunned) */}
              {shockEyes || acting.expression === "shocked" ? (
                <g>
                  <ellipse cx={-23} cy={-166} rx={15} ry={13} fill="#FFFDF8" stroke={WARM_INK} strokeWidth={3} />
                  <ellipse cx={23} cy={-166} rx={15} ry={13} fill="#FFFDF8" stroke={WARM_INK} strokeWidth={3} />
                  <circle cx={-23} cy={-166} r={5} fill="#0F172A" />
                  <circle cx={23} cy={-166} r={5} fill="#0F172A" />
                </g>
              ) : (
                <g>
                  <ellipse cx={-23} cy={-166} rx={13} ry={8.5} fill="#0F172A" stroke={WARM_INK} strokeWidth={2.4} />
                  <ellipse cx={23} cy={-166} rx={13} ry={8.5} fill="#0F172A" stroke={WARM_INK} strokeWidth={2.4} />
                  <circle cx={(-23 + acting.gazeX * 0.7).toFixed(1)} cy={(-166 + acting.gazeY * 0.5).toFixed(1)} r={5.2} fill="#FDE047" />
                  <circle cx={(23 + acting.gazeX * 0.7).toFixed(1)} cy={(-166 + acting.gazeY * 0.5).toFixed(1)} r={5.2} fill="#FDE047" />
                </g>
              )}
              {/* Nose & scowl / shocked open mouth */}
              <path d="M -4 -158 L -8 -140 L 8 -140 L 4 -158" fill="#7752A1" stroke={WARM_INK} strokeWidth={2.2} strokeLinejoin="round" />
              {mouthOpen || acting.expression === "shocked" ? (
                <ellipse cx={0} cy={-124} rx={20} ry={13} fill="#361428" stroke={WARM_INK} strokeWidth={3.6} />
              ) : acting.expression === "smug" ? (
                <path d="M -22 -128 Q 4 -120 26 -136" fill="none" stroke={WARM_INK} strokeWidth={4.4} strokeLinecap="round" />
              ) : (
                <path d="M -24 -128 Q 0 -138 24 -126" fill="none" stroke={WARM_INK} strokeWidth={4.2} strokeLinecap="round" />
              )}
              {/* Heavy ribbed Titan chin (5 deep sculpted vertical lines) */}
              {[-28, -14, 0, 14, 28].map((cx, i) => (
                <line key={`tc-${i}`} x1={cx} y1={-122} x2={cx * 0.86} y2={-94} stroke={WARM_INK} strokeWidth={3.2} strokeLinecap="round" />
              ))}
            </g>
          </g>
        </PaperCutoutGroup>
      </g>
      {/* Clean PG-13 stylized cardboard game-piece spine icon (zero gore, clear of pointing fingertip!) */}
      {spineCutoutPop > 0.02 ? (
        <g transform={`translate(212, ${(-156 - spineCutoutPop * 56).toFixed(1)}) rotate(16) scale(${(spineCutoutPop * 0.84).toFixed(2)})`}>
          <PaperCutoutGroup enableRim enableShadow rimWidth={2} shadowDx={4} shadowDy={7} shadowBlur={4}>
            <rect x={-16} y={-88} width={32} height={150} rx={12} fill="#F6EFE1" stroke={WARM_INK} strokeWidth={4} />
            {[-64, -36, -8, 20, 44].map((ry, i) => (
              <rect key={`sp-${i}`} x={-28} y={ry} width={56} height={14} rx={7} fill="#FAF6EE" stroke={WARM_INK} strokeWidth={3.2} />
            ))}
            <circle cx={0} cy={-110} r={34} fill="#F6EFE1" stroke={WARM_INK} strokeWidth={4} />
            <circle cx={-12} cy={-112} r={7} fill={WARM_INK} />
            <circle cx={12} cy={-112} r={7} fill={WARM_INK} />
          </PaperCutoutGroup>
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
 * 10. UNMASKED HEALED DOOM (`HealedDoomUnmaskedRig`) — UPGRADED
 * Unmistakable Victor von Doom unmasked: dark swept aristocratic hair,
 * expressive brows, crisp emerald Latverian tunic w/ high regal collar,
 * gold medallion clasp, shoulder cloak drape, belt, shading & healed smile!
 * ============================================================================ */

export const HealedDoomUnmaskedRig: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  frame: number;
  acting: ResolvedActingState;
}> = ({ x = 0, y = 0, scale = 1, frame, acting }) => {
  const uid = sanitizeSvgId(useId());
  const auraId = `hd-au-${uid}`;
  const tunicGradId = `hd-tn-${uid}`;
  const skin = "#E6A982";
  const skinShade = "#C1825B";

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <radialGradient id={auraId} cx="50%" cy="40%" r="50%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity={0.38} />
          <stop offset="100%" stopColor="#FEF08A" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={tunicGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#21AC74" />
          <stop offset="55%" stopColor="#169B66" />
          <stop offset="100%" stopColor="#0E6844" />
        </linearGradient>
      </defs>
      <circle cx={0} cy={-60} r={220} fill={`url(#${auraId})`} />
      <ellipse cx={0} cy={292} rx={104} ry={18} fill="#18121E" opacity={0.28} />
      <g transform={bodyXform(acting, 290)}>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} shadowDx={5} shadowDy={9} shadowBlur={5}>
          {/* Sweeping dark-emerald regal shoulder cloak drape */}
          <ShadowEdgePath d="M -86 -82 L -106 238 Q 0 262 106 238 L 86 -82 Q 0 -106 -86 -82 Z" fill="#0F5136" baseWidth={4.2} />
          <path d="M -92 222 Q 0 244 92 222" fill="none" stroke="#F2BA42" strokeWidth={4.5} strokeLinecap="round" />

          {/* Grounded slate-green trousers and cuffed boots */}
          <ShadowEdgePath d="M -46 106 L -14 106 L -16 260 L -48 260 Z" fill="#2A3B3E" baseWidth={4.2} />
          <ShadowEdgePath d="M 14 106 L 46 106 L 48 260 L 16 260 Z" fill="#2A3B3E" baseWidth={4.2} />
          <ShadowEdgeRect x={-54} y={256} width={44} height={26} rx={8} fill="#1F2937" baseWidth={4} />
          <ShadowEdgeRect x={10} y={256} width={44} height={26} rx={8} fill="#1F2937" baseWidth={4} />
          <SplitPinJoint cx={-30} cy={184} radius={3.8} variant="brass" />
          <SplitPinJoint cx={30} cy={184} radius={3.8} variant="brass" />

          <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)})`}>
            {/* High regal flared emerald collar */}
            <ShadowEdgePath d="M -56 -88 L -68 -134 L -26 -108 L 26 -108 L 68 -134 L 56 -88 Z" fill="#116E49" baseWidth={3.8} />
            <path d="M -60 -122 L -26 -102 L 26 -102 L 60 -122" fill="none" stroke="#F2BA42" strokeWidth={3.5} strokeLinejoin="round" />

            {/* Left arm relaxed cleanly at side/belt (ZERO waving jazz-hands!) */}
            <PaperCutRestingArm
              shoulder={{ x: -58, y: -48 }}
              handTarget={{ x: -72, y: 84 }}
              upperLen={74}
              lowerLen={70}
              bendDir={1}
              sleeveColor="#169B66"
              sleeveHighlight="#3CD28D"
              cuffColor="#CFA656"
              handColor={skin}
              handPose="mitten"
              thickness={24}
              showSplitPins
              pinVariant="brass"
            />

            {/* Crisp emerald Latverian tunic w/ gold piping & structured belt */}
            <ShadowEdgePath d="M -68 -68 Q 0 -86 68 -68 L 56 112 Q 0 126 -56 112 Z" fill={`url(#${tunicGradId})`} baseWidth={4.4} />
            <path d="M -30 -72 L 0 108 L 30 -72" fill="none" stroke="#F2BA42" strokeWidth={7} strokeLinejoin="round" />
            <path d="M -54 -62 L 54 -62" fill="none" stroke="#0E6844" strokeWidth={4} opacity={0.5} />
            {/* Gold chain clasp + dual Latverian shoulder medallions */}
            <path d="M -48 -58 Q 0 -30 48 -58" fill="none" stroke="#F2BA42" strokeWidth={4.8} />
            <circle cx={-48} cy={-58} r={12} fill="#F2BA42" stroke={WARM_INK} strokeWidth={3} />
            <circle cx={-48} cy={-58} r={5} fill="#10B981" />
            <circle cx={48} cy={-58} r={12} fill="#F2BA42" stroke={WARM_INK} strokeWidth={3} />
            <circle cx={48} cy={-58} r={5} fill="#10B981" />
            {/* Structured leather belt w/ gold imperial buckle */}
            <ShadowEdgeRect x={-58} y={84} width={116} height={24} rx={5} fill="#36241B" baseWidth={3.6} />
            <rect x={-18} y={86} width={36} height={20} rx={4} fill="#F2BA42" stroke={WARM_INK} strokeWidth={2.6} />
            <circle cx={0} cy={96} r={4.5} fill="#10B981" />
            <SplitPinJoint cx={-58} cy={-48} radius={4.8} variant="brass" showSlot />
            <SplitPinJoint cx={58} cy={-48} radius={4.8} variant="brass" showSlot />

            {/* Neck */}
            <ShadowEdgeRect x={-20} y={-106} width={40} height={42} rx={10} fill={skinShade} baseWidth={3.6} />

            {/* Head: aristocratically swept dark hair, ears, warm brows, subtle face shading & healed smile */}
            <g transform={`translate(0, -98) rotate(${acting.headTiltDeg.toFixed(2)}) translate(0, 98)`}>
              <ellipse cx={-64} cy={-160} rx={10} ry={15} fill={skinShade} stroke={WARM_INK} strokeWidth={3} />
              <ellipse cx={64} cy={-160} rx={10} ry={15} fill={skinShade} stroke={WARM_INK} strokeWidth={3} />
              <ShadowEdgePath d="M -66 -166 Q -68 -232 0 -238 Q 68 -232 66 -166 Q 64 -98 0 -92 Q -64 -98 -66 -166 Z" fill={skin} baseWidth={4.2} />
              {/* Subtle warm cel-shadow along right cheek */}
              <path d="M 38 -204 Q 62 -164 46 -116 Q 24 -96 0 -94 Q 44 -116 48 -164 Z" fill={skinShade} opacity={0.28} />
              {/* Swept aristocratic dark hair with subtle widow's peak & sheen */}
              <ShadowEdgePath d="M -70 -170 Q -78 -244 -10 -254 Q 62 -258 74 -194 Q 76 -172 70 -164 L 56 -192 Q 20 -212 0 -196 Q -20 -212 -56 -188 Z" fill="#231A24" baseWidth={3.8} />
              <path d="M -42 -218 Q -4 -244 42 -224" fill="none" stroke="#4D3D52" strokeWidth={5.5} strokeLinecap="round" opacity={0.72} />
              {/* Warm Chessboard-benchmark lidded emerald eyes & aristocratic tapered brows */}
              <StorybookEyesPair
                leftX={-22}
                rightX={22}
                y={-166}
                rx={11.5}
                ry={11}
                skinColor={skin}
                irisColor="#2A5842"
                gazeX={acting.gazeX}
                blink={acting.blink}
                mood="confident"
                browColor="#231A24"
                browYOffset={-21}
                browWidth={28}
                browThickness={6.2}
                browTiltLeft={-4}
                browTiltRight={4}
              />
              {/* Subtle nose bridge & clean serene scar-free smile */}
              <path d="M 0 -158 L -4 -142 L 4 -140" fill="none" stroke={skinShade} strokeWidth={2.5} strokeLinecap="round" />
              <path d="M -20 -122 Q 4 -106 24 -128" fill="none" stroke={WARM_INK} strokeWidth={4.4} strokeLinecap="round" />
            </g>

            {/* Right hand rendered IN FRONT of jawline, gently touching healed scar-free cheek */}
            <ArticulatedGestureArm
              side="right"
              shoulder={{ x: 58, y: -48 }}
              handTarget={{ x: 64, y: -128 }}
              gesture="chinRub"
              upperLen={74}
              lowerLen={70}
              sleeveColor="#169B66"
              sleeveShade="#0E6844"
              sleeveHighlight="#3CD28D"
              cuffColor="#F2BA42"
              skinColor={skin}
              skinShade={skinShade}
              skinHighlight="#FDE0C6"
              frame={frame}
              showSplitPins
              pinVariant="brass"
            />
          </g>
        </PaperCutoutGroup>
      </g>
    </g>
  );
};

/* ============================================================================
 * 11. DOCTOR DOOM IRON FACEPLATE PROP (`DoomIronFaceplateProp`)
 * Detailed unmistakable paper-cut iron mask resting on a real tabletop in act_09:
 * angular brow ridge, deep eye slits, cheek planes, corner rivets, mouth grille!
 * ============================================================================ */

export const DoomIronFaceplateProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rotationDeg?: number;
}> = ({ x = 0, y = 0, scale = 1, rotationDeg = -6 }) => {
  const uid = sanitizeSvgId(useId());
  const steelId = `dmfp-st-${uid}`;

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotationDeg.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={steelId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D6DDDD" />
          <stop offset="52%" stopColor="#9DA6A7" />
          <stop offset="100%" stopColor="#626B6D" />
        </linearGradient>
      </defs>
      {/* Tabletop cast shadow */}
      <ellipse cx={6} cy={12} rx={72} ry={16} fill="#1E1410" opacity={0.42} />
      <PaperCutoutGroup enableRim enableShadow rimWidth={1.8} rimColor="#F3EDE0" shadowDx={3} shadowDy={6} shadowBlur={4}>
        {/* Angular sculpted iron faceplate */}
        <ShadowEdgePath
          d="M -52 -110 Q 0 -132 52 -110 L 58 -28 Q 42 18 0 22 Q -42 18 -58 -28 Z"
          fill={`url(#${steelId})`}
          baseWidth={4.4}
        />
        {/* Recessed hood-rim shadow border */}
        <path
          d="M -44 -102 Q 0 -120 44 -102 L 49 -30 Q 35 10 0 13 Q -35 10 -49 -30 Z"
          fill="none"
          stroke="#CFD6D5"
          strokeWidth={3}
          opacity={0.55}
        />
        {/* Cheekbone bevel planes */}
        <path d="M -52 -52 L -18 -38 L -32 -8 Z" fill="#6D7678" opacity={0.52} />
        <path d="M 52 -52 L 18 -38 L 32 -8 Z" fill="#6D7678" opacity={0.52} />
        {/* Center nose ridge */}
        <path d="M 0 -106 L 0 -58" stroke="#626B6D" strokeWidth={4} strokeLinecap="round" opacity={0.62} />
        {/* Fierce angular brow ridge */}
        <path d="M -44 -88 L -6 -76 L -9 -67 L -42 -78 Z" fill="#241726" />
        <path d="M 44 -88 L 6 -76 L 9 -67 L 42 -78 Z" fill="#241726" />
        {/* Deep empty dark eye slits */}
        <polygon points="-38,-72 -9,-68 -13,-52 -35,-55" fill="#181A1E" stroke={WARM_INK} strokeWidth={2.6} />
        <polygon points="38,-72 9,-68 13,-52 35,-55" fill="#181A1E" stroke={WARM_INK} strokeWidth={2.6} />
        {/* Riveted vertical mouth grille */}
        <rect x={-30} y={-28} width={60} height={28} rx={5} fill="#50585A" stroke={WARM_INK} strokeWidth={3.6} />
        {[-18, -6, 6, 18].map((gx, i) => (
          <line key={`fpg-${i}`} x1={gx} y1={-28} x2={gx} y2={0} stroke={WARM_INK} strokeWidth={3.2} />
        ))}
        {/* Steel rivets */}
        {[
          [-40, -96], [40, -96], [-42, -16], [42, -16], [-32, -96], [32, -96],
        ].slice(0, 4).map(([rx, ry], i) => (
          <circle key={`fpr-${i}`} cx={rx} cy={ry} r={3.4} fill={WARM_INK} />
        ))}
      </PaperCutoutGroup>
    </g>
  );
};
