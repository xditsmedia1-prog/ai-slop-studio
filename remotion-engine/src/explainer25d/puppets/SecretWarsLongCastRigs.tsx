import React, { useId } from "react";
import {
  PaperCutoutGroup,
  SplitPinJoint,
} from "./PaperCraftPrimitives";
import { ArticulatedGestureArm, type GestureType } from "./PuppetGestures";
import { type ResolvedActingState } from "./puppetActing";
import {
  ShadowEdgeEllipse,
  ShadowEdgePath,
  ShadowEdgeRect,
  WARM_INK,
  clamp,
  variableInkStyle,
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
 * Zero <Img>, zero Math.random(), zero CSS @keyframes, zero backdropFilter,
 * zero Track 1 Noir imports. PG-13 stylized cutouts ONLY (zero gore).
 * ============================================================================ */

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

function bodyXform(acting: ResolvedActingState, footY = 304): string {
  return `translate(${acting.bodyShiftX.toFixed(1)}, ${(acting.hipBounceY + footY).toFixed(1)}) scale(${acting.squashX.toFixed(4)}, ${acting.squashY.toFixed(4)}) translate(0, ${-footY})`;
}

/* ============================================================================
 * 1. IVORY KING BEYONDER (`BeyonderStandeeRig`)
 * Tall white-gold otherworldly bureaucrat holding a cosmic experiment clipboard.
 * ============================================================================ */

export const BeyonderStandeeRig: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  frame: number;
  seed?: number;
}> = ({ x = 0, y = 0, scale = 1, frame, seed = 0 }) => {
  const floatY = Math.sin(frame * 0.06 + seed) * 8;
  return (
    <g transform={`translate(${x}, ${(y + floatY).toFixed(1)}) scale(${scale})`}>
      <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} rimColor="#FFFDF8" shadowDx={4} shadowDy={10} shadowBlur={6}>
        {/* Tall tapered alabaster silhouette */}
        <ShadowEdgePath d="M -52 -160 Q 0 -184 52 -160 L 72 230 Q 0 250 -72 230 Z" fill="#F4F6FA" baseWidth={4.2} />
        <path d="M -18 -164 L 0 232 L 18 -164" fill="none" stroke="#D9B35F" strokeWidth={8} />
        <circle cx={0} cy={-216} r={54} fill="#FFFFFF" stroke={WARM_INK} strokeWidth={4.2} />
        {/* Serene glowing blank visor eyes */}
        <ellipse cx={-18} cy={-218} rx={11} ry={6} fill="#7C3AED" />
        <ellipse cx={18} cy={-218} rx={11} ry={6} fill="#7C3AED" />
        <path d="M -14 -194 L 14 -194" stroke="#94A3B8" strokeWidth={3} strokeLinecap="round" />
        {/* Gold halo collar */}
        <circle cx={0} cy={-216} r={74} fill="none" stroke="#F2BA42" strokeWidth={4.5} strokeDasharray="12 10" />
        {/* Holding clipboard labeled "DATA" */}
        <g transform="translate(68, -28) rotate(-8)">
          <ShadowEdgeRect x={-38} y={-50} width={76} height={100} rx={8} fill="#D9B35F" baseWidth={3.4} />
          <rect x={-30} y={-36} width={60} height={78} rx={4} fill="#FAF6EE" stroke={WARM_INK} strokeWidth={2.4} />
          <line x1={-20} y1={-16} x2={20} y2={-16} stroke="#7C3AED" strokeWidth={4} />
          <line x1={-20} y1={2} x2={16} y2={2} stroke={WARM_INK} strokeWidth={3} />
          <line x1={-20} y1={20} x2={12} y2={20} stroke={WARM_INK} strokeWidth={3} />
        </g>
      </PaperCutoutGroup>
    </g>
  );
};

