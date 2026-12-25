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
  variableInkStyle,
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
        {/* Awkward forced grin on Johnny's sun face */}
        <circle cx={-20} cy={-12} r={8.5} fill="#FFFDF8" stroke={WARM_INK} strokeWidth={3} />
        <circle cx={-19} cy={-12} r={4.2} fill={WARM_INK} />
        <circle cx={20} cy={-12} r={8.5} fill="#FFFDF8" stroke={WARM_INK} strokeWidth={3} />
        <circle cx={21} cy={-12} r={4.2} fill={WARM_INK} />
        <path d="M -26 14 Q 0 36 26 14 Z" fill="#FFFDF8" stroke={WARM_INK} strokeWidth={3.4} strokeLinejoin="round" />
        <path d="M -18 20 L 18 20" stroke={WARM_INK} strokeWidth={2.2} />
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
      {/* Deep annoyed brow + blue eyes staring from middle of wall */}
      <rect x={-96} y={-114} width={192} height={18} rx={7} fill="#964F24" stroke={WARM_INK} strokeWidth={3.4} />
      <ellipse cx={-48} cy={-82} rx={22} ry={16} fill="#FFFDF8" stroke={WARM_INK} strokeWidth={3.4} />
      <circle cx={-46} cy={-82} r={8.5} fill="#38BDF8" stroke={WARM_INK} strokeWidth={2} />
      <circle cx={-46} cy={-82} r={4} fill={WARM_INK} />
      <ellipse cx={48} cy={-82} rx={22} ry={16} fill="#FFFDF8" stroke={WARM_INK} strokeWidth={3.4} />
      <circle cx={50} cy={-82} r={8.5} fill="#38BDF8" stroke={WARM_INK} strokeWidth={2} />
      <circle cx={50} cy={-82} r={4} fill={WARM_INK} />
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
}

