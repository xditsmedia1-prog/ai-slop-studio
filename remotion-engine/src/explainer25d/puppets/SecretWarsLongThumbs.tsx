import React, { useEffect, useId, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { loadStudioFonts } from "../../theme/palettes";
import { PaperGrainOverlay } from "./PaperCraftPrimitives";
import {
  BurgerGodDoomRig,
  FoilBurgerProp,
  ReedRichardsRig,
} from "./SecretWarsLongCastRigs";
import { resolveActingState } from "./puppetActing";
import { WARM_INK } from "./puppetCraft";

/* ============================================================================
 * SecretWarsLongThumbs.tsx — Pure-code SVG 16:9 A/B Thumbnail Fallbacks
 * Exact palette & zero-duplication copy from script/secret_wars_rover_2026/thumbnail_briefs.md:
 *   - SecretWarsLongThumbA: "STOLEN THRONE" (#FFFFFF / #FDE047, Doom on marble throne)
 *   - SecretWarsLongThumbB: "ONE MISTAKE"   (#FFFFFF / #F97316, glowing amber burger crack)
 *   - SecretWarsLongThumbC: "NOT HIS"       (#FFFFFF / #EF4444, Doom vs Reed tight split)
 * Zero watermarks, uncluttered bottom-right (x >= 1620, y >= 900) duration badge corner.
 * (Nano Banana gemini-nano-banana-3 returned HTTP 503 capacity error during build pass;
 *  these vector thumbnails render razor-crisp at 1920x1080 & 320x180 immediately.)
 * ============================================================================ */

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

const DOOM_COLD_ACTING = resolveActingState(
  12,
  [{ atFrame: 0, expression: "smug", torsoLeanDeg: -2, gesture: "openExplain", transitionFrames: 4 }],
  31
);
const DOOM_GLARE_ACTING = resolveActingState(
  12,
  [{ atFrame: 0, expression: "shocked", torsoLeanDeg: 3, gesture: "dramaticStop", transitionFrames: 4 }],
  33
);
const REED_FIERCE_ACTING = resolveActingState(
  12,
  [{ atFrame: 0, expression: "stern", torsoLeanDeg: -4, gesture: "dramaticStop", transitionFrames: 4 }],
  35
);

const ThroneBackdrop: React.FC<{ bgId: string; glowId: string }> = ({ bgId, glowId }) => (
  <>
    <defs>
      <linearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#1E2846" />
        <stop offset="60%" stopColor="#354A75" />
        <stop offset="100%" stopColor="#151C33" />
      </linearGradient>
      <radialGradient id={glowId} cx="72%" cy="48%" r="44%">
        <stop offset="0%" stopColor="#10B981" stopOpacity={0.44} />
        <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect x={0} y={0} width={1920} height={1080} fill={`url(#${bgId})`} />
    <rect x={0} y={0} width={1920} height={1080} fill={`url(#${glowId})`} />
    {/* Subtle fractured patchwork sky cracks behind throne */}
    <g stroke="#7C9BB5" strokeWidth={4} opacity={0.35} fill="none">
      <path d="M 1020 0 L 1110 240 L 1060 480 L 1180 760 L 1140 1080" />
      <path d="M 1520 0 L 1470 280 L 1580 510 L 1500 790" />
    </g>
    {/* Regal wide cracked marble throne with stepped base, armrests & finials */}
    <g transform="translate(1320, 665)">
      <rect x={-350} y={285} width={700} height={140} rx={10} fill="#CFC8B8" stroke={WARM_INK} strokeWidth={8} />
      <rect x={-310} y={225} width={620} height={68} rx={10} fill="#DDD7C8" stroke={WARM_INK} strokeWidth={8} />
      {/* High stepped throne backrest */}
      <polygon points="-255,-455 -170,-545 0,-575 170,-545 255,-455 245,140 -245,140" fill="#E6E1D4" stroke={WARM_INK} strokeWidth={8} strokeLinejoin="round" />
      <polygon points="-195,-415 0,-490 195,-415 188,125 -188,125" fill="#F2EDE0" stroke={WARM_INK} strokeWidth={5} strokeLinejoin="round" />
      {/* Emerald gold backrest medallion trim */}
      <polygon points="0,-455 26,-405 0,-355 -26,-405" fill="#10B981" stroke={WARM_INK} strokeWidth={5} />
      {/* Sculpted carved armrests */}
      <rect x={-315} y={-20} width={96} height={265} rx={14} fill="#DBD4C3" stroke={WARM_INK} strokeWidth={8} />
      <rect x={219} y={-20} width={96} height={265} rx={14} fill="#DBD4C3" stroke={WARM_INK} strokeWidth={8} />
      <rect x={-330} y={-40} width={120} height={44} rx={12} fill="#EFEAD9" stroke={WARM_INK} strokeWidth={8} />
      <rect x={210} y={-40} width={120} height={44} rx={12} fill="#EFEAD9" stroke={WARM_INK} strokeWidth={8} />
      {/* Seat slab */}
      <rect x={-230} y={88} width={460} height={150} rx={10} fill="#CFC8B8" stroke={WARM_INK} strokeWidth={8} />
      {/* Finial crown pillars */}
      <rect x={-282} y={-500} width={54} height={60} rx={10} fill="#F2EDE0" stroke={WARM_INK} strokeWidth={7} />
      <rect x={228} y={-500} width={54} height={60} rx={10} fill="#F2EDE0" stroke={WARM_INK} strokeWidth={7} />
      <circle cx={-255} cy={-516} r={24} fill="#FDE047" stroke={WARM_INK} strokeWidth={7} />
      <circle cx={255} cy={-516} r={24} fill="#FDE047" stroke={WARM_INK} strokeWidth={7} />
      {/* Diagonal throne fracture crack */}
      <path d="M -98 -505 L -62 -335 L -126 -195 L -88 -50" stroke={WARM_INK} strokeWidth={6} fill="none" strokeLinejoin="round" />
    </g>
  </>
);

export const SecretWarsLongThumbA: React.FC = () => {
  const uid = sanitizeSvgId(useId());
  const [fontHandle] = useState(() => delayRender("Load ThumbA fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1E2846", overflow: "hidden" }}>
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <ThroneBackdrop bgId={`ta-bg-${uid}`} glowId={`ta-gl-${uid}`} />
        <BurgerGodDoomRig x={1320} y={760} scale={1.92} frame={12} acting={DOOM_COLD_ACTING} showShadow={false} />
        {/* Crisp left-third stacked vector typography */}
        <g transform="translate(105, 345)">
          <text x={0} y={0} fontFamily="ArchivoBlack, 'Archivo Black', sans-serif" fontSize={188} fontWeight={900} fill="#FFFFFF" stroke="#18121E" strokeWidth={28} paintOrder="stroke fill">
            STOLEN
          </text>
          <text x={0} y={195} fontFamily="ArchivoBlack, 'Archivo Black', sans-serif" fontSize={192} fontWeight={900} fill="#FDE047" stroke="#18121E" strokeWidth={30} paintOrder="stroke fill">
            THRONE
          </text>
        </g>
        {/* Red curved marker arrow aiming strictly at crown (never face/eyes) */}
        <path d="M 760 390 Q 950 175 1170 222" fill="none" stroke="#EF4444" strokeWidth={18} strokeLinecap="round" />
        <polygon points="1152,182 1208,224 1144,262" fill="#EF4444" stroke="#18121E" strokeWidth={6} />
      </svg>
      <PaperGrainOverlay width={1920} height={1080} grainOpacity={0.14} fiberOpacity={0.09} frame={12} vignetteOpacity={0.2} mode="html" zIndex={20} />
    </AbsoluteFill>
  );
};