/* ============================================================================
 * 2. REED RICHARDS (`ReedRichardsRig`) — Classic blue suit, grey temples, stretch arm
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
}) => {
  const skin = "#EFC2A0";
  const eyeY = -168;
  const stretching = Math.abs(stretchReachX) > 20 || Math.abs(stretchReachY) > 20;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={306} rx={96} ry={18} fill="#18121E" opacity={0.3} />
      <g transform={bodyXform(acting, 304)}>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} shadowDx={5} shadowDy={9} shadowBlur={5}>
          {/* Legs & boots */}
          <ShadowEdgePath d="M -38 94 L -12 94 L -14 260 L -44 260 Z" fill="#2563A8" baseWidth={4} />
          <ShadowEdgePath d="M 12 94 L 38 94 L 44 260 L 14 260 Z" fill="#2563A8" baseWidth={4} />
          <ShadowEdgePath d="M -48 254 L -12 254 L -8 298 Q -40 308 -68 296 Z" fill="#1E293B" baseWidth={4} />
          <ShadowEdgePath d="M 12 254 L 48 254 Q 68 296 8 298 Z" fill="#1E293B" baseWidth={4} />

          <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)}) scale(1, ${(1 + acting.breathing).toFixed(4)})`}>
            <ArticulatedGestureArm
              side="left"
              shoulder={{ x: -50, y: -48 + acting.shoulderLift }}
              handTarget={{ x: -124, y: -12 }}
              gesture={leftGesture}
              upperLen={76}
              lowerLen={72}
              sleeveColor="#2563A8"
              sleeveShade="#1A4578"
              sleeveHighlight="#5B95D6"
              cuffColor="#1E293B"
              skinColor={skin}
              skinShade="#C9926E"
              skinHighlight="#FDE3CC"
              frame={frame}
              triggerFrame={acting.gestureTriggerFrame}
              handMotionScale={acting.handMotionScale}
            />

            {stretching ? (
              <g>
                <path
                  d={`M 50 -46 Q ${(50 + stretchReachX * 0.5).toFixed(1)} ${(-56 + stretchReachY * 0.35).toFixed(1)} ${(50 + stretchReachX).toFixed(1)} ${(-46 + stretchReachY).toFixed(1)}`}
                  fill="none"
                  stroke={WARM_INK}
                  strokeWidth={28}
                  strokeLinecap="round"
                />
                <path
                  d={`M 50 -46 Q ${(50 + stretchReachX * 0.5).toFixed(1)} ${(-56 + stretchReachY * 0.35).toFixed(1)} ${(50 + stretchReachX).toFixed(1)} ${(-46 + stretchReachY).toFixed(1)}`}
                  fill="none"
                  stroke="#2563A8"
                  strokeWidth={19}
                  strokeLinecap="round"
                />
                <g transform={`translate(${(50 + stretchReachX).toFixed(1)}, ${(-46 + stretchReachY).toFixed(1)})`}>
                  <ellipse cx={16} cy={0} rx={22} ry={16} fill={skin} stroke={WARM_INK} strokeWidth={3.6} />
                  <path d="M 16 -10 L 36 -14 M 20 -2 L 40 -2 M 18 8 L 36 12" stroke={WARM_INK} strokeWidth={3} strokeLinecap="round" />
                </g>
              </g>
            ) : (
              <ArticulatedGestureArm
                side="right"
                shoulder={{ x: 50, y: -48 + acting.shoulderLift }}
                handTarget={{ x: 126, y: -18 }}
                gesture={rightGesture}
                upperLen={76}
                lowerLen={72}
                sleeveColor="#2563A8"
                sleeveShade="#1A4578"
                sleeveHighlight="#5B95D6"
                cuffColor="#1E293B"
                skinColor={skin}
                skinShade="#C9926E"
                skinHighlight="#FDE3CC"
                frame={frame}
                triggerFrame={acting.gestureTriggerFrame}
                handMotionScale={acting.handMotionScale}
              />
            )}

            {/* Fantastic Four blue torso + iconic "4" badge */}
            <ShadowEdgePath d="M -62 -64 Q 0 -80 62 -64 L 50 100 Q 0 112 -50 100 Z" fill="#2563A8" baseWidth={4.2} />
            <circle cx={0} cy={-18} r={24} fill="#F8FAFC" stroke={WARM_INK} strokeWidth={3.4} />
            <text x={0} y={-15} textAnchor="middle" dominantBaseline="middle" fontFamily="'Archivo Black', sans-serif" fontSize={30} fontWeight={900} fill="#1E293B">
              4
            </text>
            <ShadowEdgeRect x={-50} y={88} width={100} height={18} rx={4} fill="#1E293B" baseWidth={3.2} />
            <ShadowEdgeRect x={-18} y={-104} width={36} height={42} rx={10} fill="#C9926E" baseWidth={3.4} />

            {/* Head with signature silver-grey temples */}
            <g transform={`translate(0, ${(acting.headBobY - 94).toFixed(1)}) rotate(${acting.headTiltDeg.toFixed(2)}) translate(0, 94)`}>
              <ShadowEdgePath d="M -64 -162 Q -66 -228 0 -234 Q 66 -228 64 -162 Q 62 -98 0 -92 Q -62 -98 -64 -162 Z" fill={skin} baseWidth={4.2} />
              <ShadowEdgePath d="M -68 -172 Q -70 -240 0 -248 Q 70 -240 68 -172 Q 52 -198 0 -204 Q -52 -198 -68 -172 Z" fill="#463226" baseWidth={3.8} />
              {/* Grey temples */}
              <path d="M -64 -184 L -56 -146 L -48 -182 Z" fill="#CBD5E1" stroke={WARM_INK} strokeWidth={2.4} />
              <path d="M 64 -184 L 56 -146 L 48 -182 Z" fill="#CBD5E1" stroke={WARM_INK} strokeWidth={2.4} />
              {[-22, 22].map((ex, idx) => (
                <g key={`rd-e-${idx}`}>
                  <ellipse cx={ex} cy={eyeY} rx={16} ry={acting.expression === "shocked" ? 21 : 17} fill="#FFFDF8" {...variableInkStyle(3)} />
                  <circle cx={ex + clamp(acting.gazeX, -5, 5)} cy={eyeY + clamp(acting.gazeY, -4, 4)} r={8.2} fill="#2563A8" />
                  <circle cx={ex + clamp(acting.gazeX, -5, 5)} cy={eyeY + clamp(acting.gazeY, -4, 4)} r={4.2} fill={WARM_INK} />
                  <circle cx={ex - 3} cy={eyeY - 4} r={2.8} fill="#FFFFFF" />
                </g>
              ))}
              {sad ? (
                <path d="M -22 -118 Q 0 -138 22 -118" fill="none" stroke={WARM_INK} strokeWidth={4.4} strokeLinecap="round" />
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
 *    Supports `sliced={true}` Act 8.4 stacked deli-ribbon gag state!
 * ============================================================================ */

export const MakerRig: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  frame: number;
  acting: ResolvedActingState;
  sliced?: boolean;
}> = ({ x = 0, y = 0, scale = 1, frame, acting, sliced = false }) => {
  if (sliced) {
    // Clean PG-13 comic cardstock slice gag (zero gore!)
    return (
      <g transform={`translate(${x}, ${y}) scale(${scale})`}>
        {[0, 1, 2, 3, 4].map((i) => {
          const drift = (i % 2 === 0 ? 1 : -1) * (18 + i * 8);
          return (
            <g key={`mk-sl-${i}`} transform={`translate(${drift}, ${-160 + i * 74}) rotate(${(i - 2) * 3})`}>
              <PaperCutoutGroup enableRim enableShadow rimWidth={1.8} shadowDx={3} shadowDy={6} shadowBlur={4}>
                <ShadowEdgeRect x={-72} y={-24} width={144} height={46} rx={10} fill={i === 0 ? "#CBD5E1" : "#1E293B"} baseWidth={3.8} />
                <line x1={-60} y1={-4} x2={60} y2={-4} stroke="#38BDF8" strokeWidth={4} opacity={0.75} />
              </PaperCutoutGroup>
            </g>
          );
        })}
      </g>
    );
  }
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={302} rx={92} ry={18} fill="#18121E" opacity={0.34} />
      <g transform={bodyXform(acting, 300)}>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} shadowDx={5} shadowDy={9} shadowBlur={5}>
          <ShadowEdgePath d="M -36 92 L -10 92 L -14 260 L -42 260 Z" fill="#1E293B" baseWidth={4} />
          <ShadowEdgePath d="M 10 92 L 36 92 L 42 260 L 14 260 Z" fill="#1E293B" baseWidth={4} />
          <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)})`}>
            <ArticulatedGestureArm side="left" shoulder={{ x: -48, y: -48 }} handTarget={{ x: -120, y: -12 }} gesture="openExplain" upperLen={74} lowerLen={70} sleeveColor="#1E293B" sleeveShade="#0F172A" sleeveHighlight="#475569" cuffColor="#38BDF8" skinColor="#1E293B" skinShade="#0F172A" skinHighlight="#475569" frame={frame} />
            <ArticulatedGestureArm side="right" shoulder={{ x: 48, y: -48 }} handTarget={{ x: 122, y: -64 }} gesture="point" upperLen={74} lowerLen={70} sleeveColor="#1E293B" sleeveShade="#0F172A" sleeveHighlight="#475569" cuffColor="#38BDF8" skinColor="#1E293B" skinShade="#0F172A" skinHighlight="#475569" frame={frame} />
            <ShadowEdgePath d="M -58 -64 Q 0 -78 58 -64 L 46 98 Q 0 110 -46 98 Z" fill="#1E293B" baseWidth={4.2} />
            <path d="M -36 -56 L 0 92 L 36 -56" fill="none" stroke="#38BDF8" strokeWidth={6} />
            <ShadowEdgeRect x={-16} y={-98} width={32} height={36} rx={8} fill="#64748B" baseWidth={3.4} />
            {/* Iconic elongated dome helmet */}
            <ShadowEdgePath d="M -62 -156 Q -70 -248 -14 -268 Q 52 -286 92 -232 Q 66 -188 60 -150 Q 48 -98 0 -92 Q -52 -98 -62 -156 Z" fill="#CBD5E1" baseWidth={4.2} />
            <path d="M -48 -164 Q 0 -186 48 -164 L 42 -136 Q 0 -150 -42 -136 Z" fill="#0F172A" stroke="#38BDF8" strokeWidth={3} />
            <circle cx={-18} cy={-154} r={5} fill="#38BDF8" />
            <circle cx={18} cy={-154} r={5} fill="#38BDF8" />
          </g>
        </PaperCutoutGroup>
      </g>
    </g>
  );
};

