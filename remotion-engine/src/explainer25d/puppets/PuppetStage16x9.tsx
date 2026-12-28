import React, { useId } from "react";
import { DEFAULT_WATERMARK } from "../../theme/brandConfig";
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
  text: DEFAULT_WATERMARK,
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
 * Muted matte construction-paper color worlds aligned with `PASTEL_CRAFT_PALETTES`
 * (Chessboard benchmark — zero sterile bright whiteouts, zero harsh cyan, zero bare grids).
 */
export const WORLD_PALETTES_16X9: Record<ColorWorldId16x9, WorldPalette16x9> = {
  ivory_abyss: {
    skyTop: "#4B4338",
    skyMid: "#6B6050",
    skyHorizon: "#B4A386",
    distantHill: "#574E40",
    midArchitecture: "#8C7D66",
    archHighlight: "#DFD3BA",
    floorLight: "#7F6A52",
    floorDark: "#5A4938",
    floorGrout: "#3E3125",
    accentGlow: "#C9A159",
    ambientTint: "rgba(201, 161, 89, 0.14)",
    ambientParticleColor: "#E8DCC2",
  },
  cosmic_creation: {
    skyTop: "#241F35",
    skyMid: "#3E3457",
    skyHorizon: "#7A626B",
    distantHill: "#302844",
    midArchitecture: "#4A3F63",
    archHighlight: "#DFC38C",
    floorLight: "#3F384A",
    floorDark: "#2E2836",
    floorGrout: "#201B26",
    accentGlow: "#6CB090",
    ambientTint: "rgba(108, 176, 144, 0.14)",
    ambientParticleColor: "#E5C675",
  },
  battleworld_ivory: {
    skyTop: "#3B4A3E",
    skyMid: "#5B6A55",
    skyHorizon: "#B9B093",
    distantHill: "#495848",
    midArchitecture: "#CEC3A8",
    archHighlight: "#EAE2CE",
    floorLight: "#7A6F5B",
    floorDark: "#574E40",
    floorGrout: "#3A342A",
    accentGlow: "#CFA656",
    ambientTint: "rgba(207, 166, 86, 0.12)",
    ambientParticleColor: "#EFE6CC",
  },
  shield_wall_cobalt: {
    skyTop: "#252E47",
    skyMid: "#414E6E",
    skyHorizon: "#9E846E",
    distantHill: "#353E59",
    midArchitecture: "#6E5D4F",
    archHighlight: "#E0C9A4",
    floorLight: "#6E5B4B",
    floorDark: "#4F4035",
    floorGrout: "#332922",
    accentGlow: "#D99A6C",
    ambientTint: "rgba(217, 154, 108, 0.14)",
    ambientParticleColor: "#EBC89E",
  },
  castle_marble: {
    skyTop: "#36443B",
    skyMid: "#506156",
    skyHorizon: "#98A08B",
    distantHill: "#414E45",
    midArchitecture: "#C9C0AA",
    archHighlight: "#E7DFCA",
    floorLight: "#877E6B",
    floorDark: "#635B4C",
    floorGrout: "#403A30",
    accentGlow: "#5F8D6A",
    ambientTint: "rgba(95, 141, 106, 0.12)",
    ambientParticleColor: "#DDE3CE",
  },
  cellar_jade: {
    skyTop: "#1F2E30",
    skyMid: "#2E4446",
    skyHorizon: "#536966",
    distantHill: "#263839",
    midArchitecture: "#3B4D4B",
    archHighlight: "#DFAC68",
    floorLight: "#4A4139",
    floorDark: "#332C26",
    floorGrout: "#221C18",
    accentGlow: "#D7A96D",
    ambientTint: "rgba(215, 169, 109, 0.14)",
    ambientParticleColor: "#EBC687",
  },
  rebellion_amber: {
    skyTop: "#422726",
    skyMid: "#6B3C33",
    skyHorizon: "#B87E5E",
    distantHill: "#51302D",
    midArchitecture: "#4A312E",
    archHighlight: "#DFAC68",
    floorLight: "#6E4B3B",
    floorDark: "#4D342A",
    floorGrout: "#30201A",
    accentGlow: "#DFAC68",
    ambientTint: "rgba(223, 172, 104, 0.14)",
    ambientParticleColor: "#F0C882",
  },
  crimson_clash: {
    skyTop: "#362028",
    skyMid: "#5E3234",
    skyHorizon: "#AE6D54",
    distantHill: "#45272E",
    midArchitecture: "#3A252B",
    archHighlight: "#E0AE70",
    floorLight: "#593E3B",
    floorDark: "#3D2927",
    floorGrout: "#261818",
    accentGlow: "#D99A6C",
    ambientTint: "rgba(217, 154, 108, 0.15)",
    ambientParticleColor: "#ECC386",
  },
  latveria_sunrise: {
    skyTop: "#4F4655",
    skyMid: "#826468",
    skyHorizon: "#D4A37E",
    distantHill: "#5C5663",
    midArchitecture: "#C7BBA4",
    archHighlight: "#F0DFC2",
    floorLight: "#7A624E",
    floorDark: "#574334",
    floorGrout: "#3B2C22",
    accentGlow: "#CFA656",
    ambientTint: "rgba(207, 166, 86, 0.14)",
    ambientParticleColor: "#F2DFB8",
  },
  mcu_blueprint: {
    skyTop: "#263646",
    skyMid: "#3B5266",
    skyHorizon: "#748C9C",
    distantHill: "#2D4050",
    midArchitecture: "#4B6478",
    archHighlight: "#DDE5E8",
    floorLight: "#4A5661",
    floorDark: "#353E47",
    floorGrout: "#252C33",
    accentGlow: "#7C9BB5",
    ambientTint: "rgba(124, 155, 181, 0.14)",
    ambientParticleColor: "#CFDCE3",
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

      {/* Grounded matte staggered cardstock stone-plank masonry bands (ZERO sterile bare PowerPoint grids!) */}
      {rows.slice(0, -1).map((t0, idx) => {
        const t1 = rows[idx + 1];
        const y0 = hy + t0 * floorH;
        const y1 = hy + t1 * floorH;
        return (
          <g key={`band-${idx}`}>
            {idx % 2 === 0 ? (
              <rect
                x={-180}
                y={y0}
                width={WIDESCREEN_STAGE_WIDTH + 360}
                height={y1 - y0}
                fill={palette.floorDark}
                opacity={0.22}
              />
            ) : null}
            {/* Staggered stone/plank vertical mortar joints */}
            {Array.from({ length: columns }).map((_, cIdx) => {
              const offset = idx % 2 === 0 ? 0.5 : 0.0;
              const ratio = (cIdx + offset) / columns;
              if (ratio <= 0.02 || ratio >= 0.98) return null;
              const s0 = 1440 + t0 * 1960;
              const s1 = 1440 + t1 * 1960;
              const xTop = 960 + (ratio - 0.5) * s0;
              const xBot = 960 + (ratio - 0.5) * s1;
              return (
                <line
                  key={`st-${idx}-${cIdx}`}
                  x1={xTop.toFixed(1)}
                  y1={y0.toFixed(1)}
                  x2={xBot.toFixed(1)}
                  y2={y1.toFixed(1)}
                  stroke={palette.floorGrout}
                  strokeWidth={idx === 0 ? 1.8 : 2.1}
                  opacity={0.26}
                />
              );
            })}
          </g>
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
            strokeWidth={idx === 0 ? 3.8 : 1.8}
            opacity={idx === 0 ? 0.72 : 0.24}
          />
        );
      })}

      {/* Warm subtle ground-plane horizon ambient occlusion */}
      <rect
        x={-180}
        y={hy}
        width={WIDESCREEN_STAGE_WIDTH + 360}
        height={38}
        fill="#161116"
        opacity={0.22}
      />
      {/* Organic matte stone scuff ellipses */}
      {[210, 560, 880, 1180, 1460, 1740].map((sx, idx) => (
        <ellipse
          key={`scuff-${idx}`}
          cx={sx}
          cy={hy + 65 + (idx % 3) * 78}
          rx={62 + (idx % 2) * 34}
          ry={7 + (idx % 2) * 4}
          fill={palette.floorGrout}
          opacity={0.14}
        />
      ))}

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
        <radialGradient id={`sunGlow16x9-${uid}`} cx="50%" cy="62%" r="54%">
          <stop offset="0%" stopColor={palette.archHighlight} stopOpacity={0.34} />
          <stop offset="48%" stopColor={palette.accentGlow} stopOpacity={0.14} />
          <stop offset="100%" stopColor={palette.skyMid} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`theaterVig16x9-${uid}`} cx="50%" cy="48%" r="68%">
          <stop offset="46%" stopColor="#141016" stopOpacity={0} />
          <stop offset="100%" stopColor="#141016" stopOpacity={0.44} />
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
          {/* Muted sage/slate colonnade pillars with inner cast shadows */}
          {[165, 395, 1525, 1755].map((px, i) => (
            <g key={`pillar-${i}`}>
              <ShadowEdgeRect x={px - 36} y={145} width={72} height={hy - 145} fill={palette.midArchitecture} baseWidth={3.6} />
              <rect x={px + 10} y={149} width={22} height={hy - 153} fill="#46423B" opacity={0.26} />
              <line x1={px - 10} y1={165} x2={px - 10} y2={hy - 20} stroke="#46423B" strokeWidth={2.5} opacity={0.28} />
              <ShadowEdgeRect x={px - 48} y={124} width={96} height={24} rx={4} fill={palette.archHighlight} baseWidth={3} />
              <ShadowEdgeRect x={px - 46} y={hy - 20} width={92} height={20} rx={3} fill={palette.archHighlight} baseWidth={2.8} />
            </g>
          ))}
          {/* Muted Latverian heraldic banners (sage-emerald & antique brass) */}
          {[280, 1640].map((bx, i) => (
            <g key={`banner-${i}`} transform={`translate(${bx}, 148)`}>
              <rect x={-34} y={0} width={68} height={8} rx={3} fill="#CFA656" stroke={WARM_INK} strokeWidth={2.4} />
              <ShadowEdgePath d="M -28 8 L 28 8 L 28 228 L 0 264 L -28 228 Z" fill="#46634D" baseWidth={3.2} />
              <path d="M -20 16 L -20 222 L 0 248" fill="none" stroke="#CFA656" strokeWidth={2.2} opacity={0.75} />
              <polygon points="0,78 16,112 0,146 -16,112" fill="#CFA656" stroke={WARM_INK} strokeWidth={2.2} />
            </g>
          ))}
          {/* Lowered stained-glass throne arch — apex at y=165 (cleanly below y=115 watermark zone!) */}
          <path
            d={`M 730 ${hy} L 730 395 A 230 230 0 0 1 1190 395 L 1190 ${hy} Z`}
            fill="#3B4942"
            opacity={0.44}
            stroke={WARM_INK}
            strokeWidth={3.8}
          />
          <path
            d={`M 762 ${hy} L 762 402 A 198 198 0 0 1 1158 402 L 1158 ${hy}`}
            fill="none"
            stroke="#CFA656"
            strokeWidth={4.5}
            opacity={0.68}
          />
          {/* Subtle lancet stained-glass tracery inside arch */}
          <line x1={960} y1={204} x2={960} y2={hy} stroke="#CFA656" strokeWidth={2.5} opacity={0.34} />
          <line x1={862} y1={240} x2={862} y2={hy} stroke="#CFA656" strokeWidth={2.0} opacity={0.28} />
          <line x1={1058} y1={240} x2={1058} y2={hy} stroke="#CFA656" strokeWidth={2.0} opacity={0.28} />
          <circle cx={960} cy={312} r={34} fill="#5F8D6A" opacity={0.28} stroke="#CFA656" strokeWidth={2.6} />
        </g>
      )}

      {world === "shield_wall_cobalt" && (
        <g>
          {/* Fractured twilight multiverse rings high behind battlements */}
          <circle cx={960} cy={320} r={220} fill="none" stroke="#D99A6C" strokeWidth={2.5} strokeDasharray="16 14" opacity={0.24} />
          <circle cx={960} cy={320} r={310} fill="none" stroke="#7C9BB5" strokeWidth={2} strokeDasharray="24 22" opacity={0.2} />
          {/* Weathered crumbling stone battlement wall */}
          <ShadowEdgeRect x={-80} y={hy - 220} width={2080} height={224} fill={palette.midArchitecture} baseWidth={4} />
          {[0, 1, 2, 3].map((row) => (
            <line
              key={`bw-m-${row}`}
              x1={-80}
              y1={hy - 180 + row * 48}
              x2={2000}
              y2={hy - 180 + row * 48}
              stroke="#3B2E26"
              strokeWidth={2}
              opacity={0.36}
            />
          ))}
          {Array.from({ length: 12 }).map((_, i) => (
            <g key={`batt-${i}`}>
              <ShadowEdgeRect
                x={65 + i * 168}
                y={hy - (i === 5 || i === 6 ? 250 : 272)}
                width={98}
                height={i === 5 || i === 6 ? 38 : 60}
                rx={4}
                fill={i % 2 === 0 ? palette.midArchitecture : "#635244"}
                baseWidth={3.2}
              />
              <rect x={68 + i * 168} y={hy - (i === 5 || i === 6 ? 250 : 272)} width={92} height={8} fill={palette.archHighlight} opacity={0.26} />
            </g>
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
          {/* 3 receding layered smoky volcanic ridges (ZERO flat twin triangles!) */}
          <path
            d={`M -180 ${hy} L -180 ${hy - 240} L 110 ${hy - 340} L 290 ${hy - 260} L 540 ${hy - 395} L 770 ${hy - 220} L 1060 ${hy - 295} L 1340 ${hy - 385} L 1590 ${hy - 255} L 1820 ${hy - 355} L 2100 ${hy - 210} L 2100 ${hy} Z`}
            fill="#4B2C2F"
            opacity={0.62}
          />
          <path
            d={`M -180 ${hy} L 40 ${hy - 265} L 210 ${hy - 185} L 385 ${hy - 310} L 610 ${hy - 155} L 960 ${hy - 120} L 1280 ${hy - 175} L 1515 ${hy - 295} L 1710 ${hy - 195} L 1940 ${hy - 275} L 2100 ${hy} Z`}
            fill={palette.midArchitecture}
            stroke={WARM_INK}
            strokeWidth={3.0}
          />
          {/* Cracked glowing amber-ochre lava fissures across valley floor */}
          <path
            d={`M 360 ${hy - 4} L 430 ${hy - 58} L 415 ${hy - 95} M 1510 ${hy - 4} L 1455 ${hy - 62} L 1495 ${hy - 110}`}
            fill="none"
            stroke="#DFAC68"
            strokeWidth={5}
            strokeLinecap="round"
            opacity={0.62 * pulse}
          />
          <ellipse cx={960} cy={hy - 245} rx={580} ry={120} fill={palette.accentGlow} opacity={0.14 * pulse} />
        </g>
      )}

      {world === "latveria_sunrise" && (
        <g>
          {/* Soft muted sunrise glow behind alpine peaks */}
          <circle cx={960} cy={hy - 235} r={195} fill={palette.archHighlight} opacity={0.28} />
          <circle cx={960} cy={hy - 235} r={118} fill={palette.archHighlight} opacity={0.54} />
          {/* Distant smoky ridge */}
          <path
            d={`M -160 ${hy} L 90 ${hy - 270} L 380 ${hy - 175} L 680 ${hy - 305} L 960 ${hy - 210} L 1260 ${hy - 315} L 1580 ${hy - 190} L 1880 ${hy - 285} L 2080 ${hy} Z`}
            fill={palette.distantHill}
            opacity={0.68}
          />
          {/* Grounded Latverian spires */}
          {[295, 1625].map((tx, idx) => (
            <g key={`spire-${idx}`}>
              <ShadowEdgePath
                d={`M ${tx - 46} ${hy + 4} L ${tx - 42} ${hy - 260} L ${tx} ${hy - 348} L ${tx + 42} ${hy - 260} L ${tx + 46} ${hy + 4} Z`}
                fill="#A99F8D"
                baseWidth={3.4}
              />
              <rect x={tx - 10} y={hy - 236} width={20} height={38} rx={10} fill="#465A69" stroke={WARM_INK} strokeWidth={2.4} />
            </g>
          ))}
          {/* Mid alpine ridge grounding both spires seamlessly */}
          <path
            d={`M -120 ${hy} L 140 ${hy - 215} L 380 ${hy - 118} L 640 ${hy - 235} L 960 ${hy - 135} L 1300 ${hy - 230} L 1550 ${hy - 125} L 1820 ${hy - 240} L 2040 ${hy} Z`}
            fill={palette.midArchitecture}
            stroke={WARM_INK}
            strokeWidth={3.0}
          />
          {/* Muted matte cardstock dawn clouds */}
          <g transform={`translate(${cloudDrift.toFixed(1)}, 0)`}>
            {[
              { cx: 340, cy: 205, s: 0.92 },
              { cx: 1580, cy: 225, s: 1.0 },
            ].map((cl, i) => (
              <g key={`puffy-${i}`} transform={`translate(${cl.cx}, ${cl.cy}) scale(${cl.s})`} opacity={0.62}>
                <path
                  d="M -115 24 Q -135 24 -128 -2 Q -105 -26 -72 -18 Q -48 -54 6 -48 Q 58 -52 76 -16 Q 118 -20 124 10 Q 126 26 104 26 Z"
                  fill="#E8DAC4"
                  stroke={WARM_INK}
                  strokeWidth={2.4}
                  strokeLinejoin="round"
                />
              </g>
            ))}
          </g>
        </g>
      )}

      {world === "mcu_blueprint" && (
        <g opacity={0.32}>
          {/* Muted drafting-board frame corner ticks instead of sterile busy grid */}
          <path d="M 88 185 L 88 118 L 155 118 M 1832 185 L 1832 118 L 1765 118" fill="none" stroke={palette.archHighlight} strokeWidth={3} />
          <line x1={120} y1={hy - 42} x2={1800} y2={hy - 42} stroke={palette.archHighlight} strokeWidth={1.6} strokeDasharray="12 16" />
          <circle cx={960} cy={380} r={240} fill="none" stroke={palette.archHighlight} strokeWidth={1.5} strokeDasharray="10 18" />
        </g>
      )}

      <rect x={-180} y={-120} width={WIDESCREEN_STAGE_WIDTH + 360} height={hy + 150} fill={`url(#theaterVig16x9-${uid})`} />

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
