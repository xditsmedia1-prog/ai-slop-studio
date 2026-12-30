import React, { useId } from "react";
import { tsbHash, tsbSanitizeId } from "./tsbTypes";

/* ============================================================================
 * tsbAtmosphere.tsx — Pure-Code SVG Depth, Rain, Glass & Lighting Engine
 * - Gives 2D flat-vector puppet scenes the rich optical depth & emotion seen
 *   in IMG_2705 (foggy glass, warm amber lamp pools) & IMG_2706 (golden sunbeams).
 * - Strictly useId()-scoped, zero backdropFilter, zero Math.random(), zero strobes.
 * ============================================================================ */

export interface RainStreaksLayerProps {
  frame: number;
  width?: number;
  height?: number;
  count?: number;
  speed?: number;
  slantDeg?: number;
  color?: string;
  opacity?: number;
  strokeWidth?: number;
  lengthMin?: number;
  lengthMax?: number;
  seed?: number;
}

/** Layered diagonal falling rain streaks (reused on bg/mid/fg parallax planes). */
export const RainStreaksLayer: React.FC<RainStreaksLayerProps> = ({
  frame,
  width = 1080,
  height = 1920,
  count = 46,
  speed = 38,
  slantDeg = -13,
  color = "#D6ECF7",
  opacity = 0.45,
  strokeWidth = 2.2,
  lengthMin = 38,
  lengthMax = 96,
  seed = 7,
}) => {
  const rad = (slantDeg * Math.PI) / 180;
  const dx = Math.sin(rad);
  const dy = Math.cos(rad);
  const padX = 260;
  const padY = 260;
  const spanX = width + padX * 2;
  const spanY = height + padY * 2;

  return (
    <g opacity={opacity} pointerEvents="none">
      {Array.from({ length: count }).map((_, i) => {
        const h1 = tsbHash(seed * 97 + i * 13.7);
        const h2 = tsbHash(seed * 41 + i * 29.3);
        const h3 = tsbHash(seed * 19 + i * 7.1);
        const len = lengthMin + h3 * (lengthMax - lengthMin);
        const fallSpeed = speed * (0.78 + h2 * 0.48);
        const rawY = (h2 * spanY + frame * fallSpeed) % spanY;
        const y = rawY - padY;
        const x = ((h1 * spanX + frame * fallSpeed * dx * 0.92) % spanX + spanX) % spanX - padX;
        const sw = strokeWidth * (0.65 + h3 * 0.72);
        const op = 0.35 + h1 * 0.65;
        return (
          <line
            key={`rs-${i}`}
            x1={x.toFixed(1)}
            y1={y.toFixed(1)}
            x2={(x + dx * len).toFixed(1)}
            y2={(y + dy * len).toFixed(1)}
            stroke={color}
            strokeWidth={sw.toFixed(2)}
            strokeLinecap="round"
            opacity={op.toFixed(2)}
          />
        );
      })}
    </g>
  );
};

export interface PuddleRipplesProps {
  frame: number;
  spots: ReadonlyArray<{ x: number; y: number; rx: number; ry: number; phase: number; period?: number }>;
  color?: string;
  opacity?: number;
}

/** Expanding concentric oval raindrop ripples across wet asphalt & curb puddles. */
export const PuddleRipples: React.FC<PuddleRipplesProps> = ({
  frame,
  spots,
  color = "#E3F2FA",
  opacity = 0.52,
}) => (
  <g pointerEvents="none" opacity={opacity}>
    {spots.map((s, idx) => {
      const period = s.period ?? 34;
      const t = ((frame + s.phase) % period) / period;
      const rx = s.rx * (0.2 + t * 0.9);
      const ry = s.ry * (0.2 + t * 0.9);
      const alpha = (1 - t) * (1 - t);
      return (
        <ellipse
          key={`pr-${idx}`}
          cx={s.x}
          cy={s.y}
          rx={rx.toFixed(1)}
          ry={ry.toFixed(1)}
          fill="none"
          stroke={color}
          strokeWidth={(2.8 - t * 1.4).toFixed(2)}
          opacity={alpha.toFixed(3)}
        />
      );
    })}
  </g>
);

export interface StreetlampGlowConeProps {
  x: number;
  y: number;
  floorY: number;
  topWidth?: number;
  bottomWidth?: number;
  color?: string;
  opacity?: number;
  frame?: number;
  showMotes?: boolean;
}

