import React, { useId } from "react";
import { interpolate } from "remotion";

export type EarthVariant = "10005" | "828" | "616" | "1127" | "battleworld";

export interface NoirPlanetEarthProps {
  variant: EarthVariant;
  cx: number;
  cy: number;
  radius: number;
  frame: number;
  fractureProgress?: number; // 0..1 glowing incursion cracks
  energyPulse?: number; // 0..1 audio_energy.json rms/bass
  rotationSpeed?: number; // px per frame drift
}

const EARTH_PALETTES: Record<
  EarthVariant,
  {
    oceanLight: string;
    oceanDark: string;
    landLit: string;
    landShadow: string;
    rim: string;
    crack: string;
    cities: string;
  }
> = {
  "10005": {
    oceanLight: "#1D4ED8",
    oceanDark: "#081229",
    landLit: "#3B82F6",
    landShadow: "#172554",
    rim: "#60A5FA",
    crack: "#F43F5E",
    cities: "#FDE047",
  },
  "828": {
    oceanLight: "#0D9488",
    oceanDark: "#042224",
    landLit: "#2DD4BF",
    landShadow: "#115E59",
    rim: "#5EEAD4",
    crack: "#F59E0B",
    cities: "#CCFBF1",
  },
  "616": {
    oceanLight: "#991B1B",
    oceanDark: "#1C070B",
    landLit: "#DC2626",
    landShadow: "#450A0A",
    rim: "#FB7185",
    crack: "#FBBF24",
    cities: "#FED7AA",
  },
  "1127": {
    oceanLight: "#334155",
    oceanDark: "#090D16",
    landLit: "#64748B",
    landShadow: "#1E293B",
    rim: "#38BDF8",
    crack: "#F97316",
    cities: "#FDBA74",
  },
  battleworld: {
    oceanLight: "#065F46",
    oceanDark: "#041612",
    landLit: "#10B981",
    landShadow: "#064E3B",
    rim: "#34D399",
    crack: "#A7F3D0",
    cities: "#FEF08A",
  },
};

