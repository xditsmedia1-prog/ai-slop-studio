import React, {useId, useMemo} from 'react';
import {noise2D} from '@remotion/noise';
import {evolvePath, getLength, getPointAtLength} from '@remotion/paths';
import {interpolate, useCurrentFrame} from 'remotion';

const INK = '#07080D';

const buildCloudStratumPath = (
  seed: string,
  frame: number,
  baseY: number,
  amp: number,
  driftSpeed: number,
  freq: number,
): string => {
  const steps = 24;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * 2040 - 60;
    const n1 = noise2D(seed, i * freq + frame * driftSpeed, frame * 0.004);
    const n2 = noise2D(`${seed}-hi`, i * freq * 2.1 - frame * driftSpeed * 0.6, frame * 0.007) * 0.45;
    const y = baseY + (n1 + n2) * amp;
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  pts.push('L 1980 1120 L -60 1120 Z');
  return pts.join(' ');
};

/**
 * 1. CrimsonStormCloudsBG: Layered deterministic @remotion/noise billowing storm cloud banks
 * in arterial crimson, burnt ember, and obsidian with upward parallax drift, volumetric light shafts,
 * and optional sheet-lightning strobe.
 */
export const CrimsonStormCloudsBG: React.FC<{
  strobeFrame?: number;
  intensity?: number;
  tiltY?: number;
}> = ({strobeFrame, intensity = 1, tiltY = 0}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();

  const lightningFlash =
    typeof strobeFrame === 'number'
      ? interpolate(
          frame,
          [strobeFrame - 2, strobeFrame, strobeFrame + 3, strobeFrame + 6, strobeFrame + 14],
          [0, 0.85, 0.25, 0.6, 0],
          {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
        )
      : 0;

  const stratumBack = buildCloudStratumPath('storm-back', frame, 360 - tiltY * 0.35, 78, 0.008, 0.22);
  const stratumMid = buildCloudStratumPath('storm-mid', frame, 520 - tiltY * 0.6, 92, 0.013, 0.26);
  const stratumFront = buildCloudStratumPath('storm-front', frame, 710 - tiltY * 0.9, 64, 0.019, 0.31);

  return (
    <g>
      <defs>
        <linearGradient id={`crimsonSky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#07080D" />
          <stop offset="44%" stopColor="#5A0A14" />
          <stop offset="78%" stopColor="#9E1B28" />
          <stop offset="100%" stopColor="#140407" />
        </linearGradient>
        <linearGradient id={`shaftGrad-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FECACA" stopOpacity="0.22" />
          <stop offset="65%" stopColor="#E11D48" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#07080D" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`strobeGlow-${uid}`} cx="52%" cy="28%" r="55%">
          <stop offset="0%" stopColor="#FFE4E6" stopOpacity="0.9" />
          <stop offset="45%" stopColor="#FB7185" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#5A0A14" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width={1920} height={1080} fill={`url(#crimsonSky-${uid})`} />

      {/* Volumetric Diagonal Light Shafts Piercing the Storm */}
      <g opacity={0.55 * intensity + lightningFlash * 0.35}>
        {[
          '280,-40 520,-40 820,1080 420,1080',
          '840,-40 1080,-40 1420,1080 1010,1080',
          '1360,-40 1540,-40 1840,1080 1560,1080',
        ].map((pts, idx) => (
          <polygon
            key={idx}
            points={pts}
            fill={`url(#shaftGrad-${uid})`}
            transform={`translate(${Math.sin(frame * 0.02 + idx) * 18}, 0)`}
          />
        ))}
      </g>

      {/* Sheet-Lightning Sky Strobe */}
      {lightningFlash > 0.02 && (
        <rect width={1920} height={1080} fill={`url(#strobeGlow-${uid})`} opacity={lightningFlash} />
      )}

      {/* Billowing Procedural Cloud Banks (Back -> Mid -> Front) */}
      <path d={stratumBack} fill="#3F0811" opacity={0.86} />
      <path d={stratumMid} fill="#5A0A14" opacity={0.78} />

      {/* Drifting Mid-Level Noise Cloud Billows */}
      {Array.from({length: 9}).map((_, idx) => {
        const nX = noise2D(`c-x-${idx}`, frame * 0.008, idx * 0.7) * 90;
        const nY = noise2D(`c-y-${idx}`, idx * 1.1, frame * 0.01) * 28;
        const cx = ((idx * 260 + frame * (0.4 + (idx % 3) * 0.2)) % 2200) - 140 + nX;
        const cy = 240 + (idx % 4) * 125 - tiltY * 0.4 + nY;
        const rx = 210 + (idx % 3) * 75;
        const ry = 46 + (idx % 2) * 18;
        return (
          <ellipse
            key={idx}
            cx={cx}
            cy={cy}
            rx={rx}
            ry={ry}
            fill={idx % 2 === 0 ? '#9E1B28' : '#2D060C'}
            opacity={0.28 + lightningFlash * 0.2}
          />
        );
      })}

      <path d={stratumFront} fill="#140509" opacity={0.92} />
    </g>
  );
};

/**
 * 2. ProceduralCollidingEarth: Shaded planetary sphere with @remotion/noise continent/cloud bands,
 * glowing atmospheric halo, dark terminator shadow, slow rotation, and downward descent.
 */
export const ProceduralCollidingEarth: React.FC<{
  x?: number;
  y?: number;
  radius?: number;
  descentProgress?: number;
  theme?: 'crimson' | 'blue';
}> = ({x = 960, y = 260, radius = 340, descentProgress = 0.5, theme = 'crimson'}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const p = Math.max(0, Math.min(1, descentProgress));
  const dy = interpolate(p, [0, 1], [-110, 95]);
  const sc = interpolate(p, [0, 1], [0.85, 1.15]);

  const isRed = theme === 'crimson';
  const oceanDark = isRed ? '#1A0B14' : '#0B1D3A';
  const oceanMid = isRed ? '#4A1220' : '#1D4ED8';
  const landColor = isRed ? '#7F1D1D' : '#15803D';
  const cloudColor = isRed ? '#FECDD3' : '#E0F2FE';
  const rimGlow = isRed ? '#FB7185' : '#38BDF8';

  const landMasses = useMemo(() => {
    const configs = [
      {cx: -0.32, cy: -0.22, rx: 0.42, ry: 0.28, seed: 'cont-a'},
      {cx: 0.28, cy: -0.34, rx: 0.36, ry: 0.24, seed: 'cont-b'},
      {cx: -0.14, cy: 0.34, rx: 0.48, ry: 0.26, seed: 'cont-c'},
      {cx: 0.42, cy: 0.22, rx: 0.32, ry: 0.3, seed: 'cont-d'},
    ];
    return configs.map((c) => {
      const pts: string[] = [];
      const nPts = 22;
      for (let i = 0; i < nPts; i++) {
        const ang = (i / nPts) * Math.PI * 2;
        const wob = 1 + noise2D(c.seed, Math.cos(ang) * 1.4, Math.sin(ang) * 1.4) * 0.38;
        const px = (c.cx + Math.cos(ang) * c.rx * wob) * radius;
        const py = (c.cy + Math.sin(ang) * c.ry * wob) * radius;
        pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
      }
      pts.push('Z');
      return pts.join(' ');
    });
  }, [radius]);

  const cloudWisps = useMemo(() => {
    return Array.from({length: 6}).map((_, ci) => {
      const y0 = (-0.62 + ci * 0.24) * radius;
      const w = radius * (0.7 + (ci % 2) * 0.35);
      const curve = noise2D('wisp-c', ci * 1.3, 0.5) * radius * 0.14;
      const thick = radius * (0.045 + (ci % 3) * 0.015);
      return `M ${(-w).toFixed(1)} ${y0.toFixed(1)} Q 0 ${(y0 + curve - thick).toFixed(1)} ${w.toFixed(1)} ${(y0 + curve * 0.4).toFixed(1)} Q 0 ${(y0 + curve + thick).toFixed(1)} ${(-w).toFixed(1)} ${y0.toFixed(1)} Z`;
    });
  }, [radius]);

  const rotShift = ((frame * 0.85) % (radius * 0.9)) - radius * 0.45;

  return (
    <g transform={`translate(${x}, ${y + dy}) scale(${sc})`}>
      <defs>
        <radialGradient id={`halo-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="74%" stopColor={rimGlow} stopOpacity="0.52" />
          <stop offset="86%" stopColor={rimGlow} stopOpacity="0.16" />
          <stop offset="100%" stopColor={rimGlow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`sphere-${uid}`} cx="34%" cy="30%" r="74%">
          <stop offset="0%" stopColor={oceanMid} />
          <stop offset="60%" stopColor={oceanDark} />
          <stop offset="100%" stopColor="#05060A" />
        </radialGradient>
        <radialGradient id={`term-${uid}`} cx="28%" cy="30%" r="76%">
          <stop offset="46%" stopColor="#000000" stopOpacity="0" />
          <stop offset="80%" stopColor="#05060A" stopOpacity="0.68" />
          <stop offset="100%" stopColor="#030408" stopOpacity="0.94" />
        </radialGradient>
        <clipPath id={`clipEarth-${uid}`}>
          <circle cx={0} cy={0} r={radius} />
        </clipPath>
      </defs>

      <circle cx={0} cy={0} r={radius * 1.26} fill={`url(#halo-${uid})`} />
      <circle cx={0} cy={0} r={radius} fill={`url(#sphere-${uid})`} stroke={rimGlow} strokeWidth={3} />

      <g clipPath={`url(#clipEarth-${uid})`}>
        <g transform={`translate(${rotShift}, 0)`} opacity={0.82}>
          {landMasses.map((d, idx) => (
            <path key={idx} d={d} fill={landColor} opacity={idx % 2 === 0 ? 0.78 : 0.62} />
          ))}
        </g>

        {cloudWisps.map((d, ci) => {
          const cx = noise2D('earth-cld', ci * 0.9, frame * 0.014) * radius * 0.25;
          return (
            <path
              key={ci}
              d={d}
              transform={`translate(${cx.toFixed(1)}, 0) rotate(${-12 + ci * 4})`}
              fill={cloudColor}
              opacity={0.2 + (ci % 2) * 0.08}
            />
          );
        })}

        <circle cx={0} cy={0} r={radius} fill={`url(#term-${uid})`} />
      </g>

      <path
        d={`M ${(-radius * 0.94).toFixed(1)} ${(-radius * 0.34).toFixed(1)} A ${radius} ${radius} 0 0 1 ${(radius * 0.65).toFixed(1)} ${(-radius * 0.76).toFixed(1)}`}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={4}
        opacity={0.55}
      />
    </g>
  );
};

const DEFAULT_FRACTURE_PATHS = [
  'M 960 40 L 920 175 L 985 280 L 935 415 L 990 540 L 945 710 L 975 940',
  'M 985 280 L 1140 345 L 1285 310 L 1460 390',
  'M 920 175 L 745 245 L 610 215 L 440 295',
  'M 935 415 L 780 515 L 640 490 L 490 590',
  'M 990 540 L 1160 620 L 1320 595 L 1480 680',
];

/**
 * 3. RealityFractureOverlay: Jagged glowing crimson/white reality cracks drawn dynamically
 * frame-by-frame using @remotion/paths evolvePath + ember sparks along crack tips.
 */
export const RealityFractureOverlay: React.FC<{
  progress?: number;
  color?: string;
  coreColor?: string;
  crackPaths?: string[];
}> = ({
  progress = 1,
  color = '#F43F5E',
  coreColor = '#FFF1F2',
  crackPaths = DEFAULT_FRACTURE_PATHS,
}) => {
  const frame = useCurrentFrame();
  const p = Math.max(0.01, Math.min(1, progress));
  const pulse = 0.75 + Math.sin(frame * 0.35) * 0.25;

  return (
    <g>
      {crackPaths.map((d, idx) => {
        const localP = Math.max(0.01, Math.min(1, p * 1.25 - idx * 0.08));
        const evolved = evolvePath(localP, d);
        const totalLen = getLength(d);
        const tip = getPointAtLength(d, Math.max(1, totalLen * localP));

        return (
          <g key={idx}>
            <path
              d={d}
              fill="none"
              stroke={color}
              strokeWidth={11}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.35 * pulse}
              strokeDasharray={evolved.strokeDasharray}
              strokeDashoffset={evolved.strokeDashoffset}
            />
            <path
              d={d}
              fill="none"
              stroke={coreColor}
              strokeWidth={3.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.95}
              strokeDasharray={evolved.strokeDasharray}
              strokeDashoffset={evolved.strokeDashoffset}
            />
            {tip && localP < 0.99 && (
              <g transform={`translate(${tip.x}, ${tip.y})`}>
                <circle cx={0} cy={0} r={14} fill={color} opacity={0.55} />
                <circle cx={0} cy={0} r={5.5} fill="#FFFFFF" />
                {[0, 60, 120, 180, 240, 300].map((deg) => (
                  <line
                    key={deg}
                    x1={0}
                    y1={0}
                    x2={Math.cos(((deg + frame * 12) * Math.PI) / 180) * 18}
                    y2={Math.sin(((deg + frame * 12) * Math.PI) / 180) * 18}
                    stroke="#FEF08A"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                  />
                ))}
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

/**
 * 4. FilmGrainAndLightLeak: Clean anamorphic edge light leak + smooth radial cinema vignette
 * (stripped heavy repeating-gradient CSS grain matrix for fast, clean encoding).
 */
export const FilmGrainAndLightLeak: React.FC<{
  grainOpacity?: number;
  leakOpacity?: number;
  leakColor?: string;
}> = ({leakOpacity = 0.24, leakColor = '#FB7185'}) => {
  const frame = useCurrentFrame();
  const leakX = 12 + Math.sin(frame * 0.025) * 10;
  const leakY = 18 + Math.cos(frame * 0.02) * 12;

  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden'}}>
      {/* Anamorphic Edge Light Leak */}
      {leakOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: leakOpacity * (0.78 + Math.sin(frame * 0.06) * 0.22),
            background: `radial-gradient(ellipse 46% 58% at ${leakX}% ${leakY}%, ${leakColor} 0%, transparent 70%)`,
            mixBlendMode: 'screen',
          }}
        />
      )}
      {/* Clean Radial Cinema Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 86% 74% at 50% 50%, transparent 52%, ${INK}59 100%)`,
        }}
      />
    </div>
  );
};