/** Volumetric angled amber streetlamp light cone + soft ground pool + drifting motes. */
export const StreetlampGlowCone: React.FC<StreetlampGlowConeProps> = ({
  x,
  y,
  floorY,
  topWidth = 68,
  bottomWidth = 540,
  color = "#FFC970",
  opacity = 0.34,
  frame = 0,
  showMotes = true,
}) => {
  const uid = tsbSanitizeId(useId());
  const coneId = `sl-cone-${uid}`;
  const orbId = `sl-orb-${uid}`;
  const poolId = `sl-pool-${uid}`;
  const h = Math.max(80, floorY - y);
  const pulse = 0.95 + Math.sin(frame * 0.05) * 0.05;

  return (
    <g pointerEvents="none" opacity={(opacity * pulse).toFixed(3)}>
      <defs>
        <linearGradient id={coneId} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity={0.9} />
          <stop offset="55%" stopColor={color} stopOpacity={0.28} />
          <stop offset="100%" stopColor={color} stopOpacity={0.04} />
        </linearGradient>
        <radialGradient id={orbId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF7DC" stopOpacity={0.95} />
          <stop offset="35%" stopColor={color} stopOpacity={0.55} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={poolId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={color} stopOpacity={0.55} />
          <stop offset="65%" stopColor={color} stopOpacity={0.18} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>

      <polygon
        points={`${x - topWidth / 2},${y} ${x + topWidth / 2},${y} ${x + bottomWidth / 2},${floorY} ${x - bottomWidth / 2},${floorY}`}
        fill={`url(#${coneId})`}
      />
      <circle cx={x} cy={y + 8} r={topWidth * 1.9} fill={`url(#${orbId})`} />
      <ellipse cx={x} cy={floorY} rx={bottomWidth * 0.56} ry={58} fill={`url(#${poolId})`} />

      {showMotes &&
        Array.from({ length: 12 }).map((_, i) => {
          const fracY = (tsbHash(i * 19.3 + 5) + frame * 0.004 * (0.6 + tsbHash(i * 3))) % 1;
          const my = y + 36 + fracY * (h - 60);
          const halfW = (topWidth / 2 + fracY * (bottomWidth - topWidth) / 2) * 0.78;
          const mx = x + (tsbHash(i * 37.1) * 2 - 1) * halfW + Math.sin(frame * 0.04 + i) * 14;
          const mr = 2.5 + tsbHash(i * 11) * 3.8;
          return (
            <circle
              key={`lm-${i}`}
              cx={mx.toFixed(1)}
              cy={my.toFixed(1)}
              r={mr.toFixed(1)}
              fill="#FFF5D6"
              opacity={(0.22 + (1 - fracY) * 0.45).toFixed(2)}
            />
          );
        })}
    </g>
  );
};

export interface WarmSunbeamShaftsProps {
  frame: number;
  color?: string;
  opacity?: number;
  originX?: number;
  originY?: number;
}

/** Diagonal golden-hour window shafts (café / school hallway / terminal interior). */
export const WarmSunbeamShafts: React.FC<WarmSunbeamShaftsProps> = ({
  frame,
  color = "#FFE4A6",
  opacity = 0.24,
  originX = -120,
  originY = 120,
}) => {
  const uid = tsbSanitizeId(useId());
  const gradId = `ws-grad-${uid}`;
  const drift = Math.sin(frame * 0.018) * 18;
  return (
    <g pointerEvents="none" opacity={opacity}>
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity={0.9} />
          <stop offset="55%" stopColor={color} stopOpacity={0.34} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      {[
        [0, 140, 880, 1520, 480],
        [210, 310, 1080, 1380, 820],
        [430, 560, 1260, 1180, 1020],
      ].map(([x1, x2, yB, yA, spread], idx) => (
        <polygon
          key={`beam-${idx}`}
          points={`${originX + x1 + drift},${originY} ${originX + x2 + drift},${originY} ${originX + spread + 380 + drift},${yB} ${originX + spread + drift},${yA}`}
          fill={`url(#${gradId})`}
        />
      ))}
      {Array.from({ length: 14 }).map((_, i) => {
        const px = 120 + tsbHash(i * 17.3 + 2) * 860 + Math.sin(frame * 0.025 + i * 1.3) * 20;
        const py = 260 + ((tsbHash(i * 31.9) * 1100 - frame * 0.55) % 1100 + 1100) % 1100;
        return (
          <circle
            key={`dust-${i}`}
            cx={px.toFixed(1)}
            cy={py.toFixed(1)}
            r={(2.2 + tsbHash(i * 7) * 3.8).toFixed(1)}
            fill="#FFF7DE"
            opacity={(0.32 + Math.sin(frame * 0.06 + i) * 0.18).toFixed(2)}
          />
        );
      })}
    </g>
  );
};

export interface FoggyGlassOverlayProps {
  frame: number;
  width?: number;
  height?: number;
  fogOpacity?: number;
  dropletCount?: number;
  /** Optional double-tap ripple frame (Part 2 airport glass tap!). */
  tapFrame?: number;
  tapX?: number;
  tapY?: number;
}

/**
 * Pure-SVG frosted window condensation, sliding water beads & finger-tap ripples.
 * Signature IMG_2705 depth cue separating viewer/Leo from Maya inside the terminal.
 */
export const FoggyGlassOverlay: React.FC<FoggyGlassOverlayProps> = ({
  frame,
  width = 1080,
  height = 1920,
  fogOpacity = 0.28,
  dropletCount = 26,
  tapFrame,
  tapX = 540,
  tapY = 760,
}) => {
  const uid = tsbSanitizeId(useId());
  const fogId = `fg-fog-${uid}`;
  const sheenId = `fg-sh-${uid}`;
  const sheenShift = Math.sin(frame * 0.015) * 40;

  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={fogId} cx="50%" cy="46%" r="68%">
          <stop offset="32%" stopColor="#DCEEFB" stopOpacity={0.05} />
          <stop offset="72%" stopColor="#CBE4F5" stopOpacity={(fogOpacity * 0.72).toFixed(2)} />
          <stop offset="100%" stopColor="#B8D7EE" stopOpacity={fogOpacity.toFixed(2)} />
        </radialGradient>
        <linearGradient id={sheenId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="46%" stopColor="#FFFFFF" stopOpacity={0.08} />
          <stop offset="52%" stopColor="#FFFFFF" stopOpacity={0.22} />
          <stop offset="58%" stopColor="#FFFFFF" stopOpacity={0.04} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
        </linearGradient>
      </defs>

      <rect x={-160} y={-160} width={width + 320} height={height + 320} fill={`url(#${fogId})`} />
      <rect
        x={-200 + sheenShift}
        y={-160}
        width={width + 400}
        height={height + 320}
        fill={`url(#${sheenId})`}
      />

      {/* Sliding glass rain beads */}
      {Array.from({ length: dropletCount }).map((_, i) => {
        const bx = 40 + tsbHash(i * 41.7) * (width - 80);
        const speed = 0.8 + tsbHash(i * 23.1) * 2.1;
        const by = ((tsbHash(i * 17.9) * height + frame * speed) % (height + 120)) - 60;
        const r = 3.2 + tsbHash(i * 7.3) * 5.2;
        const trail = 24 + tsbHash(i * 13.3) * 48;
        return (
          <g key={`drop-${i}`} opacity={0.55}>
            <line
              x1={bx.toFixed(1)}
              y1={(by - trail).toFixed(1)}
              x2={bx.toFixed(1)}
              y2={by.toFixed(1)}
              stroke="#EAF6FF"
              strokeWidth={Math.max(1.2, r * 0.34).toFixed(1)}
              strokeLinecap="round"
              opacity={0.42}
            />
            <ellipse
              cx={bx.toFixed(1)}
              cy={by.toFixed(1)}
              rx={(r * 0.78).toFixed(1)}
              ry={r.toFixed(1)}
              fill="#D4ECFA"
              stroke="#FFFFFF"
              strokeWidth={1.1}
            />
            <circle
              cx={(bx - r * 0.25).toFixed(1)}
              cy={(by - r * 0.32).toFixed(1)}
              r={(r * 0.26).toFixed(1)}
              fill="#FFFFFF"
            />
          </g>
        );
      })}

      {/* Double-tap glass ripple rings */}
      {tapFrame !== undefined &&
        [0, 12].map((offset, idx) => {
          const dt = frame - (tapFrame + offset);
          if (dt < 0 || dt > 34) return null;
          const p = dt / 34;
          const rad = 22 + p * 155;
          return (
            <circle
              key={`tap-${idx}`}
              cx={tapX}
              cy={tapY}
              r={rad.toFixed(1)}
              fill="none"
              stroke="#FFFBF0"
              strokeWidth={(6.5 - p * 3.8).toFixed(2)}
              opacity={((1 - p) * 0.92).toFixed(3)}
            />
          );
        })}
    </g>
  );
};

export interface SoftBokehMotesProps {
  frame: number;
  count?: number;
  colors?: readonly string[];
  opacity?: number;
  seed?: number;
}

/** Soft out-of-focus ambient bokeh orbs for night rain & tender finale glow. */
export const SoftBokehMotes: React.FC<SoftBokehMotesProps> = ({
  frame,
  count = 14,
  colors = ["#FFD580", "#9BC9F5", "#F7A6A0", "#FFF0C2"],
  opacity = 0.34,
  seed = 3,
}) => (
  <g pointerEvents="none" opacity={opacity}>
    {Array.from({ length: count }).map((_, i) => {
      const bx = 60 + tsbHash(seed * 29 + i * 19.3) * 960 + Math.sin(frame * 0.02 + i) * 18;
      const by = 180 + tsbHash(seed * 11 + i * 31.7) * 1180 + Math.cos(frame * 0.018 + i * 1.4) * 16;
      const r = 14 + tsbHash(seed * 7 + i * 5.9) * 34;
      const col = colors[i % colors.length];
      const pulse = 0.72 + Math.sin(frame * 0.045 + i * 1.9) * 0.28;
      return (
        <circle
          key={`bk-${i}`}
          cx={bx.toFixed(1)}
          cy={by.toFixed(1)}
          r={r.toFixed(1)}
          fill={col}
          opacity={(pulse * 0.55).toFixed(2)}
        />
      );
    })}
  </g>
);

export interface BlushSparklesProps {
  cx: number;
  cy: number;
  frame: number;
  color?: string;
  opacity?: number;
}

/** Gentle romantic floating warm sparkles & tiny soft heart motes on tender peaks. */
export const BlushSparkles: React.FC<BlushSparklesProps> = ({
  cx,
  cy,
  frame,
  color = "#FFD97D",
  opacity = 0.85,
}) => (
  <g pointerEvents="none" opacity={opacity}>
    {[
      { dx: -115, dy: -90, s: 1.0, ph: 0 },
      { dx: 120, dy: -70, s: 0.8, ph: 1.5 },
      { dx: -78, dy: -155, s: 0.65, ph: 2.8 },
      { dx: 90, dy: -145, s: 0.9, ph: 4.1 },
    ].map((pt, i) => {
      const bob = Math.sin(frame * 0.09 + pt.ph) * 10;
      const sc = pt.s * (0.75 + Math.sin(frame * 0.12 + pt.ph) * 0.25);
      return (
        <path
          key={`bsp-${i}`}
          transform={`translate(${(cx + pt.dx).toFixed(1)} ${(cy + pt.dy + bob).toFixed(1)}) scale(${sc.toFixed(2)})`}
          d="M 0 -18 C 3 -5 5 -3 18 0 C 5 3 3 5 0 18 C -3 5 -5 3 -18 0 C -5 -3 -3 -5 0 -18 Z"
          fill={color}
          stroke="#FFF9E8"
          strokeWidth={1.6}
        />
      );
    })}
  </g>
);

export interface PartCliffhangerLabelProps {
  label: string;
  sublabel?: string;
  progress: number;
}

/** Subtle quiet story-native card (never loud YouTube clickbait cheese). */
export const PartCliffhangerLabel: React.FC<PartCliffhangerLabelProps> = ({
  label,
  sublabel,
  progress,
}) => {
  const op = Math.max(0, Math.min(1, progress));
  const ty = (1 - op) * 18;
  return (
    <div
      style={{
        position: "absolute",
        left: 170,
        width: 740,
        top: 1005,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        opacity: op,
        transform: `translateY(${ty.toFixed(1)}px)`,
        pointerEvents: "none",
        zIndex: 42,
      }}
    >
      <div
        style={{
          padding: "12px 34px",
          borderRadius: 999,
          backgroundColor: "rgba(30, 22, 34, 0.9)",
          border: "3px solid #F2C14E",
          boxShadow: "0 8px 24px rgba(10, 8, 16, 0.55)",
          color: "#FFF9EA",
          fontFamily: "'Fredoka', 'Montserrat', sans-serif",
          fontWeight: 700,
          fontSize: 34,
          letterSpacing: 3,
        }}
      >
        {label}
      </div>
      {sublabel ? (
        <div
          style={{
            padding: "4px 18px",
            borderRadius: 999,
            backgroundColor: "rgba(18, 14, 24, 0.62)",
            color: "#FFF6E6",
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 600,
            fontSize: 23,
            letterSpacing: 1.2,
            textShadow: "0 2px 8px rgba(12, 8, 16, 0.9)",
          }}
        >
          {sublabel}
        </div>
      ) : null}
    </div>
  );
};
