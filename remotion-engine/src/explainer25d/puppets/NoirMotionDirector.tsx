import React, { useId } from "react";
import { Easing, interpolate } from "remotion";

export const computeWhipCutTransform = (
  localFrame: number,
  direction: "left" | "right" | "up" | "punch" = "punch",
  driftSpeed = 1
): string => {
  const settle = interpolate(localFrame, [0, 5, 10], [0, 1.03, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const breathX = Math.sin(localFrame * 0.055) * 4 * driftSpeed;
  const breathY = Math.cos(localFrame * 0.042) * 3 * driftSpeed;
  const microRot = Math.sin(localFrame * 0.03) * 0.35 * driftSpeed;

  if (direction === "left") {
    const tx = interpolate(settle, [0, 1], [110, 0]);
    return `translate(${(tx + breathX).toFixed(2)}px, ${breathY.toFixed(2)}px) rotate(${microRot.toFixed(2)}deg)`;
  }
  if (direction === "right") {
    const tx = interpolate(settle, [0, 1], [-110, 0]);
    return `translate(${(tx + breathX).toFixed(2)}px, ${breathY.toFixed(2)}px) rotate(${microRot.toFixed(2)}deg)`;
  }
  if (direction === "up") {
    const ty = interpolate(settle, [0, 1], [75, 0]);
    return `translate(${breathX.toFixed(2)}px, ${(ty + breathY).toFixed(2)}px) rotate(${microRot.toFixed(2)}deg)`;
  }
  const sc = interpolate(settle, [0, 1], [1.09, 1]) + localFrame * 0.00045;
  return `translate(${breathX.toFixed(2)}px, ${breathY.toFixed(2)}px) scale(${sc.toFixed(4)}) rotate(${microRot.toFixed(2)}deg)`;
};

export interface NoirKineticReadoutProps {
  x: number;
  y: number;
  width?: number;
  kicker: string;
  headline: string;
  subline: string;
  accent: string;
  localFrame: number;
  strikethrough?: boolean;
  liveCounterPrefix?: string;
}

export const NoirKineticReadout: React.FC<NoirKineticReadoutProps> = ({
  x,
  y,
  width = 560,
  kicker,
  headline,
  subline,
  accent,
  localFrame,
  strikethrough = false,
  liveCounterPrefix,
}) => {
  const uid = useId().replace(/:/g, "");
  const wipe = interpolate(localFrame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const textIn = interpolate(localFrame, [4, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const strikeW = interpolate(localFrame, [14, 24], [0, width * 0.72], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const sec = Math.floor(localFrame / 30);
  const cs = Math.floor(((localFrame % 30) / 30) * 99);
  const displayHeadline = liveCounterPrefix
    ? `${liveCounterPrefix}${String(sec).padStart(2, "0")}:${String(cs).padStart(2, "0")}`
    : headline;

  return (
    <g transform={`translate(${x}, ${y})`}>
      <defs>
        <clipPath id={`hud-wipe-${uid}`}>
          <rect x={-12} y={-12} width={(width + 24) * wipe} height={240} />
        </clipPath>
      </defs>
      <g clipPath={`url(#hud-wipe-${uid})`}>
        <polygon
          points={`0,14 14,0 ${width},0 ${width},178 ${width - 18},196 0,196`}
          fill="rgba(7, 10, 18, 0.86)"
          stroke={accent}
          strokeWidth={2.5}
        />
        <rect x={0} y={14} width={7} height={182} fill={accent} />
        {[0, 1, 2, 3, 4].map((idx) => {
          const h = 10 + 16 * Math.abs(Math.sin(localFrame * 0.18 + idx * 1.1));
          return (
            <rect
              key={idx}
              x={width - 68 + idx * 10}
              y={36 - h}
              width={5}
              height={h}
              fill={accent}
              opacity={0.8}
            />
          );
        })}
        <text
          x={26}
          y={38}
          fill={accent}
          fontFamily="monospace"
          fontSize={18}
          fontWeight={700}
          letterSpacing={3}
          opacity={textIn}
        >
          {kicker}
        </text>
        <text
          x={26}
          y={114}
          fill="#F8FAFC"
          fontFamily="Impact, Arial Black, sans-serif"
          fontSize={64}
          letterSpacing={2}
          opacity={textIn}
        >
          {displayHeadline}
        </text>
        {strikethrough && (
          <line
            x1={22}
            y1={92}
            x2={22 + strikeW}
            y2={98}
            stroke="#FB7185"
            strokeWidth={8}
            strokeLinecap="round"
          />
        )}
        <text
          x={26}
          y={162}
          fill="#CBD5E1"
          fontFamily="monospace"
          fontSize={18}
          letterSpacing={2}
          opacity={textIn * 0.9}
        >
          {subline}
        </text>
      </g>
    </g>
  );
};

export interface NoirPlasmaCannonPropProps {
  x: number;
  y: number;
  scale?: number;
  rotationDeg?: number;
  frame: number;
  chargeProgress?: number; // 0..1
  firing?: boolean;
  accent?: string;
  energyPulse?: number;
}

export const NoirPlasmaCannonProp: React.FC<NoirPlasmaCannonPropProps> = ({
  x,
  y,
  scale = 1,
  rotationDeg = 0,
  frame,
  chargeProgress = 0.8,
  firing = false,
  accent = "#38BDF8",
  energyPulse = 0,
}) => {
  const uid = useId().replace(/:/g, "");
  const pulse = 0.72 + 0.28 * Math.sin(frame * 0.26) + energyPulse * 0.25;
  const beamW = 24 + 10 * Math.sin(frame * 0.45) + energyPulse * 14;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotationDeg}) scale(${scale})`}>
      <defs>
        <linearGradient id={`cannon-hull-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#64748B" />
          <stop offset="38%" stopColor="#1E293B" />
          <stop offset="78%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
        <radialGradient id={`cannon-core-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F8FAFC" stopOpacity={1} />
          <stop offset="45%" stopColor={accent} stopOpacity={0.85} />
          <stop offset="100%" stopColor={accent} stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Energy beam when firing upward from muzzle (y = -210) */}
      {firing && (
        <g>
          <rect
            x={-beamW * 1.4}
            y={-1200}
            width={beamW * 2.8}
            height={1010}
            fill={accent}
            opacity={0.32 * pulse}
          />
          <rect
            x={-beamW * 0.55}
            y={-1200}
            width={beamW * 1.1}
            height={1010}
            fill="#F8FAFC"
            opacity={0.92}
          />
          <ellipse cx={0} cy={-205} rx={78 * pulse} ry={26 * pulse} fill={`url(#cannon-core-${uid})`} />
        </g>
      )}

      {/* Heavy angled armored stabilizer trusses */}
      <polygon
        points="-125,130 -64,-20 -36,-20 -82,130"
        fill="#0F172A"
        stroke="#07080D"
        strokeWidth={4}
      />
      <polygon
        points="125,130 64,-20 36,-20 82,130"
        fill="#020617"
        stroke="#07080D"
        strokeWidth={4}
      />
      <polygon
        points="-98,130 -72,46 72,46 98,130"
        fill={`url(#cannon-hull-${uid})`}
        stroke="#07080D"
        strokeWidth={4.5}
      />

      {/* Main tiered barrel assembly */}
      <polygon
        points="-54,60 -42,-175 42,-175 54,60"
        fill={`url(#cannon-hull-${uid})`}
        stroke="#07080D"
        strokeWidth={4.5}
      />
      {/* Directional lit edge on left hull */}
      <line x1={-46} y1={48} x2={-36} y2={-165} stroke={accent} strokeWidth={3} opacity={0.65} />

      {/* Charged plasma accelerator coils */}
      {[-138, -94, -50, -6].map((cy, idx) => {
        const active = chargeProgress >= (3 - idx) * 0.22;
        return (
          <g key={cy}>
            <polygon
              points={`-52,${cy} 52,${cy} 48,${cy + 18} -48,${cy + 18}`}
              fill="#0B1120"
              stroke="#07080D"
              strokeWidth={3}
            />
            <rect
              x={-36}
              y={cy + 5}
              width={72}
              height={8}
              rx={3}
              fill={active ? accent : "#334155"}
              opacity={active ? 0.88 * pulse : 0.45}
            />
          </g>
        );
      })}

      {/* Split magnetic emitter prongs at muzzle */}
      <polygon
        points="-48,-175 -56,-218 -24,-218 -18,-175"
        fill="#334155"
        stroke="#07080D"
        strokeWidth={4}
      />
      <polygon
        points="48,-175 56,-218 24,-218 18,-175"
        fill="#0F172A"
        stroke="#07080D"
        strokeWidth={4}
      />
      <circle
        cx={0}
        cy={-198}
        r={24 * (0.7 + 0.3 * chargeProgress) * pulse}
        fill={`url(#cannon-core-${uid})`}
      />
    </g>
  );
};
