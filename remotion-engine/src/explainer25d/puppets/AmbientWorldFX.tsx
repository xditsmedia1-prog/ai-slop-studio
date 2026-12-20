import React, { useId } from "react";
import { useCurrentFrame } from "remotion";
import { clamp } from "./puppetCraft";

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

export type AmbientFXLayerId =
  | "volumetric_rays"
  | "ember_drift"
  | "rain_streaks"
  | "ash_fall"
  | "smoke_plumes"
  | "cracked_lens"
  | "tactical_hud_rings";

export type AmbientPlaneMultiplier = 0.45 | 0.75 | 1.0 | 1.3;

export interface AmbientWorldFXProps {
  /** Enabled composable environmental layers. */
  layers: readonly AmbientFXLayerId[];
  /** Canvas width (default `1920` for 16:9; pass `1080` for 9:16). */
  width?: number;
  /** Canvas height (default `1080` for 16:9; pass `1920` for 9:16). */
  height?: number;
  /** Optional explicit frame override; defaults to Remotion `useCurrentFrame()`. */
  frame?: number;
  /** Primary color tint hex (works across both Noir & bright 2D Cartoon palettes). */
  color?: string;
  /** Optional secondary highlight hex. */
  secondaryColor?: string;
  /** Master opacity multiplier (`0..1`, default `1`). */
  opacity?: number;
  /** Audio-reactive or impact energy pulse (`0..1`, default `0`). */
  energyPulse?: number;
  /** Parallax plane multiplier matching 4-plane depth (`0.45 | 0.75 | 1.0 | 1.30`). */
  planeMultiplier?: AmbientPlaneMultiplier;
  cameraX?: number;
  cameraY?: number;
  /** Optional focal center X for tactical reticle / cracked lens origin. */
  focusX?: number;
  /** Optional focal center Y for tactical reticle / cracked lens origin. */
  focusY?: number;
}

/**
 * Shared pure-code deterministic SVG micro-life VFX engine with `>= 180px` overscan bleed,
 * unique `useId()` `<defs>`, single-plane filter discipline, and purely deterministic motion.
 */