/* ============================================================================
 * 4. SHERIFF DOCTOR STRANGE (`SheriffStrangeRig`) — supports `ashProgress` 0..1
 * ============================================================================ */

export const SheriffStrangeRig: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  frame: number;
  acting: ResolvedActingState;
  ashProgress?: number;
}> = ({ x = 0, y = 0, scale = 1, frame, acting, ashProgress = 0 }) => {
  const a = clamp(ashProgress, 0, 1);
  if (a > 0.1) {
    return (
      <g transform={`translate(${x}, ${y}) scale(${scale})`}>
        <g opacity={(1 - a * 0.88).toFixed(2)}>
          <ellipse cx={0} cy={-60} rx={58} ry={120} fill="#64748B" />
        </g>
        {Array.from({ length: 16 }).map((_, i) => {
          const sx = Math.sin(i * 2.1 + 0.5) * 90 * a + Math.cos(frame * 0.08 + i) * 14;
          const sy = -180 + i * 24 - a * 120;
          return (
            <rect
              key={`ash-${i}`}
              x={sx}
              y={sy}
              width={16}
              height={12}
              rx={3}
              fill={i % 3 === 0 ? "#D43C4A" : "#94A3B8"}
              stroke={WARM_INK}
              strokeWidth={2}
              opacity={(1 - a * 0.5).toFixed(2)}
              transform={`rotate(${(i * 28 + frame * 1.4).toFixed(1)} ${sx} ${sy})`}
            />
          );
        })}
      </g>
    );
  }
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={306} rx={104} ry={18} fill="#18121E" opacity={0.32} />
      <g transform={bodyXform(acting, 304)}>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} shadowDx={5} shadowDy={9} shadowBlur={5}>
          {/* Crimson high-collar cape */}
          <ShadowEdgePath d="M -76 -140 L -102 276 Q 0 296 102 276 L 76 -140 L 34 -96 L -34 -96 Z" fill="#C83E37" baseWidth={4.2} />
          <ShadowEdgePath d="M -40 94 L -12 94 L -14 260 L -44 260 Z" fill="#1E293B" baseWidth={4} />
          <ShadowEdgePath d="M 12 94 L 40 94 L 44 260 L 14 260 Z" fill="#1E293B" baseWidth={4} />
          <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)})`}>
            <ArticulatedGestureArm side="left" shoulder={{ x: -50, y: -48 }} handTarget={{ x: -124, y: -18 }} gesture="openExplain" upperLen={74} lowerLen={70} sleeveColor="#294787" sleeveShade="#1C3161" sleeveHighlight="#4A72C4" cuffColor="#F2BA42" skinColor="#EFC2A0" skinShade="#C9926E" skinHighlight="#FDE3CC" frame={frame} />
            <ArticulatedGestureArm side="right" shoulder={{ x: 50, y: -48 }} handTarget={{ x: 118, y: -56 }} gesture="chinRub" upperLen={74} lowerLen={70} sleeveColor="#294787" sleeveShade="#1C3161" sleeveHighlight="#4A72C4" cuffColor="#F2BA42" skinColor="#EFC2A0" skinShade="#C9926E" skinHighlight="#FDE3CC" frame={frame} />
            <ShadowEdgePath d="M -62 -64 Q 0 -78 62 -64 L 50 100 Q 0 112 -50 100 Z" fill="#294787" baseWidth={4.2} />
            {/* Gold sheriff star badge */}
            <polygon points="24,-34 30,-20 44,-20 33,-11 37,3 24,-5 11,3 15,-11 4,-20 18,-20" fill="#F2BA42" stroke={WARM_INK} strokeWidth={2.6} />
            {/* Eye of Agamotto */}
            <circle cx={0} cy={-48} r={14} fill="#F2BA42" stroke={WARM_INK} strokeWidth={3} />
            <circle cx={0} cy={-48} r={6} fill="#10B981" />
            <ShadowEdgePath d="M -62 -160 Q -64 -226 0 -230 Q 64 -226 62 -160 Q 60 -98 0 -92 Q -60 -98 -62 -160 Z" fill="#EFC2A0" baseWidth={4.2} />
            <ShadowEdgePath d="M -66 -170 Q -68 -236 0 -244 Q 68 -236 66 -170 Q 48 -196 0 -202 Q -48 -196 -66 -170 Z" fill="#2D232E" baseWidth={3.8} />
            <path d="M -62 -184 L -54 -148 L -46 -182 Z M 62 -184 L 54 -148 L 46 -182 Z" fill="#E2E8F0" stroke={WARM_INK} strokeWidth={2.2} />
            {/* Goatee */}
            <path d="M -18 -126 Q 0 -116 18 -126 L 10 -106 L 0 -98 L -10 -106 Z" fill="#2D232E" stroke={WARM_INK} strokeWidth={2} />
            {[-22, 22].map((ex, i) => (
              <g key={`st-e-${i}`}>
                <ellipse cx={ex} cy={-166} rx={15} ry={16} fill="#FFFDF8" stroke={WARM_INK} strokeWidth={3} />
                <circle cx={ex} cy={-166} r={7.5} fill="#4A72C4" />
                <circle cx={ex} cy={-166} r={3.8} fill={WARM_INK} />
              </g>
            ))}
          </g>
        </PaperCutoutGroup>
      </g>
    </g>
  );
};

/* ============================================================================
 * 5. SUE, FRANKLIN & VALERIA + ILLUMINATI TRIO SILHOUETTES
 * ============================================================================ */

export const FamilySilhouetteCluster: React.FC<{ x?: number; y?: number; scale?: number; warm?: boolean }> = ({
  x = 0, y = 0, scale = 1, warm = true,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <PaperCutoutGroup enableRim enableShadow rimWidth={1.8} shadowDx={3} shadowDy={7} shadowBlur={4}>
      {/* Sue */}
      <g transform="translate(0, 0)">
        <ShadowEdgePath d="M -42 -42 Q 0 -56 42 -42 L 36 120 Q 0 132 -36 120 Z" fill={warm ? "#3B82C4" : "#E0F2FE"} baseWidth={3.8} />
        <circle cx={0} cy={-94} r={44} fill="#FDE047" stroke={WARM_INK} strokeWidth={3.8} />
        <circle cx={0} cy={-90} r={36} fill="#F3CBB0" stroke={WARM_INK} strokeWidth={3.2} />
      </g>
      {/* Franklin */}
      <g transform="translate(-88, 60) scale(0.68)">
        <ShadowEdgePath d="M -38 -42 Q 0 -54 38 -42 L 32 100 L -32 100 Z" fill="#F59E0B" baseWidth={3.8} />
        <circle cx={0} cy={-86} r={38} fill="#F3CBB0" stroke={WARM_INK} strokeWidth={3.4} />
        <path d="M -36 -94 Q 0 -132 36 -94 Z" fill="#FDE047" stroke={WARM_INK} strokeWidth={3} />
      </g>
      {/* Valeria */}
      <g transform="translate(88, 72) scale(0.6)">
        <ShadowEdgePath d="M -38 -42 Q 0 -54 38 -42 L 32 100 L -32 100 Z" fill="#EC4899" baseWidth={3.8} />
        <circle cx={0} cy={-86} r={38} fill="#F3CBB0" stroke={WARM_INK} strokeWidth={3.4} />
        <path d="M -36 -94 Q 0 -132 36 -94 Z" fill="#FDE047" stroke={WARM_INK} strokeWidth={3} />
      </g>
    </PaperCutoutGroup>
  </g>
);

export const IlluminatiTableTrio: React.FC<{ x?: number; y?: number; scale?: number; frame: number }> = ({
  x = 0, y = 0, scale = 1, frame,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <PaperCutoutGroup enableRim enableShadow rimWidth={1.8} shadowDx={4} shadowDy={8} shadowBlur={5}>
      {[
        { cx: -210, fill: "#C83E37", accent: "#F2BA42", label: "TONY" },
        { cx: 0, fill: "#1E293B", accent: "#CBD5E1", label: "T'CHALLA" },
        { cx: 210, fill: "#0F766E", accent: "#FDE047", label: "NAMOR" },
      ].map((m, idx) => (
        <g key={`il-${idx}`} transform={`translate(${m.cx}, ${Math.sin(frame * 0.1 + idx) * 3})`}>
          <ShadowEdgePath d="M -60 -50 Q 0 -64 60 -50 L 52 96 L -52 96 Z" fill={m.fill} baseWidth={4} />
          <circle cx={0} cy={-110} r={46} fill={m.fill} stroke={WARM_INK} strokeWidth={4} />
          <rect x={-24} y={-118} width={48} height={14} rx={6} fill={m.accent} stroke={WARM_INK} strokeWidth={2} />
          <rect x={-52} y={40} width={104} height={34} rx={8} fill="#F4EDE0" stroke={WARM_INK} strokeWidth={2.8} />
          <text x={0} y={59} textAnchor="middle" dominantBaseline="middle" fontFamily="'Archivo Black', sans-serif" fontSize={18} fontWeight={900} fill={WARM_INK}>
            {m.label}
          </text>
        </g>
      ))}
      <ShadowEdgeRect x={-360} y={92} width={720} height={60} rx={12} fill="#334155" baseWidth={4.4} />
    </PaperCutoutGroup>
  </g>
);

/* ============================================================================
 * 6. PHOENIX CYCLOPS, BLACK PANTHER (GAUNTLET), THANOS (PG-13 SPINE GAG),
 *    AND UNMASKED HEALED DOOM (Act 9.3)
 * ============================================================================ */

export const PhoenixCyclopsRig: React.FC<{ x?: number; y?: number; scale?: number; frame: number; flare?: boolean }> = ({
  x = 0, y = 0, scale = 1, frame, flare = true,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {flare ? (
      <g opacity={(0.82 + Math.sin(frame * 0.25) * 0.14).toFixed(2)}>
        <path d="M 0 -60 Q -210 -220 -290 -60 Q -180 -10 -70 -20 Z" fill="#F97316" stroke="#FDE047" strokeWidth={6} />
        <path d="M 0 -60 Q 210 -220 290 -60 Q 180 -10 70 -20 Z" fill="#F97316" stroke="#FDE047" strokeWidth={6} />
      </g>
    ) : null}
    <PaperCutoutGroup enableRim enableShadow rimWidth={2} shadowDx={5} shadowDy={9} shadowBlur={5}>
      <ShadowEdgePath d="M -38 90 L -12 90 L -16 250 L -44 250 Z" fill="#1E293B" baseWidth={4} />
      <ShadowEdgePath d="M 12 90 L 38 90 L 44 250 L 16 250 Z" fill="#1E293B" baseWidth={4} />
      <ShadowEdgePath d="M -56 -64 Q 0 -78 56 -64 L 46 96 L -46 96 Z" fill="#B91C1C" baseWidth={4.2} />
      <path d="M -34 -56 L 34 62 M 34 -56 L -34 62" stroke="#FDE047" strokeWidth={12} />
      <circle cx={0} cy={-154} r={58} fill="#B91C1C" stroke={WARM_INK} strokeWidth={4.2} />
      {/* Glowing optic visor */}
      <rect x={-48} y={-172} width={96} height={28} rx={10} fill="#FDE047" stroke={WARM_INK} strokeWidth={3.8} />
      <rect x={-40} y={-164} width={80} height={12} rx={5} fill="#EF4444" />
    </PaperCutoutGroup>
  </g>
);

export const BlackPantherGauntletRig: React.FC<{ x?: number; y?: number; scale?: number; frame: number; acting: ResolvedActingState }> = ({
  x = 0, y = 0, scale = 1, frame, acting,
}) => {
  const pulse = 0.8 + Math.sin(frame * 0.22) * 0.2;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={302} rx={96} ry={18} fill="#18121E" opacity={0.34} />
      <g transform={bodyXform(acting, 300)}>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} shadowDx={5} shadowDy={9} shadowBlur={5}>
          <ShadowEdgePath d="M -38 92 L -12 92 L -14 258 L -44 258 Z" fill="#272F45" baseWidth={4} />
          <ShadowEdgePath d="M 12 92 L 38 92 L 44 258 L 14 258 Z" fill="#272F45" baseWidth={4} />
          <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)})`}>
            <ArticulatedGestureArm side="left" shoulder={{ x: -50, y: -48 }} handTarget={{ x: -124, y: -12 }} gesture="dramaticStop" upperLen={74} lowerLen={70} sleeveColor="#272F45" sleeveShade="#171C2A" sleeveHighlight="#4B5980" cuffColor="#CBD5E1" skinColor="#272F45" skinShade="#171C2A" skinHighlight="#4B5980" frame={frame} />
            <ShadowEdgePath d="M -60 -64 Q 0 -78 60 -64 L 48 98 L -48 98 Z" fill="#272F45" baseWidth={4.2} />
            {/* Silver Wakanda necklace teeth */}
            <path d="M -36 -56 Q 0 -16 36 -56" fill="none" stroke="#E2E8F0" strokeWidth={10} strokeLinecap="round" strokeDasharray="8 8" />
            {/* Head with pointed cat ears */}
            <polygon points="-46,-208 -54,-256 -14,-218" fill="#272F45" stroke={WARM_INK} strokeWidth={4} />
            <polygon points="46,-208 54,-256 14,-218" fill="#272F45" stroke={WARM_INK} strokeWidth={4} />
            <ShadowEdgePath d="M -58 -158 Q -60 -224 0 -228 Q 60 -224 58 -158 Q 56 -98 0 -92 Q -56 -98 -58 -158 Z" fill="#272F45" baseWidth={4.2} />
            <path d="M -38 -164 L -12 -152 L -36 -144 Z M 38 -164 L 12 -152 L 36 -144 Z" fill="#E2E8F0" stroke={WARM_INK} strokeWidth={2.4} />
            {/* Glowing golden Infinity Gauntlet raised right */}
            <g transform={`translate(118, -46) scale(${(1.06 + (pulse - 0.8) * 0.25).toFixed(2)})`}>
              <circle cx={0} cy={0} r={62} fill="#FDE047" opacity={(0.36 * pulse).toFixed(2)} />
              <ShadowEdgeRect x={-32} y={-40} width={64} height={82} rx={18} fill="#F2BA42" baseWidth={4} />
              {[
                [-18, -12, "#EF4444"], [0, -16, "#3B82F6"], [18, -12, "#A855F7"],
                [-14, 12, "#10B981"], [14, 12, "#F97316"], [0, 2, "#FDE047"],
              ].map(([gx, gy, col], idx) => (
                <circle key={`gm-${idx}`} cx={gx as number} cy={gy as number} r={7.5} fill={col as string} stroke={WARM_INK} strokeWidth={2} />
              ))}
            </g>
          </g>
        </PaperCutoutGroup>
      </g>
    </g>
  );
};

