import React from "react";
import {
  BrowExpression,
  ShadowEdgeEllipse,
  ShadowEdgePath,
  ShadowEdgeRect,
  WARM_INK,
  buildCartoonMouthSpec,
  buildWedgeBrowPath,
  clamp,
  isBlinking,
  variableInkStyle,
} from "./puppetCraft";

const InkedLimbPath: React.FC<{
  d: string;
  skinColor: string;
  limbWidth?: number;
}> = ({ d, skinColor, limbWidth = 11 }) => (
  <g>
    <path
      d={d}
      transform="translate(1.6, 2.2)"
      fill="none"
      stroke={WARM_INK}
      strokeWidth={limbWidth + 7.5}
      strokeLinecap="round"
    />
    <path
      d={d}
      fill="none"
      stroke={WARM_INK}
      strokeWidth={limbWidth + 5.2}
      strokeLinecap="round"
    />
    <path
      d={d}
      fill="none"
      stroke={skinColor}
      strokeWidth={limbWidth}
      strokeLinecap="round"
    />
  </g>
);

export interface OsirisAltarRigProps {
  frame: number;
  wrapProgress?: number;
  x?: number;
  y?: number;
  scale?: number;
}

/**
 * Calm green-skinned Osiris in tall white Atef crown lying on a carved sandstone altar
 * with animatable progressive linen mummification wraps (`wrapProgress` 0..1).
 */