export const AmbientWorldFX: React.FC<AmbientWorldFXProps> = ({
  layers,
  width = 1920,
  height = 1080,
  frame: frameProp,
  color = "#FFAE42",
  secondaryColor = "#E0F7FF",
  opacity = 1,
  energyPulse = 0,
  planeMultiplier = 1.0,
  cameraX = 0,
  cameraY = 0,
  focusX,
  focusY,
}) => {
  const uid = sanitizeSvgId(useId());
  const hookFrame = useCurrentFrame();
  const activeFrame = frameProp ?? hookFrame;
  const masterOp = clamp(opacity, 0, 1);
  const pulse = clamp(energyPulse, 0, 1);
  const overscan = 200;

  const shiftX = Number((cameraX * planeMultiplier).toFixed(2));
  const shiftY = Number((cameraY * planeMultiplier).toFixed(2));
  const has = (id: AmbientFXLayerId) => layers.includes(id);

  const fxCx = focusX ?? width * 0.5;
  const fxCy = focusY ?? height * 0.45;
  const smokeBlurId = `amb-smoke-${uid}`;
  const rayGradId = `amb-ray-${uid}`;

  if (layers.length === 0 || masterOp <= 0.005) {
    return null;
  }

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden={true}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        overflow: "visible",
        opacity: masterOp,
      }}
    >
      <defs>
        <linearGradient id={rayGradId} x1="0%" y1="0%" x2="35%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity={0.28 + pulse * 0.22} />
          <stop offset="65%" stopColor={color} stopOpacity={0.07 + pulse * 0.08} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
        {has("smoke_plumes") && (
          <filter id={smokeBlurId} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="22" />
          </filter>
        )}
      </defs>

      <g transform={`translate(${shiftX} ${shiftY})`}>
        {/* 1. Volumetric light shafts */}
        {has("volumetric_rays") && (
          <g opacity={0.82 + pulse * 0.18}>
            {[0.12, 0.36, 0.62, 0.84].map((ratio, idx) => {
              const bx = -overscan + (width + overscan * 2) * ratio;
              const sway = Math.sin(activeFrame * 0.02 + idx * 1.4) * 28;
              const wTop = 95 + (idx % 2) * 55;
              const wBot = 240 + (idx % 2) * 110;
              return (
                <polygon
                  key={`ray-${idx}`}
                  points={`${(bx + sway).toFixed(1)},${-overscan} ${(bx + wTop + sway).toFixed(1)},${-overscan} ${(bx + wBot + 190 + sway).toFixed(1)},${height + overscan} ${(bx + 120 + sway).toFixed(1)},${height + overscan}`}
                  fill={`url(#${rayGradId})`}
                />
              );
            })}
          </g>
        )}

        {/* 2. Low-altitude drifting smoke plumes (single-plane blur) */}
        {has("smoke_plumes") && (
          <g filter={`url(#${smokeBlurId})`} opacity={0.22 + pulse * 0.08}>
            {[0.16, 0.48, 0.78, 1.02].map((ratio, idx) => {
              const sx = -overscan * 0.4 + width * ratio + Math.sin(activeFrame * 0.024 + idx * 1.9) * 58;
              const sy = height * 0.76 + Math.cos(activeFrame * 0.02 + idx) * 22;
              const rx = (width > height ? 340 : 250) + (idx % 2) * 60;
              const ry = height > width ? 92 : 76;
              return (
                <ellipse
                  key={`smk-${idx}`}
                  cx={sx.toFixed(1)}
                  cy={sy.toFixed(1)}
                  rx={rx}
                  ry={ry}
                  fill={idx % 2 === 0 ? color : secondaryColor}
                />
              );
            })}
          </g>
        )}

        {/* 3. Multi-depth curved rising embers */}
        {has("ember_drift") && (
          <g>
            {Array.from({ length: 24 }).map((_, i) => {
              const spanX = width + overscan * 2;
              const spanY = height + overscan * 2;
              const seedX = ((i * 257 + 73) % spanX) - overscan;
              const speed = (2.1 + (i % 5) * 0.85) * (1 + pulse * 0.45);
              const curveX = Math.sin(activeFrame * 0.045 + i * 1.37) * (24 + (i % 3) * 14);
              const y = height + overscan - (((i * 193) + activeFrame * speed) % spanY);
              const r = (2.0 + (i % 4) * 1.25) * (0.85 + planeMultiplier * 0.25);
              const alpha = clamp(0.28 + 0.45 * (0.5 + 0.5 * Math.sin(activeFrame * 0.16 + i)), 0.18, 0.92);
              const fill = i % 3 === 0 ? secondaryColor : color;
              return (
                <g key={`emb-${i}`} opacity={alpha}>
                  <circle cx={(seedX + curveX).toFixed(1)} cy={y.toFixed(1)} r={(r * 2.1).toFixed(1)} fill={fill} opacity={0.26} />
                  <circle cx={(seedX + curveX).toFixed(1)} cy={y.toFixed(1)} r={r.toFixed(1)} fill={fill} />
                </g>
              );
            })}
          </g>
        )}

        {/* 4. Parallax diagonal storm rain streaks */}
        {has("rain_streaks") && (
          <g opacity={0.34 + pulse * 0.12}>
            {Array.from({ length: 28 }).map((_, i) => {
              const spanX = width + overscan * 2;
              const spanY = height + overscan * 2;
              const rx = ((i * 173 - activeFrame * (12 + (i % 3) * 4)) % spanX + spanX) % spanX - overscan;
              const ry = ((i * 241 + activeFrame * (34 + (i % 4) * 7)) % spanY) - overscan;
              const len = 54 + (i % 4) * 18;
              return (
                <line
                  key={`rain-${i}`}
                  x1={rx.toFixed(1)}
                  y1={ry.toFixed(1)}
                  x2={(rx - len * 0.28).toFixed(1)}
                  y2={(ry + len).toFixed(1)}
                  stroke={secondaryColor}
                  strokeWidth={i % 4 === 0 ? 2.8 : 1.7}
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        )}

        {/* 5. Slow tumbling volcanic / incursion ash flakes */}
        {has("ash_fall") && (
          <g opacity={0.56}>
            {Array.from({ length: 20 }).map((_, i) => {
              const spanX = width + overscan * 2;
              const spanY = height + overscan * 2;
              const ax = (((i * 311 + Math.sin(activeFrame * 0.03 + i) * 46) % spanX) + spanX) % spanX - overscan;
              const ay = ((i * 197 + activeFrame * (1.2 + (i % 4) * 0.35)) % spanY) - overscan;
              const rot = (activeFrame * (1.5 + (i % 3)) + i * 37) % 360;
              const sz = 4 + (i % 4) * 2.2;
              return (
                <ellipse
                  key={`ash-${i}`}
                  cx={ax.toFixed(1)}
                  cy={ay.toFixed(1)}
                  rx={sz}
                  ry={sz * 0.45}
                  transform={`rotate(${rot.toFixed(1)} ${ax.toFixed(1)} ${ay.toFixed(1)})`}
                  fill={i % 2 === 0 ? "#CBD5E1" : color}
                  opacity={0.48}
                />
              );
            })}
          </g>
        )}

        {/* 6. Diegetic rotating tactical reticle / telemetry arcs */}
        {has("tactical_hud_rings") && (
          <g transform={`translate(${fxCx.toFixed(1)} ${fxCy.toFixed(1)})`} opacity={0.42 + pulse * 0.34}>
            <circle
              r={155 + pulse * 14}
              fill="none"
              stroke={color}
              strokeWidth={2.5}
              strokeDasharray="48 26 12 20"
              transform={`rotate(${(activeFrame * 0.45).toFixed(2)})`}
            />
            <circle
              r={210 + pulse * 18}
              fill="none"
              stroke={secondaryColor}
              strokeWidth={1.8}
              strokeDasharray="18 32 82 28"
              transform={`rotate(${(-activeFrame * 0.32).toFixed(2)})`}
            />
            <path
              d="M -236 0 L -218 0 M 218 0 L 236 0 M 0 -236 L 0 -218 M 0 218 L 0 236"
              stroke={color}
              strokeWidth={3}
              strokeLinecap="round"
            />
          </g>
        )}

        {/* 7. Subtle corner cracked-lens fracture lines */}
        {has("cracked_lens") && (
          <g opacity={0.42 + pulse * 0.25} stroke={secondaryColor} fill="none" strokeLinecap="round">
            <path
              d={`M ${width - 140} 110 L ${width - 210} 195 L ${width - 165} 290 M ${width - 210} 195 L ${width - 315} 225 M ${width - 140} 110 L ${width - 60} 175 L ${width + 20} 150`}
              strokeWidth={2.4}
            />
            <path
              d={`M ${width - 210} 195 L ${width - 255} 120 M 85 ${height - 160} L 195 ${height - 230} L 285 ${height - 195} M 195 ${height - 230} L 175 ${height - 340}`}
              strokeWidth={1.8}
              opacity={0.7}
            />
          </g>
        )}
      </g>
    </svg>
  );
};