export const SecretWarsLongThumbB: React.FC = () => {
  const uid = sanitizeSvgId(useId());
  const [fontHandle] = useState(() => delayRender("Load ThumbB fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1E2846", overflow: "hidden" }}>
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <ThroneBackdrop bgId={`tb-bg-${uid}`} glowId={`tb-gl-${uid}`} />
        {/* Softened amber cellar spotlight cone framing lower-left glowing burger */}
        <polygon points="260,0 720,0 890,1080 110,1080" fill="#F59E0B" opacity={0.16} />
        <BurgerGodDoomRig x={1320} y={760} scale={1.92} frame={12} acting={DOOM_COLD_ACTING} showShadow={false} />
        <FoilBurgerProp x={490} y={770} scale={2.1} rotationDeg={-8} frame={12} glowIntensity={1.25} />
        <g transform="translate(105, 250)">
          <text x={0} y={0} fontFamily="ArchivoBlack, 'Archivo Black', sans-serif" fontSize={188} fontWeight={900} fill="#FFFFFF" stroke="#18121E" strokeWidth={28} paintOrder="stroke fill">
            ONE
          </text>
          <text x={0} y={185} fontFamily="ArchivoBlack, 'Archivo Black', sans-serif" fontSize={178} fontWeight={900} fill="#F97316" stroke="#18121E" strokeWidth={28} paintOrder="stroke fill">
            MISTAKE
          </text>
        </g>
      </svg>
      <PaperGrainOverlay width={1920} height={1080} grainOpacity={0.14} fiberOpacity={0.09} frame={12} vignetteOpacity={0.2} mode="html" zIndex={20} />
    </AbsoluteFill>
  );
};

