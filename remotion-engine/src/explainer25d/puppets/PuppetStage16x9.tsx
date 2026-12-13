import React, { useId } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import {
  CurvedCalloutLabel,
  type CurvedCalloutProps,
} from "../CurvedCalloutLabel";
import {
  ShadowEdgePath,
  ShadowEdgeRect,
  ShotCameraSpec,
  WARM_INK,
  clamp,
  computeShotCamera,
  variableInkStyle,
} from "./puppetCraft";

export const WIDESCREEN_STAGE_WIDTH = 1920;
export const WIDESCREEN_STAGE_HEIGHT = 1080;

/**
 * 16:9 widescreen horizon lock: 68-74% of 1080px = y 735..800.
 */
export const WIDESCREEN_HORIZON_MIN = 735;
export const WIDESCREEN_HORIZON_MAX = 800;

export function clampStage16x9Horizon(horizonY: number): number {
  return clamp(Math.round(horizonY), WIDESCREEN_HORIZON_MIN, WIDESCREEN_HORIZON_MAX);
}

export const puppetWatermarkSchema = z.object({
  text: z.string(),
  opacity: z.number().min(0).max(1),
  y: z.number().min(36).max(96),
  align: z.enum(["left", "center", "right"]),
});

export type PuppetWatermarkConfig = z.infer<typeof puppetWatermarkSchema>;

export const DEFAULT_SABLE_WATERMARK: PuppetWatermarkConfig = {
  text: "SABLE EXPLAINS",
  opacity: 0.34,
  y: 50,
  align: "center",
};

export type ColorWorldId16x9 =
  | "ivory_abyss"
  | "cosmic_creation"
  | "battleworld_ivory"
  | "shield_wall_cobalt"
  | "castle_marble"
  | "cellar_jade"
  | "rebellion_amber"
  | "crimson_clash"
  | "latveria_sunrise"
  | "mcu_blueprint";

export interface WorldPalette16x9 {
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  distantHill: string;
  midArchitecture: string;
  archHighlight: string;
  floorLight: string;
  floorDark: string;
  floorGrout: string;
  accentGlow: string;
  ambientTint: string;
  ambientParticleColor: string;
}

/**
 * High-contrast, bright color worlds tailored to Secret Wars Part 2 locations.
 * Zero muddy flat-black backgrounds; dark ink silhouettes always read clearly at 320x180.
 */