export const OsirisAltarRig: React.FC<OsirisAltarRigProps> = ({
  frame,
  wrapProgress = 0.65,
  x = 0,
  y = 0,
  scale = 1,
}) => {
  const wp = clamp(wrapProgress, 0, 1);
  const chestRise = Math.sin(frame * 0.06) * 2.2;
  const sparkPulse = 0.65 + 0.35 * Math.sin(frame * 0.22);

  // 7 crisp diagonal linen bandage strips across torso & legs revealed by wrapProgress
  const bandageStrips = [
    { x1: -118, y1: -50, x2: -94, y2: -10 },
    { x1: -88, y1: -52, x2: -62, y2: -8 },
    { x1: -56, y1: -54, x2: -28, y2: -8 },
    { x1: -22, y1: -54, x2: 8, y2: -8 },
    { x1: 14, y1: -54, x2: 44, y2: -8 },
    { x1: 48, y1: -52, x2: 76, y2: -10 },
    { x1: 80, y1: -48, x2: 102, y2: -12 },
  ];
  const activeCount = wp * bandageStrips.length;
  const seamX = -110 + wp * 205;

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(4)})`}>
      {/* Grounded altar shadow */}
      <ellipse cx={0} cy={118} rx={255} ry={26} fill="rgba(36, 23, 38, 0.28)" />

      {/* Warm Carved Sandstone Altar Base & Slab */}
      <ShadowEdgeRect x={-210} y={24} width={420} height={90} rx={8} fill="#C89352" baseWidth={4.5} />
      {/* Carved turquoise & gold frieze panels */}
      <rect x={-188} y={42} width={110} height={54} rx={5} fill="#B37D3E" {...variableInkStyle(3)} />
      <rect x={-55} y={42} width={110} height={54} rx={5} fill="#29989E" {...variableInkStyle(3)} />
      <rect x={78} y={42} width={110} height={54} rx={5} fill="#B37D3E" {...variableInkStyle(3)} />
      {/* Gold hieroglyph diamond emblem */}
      <polygon points="0,48 22,69 0,90 -22,69" fill="#F4BE49" {...variableInkStyle(2.8)} />
      {/* Top sandstone table lip */}
      <ShadowEdgeRect x={-232} y={-8} width={464} height={36} rx={8} fill="#E4BA7E" baseWidth={4.8} />
      <path d="M -222 0 L 220 0" stroke="#F6DDB0" strokeWidth={5} strokeLinecap="round" />

      {/* OSIRIS BODY lying supine (head on right +x, feet on left -x) */}
      <g transform={`translate(0, ${(-chestRise * 0.4).toFixed(1)})`}>
        {/* Draped white funeral shroud base */}
        <ShadowEdgePath
          d="M -178 -14 Q -188 -42 -152 -46 L 106 -52 Q 134 -50 134 -12 Z"
          fill="#E7DFCC"
          baseWidth={4.4}
        />

        {/* Green-skinned Osiris torso & crossed ceremonial forearms */}
        <ShadowEdgePath
          d="M -10 -52 L 108 -54 Q 126 -44 122 -14 L -12 -14 Z"
          fill="#5B9A6E"
          baseWidth={4.2}
        />
        <path d="M 10 -46 L 96 -46" stroke="#74B587" strokeWidth={6} strokeLinecap="round" />

        {/* Gold & turquoise broad collar over chest */}
        <ShadowEdgePath
          d="M 78 -56 Q 108 -36 86 -14 L 116 -14 Q 132 -36 108 -56 Z"
          fill="#F4BE49"
          baseWidth={3.6}
        />
        <path d="M 88 -48 Q 104 -34 94 -18" fill="none" stroke="#29989E" strokeWidth={6} strokeLinecap="round" />

        {/* Progressive animated linen bandage wraps */}
        {bandageStrips.map((strip, idx) => {
          const bandOpacity = clamp(activeCount - idx, 0, 1);
          if (bandOpacity <= 0.02) return null;
          return (
            <g key={`wrap-${idx}`} opacity={bandOpacity}>
              <path
                d={`M ${strip.x1} ${strip.y1} Q ${(strip.x1 + strip.x2) * 0.5 + 8} ${(strip.y1 + strip.y2) * 0.5} ${strip.x2} ${strip.y2}`}
                fill="none"
                stroke={WARM_INK}
                strokeWidth={18}
                strokeLinecap="round"
              />
              <path
                d={`M ${strip.x1} ${strip.y1} Q ${(strip.x1 + strip.x2) * 0.5 + 8} ${(strip.y1 + strip.y2) * 0.5} ${strip.x2} ${strip.y2}`}
                fill="none"
                stroke="#F7F2E7"
                strokeWidth={12}
                strokeLinecap="round"
              />
              <path
                d={`M ${strip.x1 + 2} ${strip.y1 + 2} Q ${(strip.x1 + strip.x2) * 0.5 + 8} ${(strip.y1 + strip.y2) * 0.5 + 2} ${strip.x2 + 2} ${strip.y2 + 2}`}
                fill="none"
                stroke="#D7CBB4"
                strokeWidth={3}
                strokeLinecap="round"
              />
            </g>
          );
        })}

        {/* Active golden magical restoration stitch spark */}
        {wp > 0.05 && wp < 0.98 ? (
          <g transform={`translate(${seamX.toFixed(1)}, -38)`} opacity={sparkPulse}>
            <circle cx={0} cy={0} r={18} fill="rgba(244, 190, 73, 0.35)" />
            <path d="M -12 0 L 12 0 M 0 -12 L 0 12" stroke="#FFF7E6" strokeWidth={3.5} strokeLinecap="round" />
          </g>
        ) : null}

        {/* Neck bridge */}
        <ShadowEdgeRect x={106} y={-44} width={28} height={28} rx={6} fill="#5B9A6E" baseWidth={3.8} />

        {/* Osiris Calm Face (looking upward in serene profile) */}
        <g transform="translate(148, -32)">
          {/* Sandstone headrest */}
          <ShadowEdgePath d="M -18 20 L 22 20 L 12 4 L -8 4 Z" fill="#C89352" baseWidth={3.5} />

          {/* Tall White Atef Crown + Gold Plumes (extending right) */}
          <ShadowEdgePath
            d="M 14 -24 C 46 -32 76 -26 98 -10 C 76 10 46 16 14 10 Z"
            fill="#F4EFE2"
            baseWidth={4.2}
          />
          <ShadowEdgePath
            d="M 18 -32 Q 56 -44 86 -26 Q 56 -22 18 -20 Z"
            fill="#F4BE49"
            baseWidth={3.2}
          />
          <ShadowEdgePath
            d="M 18 22 Q 56 34 86 16 Q 56 12 18 10 Z"
            fill="#F4BE49"
            baseWidth={3.2}
          />
          <circle cx={96} cy={-10} r={8.5} fill="#F4BE49" {...variableInkStyle(3)} />

          {/* Green Osiris Head */}
          <ShadowEdgePath
            d="M -22 -18 C -22 -34 10 -34 20 -18 L 24 10 Q 8 24 -16 18 Z"
            fill="#5B9A6E"
            baseWidth={4.2}
          />
          {/* Lit upper cheek */}
          <path d="M -16 -14 Q 0 -26 14 -14" fill="none" stroke="#74B587" strokeWidth={4.5} strokeLinecap="round" />

          {/* Braided royal beard */}
          <ShadowEdgePath d="M -24 4 L -48 16 L -40 24 L -16 14 Z" fill="#241726" baseWidth={3} />
          <path d="M -28 8 L -42 16" stroke="#F4BE49" strokeWidth={2.5} />

          {/* Peaceful closed eyelid + calm smile */}
          <path d="M -4 -8 Q 3 -14 10 -6" fill="none" stroke={WARM_INK} strokeWidth={3.4} strokeLinecap="round" />
          <path d="M -12 4 Q -8 8 -4 5" fill="none" stroke={WARM_INK} strokeWidth={3} strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
};

export interface SoulFigureRigProps {
  variant: "pharaoh" | "peasant";
  frame: number;
  mood?: "nervous" | "relieved";
  blinkSeed?: number;
  walkPhase?: number;
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
}

/**
 * Stylized cartoon Pharaoh or Peasant Soul figure with worried/relieved expressions,
 * staggered blinking, subtle idle/walk bob, and grounded floor shadow.
 */
export const SoulFigureRig: React.FC<SoulFigureRigProps> = ({
  variant,
  frame,
  mood = "nervous",
  blinkSeed = 23,
  walkPhase = 0,
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
}) => {
  const blinking = isBlinking(frame, blinkSeed);
  const bob = Math.sin(frame * 0.09 + blinkSeed) * 2.5;
  const shiverX = mood === "nervous" ? Math.sin(frame * 0.55 + blinkSeed) * 1.4 : 0;
  const sweatDropY = (frame * 1.35 + blinkSeed * 5) % 30;
  const sweatOpacity = mood === "nervous" ? clamp(1 - sweatDropY / 30, 0, 0.9) : 0;
  const stride = Math.sin(walkPhase) * 14;

  const isPharaoh = variant === "pharaoh";
  const skinBase = isPharaoh ? "#D69464" : "#C9855A";
  const skinLit = isPharaoh ? "#E6AA7B" : "#DA9A6F";
  const expression: BrowExpression = mood === "nervous" ? "worried" : "confident";
  const mouth = buildCartoonMouthSpec(expression, {
    cx: 8,
    cy: -105,
    width: 22,
    talkOpen: mood === "relieved" ? 0.35 : 0,
  });

  const gazeShift = mood === "nervous" ? Math.sin(frame * 0.11 + blinkSeed) * 2.5 : 1.5;

  return (
    <g
      transform={`translate(${(x + shiverX).toFixed(1)}, ${y.toFixed(1)}) scale(${(flipX ? -scale : scale).toFixed(4)}, ${scale.toFixed(4)})`}
    >
      {/* Grounded elliptical shadow */}
      <ellipse cx={0} cy={142} rx={58} ry={14} fill="rgba(36, 23, 38, 0.28)" />

      {/* Legs & Feet */}
      <g transform={`translate(${stride.toFixed(1)}, 0)`}>
        <ShadowEdgePath d="M -22 46 L -8 46 L -12 132 L -26 132 Z" fill={skinBase} baseWidth={3.6} />
        <ShadowEdgeEllipse cx={-16} cy={135} rx={14} ry={7} fill={isPharaoh ? "#F4BE49" : "#9E6A44"} baseWidth={3.2} />
      </g>
      <g transform={`translate(${(-stride).toFixed(1)}, 0)`}>
        <ShadowEdgePath d="M 8 46 L 22 46 L 26 132 L 12 132 Z" fill={skinBase} baseWidth={3.6} />
        <ShadowEdgeEllipse cx={20} cy={135} rx={14} ry={7} fill={isPharaoh ? "#F4BE49" : "#9E6A44"} baseWidth={3.2} />
      </g>

      {/* Torso / Tunic / Kilt */}
      <g transform={`translate(0, ${bob.toFixed(1)})`}>
        {isPharaoh ? (
          <g>
            {/* Pleated white kilt */}
            <ShadowEdgePath d="M -30 -8 L 30 -8 L 40 62 L -40 62 Z" fill="#F6F1E6" baseWidth={3.8} />
            {/* Chest */}
            <ShadowEdgePath d="M -36 -76 L 36 -76 L 28 -8 L -28 -8 Z" fill={skinBase} baseWidth={3.8} />
            {/* Gold & cobalt collar */}
            <ShadowEdgePath d="M -36 -78 Q 0 -64 36 -78 Q 28 -44 0 -42 Q -28 -44 -36 -78 Z" fill="#F4BE49" baseWidth={3.4} />
            <path d="M -26 -70 Q 0 -58 26 -70" fill="none" stroke="#1E4D8C" strokeWidth={5} strokeLinecap="round" />
            {/* Gold belt */}
            <ShadowEdgeRect x={-30} y={-14} width={60} height={14} rx={4} fill="#F4BE49" baseWidth={3.2} />
          </g>
        ) : (
          <g>
            {/* Peasant simple white tunic */}
            <ShadowEdgePath
              d="M -34 -74 L 34 -74 L 44 68 Q 0 76 -44 68 Z"
              fill="#F5F0E3"
              baseWidth={3.8}
            />
            <path d="M -24 -64 L -32 62" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
            <path d="M 18 -64 L 26 62" stroke="#DDD3BF" strokeWidth={4} strokeLinecap="round" />
            <ShadowEdgeRect x={-32} y={-10} width={64} height={10} rx={3} fill="#A3754C" baseWidth={2.8} />
          </g>
        )}

        {/* Arms */}
        {mood === "relieved" ? (
          <g>
            <InkedLimbPath d="M -34 -68 Q -58 -86 -66 -112" skinColor={skinBase} limbWidth={11} />
            <InkedLimbPath d="M 34 -68 Q 58 -86 66 -112" skinColor={skinBase} limbWidth={11} />
            <ShadowEdgeEllipse cx={-68} cy={-114} rx={9} ry={9} fill={skinLit} baseWidth={3} />
            <ShadowEdgeEllipse cx={68} cy={-114} rx={9} ry={9} fill={skinLit} baseWidth={3} />
          </g>
        ) : (
          <g>
            <InkedLimbPath d="M -34 -68 Q -44 -36 -26 -14" skinColor={skinBase} limbWidth={11} />
            <InkedLimbPath d="M 34 -68 Q 50 -40 34 -16" skinColor={skinBase} limbWidth={11} />
            <ShadowEdgeEllipse cx={-22} cy={-12} rx={9} ry={8} fill={skinLit} baseWidth={3} />
            <ShadowEdgeEllipse cx={32} cy={-14} rx={9} ry={8} fill={skinLit} baseWidth={3} />
          </g>
        )}

        {/* Shaded Neck Bridge */}
        <ShadowEdgeRect x={-12} y={-96} width={24} height={24} rx={5} fill={skinBase} baseWidth={3.2} />

        {/* Head & Headdress */}
        <g transform={mood === "nervous" && !isPharaoh ? "translate(4, 3) rotate(5, 0, -90)" : undefined}>
          {isPharaoh ? (
            /* Pharaoh Nemes striped headdress back flap */
            <g>
              <ShadowEdgePath
                d="M -38 -136 Q 0 -174 38 -136 L 46 -72 L 22 -74 L 22 -90 L -24 -90 L -24 -74 L -48 -72 Z"
                fill="#F4BE49"
                baseWidth={4}
              />
              {[-124, -108, -92].map((sy, i) => (
                <path
                  key={`nemes-${i}`}
                  d={`M -38 ${sy} Q 0 ${sy - 10} 38 ${sy}`}
                  fill="none"
                  stroke="#1E4D8C"
                  strokeWidth={6}
                />
              ))}
            </g>
          ) : null}

          {/* Head shape */}
          <ShadowEdgeEllipse cx={4} cy={-122} rx={28} ry={30} fill={skinBase} baseWidth={4} />
          {!isPharaoh ? (
            /* Peasant simple cropped dark hair cap */
            <ShadowEdgePath
              d="M -24 -124 C -24 -154 28 -156 32 -128 Q 10 -138 -24 -124 Z"
              fill="#3A2D28"
              baseWidth={3.4}
            />
          ) : (
            /* Gold Uraeus cobra crest */
            <path d="M 10 -152 Q 16 -166 24 -158 Q 20 -148 12 -146 Z" fill="#F4BE49" {...variableInkStyle(2.6)} />
          )}

          {/* Expressive blinking eyes */}
          {[
            { ex: -4, r: 8.5 },
            { ex: 18, r: 7.5 },
          ].map((e, i) => (
            <g key={`se-${i}`} transform={`translate(${e.ex}, -124)`}>
              {blinking ? (
                <path d="M -7 1 Q 0 6 7 1" fill="none" stroke={WARM_INK} strokeWidth={3.2} strokeLinecap="round" />
              ) : (
                <g>
                  <circle cx={0} cy={0} r={e.r} fill="#FFFDF7" {...variableInkStyle(2.6)} />
                  <circle cx={gazeShift} cy={0} r={4} fill={WARM_INK} />
                  <circle cx={gazeShift - 1.5} cy={-1.8} r={1.6} fill="#FFFFFF" />
                </g>
              )}
            </g>
          ))}

          {/* Tapered Wedge Brows */}
          <path
            d={buildWedgeBrowPath("left", expression, { cx: -5, cy: -136, width: 18, thickness: 5.2 })}
            fill={WARM_INK}
          />
          <path
            d={buildWedgeBrowPath("right", expression, { cx: 18, cy: -136, width: 16, thickness: 4.8 })}
            fill={WARM_INK}
          />

          {/* Mouth */}
          <path
            d={mouth.d}
            fill={mouth.fill}
            stroke={WARM_INK}
            strokeWidth={mouth.strokeOnly ? 3 : 2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {mouth.teethPath ? <path d={mouth.teethPath} fill="#FFFDF7" /> : null}

          {/* Nervous animated sweat drop for Pharaoh */}
          {isPharaoh && mood === "nervous" ? (
            <g transform={`translate(-18, ${(-136 + sweatDropY).toFixed(1)})`} opacity={sweatOpacity}>
              <path
                d="M 0 -8 Q 6 0 5 5 A 5 5 0 1 1 -5 5 Q -6 0 0 -8 Z"
                fill="#7DD3FC"
                {...variableInkStyle(2)}
              />
            </g>
          ) : null}
        </g>
      </g>
    </g>
  );
};

export const AMMIT_JAW_LOCAL_OFFSET = { x: -138, y: -34 } as const;

export interface AmmitMonsterRigProps {
  frame: number;
  jawOpen?: number;
  lungeOffsetX?: number;
  squashY?: number;
  stretchX?: number;
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
  blinkSeed?: number;
}

/**
 * Chunky, expressive flat-vector Ammit monster:
 * emerald-green snapping crocodile head + hinged lower jaw (`jawOpen`),
 * golden lion mane, purple-slate hippo body, lunging squash-and-stretch.
 */
export const AmmitMonsterRig: React.FC<AmmitMonsterRigProps> = ({
  frame,
  jawOpen,
  lungeOffsetX = 0,
  squashY = 1,
  stretchX = 1,
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  blinkSeed = 41,
}) => {
  const blinking = isBlinking(frame, blinkSeed);
  const resolvedJaw =
    jawOpen !== undefined ? clamp(jawOpen, 0, 1) : 0.35 + 0.35 * Math.abs(Math.sin(frame * 0.18));
  const upperSnoutTilt = resolvedJaw * 14;
  const lowerJawTilt = -resolvedJaw * 28;
  const breath = Math.sin(frame * 0.08) * 0.02;
  const tailWag = Math.sin(frame * 0.14) * 10;

  return (
    <g
      transform={`translate(${(x + lungeOffsetX).toFixed(1)}, ${y.toFixed(1)}) scale(${(flipX ? -scale * stretchX : scale * stretchX).toFixed(4)}, ${(scale * squashY).toFixed(4)})`}
    >
      {/* Large grounded shadow */}
      <ellipse cx={16} cy={138} rx={152} ry={26} fill="rgba(36, 23, 38, 0.36)" />

      {/* Stubby hippo tail */}
      <g transform={`rotate(${tailWag.toFixed(1)}, 126, 20)`}>
        <ShadowEdgePath d="M 122 14 Q 168 6 182 34 Q 160 44 126 30 Z" fill="#5F5470" baseWidth={4.2} />
      </g>

      {/* Back legs */}
      <ShadowEdgePath d="M 48 56 L 94 56 L 102 128 L 56 128 Z" fill="#463D55" baseWidth={4.4} />
      <ShadowEdgePath d="M -52 58 L -14 58 L -18 128 L -58 128 Z" fill="#463D55" baseWidth={4.4} />

      {/* Chunky Purple-Slate Hippo Body */}
      <g transform={`scale(${(1 + breath).toFixed(4)})`} style={{ transformOrigin: "10px 60px" }}>
        <ShadowEdgePath
          d="M -78 -36 C -66 -88 86 -94 126 -24 C 142 18 122 86 72 86 L -54 86 C -94 86 -96 14 -78 -36 Z"
          fill="#5F5470"
          baseWidth={5.2}
        />
        {/* Lit top ridge & underbelly shade */}
        <path
          d="M -52 -58 C 10 -78 86 -66 112 -22 Q 44 -48 -52 -32 Z"
          fill="#76698A"
          opacity={0.88}
        />
        <path
          d="M -66 56 Q 12 78 96 58 Q 62 84 -42 82 Z"
          fill="#463D55"
          opacity={0.78}
        />
      </g>

      {/* Foreground chunky clawed legs */}
      <ShadowEdgePath d="M 62 42 L 114 42 L 122 134 L 68 134 Z" fill="#5F5470" baseWidth={4.6} />
      <ShadowEdgePath d="M -68 44 L -20 44 L -26 134 L -76 134 Z" fill="#5F5470" baseWidth={4.6} />
      {/* Ivory claws */}
      {[-72, -54, -36, 74, 92, 110].map((cx, i) => (
        <polygon
          key={`claw-${i}`}
          points={`${cx},132 ${cx + 7},118 ${cx + 14},132`}
          fill="#FFF9EC"
          {...variableInkStyle(2.4)}
        />
      ))}

      {/* Golden Lion Mane (bold spiky cel collar separating hippo torso & croc head) */}
      <ShadowEdgePath
        d="M -64 -92 L -94 -106 L -80 -64 L -112 -46 L -84 -12 L -102 28 L -64 36 L -52 72 L -16 48 L 10 66 L 22 22 L 42 -12 L 16 -44 L 30 -88 L -14 -78 L -34 -116 Z"
        fill="#E8A838"
        baseWidth={4.8}
      />
      <path
        d="M -56 -80 L -78 -56 L -74 -16 L -48 22 L -16 32 L 8 -26 Z"
        fill="#F8C45C"
        opacity={0.7}
      />

      {/* Emerald-Green Snapping Crocodile Head (facing left toward tossed heart!) */}
      <g transform="translate(-72, -36)">
        {/* Dark crimson throat interior when jaw opens */}
        <path
          d={`M -112 ${(-6 - resolvedJaw * 18).toFixed(1)} L 12 -18 L 12 22 L -102 ${(12 + resolvedJaw * 28).toFixed(1)} Z`}
          fill="#6E182B"
          {...variableInkStyle(3.2)}
        />
        <path
          d={`M -72 ${(10 + resolvedJaw * 14).toFixed(1)} Q -32 ${(2 + resolvedJaw * 6).toFixed(1)} 0 10 L -10 22 L -66 ${(18 + resolvedJaw * 18).toFixed(1)} Z`}
          fill="#E0526B"
        />

        {/* Hinged Lower Crocodile Jaw + Sharp Lower Teeth */}
        <g transform={`rotate(${lowerJawTilt.toFixed(2)}, 8, 10)`}>
          {[-108, -84, -60, -36].map((tx, i) => (
            <polygon
              key={`lt-${i}`}
              points={`${tx},2 ${tx + 9},-16 ${tx + 18},2`}
              fill="#FFF9EC"
              {...variableInkStyle(2.4)}
            />
          ))}
          <ShadowEdgePath
            d="M -126 4 Q -62 2 18 0 L 14 26 Q -58 34 -120 20 Z"
            fill="#1F663E"
            baseWidth={4.4}
          />
          <path d="M -114 14 Q -52 22 8 18" stroke="#2E8B57" strokeWidth={5} strokeLinecap="round" />
        </g>

        {/* Upper Crocodile Snout + Sharp Upper Teeth + Predator Eye */}
        <g transform={`rotate(${upperSnoutTilt.toFixed(2)}, 8, -10)`}>
          {[-114, -90, -66, -42].map((tx, i) => (
            <polygon
              key={`ut-${i}`}
              points={`${tx},-4 ${tx + 9},16 ${tx + 18},-4`}
              fill="#FFF9EC"
              {...variableInkStyle(2.4)}
            />
          ))}
          <ShadowEdgePath
            d="M -128 -12 C -128 -28 -106 -34 -90 -24 L -38 -36 C -24 -56 12 -58 26 -30 L 22 2 L -126 -2 Z"
            fill="#2E8B57"
            baseWidth={4.6}
          />
          {/* Lit upper snout ridge */}
          <path
            d="M -118 -18 Q -64 -26 -28 -32 Q -6 -48 14 -34"
            fill="none"
            stroke="#3FAE6F"
            strokeWidth={6}
            strokeLinecap="round"
          />

          {/* Bright yellow predator eye + fierce stern wedge brow */}
          <g transform="translate(-14, -30)">
            {blinking ? (
              <path d="M -12 0 L 12 0" stroke={WARM_INK} strokeWidth={4} strokeLinecap="round" />
            ) : (
              <g>
                <ellipse cx={0} cy={0} rx={14} ry={13} fill="#FDE047" {...variableInkStyle(3.2)} />
                <ellipse cx={-3} cy={0} rx={3.5} ry={9.5} fill={WARM_INK} />
                <circle cx={-6} cy={-4} r={2.8} fill="#FFFFFF" />
              </g>
            )}
            <path
              d={buildWedgeBrowPath("right", "stern", { cx: 0, cy: -14, width: 30, thickness: 8 })}
              fill="#184C2E"
              {...variableInkStyle(2.4)}
            />
          </g>
        </g>
      </g>
    </g>
  );
};

export interface BribingGodRigProps {
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  blinkSeed?: number;
}

/**
 * Tiny frantic golden-crowned deity in background left waving an overflowing
 * chest spilling bouncing coins, rubies, and emeralds while Anubis ignores him.
 */
export const BribingGodRig: React.FC<BribingGodRigProps> = ({
  frame,
  x = 0,
  y = 0,
  scale = 1,
  blinkSeed = 59,
}) => {
  const blinking = isBlinking(frame, blinkSeed);
  const hopY = -Math.abs(Math.sin(frame * 0.24)) * 14;
  const chestShakeDeg = Math.sin(frame * 0.42) * 8;
  const armWaveDeg = Math.sin(frame * 0.34) * 14;

  const mouth = buildCartoonMouthSpec("worried", {
    cx: 6,
    cy: -78,
    width: 22,
    talkOpen: 0.45 + 0.35 * Math.abs(Math.sin(frame * 0.28)),
  });

  const gems = [
    { x: -16, phase: 0, color: "#FFD166", kind: "coin" },
    { x: 10, phase: 1.4, color: "#E63946", kind: "gem" },
    { x: 28, phase: 2.8, color: "#10B981", kind: "gem" },
    { x: -34, phase: 4.1, color: "#FFD166", kind: "coin" },
  ];

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(4)})`}>
      <ellipse cx={0} cy={92} rx={58} ry={13} fill="rgba(36, 23, 38, 0.25)" />

      <g transform={`translate(0, ${hopY.toFixed(1)})`}>
        {/* Little sandaled feet & turquoise kilt */}
        <ShadowEdgePath d="M -20 40 L -8 40 L -10 84 L -24 84 Z" fill="#C98256" baseWidth={3} />
        <ShadowEdgePath d="M 8 40 L 20 40 L 24 84 L 10 84 Z" fill="#C98256" baseWidth={3} />
        <ShadowEdgePath d="M -26 -2 L 26 -2 L 32 48 L -32 48 Z" fill="#29989E" baseWidth={3.4} />
        <ShadowEdgePath d="M -28 -58 L 28 -58 L 24 -2 L -24 -2 Z" fill="#C98256" baseWidth={3.4} />
        <ShadowEdgeRect x={-26} y={-8} width={52} height={12} rx={3} fill="#F4BE49" baseWidth={2.8} />

        {/* Head & Golden Sun-Disk Crown */}
        <ShadowEdgeRect x={-10} y={-74} width={20} height={18} rx={4} fill="#C98256" baseWidth={2.8} />
        <ShadowEdgeEllipse cx={2} cy={-96} rx={24} ry={24} fill="#C98256" baseWidth={3.6} />

        {/* Crown horns + golden solar disk */}
        <path
          d="M -24 -116 Q -18 -144 -6 -136 Q 2 -124 10 -136 Q 22 -144 28 -116"
          fill="none"
          stroke="#F4BE49"
          strokeWidth={5.5}
          strokeLinecap="round"
        />
        <ShadowEdgeEllipse cx={2} cy={-126} rx={12} ry={12} fill="#F4BE49" baseWidth={3} />

        {/* Pleading wide eyes & mouth */}
        {([-6, 14] as const).map((ex, i) => (
          <g key={`bg-eye-${i}`} transform={`translate(${ex}, -98)`}>
            {blinking ? (
              <path d="M -6 0 L 6 0" stroke={WARM_INK} strokeWidth={3} strokeLinecap="round" />
            ) : (
              <g>
                <circle cx={0} cy={0} r={7.5} fill="#FFFDF7" {...variableInkStyle(2.4)} />
                <circle cx={2} cy={0} r={3.5} fill={WARM_INK} />
                <circle cx={1} cy={-1.5} r={1.4} fill="#FFFFFF" />
              </g>
            )}
          </g>
        ))}
        <path
          d={buildWedgeBrowPath("left", "worried", { cx: -6, cy: -109, width: 16, thickness: 4.5 })}
          fill={WARM_INK}
        />
        <path
          d={buildWedgeBrowPath("right", "worried", { cx: 14, cy: -109, width: 14, thickness: 4.5 })}
          fill={WARM_INK}
        />
        <path
          d={mouth.d}
          fill={mouth.fill}
          stroke={WARM_INK}
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Frantic raised arms holding overflowing chest */}
        <g transform={`rotate(${armWaveDeg.toFixed(1)}, 0, -44)`}>
          <InkedLimbPath d="M -24 -48 Q -48 -30 -36 -8" skinColor="#C98256" limbWidth={9.5} />
          <InkedLimbPath d="M 24 -48 Q 52 -32 46 -8" skinColor="#C98256" limbWidth={9.5} />

          {/* Overflowing wooden & gold treasure chest */}
          <g transform={`translate(24, -18) rotate(${chestShakeDeg.toFixed(1)})`}>
            {/* Bouncing coins & gems */}
            {gems.map((g, idx) => {
              const bounce = Math.abs(Math.sin(frame * 0.25 + g.phase)) * 32;
              return g.kind === "coin" ? (
                <circle
                  key={`gem-${idx}`}
                  cx={g.x}
                  cy={-24 - bounce}
                  r={7}
                  fill={g.color}
                  {...variableInkStyle(2.2)}
                />
              ) : (
                <polygon
                  key={`gem-${idx}`}
                  points={`${g.x},${-32 - bounce} ${g.x + 8},${-24 - bounce} ${g.x},${-16 - bounce} ${g.x - 8},${-24 - bounce}`}
                  fill={g.color}
                  {...variableInkStyle(2.2)}
                />
              );
            })}
            {/* Pile of gold inside chest */}
            <ellipse cx={0} cy={-14} rx={36} ry={14} fill="#FFD166" {...variableInkStyle(2.8)} />
            {/* Chest body */}
            <ShadowEdgeRect x={-42} y={-14} width={84} height={46} rx={6} fill="#7C4A26" baseWidth={3.6} />
            <ShadowEdgeRect x={-44} y={-16} width={88} height={11} rx={3} fill="#F4BE49" baseWidth={2.8} />
            <rect x={-10} y={-10} width={20} height={18} rx={3} fill="#F4BE49" {...variableInkStyle(2.4)} />
          </g>
        </g>
      </g>
    </g>
  );
};