export const SecretWarsLongThumbC: React.FC = () => {
  const uid = sanitizeSvgId(useId());
  const bgL = `tc-l-${uid}`;
  const bgR = `tc-r-${uid}`;
  const [fontHandle] = useState(() => delayRender("Load ThumbC fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1F2937", overflow: "hidden" }}>
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <defs>
          <linearGradient id={bgL} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0E3B33" />
            <stop offset="100%" stopColor="#1F2937" />
          </linearGradient>
          <linearGradient id={bgR} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1F2937" />
            <stop offset="100%" stopColor="#7C2D12" />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={960} height={1080} fill={`url(#${bgL})`} />
        <rect x={960} y={0} width={960} height={1080} fill={`url(#${bgR})`} />
        {/* Doom left vs Reed right */}
        <BurgerGodDoomRig x={480} y={840} scale={2.05} frame={12} acting={DOOM_GLARE_ACTING} showShadow={false} />
        <ReedRichardsRig x={1440} y={840} scale={2.08} frame={12} acting={REED_FIERCE_ACTING} sad={false} determined leftGesture="dramaticStop" rightGesture="dramaticStop" />
        {/* Jagged emerald center fracture tear */}
        <path d="M 960 0 L 920 210 L 1005 420 L 925 650 L 995 860 L 960 1080" fill="none" stroke="#10B981" strokeWidth={22} strokeLinejoin="round" />
        <path d="M 960 0 L 920 210 L 1005 420 L 925 650 L 995 860 L 960 1080" fill="none" stroke="#A7F3D0" strokeWidth={8} strokeLinejoin="round" />
        {/* Centered upper typography clear of both faces */}
        <g transform="translate(960, 175)">
          <text x={0} y={0} textAnchor="middle" dominantBaseline="middle" fontFamily="ArchivoBlack, 'Archivo Black', sans-serif" fontSize={188} fontWeight={900} fill="#FFFFFF" stroke="#18121E" strokeWidth={30} paintOrder="stroke fill">
            NOT{" "}
            <tspan fill="#EF4444">HIS</tspan>
          </text>
        </g>
      </svg>
      <PaperGrainOverlay width={1920} height={1080} grainOpacity={0.14} fiberOpacity={0.09} frame={12} vignetteOpacity={0.2} mode="html" zIndex={20} />
    </AbsoluteFill>
  );
};
