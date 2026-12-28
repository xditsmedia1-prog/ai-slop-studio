import React, { useEffect, useId, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { loadStudioFonts } from "../../theme/palettes";
import { PaperGrainOverlay } from "./PaperCraftPrimitives";
import { BurgerGodDoomRig } from "./SecretWarsLongCastRigs";
import {
  DoomGauntletSkullClasp,
  ThanosAshArmorCollapseProp,
  ThanosFullSkeletonProp,
} from "./SecretWarsThanosScenes";
import { resolveActingState } from "./puppetActing";

/* ============================================================================
 * SecretWarsThanosThumb.tsx — Pure-code SVG 9:16 Cover (ZERO WATERMARK!)
 * "ONE SHOT." — Towering God Emperor Doom hoisting Thanos's full sculpted
 * skeleton over crimson-obsidian & golden rim haze (Secret Wars #8 canon).
 * - Universal IG/YT safe headroom: headline top >= y=460, heroes inside [240..1680]
 * - Zero <Img>, zero Math.random(), zero CSS @keyframes, zero backdropFilter
 * ============================================================================ */

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

const DOOM_COVER_ACTING = resolveActingState(
  14,
  [
    {
      atFrame: 0,
      expression: "stern",
      torsoLeanDeg: -1.5,
      gesture: "propGrip",
      transitionFrames: 4,
    },
  ],
  88
);

const EMBER_SPECKS: ReadonlyArray<{ x: number; y: number; r: number; o: number; gold: boolean }> = [
  { x: 145, y: 1210, r: 7, o: 0.78, gold: true },
  { x: 205, y: 980, r: 5, o: 0.65, gold: true },
  { x: 895, y: 1090, r: 8, o: 0.8, gold: true },
  { x: 940, y: 1290, r: 5, o: 0.58, gold: false },
  { x: 830, y: 1420, r: 6, o: 0.72, gold: true },
  { x: 185, y: 1510, r: 6, o: 0.6, gold: false },
  { x: 475, y: 890, r: 5, o: 0.74, gold: true },
  { x: 760, y: 940, r: 4, o: 0.62, gold: true },
  { x: 905, y: 1560, r: 7, o: 0.76, gold: true },
  { x: 295, y: 1640, r: 5, o: 0.55, gold: false },
];

export const SecretWarsThanosCoverVertical: React.FC = () => {
  const uid = sanitizeSvgId(useId());
  const bgId = `thcov-bg-${uid}`;
  const haloId = `thcov-hl-${uid}`;
  const smokeId = `thcov-smk-${uid}`;
  const goldTextId = `thcov-gt-${uid}`;
  const [fontHandle] = useState(() => delayRender("Load SecretWarsThanosCoverVertical fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#160A15", overflow: "hidden" }}>
      <svg
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        <defs>
          <linearGradient id={bgId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1D0B18" />
            <stop offset="48%" stopColor="#3B1222" />
            <stop offset="100%" stopColor="#140914" />
          </linearGradient>
          <radialGradient id={haloId} cx="52%" cy="54%" r="54%">
            <stop offset="0%" stopColor="#F6C84C" stopOpacity={0.62} />
            <stop offset="40%" stopColor="#C8462B" stopOpacity={0.34} />
            <stop offset="100%" stopColor="#1D0B18" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={smokeId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#120714" stopOpacity={0.9} />
            <stop offset="65%" stopColor="#261124" stopOpacity={0.44} />
            <stop offset="100%" stopColor="#261124" stopOpacity={0} />
          </radialGradient>
          <linearGradient id={goldTextId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF08A" />
            <stop offset="58%" stopColor="#F6C84C" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>

        {/* Deep mythic crimson-obsidian paper backdrop */}
        <rect x={0} y={0} width={1080} height={1920} fill={`url(#${bgId})`} />

        {/* Subtle matte golden sunburst rays radiating behind Doom & skeleton */}
        <g opacity={0.16} fill="#F6C84C">
          {Array.from({ length: 12 }).map((_, i) => {
            const ang = -Math.PI + i * 0.52;
            const x1 = 540 + Math.cos(ang) * 1650;
            const y1 = 1090 + Math.sin(ang) * 1650;
            const x2 = 540 + Math.cos(ang + 0.14) * 1650;
            const y2 = 1090 + Math.sin(ang + 0.14) * 1650;
            return (
              <polygon
                key={`ray-${i}`}
                points={`540,1090 ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`}
              />
            );
          })}
        </g>

        {/* Backlight rim aura */}
        <ellipse cx={540} cy={1120} rx={520} ry={580} fill={`url(#${haloId})`} />

        {/* Ground crimson-obsidian smoke haze */}
        <ellipse cx={540} cy={1660} rx={560} ry={175} fill={`url(#${smokeId})`} />

        {/* Collapsing gold-and-cobalt ash armor beside Doom */}
        <ThanosAshArmorCollapseProp
          x={775}
          y={1628}
          scale={1.12}
          frame={28}
          collapseProgress={0.86}
        />

        {/* Monumental God Emperor Doom hoisting Thanos's full sculpted skeleton */}
        <BurgerGodDoomRig
          x={348}
          y={1232}
          scale={1.38}
          frame={14}
          acting={DOOM_COVER_ACTING}
          leftGesture="openExplain"
          rightGesture="propGrip"
          rightTarget={{ x: 184, y: -154 }}
          visorGlow
          showShadow={false}
        />
        <ThanosFullSkeletonProp x={608} y={1028} scale={1.3} frame={14} />
        <DoomGauntletSkullClasp x={602} y={1016} scale={1.32} />

        {/* Crisp deterministic gold/ember cardstock specks */}
        <g pointerEvents="none">
          {EMBER_SPECKS.map((s, i) => (
            <circle
              key={`emb-${i}`}
              cx={s.x}
              cy={s.y}
              r={s.r}
              fill={s.gold ? "#F6C84C" : "#D95338"}
              opacity={s.o}
            />
          ))}
        </g>

        {/* Bold stacked sticker headline (universal IG 3:4 safe headroom: top >= y=460) */}
        <g transform="translate(540, 608) rotate(-2.5)">
          {/* Solid offset shadow layer for thumbnail punch at 320px */}
          <text
            x={10}
            y={-44}
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="ArchivoBlack, 'Archivo Black', sans-serif"
            fontSize={184}
            fontWeight={900}
            fill="#120814"
            opacity={0.72}
            letterSpacing="0.03em"
          >
            ONE
          </text>
          <text
            x={10}
            y={114}
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="ArchivoBlack, 'Archivo Black', sans-serif"
            fontSize={192}
            fontWeight={900}
            fill="#120814"
            opacity={0.72}
            letterSpacing="0.02em"
          >
            SHOT.
          </text>

          <text
            x={0}
            y={-54}
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="ArchivoBlack, 'Archivo Black', sans-serif"
            fontSize={184}
            fontWeight={900}
            fill="#FAF6EE"
            stroke="#18121E"
            strokeWidth={28}
            paintOrder="stroke fill"
            letterSpacing="0.03em"
          >
            ONE
          </text>
          <text
            x={0}
            y={104}
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="ArchivoBlack, 'Archivo Black', sans-serif"
            fontSize={192}
            fontWeight={900}
            fill={`url(#${goldTextId})`}
            stroke="#18121E"
            strokeWidth={30}
            paintOrder="stroke fill"
            letterSpacing="0.02em"
          >
            SHOT.
          </text>
        </g>
      </svg>

      <PaperGrainOverlay
        width={1080}
        height={1920}
        grainOpacity={0.16}
        fiberOpacity={0.11}
        vignetteOpacity={0.28}
        vignetteColor="#120714"
        mode="html"
        zIndex={24}
      />
    </AbsoluteFill>
  );
};