export const BurgerGodDoomRig: React.FC<BurgerRigCommonProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  frame,
  acting,
  leftGesture = "openExplain",
  rightGesture = "chinRub",
  leftTarget = { x: -138, y: -12 },
  rightTarget = { x: 132, y: -24 },
  crownCracked = false,
  crownDropped = false,
  showShadow = true,
}) => {
  const uid = sanitizeSvgId(useId());
  const maskGrad = `gd-mk-${uid}`;
  const robeGrad = `gd-rb-${uid}`;
  const capeSway = acting.deadpanFreeze ? 0 : Math.sin(frame * 0.08) * 6;
  const shoulderY = -52 + acting.shoulderLift;
  const eyeY = -172;
  const eyeOpen = acting.expression === "shocked" ? 1.38 : acting.expression === "deadpan" ? 0.52 : 0.92;
  const crownDropY = crownDropped ? 210 : 0;
  const crownRot = crownDropped ? 56 : crownCracked ? -14 : 0;

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(4)})`}>
      {showShadow ? <ellipse cx={0} cy={312} rx={116} ry={22} fill="#18121E" opacity={0.34} /> : null}
      <g transform={fullBodyTransform(acting, 308)}>
        <defs>
          <linearGradient id={maskGrad} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F1F5F9" />
            <stop offset="48%" stopColor="#C4CEDE" />
            <stop offset="100%" stopColor="#7C899F" />
          </linearGradient>
          <linearGradient id={robeGrad} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFDF6" />
            <stop offset="56%" stopColor="#F0E9D8" />
            <stop offset="100%" stopColor="#CFC4AA" />
          </linearGradient>
        </defs>

        <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} rimColor="#F4EEE1" shadowDx={5} shadowDy={9} shadowBlur={5.5}>
          {/* Billowing white ivory cape behind torso */}
          <path
            d={`M -66 -62 Q -104 128 ${(-98 + capeSway).toFixed(1)} 288 Q 0 308 ${(98 + capeSway).toFixed(1)} 288 Q 104 128 66 -62 Z`}
            fill="#DED6C2"
            stroke={WARM_INK}
            strokeWidth={4.2}
            strokeLinejoin="round"
          />

          {/* Armored steel boots */}
          <ShadowEdgePath d="M -42 104 L -12 104 L -14 266 L -48 266 Z" fill="#8C99AE" baseWidth={4} />
          <ShadowEdgePath d="M 12 104 L 42 104 L 48 266 L 14 266 Z" fill="#8C99AE" baseWidth={4} />
          <ShadowEdgePath d="M -52 260 L -14 260 L -10 306 Q -44 318 -72 304 Q -68 278 -52 260 Z" fill="#68768C" baseWidth={4} />
          <ShadowEdgePath d="M 14 260 L 52 260 Q 68 278 72 304 Q 44 318 10 306 Z" fill="#68768C" baseWidth={4} />

          {/* Leaning torso */}
          <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)}) scale(1, ${(1 + acting.breathing).toFixed(4)})`}>
            <ArticulatedGestureArm
              side="left"
              shoulder={{ x: -58, y: shoulderY }}
              handTarget={leftTarget}
              gesture={leftGesture}
              upperLen={78}
              lowerLen={74}
              sleeveColor="#F0E9D8"
              sleeveShade="#CFC4AA"
              sleeveHighlight="#FFFDF6"
              cuffColor="#F2BA42"
              skinColor="#C4CEDE"
              skinShade="#7C899F"
              skinHighlight="#F1F5F9"
              handScale={1.14}
              frame={frame}
              triggerFrame={acting.gestureTriggerFrame}
              handMotionScale={acting.handMotionScale}
              headCenter={{ x: 0, y: -168 }}
              headRadius={74}
            />
            <ArticulatedGestureArm
              side="right"
              shoulder={{ x: 58, y: shoulderY }}
              handTarget={rightTarget}
              gesture={rightGesture}
              upperLen={78}
              lowerLen={74}
              sleeveColor="#F0E9D8"
              sleeveShade="#CFC4AA"
              sleeveHighlight="#FFFDF6"
              cuffColor="#F2BA42"
              skinColor="#C4CEDE"
              skinShade="#7C899F"
              skinHighlight="#F1F5F9"
              handScale={1.14}
              frame={frame}
              triggerFrame={acting.gestureTriggerFrame}
              handMotionScale={acting.handMotionScale}
              headCenter={{ x: 0, y: -168 }}
              headRadius={74}
            />

            {/* White ivory God Emperor tunic & emerald trim */}
            <ShadowEdgePath d="M -72 -68 Q 0 -86 72 -68 L 58 118 Q 0 132 -58 118 Z" fill={`url(#${robeGrad})`} baseWidth={4.4} />
            <path d="M -26 -72 L 0 118 L 26 -72" fill="none" stroke="#169B66" strokeWidth={10} strokeLinejoin="round" />
            <path d="M -6 -70 L 6 -70 L 10 114 L -10 114 Z" fill="#F2BA42" stroke={WARM_INK} strokeWidth={2.8} />
            {/* Gold shoulder cloak clasps + brass brads */}
            <circle cx={-54} cy={-56} r={15} fill="#F2BA42" stroke={WARM_INK} strokeWidth={3.4} />
            <circle cx={54} cy={-56} r={15} fill="#F2BA42" stroke={WARM_INK} strokeWidth={3.4} />
            <path d="M -42 -48 Q 0 -22 42 -48" fill="none" stroke="#F2BA42" strokeWidth={6} strokeLinecap="round" />
            <SplitPinJoint cx={-54} cy={-56} radius={4.6} variant="brass" />
            <SplitPinJoint cx={54} cy={-56} radius={4.6} variant="brass" />
            <ShadowEdgeRect x={-58} y={96} width={116} height={22} rx={5} fill="#C4861C" baseWidth={3.4} />
            <rect x={-18} y={90} width={36} height={34} rx={7} fill="#F2BA42" stroke={WARM_INK} strokeWidth={3.2} />
            <circle cx={0} cy={107} r={7.5} fill="#169B66" stroke={WARM_INK} strokeWidth={2.4} />

            {/* Steel neck collar */}
            <ShadowEdgeRect x={-22} y={-106} width={44} height={42} rx={10} fill="#8894AA" baseWidth={3.6} />

            {/* Hood + Silver Mask Head */}
            <g transform={`translate(0, ${(acting.headBobY - 96).toFixed(1)}) rotate(${acting.headTiltDeg.toFixed(2)}) translate(0, 96)`}>
              {/* Outer ivory hood */}
              <ShadowEdgePath
                d="M -78 -166 Q -84 -248 0 -264 Q 84 -248 78 -166 Q 74 -92 0 -84 Q -74 -92 -78 -166 Z"
                fill="#F6F1E2"
                baseWidth={4.4}
              />
              {/* Emerald hood inner shadow rim */}
              <path
                d="M -64 -168 Q -68 -232 0 -244 Q 68 -232 64 -168 Q 58 -108 0 -102 Q -58 -108 -64 -168 Z"
                fill="#1D3E32"
                stroke={WARM_INK}
                strokeWidth={3.6}
              />
              {/* Brushed steel Doom faceplate */}
              <ShadowEdgePath
                d="M -48 -188 Q -46 -226 0 -230 Q 46 -226 48 -188 L 44 -128 Q 28 -104 0 -102 Q -28 -104 -44 -128 Z"
                fill={`url(#${maskGrad})`}
                baseWidth={4.0}
              />
              {/* Rivets along brow/jaw */}
              {[-36, 36].map((rx, i) => (
                <React.Fragment key={`rv-${i}`}>
                  <circle cx={rx} cy={-196} r={3.2} fill="#64748B" stroke={WARM_INK} strokeWidth={1.6} />
                  <circle cx={rx * 0.85} cy={-132} r={3.2} fill="#64748B" stroke={WARM_INK} strokeWidth={1.6} />
                </React.Fragment>
              ))}
              {/* Horizontal mouth grill slits */}
              <rect x={-26} y={-138} width={52} height={24} rx={5} fill="#5C697D" stroke={WARM_INK} strokeWidth={3} />
              {[-14, 0, 14].map((gx, i) => (
                <line key={`gr-${i}`} x1={gx} y1={-136} x2={gx} y2={-116} stroke={WARM_INK} strokeWidth={2.6} />
              ))}

              {/* Expressive Eye Slits reacting live to `acting` */}
              {[-22, 22].map((ex, idx) => {
                const slitH = 12 * eyeOpen;
                const tilt = idx === 0 ? acting.browTiltLeftDeg * 0.5 : acting.browTiltRightDeg * 0.5;
                return (
                  <g key={`de-${idx}`} transform={`translate(${ex}, ${eyeY}) rotate(${tilt.toFixed(1)})`}>
                    {acting.blink ? (
                      <line x1={-13} y1={0} x2={13} y2={0} stroke={WARM_INK} strokeWidth={4} strokeLinecap="round" />
                    ) : (
                      <>
                        <rect x={-14} y={-slitH} width={28} height={slitH * 2} rx={6} fill="#18222F" stroke={WARM_INK} strokeWidth={2.6} />
                        <ellipse
                          cx={acting.gazeX * 1.1}
                          cy={acting.gazeY * 0.9}
                          rx={acting.expression === "shocked" ? 10 : 8.5}
                          ry={Math.max(4, slitH * 0.72)}
                          fill={acting.expression === "shocked" ? "#FFFDF8" : "#52E5A8"}
                        />
                        <circle
                          cx={acting.gazeX * 1.25}
                          cy={acting.gazeY}
                          r={acting.expression === "shocked" ? 4.2 : 3.2}
                          fill={WARM_INK}
                        />
                      </>
                    )}
                  </g>
                );
              })}

              {/* Gold God Emperor Crown (supports cracked / falling payoff beat!) */}
              <g transform={`translate(${crownDropped ? 112 : 0}, ${(-262 + crownDropY).toFixed(1)}) rotate(${crownRot})`}>
                <ShadowEdgePath
                  d={
                    crownCracked
                      ? "M -46 18 L -42 -22 L -16 -2 L -2 -34 L 10 -10 L 42 -26 L 46 18 Z"
                      : "M -46 18 L -42 -24 L -18 -2 L 0 -36 L 18 -2 L 42 -24 L 46 18 Z"
                  }
                  fill="#F2BA42"
                  baseWidth={3.8}
                />
                <circle cx={0} cy={-2} r={7.5} fill="#169B66" stroke={WARM_INK} strokeWidth={2.2} />
                {crownCracked ? (
                  <path d="M -2 -34 L 4 -12 L -6 4 L 6 18" fill="none" stroke={WARM_INK} strokeWidth={3.6} strokeLinejoin="round" />
                ) : null}
              </g>

              {acting.sweatDrop && !acting.deadpanFreeze ? (
                <path
                  d={`M 58 ${(-208 + ((frame * 0.06) - Math.floor(frame * 0.06)) * 18).toFixed(1)} Q 68 -194 67 -187 A 9 9 0 1 1 49 -187 Q 48 -194 58 -208 Z`}
                  fill="#8AC7DB"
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
  leftTarget = { x: -120, y: -6 },
  rightTarget = { x: 112, y: -42 },
  holdingBurger = true,
  showShadow = true,
}) => {
  const shoulderY = -44 + acting.shoulderLift;
  const eyeScaleY = acting.blink ? 0.14 : acting.expression === "shocked" ? 1.32 : acting.expression === "deadpan" ? 0.56 : 1.0;

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(4)})`}>
      {showShadow ? <ellipse cx={0} cy={288} rx={92} ry={18} fill="#18121E" opacity={0.32} /> : null}
      <g transform={fullBodyTransform(acting, 286)}>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} rimColor="#F4EEE1" shadowDx={5} shadowDy={8} shadowBlur={5}>
          {/* Legs */}
          <ShadowEdgePath d="M -36 92 L -10 92 L -14 252 L -42 252 Z" fill="#23283A" baseWidth={4} />
          <ShadowEdgePath d="M 10 92 L 36 92 L 42 252 L 14 252 Z" fill="#23283A" baseWidth={4} />
          <ShadowEdgePath d="M -46 248 L -12 248 L -8 286 Q -38 294 -62 284 Z" fill="#E03846" baseWidth={3.8} />
          <ShadowEdgePath d="M 12 248 L 46 248 Q 62 284 8 286 Z" fill="#E03846" baseWidth={3.8} />

          <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)}) scale(1, ${(1 + acting.breathing).toFixed(4)})`}>
            <ArticulatedGestureArm
              side="left"
              shoulder={{ x: -46, y: shoulderY }}
              handTarget={leftTarget}
              gesture={leftGesture}
              upperLen={70}
              lowerLen={66}
              sleeveColor="#23283A"
              sleeveShade="#171A26"
              sleeveHighlight="#455073"
              cuffColor="#E03846"
              skinColor="#23283A"
              skinShade="#171A26"
              skinHighlight="#4A567C"
              handScale={1.06}
              frame={frame}
              triggerFrame={acting.gestureTriggerFrame}
              handMotionScale={acting.handMotionScale}
            />
            <ArticulatedGestureArm
              side="right"
              shoulder={{ x: 46, y: shoulderY }}
              handTarget={rightTarget}
              gesture={rightGesture}
              upperLen={70}
              lowerLen={66}
              sleeveColor="#23283A"
              sleeveShade="#171A26"
              sleeveHighlight="#455073"
              cuffColor="#E03846"
              skinColor="#23283A"
              skinShade="#171A26"
              skinHighlight="#4A567C"
              handScale={1.06}
              frame={frame}
              triggerFrame={acting.gestureTriggerFrame}
              handMotionScale={acting.handMotionScale}
            />

            {/* Miles matte black suit torso + crimson shoulder chevrons + spider emblem */}
            <ShadowEdgePath d="M -58 -60 Q 0 -76 58 -60 L 46 96 Q 0 108 -46 96 Z" fill="#23283A" baseWidth={4.2} />
            <path d="M -56 -56 L -12 -18 L -42 18 L -48 -18 Z" fill="#E03846" opacity={0.92} />
            <path d="M 56 -56 L 12 -18 L 42 18 L 48 -18 Z" fill="#E03846" opacity={0.92} />
            {/* Crimson chest spider */}
            <ellipse cx={0} cy={-4} rx={11} ry={16} fill="#E03846" stroke={WARM_INK} strokeWidth={2.4} />
            <path d="M -10 -12 L -26 -24 M 10 -12 L 26 -24 M -11 -2 L -28 -6 M 11 -2 L 28 -6 M -10 8 L -24 22 M 10 8 L 24 22" stroke="#E03846" strokeWidth={3.2} strokeLinecap="round" />

            {/* Neck + Miles masked head */}
            <ShadowEdgeRect x={-18} y={-96} width={36} height={38} rx={10} fill="#1E2334" baseWidth={3.4} />
            <g transform={`translate(0, ${(acting.headBobY - 88).toFixed(1)}) rotate(${acting.headTiltDeg.toFixed(2)}) translate(0, 88)`}>
              <ShadowEdgePath d="M -62 -156 Q -64 -222 0 -226 Q 64 -222 62 -156 Q 60 -96 0 -90 Q -60 -96 -62 -156 Z" fill="#23283A" baseWidth={4.2} />
              {/* Subtle red web grid lines */}
              <g stroke="#E03846" strokeWidth={2.0} opacity={0.62}>
                <line x1={0} y1={-224} x2={0} y2={-92} />
                <path d="M -56 -164 Q 0 -184 56 -164" fill="none" />
                <path d="M -50 -132 Q 0 -150 50 -132" fill="none" />
              </g>
              {/* Expressive asymmetric white mask lenses */}
              {[-24, 24].map((ex, i) => (
                <g key={`ml-e-${i}`} transform={`translate(${ex}, -156) scale(${i === 0 ? 1 : -1}, ${eyeScaleY.toFixed(3)})`}>
                  <path
                    d="M -22 -14 Q 0 -22 18 -6 Q 10 18 -14 16 Q -24 8 -22 -14 Z"
                    fill="#FFFDF8"
                    stroke="#E03846"
                    strokeWidth={5.2}
                    strokeLinejoin="round"
                  />
                </g>
              ))}
            </g>

            {/* Optional 3-week-old foil burger right in Miles's outstretched hand! */}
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
  leftTarget = { x: -120, y: -4 },
  rightTarget = { x: 24, y: -158 },
  showShadow = true,
}) => {
  const shoulderY = -46 + acting.shoulderLift;
  const eyeScaleY = acting.blink ? 0.14 : acting.expression === "shocked" ? 1.38 : 0.86;

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(4)})`}>
      {showShadow ? <ellipse cx={0} cy={296} rx={94} ry={18} fill="#18121E" opacity={0.32} /> : null}
      <g transform={fullBodyTransform(acting, 294)}>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} rimColor="#F4EEE1" shadowDx={5} shadowDy={8} shadowBlur={5}>
          <ShadowEdgePath d="M -38 94 L -12 94 L -14 256 L -44 256 Z" fill="#2B5B8A" baseWidth={4} />
          <ShadowEdgePath d="M 12 94 L 38 94 L 44 256 L 14 256 Z" fill="#2B5B8A" baseWidth={4} />
          <ShadowEdgePath d="M -48 250 L -12 250 L -8 292 Q -40 300 -64 290 Z" fill="#D1403E" baseWidth={3.8} />
          <ShadowEdgePath d="M 12 250 L 48 250 Q 64 290 8 292 Z" fill="#D1403E" baseWidth={3.8} />

          <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)}) scale(1, ${(1 + acting.breathing).toFixed(4)})`}>
            <ArticulatedGestureArm
              side="left"
              shoulder={{ x: -48, y: shoulderY }}
              handTarget={leftTarget}
              gesture={leftGesture}
              upperLen={74}
              lowerLen={70}
              sleeveColor="#2B5B8A"
              sleeveShade="#1D3E61"
              sleeveHighlight="#5288BE"
              cuffColor="#D1403E"
              skinColor="#D1403E"
              skinShade="#962826"
              skinHighlight="#EC6F6D"
              handScale={1.08}
              frame={frame}
              triggerFrame={acting.gestureTriggerFrame}
              handMotionScale={acting.handMotionScale}
            />

            {/* Classic Red/Blue Torso */}
            <ShadowEdgePath d="M -60 -62 Q 0 -78 60 -62 L 48 98 Q 0 110 -48 98 Z" fill="#2B5B8A" baseWidth={4.2} />
            <path d="M -32 -66 Q 0 -74 32 -66 L 26 96 Q 0 104 -26 96 Z" fill="#D1403E" stroke={WARM_INK} strokeWidth={3.4} />
            <ellipse cx={0} cy={-10} rx={9} ry={13} fill={WARM_INK} />
            <path d="M -8 -14 L -20 -24 M 8 -14 L 20 -24 M -9 -4 L -22 -4 M 9 -4 L 22 -4" stroke={WARM_INK} strokeWidth={2.6} strokeLinecap="round" />

            {/* Red Masked Head */}
            <ShadowEdgeRect x={-18} y={-98} width={36} height={38} rx={10} fill="#B83331" baseWidth={3.4} />
            <g transform={`translate(0, ${(acting.headBobY - 90).toFixed(1)}) rotate(${acting.headTiltDeg.toFixed(2)}) translate(0, 90)`}>
              <ShadowEdgePath d="M -62 -158 Q -64 -224 0 -228 Q 64 -224 62 -158 Q 60 -98 0 -92 Q -60 -98 -62 -158 Z" fill="#D1403E" baseWidth={4.2} />
              <g stroke={WARM_INK} strokeWidth={2} opacity={0.38}>
                <line x1={0} y1={-226} x2={0} y2={-94} />
                <path d="M -56 -166 Q 0 -184 56 -166" fill="none" />
              </g>
              {[-24, 24].map((ex, i) => (
                <g key={`pt-e-${i}`} transform={`translate(${ex}, -158) scale(${i === 0 ? 1 : -1}, ${eyeScaleY.toFixed(3)})`}>
                  <path
                    d="M -22 -14 Q 0 -22 18 -6 Q 10 18 -14 16 Q -24 8 -22 -14 Z"
                    fill="#FFFDF8"
                    stroke={WARM_INK}
                    strokeWidth={5.2}
                    strokeLinejoin="round"
                  />
                </g>
              ))}
            </g>

            {/* Right arm rendered over head so facepalm sits cleanly on brow */}
            <ArticulatedGestureArm
              side="right"
              shoulder={{ x: 48, y: shoulderY }}
              handTarget={rightTarget}
              gesture={rightGesture}
              upperLen={74}
              lowerLen={70}
              sleeveColor="#D1403E"
              sleeveShade="#962826"
              sleeveHighlight="#EC6F6D"
              cuffColor="#D1403E"
              skinColor="#D1403E"
              skinShade="#962826"
              skinHighlight="#EC6F6D"
              handScale={1.08}
              frame={frame}
              triggerFrame={acting.gestureTriggerFrame}
              handMotionScale={acting.handMotionScale}
            />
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
  leftGesture = "palmUpShrug",
  rightGesture = "palmUpShrug",
  leftTarget = { x: -124, y: -12 },
  rightTarget = { x: 124, y: -12 },
  powerGlow = false,
  chewing = false,
  starving = false,
  showShadow = true,
}) => {
  const uid = sanitizeSvgId(useId());
  const auraId = `ow-au-${uid}`;
  const shoulderY = -44 + acting.shoulderLift;
  const chewSquash = chewing ? Math.sin(frame * 0.65) * 4 : 0;
  const skin = "#EBC09D";

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(4)})`}>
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
              skinColor={powerGlow ? "#52E5A8" : skin}
              skinShade="#C4906B"
              skinHighlight="#FDE8D4"
              handScale={1.08}
              frame={frame}
              triggerFrame={acting.gestureTriggerFrame}
              handMotionScale={acting.handMotionScale}
            />
            <ArticulatedGestureArm
              side="right"
              shoulder={{ x: 48, y: shoulderY }}
              handTarget={rightTarget}
              gesture={rightGesture}
              upperLen={72}
              lowerLen={68}
              sleeveColor="#60755C"
              sleeveShade="#42543F"
              sleeveHighlight="#859E80"
              cuffColor="#859E80"
              skinColor={powerGlow ? "#52E5A8" : skin}
              skinShade="#C4906B"
              skinHighlight="#FDE8D4"
              handScale={1.08}
              frame={frame}
              triggerFrame={acting.gestureTriggerFrame}
              handMotionScale={acting.handMotionScale}
            />

            {/* Olive Molecule Man tunic */}
            <ShadowEdgePath d="M -58 -60 Q 0 -74 58 -60 L 48 100 L 22 92 L 0 106 L -24 92 L -48 100 Z" fill="#60755C" baseWidth={4.2} />
            <path d="M -18 -64 L 0 -18 L 18 -64" fill="#325859" stroke={WARM_INK} strokeWidth={3} />
            {/* Tiny comedic stomach-rumble wave lines when starving */}
            {starving ? (
              <g fill="none" stroke="#FDE047" strokeWidth={4} strokeLinecap="round">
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
              <path d="M -26 -208 L -18 -196 L -28 -192 L -16 -180" fill="none" stroke="#52E5A8" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
              <path d="M 26 -208 L 18 -196 L 28 -192 L 16 -180" fill="none" stroke="#52E5A8" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />

              {/* Eyes: huge starving puppy eyes OR blissful happy_squint while chewing! */}
              {[-22, 22].map((ex, idx) =>
                chewing ? (
                  <path key={`ow-e-${idx}`} d={`M ${ex - 16} -158 Q ${ex} -174 ${ex + 16} -158`} fill="none" stroke={WARM_INK} strokeWidth={4.8} strokeLinecap="round" />
                ) : acting.blink ? (
                  <line key={`ow-e-${idx}`} x1={ex - 14} y1={-158} x2={ex + 14} y2={-158} stroke={WARM_INK} strokeWidth={4} strokeLinecap="round" />
                ) : (
                  <g key={`ow-e-${idx}`}>
                    <ellipse cx={ex} cy={-158} rx={18} ry={starving ? 23 : 19} fill="#FFFDF8" stroke={WARM_INK} strokeWidth={3.4} />
                    <circle cx={ex + acting.gazeX} cy={-156 + acting.gazeY} r={starving ? 11.5 : 8} fill={powerGlow ? "#10B981" : "#4A6FA5"} />
                    <circle cx={ex + acting.gazeX} cy={-156 + acting.gazeY} r={5.4} fill={WARM_INK} />
                    <circle cx={ex - 4} cy={-163} r={4.6} fill="#FFFFFF" />
                    <circle cx={ex + 4} cy={-150} r={2.2} fill="#FFFFFF" />
                  </g>
                )
              )}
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
  rightGesture = "thumbsUpClear",
  leftTarget = { x: -130, y: -12 },
  rightTarget = { x: 118, y: -116 },
  showShadow = true,
}) => {
  const skin = "#F0BA92";
  const blazer = "#2E607A";
  const hair = "#362738";
  const eyeY = -168;
  const shoulderY = -48 + acting.shoulderLift;

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(4)})`}>
      {showShadow ? <ellipse cx={0} cy={312} rx={104} ry={20} fill="#18121E" opacity={0.32} /> : null}
      <g transform={fullBodyTransform(acting, 308)}>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} rimColor="#F4EEE1" shadowDx={5} shadowDy={9} shadowBlur={5.5}>
          <ShadowEdgePath d="M -40 96 L -12 96 L -16 266 L -48 266 Z" fill="#323846" baseWidth={4} />
          <ShadowEdgePath d="M 12 96 L 40 96 L 48 266 L 16 266 Z" fill="#323846" baseWidth={4} />
          <ShadowEdgePath d="M -52 262 L -14 262 L -10 306 Q -44 318 -72 304 Z" fill="#6C4330" baseWidth={4} />
          <ShadowEdgePath d="M 14 262 L 52 262 Q 68 278 72 304 Q 44 318 10 306 Z" fill="#6C4330" baseWidth={4} />

          <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)}) scale(1, ${(1 + acting.breathing).toFixed(4)})`}>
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
              handScale={1.12}
              frame={frame}
              triggerFrame={acting.gestureTriggerFrame}
              handMotionScale={acting.handMotionScale}
              headCenter={{ x: 0, y: -162 }}
              headRadius={72}
            />
            <ArticulatedGestureArm
              side="right"
              shoulder={{ x: 50, y: shoulderY }}
              handTarget={rightTarget}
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
              handScale={1.12}
              frame={frame}
              triggerFrame={acting.gestureTriggerFrame}
              handMotionScale={acting.handMotionScale}
              headCenter={{ x: 0, y: -162 }}
              headRadius={72}
            />

            <ShadowEdgePath d="M -68 -68 Q 0 -86 68 -68 L 56 104 Q 0 116 -56 104 Z" fill={blazer} baseWidth={4.2} />
            <path d="M -26 -72 L 0 14 L 26 -72 Z" fill="#F6F0E3" stroke={WARM_INK} strokeWidth={3.4} strokeLinejoin="round" />
            <path d="M -7 -54 L 7 -54 L 11 4 L 0 22 L -11 4 Z" fill="#C65A48" stroke={WARM_INK} strokeWidth={2.8} />
            <SplitPinJoint cx={0} cy={46} radius={4.4} variant="brass" />
            <SplitPinJoint cx={0} cy={76} radius={4.4} variant="brass" />
            <ShadowEdgeRect x={-56} y={92} width={112} height={18} rx={4} fill="#5C3B28" baseWidth={3.2} />
            <rect x={-14} y={89} width={28} height={24} rx={5} fill="#D9B35F" stroke={WARM_INK} strokeWidth={3} />
            <ShadowEdgeRect x={-20} y={-106} width={40} height={42} rx={10} fill="#CE8B61" baseWidth={3.6} />

            <g transform={`translate(0, ${(acting.headBobY - 96).toFixed(1)}) rotate(${acting.headTiltDeg.toFixed(2)}) translate(0, 96)`}>
              <ShadowEdgePath d="M -70 -164 Q -72 -232 0 -238 Q 72 -232 70 -164 Q 68 -98 0 -92 Q -68 -98 -70 -164 Z" fill={skin} baseWidth={4.2} />
              <ShadowEdgePath d="M -74 -176 Q -78 -244 -18 -254 Q 24 -264 56 -246 Q 78 -232 74 -176 Q 60 -204 28 -206 Q -8 -208 -34 -194 Q -58 -204 -74 -176 Z" fill={hair} baseWidth={3.8} />
              {[-24, 24].map((ex, i) => (
                <g key={`he-${i}`}>
                  {acting.blink ? (
                    <path d={`M ${ex - 15} ${eyeY + 3} Q ${ex} ${eyeY + 12} ${ex + 15} ${eyeY + 3}`} fill="none" stroke={WARM_INK} strokeWidth={4.2} strokeLinecap="round" />
                  ) : (
                    <>
                      <ellipse cx={ex} cy={eyeY} rx={17} ry={acting.expression === "deadpan" ? 13 : 20} fill="#FFFDF8" {...variableInkStyle(3.2)} />
                      <circle cx={ex + clamp(acting.gazeX, -5, 5)} cy={eyeY + clamp(acting.gazeY, -4, 4)} r={9} fill="#2E6478" />
                      <circle cx={ex + clamp(acting.gazeX, -5, 5)} cy={eyeY + clamp(acting.gazeY, -4, 4)} r={4.6} fill={WARM_INK} />
                      <circle cx={ex - 3} cy={eyeY - 4} r={3} fill="#FFFFFF" />
                      {acting.expression === "deadpan" ? (
                        <line x1={ex - 18} y1={eyeY - 6} x2={ex + 18} y2={eyeY - 6} stroke={WARM_INK} strokeWidth={3.6} />
                      ) : null}
                    </>
                  )}
                </g>
              ))}
              <g transform={`translate(-24, ${eyeY - 28 + acting.browLift}) rotate(${acting.browTiltLeftDeg})`}>
                <path d="M -18 2 Q -2 -7 18 -3 Q 16 6 -18 6 Z" fill={hair} stroke={WARM_INK} strokeWidth={2.4} />
              </g>
              <g transform={`translate(24, ${eyeY - 28 + acting.browLift}) rotate(${acting.browTiltRightDeg})`}>
                <path d="M 18 2 Q 2 -7 -18 -3 Q -16 6 18 6 Z" fill={hair} stroke={WARM_INK} strokeWidth={2.4} />
              </g>
              {acting.expression === "confident" ? (
                <path d="M -22 -122 Q 2 -106 24 -128" fill="none" stroke={WARM_INK} strokeWidth={4.2} strokeLinecap="round" />
              ) : (
                <line x1={-18} y1={-122} x2={18} y2={-122} stroke={WARM_INK} strokeWidth={4.2} strokeLinecap="round" />
              )}
            </g>
          </g>
        </PaperCutoutGroup>
      </g>
    </g>
  );
};
