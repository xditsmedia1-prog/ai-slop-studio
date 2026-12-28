import React, { useId } from "react";
import { clamp, popOvershoot } from "../puppetCraft";
import {
  VERTICAL_CANVAS,
  VERTICAL_SAFE,
  computeAutoFitBadge,
} from "../verticalLayoutSpec";

/* ============================================================================
 * BroPriceLightingFX.tsx — Cinema Lighting, Atmosphere, Depth & Kinetic HUD
 * Pure-code SVG + GPU HTML/CSS gradients (zero backdropFilter, zero % strobes,
 * zero Math.random(), zero external image imports; optional backdropImageSrc
 * slot exposed on BroEnvironmentBackdrop for future Track 7 hybrid plates).
 * ============================================================================ */

export const BRO_INK = "#1A1026";
export const BRO_GOLD = "#FFD84D";
export const BRO_CORAL = "#FF4D5E";
export const BRO_GREEN = "#4ADE80";
export const BRO_CYAN = "#22D3EE";
export const BRO_VIOLET = "#A855F7";
export const BRO_CREAM = "#FFF9EC";

export type BroEnvId =
  | "living_room_spot"
  | "emerald_vault"
  | "ruby_vip"
  | "party_club"
  | "smoky_amber"
  | "attic_museum"
  | "royal_gold_vault"
  | "cyber_teal_lab"
  | "sunset_godrays"
  | "auction_house"
  | "interrogation_bokeh"
  | "victory_gold"
  | "action_street"
  | "violet_cliffhanger";

export type BroGlowTone =
  | "gold"
  | "emerald"
  | "crimson"
  | "neonCyan"
  | "royalViolet"
  | "smokyAmber"
  | "ruby";

function safeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

