import React, { useId } from "react";
import { useCurrentFrame } from "remotion";
import { WARM_INK, clamp } from "./puppetCraft";

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

export type PuppetEnvironmentId =
  | "lab_bench"
  | "city_street"
  | "cosmic_rift"
  | "throne_hall"
  | "control_room";

export type PuppetFramingAngle = "wide" | "ots" | "low_angle" | "macro_prop";

export const PUPPET_ENV_OVERSCAN_PX = 180;

export const PUPPET_ENV_HORIZON_RANGES = Object.freeze({
  landscape: Object.freeze({ minPct: 0.68, maxPct: 0.74, minPx: 735, maxPx: 799 }),
  portrait: Object.freeze({ minPct: 0.72, maxPct: 0.76, minPx: 1383, maxPx: 1459 }),
} as const);

export function resolvePuppetEnvHorizonY(
  aspect: "16:9" | "9:16",
  requestedRatio?: number,
): number {
  const isPortrait = aspect === "9:16";
  const h = isPortrait ? 1920 : 1080;
  const range = isPortrait
    ? PUPPET_ENV_HORIZON_RANGES.portrait
    : PUPPET_ENV_HORIZON_RANGES.landscape;
  const ratio = requestedRatio ?? (isPortrait ? 0.74 : 0.71);
  return Math.round(clamp(ratio * h, range.minPx, range.maxPx));
}

interface EnvPalette {
  skyTop: string;
  skyBot: string;
  far: string;
  mid: string;
  floorLight: string;
  floorDark: string;
  accent: string;
  accent2: string;
  fg: string;
}

const ENV_PALETTES: Readonly<Record<PuppetEnvironmentId, EnvPalette>> = Object.freeze({
  lab_bench: {
    skyTop: "#136F7D",
    skyBot: "#8EE3DA",
    far: "#1C5A68",
    mid: "#2B8A94",
    floorLight: "#F5E9CE",
    floorDark: "#D6C29D",
    accent: "#F59E0B",
    accent2: "#38BDF8",
    fg: "#283747",
  },
  city_street: {
    skyTop: "#3B82C4",
    skyBot: "#FDE8BA",
    far: "#7CA9D4",
    mid: "#E8B088",
    floorLight: "#D7DCE5",
    floorDark: "#B2BCCB",
    accent: "#EF4444",
    accent2: "#FBBF24",
    fg: "#334155",
  },
  cosmic_rift: {
    skyTop: "#2E2A82",
    skyBot: "#8B5CF6",
    far: "#4338CA",
    mid: "#10B981",
    floorLight: "#5B54B5",
    floorDark: "#3F3A8A",
    accent: "#FDE047",
    accent2: "#34D399",
    fg: "#1E1B4B",
  },
  throne_hall: {
    skyTop: "#5C9EC0",
    skyBot: "#FFF3D1",
    far: "#B7CFD9",
    mid: "#EFE4CC",
    floorLight: "#F7EFE0",
    floorDark: "#D8C8AB",
    accent: "#F59E0B",
    accent2: "#10B981",
    fg: "#6B5744",
  },
  control_room: {
    skyTop: "#1E3A5F",
    skyBot: "#3B6E8C",
    far: "#274C77",
    mid: "#4B6584",
    floorLight: "#CFD8E3",
    floorDark: "#9FB0C4",
    accent: "#FB923C",
    accent2: "#38BDF8",
    fg: "#243447",
  },
});

export interface PuppetEnvironmentPackProps {
  environment: PuppetEnvironmentId;
  aspect?: "16:9" | "9:16";
  framingAngle?: PuppetFramingAngle;
  cameraX?: number;
  cameraY?: number;
  frame?: number;
  horizonRatio?: number;
  children?: React.ReactNode;
}

/**
 * Reusable bright, vibrant 3-plane (`0.55x / 1.0x / 1.35x`) pure-code SVG cartoon
 * location sets with `>= 160px` overscan bleed, `overflow: "visible"`, and
 * multi-angle blocking (`wide | ots | low_angle | macro_prop`).
 * Strictly isolated from Track 1 Noir visuals.
 */