export const NoirPlanetEarth: React.FC<NoirPlanetEarthProps> = ({
  variant,
  cx,
  cy,
  radius,
  frame,
  fractureProgress = 0,
  energyPulse = 0,
  rotationSpeed = 0.55,
}) => {
  const uid = useId().replace(/:/g, "");
  const pal = EARTH_PALETTES[variant];
  const r = radius;
  const spinX = ((frame * rotationSpeed) % (r * 2.2)) - r * 1.1;
  const cloudSpinX = ((frame * rotationSpeed * 1.45) % (r * 2.4)) - r * 1.2;
  const glowScale = 1 + energyPulse * 0.08;
  const crackOpacity = interpolate(fractureProgress, [0, 0.15, 1], [0, 0.85, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cityDots = [
    { x: 0.28, y: -0.32, s: 2.2 },
    { x: 0.42, y: -0.18, s: 1.8 },
    { x: 0.35, y: 0.05, s: 2.6 },
    { x: 0.52, y: 0.14, s: 2.0 },
    { x: 0.22, y: 0.36, s: 1.9 },
    { x: 0.46, y: 0.38, s: 1.5 },
    { x: 0.16, y: -0.12, s: 1.7 },
  ];

  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <defs>
        <clipPath id={`earth-clip-${uid}`}>
          <circle cx={0} cy={0} r={r} />
        </clipPath>
        <radialGradient id={`earth-atmo-${uid}`} cx="50%" cy="50%" r="55%">
          <stop offset="68%" stopColor={pal.rim} stopOpacity={0} />
          <stop offset="86%" stopColor={pal.rim} stopOpacity={0.34 + energyPulse * 0.22} />
          <stop offset="100%" stopColor={pal.rim} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`earth-ocean-${uid}`} cx="32%" cy="28%" r="78%">
          <stop offset="0%" stopColor={pal.oceanLight} />
          <stop offset="62%" stopColor={pal.oceanDark} />
          <stop offset="100%" stopColor="#03050A" />
        </radialGradient>
        <linearGradient id={`earth-term-${uid}`} x1="15%" y1="15%" x2="88%" y2="80%">
          <stop offset="0%" stopColor="#000000" stopOpacity={0} />
          <stop offset="48%" stopColor="#03050A" stopOpacity={0.22} />
          <stop offset="72%" stopColor="#03050A" stopOpacity={0.84} />
          <stop offset="100%" stopColor="#020308" stopOpacity={0.96} />
        </linearGradient>
      </defs>

      <circle cx={0} cy={0} r={r * 1.26 * glowScale} fill={`url(#earth-atmo-${uid})`} />
      <circle cx={0} cy={0} r={r} fill={`url(#earth-ocean-${uid})`} />

      <g clipPath={`url(#earth-clip-${uid})`}>
        {[-r * 2.2, 0, r * 2.2].map((tileOffset) => (
          <g key={tileOffset} transform={`translate(${spinX + tileOffset}, 0)`}>
            <path
              d={`M ${-r * 0.72} ${-r * 0.48} Q ${-r * 0.35} ${-r * 0.65} ${-r * 0.1} ${-r * 0.35} L ${-r * 0.18} ${-r * 0.04} Q ${-r * 0.45} ${r * 0.08} ${-r * 0.68} ${-r * 0.18} Z`}
              fill={pal.landLit}
              stroke="#07080D"
              strokeWidth={2.2}
            />
            <path
              d={`M ${-r * 0.22} ${r * 0.08} Q ${r * 0.08} ${r * 0.12} ${r * 0.04} ${r * 0.56} L ${-r * 0.28} ${r * 0.62} Q ${-r * 0.38} ${r * 0.32} ${-r * 0.22} ${r * 0.08} Z`}
              fill={pal.landShadow}
              stroke="#07080D"
              strokeWidth={2.2}
            />
            <path
              d={`M ${r * 0.16} ${-r * 0.52} Q ${r * 0.58} ${-r * 0.46} ${r * 0.76} ${-r * 0.12} L ${r * 0.48} ${r * 0.14} Q ${r * 0.2} ${-r * 0.06} ${r * 0.16} ${-r * 0.52} Z`}
              fill={pal.landLit}
              stroke="#07080D"
              strokeWidth={2.2}
            />
            <path
              d={`M ${r * 0.35} ${r * 0.28} Q ${r * 0.68} ${r * 0.22} ${r * 0.78} ${r * 0.52} L ${r * 0.42} ${r * 0.58} Z`}
              fill={pal.landShadow}
              stroke="#07080D"
              strokeWidth={2}
            />
          </g>
        ))}

        {[-r * 2.4, 0, r * 2.4].map((tileOffset) => (
          <g
            key={`c-${tileOffset}`}
            transform={`translate(${cloudSpinX + tileOffset}, 0)`}
            opacity={0.28}
          >
            <path
              d={`M ${-r * 0.9} ${-r * 0.26} Q ${-r * 0.3} ${-r * 0.36} ${r * 0.2} ${-r * 0.22}`}
              fill="none"
              stroke="#F8FAFC"
              strokeWidth={r * 0.085}
              strokeLinecap="round"
            />
            <path
              d={`M ${-r * 0.4} ${r * 0.24} Q ${r * 0.15} ${r * 0.14} ${r * 0.75} ${r * 0.3}`}
              fill="none"
              stroke="#F8FAFC"
              strokeWidth={r * 0.065}
              strokeLinecap="round"
            />
            <path
              d={`M ${-r * 0.65} ${-r * 0.58} Q ${0} ${-r * 0.66} ${r * 0.55} ${-r * 0.52}`}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth={r * 0.05}
              strokeLinecap="round"
            />
          </g>
        ))}

        <circle cx={0} cy={0} r={r} fill={`url(#earth-term-${uid})`} />

        {cityDots.map((d, i) => (
          <circle
            key={i}
            cx={d.x * r}
            cy={d.y * r}
            r={d.s * (0.85 + 0.25 * Math.sin(frame * 0.12 + i * 1.9))}
            fill={pal.cities}
            opacity={0.75}
          />
        ))}

        {(fractureProgress > 0 || variant === "battleworld") && (
          <g opacity={variant === "battleworld" ? 0.78 : crackOpacity}>
            <path
              d={`M ${-r * 0.65} ${-r * 0.4} L ${-r * 0.18} ${-r * 0.05} L ${r * 0.12} ${r * 0.18} L ${r * 0.68} ${r * 0.42} M ${-r * 0.18} ${-r * 0.05} L ${r * 0.28} ${-r * 0.54} M ${r * 0.12} ${r * 0.18} L ${-r * 0.34} ${r * 0.64}`}
              fill="none"
              stroke={pal.crack}
              strokeWidth={5.5 + energyPulse * 3}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.45}
            />
            <path
              d={`M ${-r * 0.65} ${-r * 0.4} L ${-r * 0.18} ${-r * 0.05} L ${r * 0.12} ${r * 0.18} L ${r * 0.68} ${r * 0.42} M ${-r * 0.18} ${-r * 0.05} L ${r * 0.28} ${-r * 0.54} M ${r * 0.12} ${r * 0.18} L ${-r * 0.34} ${r * 0.64}`}
              fill="none"
              stroke="#FFF7ED"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}

        <path
          d={`M ${-r * 0.68} ${r * 0.72} A ${r} ${r} 0 0 1 ${r * 0.64} ${-r * 0.76}`}
          fill="none"
          stroke={pal.rim}
          strokeWidth={4.5}
          strokeLinecap="round"
          opacity={0.9}
        />
      </g>

      <circle cx={0} cy={0} r={r} fill="none" stroke="#07080D" strokeWidth={5} />
    </g>
  );
};