export const WORLD_PALETTES_16X9: Record<ColorWorldId16x9, WorldPalette16x9> = {
  ivory_abyss: {
    skyTop: "#DCE6F7",
    skyMid: "#EEF2FA",
    skyHorizon: "#FFFDF7",
    distantHill: "#C4D1EA",
    midArchitecture: "#9EB3DA",
    archHighlight: "#F8FAFC",
    floorLight: "#E8EEF8",
    floorDark: "#CFD9EC",
    floorGrout: "#8FA3C7",
    accentGlow: "#7C3AED",
    ambientTint: "rgba(124, 58, 237, 0.14)",
    ambientParticleColor: "#8B5CF6",
  },
  cosmic_creation: {
    skyTop: "#1F295C",
    skyMid: "#3E3888",
    skyHorizon: "#F3D299",
    distantHill: "#2E2A69",
    midArchitecture: "#4B449C",
    archHighlight: "#FDE68A",
    floorLight: "#4B5085",
    floorDark: "#383B68",
    floorGrout: "#24274A",
    accentGlow: "#34D399",
    ambientTint: "rgba(52, 211, 153, 0.18)",
    ambientParticleColor: "#FDE047",
  },
  battleworld_ivory: {
    skyTop: "#5E99B8",
    skyMid: "#A8D5E2",
    skyHorizon: "#F8F1DA",
    distantHill: "#6C92AC",
    midArchitecture: "#E2DAC4",
    archHighlight: "#FFFDF5",
    floorLight: "#EFE7D2",
    floorDark: "#D6CBB0",
    floorGrout: "#9B8D72",
    accentGlow: "#10B981",
    ambientTint: "rgba(16, 185, 129, 0.14)",
    ambientParticleColor: "#FEF08A",
  },
  shield_wall_cobalt: {
    skyTop: "#274772",
    skyMid: "#4F83B3",
    skyHorizon: "#F2C48D",
    distantHill: "#3E5D84",
    midArchitecture: "#917B61",
    archHighlight: "#F9DBA8",
    floorLight: "#C7A77F",
    floorDark: "#A6845E",
    floorGrout: "#6E5338",
    accentGlow: "#38BDF8",
    ambientTint: "rgba(249, 115, 22, 0.16)",
    ambientParticleColor: "#FDBA74",
  },
  castle_marble: {
    skyTop: "#7AAEC4",
    skyMid: "#CFE6EB",
    skyHorizon: "#FFF7E4",
    distantHill: "#A2C2CB",
    midArchitecture: "#ECE3D0",
    archHighlight: "#FFFFFF",
    floorLight: "#F5EFE1",
    floorDark: "#DFD5BE",
    floorGrout: "#B2A48A",
    accentGlow: "#10B981",
    ambientTint: "rgba(16, 185, 129, 0.12)",
    ambientParticleColor: "#A7F3D0",
  },
  cellar_jade: {
    skyTop: "#14353E",
    skyMid: "#23545E",
    skyHorizon: "#5AA39D",
    distantHill: "#1D424B",
    midArchitecture: "#2F666D",
    archHighlight: "#86E8C6",
    floorLight: "#3F6E75",
    floorDark: "#2D5258",
    floorGrout: "#1C383D",
    accentGlow: "#F59E0B",
    ambientTint: "rgba(52, 211, 153, 0.18)",
    ambientParticleColor: "#FDE047",
  },
  rebellion_amber: {
    skyTop: "#7B342E",
    skyMid: "#CE6838",
    skyHorizon: "#FCD58A",
    distantHill: "#9E4D36",
    midArchitecture: "#63362F",
    archHighlight: "#FDBA74",
    floorLight: "#C9966D",
    floorDark: "#A5724F",
    floorGrout: "#6C4532",
    accentGlow: "#F97316",
    ambientTint: "rgba(249, 115, 22, 0.16)",
    ambientParticleColor: "#FDE047",
  },
  crimson_clash: {
    skyTop: "#6D2337",
    skyMid: "#CA4B46",
    skyHorizon: "#FCC77A",
    distantHill: "#843241",
    midArchitecture: "#4E2232",
    archHighlight: "#FDBA74",
    floorLight: "#965E64",
    floorDark: "#75444C",
    floorGrout: "#49262E",
    accentGlow: "#FACC15",
    ambientTint: "rgba(250, 204, 21, 0.16)",
    ambientParticleColor: "#FDE68A",
  },
  latveria_sunrise: {
    skyTop: "#3B7AB2",
    skyMid: "#8DC4E6",
    skyHorizon: "#FCE4A6",
    distantHill: "#5D8BB5",
    midArchitecture: "#DFD4BC",
    archHighlight: "#FFFBEB",
    floorLight: "#EFE4CC",
    floorDark: "#D6C5A7",
    floorGrout: "#9C8B6E",
    accentGlow: "#10B981",
    ambientTint: "rgba(253, 224, 71, 0.16)",
    ambientParticleColor: "#FEF08A",
  },
  mcu_blueprint: {
    skyTop: "#203D59",
    skyMid: "#36658D",
    skyHorizon: "#B4D6E4",
    distantHill: "#2D5375",
    midArchitecture: "#4979A1",
    archHighlight: "#E0F2FE",
    floorLight: "#DCE7F0",
    floorDark: "#C2D3E1",
    floorGrout: "#7C97AE",
    accentGlow: "#38BDF8",
    ambientTint: "rgba(56, 189, 248, 0.14)",
    ambientParticleColor: "#BAE6FD",
  },
};

export interface PerspectiveFloorDeck16x9Props {
  horizonY: number;
  palette: WorldPalette16x9;
  columns?: number;
  crackGlow?: number;
}

