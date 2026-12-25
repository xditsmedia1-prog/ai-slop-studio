import React, { useEffect, useId, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { loadStudioFonts } from "../../theme/palettes";
import { PaperGrainOverlay } from "./PaperCraftPrimitives";
import {
  BurgerGodDoomRig,
  FoilBurgerProp,
} from "./SecretWarsBurgerRigs";
import { resolveActingState } from "./puppetActing";
import { WARM_INK } from "./puppetCraft";

/* ============================================================================
 * SecretWarsBurgerThumb.tsx — Pure-code SVG Covers (ZERO WATERMARK!)
 * 1. SecretWarsBurgerCoverVertical (1080x1920): "WAIT WHAT?!" diagonal split
 *    cobalt/gold sunburst, y >= 460 universal cover headroom, IG 3:4 safe crop
 * 2. SecretWarsBurgerThumb (1920x1080): Clean 16:9 variant readable at 320x180,
 *    bottom-right duration corner (x >= 1620, y >= 900) uncluttered.
 * Zero <Img>, zero Math.random(), zero CSS @keyframes, zero backdropFilter.
 * ============================================================================ */

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

const SHOCKED_COVER_ACTING = resolveActingState(
  16,
  [{ atFrame: 0, expression: "shocked", torsoLeanDeg: -3, sweatDrop: true, gesture: "dramaticStop", transitionFrames: 4 }],
  77
);

export const SecretWarsBurgerCoverVertical: React.FC = () => {
  const uid = sanitizeSvgId(useId());
  const goldId = `bcov-g-${uid}`;
  const rayClipId = `bcov-rc-${uid}`;
  const [fontHandle] = useState(() => delayRender("Load SecretWarsBurgerCoverVertical fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1E3A5F", overflow: "hidden" }}>
      <svg
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        <defs>
          <radialGradient id={goldId} cx="68%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="56%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </radialGradient>
          <clipPath id={rayClipId}>
            <polygon points="0,0 1080,0 1080,1080 0,1440" />
          </clipPath>
        </defs>

        {/* Diagonal split-contrast cobalt vs golden sunburst (matte paper aesthetic) */}
        <rect x={0} y={0} width={1080} height={1920} fill="#1E3A5F" />
        <polygon points="0,0 1080,0 1080,1080 0,1440" fill={`url(#${goldId})`} />

        {/* Subtle matte sunburst rays strictly clipped to the top golden diagonal half */}
        <g opacity={0.28} fill="#FFF7D6" clipPath={`url(#${rayClipId})`}>
          {Array.from({ length: 14 }).map((_, i) => {
            const ang = -Math.PI + i * 0.24;
            const x1 = 540 + Math.cos(ang) * 1600;
            const y1 = 980 + Math.sin(ang) * 1600;
            const x2 = 540 + Math.cos(ang + 0.11) * 1600;
            const y2 = 980 + Math.sin(ang + 0.11) * 1600;
            return <polygon key={`ray-${i}`} points={`540,980 ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`} />;
          })}
        </g>

        {/* Thick diagonal warm-ink comic split divider */}
        <line x1={0} y1={1440} x2={1080} y2={1080} stroke={WARM_INK} strokeWidth={12} />

        {/* Bold stacked sticker headline lifted ~32px so Doom's crown clears the bottom W stroke cleanly */}
        <g transform="translate(540, 566) rotate(-3)">
          <text
            x={0}
            y={-58}
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="ArchivoBlack, 'Archivo Black', sans-serif"
            fontSize={192}
            fontWeight={900}
            fill="#FFFFFF"
            stroke="#18121E"
            strokeWidth={28}
            paintOrder="stroke fill"
            letterSpacing="0.02em"
          >
            WAIT
          </text>
          <text
            x={0}
            y={124}
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="ArchivoBlack, 'Archivo Black', sans-serif"
            fontSize={188}
            fontWeight={900}
            fill="#EF4444"
            stroke="#18121E"
            strokeWidth={30}
            paintOrder="stroke fill"
            letterSpacing="0.01em"
          >
            WHAT?!
          </text>
        </g>

        {/* Center eye-zone God Emperor Doom shocked holding giant foil-wrapped burger (IG 3:4 safe crop y=240..1680) */}
        <BurgerGodDoomRig
          x={520}
          y={1315}
          scale={1.82}
          frame={12}
          acting={SHOCKED_COVER_ACTING}
          leftGesture="dramaticStop"
          rightGesture="dramaticStop"
          leftTarget={{ x: -124, y: -56 }}
          rightTarget={{ x: 124, y: -56 }}
          showShadow={false}
        />
        <FoilBurgerProp x={540} y={1380} scale={1.96} rotationDeg={-7} frame={12} glowIntensity={1.25} />
      </svg>

      <PaperGrainOverlay
        width={1080}
        height={1920}
        grainOpacity={0.16}
        fiberOpacity={0.11}
        vignetteOpacity={0.22}
        mode="html"
        zIndex={24}
      />
    </AbsoluteFill>
  );
};