export const PuppetEnvironmentPack: React.FC<PuppetEnvironmentPackProps> = ({
  environment,
  aspect = "16:9",
  framingAngle = "wide",
  cameraX = 0,
  cameraY = 0,
  frame: frameProp,
  horizonRatio,
  children,
}) => {
  const uid = sanitizeSvgId(useId());
  const hookFrame = useCurrentFrame();
  const activeFrame = frameProp ?? hookFrame;

  const width = aspect === "9:16" ? 1080 : 1920;
  const height = aspect === "9:16" ? 1920 : 1080;
  const horizonY = resolvePuppetEnvHorizonY(aspect, horizonRatio);
  const pal = ENV_PALETTES[environment];
  const ov = PUPPET_ENV_OVERSCAN_PX;

  const bgShiftX = Number((cameraX * 0.55).toFixed(2));
  const bgShiftY = Number((cameraY * 0.55).toFixed(2));
  const fgShiftX = Number((cameraX * 1.35).toFixed(2));
  const fgShiftY = Number((cameraY * 1.35).toFixed(2));

  const angleScale =
    framingAngle === "macro_prop"
      ? 1.24
      : framingAngle === "low_angle"
        ? 1.1
        : framingAngle === "ots"
          ? 1.06
          : 1.0;
  const angleOffsetY =
    framingAngle === "low_angle" ? -34 : framingAngle === "macro_prop" ? -42 : 0;

  const skyGradId = `penv-sky-${uid}`;
  const fgBlurId = `penv-fgb-${uid}`;
  const floorH = height - horizonY + ov;

  const renderMidProps = (): React.ReactNode => {
    const cx = width * 0.5;
    if (environment === "lab_bench") {
      return (
        <g>
          {/* Bright shelves & oscilloscope */}
          <rect x={cx - width * 0.36} y={horizonY - 260} width={width * 0.24} height={24} rx={6} fill={pal.accent} stroke={WARM_INK} strokeWidth={4} />
          <rect x={cx + width * 0.14} y={horizonY - 210} width={width * 0.22} height={140} rx={14} fill="#0F2C38" stroke={WARM_INK} strokeWidth={5} />
          <path
            d={`M ${cx + width * 0.16} ${horizonY - 140} Q ${cx + width * 0.2} ${horizonY - 175 + Math.sin(activeFrame * 0.2) * 16} ${cx + width * 0.25} ${horizonY - 140} T ${cx + width * 0.34} ${horizonY - 140}`}
            fill="none"
            stroke="#34D399"
            strokeWidth={5}
            strokeLinecap="round"
          />
          {/* Rolled blueprint sheet */}
          <rect x={cx - width * 0.34} y={horizonY - 190} width={160} height={106} rx={8} fill="#E0F2FE" stroke={WARM_INK} strokeWidth={4} />
          <line x1={cx - width * 0.32} y1={horizonY - 150} x2={cx - width * 0.24} y2={horizonY - 150} stroke="#0284C7" strokeWidth={4} />
        </g>
      );
    }

    if (environment === "city_street") {
      return (
        <g>
          {[0.08, 0.24, 0.66, 0.82].map((r, i) => {
            const bx = width * r;
            const bh = 280 + (i % 2) * 120;
            const bw = width * 0.14;
            return (
              <g key={i}>
                <rect x={bx} y={horizonY - bh} width={bw} height={bh} rx={8} fill={i % 2 === 0 ? pal.mid : "#F4C983"} stroke={WARM_INK} strokeWidth={5} />
                <rect x={bx + bw * 0.2} y={horizonY - bh + 44} width={bw * 0.22} height={36} rx={4} fill="#FEF9C3" stroke={WARM_INK} strokeWidth={3} />
                <rect x={bx + bw * 0.58} y={horizonY - bh + 44} width={bw * 0.22} height={36} rx={4} fill="#BAE6FD" stroke={WARM_INK} strokeWidth={3} />
              </g>
            );
          })}
        </g>
      );
    }

    if (environment === "cosmic_rift") {
      return (
        <g>
          <ellipse cx={cx} cy={horizonY - 300} rx={width * 0.28} ry={180} fill={pal.accent} opacity={0.28} />
          <ellipse cx={cx} cy={horizonY - 300} rx={width * 0.18} ry={115} fill="#FEF9C3" opacity={0.44} />
          {[0.18, 0.78].map((r, i) => {
            const mx = width * r;
            const drift = Math.sin(activeFrame * 0.04 + i * 2) * 16;
            return (
              <polygon
                key={i}
                points={`${mx},${horizonY - 390 + drift} ${mx + 44},${horizonY - 290 + drift} ${mx},${horizonY - 170 + drift} ${mx - 44},${horizonY - 290 + drift}`}
                fill={i === 0 ? pal.accent2 : "#38BDF8"}
                stroke={WARM_INK}
                strokeWidth={5}
              />
            );
          })}
        </g>
      );
    }

    if (environment === "throne_hall") {
      return (
        <g>
          {[0.1, 0.28, 0.72, 0.9].map((r, i) => (
            <g key={i}>
              <rect x={width * r - 38} y={horizonY - 460} width={76} height={460} fill={pal.mid} stroke={WARM_INK} strokeWidth={5} />
              <rect x={width * r - 50} y={horizonY - 486} width={100} height={30} rx={5} fill={pal.accent} stroke={WARM_INK} strokeWidth={4} />
            </g>
          ))}
          <path d={`M ${cx - 190} ${horizonY} L ${cx - 190} ${horizonY - 320} A 190 190 0 0 1 ${cx + 190} ${horizonY - 320} L ${cx + 190} ${horizonY}`} fill="#FFF9E6" opacity={0.55} stroke={pal.accent} strokeWidth={7} />
        </g>
      );
    }

    // control_room
    return (
      <g>
        <rect x={cx - width * 0.42} y={horizonY - 220} width={width * 0.84} height={220} rx={18} fill={pal.mid} stroke={WARM_INK} strokeWidth={5.5} />
        {[0.18, 0.38, 0.62, 0.82].map((r, i) => (
          <rect
            key={i}
            x={width * r - 72}
            y={horizonY - 175}
            width={144}
            height={88}
            rx={10}
            fill={i % 2 === 0 ? pal.accent2 : pal.accent}
            stroke={WARM_INK}
            strokeWidth={4}
            opacity={0.78 + 0.14 * Math.sin(activeFrame * 0.12 + i)}
          />
        ))}
        {/* Overhead steel rafters */}
        <line x1={-ov} y1={140} x2={width + ov} y2={140} stroke={WARM_INK} strokeWidth={18} opacity={0.45} />
      </g>
    );
  };

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        display: "block",
        overflow: "visible",
      }}
    >
      <defs>
        <linearGradient id={skyGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={pal.skyTop} />
          <stop offset="100%" stopColor={pal.skyBot} />
        </linearGradient>
        <filter id={fgBlurId} x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="3.8" />
        </filter>
      </defs>

      {/* Full overscan sky backdrop (>= 160px on all edges) */}
      <rect x={-ov} y={-ov} width={width + ov * 2} height={height + ov * 2} fill={`url(#${skyGradId})`} />

      {/* Background plane (0.55x parallax) */}
      <g transform={`translate(${bgShiftX} ${bgShiftY})`}>
        <path
          d={`M ${-ov} ${horizonY} Q ${width * 0.28} ${horizonY - 210} ${width * 0.56} ${horizonY - 120} T ${width + ov} ${horizonY - 165} L ${width + ov} ${horizonY} Z`}
          fill={pal.far}
          opacity={0.78}
        />
        {renderMidProps()}
      </g>

      {/* Midground hero & perspective floor plane (1.0x) */}
      <g
        transform={`translate(${(width * 0.5 + cameraX).toFixed(2)} ${(height * 0.5 + cameraY + angleOffsetY).toFixed(2)}) scale(${angleScale.toFixed(3)}) translate(${(-width * 0.5).toFixed(2)} ${(-height * 0.5).toFixed(2)})`}
      >
        <rect x={-ov} y={horizonY} width={width + ov * 2} height={floorH} fill={pal.floorLight} />
        {[-3, -2, -1, 0, 1, 2, 3].map((k) => (
          <line
            key={k}
            x1={width * 0.5 + k * (width * 0.08)}
            y1={horizonY}
            x2={width * 0.5 + k * (width * 0.26)}
            y2={height + ov}
            stroke={pal.floorDark}
            strokeWidth={3.5}
          />
        ))}
        <line x1={-ov} y1={horizonY} x2={width + ov} y2={horizonY} stroke={WARM_INK} strokeWidth={5.5} />
        {children}
      </g>

      {/* Foreground framing plane (1.35x parallax + gentle optical blur) */}
      <g transform={`translate(${fgShiftX} ${fgShiftY})`} filter={`url(#${fgBlurId})`} opacity={0.85}>
        {framingAngle === "ots" ? (
          <path
            d={`M ${-ov} ${height + ov} L ${-ov} ${height * 0.52} Q ${width * 0.14} ${height * 0.48} ${width * 0.22} ${height + ov} Z`}
            fill={pal.fg}
            opacity={0.78}
          />
        ) : environment === "lab_bench" ? (
          <rect x={-ov} y={height - 130} width={width + ov * 2} height={240} rx={20} fill={pal.fg} opacity={0.72} />
        ) : environment === "city_street" ? (
          <rect x={width - 120} y={height - 320} width={76} height={440} rx={24} fill={pal.fg} opacity={0.74} />
        ) : (
          <>
            <polygon points={`${-ov},${height + ov} ${-ov},${height - 260} 120,${height + ov}`} fill={pal.fg} opacity={0.62} />
            <polygon points={`${width + ov},${height + ov} ${width + ov},${height - 260} ${width - 120},${height + ov}`} fill={pal.fg} opacity={0.62} />
          </>
        )}
      </g>
    </svg>
  );
};