export const PerspectiveFloorDeck16x9: React.FC<PerspectiveFloorDeck16x9Props> = ({
  horizonY,
  palette,
  columns = 10,
  crackGlow = 0,
}) => {
  const uid = useId().replace(/:/g, "");
  const hy = clampStage16x9Horizon(horizonY);
  const floorH = WIDESCREEN_STAGE_HEIGHT - hy;
  const rows = [0, 0.15, 0.34, 0.58, 0.84, 1.08];

  return (
    <g>
      <defs>
        <linearGradient id={`floorGrad16x9-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.floorLight} />
          <stop offset="100%" stopColor={palette.floorDark} />
        </linearGradient>
        <linearGradient id={`scrimGrad16x9-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="rgba(22, 16, 30, 0.0)" />
          <stop offset="100%" stopColor="rgba(22, 16, 30, 0.28)" />
        </linearGradient>
      </defs>

      <rect x={-180} y={hy} width={WIDESCREEN_STAGE_WIDTH + 360} height={floorH + 120} fill={`url(#floorGrad16x9-${uid})`} />

      {rows.slice(0, -1).map((t0, idx) => {
        const t1 = rows[idx + 1];
        const y0 = hy + t0 * floorH;
        const y1 = hy + t1 * floorH;
        if (idx % 2 === 1) return null;
        return (
          <rect
            key={`band-${idx}`}
            x={-180}
            y={y0}
            width={WIDESCREEN_STAGE_WIDTH + 360}
            height={y1 - y0}
            fill={palette.floorDark}
            opacity={0.28}
          />
        );
      })}

      {Array.from({ length: columns + 1 }).map((_, idx) => {
        const ratio = idx / columns;
        const topX = 960 + (ratio - 0.5) * 1440;
        const botX = 960 + (ratio - 0.5) * 3400;
        return (
          <line
            key={`col-${idx}`}
            x1={topX}
            y1={hy}
            x2={botX}
            y2={WIDESCREEN_STAGE_HEIGHT + 90}
            stroke={palette.floorGrout}
            strokeWidth={2.4}
            opacity={0.55}
          />
        );
      })}

      {rows.map((r, idx) => {
        const yLine = hy + r * floorH;
        return (
          <line
            key={`row-${idx}`}
            x1={-180}
            y1={yLine}
            x2={WIDESCREEN_STAGE_WIDTH + 180}
            y2={yLine}
            stroke={palette.floorGrout}
            strokeWidth={idx === 0 ? 4 : 2.2}
            opacity={idx === 0 ? 0.85 : 0.45}
          />
        );
      })}

      {crackGlow > 0.02 && (
        <path
          d={`M 740 ${hy + 120} L 870 ${hy + 175} L 980 ${hy + 145} L 1160 ${hy + 235}`}
          fill="none"
          stroke={palette.accentGlow}
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={clamp(crackGlow, 0, 1) * 0.82}
        />
      )}

      <line
        x1={-180}
        y1={hy}
        x2={WIDESCREEN_STAGE_WIDTH + 180}
        y2={hy}
        stroke={WARM_INK}
        strokeWidth={4.2}
        opacity={0.82}
      />

      <rect
        x={-180}
        y={hy + floorH * 0.2}
        width={WIDESCREEN_STAGE_WIDTH + 360}
        height={floorH * 0.9}
        fill={`url(#scrimGrad16x9-${uid})`}
      />
    </g>
  );
};

const LanternSconce16x9: React.FC<{ x: number; y: number; frame: number; phase?: number }> = ({
  x,
  y,
  frame,
  phase = 0,
}) => {
  const pulse = 0.78 + 0.22 * Math.sin(frame * 0.2 + phase);
  return (
    <g transform={`translate(${x}, ${y})`}>
      <circle cx={0} cy={-24} r={74 * pulse} fill="rgba(253, 186, 116, 0.28)" />
      <ShadowEdgeRect x={-16} y={-44} width={32} height={42} rx={6} fill="#F59E0B" baseWidth={2.8} />
      <ellipse cx={0} cy={-24} rx={8} ry={12 * pulse} fill="#FEF08A" />
      <ShadowEdgeRect x={-20} y={-48} width={40} height={8} rx={3} fill="#475569" baseWidth={2.4} />
      <ShadowEdgeRect x={-18} y={-4} width={36} height={8} rx={3} fill="#475569" baseWidth={2.4} />
    </g>
  );
};

/**
 * Clean architectural mid-ground silhouettes at 0.6x parallax behind puppets.
 */
const ParallaxWorldBackdrop16x9: React.FC<{
  world: ColorWorldId16x9;
  horizonY: number;
  palette: WorldPalette16x9;
  frame: number;
}> = ({ world, horizonY, palette, frame }) => {
  const uid = useId().replace(/:/g, "");
  const hy = clampStage16x9Horizon(horizonY);
  const pulse = 0.82 + Math.sin(frame * 0.06) * 0.14;
  const cloudDrift = Math.sin(frame * 0.018) * 32;

  return (
    <g>
      <defs>
        <linearGradient id={`sky16x9-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.skyTop} />
          <stop offset="56%" stopColor={palette.skyMid} />
          <stop offset="100%" stopColor={palette.skyHorizon} />
        </linearGradient>
        <radialGradient id={`sunGlow16x9-${uid}`} cx="50%" cy="62%" r="52%">
          <stop offset="0%" stopColor={palette.archHighlight} stopOpacity={0.68} />
          <stop offset="45%" stopColor={palette.accentGlow} stopOpacity={0.22} />
          <stop offset="100%" stopColor={palette.skyMid} stopOpacity={0} />
        </radialGradient>
      </defs>

      <rect x={-180} y={-120} width={WIDESCREEN_STAGE_WIDTH + 360} height={hy + 150} fill={`url(#sky16x9-${uid})`} />
      <rect x={-180} y={-120} width={WIDESCREEN_STAGE_WIDTH + 360} height={hy + 150} fill={`url(#sunGlow16x9-${uid})`} />

      <path
        d={`M -180 ${hy} L -180 ${hy - 135} Q 180 ${hy - 210} 470 ${hy - 125} Q 820 ${hy - 60} 1120 ${hy - 155} Q 1520 ${hy - 240} 2100 ${hy - 120} L 2100 ${hy} Z`}
        fill={palette.distantHill}
        opacity={0.72}
      />

      {world === "ivory_abyss" && (
        <g opacity={0.88}>
          {[190, 445, 1475, 1730].map((px, i) => (
            <g key={`ob-${i}`}>
              <ShadowEdgePath
                d={`M ${px - 36} ${hy} L ${px - 18} ${hy - 300 - (i % 2) * 85} L ${px} ${hy - 335 - (i % 2) * 85} L ${px + 18} ${hy - 300 - (i % 2) * 85} L ${px + 36} ${hy} Z`}
                fill={palette.midArchitecture}
                baseWidth={3.2}
                shadowFactor={1.8}
              />
              <path
                d={`M ${px - 12} ${hy - 280 - (i % 2) * 85} L ${px - 20} ${hy - 20}`}
                stroke={palette.archHighlight}
                strokeWidth={4}
                opacity={0.5}
              />
            </g>
          ))}
        </g>
      )}

      {(world === "battleworld_ivory" || world === "castle_marble") && (
        <g>
          {/* Marble Colonnade Pillars */}
          {[180, 390, 1530, 1740].map((px, i) => (
            <g key={`pillar-${i}`}>
              <ShadowEdgeRect x={px - 34} y={110} width={68} height={hy - 110} fill={palette.midArchitecture} baseWidth={3.6} />
              <ShadowEdgeRect x={px - 44} y={92} width={88} height={24} rx={4} fill={palette.archHighlight} baseWidth={3} />
              <rect x={px - 14} y={135} width={16} height={hy - 155} fill={palette.archHighlight} opacity={0.62} />
            </g>
          ))}
          {/* Hanging Emerald & Gold Battleworld Banners */}
          {[285, 1635].map((bx, i) => (
            <g key={`banner-${i}`} transform={`translate(${bx}, 115)`}>
              <rect x={-32} y={0} width={64} height={6} rx={3} fill="#F2BC46" stroke={WARM_INK} strokeWidth={2.2} />
              <ShadowEdgePath d="M -26 6 L 26 6 L 26 235 L 0 268 L -26 235 Z" fill="#169B66" baseWidth={3} />
              <polygon points="0,78 16,112 0,146 -16,112" fill="#F2BC46" stroke={WARM_INK} strokeWidth={2.2} />
            </g>
          ))}
          {/* Sculpted Marble Throne Arch */}
          <path
            d={`M 700 ${hy} L 700 320 A 260 260 0 0 1 1220 320 L 1220 ${hy} Z`}
            fill={palette.archHighlight}
            opacity={0.44}
            stroke={WARM_INK}
            strokeWidth={3.5}
          />
          <path
            d={`M 734 ${hy} L 734 335 A 226 226 0 0 1 1186 335 L 1186 ${hy}`}
            fill="none"
            stroke="#F2BC46"
            strokeWidth={5}
            opacity={0.7}
          />
        </g>
      )}

      {world === "shield_wall_cobalt" && (
        <g>
          <ShadowEdgeRect x={-80} y={hy - 240} width={2080} height={240} fill={palette.midArchitecture} baseWidth={4} />
          {Array.from({ length: 12 }).map((_, i) => (
            <ShadowEdgeRect
              key={`batt-${i}`}
              x={80 + i * 165}
              y={hy - 295}
              width={92}
              height={62}
              rx={4}
              fill={palette.midArchitecture}
              baseWidth={3.2}
            />
          ))}
        </g>
      )}

      {world === "cellar_jade" && (
        <g>
          {/* Intricate Sanctuary Stone Arches + Spinning Rune Mandala + Glowing Braziers */}
          <path
            d={`M 320 ${hy} L 320 380 Q 960 70 1600 380 L 1600 ${hy}`}
            fill="none"
            stroke={palette.midArchitecture}
            strokeWidth={46}
            opacity={0.62}
          />
          <circle
            cx={960}
            cy={430}
            r={230}
            fill="none"
            stroke="#86E8C6"
            strokeWidth={3}
            strokeDasharray="16 14"
            opacity={0.28}
            transform={`rotate(${(frame * 0.4).toFixed(2)} 960 430)`}
          />
          <circle
            cx={960}
            cy={430}
            r={165}
            fill="none"
            stroke="#F59E0B"
            strokeWidth={2.5}
            strokeDasharray="10 12"
            opacity={0.24}
            transform={`rotate(${(-frame * 0.55).toFixed(2)} 960 430)`}
          />
          {[220, 1700].map((px, i) => (
            <g key={`cond-${i}`}>
              <ShadowEdgeRect x={px - 34} y={40} width={68} height={hy - 40} fill={palette.midArchitecture} baseWidth={3.6} />
              <line x1={px} y1={40} x2={px} y2={hy - 12} stroke="#34D399" strokeWidth={8} opacity={0.6 * pulse} />
              <LanternSconce16x9 x={px + (i === 0 ? 54 : -54)} y={470} frame={frame} phase={i * 2.1} />
            </g>
          ))}
        </g>
      )}

      {(world === "rebellion_amber" || world === "crimson_clash") && (
        <g>
          {/* Jagged Volcanic Battleworld Spires & Atmospheric Dust Ripples */}
          <ShadowEdgePath
            d={`M 40 ${hy} L 125 ${hy - 335} L 250 ${hy - 225} L 320 ${hy - 375} L 425 ${hy} Z`}
            fill={palette.midArchitecture}
            baseWidth={3.6}
          />
          <ShadowEdgePath
            d={`M 1495 ${hy} L 1595 ${hy - 355} L 1685 ${hy - 220} L 1790 ${hy - 335} L 1880 ${hy} Z`}
            fill={palette.midArchitecture}
            baseWidth={3.6}
          />
          <ellipse cx={960} cy={hy - 270} rx={520} ry={135} fill={palette.accentGlow} opacity={0.18 * pulse} />
        </g>
      )}

      {world === "latveria_sunrise" && (
        <g>
          {/* Solidly Grounded Latverian Castle Spires anchored behind ridge down to horizon floor */}
          {[280, 1630].map((tx, idx) => (
            <g key={`spire-${idx}`}>
              <ShadowEdgePath
                d={`M ${tx - 46} ${hy + 4} L ${tx - 42} ${hy - 268} L ${tx} ${hy - 365} L ${tx + 42} ${hy - 268} L ${tx + 46} ${hy + 4} Z`}
                fill="#C7BCA6"
                baseWidth={3.4}
              />
              <rect x={tx - 10} y={hy - 245} width={20} height={38} rx={10} fill="#3B7AB2" stroke={WARM_INK} strokeWidth={2.4} />
            </g>
          ))}
          {/* Foreground Alpine Mountain Ridge grounding both towers seamlessly */}
          <path
            d={`M -120 ${hy} L 140 ${hy - 245} L 360 ${hy - 125} L 610 ${hy - 285} L 960 ${hy - 135} L 1320 ${hy - 275} L 1560 ${hy - 140} L 1820 ${hy - 295} L 2040 ${hy} Z`}
            fill={palette.midArchitecture}
            stroke={WARM_INK}
            strokeWidth={3.2}
          />
          <circle cx={960} cy={hy - 235} r={145} fill={palette.archHighlight} opacity={0.86} />
          {/* Multi-lobe Puffy Flat-Vector Dawn Clouds */}
          <g transform={`translate(${cloudDrift.toFixed(1)}, 0)`}>
            {[
              { cx: 360, cy: 215, s: 1.0 },
              { cx: 1555, cy: 240, s: 1.12 },
            ].map((cl, i) => (
              <g key={`puffy-${i}`} transform={`translate(${cl.cx}, ${cl.cy}) scale(${cl.s})`} opacity={0.88}>
                <path
                  d="M -115 24 Q -135 24 -128 -2 Q -105 -26 -72 -18 Q -48 -58 6 -52 Q 58 -56 76 -16 Q 118 -20 124 10 Q 126 26 104 26 Z"
                  fill="#FFF9EC"
                  stroke={WARM_INK}
                  strokeWidth={2.6}
                  strokeLinejoin="round"
                />
                <path d="M -98 16 Q 0 22 102 18" stroke="#EEDFC2" strokeWidth={5} strokeLinecap="round" />
              </g>
            ))}
          </g>
        </g>
      )}

      {world === "mcu_blueprint" && (
        <g opacity={0.45}>
          {Array.from({ length: 13 }).map((_, i) => (
            <line key={`gx-${i}`} x1={i * 160} y1={0} x2={i * 160} y2={hy} stroke={palette.archHighlight} strokeWidth={1.6} />
          ))}
          {Array.from({ length: 6 }).map((_, i) => (
            <line key={`gy-${i}`} x1={0} y1={120 + i * 115} x2={1920} y2={120 + i * 115} stroke={palette.archHighlight} strokeWidth={1.6} />
          ))}
        </g>
      )}

      {world === "cosmic_creation" && (
        <g>
          <circle
            cx={960}
            cy={360}
            r={240}
            fill="none"
            stroke={palette.archHighlight}
            strokeWidth={4}
            strokeDasharray="18 14"
            opacity={0.46}
            transform={`rotate(${(frame * 0.35).toFixed(2)} 960 360)`}
          />
          <circle
            cx={960}
            cy={360}
            r={320}
            fill="none"
            stroke={palette.accentGlow}
            strokeWidth={3}
            strokeDasharray="10 18"
            opacity={0.42}
            transform={`rotate(${(-frame * 0.25).toFixed(2)} 960 360)`}
          />
        </g>
      )}
    </g>
  );
};

const DriftingAmbientParticles16x9: React.FC<{
  frame: number;
  color: string;
  count?: number;
}> = ({ frame, color, count = 26 }) => (
  <g pointerEvents="none">
    {Array.from({ length: count }).map((_, i) => {
      const seedX = ((i * 193 + 87) % 1840) + 40;
      const speedY = 0.75 + (i % 5) * 0.4;
      const rawY = i * 131 - frame * speedY;
      const py = ((rawY % 1080) + 1080) % 1080;
      const px = seedX + Math.sin(frame * 0.04 + i * 0.85) * (14 + (i % 3) * 6);
      const r = 2.4 + (i % 4) * 1.1;
      const flicker = 0.45 + 0.55 * Math.sin(frame * 0.09 + i * 1.3);
      return (
        <circle
          key={`p16x9-${i}`}
          cx={px.toFixed(1)}
          cy={py.toFixed(1)}
          r={r}
          fill={color}
          opacity={(0.26 + (i % 3) * 0.1) * flicker}
        />
      );
    })}
  </g>
);

export const StageWatermark16x9: React.FC<{
  watermark?: PuppetWatermarkConfig | null;
}> = ({ watermark }) => {
  if (!watermark || !watermark.text || watermark.opacity <= 0) return null;
  const posStyle: React.CSSProperties =
    watermark.align === "left"
      ? { left: 72 }
      : watermark.align === "right"
        ? { right: 72 }
        : { left: "50%", transform: "translateX(-50%)" };
  return (
    <div
      style={{
        position: "absolute",
        top: clamp(watermark.y, 36, 96),
        ...posStyle,
        fontFamily: "Inter, Segoe UI, system-ui, sans-serif",
        fontSize: 20,
        fontWeight: 800,
        letterSpacing: "4px",
        color: "#FFFFFF",
        textShadow: "0 2px 6px rgba(10, 8, 16, 0.55)",
        opacity: watermark.opacity,
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        pointerEvents: "none",
      }}
    >
      {watermark.text}
    </div>
  );
};

export interface PuppetStage16x9Props {
  world: ColorWorldId16x9;
  horizonY?: number;
  durationInFrames: number;
  shotCamera: ShotCameraSpec;
  fadeInFrames?: number;
  floorCrackGlow?: number;
  watermark?: PuppetWatermarkConfig | null;
  callout?: CurvedCalloutProps | null;
  backgroundExtras?: React.ReactNode;
  foregroundExtras?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Reusable 1920x1080 3-plane parallax widescreen stage for flat-vector puppet essays.
 * Enforces 68-74% horizon lock, hard cuts (fadeInFrames=0), continuous >=2% motion,
 * zero static corner boxes, text-only ghosted watermark, and exact CurvedCalloutLabel targets.
 */
export const PuppetStage16x9: React.FC<PuppetStage16x9Props> = ({
  world,
  horizonY = 768,
  durationInFrames,
  shotCamera,
  fadeInFrames = 0,
  floorCrackGlow = 0,
  watermark = DEFAULT_SABLE_WATERMARK,
  callout,
  backgroundExtras,
  foregroundExtras,
  children,
}) => {
  const frame = useCurrentFrame();
  const clampedHorizon = clampStage16x9Horizon(horizonY);
  const palette = WORLD_PALETTES_16X9[world];
  const cam = computeShotCamera(frame, durationInFrames, shotCamera);

  const opacity =
    fadeInFrames > 0
      ? interpolate(frame, [0, fadeInFrames], [0, 1], { extrapolateRight: "clamp" })
      : 1;

  const bgScale = 1 + (cam.scale - 1) * 0.6;
  const fgScale = 1 + (cam.scale - 1) * 1.2;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.skyMid,
        opacity,
        overflow: "hidden",
      }}
    >
      <svg
        width={WIDESCREEN_STAGE_WIDTH}
        height={WIDESCREEN_STAGE_HEIGHT}
        viewBox={`0 0 ${WIDESCREEN_STAGE_WIDTH} ${WIDESCREEN_STAGE_HEIGHT}`}
        style={{ position: "absolute", inset: 0, ...variableInkStyle }}
      >
        <g
          transform={`translate(${(960 + cam.x * 0.6).toFixed(1)}, ${(540 + cam.y * 0.6).toFixed(1)}) scale(${bgScale.toFixed(4)}) translate(-960, -540)`}
        >
          <ParallaxWorldBackdrop16x9
            world={world}
            horizonY={clampedHorizon}
            palette={palette}
            frame={frame}
          />
          {backgroundExtras}
        </g>

        <g
          transform={`translate(${(960 + cam.x).toFixed(1)}, ${(540 + cam.y).toFixed(1)}) scale(${cam.scale.toFixed(4)}) translate(-960, -540)`}
        >
          <PerspectiveFloorDeck16x9
            horizonY={clampedHorizon}
            palette={palette}
            crackGlow={floorCrackGlow}
          />
          {children}
        </g>

        <g
          transform={`translate(${(960 + cam.x * 1.2).toFixed(1)}, ${(540 + cam.y * 1.2).toFixed(1)}) scale(${fgScale.toFixed(4)}) translate(-960, -540)`}
        >
          <DriftingAmbientParticles16x9
            frame={frame}
            color={palette.ambientParticleColor}
          />
          {foregroundExtras}
        </g>
      </svg>

      {callout && (
        <CurvedCalloutLabel
          {...callout}
          stageWidth={WIDESCREEN_STAGE_WIDTH}
          stageHeight={WIDESCREEN_STAGE_HEIGHT}
        />
      )}

      <StageWatermark16x9 watermark={watermark} />
    </AbsoluteFill>
  );
};