export const ThanosRig: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  frame: number;
  acting: ResolvedActingState;
  spineCutoutPop?: number;
}> = ({ x = 0, y = 0, scale = 1, frame, acting, spineCutoutPop = 0 }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={312} rx={118} ry={22} fill="#18121E" opacity={0.34} />
    <g transform={bodyXform(acting, 310)}>
      <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} shadowDx={5} shadowDy={9} shadowBlur={5.5}>
        <ShadowEdgePath d="M -52 94 L -16 94 L -20 264 L -56 264 Z" fill="#243566" baseWidth={4.4} />
        <ShadowEdgePath d="M 16 94 L 52 94 L 56 264 L 20 264 Z" fill="#243566" baseWidth={4.4} />
        <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)})`}>
          <ArticulatedGestureArm side="left" shoulder={{ x: -64, y: -56 }} handTarget={{ x: -136, y: -22 }} gesture="palmUpShrug" upperLen={78} lowerLen={72} sleeveColor="#243566" sleeveShade="#152142" sleeveHighlight="#4B66B3" cuffColor="#F2BA42" skinColor="#8D66B8" skinShade="#664390" skinHighlight="#B691E0" frame={frame} />
          <ArticulatedGestureArm side="right" shoulder={{ x: 64, y: -56 }} handTarget={{ x: 136, y: -22 }} gesture="palmUpShrug" upperLen={78} lowerLen={72} sleeveColor="#243566" sleeveShade="#152142" sleeveHighlight="#4B66B3" cuffColor="#F2BA42" skinColor="#8D66B8" skinShade="#664390" skinHighlight="#B691E0" frame={frame} />
          <ShadowEdgePath d="M -82 -76 Q 0 -92 82 -76 L 64 104 Q 0 118 -64 104 Z" fill="#243566" baseWidth={4.6} />
          <path d="M -54 -68 L 0 -18 L 54 -68" fill="none" stroke="#F2BA42" strokeWidth={10} />
          <ShadowEdgePath d="M -62 -162 Q -64 -226 0 -232 Q 64 -226 62 -162 Q 60 -100 0 -94 Q -60 -100 -62 -162 Z" fill="#8D66B8" baseWidth={4.4} />
          {/* Ribbed Titan chin */}
          {[-18, -6, 6, 18].map((cx, i) => (
            <line key={`tc-${i}`} x1={cx} y1={-124} x2={cx * 0.85} y2={-98} stroke={WARM_INK} strokeWidth={3} strokeLinecap="round" />
          ))}
          <ellipse cx={-20} cy={-168} rx={12} ry={8} fill="#38BDF8" stroke={WARM_INK} strokeWidth={2.6} />
          <ellipse cx={20} cy={-168} rx={12} ry={8} fill="#38BDF8" stroke={WARM_INK} strokeWidth={2.6} />
        </g>
      </PaperCutoutGroup>
    </g>
    {/* Clean PG-13 stylized cardboard game-piece spine icon (zero gore!) */}
    {spineCutoutPop > 0.02 ? (
      <g transform={`translate(185, ${(-90 - spineCutoutPop * 85).toFixed(1)}) rotate(18) scale(${spineCutoutPop.toFixed(2)})`}>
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

export const HealedDoomUnmaskedRig: React.FC<{ x?: number; y?: number; scale?: number; frame: number; acting: ResolvedActingState }> = ({
  x = 0, y = 0, scale = 1, frame, acting,
}) => {
  const uid = sanitizeSvgId(useId());
  const auraId = `hd-au-${uid}`;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <radialGradient id={auraId} cx="50%" cy="40%" r="50%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity={0.34} />
          <stop offset="100%" stopColor="#FEF08A" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={0} cy={-60} r={210} fill={`url(#${auraId})`} />
      <ellipse cx={0} cy={292} rx={98} ry={18} fill="#18121E" opacity={0.28} />
      <g transform={bodyXform(acting, 290)}>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} shadowDx={5} shadowDy={9} shadowBlur={5}>
          {/* Grounded slate-green trousers and boots */}
          <ShadowEdgePath d="M -46 106 L -14 106 L -16 266 L -48 266 Z" fill="#2A3B3E" baseWidth={4.2} />
          <ShadowEdgePath d="M 14 106 L 46 106 L 48 266 L 16 266 Z" fill="#2A3B3E" baseWidth={4.2} />
          <ShadowEdgeRect x={-54} y={258} width={44} height={24} rx={8} fill="#1F2937" baseWidth={4} />
          <ShadowEdgeRect x={10} y={258} width={44} height={24} rx={8} fill="#1F2937" baseWidth={4} />
          <ShadowEdgePath d="M -68 -66 Q 0 -84 68 -66 L 56 112 Q 0 126 -56 112 Z" fill="#169B66" baseWidth={4.4} />
          <path d="M -28 -70 L 0 110 L 28 -70" fill="none" stroke="#F2BA42" strokeWidth={8} />
          <ArticulatedGestureArm side="left" shoulder={{ x: -56, y: -48 }} handTarget={{ x: -120, y: -4 }} gesture="openExplain" upperLen={74} lowerLen={70} sleeveColor="#169B66" sleeveShade="#0E6844" sleeveHighlight="#3CD28D" cuffColor="#F2BA42" skinColor="#E6A982" skinShade="#C1825B" skinHighlight="#FDE0C6" frame={frame} />
          <ShadowEdgeRect x={-20} y={-106} width={40} height={42} rx={10} fill="#C1825B" baseWidth={3.6} />
          {/* Clean scar-free unmasked Victor face with quiet knowing smile */}
          <ShadowEdgePath d="M -66 -166 Q -68 -232 0 -238 Q 68 -232 66 -166 Q 64 -98 0 -92 Q -64 -98 -66 -166 Z" fill="#E6A982" baseWidth={4.2} />
          <ShadowEdgePath d="M -70 -176 Q -72 -244 0 -250 Q 72 -244 70 -176 Q 52 -204 0 -208 Q -52 -204 -70 -176 Z" fill="#2D232E" baseWidth={3.8} />
          {[-22, 22].map((ex, i) => (
            <g key={`hd-e-${i}`}>
              <ellipse cx={ex} cy={-166} rx={15} ry={16} fill="#FFFDF8" stroke={WARM_INK} strokeWidth={3} />
              <circle cx={ex + clamp(acting.gazeX, -4, 4)} cy={-166} r={7.2} fill="#364A3E" />
              <circle cx={ex + clamp(acting.gazeX, -4, 4)} cy={-166} r={3.6} fill={WARM_INK} />
            </g>
          ))}
          <path d="M -20 -122 Q 4 -106 24 -128" fill="none" stroke={WARM_INK} strokeWidth={4.4} strokeLinecap="round" />
          {/* Hand rendered IN FRONT of jawline, gently touching healed scar-free cheek */}
          <ArticulatedGestureArm side="right" shoulder={{ x: 56, y: -48 }} handTarget={{ x: 64, y: -128 }} gesture="chinRub" upperLen={74} lowerLen={70} sleeveColor="#169B66" sleeveShade="#0E6844" sleeveHighlight="#3CD28D" cuffColor="#F2BA42" skinColor="#E6A982" skinShade="#C1825B" skinHighlight="#FDE0C6" frame={frame} />
        </PaperCutoutGroup>
      </g>
    </g>
  );
};