function hash01(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

const GLOW_PALETTES: Readonly<Record<BroGlowTone, { core: string; mid: string; edge: string }>> = {
  gold: { core: "#FFF3A1", mid: "#FFB703", edge: "#B45309" },
  emerald: { core: "#B7FBD2", mid: "#10B981", edge: "#064E3B" },
  crimson: { core: "#FFC2C7", mid: "#FF3B5C", edge: "#7F1D1D" },
  neonCyan: { core: "#CFFAFE", mid: "#06B6D4", edge: "#164E63" },
  royalViolet: { core: "#F0D8FF", mid: "#A855F7", edge: "#3B0764" },
  smokyAmber: { core: "#FDE68A", mid: "#D97706", edge: "#451A03" },
  ruby: { core: "#FECDD3", mid: "#E11D48", edge: "#4C0519" },
};

/* ============================================================================
 * 1. CINEMATIC RIM GLOW — Multi-stop radial backlight halo separating heroes
 * ============================================================================ */
export interface CinematicRimGlowProps {
  x?: number;
  y?: number;
  radiusX?: number;
  radiusY?: number;
  tone?: BroGlowTone;
  opacity?: number;
  pulseFrame?: number;
  pulseAmp?: number;
}

export const CinematicRimGlow: React.FC<CinematicRimGlowProps> = ({
  x = VERTICAL_CANVAS.centerX,
  y = 800,
  radiusX = 390,
  radiusY = 390,
  tone = "gold",
  opacity = 0.72,
  pulseFrame = 0,
  pulseAmp = 0.06,
}) => {
  const uid = safeId(useId());
  const gradId = `bp-rim-${uid}`;
  const pal = GLOW_PALETTES[tone];
  const breathe = 1 + Math.sin(pulseFrame * 0.1) * pulseAmp;

  return (
    <g pointerEvents="none" opacity={clamp(opacity, 0, 1)}>
      <defs>
        <radialGradient id={gradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={pal.core} stopOpacity={0.95} />
          <stop offset="38%" stopColor={pal.mid} stopOpacity={0.58} />
          <stop offset="72%" stopColor={pal.edge} stopOpacity={0.22} />
          <stop offset="100%" stopColor={pal.edge} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse
        cx={x}
        cy={y}
        rx={radiusX * breathe}
        ry={radiusY * breathe}
        fill={`url(#${gradId})`}
      />
    </g>
  );
};

/* ============================================================================
 * 2. VOLUMETRIC SPOTLIGHT CONE — Angled light beam + dust motes + floor pool
 * ============================================================================ */
export interface VolumetricSpotlightConeProps {
  originX: number;
  originY?: number;
  targetX: number;
  targetY?: number;
  topSpread?: number;
  bottomSpread?: number;
  color?: string;
  opacity?: number;
  frame?: number;
  showFloorPool?: boolean;
  moteCount?: number;
  seed?: number;
}

export const VolumetricSpotlightCone: React.FC<VolumetricSpotlightConeProps> = ({
  originX,
  originY = -120,
  targetX,
  targetY = 1360,
  topSpread = 95,
  bottomSpread = 420,
  color = "#FFE89A",
  opacity = 0.28,
  frame = 0,
  showFloorPool = true,
  moteCount = 12,
  seed = 7,
}) => {
  const uid = safeId(useId());
  const beamId = `bp-beam-${uid}`;
  const poolId = `bp-pool-${uid}`;

  const sway = Math.sin(frame * 0.045 + seed) * 14;
  const tx = targetX + sway;

  const path = [
    `M ${(originX - topSpread * 0.5).toFixed(1)} ${originY}`,
    `L ${(originX + topSpread * 0.5).toFixed(1)} ${originY}`,
    `L ${(tx + bottomSpread * 0.5).toFixed(1)} ${targetY}`,
    `L ${(tx - bottomSpread * 0.5).toFixed(1)} ${targetY}`,
    "Z",
  ].join(" ");

  return (
    <g pointerEvents="none">
      <defs>
        <linearGradient id={beamId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={opacity * 1.45} />
          <stop offset="52%" stopColor={color} stopOpacity={opacity * 0.72} />
          <stop offset="100%" stopColor={color} stopOpacity={opacity * 0.08} />
        </linearGradient>
        <radialGradient id={poolId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={color} stopOpacity={opacity * 1.3} />
          <stop offset="60%" stopColor={color} stopOpacity={opacity * 0.4} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>

      <path d={path} fill={`url(#${beamId})`} />

      {showFloorPool ? (
        <ellipse
          cx={tx}
          cy={targetY - 12}
          rx={bottomSpread * 0.48}
          ry={56}
          fill={`url(#${poolId})`}
        />
      ) : null}

      {/* Floating illuminated dust motes drifting lazily through the shaft */}
      {Array.from({ length: moteCount }).map((_, i) => {
        const u = hash01(seed * 19 + i * 3.1);
        const vBase = hash01(seed * 23 + i * 5.7);
        const v = (vBase + frame * (0.0022 + (i % 3) * 0.0009)) % 1;
        const yPos = originY + 120 + v * (targetY - originY - 180);
        const halfW = topSpread * 0.5 + (bottomSpread * 0.5 - topSpread * 0.5) * v;
        const cx =
          originX +
          (tx - originX) * v +
          (u - 0.5) * halfW * 1.55 +
          Math.sin(frame * 0.05 + i * 1.9) * 18;
        const r = 2.4 + (i % 4) * 1.35;
        const alpha = (0.28 + Math.sin(frame * 0.08 + i * 2.3) * 0.16) * (1 - Math.abs(v - 0.5) * 0.6);
        return (
          <circle
            key={`m-${i}`}
            cx={cx.toFixed(1)}
            cy={yPos.toFixed(1)}
            r={r}
            fill="#FFFDF2"
            opacity={clamp(alpha, 0.06, 0.58)}
          />
        );
      })}
    </g>
  );
};

/* ============================================================================
 * 3. RADIAL COMIC HALFTONE BURST — Spinning sunbeam rays + halftone dot ring
 * ============================================================================ */
export interface RadialComicHalftoneBurstProps {
  cx?: number;
  cy?: number;
  radius?: number;
  rayCount?: number;
  primaryColor?: string;
  secondaryColor?: string;
  opacity?: number;
  frame?: number;
  spinSpeed?: number;
  showHalftoneRing?: boolean;
}

export const RadialComicHalftoneBurst: React.FC<RadialComicHalftoneBurstProps> = ({
  cx = VERTICAL_CANVAS.centerX,
  cy = 810,
  radius = 960,
  rayCount = 16,
  primaryColor = "#FFD84D",
  secondaryColor = "#FF9F1C",
  opacity = 0.28,
  frame = 0,
  spinSpeed = 0.35,
  showHalftoneRing = true,
}) => {
  const uid = safeId(useId());
  const maskId = `bp-ht-m-${uid}`;
  const rotDeg = frame * spinSpeed;
  const step = 360 / Math.max(6, rayCount);

  return (
    <g pointerEvents="none" opacity={clamp(opacity, 0, 1)}>
      <defs>
        <radialGradient id={maskId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={primaryColor} stopOpacity={1} />
          <stop offset="48%" stopColor={secondaryColor} stopOpacity={0.55} />
          <stop offset="100%" stopColor={secondaryColor} stopOpacity={0} />
        </radialGradient>
      </defs>

      <g transform={`translate(${cx}, ${cy}) rotate(${rotDeg.toFixed(2)})`}>
        {Array.from({ length: rayCount }).map((_, i) => {
          const a0 = ((i * step) * Math.PI) / 180;
          const a1 = ((i * step + step * 0.44) * Math.PI) / 180;
          const x1 = Math.cos(a0) * radius;
          const y1 = Math.sin(a0) * radius;
          const x2 = Math.cos(a1) * radius;
          const y2 = Math.sin(a1) * radius;
          return (
            <polygon
              key={`ray-${i}`}
              points={`0,0 ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`}
              fill={`url(#${maskId})`}
              opacity={i % 2 === 0 ? 0.95 : 0.52}
            />
          );
        })}
      </g>

      {showHalftoneRing ? (
        <g opacity={0.55}>
          {[320, 410, 505, 610].map((ringR, rIdx) => {
            const dots = 16 + rIdx * 6;
            const dotR = 4.5 + rIdx * 1.6;
            return Array.from({ length: dots }).map((__, j) => {
              const ang = ((j / dots) * Math.PI * 2) + (rIdx * 0.22) - frame * 0.002 * (rIdx % 2 === 0 ? 1 : -1);
              const dx = cx + Math.cos(ang) * ringR;
              const dy = cy + Math.sin(ang) * ringR;
              return (
                <circle
                  key={`ht-${rIdx}-${j}`}
                  cx={dx.toFixed(1)}
                  cy={dy.toFixed(1)}
                  r={dotR}
                  fill={rIdx % 2 === 0 ? primaryColor : secondaryColor}
                  opacity={0.45 - rIdx * 0.07}
                />
              );
            });
          })}
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
 * 4. FLOATING DEPTH PARTICLES (bg or blurred fg 1.40x parallax elements)
 * ============================================================================ */
export type ParticleTheme =
  | "cash"
  | "sparkles"
  | "smoke"
  | "crashArrows"
  | "cobweb"
  | "math"
  | "embers"
  | "confetti"
  | "speedStreaks"
  | "partyStreamers";

export interface FloatingDepthParticlesProps {
  theme: ParticleTheme;
  layer: "bg" | "fg";
  frame: number;
  count?: number;
  seed?: number;
  opacity?: number;
}

const MATH_GLYPHS = ["+", "×", "₹", "$", "%", "=", "₹", "$"];
const CONFETTI_COLORS = ["#FFD84D", "#FF4D5E", "#4ADE80", "#22D3EE", "#F472B6", "#FFF8E7"];

export const FloatingDepthParticles: React.FC<FloatingDepthParticlesProps> = ({
  theme,
  layer,
  frame,
  count,
  seed = 13,
  opacity,
}) => {
  const isFg = layer === "fg";
  const baseOpacity = opacity ?? (isFg ? 0.82 : 0.42);
  const n = count ?? (theme === "cobweb" ? 2 : isFg ? 9 : 12);

  if (theme === "cobweb") {
    return (
      <g pointerEvents="none" opacity={baseOpacity}>
        {/* Corner silk cobwebs framing the dusty attic collector box */}
        {[-1, 1].map((side) => {
          const ox = side < 0 ? -40 : 1120;
          const oy = -20;
          const sx = side < 0 ? 1 : -1;
          return (
            <g key={`cw-${side}`} transform={`translate(${ox}, ${oy}) scale(${sx}, 1)`}>
              {[0, 1, 2, 3, 4, 5].map((rIdx) => {
                const ang = (rIdx / 5) * (Math.PI * 0.48);
                return (
                  <line
                    key={`cw-s-${rIdx}`}
                    x1={0}
                    y1={0}
                    x2={(Math.cos(ang) * 430).toFixed(1)}
                    y2={(Math.sin(ang) * 430).toFixed(1)}
                    stroke="#E8E4F0"
                    strokeWidth={isFg ? 3.5 : 2}
                    opacity={0.75}
                  />
                );
              })}
              {[110, 185, 265, 345].map((rad, cIdx) => (
                <path
                  key={`cw-r-${cIdx}`}
                  d={`M ${rad} 0 Q ${(rad * 0.85).toFixed(1)} ${(rad * 0.28).toFixed(1)} ${(rad * 0.72).toFixed(1)} ${(rad * 0.68).toFixed(1)} Q ${(rad * 0.36).toFixed(1)} ${(rad * 0.86).toFixed(1)} 0 ${rad}`}
                  fill="none"
                  stroke="#E8E4F0"
                  strokeWidth={isFg ? 2.8 : 1.6}
                  opacity={0.65 - cIdx * 0.08}
                />
              ))}
            </g>
          );
        })}
      </g>
    );
  }

  return (
    <g pointerEvents="none" opacity={baseOpacity}>
      {Array.from({ length: n }).map((_, i) => {
        const u = hash01(seed * 31 + i * 7.3);
        const v0 = hash01(seed * 17 + i * 11.9);
        const sz = isFg ? 1.15 + (i % 3) * 0.32 : 0.58 + (i % 3) * 0.16;
        // Keep fg items hugging outer edges slightly more so hero stays crisp
        const edgeBias = isFg ? (i % 2 === 0 ? 40 + u * 230 : 810 + u * 240) : 60 + u * 960;
        const speedY = 2.4 + (i % 4) * 1.15;

        if (theme === "cash") {
          const x = edgeBias + Math.sin(frame * 0.045 + i * 1.7) * 32;
          const y = ((v0 * 2100 + frame * speedY * (isFg ? 1.45 : 0.85)) % 2140) - 110;
          const rot = Math.sin(frame * 0.06 + i * 2.1) * 28 + (i % 2 === 0 ? -18 : 22);
          return (
            <g
              key={`bill-${i}`}
              transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sz.toFixed(2)})`}
            >
              <rect x={-46} y={-23} width={92} height={46} rx={5} fill="#52C978" stroke={BRO_INK} strokeWidth={3.5} />
              <rect x={-38} y={-16} width={76} height={32} rx={3} fill="none" stroke="#166534" strokeWidth={2.2} />
              <circle cx={0} cy={0} r={11} fill="#86EFAC" stroke="#166534" strokeWidth={2} />
              <text
                x={0}
                y={1}
                textAnchor="middle"
                dominantBaseline="middle"
                fontFamily="ArchivoBlack, sans-serif"
                fontSize={16}
                fontWeight={900}
                fill="#14532D"
              >
                $
              </text>
            </g>
          );
        }

        if (theme === "sparkles" || theme === "embers") {
          const isEmber = theme === "embers";
          const x = (isFg ? edgeBias : 80 + u * 920) + Math.sin(frame * 0.055 + i * 2.3) * 24;
          const rawY = isEmber
            ? 2000 - ((v0 * 2040 + frame * (3.8 + (i % 3) * 1.4)) % 2040)
            : 140 + v0 * 1450 + Math.sin(frame * 0.05 + i) * 32;
          const pulse = 0.68 + Math.sin(frame * 0.14 + i * 1.8) * 0.34;
          const col = isEmber ? (i % 2 === 0 ? "#FFD84D" : "#FF7B29") : i % 2 === 0 ? "#FFF4B0" : "#FFD84D";
          return (
            <g
              key={`sp-${i}`}
              transform={`translate(${x.toFixed(1)}, ${rawY.toFixed(1)}) scale(${(sz * pulse).toFixed(2)})`}
            >
              {isEmber ? (
                <circle cx={0} cy={0} r={9} fill={col} />
              ) : (
                <path
                  d="M 0 -20 L 5 -5 L 20 0 L 5 5 L 0 20 L -5 5 L -20 0 L -5 -5 Z"
                  fill={col}
                  stroke={BRO_INK}
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
              )}
            </g>
          );
        }

        if (theme === "smoke") {
          const sideX = i % 2 === 0 ? -20 + u * 310 : 790 + u * 310;
          const driftX = sideX + Math.sin(frame * 0.03 + i * 1.9) * 28;
          const riseY = 1760 - ((v0 * 1500 + frame * (1.8 + (i % 3) * 0.8)) % 1500);
          const puffR = isFg ? 92 + (i % 3) * 34 : 68 + (i % 3) * 26;
          return (
            <g key={`smk-${i}`} transform={`translate(${driftX.toFixed(1)}, ${riseY.toFixed(1)})`}>
              <circle cx={0} cy={0} r={puffR} fill={isFg ? "#64748B" : "#475569"} opacity={isFg ? 0.32 : 0.25} />
              <circle cx={puffR * 0.45} cy={-puffR * 0.22} r={puffR * 0.72} fill="#94A3B8" opacity={0.18} />
            </g>
          );
        }

        if (theme === "crashArrows") {
          const x = (isFg ? edgeBias : 80 + u * 920) + ((frame * 2.2) % 60) - 30;
          const y = ((v0 * 1950 + frame * (5.2 + (i % 3) * 1.5)) % 2050) - 100;
          return (
            <g
              key={`cr-${i}`}
              transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(32) scale(${sz.toFixed(2)})`}
            >
              <path
                d="M -32 -10 L 8 -10 L 8 -22 L 36 0 L 8 22 L 8 10 L -32 10 Z"
                fill="#FF4D5E"
                stroke={BRO_INK}
                strokeWidth={3}
                strokeLinejoin="round"
              />
            </g>
          );
        }

        if (theme === "math") {
          const glyph = MATH_GLYPHS[i % MATH_GLYPHS.length];
          const x = (isFg ? edgeBias : 80 + u * 920) + Math.sin(frame * 0.04 + i) * 22;
          const y = 160 + v0 * 1450 + Math.cos(frame * 0.035 + i * 1.5) * 34;
          const rot = Math.sin(frame * 0.04 + i * 2) * 18;
          return (
            <text
              key={`mg-${i}`}
              x={x.toFixed(1)}
              y={y.toFixed(1)}
              textAnchor="middle"
              dominantBaseline="middle"
              transform={`rotate(${rot.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})`}
              fontFamily="ArchivoBlack, sans-serif"
              fontSize={Math.round(54 * sz)}
              fontWeight={900}
              fill={i % 2 === 0 ? "#FFD84D" : "#38E8FF"}
              stroke={BRO_INK}
              strokeWidth={4}
              paintOrder="stroke fill"
              opacity={isFg ? 0.56 : 0.34}
            >
              {glyph}
            </text>
          );
        }

        if (theme === "confetti" || theme === "partyStreamers") {
          const isRibbon = theme === "partyStreamers";
          // Keep partyStreamers strictly in outer side margins so ribbons never cross central text/badges!
          const x = isRibbon
            ? (i % 2 === 0 ? 32 + u * 125 : 922 + u * 125) + Math.sin(frame * 0.06 + i * 1.4) * 18
            : (isFg ? (i % 2 === 0 ? 40 + u * 340 : 700 + u * 340) : 40 + u * 1000) + Math.sin(frame * 0.07 + i * 1.4) * 38;
          const y = ((v0 * 2040 + frame * (isRibbon ? 3.5 : 5.4 + (i % 3) * 1.8)) % 2100) - 90;
          const rot = (frame * (2.6 + (i % 4)) + i * 47) % 360;
          const col = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
          return (
            <g
              key={`cf-${i}`}
              transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sz.toFixed(2)})`}
            >
              {isRibbon ? (
                <path
                  d="M -38 0 Q -18 -16 0 0 Q 18 16 38 0"
                  fill="none"
                  stroke={col}
                  strokeWidth={8.5}
                  strokeLinecap="round"
                />
              ) : (
                <rect x={-16} y={-8} width={32} height={16} rx={3} fill={col} stroke={BRO_INK} strokeWidth={2.5} />
              )}
            </g>
          );
        }

        // speedStreaks
        const sy = 140 + v0 * 1580;
        const len = 180 + (i % 4) * 90;
        const sx = 1280 - ((u * 1400 + frame * 36) % 1620);
        return (
          <line
            key={`ss-${i}`}
            x1={sx.toFixed(1)}
            y1={sy.toFixed(1)}
            x2={(sx + len).toFixed(1)}
            y2={(sy - len * 0.14).toFixed(1)}
            stroke={i % 2 === 0 ? "#FFF8DC" : "#FFD84D"}
            strokeWidth={isFg ? 7 : 4}
            strokeLinecap="round"
            opacity={isFg ? 0.6 : 0.42}
          />
        );
      })}
    </g>
  );
};

/* ============================================================================
 * 5. BRO ENVIRONMENT BACKDROP — 14 rich distinct comedy worlds + hybrid plate slot
 * ============================================================================ */
export interface BroEnvironmentBackdropProps {
  env: BroEnvId;
  frame: number;
  /** Optional Track 7 illustrated plate image path (hybrid-ready slot). */
  backdropImageSrc?: string;
}

const ENV_META: Readonly<Record<BroEnvId, { top: string; bot: string; floor: string; floorAlt: string; rayA: string; rayB: string }>> = {
  living_room_spot: { top: "#201B3B", bot: "#3E3168", floor: "#5E3F2C", floorAlt: "#4B3021", rayA: "#FFD84D", rayB: "#FF9F1C" },
  emerald_vault: { top: "#064E3B", bot: "#10B981", floor: "#0B3D30", floorAlt: "#145341", rayA: "#A7F3D0", rayB: "#FFD84D" },
  ruby_vip: { top: "#4C0519", bot: "#9F1239", floor: "#3B0A18", floorAlt: "#5C1329", rayA: "#FFD84D", rayB: "#FB7185" },
  party_club: { top: "#24104A", bot: "#6D28D9", floor: "#1B1136", floorAlt: "#311B5E", rayA: "#F472B6", rayB: "#FFB703" },
  smoky_amber: { top: "#1E293B", bot: "#475569", floor: "#282220", floorAlt: "#3A312B", rayA: "#FBBF24", rayB: "#94A3B8" },
  attic_museum: { top: "#2E2118", bot: "#5C402B", floor: "#3B281B", floorAlt: "#4E3624", rayA: "#FDE68A", rayB: "#D97706" },
  royal_gold_vault: { top: "#1E1B4B", bot: "#4338CA", floor: "#1C1838", floorAlt: "#2E2563", rayA: "#FFD84D", rayB: "#F59E0B" },
  cyber_teal_lab: { top: "#082F49", bot: "#0E7490", floor: "#062033", floorAlt: "#0D4463", rayA: "#22D3EE", rayB: "#FFD84D" },
  sunset_godrays: { top: "#D94646", bot: "#FFB703", floor: "#92400E", floorAlt: "#B45309", rayA: "#FFFBEB", rayB: "#FFD84D" },
  auction_house: { top: "#380D1B", bot: "#6B1932", floor: "#2B1914", floorAlt: "#47271D", rayA: "#FFD84D", rayB: "#FF4D5E" },
  interrogation_bokeh: { top: "#0F172A", bot: "#241A47", floor: "#18132B", floorAlt: "#261E45", rayA: "#FDE68A", rayB: "#38E8FF" },
  victory_gold: { top: "#7C2D12", bot: "#D97706", floor: "#5B210B", floorAlt: "#78350F", rayA: "#FFFBEB", rayB: "#FFD84D" },
  action_street: { top: "#0284C7", bot: "#38BDF8", floor: "#475569", floorAlt: "#64748B", rayA: "#FEF08A", rayB: "#FFFFFF" },
  violet_cliffhanger: { top: "#1E1038", bot: "#581C87", floor: "#160B29", floorAlt: "#2D1652", rayA: "#E879F9", rayB: "#FFD84D" },
};

export const BroEnvironmentBackdrop: React.FC<BroEnvironmentBackdropProps> = ({
  env,
  frame,
  backdropImageSrc,
}) => {
  const uid = safeId(useId());
  const bgGradId = `bp-env-${uid}`;
  const meta = ENV_META[env];
  const horizonY = VERTICAL_SAFE.stageBand.horizonY;

  if (backdropImageSrc) {
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          backgroundImage: `url(${backdropImageSrc})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
    );
  }

  return (
    <svg
      viewBox="-240 -240 1560 2400"
      style={{ position: "absolute", inset: "-240px", width: "1560px", height: "2400px", overflow: "visible" }}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={bgGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={meta.top} />
          <stop offset="72%" stopColor={meta.bot} />
          <stop offset="100%" stopColor={meta.floor} />
        </linearGradient>
      </defs>

      {/* Overscanned full-bleed painted wall/sky backdrop */}
      <rect x={-240} y={-240} width={1560} height={2400} fill={`url(#${bgGradId})`} />

      {/* Subtle architectural / graphic wallpaper texture per environment */}
      {env === "living_room_spot" ? (
        <g opacity={0.22}>
          {Array.from({ length: 12 }).map((_, i) => (
            <rect key={`wp-${i}`} x={-200 + i * 130} y={-200} width={44} height={1580} fill="#FFF3C4" opacity={i % 2 === 0 ? 0.3 : 0.14} />
          ))}
          <rect x={-240} y={1140} width={1560} height={260} fill="#2A1F47" stroke={BRO_INK} strokeWidth={4} />
          <line x1={-240} y1={1168} x2={1320} y2={1168} stroke="#8B6E4E" strokeWidth={8} />
        </g>
      ) : null}

      {env === "emerald_vault" ? (
        <g opacity={0.38}>
          <circle cx={540} cy={790} r={470} fill="none" stroke="#6EE7B7" strokeWidth={28} />
          <circle cx={540} cy={790} r={390} fill="#064E3B" stroke="#34D399" strokeWidth={12} strokeDasharray="36 22" transform={`rotate(${(frame * 0.25).toFixed(1)} 540 790)`} />
          {Array.from({ length: 8 }).map((_, i) => {
            const ang = ((i * 45 + frame * 0.25) * Math.PI) / 180;
            return (
              <line
                key={`vk-${i}`}
                x1={540}
                y1={790}
                x2={(540 + Math.cos(ang) * 380).toFixed(1)}
                y2={(790 + Math.sin(ang) * 380).toFixed(1)}
                stroke="#A7F3D0"
                strokeWidth={14}
                opacity={0.45}
              />
            );
          })}
        </g>
      ) : null}

      {env === "ruby_vip" || env === "auction_house" ? (
        <g opacity={0.55}>
          {Array.from({ length: 11 }).map((_, i) => {
            const x = -180 + i * 136;
            return (
              <path
                key={`cur-${i}`}
                d={`M ${x} -200 Q ${x + 36} 620 ${x + 8} ${horizonY} L ${x + 128} ${horizonY} Q ${x + 92} 620 ${x + 136} -200 Z`}
                fill={i % 2 === 0 ? "#2E0511" : "#6D112C"}
                stroke={BRO_INK}
                strokeWidth={3}
              />
            );
          })}
          {/* Gold valance arch */}
          <path d="M -240 -60 Q 150 220 540 120 Q 930 220 1320 -60 L 1320 -240 L -240 -240 Z" fill="#8C1D40" stroke={BRO_INK} strokeWidth={6} />
          <path d="M -240 -60 Q 150 220 540 120 Q 930 220 1320 -60" fill="none" stroke={BRO_GOLD} strokeWidth={12} />
        </g>
      ) : null}

      {env === "party_club" ? (
        <g>
          {/* Sweeping disco club shafts */}
          <polygon points="140,-100 320,-100 940,1420 560,1420" fill="#F472B6" opacity={0.18} transform={`rotate(${(Math.sin(frame * 0.06) * 9).toFixed(1)} 230 -100)`} />
          <polygon points="760,-100 940,-100 420,1420 80,1420" fill="#FFB703" opacity={0.18} transform={`rotate(${(Math.cos(frame * 0.05) * 9).toFixed(1)} 850 -100)`} />
          {/* Hanging disco ball */}
          <line x1={540} y1={-120} x2={540} y2={195} stroke="#CBD5E1" strokeWidth={5} />
          <circle cx={540} cy={225} r={54} fill="#E2E8F0" stroke={BRO_INK} strokeWidth={4} opacity={0.55} />
        </g>
      ) : null}

      {env === "smoky_amber" ? (
        <g opacity={0.38}>
          {/* Industrial vent louvers */}
          {Array.from({ length: 12 }).map((_, i) => (
            <rect key={`lv-${i}`} x={120} y={140 + i * 74} width={840} height={24} rx={6} fill="#0F172A" stroke="#64748B" strokeWidth={3} />
          ))}
        </g>
      ) : null}

      {env === "attic_museum" ? (
        <g opacity={0.36}>
          {Array.from({ length: 10 }).map((_, i) => (
            <rect key={`plk-${i}`} x={-220 + i * 160} y={-200} width={152} height={1600} fill={i % 2 === 0 ? "#3A2618" : "#493120"} stroke="#21140C" strokeWidth={4} />
          ))}
          <rect x={40} y={980} width={1000} height={42} rx={6} fill="#6D4527" stroke={BRO_INK} strokeWidth={4} />
        </g>
      ) : null}

      {env === "cyber_teal_lab" ? (
        <g opacity={0.32}>
          {Array.from({ length: 14 }).map((_, i) => (
            <line key={`cg-h-${i}`} x1={-240} y1={120 + i * 100} x2={1320} y2={120 + i * 100} stroke="#22D3EE" strokeWidth={2.5} />
          ))}
          {Array.from({ length: 14 }).map((_, i) => (
            <line key={`cg-v-${i}`} x1={-180 + i * 115} y1={-240} x2={-180 + i * 115} y2={horizonY} stroke="#22D3EE" strokeWidth={2.5} />
          ))}
          <circle cx={540} cy={800} r={430} fill="none" stroke="#22D3EE" strokeWidth={6} strokeDasharray="48 18" transform={`rotate(${(-frame * 0.6).toFixed(1)} 540 800)`} />
          <circle cx={540} cy={800} r={340} fill="none" stroke={BRO_GOLD} strokeWidth={4} strokeDasharray="24 20" transform={`rotate(${(frame * 0.85).toFixed(1)} 540 800)`} />
        </g>
      ) : null}

      {env === "royal_gold_vault" ? (
        <g opacity={0.4}>
          <path d="M 110 1380 L 110 520 Q 540 160 970 520 L 970 1380" fill="none" stroke={BRO_GOLD} strokeWidth={18} />
          <path d="M 180 1380 L 180 560 Q 540 245 900 560 L 900 1380" fill="none" stroke="#F59E0B" strokeWidth={8} strokeDasharray="28 16" />
        </g>
      ) : null}

      {env === "sunset_godrays" ? (
        <g opacity={0.9}>
          {/* Stylized fluffy golden-rimmed comic clouds */}
          <g transform={`translate(${(Math.sin(frame * 0.02) * 18).toFixed(1)}, 0)`}>
            <ellipse cx={160} cy={1060} rx={210} ry={92} fill="#FFFBEB" stroke={BRO_INK} strokeWidth={4} opacity={0.92} />
            <ellipse cx={260} cy={990} rx={130} ry={82} fill="#FFFBEB" stroke={BRO_INK} strokeWidth={4} opacity={0.92} />
            <ellipse cx={910} cy={1080} rx={230} ry={96} fill="#FFFBEB" stroke={BRO_INK} strokeWidth={4} opacity={0.92} />
            <ellipse cx={800} cy={1000} rx={135} ry={84} fill="#FFFBEB" stroke={BRO_INK} strokeWidth={4} opacity={0.92} />
          </g>
        </g>
      ) : null}

      {env === "interrogation_bokeh" ? (
        <g opacity={0.34}>
          {[
            [200, 420, 88, "#FDE68A"],
            [860, 380, 110, "#38E8FF"],
            [180, 940, 120, "#A855F7"],
            [890, 980, 95, "#FFD84D"],
            [520, 310, 74, "#FF4D5E"],
          ].map(([bx, by, br, col], i) => (
            <circle
              key={`bk-${i}`}
              cx={Number(bx) + Math.sin(frame * 0.025 + i) * 16}
              cy={Number(by) + Math.cos(frame * 0.03 + i * 1.4) * 14}
              r={Number(br)}
              fill={String(col)}
              opacity={0.45}
            />
          ))}
        </g>
      ) : null}

      {env === "action_street" ? (
        <g opacity={0.45}>
          {/* Slanted comic speed stripes & bold city blocks */}
          {Array.from({ length: 8 }).map((_, i) => {
            const x = -120 + i * 180 - ((frame * 14) % 180);
            return (
              <polygon
                key={`st-${i}`}
                points={`${x},120 ${x + 68},120 ${x - 190},1380 ${x - 258},1380`}
                fill="#FFFFFF"
                opacity={0.28}
              />
            );
          })}
          {/* Cartoon storefront silhouettes scrolling horizontally */}
          {Array.from({ length: 7 }).map((_, i) => {
            const bx = -200 + ((i * 250 - frame * 8) % 1750 + 1750) % 1750;
            const bh = 240 + (i % 3) * 110;
            return (
              <rect
                key={`bld-${i}`}
                x={bx}
                y={horizonY - bh}
                width={210}
                height={bh}
                rx={12}
                fill="#0369A1"
                stroke={BRO_INK}
                strokeWidth={5}
              />
            );
          })}
        </g>
      ) : null}

      {env === "violet_cliffhanger" ? (
        <g opacity={0.24}>
          {[
            [210, 480, 180, -14],
            [880, 520, 210, 16],
            [230, 990, 140, 12],
            [840, 1020, 160, -10],
          ].map(([qx, qy, qs, qr], i) => (
            <text
              key={`vq-${i}`}
              x={qx}
              y={qy + Math.sin(frame * 0.05 + i) * 14}
              textAnchor="middle"
              dominantBaseline="middle"
              transform={`rotate(${qr} ${qx} ${qy})`}
              fontFamily="ArchivoBlack, sans-serif"
              fontSize={qs}
              fontWeight={900}
              fill="#E879F9"
            >
              ?
            </text>
          ))}
        </g>
      ) : null}

      {/* Spinning comic action sunburst for high-craft corner-to-corner richness */}
      <RadialComicHalftoneBurst
        cx={540}
        cy={790}
        radius={1100}
        rayCount={18}
        primaryColor={meta.rayA}
        secondaryColor={meta.rayB}
        opacity={env === "sunset_godrays" || env === "victory_gold" ? 0.56 : 0.22}
        frame={frame}
        spinSpeed={env === "victory_gold" ? 0.6 : 0.28}
        showHalftoneRing={env !== "attic_museum" && env !== "smoky_amber"}
      />

      {/* Grounded perspective floor below horizonY = 1380 */}
      <rect x={-240} y={horizonY} width={1560} height={780} fill={meta.floor} stroke={BRO_INK} strokeWidth={5} />
      {Array.from({ length: 12 }).map((_, i) => {
        const xBot = -240 + i * 165;
        const xTop = 540 + (xBot - 540) * 0.44;
        return (
          <line
            key={`fp-${i}`}
            x1={xTop.toFixed(1)}
            y1={horizonY}
            x2={xBot.toFixed(1)}
            y2={2160}
            stroke={meta.floorAlt}
            strokeWidth={6}
            opacity={0.78}
          />
        );
      })}
      {[42, 118, 224, 360].map((dy, i) => (
        <line
          key={`fh-${i}`}
          x1={-240}
          y1={horizonY + dy}
          x2={1320}
          y2={horizonY + dy}
          stroke={meta.floorAlt}
          strokeWidth={4}
          opacity={0.55}
        />
      ))}
    </svg>
  );
};

/* ============================================================================
 * 6. KINETIC PRICE TAG POP — 3D-layered cartoon price tag + swaying string
 * ============================================================================ */
export interface KineticPriceTagPopProps {
  x: number;
  y: number;
  priceText: string;
  subLabel?: string;
  strikeOldText?: string;
  fill?: string;
  textColor?: string;
  accentColor?: string;
  rotationDeg?: number;
  frame: number;
  enterFrame?: number;
  maxWidth?: number;
  showString?: boolean;
}

export const KineticPriceTagPop: React.FC<KineticPriceTagPopProps> = ({
  x,
  y,
  priceText,
  subLabel,
  strikeOldText,
  fill = BRO_GOLD,
  textColor = BRO_INK,
  accentColor = BRO_GREEN,
  rotationDeg = -6,
  frame,
  enterFrame = 0,
  maxWidth = 420,
  showString = true,
}) => {
  const uid = safeId(useId());
  const glossId = `bp-tg-${uid}`;
  const reveal = frame < enterFrame ? 0 : popOvershoot(frame, enterFrame, 10);
  if (reveal <= 0.01) return null;

  const fit = computeAutoFitBadge(priceText, {
    maxWidth: Math.min(640, maxWidth),
    baseFontSize: 58,
    padX: 52,
    padY: 18,
  });
  const tagW = Math.max(250, fit.width + 26);
  const tagH = Math.max(110, fit.height + (subLabel ? 36 : 12) + (strikeOldText ? 28 : 0));
  const hw = tagW * 0.5;
  const hh = tagH * 0.5;
  const sway = Math.sin((frame - enterFrame) * 0.14) * 3.5;

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${(rotationDeg + sway).toFixed(2)}) scale(${reveal.toFixed(3)})`}>
      <defs>
        <linearGradient id={glossId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.48} />
          <stop offset="42%" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="100%" stopColor="#000000" stopOpacity={0.14} />
        </linearGradient>
      </defs>

      {/* Swaying loop string */}
      {showString ? (
        <path
          d={`M ${-hw + 22} 0 Q ${-hw - 36} -24 ${-hw - 58} -68 Q ${-hw - 12} -56 ${-hw + 18} -4`}
          fill="none"
          stroke={BRO_CREAM}
          strokeWidth={6}
          strokeLinecap="round"
        />
      ) : null}

      {/* Heavy 3D comic drop shadow */}
      <path
        d={`M ${-hw + 32 + 7} ${-hh + 9} L ${hw + 7} ${-hh + 9} L ${hw + 7} ${hh + 9} L ${-hw + 32 + 7} ${hh + 9} L ${-hw + 7} 9 Z`}
        fill={BRO_INK}
        opacity={0.78}
      />

      {/* Main chunky price-tag body with clipped left eyelet nose */}
      <path
        d={`M ${-hw + 32} ${-hh} L ${hw} ${-hh} L ${hw} ${hh} L ${-hw + 32} ${hh} L ${-hw} 0 Z`}
        fill={fill}
        stroke={BRO_INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <path
        d={`M ${-hw + 32} ${-hh} L ${hw} ${-hh} L ${hw} ${hh} L ${-hw + 32} ${hh} L ${-hw} 0 Z`}
        fill={`url(#${glossId})`}
      />

      {/* Punched brass eyelet */}
      <circle cx={-hw + 30} cy={0} r={14} fill="#1A1026" stroke={BRO_CREAM} strokeWidth={4} />
      <circle cx={-hw + 30} cy={0} r={6} fill="#3B2B52" />

      {/* Slashed old price if discounted ($550K -> $275K) */}
      {strikeOldText ? (
        <g transform={`translate(14, ${-hh + 28})`}>
          <text
            x={0}
            y={0}
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="ArchivoBlack, sans-serif"
            fontSize={28}
            fontWeight={900}
            fill={textColor}
            opacity={0.72}
          >
            {strikeOldText}
          </text>
          <line x1={-76} y1={2} x2={76} y2={-4} stroke={BRO_CORAL} strokeWidth={6} strokeLinecap="round" />
        </g>
      ) : null}

      {/* Main bold auto-fitted price figure */}
      <text
        x={14}
        y={strikeOldText ? (subLabel ? 2 : 12) : subLabel ? -12 : 4}
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily="ArchivoBlack, Anton, sans-serif"
        fontSize={fit.fontSize}
        fontWeight={900}
        fill={textColor}
        letterSpacing="0.01em"
      >
        {priceText}
      </text>

      {/* Bottom ribbon subLabel */}
      {subLabel ? (
        <g transform={`translate(14, ${hh - 26})`}>
          <rect
            x={-Math.min(hw - 42, Math.max(96, subLabel.length * 10 + 28))}
            y={-18}
            width={Math.min(tagW - 84, Math.max(192, subLabel.length * 20 + 56))}
            height={36}
            rx={18}
            fill={accentColor}
            stroke={BRO_INK}
            strokeWidth={4}
          />
          <text
            x={0}
            y={1}
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="ArchivoBlack, sans-serif"
            fontSize={21}
            fontWeight={900}
            fill={accentColor === BRO_CORAL ? "#FFFFFF" : BRO_INK}
            letterSpacing="0.05em"
          >
            {subLabel.toUpperCase()}
          </text>
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
 * 7. AUTO-FIT HEADER BADGE — Dead-center x=540 inside badgeBand [250..390]
 * ============================================================================ */
export interface AutoFitHeaderBadgeProps {
  text: string;
  x?: number;
  y?: number;
  fill?: string;
  textColor?: string;
  rotationDeg?: number;
  frame: number;
  enterFrame?: number;
  maxWidth?: number;
  baseFontSize?: number;
  marqueeBulbs?: boolean;
}

export const AutoFitHeaderBadge: React.FC<AutoFitHeaderBadgeProps> = ({
  text,
  x = VERTICAL_CANVAS.centerX,
  y = 310,
  fill = BRO_GOLD,
  textColor = BRO_INK,
  rotationDeg = -1.5,
  frame,
  enterFrame = 0,
  maxWidth = 710,
  baseFontSize = 48,
  marqueeBulbs = false,
}) => {
  const reveal = frame < enterFrame ? 0 : popOvershoot(frame, enterFrame, 9);
  if (reveal <= 0.01) return null;

  const fit = computeAutoFitBadge(text, {
    maxWidth,
    baseFontSize,
    padX: 44,
    padY: 16,
  });
  const w = fit.width;
  const h = fit.height;
  const pulse = 1 + Math.sin(frame * 0.14) * 0.02;

  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${rotationDeg.toFixed(2)}) scale(${(reveal * pulse).toFixed(3)})`}
    >
      {/* Extruded 3D ink shadow */}
      <rect x={-w * 0.5 + 6} y={-h * 0.5 + 8} width={w} height={h} rx={20} fill={BRO_INK} />
      <rect x={-w * 0.5} y={-h * 0.5} width={w} height={h} rx={20} fill={fill} stroke={BRO_INK} strokeWidth={6} />
      {/* Glossy top highlight bar */}
      <rect
        x={-w * 0.5 + 14}
        y={-h * 0.5 + 8}
        width={w - 28}
        height={Math.max(12, h * 0.24)}
        rx={10}
        fill="#FFFFFF"
        opacity={0.32}
      />

      {marqueeBulbs
        ? Array.from({ length: 12 }).map((_, i) => {
            const bx = -w * 0.5 + 24 + (i / 11) * (w - 48);
            const lit = Math.sin(frame * 0.38 + i * 1.1) > 0;
            return (
              <React.Fragment key={`mb-${i}`}>
                <circle cx={bx} cy={-h * 0.5 + 5} r={5.5} fill={lit ? "#FFFBEB" : "#B45309"} stroke={BRO_INK} strokeWidth={2} />
                <circle cx={bx} cy={h * 0.5 - 5} r={5.5} fill={!lit ? "#FFFBEB" : "#B45309"} stroke={BRO_INK} strokeWidth={2} />
              </React.Fragment>
            );
          })
        : null}

      <text
        x={0}
        y={3}
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily="ArchivoBlack, Anton, sans-serif"
        fontSize={fit.fontSize}
        fontWeight={900}
        fill={textColor}
        letterSpacing="0.03em"
      >
        {text.toUpperCase()}
      </text>
    </g>
  );
};

/* ============================================================================
 * 8. RUNNING MONEY ODOMETER — Dead-center upper counter clear of watermark & badges
 * ============================================================================ */
export interface RunningMoneyOdometerProps {
  valueText: string;
  tone?: "gold" | "green" | "crash" | "cyan";
  frame: number;
  label?: string;
}

export const RunningMoneyOdometer: React.FC<RunningMoneyOdometerProps> = ({
  valueText,
  tone = "green",
  frame,
  label = "BRO VALUE",
}) => {
  const isCrash = tone === "crash";
  const accent =
    tone === "gold"
      ? BRO_GOLD
      : tone === "crash"
        ? BRO_CORAL
        : tone === "cyan"
          ? BRO_CYAN
          : BRO_GREEN;
  const jitterX = isCrash ? Math.sin(frame * 1.6) * 4 : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: VERTICAL_SAFE.minX,
        width: VERTICAL_SAFE.contentWidth,
        top: 192,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 46,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "5px 20px",
          borderRadius: 999,
          backgroundColor: "#1A1026",
          border: `4px solid ${accent}`,
          boxShadow: `0 5px 0 ${BRO_INK}, 0 0 18px ${accent}55`,
          transform: `translateX(${jitterX.toFixed(1)}px)`,
        }}
      >
        <span
          style={{
            fontFamily: "InstrumentSans, Inter, sans-serif",
            fontSize: 15,
            fontWeight: 800,
            letterSpacing: "0.09em",
            color: "#CBD5E1",
            textTransform: "uppercase",
          }}
        >
          {label}
        </span>
        <span
          style={{
            fontFamily: "ArchivoBlack, JetBrainsMono, monospace",
            fontSize: 23,
            fontWeight: 900,
            color: accent,
            letterSpacing: "0.02em",
            whiteSpace: "nowrap",
          }}
        >
          {valueText}
        </span>
      </div>
    </div>
  );
};

/* ============================================================================
 * 9. SCREEN-SPACE AUTO-FIT HEADER BADGE — Never zooms into odometer/watermark!
 * Placed inside VirtualCamera25D `overlay` at exact screen y = 266..352,
 * dead-center x = 540 inside [170..910].
 * ============================================================================ */
export const ScreenHeaderBadge: React.FC<AutoFitHeaderBadgeProps> = (props) => {
  const topY = props.y ?? 308;
  return (
    <svg
      viewBox={`0 0 ${VERTICAL_CANVAS.width} ${VERTICAL_CANVAS.height}`}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 45,
      }}
    >
      <AutoFitHeaderBadge {...props} x={VERTICAL_CANVAS.centerX} y={topY} />
    </svg>
  );
};