export const SecretWarsBurgerThumb: React.FC = () => {
  const uid = sanitizeSvgId(useId());
  const bgId = `bth-bg-${uid}`;
  const [fontHandle] = useState(() => delayRender("Load SecretWarsBurgerThumb fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1E2846", overflow: "hidden" }}>
      <svg
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        <defs>
          <linearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1E2846" />
            <stop offset="62%" stopColor="#3B517A" />
            <stop offset="100%" stopColor="#1E2846" />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={1920} height={1080} fill={`url(#${bgId})`} />

        {/* Subtle matte golden sunburst behind burger (left-center) */}
        <polygon points="0,0 1120,0 780,1080 0,1080" fill="#F59E0B" opacity={0.18} />
        <line x1={1120} y1={0} x2={780} y2={1080} stroke="#52E5A8" strokeWidth={10} opacity={0.85} />

        {/* Clean stacked 2-word headline left-upper quadrant (zero duplication with title) */}
        <g transform="translate(115, 290)">
          <text
            x={0}
            y={0}
            textAnchor="start"
            dominantBaseline="middle"
            fontFamily="ArchivoBlack, 'Archivo Black', sans-serif"
            fontSize={192}
            fontWeight={900}
            fill="#FFFFFF"
            stroke="#18121E"
            strokeWidth={28}
            paintOrder="stroke fill"
          >
            WAIT
          </text>
          <text
            x={0}
            y={184}
            textAnchor="start"
            dominantBaseline="middle"
            fontFamily="ArchivoBlack, 'Archivo Black', sans-serif"
            fontSize={198}
            fontWeight={900}
            fill="#FDE047"
            stroke="#18121E"
            strokeWidth={28}
            paintOrder="stroke fill"
          >
            WHAT?!
          </text>
        </g>

        {/* Giant glowing foil burger on lower-left clear of headline */}
        <FoilBurgerProp x={450} y={760} scale={1.9} rotationDeg={-10} frame={12} glowIntensity={1.2} />

        {/* Right-third shocked God Emperor Doom (bottom-right x>=1620, y>=900 stays uncluttered dark!) */}
        <BurgerGodDoomRig
          x={1340}
          y={760}
          scale={1.88}
          frame={12}
          acting={SHOCKED_COVER_ACTING}
          leftGesture="dramaticStop"
          rightGesture="dramaticStop"
          leftTarget={{ x: -132, y: -52 }}
          rightTarget={{ x: 132, y: -52 }}
          showShadow={false}
        />
      </svg>

      <PaperGrainOverlay
        width={1920}
        height={1080}
        grainOpacity={0.16}
        fiberOpacity={0.1}
        vignetteOpacity={0.24}
        mode="html"
        zIndex={24}
      />
    </AbsoluteFill>
  );
};
