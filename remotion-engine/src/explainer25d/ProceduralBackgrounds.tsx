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
    // Organic curved continent silhouettes displaced by @remotion/noise
    const configs = [
      {cx: -0.32, cy: -0.22, rx: 0.42, ry: 0.28, seed: 'cont-a'},
      {cx: 0.28, cy: -0.34, rx: 0.36, ry: 0.24, seed: 'cont-b'},
      {cx: -0.14, cy: 0.34, rx: 0.48, ry: 0.26, seed: 'cont-c'},
      {cx: 0.42, cy: 0.22, rx: 0.32, ry: 0.30, seed: 'cont-d'},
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

      {/* Smooth Outer Atmospheric Horizon Halo */}
      <circle cx={0} cy={0} r={radius * 1.26} fill={`url(#halo-${uid})`} />

      {/* Shaded Sphere Base */}
      <circle cx={0} cy={0} r={radius} fill={`url(#sphere-${uid})`} stroke={rimGlow} strokeWidth={3} />

      <g clipPath={`url(#clipEarth-${uid})`}>
        {/* Organic Procedural Noise Continents Scrolling Smoothly Across Sphere */}
        <g transform={`translate(${rotShift}, 0)`} opacity={0.82}>
          {landMasses.map((d, idx) => (
            <path key={idx} d={d} fill={landColor} opacity={idx % 2 === 0 ? 0.78 : 0.62} />
          ))}
        </g>

        {/* Curved Atmospheric Jet-Stream Cloud Wisps */}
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

        {/* Curved Planetary Terminator Shadow */}
        <circle cx={0} cy={0} r={radius} fill={`url(#term-${uid})`} />
      </g>

      {/* Razor-Sharp Atmospheric Horizon Rim Arc */}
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
 * 4. FilmGrainAndLightLeak: Deterministic animated 35mm cinema grain + slow-drifting edge light leak.
 */
export const FilmGrainAndLightLeak: React.FC<{
  grainOpacity?: number;
  leakOpacity?: number;
  leakColor?: string;
}> = ({grainOpacity = 0.045, leakOpacity = 0.24, leakColor = '#FB7185'}) => {
  const frame = useCurrentFrame();
  const gx = ((frame * 47) % 29) - 14;
  const gy = ((frame * 71) % 23) - 11;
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
      {/* Deterministic 35mm Film Grain Matrix */}
      {grainOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: -32,
            opacity: grainOpacity,
            transform: `translate(${gx}px, ${gy}px)`,
            backgroundImage:
              'repeating-radial-gradient(circle at 22% 38%, rgba(255,255,255,0.28) 0, rgba(255,255,255,0.28) 1px, transparent 1px, transparent 4px), repeating-linear-gradient(90deg, rgba(0,0,0,0.34) 0, rgba(0,0,0,0.34) 1px, transparent 1px, transparent 3px)',
          }}
        />
      )}
    </div>
  );
};

/**
 * 5. DoomMaskMacroRig: Tight, dramatic dark-comic EXTREME CLOSE-UP of God Emperor Doom's
 * heavy shadowed hood folds and sharp angled metallic iron faceplate, with volumetric emerald
 * eye-slits that ignite with lens-flare glow and sweeping top-left crimson rim light.
 */
export const DoomMaskMacroRig: React.FC<{
  eyeIgniteProgress?: number;
  rimColor?: string;
}> = ({eyeIgniteProgress = 1, rimColor = '#F43F5E'}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const eyeP = Math.max(0, Math.min(1, eyeIgniteProgress));
  const flicker = 0.88 + Math.sin(frame * 0.45) * 0.12;
  const microBreath = Math.sin(frame * 0.06) * 4;

  return (
    <g transform={`translate(960, ${560 + microBreath})`}>
      <defs>
        <linearGradient id={`steelL-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#CBD5E1" />
          <stop offset="55%" stopColor="#64748B" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <linearGradient id={`steelR-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="65%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <radialGradient id={`eyeFlare-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="32%" stopColor="#34D399" stopOpacity="0.95" />
          <stop offset="70%" stopColor="#10B981" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Heavy Shadowed Hood Folds Framing the Macro Close-Up */}
      <path
        d="M -680 620 L -560 -180 C -500 -520 -260 -680 0 -700 C 260 -680 500 -520 560 -180 L 680 620 Z"
        fill="#0D1117"
        stroke={INK}
        strokeWidth={10}
      />
      {/* Sculpted Hood Fold Planes & Sweeping Top-Left Directional Rim Light */}
      <path
        d="M -560 580 C -490 -160 -390 -520 -60 -650 C -280 -490 -370 -140 -420 580 Z"
        fill="#1E293B"
        opacity={0.72}
      />
      <path
        d="M -530 140 C -485 -220 -350 -520 -35 -648"
        fill="none"
        stroke={rimColor}
        strokeWidth={6}
        opacity={0.75}
      />
      <path
        d="M -390 560 C -350 -100 -280 -450 0 -520 C 280 -450 350 -100 390 560 Z"
        fill="#05070B"
      />

      {/* Sharp Angled Metallic Iron Faceplate (Chiseled Angular Brow & Cheek Planes) */}
      <polygon
        points="0,-410 -290,-240 -265,120 -150,350 0,395 150,350 265,120 290,-240"
        fill={`url(#steelL-${uid})`}
        stroke={INK}
        strokeWidth={9}
        strokeLinejoin="round"
      />
      {/* Deep Right-Half Shadowed Steel Plane */}
      <polygon
        points="0,-410 290,-240 265,120 150,350 0,395"
        fill={`url(#steelR-${uid})`}
        opacity={0.92}
      />
      {/* Lit Left Cheek Bevel & Crimson Edge Catchlight */}
      <polygon points="-275,-225 -45,-365 -22,-80 -238,95" fill="#E2E8F0" opacity={0.28} />
      <path d="M -290 -240 L -265 120 L -150 350" fill="none" stroke={rimColor} strokeWidth={4.5} opacity={0.72} />

      {/* Heavy Angular Brow Armor Plate */}
      <polygon
        points="-302,-195 -120,-138 0,-118 120,-138 302,-195 288,-262 0,-212 -288,-262"
        fill="#1E293B"
        stroke={INK}
        strokeWidth={7}
      />
      {/* Nose Ridge Bevel */}
      <polygon points="0,-126 -38,62 0,88 38,62" fill="#475569" stroke={INK} strokeWidth={4} />

      {/* Deep Eye Cavities */}
      <polygon points="-226,-132 -54,-92 -72,-36 -212,-62" fill="#04060A" stroke={INK} strokeWidth={5} />
      <polygon points="226,-132 54,-92 72,-36 212,-62" fill="#04060A" stroke={INK} strokeWidth={5} />

      {/* Volumetric Emerald Eye-Slits Igniting With Anamorphic Lens Flare */}
      {eyeP > 0.02 && (
        <g opacity={eyeP * flicker}>
          {/* Left Eye Core & Flare */}
          <ellipse cx={-136} cy={-82} rx={155 * eyeP} ry={78 * eyeP} fill={`url(#eyeFlare-${uid})`} />
          <polygon points="-192,-96 -82,-76 -92,-58 -184,-74" fill="#10B981" />
          <ellipse cx={-136} cy={-78} rx={36 * eyeP} ry={9} fill="#ECFDF5" />
          <line x1={-310 * eyeP} y1={-78} x2={40 * eyeP} y2={-78} stroke="#A7F3D0" strokeWidth={3.5} opacity={0.75} />

          {/* Right Eye Core & Flare */}
          <ellipse cx={136} cy={-82} rx={155 * eyeP} ry={78 * eyeP} fill={`url(#eyeFlare-${uid})`} />
          <polygon points="192,-96 82,-76 92,-58 184,-74" fill="#10B981" />
          <ellipse cx={136} cy={-78} rx={36 * eyeP} ry={9} fill="#ECFDF5" />
          <line x1={-40 * eyeP} y1={-78} x2={310 * eyeP} y2={-78} stroke="#A7F3D0" strokeWidth={3.5} opacity={0.75} />
        </g>
      )}

      {/* Heavy Rivets Along Cheekplates */}
      {[
        [-228, 22],
        [-208, 118],
        [228, 22],
        [208, 118],
      ].map(([rx, ry], idx) => (
        <circle key={idx} cx={rx} cy={ry} r={9} fill="#94A3B8" stroke={INK} strokeWidth={3.5} />
      ))}

      {/* Armored Breather Grille Slats */}
      <polygon
        points="-126,132 126,132 104,282 -104,282"
        fill="#0F172A"
        stroke={INK}
        strokeWidth={6}
      />
      {[-76, -38, 0, 38, 76].map((gx) => (
        <rect key={gx} x={gx - 9} y={152} width={18} height={110} rx={4} fill="#040609" stroke="#334155" strokeWidth={2} />
      ))}
    </g>
  );
};

/**
 * 6. TactileTriggerMacro: Extreme close-up of a dark armored hand gripping a brutalist crimson-lit
 * antimatter detonator trigger with pulsing LEDs, micro-tremor tension, and reflection streaks.
 */
export const TactileTriggerMacro: React.FC<{
  thumbPressProgress?: number;
  tremorAmp?: number;
}> = ({thumbPressProgress = 0.5, tremorAmp = 2.8}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const tp = Math.max(0, Math.min(1, thumbPressProgress));
  const jitterX = Math.sin(frame * 0.72) * tremorAmp;
  const jitterY = Math.cos(frame * 0.91) * (tremorAmp * 0.65);
  const pulse = 0.65 + Math.sin(frame * 0.32) * 0.35;
  const thumbShiftY = interpolate(tp, [0, 1], [-36, 16]);

  return (
    <g transform={`translate(${960 + jitterX}, ${590 + jitterY})`}>
      <defs>
        <radialGradient id={`btnGlow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="30%" stopColor="#FB7185" />
          <stop offset="68%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#7F1D1D" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`metalCase-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="50%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0B0F17" />
        </linearGradient>
      </defs>

      {/* Atmospheric Crimson Glow Behind Trigger */}
      <ellipse cx={0} cy={-70} rx={440} ry={340} fill="rgba(220, 38, 38, 0.22)" opacity={pulse} />

      {/* Brutalist Gunmetal Detonator Housing (Extending Cleanly Off Bottom Edge) */}
      <polygon
        points="-230,-175 230,-175 275,540 -275,540"
        fill={`url(#metalCase-${uid})`}
        stroke={INK}
        strokeWidth={10}
        strokeLinejoin="round"
      />
      {/* Brushed Steel Reflection Streaks */}
      <polygon points="-210,-156 -135,-156 -205,520 -252,520" fill="#94A3B8" opacity={0.14} />
      <polygon points="165,-156 210,-156 252,520 205,520" fill="#020408" opacity={0.45} />

      {/* Crimson Warning Hazard Bar & Pulsing Telemetry LEDs (Zero Text Overlap) */}
      <rect x={-186} y={-142} width={372} height={38} rx={4} fill="#0F172A" stroke="#334155" strokeWidth={3} />
      {[-158, -132, -106].map((lx, idx) => (
        <circle
          key={lx}
          cx={lx}
          cy={-123}
          r={6.5}
          fill={idx === 2 ? '#EF4444' : '#FACC15'}
          opacity={idx === 2 ? pulse : 0.85}
        />
      ))}
      <text
        x={166}
        y={-117}
        textAnchor="end"
        fontFamily="JetBrains Mono, Consolas, monospace"
        fontSize={14}
        fontWeight={800}
        letterSpacing="0.16em"
        fill="#FCA5A5"
      >
        ARMED // 08:00
      </text>

      {/* Recessed Trigger Ring & Domed Crimson Button */}
      <circle cx={0} cy={18} r={118} fill="#090D14" stroke="#475569" strokeWidth={8} />
      <circle cx={0} cy={18} r={92} fill="#7F1D1D" stroke={INK} strokeWidth={6} />
      <circle cx={0} cy={18} r={145} fill={`url(#btnGlow-${uid})`} opacity={0.55 * pulse} />
      <circle cx={0} cy={18} r={74} fill="#EF4444" stroke="#FCA5A5" strokeWidth={4} />
      <ellipse cx={-22} cy={-8} rx={26} ry={14} fill="#FECACA" opacity={0.45} transform="rotate(-24 -22 -8)" />

      {/* Sculpted Armored Fingers Wrapping Around Left Casing Edge */}
      {[108, 178, 248].map((fy, idx) => (
        <g key={idx}>
          <path
            d={`M -340 ${fy - 12} C -290 ${fy - 28} -225 ${fy - 26} -192 ${fy - 16} L -192 ${fy + 30} C -228 ${fy + 34} -295 ${fy + 30} -340 ${fy + 22} Z`}
            fill="#1E293B"
            stroke={INK}
            strokeWidth={7}
          />
          <path
            d={`M -310 ${fy - 14} C -265 ${fy - 22} -218 ${fy - 20} -196 ${fy - 12}`}
            fill="none"
            stroke="#FB7185"
            strokeWidth={2.5}
            opacity={0.5}
          />
        </g>
      ))}

      {/* Sculpted Armored Gauntlet Cuff & Articulated Thumb Hovering Over Trigger */}
      <g transform={`translate(95, ${thumbShiftY}) rotate(-26)`}>
        {/* Gauntlet Forearm Extending Off Frame */}
        <path
          d="M 54 110 L 295 320 L 210 470 L -26 245 Z"
          fill="#0F172A"
          stroke={INK}
          strokeWidth={8}
        />
        {/* Segmented Thumb Joint & Beveled Armor Plate */}
        <path
          d="M 130 205 L 55 96 C 22 44 -48 16 -92 42 C -124 64 -106 118 -54 158 L 52 246 Z"
          fill="#273142"
          stroke={INK}
          strokeWidth={8}
          strokeLinejoin="round"
        />
        <path
          d="M -90 44 C -46 18 22 46 56 96 L 122 192"
          fill="none"
          stroke="#FB7185"
          strokeWidth={4}
          opacity={0.78}
        />
        <polygon points="-58,64 -16,44 12,86 -32,108" fill="#475569" stroke={INK} strokeWidth={4} />
        <line x1={8} y1={122} x2={52} y2={98} stroke="#64748B" strokeWidth={4} strokeLinecap="round" />
      </g>
    </g>
  );
};

/**
 * 7. SilhouettedSkylineAndCliff: Layered dark spires + jagged cliff ridge foreground silhouette
 * with glowing red rim-light edges and backlit heroic silhouette looking up (no dot eyes).
 */
export const SilhouettedSkylineAndCliff: React.FC<{
  tiltY?: number;
  rimColor?: string;
  showHeroSilhouette?: boolean;
  heroBlurPx?: number;
  heroDropY?: number;
}> = ({
  tiltY = 0,
  rimColor = '#F43F5E',
  showHeroSilhouette = true,
  heroBlurPx = 0,
  heroDropY = 0,
}) => {
  const frame = useCurrentFrame();
  const windShift = Math.sin(frame * 0.08) * 5;

  return (
    <g>
      {/* Distant Architectural Spires (Mid-Plane) */}
      <g transform={`translate(0, ${tiltY * 0.55})`}>
        <path
          d="M 0 1080 L 0 740 L 140 710 L 210 470 L 250 720 L 410 695 L 450 380 L 495 705 L 710 735 L 1220 730 L 1410 410 L 1455 700 L 1640 680 L 1690 450 L 1740 715 L 1920 700 L 1920 1080 Z"
          fill="#0D080E"
          stroke={INK}
          strokeWidth={5}
        />
        {/* Sharp Red Rim Light Catching Tower Tips */}
        {[210, 450, 1410, 1690].map((tx, idx) => {
          const topY = idx === 1 ? 380 : idx === 2 ? 410 : idx === 3 ? 450 : 470;
          return (
            <line
              key={tx}
              x1={tx}
              y1={topY}
              x2={tx}
              y2={710}
              stroke={rimColor}
              strokeWidth={2.5}
              opacity={0.72}
            />
          );
        })}
      </g>

      {/* Jagged Foreground Cliff Ridge + Backlit Heroic Silhouette */}
      <g transform={`translate(0, ${tiltY + heroDropY})`} style={heroBlurPx > 0 ? {filter: `blur(${heroBlurPx}px)`} : undefined}>
        <path
          d="M -60 1120 L -60 890 L 180 845 L 430 820 L 660 855 L 920 885 L 1240 865 L 1540 830 L 1780 855 L 1980 835 L 1980 1120 Z"
          fill="#05060A"
          stroke={rimColor}
          strokeWidth={3}
        />

        {showHeroSilhouette && (
          <g transform="translate(460, 824) scale(1.18)">
            {/* Organic Backlit Athletic Hero Silhouette (ZERO Dot Eyes, Top-Lit Edge Rim Only) */}
            <path
              d={`M -16 -246 L -19 -260 L -6 -253 L 8 -253 L 21 -260 L 18 -246 C 26 -234 26 -212 14 -202 L 15 -190 C 44 -184 62 -168 68 -134 L 78 -72 C 78 -60 62 -56 56 -68 L 42 -128 L 36 -54 L 56 54 L 26 58 L 4 -14 L -18 58 L -48 54 L -30 -54 L -38 -126 L -54 -66 C ${-64 + windShift * 0.35} -56 -78 -62 -76 -74 L -64 -138 C -56 -170 -38 -184 -15 -190 L -14 -202 C -26 -212 -26 -234 -16 -246 Z`}
              fill="#050609"
            />
            {/* Sharp Directional Crimson Rim Light Catching Head, Shoulders & Raised Skyward Edge */}
            <path
              d="M -19 -260 L -6 -253 L 8 -253 L 21 -260 M -64 -138 C -56 -170 -38 -184 -15 -190 L -14 -202 C -26 -212 -26 -234 -16 -246 M 15 -190 C 44 -184 62 -168 68 -134"
              fill="none"
              stroke={rimColor}
              strokeWidth={3}
              strokeLinecap="round"
            />
          </g>
        )}
      </g>
    </g>
  );
};

/* ============================================================================
   ACTS 1-9 PROCEDURAL MOTION-GRAPHICS & SILHOUETTE EXPANSION
   Zero dot-eye peg-doll characters. Pure rim-lit silhouettes, macro rigs,
   @remotion/noise atmosphere, and @remotion/paths kinetic fracture geometry.
============================================================================ */

const STONE_SPECS = [
  {id: 'power', cx: 816, cy: 500, rx: 22, ry: 28, color: '#A855F7', core: '#F3E8FF', vx: -420, vy: -280, rot: -145},
  {id: 'space', cx: 888, cy: 482, rx: 22, ry: 30, color: '#3B82F6', core: '#DBEAFE', vx: -210, vy: -390, rot: -95},
  {id: 'reality', cx: 966, cy: 480, rx: 23, ry: 31, color: '#EF4444', core: '#FEE2E2', vx: 40, vy: -420, rot: 75},
  {id: 'soul', cx: 1044, cy: 492, rx: 21, ry: 28, color: '#F97316', core: '#FFEDD5', vx: 310, vy: -330, rot: 140},
  {id: 'mind', cx: 928, cy: 585, rx: 32, ry: 36, color: '#FACC15', core: '#FEF9C3', vx: 380, vy: 180, rot: 205},
] as const;

/**
 * 8. GauntletShatterMacro: Towering armored gold Infinity Gauntlet macro shot
 * gripping 6 faceted Infinity Stones against a crimson storm. When shatterProgress (0..1)
 * rises, 5 stones detonate into sharp crystal shards with damped camera shake while the
 * green Time Stone flickers and blinks out.
 */
export const GauntletShatterMacro: React.FC<{
  shatterProgress?: number;
  skyFlash?: number;
}> = ({shatterProgress = 0, skyFlash = 0}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const s = Math.max(0, Math.min(1, shatterProgress));

  const quakeAmp =
    s > 0.05 && s < 0.88
      ? Math.sin(Math.min(1, s * 1.15) * Math.PI) * 20
      : 0;
  const shakeX = quakeAmp > 0.2 ? noise2D('g-sx', frame * 1.7, 0.2) * quakeAmp : 0;
  const shakeY = quakeAmp > 0.2 ? noise2D('g-sy', frame * 1.9, 0.8) * quakeAmp : 0;
  const gripClench = interpolate(s, [0, 0.22, 1], [0, 12, 5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const timeFlicker =
    s < 0.15
      ? 1
      : s > 0.72
      ? 0
      : Math.max(0, (Math.sin(frame * 1.9) * 0.5 + 0.5) * (1 - (s - 0.15) / 0.57));

  const shockR = s > 0.08 ? interpolate(s, [0.08, 0.9], [20, 760], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  const shockOp = s > 0.08 ? interpolate(s, [0.08, 0.25, 0.9], [0, 0.9, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;

  return (
    <g transform={`translate(${shakeX.toFixed(1)}, ${shakeY.toFixed(1)})`}>
      <defs>
        <radialGradient id={`gauntletAura-${uid}`} cx="50%" cy="46%" r="58%">
          <stop offset="0%" stopColor={s > 0.1 ? '#FDE047' : '#DC2626'} stopOpacity={0.38 + s * 0.25} />
          <stop offset="48%" stopColor="#7F1D1D" stopOpacity={0.28} />
          <stop offset="100%" stopColor="#07080D" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`goldPlate-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="32%" stopColor="#D97706" />
          <stop offset="68%" stopColor="#78350F" />
          <stop offset="100%" stopColor="#1C1917" />
        </linearGradient>
        <linearGradient id={`goldRim-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#451A03" />
        </linearGradient>
      </defs>

      {/* Atmospheric crimson-gold bloom */}
      <rect width={1920} height={1080} fill={`url(#gauntletAura-${uid})`} />
      {skyFlash > 0.01 && (
        <rect width={1920} height={1080} fill="#BAE6FD" opacity={Math.min(0.45, skyFlash)} />
      )}

      {/* Drifting Reality Dust & Heat Shimmer */}
      {Array.from({length: 26}).map((_, i) => {
        const px = ((i * 197 + frame * (0.9 + (i % 3) * 0.4)) % 1920);
        const py = 140 + ((i * 131 + noise2D('g-dust', i, frame * 0.01) * 160) % 800);
        const op = 0.16 + ((i * 7) % 10) * 0.03;
        return <circle key={i} cx={px} cy={py} r={1.8 + (i % 3)} fill="#FDE68A" opacity={op} />;
      })}

      {/* Colliding Red Sky Sphere Fragment Pressed by the Gauntlet */}
      <g transform={`translate(930, ${220 - gripClench * 1.4})`}>
        <circle cx={0} cy={0} r={240} fill="none" stroke="#EF4444" strokeWidth={3} opacity={0.45 - s * 0.35} />
        <circle cx={0} cy={0} r={220} fill="rgba(185, 28, 28, 0.18)" opacity={1 - s * 0.85} />
      </g>

      {/* Towering Silhouette Gauntlet Macro Assembly */}
      <g transform={`translate(0, ${28 - gripClench * 0.6})`}>
        {/* Forearm Armory Mass & Vertical Ridge Plating */}
        <path
          d="M 650 1120 L 705 700 L 760 545 L 1110 555 L 1180 730 L 1270 1120 Z"
          fill="#09080D"
          stroke={`url(#goldPlate-${uid})`}
          strokeWidth={6}
        />
        <path
          d="M 730 740 L 820 670 L 940 725 L 1065 675 L 1145 755 L 1185 975 L 700 975 Z"
          fill={`url(#goldPlate-${uid})`}
          stroke="#09080D"
          strokeWidth={5}
          opacity={0.94}
        />
        {/* Recessed Mechanical Forearm Flutes */}
        {[835, 938, 1042].map((fx, i) => (
          <line key={i} x1={fx} y1={720} x2={fx + (i - 1) * 24} y2={960} stroke="#09080D" strokeWidth={4} opacity={0.65} />
        ))}
        <path
          d="M 760 565 L 825 655 L 940 700 L 1060 655 L 1105 565 L 1030 515 L 835 515 Z"
          fill="#14110F"
          stroke={`url(#goldRim-${uid})`}
          strokeWidth={5}
        />

        {/* 3-Joint Articulated Armored Fingers Gripping Upward */}
        {[
          {x: 782, y: 452, w: 60, h: 122, tilt: -14},
          {x: 856, y: 412, w: 64, h: 142, tilt: -5},
          {x: 938, y: 406, w: 66, h: 148, tilt: 3},
          {x: 1020, y: 428, w: 60, h: 132, tilt: 11},
        ].map((fg, idx) => (
          <g
            key={idx}
            transform={`translate(${fg.x}, ${fg.y + gripClench * (idx % 2 === 0 ? 0.55 : 0.75)}) rotate(${fg.tilt})`}
          >
            <path
              d={`M ${-fg.w * 0.46} ${fg.h * 0.45} L ${-fg.w * 0.5} ${-fg.h * 0.35} C ${-fg.w * 0.4} ${-fg.h * 0.58} ${fg.w * 0.4} ${-fg.h * 0.58} ${fg.w * 0.5} ${-fg.h * 0.35} L ${fg.w * 0.46} ${fg.h * 0.45} Z`}
              fill={`url(#goldPlate-${uid})`}
              stroke="#09080D"
              strokeWidth={4.5}
            />
            <line x1={-fg.w * 0.38} y1={-fg.h * 0.14} x2={fg.w * 0.38} y2={-fg.h * 0.14} stroke="#FEF3C7" strokeWidth={2.5} opacity={0.78} />
            <line x1={-fg.w * 0.38} y1={fg.h * 0.14} x2={fg.w * 0.38} y2={fg.h * 0.14} stroke="#09080D" strokeWidth={4} />
          </g>
        ))}

        {/* Sweeping Armored Thumb Clamping Across Front */}
        <g transform={`translate(1152, ${638 + gripClench * 0.4}) rotate(22)`}>
          <rect
            x={-38}
            y={-82}
            width={76}
            height={158}
            rx={24}
            fill={`url(#goldPlate-${uid})`}
            stroke="#09080D"
            strokeWidth={5}
          />
          {/* Green Time Stone Socket */}
          <ellipse cx={-2} cy={-26} rx={22} ry={28} fill="#052E16" stroke="#F59E0B" strokeWidth={4} />
          {timeFlicker > 0.02 && (
            <ellipse cx={-2} cy={-26} rx={16} ry={22} fill="#10B981" opacity={timeFlicker} />
          )}
          {timeFlicker > 0.15 && (
            <ellipse cx={-6} cy={-33} rx={6} ry={8} fill="#D1FAE5" opacity={timeFlicker * 0.9} />
          )}
        </g>

        {/* Knuckle Ridge Armor & Back-of-Hand Center Bevel */}
        <path
          d="M 762 496 L 838 468 L 938 464 L 1038 478 L 1110 518 L 1072 645 L 936 680 L 792 640 Z"
          fill="#1B140C"
          stroke="#F59E0B"
          strokeWidth={4}
        />

        {/* 5 Shattering Infinity Stones + Explosive Energy Arcs */}
        {STONE_SPECS.map((st) => {
          const intact = s < 0.12;
          const fracture = Math.max(0, (s - 0.12) / 0.88);
          return (
            <g key={st.id}>
              <ellipse cx={st.cx} cy={st.cy} rx={st.rx + 5} ry={st.ry + 5} fill="#07080D" stroke="#F59E0B" strokeWidth={3.5} />
              {intact ? (
                <g transform={`translate(${st.cx}, ${st.cy})`}>
                  <ellipse cx={0} cy={0} rx={st.rx} ry={st.ry} fill={st.color} />
                  <polygon points={`0,${-st.ry + 4} ${st.rx - 5},0 0,${st.ry - 4} ${-st.rx + 5},0`} fill={st.core} opacity={0.75} />
                </g>
              ) : (
                <>
                  {/* Blinding Socket Fracture Rays */}
                  <path
                    d={`M ${st.cx} ${st.cy} L ${st.cx + st.vx * 0.35} ${st.cy + st.vy * 0.35}`}
                    stroke={st.core}
                    strokeWidth={3.5}
                    opacity={Math.max(0, 1 - fracture * 1.15)}
                  />
                  {/* 7 Flying Razor Crystal Shards per Stone */}
                  {Array.from({length: 7}).map((_, k) => {
                    const angle = (k / 7) * Math.PI * 2 + st.rot * 0.02;
                    const dist = fracture * (240 + (k % 3) * 145);
                    const tx = st.cx + Math.cos(angle) * dist + st.vx * fracture * 0.48;
                    const ty = st.cy + Math.sin(angle) * dist + st.vy * fracture * 0.48;
                    const shardOp = interpolate(fracture, [0, 0.25, 1], [1, 0.95, 0.14], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    });
                    return (
                      <g
                        key={k}
                        transform={`translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) rotate(${(st.rot + k * 52) * fracture})`}
                        opacity={shardOp}
                      >
                        <polygon
                          points="0,-24 14,2 -2,20 -15,-4"
                          fill={st.color}
                          stroke={st.core}
                          strokeWidth={2}
                        />
                      </g>
                    );
                  })}
                </>
              )}
            </g>
          );
        })}
      </g>

      {/* Shockwave Ring & Evolved @remotion/paths Shatter Rays */}
      {shockR > 25 && (
        <g>
          <circle
            cx={930}
            cy={520}
            r={shockR}
            fill="none"
            stroke="#FEF08A"
            strokeWidth={6}
            opacity={shockOp}
          />
          <circle
            cx={930}
            cy={520}
            r={shockR * 0.72}
            fill="none"
            stroke="#EF4444"
            strokeWidth={3.5}
            opacity={shockOp * 0.75}
          />
        </g>
      )}
    </g>
  );
};

/**
 * Shared Act-0-grade cel-shaded Doctor Doom faceplate (2-tone brushed steel planes,
 * heavy brow bar, 4 cheek rivets, vertical breather slats, volumetric emerald eyes).
 */
const CelDoomFaceplate: React.FC<{
  scale?: number;
  skewY?: number;
  eyeColor?: string;
  glowColor?: string;
}> = ({scale = 1, skewY = 0, eyeColor = '#10B981', glowColor = '#A7F3D0'}) => {
  const uid = useId().replace(/:/g, '');
  return (
    <g transform={`scale(${scale}) skewY(${skewY})`}>
      <defs>
        <linearGradient id={`celSteelL-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="55%" stopColor="#64748B" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <linearGradient id={`celSteelR-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="65%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
      </defs>
      {/* Chiseled Steel Faceplate Base */}
      <polygon
        points="0,-96 -68,-56 -62,28 -35,82 0,94 35,82 62,28 68,-56"
        fill={`url(#celSteelL-${uid})`}
        stroke={INK}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      {/* Shadowed Half Plane */}
      <polygon points="0,-96 68,-56 62,28 35,82 0,94" fill={`url(#celSteelR-${uid})`} opacity={0.92} />
      {/* Left Cheek Specular Bevel */}
      <polygon points="-64,-52 -10,-86 -6,-18 -56,22" fill="#F1F5F9" opacity={0.28} />
      {/* Heavy Angular Brow Bar */}
      <polygon
        points="-70,-44 -28,-32 0,-28 28,-32 70,-44 66,-62 0,-50 -66,-62"
        fill="#1E293B"
        stroke={INK}
        strokeWidth={3.5}
      />
      {/* Chiseled Nose Ridge */}
      <polygon points="0,-30 -9,14 0,20 9,14" fill="#475569" stroke={INK} strokeWidth={2.2} />
      {/* Eye Wells + Ignited Volumetric Slits */}
      <polygon points="-54,-30 -13,-21 -17,-8 -50,-14" fill="#04060A" stroke={INK} strokeWidth={2.5} />
      <polygon points="54,-30 13,-21 17,-8 50,-14" fill="#04060A" stroke={INK} strokeWidth={2.5} />
      <ellipse cx={-32} cy={-18} rx={22} ry={10} fill={eyeColor} opacity={0.45} />
      <polygon points="-45,-22 -19,-17 -21,-13 -43,-17" fill={eyeColor} />
      <ellipse cx={-32} cy={-18} rx={9} ry={2.5} fill="#ECFDF5" />
      <ellipse cx={32} cy={-18} rx={22} ry={10} fill={eyeColor} opacity={0.45} />
      <polygon points="45,-22 19,-17 21,-13 43,-17" fill={eyeColor} />
      <ellipse cx={32} cy={-18} rx={9} ry={2.5} fill="#ECFDF5" />
      <line x1={-68} y1={-18} x2={68} y2={-18} stroke={glowColor} strokeWidth={1.6} opacity={0.68} />
      {/* 4 Cheek Rivets */}
      {[
        [-52, 6],
        [-47, 28],
        [52, 6],
        [47, 28],
      ].map(([rx, ry], idx) => (
        <circle key={idx} cx={rx} cy={ry} r={2.6} fill="#CBD5E1" stroke={INK} strokeWidth={1.6} />
      ))}
      {/* Mouth Grille Slats */}
      <polygon points="-29,31 29,31 24,66 -24,66" fill="#0F172A" stroke={INK} strokeWidth={3} />
      {[-17, -8.5, 0, 8.5, 17].map((gx) => (
        <rect key={gx} x={gx - 2.2} y={36} width={4.4} height={25} rx={1.2} fill="#040609" stroke="#334155" strokeWidth={1} />
      ))}
    </g>
  );
};

/**
 * 9. WarRoomHologramEnv: Obsidian subterranean Illuminati / Cabal war room
 * with sweeping overhead volumetric spotlights, a dual-Earth collision hologram,
 * and chest-up 3/4 cel-shaded portraits of Black Panther (T'Challa) and Namor.
 */
export const WarRoomHologramEnv: React.FC<{
  collisionProgress?: number;
  showDetonator?: boolean;
  triggerPressProgress?: number;
  hologramTint?: string;
  councilMode?: 'illuminati' | 'cabal';
}> = ({
  collisionProgress = 0.5,
  showDetonator = false,
  triggerPressProgress = 0,
  hologramTint = '#EF4444',
}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const c = Math.max(0, Math.min(1, collisionProgress));
  const spin = frame * 0.65;
  const beamSway = Math.sin(frame * 0.025) * 42;
  const ringEvo = evolvePath(Math.min(1, 0.25 + c * 0.75), 'M -290 0 A 290 88 0 1 0 290 0 A 290 88 0 1 0 -290 0');
  const distX = interpolate(c, [0, 1], [190, 58], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const bridgePulse = 0.55 + Math.sin(frame * 0.16) * 0.35;

  return (
    <g>
      <defs>
        <linearGradient id={`obsidianWall-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#05070B" />
          <stop offset="55%" stopColor="#0C111C" />
          <stop offset="100%" stopColor="#040508" />
        </linearGradient>
        <linearGradient id={`spotCone-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={hologramTint} stopOpacity={0.32} />
          <stop offset="65%" stopColor="#94A3B8" stopOpacity={0.08} />
          <stop offset="100%" stopColor="#000000" stopOpacity={0} />
        </linearGradient>
        <radialGradient id={`holoBloom-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={hologramTint} stopOpacity={0.34} />
          <stop offset="60%" stopColor="#0F172A" stopOpacity={0.12} />
          <stop offset="100%" stopColor="#000000" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`bpArmor-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="52%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#090D16" />
        </linearGradient>
        <linearGradient id={`namorSkin-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D69E76" />
          <stop offset="58%" stopColor="#A66B46" />
          <stop offset="100%" stopColor="#5C351E" />
        </linearGradient>
        <linearGradient id={`namorGold-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="45%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
        <linearGradient id={`namorScale-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0F766E" />
          <stop offset="60%" stopColor="#064E3B" />
          <stop offset="100%" stopColor="#042F2E" />
        </linearGradient>
      </defs>

      <rect width={1920} height={1080} fill={`url(#obsidianWall-${uid})`} />

      {/* Brutalist Subterranean Chamber Ribs */}
      {[120, 320, 1600, 1800].map((px, idx) => (
        <g key={idx}>
          <rect x={px - 28} y={0} width={56} height={1080} fill="#080B12" stroke="#1E293B" strokeWidth={2} />
          <line x1={px} y1={0} x2={px} y2={920} stroke={hologramTint} strokeWidth={1.5} opacity={0.22} />
        </g>
      ))}

      {/* Sweeping Overhead Volumetric Spotlight Beams */}
      <polygon
        points={`${760 + beamSway * 0.4},0 ${1160 + beamSway * 0.4},0 1440,940 480,940`}
        fill={`url(#spotCone-${uid})`}
      />
      <polygon
        points={`${320 - beamSway},0 ${500 - beamSway},0 840,940 200,940`}
        fill={`url(#spotCone-${uid})`}
        opacity={0.42}
      />
      <polygon
        points={`${1420 + beamSway},0 ${1600 + beamSway},0 1740,940 1080,940`}
        fill={`url(#spotCone-${uid})`}
        opacity={0.42}
      />

      {/* Obsidian War Table Perspective Surface */}
      <polygon
        points="220,760 1700,760 1980,1080 -60,1080"
        fill="#070A10"
        stroke="#334155"
        strokeWidth={3}
      />
      <ellipse cx={960} cy={790} rx={520} ry={84} fill="#0B111E" stroke={hologramTint} strokeWidth={2.5} opacity={0.85} />
      <ellipse cx={960} cy={455} rx={420} ry={250} fill={`url(#holoBloom-${uid})`} />

      {/* Central Wireframe Dual-Earth Collision Hologram */}
      <g transform="translate(960, 445)">
        <path
          d="M -290 0 A 290 88 0 1 0 290 0 A 290 88 0 1 0 -290 0"
          fill="none"
          stroke="#64748B"
          strokeWidth={1.8}
          strokeDasharray={ringEvo.strokeDasharray}
          strokeDashoffset={ringEvo.strokeDashoffset}
          opacity={0.65}
        />
        <g transform={`translate(${-distX}, 0)`}>
          <circle cx={0} cy={0} r={116} fill="rgba(56, 189, 248, 0.12)" stroke="#38BDF8" strokeWidth={2.8} />
          <ellipse cx={0} cy={0} rx={54 + Math.sin(spin * 0.04) * 16} ry={116} fill="none" stroke="#38BDF8" strokeWidth={1.5} opacity={0.75} />
          <ellipse cx={0} cy={0} rx={116} ry={40} fill="none" stroke="#38BDF8" strokeWidth={1.5} opacity={0.75} />
          <text x={-52} y={156} textAnchor="middle" fill="#BAE6FD" fontSize={15} fontWeight={800} letterSpacing="0.14em" fontFamily="JetBrains Mono, monospace">
            EARTH-616
          </text>
        </g>
        <g transform={`translate(${distX}, 0)`}>
          <circle cx={0} cy={0} r={116} fill="rgba(239, 68, 68, 0.14)" stroke={hologramTint} strokeWidth={2.8} />
          <ellipse cx={0} cy={0} rx={54 - Math.cos(spin * 0.04) * 16} ry={116} fill="none" stroke={hologramTint} strokeWidth={1.5} opacity={0.75} />
          <ellipse cx={0} cy={0} rx={116} ry={40} fill="none" stroke={hologramTint} strokeWidth={1.5} opacity={0.75} />
          <text x={68} y={156} textAnchor="middle" fill="#FECACA" fontSize={15} fontWeight={800} letterSpacing="0.14em" fontFamily="JetBrains Mono, monospace">
            INCURSION EARTH
          </text>
        </g>
        <ellipse
          cx={0}
          cy={0}
          rx={24 + c * 32}
          ry={136}
          fill={hologramTint}
          opacity={0.22 + bridgePulse * 0.28}
          stroke="#FEF08A"
          strokeWidth={2.5}
        />
      </g>

      {/* Antimatter Injection Console Trigger */}
      {showDetonator && (
        <g transform="translate(960, 825)">
          <polygon points="-96,42 96,42 74,-28 -74,-28" fill="#111827" stroke={hologramTint} strokeWidth={3} />
          <circle
            cx={0}
            cy={-10 + triggerPressProgress * 14}
            r={28}
            fill="#EF4444"
            stroke="#FEF08A"
            strokeWidth={3}
            opacity={0.78 + bridgePulse * 0.22}
          />
          <text x={0} y={28} textAnchor="middle" fill="#FECACA" fontSize={12} fontWeight={800} letterSpacing="0.18em" fontFamily="JetBrains Mono, monospace">
            ANTIMATTER INJECTION
          </text>
        </g>
      )}

      {/* LEFT FOREGROUND CHEST-UP 3/4 PORTRAIT: BLACK PANTHER (T'CHALLA) */}
      <g transform="translate(330, 880)">
        {/* Muscular Charcoal Vibranium Shoulders & Armored Chest */}
        <path
          d="M -215 210 L -195 10 C -175 -75 -115 -112 -45 -126 L -38 -170 L 42 -170 L 52 -124 C 128 -108 188 -62 212 30 L 235 210 Z"
          fill={`url(#bpArmor-${uid})`}
          stroke={INK}
          strokeWidth={7}
          strokeLinejoin="round"
        />
        {/* 2-Tone Cel-Shadow Chest Plane & Vibranium Tactical Seams */}
        <path d="M 10 -122 C 95 -105 162 -60 185 35 L 205 210 L 5 210 Z" fill="#090D16" opacity={0.78} />
        <path d="M -145 45 L -68 8 L -32 72 L -115 170" fill="none" stroke="#9333EA" strokeWidth={3} opacity={0.8} />
        <path d="M 145 45 L 68 8 L 32 72" fill="none" stroke="#A855F7" strokeWidth={2.5} opacity={0.58} />
        <path d="M -178 15 C -145 -52 -95 -88 -45 -105" fill="none" stroke="#F59E0B" strokeWidth={3.5} opacity={0.65} />

        {/* Ornate Silver Vibranium Panther-Claw Necklace */}
        <path d="M -82 -94 C -30 -52 38 -52 92 -94" fill="none" stroke="#CBD5E1" strokeWidth={7} strokeLinecap="round" />
        {[
          {x: -56, y: -62, rot: 22},
          {x: -28, y: -52, rot: 10},
          {x: 0, y: -48, rot: 0},
          {x: 28, y: -52, rot: -10},
          {x: 56, y: -62, rot: -22},
        ].map((fang, i) => (
          <polygon
            key={i}
            points="0,0 -7,24 0,34 7,24"
            transform={`translate(${fang.x}, ${fang.y}) rotate(${fang.rot})`}
            fill="#E2E8F0"
            stroke={INK}
            strokeWidth={2.5}
          />
        ))}

        {/* 3/4 Angled Sculpted Panther Cowl With Tight Feline Ears & White Lens Eyes */}
        <g transform="translate(8, -228) rotate(4)">
          <path
            d="M -62 32 C -74 -15 -70 -64 -52 -88 L -56 -112 L -26 -96 C -10 -104 18 -104 38 -96 L 60 -112 L 58 -84 C 82 -56 84 -10 72 34 C 54 68 28 84 4 86 C -22 86 -46 66 -62 32 Z"
            fill={`url(#bpArmor-${uid})`}
            stroke={INK}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          {/* Deep Right-Half Shadow Bevel */}
          <path d="M 10 -100 L 60 -112 L 58 -84 C 82 -56 84 -10 72 34 C 54 68 28 84 4 86 Z" fill="#070A12" opacity={0.82} />
          {/* Sculpted Brow, Cheekbone & Chin Armor Seams */}
          <path d="M -52 -24 L -12 -6 L 26 -14 L 68 -30 M -12 -6 L -6 46 L 14 58" fill="none" stroke="#64748B" strokeWidth={2.5} opacity={0.78} />
          <path d="M -56 -84 L -56 -112 L -26 -96" fill="none" stroke="#F59E0B" strokeWidth={2.5} opacity={0.7} />
          {/* Glowing Silver-White Angled Panther Lenses */}
          <polygon points="-38,-22 -8,-12 -14,2 -36,-6" fill="#F8FAFC" stroke={INK} strokeWidth={2.5} />
          <polygon points="48,-24 18,-12 24,2 44,-8" fill="#E2E8F0" stroke={INK} strokeWidth={2.5} />
        </g>
      </g>

      {/* RIGHT FOREGROUND CHEST-UP 3/4 PORTRAIT: NAMOR + ORNATE NEPTUNE TRIDENT */}
      <g transform="translate(1570, 880)">
        {/* Ornate 3-Pronged Golden Neptune Trident Rising Behind & Beside His Grip */}
        <g transform="translate(-148, -120) rotate(-8)">
          <rect x={-7} y={-230} width={14} height={600} fill={`url(#namorGold-${uid})`} stroke={INK} strokeWidth={4} />
          <path
            d="M -68 -215 C -38 -195 38 -195 68 -215 L 54 -238 L -54 -238 Z"
            fill={`url(#namorGold-${uid})`}
            stroke={INK}
            strokeWidth={4}
          />
          <polygon points="-58,-220 -74,-318 -38,-262 -42,-220" fill={`url(#namorGold-${uid})`} stroke={INK} strokeWidth={3.5} />
          <polygon points="58,-220 74,-318 38,-262 42,-220" fill={`url(#namorGold-${uid})`} stroke={INK} strokeWidth={3.5} />
          <polygon points="0,-368 -18,-278 -10,-220 10,-220 18,-278" fill="#FEF08A" stroke={INK} strokeWidth={4} />
          <line x1={0} y1={-350} x2={0} y2={-228} stroke="#92400E" strokeWidth={2.5} />
        </g>

        {/* Emerald/Teal Scale Armor Torso & Gold Pauldrons */}
        <path
          d="M -210 210 L -188 22 C -165 -68 -108 -108 -42 -124 L -32 -166 L 44 -166 L 52 -120 C 122 -102 182 -56 206 38 L 228 210 Z"
          fill={`url(#namorScale-${uid})`}
          stroke={INK}
          strokeWidth={7}
          strokeLinejoin="round"
        />
        <path d="M -18 -122 L -205 210 L 228 210 L 206 38 Z" fill="#041E1B" opacity={0.55} />
        {/* Scale Armor Seam Chevron Details */}
        <path d="M -112 28 L -18 68 L 88 26 M -98 84 L -14 120 L 76 80" fill="none" stroke="#14B8A6" strokeWidth={3} opacity={0.42} />
        {/* Beveled Golden Pauldrons + Chest Collar Strap */}
        <path d="M -186 24 C -168 -64 -116 -108 -52 -122 L -46 -62 L -142 -14 Z" fill={`url(#namorGold-${uid})`} stroke={INK} strokeWidth={5} />
        <path d="M 188 28 C 170 -60 116 -102 52 -118 L 46 -58 L 144 -10 Z" fill={`url(#namorGold-${uid})`} stroke={INK} strokeWidth={5} />
        <path d="M -54 -110 L 0 -38 L 54 -110" fill="none" stroke="#FACC15" strokeWidth={8} />
        <polygon points="0,-54 18,-36 0,-18 -18,-36" fill="#38BDF8" stroke={INK} strokeWidth={3} />

        {/* Gripping Left Armored Forearm Holding Trident Shaft */}
        <path
          d="M -178 44 L -158 -68 L -116 -64 L -128 58 Z"
          fill={`url(#namorGold-${uid})`}
          stroke={INK}
          strokeWidth={4.5}
        />

        {/* Sculpted 3/4 Atlantean Head Profile: Pointed Ears, Swept Dark Hair, Detailed Eyes */}
        <g transform="translate(-8, -228) rotate(-4)">
          <path
            d="M -64 26 C -68 -24 -64 -76 -26 -96 C 18 -114 58 -92 68 -48 C 76 -12 64 40 36 66 C 8 88 -36 74 -64 26 Z"
            fill={`url(#namorSkin-${uid})`}
            stroke={INK}
            strokeWidth={5.5}
          />
          <path d="M -64 26 C -48 64 -12 78 24 68 C 8 54 -22 36 -28 -8 L -64 -10 Z" fill="#5C351E" opacity={0.62} />
          <polygon points="56,-22 92,-48 74,4 52,6" fill={`url(#namorSkin-${uid})`} stroke={INK} strokeWidth={4} />
          <path
            d="M -62 -28 C -74 -72 -44 -114 14 -112 C 62 -110 82 -76 74 -26 C 62 -46 42 -66 12 -64 C -14 -62 -28 -80 -44 -60 Z"
            fill="#090D16"
            stroke={INK}
            strokeWidth={5}
          />
          <path d="M -26 -94 C 12 -98 42 -84 58 -58" fill="none" stroke="#475569" strokeWidth={3.5} opacity={0.75} />
          <path d="M -52 -24 L -24 -18 M -10 -20 L 22 -28" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          {/* Sharp Inked Sclera & Iris Pupils Looking Left At Hologram */}
          <polygon points="-46,-15 -24,-11 -28,-4 -44,-8" fill="#F8FAFC" stroke={INK} strokeWidth={1.8} />
          <circle cx={-38} cy={-10} r={2.8} fill="#0F172A" />
          <polygon points="-4,-15 18,-19 15,-11 -2,-8" fill="#F8FAFC" stroke={INK} strokeWidth={1.8} />
          <circle cx={4} cy={-13} r={2.8} fill="#0F172A" />
          <path d="M -24 -12 L -32 18 L -18 22 M -34 38 L 2 36" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
};

/**
 * 10. LibraryOfWorldsProceduralBG: Deep emerald-and-obsidian architectural perspective vault
 * with receding glowing golden containment spheres, rotating @remotion/paths clockwork rings,
 * and a commanding chest-up cel-shaded portrait of Rabum Alal Doom in a blood-purple hood
 * with ornate top-layered gold collar clasps, steel riveted mask, and armored gauntlet.
 */
export const LibraryOfWorldsProceduralBG: React.FC<{
  shardGlow?: number;
  revealRabum?: boolean;
}> = ({shardGlow = 0.85, revealRabum = true}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const rotSlow = frame * 0.28;
  const rotReverse = -frame * 0.42;

  const arcA = evolvePath(0.84, 'M -250 0 A 250 250 0 1 1 250 0');
  const arcB = evolvePath(0.68, 'M 190 0 A 190 190 0 1 0 -190 0');

  return (
    <g>
      <defs>
        <radialGradient id={`vaultCore-${uid}`} cx="50%" cy="38%" r="58%">
          <stop offset="0%" stopColor="#10B981" stopOpacity={0.36} />
          <stop offset="48%" stopColor="#064E3B" stopOpacity={0.22} />
          <stop offset="100%" stopColor="#04060A" stopOpacity={1} />
        </radialGradient>
        <linearGradient id={`rabumCapeL-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9333EA" />
          <stop offset="52%" stopColor="#581C87" />
          <stop offset="100%" stopColor="#2E0219" />
        </linearGradient>
        <linearGradient id={`rabumCapeR-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4C0519" />
          <stop offset="65%" stopColor="#2A0416" />
          <stop offset="100%" stopColor="#09030C" />
        </linearGradient>
        <linearGradient id={`rabumSteel-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#CBD5E1" />
          <stop offset="58%" stopColor="#475569" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <linearGradient id={`goldClasp-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
      </defs>

      <rect width={1920} height={1080} fill="#04070B" />
      <rect width={1920} height={1080} fill={`url(#vaultCore-${uid})`} />

      {[1.0, 0.78, 0.58, 0.41, 0.27].map((sc, idx) => (
        <g key={idx} transform={`translate(960, 420) scale(${sc})`} opacity={0.28 + idx * 0.14}>
          <path
            d="M -680 560 L -680 -120 Q -680 -460 0 -520 Q 680 -460 680 -120 L 680 560"
            fill="none"
            stroke="#10B981"
            strokeWidth={6 / sc}
          />
        </g>
      ))}

      {[
        {x: 340, y: 310, r: 42},
        {x: 520, y: 375, r: 26},
        {x: 680, y: 405, r: 16},
        {x: 1580, y: 310, r: 42},
        {x: 1400, y: 375, r: 26},
        {x: 1240, y: 405, r: 16},
      ].map((orb, i) => {
        const pulse = 0.6 + Math.sin(frame * 0.08 + i * 1.1) * 0.25;
        return (
          <g key={i} opacity={pulse}>
            <circle cx={orb.x} cy={orb.y} r={orb.r} fill="#F59E0B" opacity={0.22} />
            <circle cx={orb.x} cy={orb.y} r={orb.r * 0.65} fill="#FEF08A" opacity={0.68} />
          </g>
        );
      })}

      <g transform="translate(960, 405)">
        <g transform={`rotate(${rotSlow})`}>
          <circle cx={0} cy={0} r={290} fill="none" stroke="#10B981" strokeWidth={2} strokeDasharray="10 18" opacity={0.55} />
          <path
            d="M -250 0 A 250 250 0 1 1 250 0"
            fill="none"
            stroke="#FBBF24"
            strokeWidth={3.5}
            strokeDasharray={arcA.strokeDasharray}
            strokeDashoffset={arcA.strokeDashoffset}
            opacity={0.78}
          />
        </g>
        <g transform={`rotate(${rotReverse})`}>
          <path
            d="M 190 0 A 190 190 0 1 0 -190 0"
            fill="none"
            stroke="#34D399"
            strokeWidth={3}
            strokeDasharray={arcB.strokeDasharray}
            strokeDashoffset={arcB.strokeDashoffset}
            opacity={0.85}
          />
          <polygon points="0,-132 114,66 -114,66" fill="none" stroke="#FDE68A" strokeWidth={2} opacity={0.48} />
        </g>
      </g>

      <polygon points="180,860 1740,860 1980,1080 -60,1080" fill="#05080D" stroke="#10B981" strokeWidth={2.5} />

      {/* COMMANDING CHEST-UP CEL-SHADED RABUM ALAL (DOCTOR DOOM) PORTRAIT */}
      {revealRabum && (
        <g transform="translate(960, 865)">
          <ellipse cx={0} cy={40} rx={360} ry={180} fill="#10B981" opacity={0.14} />

          {/* Sweeping Multi-Fold Blood-Purple Mantle Anchored to Bottom Frame */}
          <path
            d="M -360 240 L -315 -65 C -265 -195 -165 -248 -88 -268 L 88 -268 C 165 -248 265 -195 315 -65 L 360 240 Z"
            fill={`url(#rabumCapeL-${uid})`}
            stroke={INK}
            strokeWidth={7}
          />
          <path d="M 18 -264 C 138 -238 242 -175 292 -50 L 336 240 L -15 240 Z" fill={`url(#rabumCapeR-${uid})`} opacity={0.9} />
          <path d="M -275 180 C -245 20 -205 -110 -128 -210 M -165 215 C -145 65 -115 -65 -72 -180" fill="none" stroke="#A855F7" strokeWidth={4} opacity={0.45} />
          <path d="M 270 190 C 235 35 190 -100 120 -195" fill="none" stroke="#09030C" strokeWidth={6} opacity={0.65} />

          {/* Armored Chest Tunic, Utility Belt & Shoulder Armor Seams */}
          <polygon points="-155,-145 155,-145 195,240 -195,240" fill="#3B0764" stroke={INK} strokeWidth={6} />
          <polygon points="0,-145 155,-145 195,240 0,240" fill="#1E052A" opacity={0.82} />
          <path d="M -135 -42 L -20 15 L 20 15 L 135 -42" fill="none" stroke="#07080D" strokeWidth={5} />
          <polygon points="-24,-100 24,-100 32,85 -32,85" fill="#1E293B" stroke={INK} strokeWidth={4} />

          {/* Deep Angular Blood-Purple Hood Cowl Framing Riveted Mask */}
          <path
            d="M -162 -136 C -158 -268 -118 -384 0 -415 C 118 -384 158 -268 162 -136 C 118 -116 58 -108 0 -108 C -58 -108 -118 -116 -162 -136 Z"
            fill={`url(#rabumCapeL-${uid})`}
            stroke={INK}
            strokeWidth={7}
          />
          <path d="M 0 -415 C 118 -384 158 -268 162 -136 C 118 -116 58 -108 0 -108 Z" fill={`url(#rabumCapeR-${uid})`} opacity={0.85} />
          <path d="M -112 -138 C -106 -248 -78 -338 0 -362 C 78 -338 106 -248 112 -138 Z" fill="#05070B" />
          <path d="M -144 -165 C -136 -275 -94 -372 -8 -406" fill="none" stroke="#C084FC" strokeWidth={4.5} opacity={0.85} />

          {/* Ornate Gold Collar Clasps & Chain Link LAYERED CLEANLY ON TOP OF HOOD HEM */}
          <path d="M -112 -132 Q 0 -86 112 -132" fill="none" stroke="#F59E0B" strokeWidth={7} strokeDasharray="14 6" />
          <circle cx={-122} cy={-132} r={24} fill={`url(#goldClasp-${uid})`} stroke={INK} strokeWidth={4.5} />
          <circle cx={-122} cy={-132} r={9} fill="#10B981" stroke={INK} strokeWidth={2.5} />
          <circle cx={122} cy={-132} r={24} fill={`url(#goldClasp-${uid})`} stroke={INK} strokeWidth={4.5} />
          <circle cx={122} cy={-132} r={9} fill="#10B981" stroke={INK} strokeWidth={2.5} />

          {/* Riveted Brushed-Steel Mask */}
          <g transform="translate(0, -242)">
            <CelDoomFaceplate scale={1.18} eyeColor="#10B981" glowColor="#A7F3D0" />
          </g>

          {/* Grounded Sculpted Right Steel Gauntlet Connected From Sleeve Fold */}
          <g transform="translate(208, -32)">
            <path
              d="M -68 240 L -42 22 L 42 18 L 54 240 Z"
              fill={`url(#rabumSteel-${uid})`}
              stroke={INK}
              strokeWidth={5.5}
            />
            <line x1={-40} y1={72} x2={40} y2={66} stroke={INK} strokeWidth={4} />
            <line x1={-46} y1={134} x2={44} y2={128} stroke={INK} strokeWidth={4} />
            <polygon
              points="-34,24 -42,-36 -18,-56 12,-58 46,-38 42,22"
              fill={`url(#rabumSteel-${uid})`}
              stroke={INK}
              strokeWidth={5}
            />
            {[-26, -8, 10, 28].map((fx, idx) => (
              <rect
                key={idx}
                x={fx - 7}
                y={-76 + (idx === 0 || idx === 3 ? 8 : 0)}
                width={14}
                height={34}
                rx={5}
                fill="#94A3B8"
                stroke={INK}
                strokeWidth={3.5}
              />
            ))}
            <g transform="translate(4, -124)">
              <circle cx={0} cy={0} r={82} fill="#10B981" opacity={0.34 * shardGlow} />
              <polygon points="0,-62 34,-8 22,52 -22,52 -34,-8" fill="#10B981" stroke={INK} strokeWidth={4} />
              <polygon points="0,-62 0,52 -22,52 -34,-8" fill="#A7F3D0" opacity={0.85} />
              <polygon points="0,-42 16,-4 0,34 -16,-4" fill="#FEF08A" opacity={0.72} />
            </g>
          </g>
        </g>
      )}
    </g>
  );
};

/**
 * 11. LifeRaftHullSplitMacro: Tearing sci-fi starship bulkhead with beveled armor
 * plates, hazard chevrons, molten orange-white shear edges, Future Foundation cel-shaded
 * Reed Richards reaching across, and Sue Storm bracing a cracking psionic shield inside a
 * bolted viewport.
 */
export const LifeRaftHullSplitMacro: React.FC<{
  splitProgress?: number;
  reachProgress?: number;
}> = ({splitProgress = 0.5, reachProgress = 0.6}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const s = Math.max(0, Math.min(1, splitProgress));
  const r = Math.max(0, Math.min(1, reachProgress));

  const crackGap = interpolate(s, [0, 1], [8, 340], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const jitterX = s > 0.08 ? noise2D('raft-jx', frame * 1.4, 0) * (5 + s * 13) : 0;
  const jitterY = s > 0.08 ? noise2D('raft-jy', frame * 1.6, 1) * (5 + s * 13) : 0;
  const glassCrack = evolvePath(
    Math.min(1, 0.4 + s * 0.6),
    'M -95 -105 L -18 -20 L 72 48 M 78 -98 L -4 -6 L -84 96 M -110 24 L 8 6 L 98 -18',
  );
  const strobeOp = 0.42 + Math.sin(frame * 0.35) * 0.38;

  return (
    <g transform={`translate(${jitterX.toFixed(1)}, ${jitterY.toFixed(1)})`}>
      <defs>
        <linearGradient id={`hullMetalL-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="48%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#090D16" />
        </linearGradient>
        <linearGradient id={`hullMetalR-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="55%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#05080F" />
        </linearGradient>
        <radialGradient id={`whiteAbyss-${uid}`} cx="50%" cy="50%" r="54%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
          <stop offset="35%" stopColor="#FEF08A" stopOpacity={0.9} />
          <stop offset="72%" stopColor="#38BDF8" stopOpacity={0.38} />
          <stop offset="100%" stopColor="#0284C7" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`ffSuitWhite-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
        <linearGradient id={`sueSkin-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F8D8C2" />
          <stop offset="65%" stopColor="#DDA684" />
          <stop offset="100%" stopColor="#9E694C" />
        </linearGradient>
        <linearGradient id={`sueHair-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#EAB308" />
          <stop offset="100%" stopColor="#A16207" />
        </linearGradient>
      </defs>

      {/* Blinding Pure White & Gold Void Breach */}
      <rect width={1920} height={1080} fill="#04070D" />
      <rect x={820 - crackGap * 0.45} y={0} width={280 + crackGap * 0.9} height={1080} fill="#FFFFFF" opacity={0.55 + s * 0.45} />
      <ellipse cx={960} cy={540} rx={420 + crackGap * 1.9} ry={840} fill={`url(#whiteAbyss-${uid})`} opacity={0.78 + s * 0.22} />
      <polygon points="940,540 80,20 80,1060" fill="#FFFFFF" opacity={0.14 + s * 0.16} />
      <polygon points="980,540 1840,40 1840,1040" fill="#E0F2FE" opacity={0.12 + s * 0.14} />

      {/* LEFT TEARING STARSHIP BULKHEAD */}
      <g transform={`translate(${(-crackGap * 0.46).toFixed(1)}, ${(crackGap * 0.06).toFixed(1)}) rotate(${-s * 3.0} 480 540)`}>
        <path
          d="M -120 -40 L 1010 -40 L 940 240 L 1030 470 L 910 730 L 990 1120 L -120 1120 Z"
          fill={`url(#hullMetalL-${uid})`}
          stroke={INK}
          strokeWidth={7}
        />
        {/* Industrial Bevel Armor Ribs & Hydraulic Conduits */}
        <polygon points="-80,220 945,220 935,280 -80,280" fill="#0F172A" stroke={INK} strokeWidth={4} />
        <polygon points="-80,760 920,760 945,830 -80,830" fill="#0F172A" stroke={INK} strokeWidth={4} />
        <rect x={165} y={-40} width={44} height={1160} fill="#1E293B" stroke={INK} strokeWidth={4} />
        <rect x={540} y={-40} width={32} height={1160} fill="#0F172A" stroke={INK} strokeWidth={3.5} />
        {/* Yellow-Black Warning Hazard Chevrons Along Bulkhead Sill */}
        {Array.from({length: 12}).map((_, i) => (
          <polygon
            key={i}
            points={`${220 + i * 56},232 ${248 + i * 56},232 ${234 + i * 56},268 ${206 + i * 56},268`}
            fill={i % 2 === 0 ? '#FACC15' : '#090D16'}
          />
        ))}
        {/* Stencil Safely Below Top-Left HUD Badge */}
        <text x={245} y={336} fill="#94A3B8" fontSize={20} fontWeight={900} letterSpacing="0.2em" fontFamily="JetBrains Mono, monospace">
          LIFE RAFT // HULL-01
        </text>
        <rect x={225} y={850} width={410} height={54} rx={8} fill="#090D16" stroke={INK} strokeWidth={4} />
        <rect x={242} y={863} width={376} height={28} rx={4} fill="#EF4444" opacity={strobeOp} />

        {/* Molten Orange-White Sheared Metal Fracture Lip */}
        <path
          d="M 1010 -40 L 940 240 L 1030 470 L 910 730 L 990 1120"
          fill="none"
          stroke="#F97316"
          strokeWidth={14}
          opacity={0.78}
        />
        <path
          d="M 1010 -40 L 940 240 L 1030 470 L 910 730 L 990 1120"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={6}
        />
      </g>

      {/* RIGHT SEVERED HULL MODULE WITH BOLTED PORTHOLE */}
      <g transform={`translate(${(crackGap * 0.5).toFixed(1)}, ${(-crackGap * 0.05).toFixed(1)}) rotate(${s * 3.4} 1440 540)`}>
        <path
          d="M 1045 -40 L 2040 -40 L 2040 1120 L 1015 1120 L 945 730 L 1065 470 L 975 240 Z"
          fill={`url(#hullMetalR-${uid})`}
          stroke={INK}
          strokeWidth={7}
        />
        <polygon points="985,220 1980,220 1980,280 995,280" fill="#090D16" stroke={INK} strokeWidth={4} />
        <polygon points="975,760 1980,760 1980,830 985,830" fill="#090D16" stroke={INK} strokeWidth={4} />
        {Array.from({length: 10}).map((_, i) => (
          <polygon
            key={i}
            points={`${1080 + i * 56},774 ${1108 + i * 56},774 ${1094 + i * 56},816 ${1066 + i * 56},816`}
            fill={i % 2 === 0 ? '#FACC15' : '#090D16'}
          />
        ))}
        <path d="M 1045 -40 L 975 240 L 1065 470 L 945 730 L 1015 1120" fill="none" stroke="#F97316" strokeWidth={14} opacity={0.75} />
        <path d="M 1045 -40 L 975 240 L 1065 470 L 945 730 L 1015 1120" fill="none" stroke="#FFFFFF" strokeWidth={6} />

        {/* HEAVY BOLTED VIEWPORT CONTAINING CEL-SHADED SUE STORM & CRACKING PSIONIC SHIELD */}
        <g transform="translate(1335, 535)">
          {/* Outer Titanium Porthole Collar & Rivets */}
          <polygon
            points="-155,-185 155,-185 190,-150 190,150 155,185 -155,185 -190,150 -190,-150"
            fill="#1E293B"
            stroke={INK}
            strokeWidth={7}
          />
          <polygon
            points="-135,-162 135,-162 162,-135 162,135 135,162 -135,162 -162,135 -162,-135"
            fill="#0B2942"
            stroke="#38BDF8"
            strokeWidth={4}
          />
          {[
            [-156, -150],
            [156, -150],
            [-156, 150],
            [156, 150],
            [0, -172],
            [0, 172],
          ].map(([bx, by], i) => (
            <circle key={i} cx={bx} cy={by} r={7} fill="#94A3B8" stroke={INK} strokeWidth={2.5} />
          ))}

          {/* Cel-Shaded Sue Storm Inside Viewport Facing Left Toward Reed */}
          <g transform="translate(24, 24) scale(1.08)">
            <path
              d="M -28 -96 C 14 -128 74 -112 94 -62 C 110 -22 104 42 96 146 L -34 146 Z"
              fill="#A16207"
              stroke={INK}
              strokeWidth={4.5}
            />
            <path
              d="M -66 146 C -58 84 -38 42 -6 34 L 58 34 C 82 54 96 92 102 146 Z"
              fill={`url(#ffSuitWhite-${uid})`}
              stroke={INK}
              strokeWidth={5}
            />
            <polygon points="-24,42 18,42 42,146 -12,146" fill="#0F172A" />
            <path
              d="M -38 -18 C -44 -58 -22 -94 16 -96 C 52 -96 76 -68 72 -24 C 68 18 42 44 12 44 C -18 44 -36 16 -38 -18 Z"
              fill={`url(#sueSkin-${uid})`}
              stroke={INK}
              strokeWidth={4.5}
            />
            <path
              d="M -38 -24 C -46 -72 -14 -106 32 -104 C 68 -102 88 -66 84 -10 C 66 -28 48 -54 16 -56 C -12 -58 -26 -38 -38 -24 Z"
              fill={`url(#sueHair-${uid})`}
              stroke={INK}
              strokeWidth={4}
            />
            <ellipse cx={-12} cy={-24} rx={8} ry={5} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
            <circle cx={-15} cy={-24} r={3.5} fill="#0284C7" />
            <path d="M -26 -36 L -2 -32" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
            <path d="M -18 14 C -10 12 -2 12 2 16" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />

            {/* Left Hand & Forearm Bracing Cracking Cyan Psionic Barrier */}
            <path
              d="M -46 98 L -102 44 L -116 -12 L -94 -22 L -76 22 L -32 52 Z"
              fill={`url(#ffSuitWhite-${uid})`}
              stroke={INK}
              strokeWidth={4}
            />
          </g>

          {/* Blue Hex Psionic Shield Along Left Glass Edge & Outer Stress Cracks Clear of Face */}
          <polygon
            points="-135,-162 135,-162 162,-135 162,135 135,162 -135,162 -162,135 -162,-135"
            fill="rgba(56, 189, 248, 0.2)"
          />
          <polygon points="-136,-48 -90,-78 -44,-48 -44,12 -90,42 -136,12" fill="rgba(125, 211, 252, 0.16)" stroke="#7DD3FC" strokeWidth={3} opacity={0.85} />
          <path
            d="M -154 -148 L -98 -68 L -148 24 M -140 144 L -78 88 L -116 32 M 152 -136 L 106 -52 L 146 42"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={2.8}
            strokeDasharray={glassCrack.strokeDasharray}
            strokeDashoffset={glassCrack.strokeDashoffset}
          />
        </g>
      </g>

      {/* LEFT CEL-SHADED REED RICHARDS FUTURE FOUNDATION REACHING FROM OFF-SCREEN LEFT */}
      <g transform={`translate(${(585 + r * 245).toFixed(1)}, 560)`}>
        <path
          d="M -1120 -58 L -160 -42 L -148 44 L -1120 68 Z"
          fill={`url(#ffSuitWhite-${uid})`}
          stroke={INK}
          strokeWidth={6}
        />
        <polygon points="-1120,12 -152,4 -148,44 -1120,68" fill="#0F172A" />
        <line x1={-340} y1={-46} x2={-335} y2={52} stroke={INK} strokeWidth={4} />
        <line x1={-620} y1={-50} x2={-614} y2={58} stroke={INK} strokeWidth={4} />
        <rect x={-166} y={-48} width={44} height={96} rx={6} fill="#1E293B" stroke={INK} strokeWidth={5} />
        <path
          d="M -124 -44 C -82 -52 -32 -66 28 -54 L 62 -48 C 72 -42 66 -30 46 -30 L 2 -30 L 98 -18 C 110 -14 108 0 92 2 L 6 -4 L 90 16 C 100 20 96 34 80 34 L -4 14 L 50 44 C 58 50 52 64 34 60 L -42 26 C -76 34 -102 38 -124 42 Z"
          fill="#1E293B"
          stroke={INK}
          strokeWidth={5.5}
          strokeLinejoin="round"
        />
        <path
          d="M 28 -54 L 62 -48 M 98 -18 C 110 -14 108 0 92 2 M 90 16 C 100 20 96 34 80 34 M 50 44 C 58 50 52 64 34 60"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={3.5}
          strokeLinecap="round"
        />
      </g>

      {s > 0.15 &&
        Array.from({length: 22}).map((_, i) => {
          const sx = 960 + noise2D('raft-sx', i, frame * 0.08) * (160 + crackGap * 0.7);
          const sy = 120 + ((i * 61 + frame * 3.5) % 840);
          return <line key={i} x1={sx} y1={sy} x2={sx + (i % 2 === 0 ? 18 : -18)} y2={sy - 10} stroke="#FEF08A" strokeWidth={2.8} opacity={0.9} />;
        })}
    </g>
  );
};

/**
 * 12. IvoryKingsMonolithRig: Three colossal faceted white-violet monoliths with glowing
 * crystalline internal cores + descending god-rays, funneling fractal violet lightning
 * into a cel-shaded kneeling Owen Reece (Molecule Man) in a tattered green lab coat.
 */
export const IvoryKingsMonolithRig: React.FC<{
  shatterProgress?: number;
}> = ({shatterProgress = 0}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const s = Math.max(0, Math.min(1, shatterProgress));
  const drift = Math.sin(frame * 0.04) * 14;
  const crackEvo = evolvePath(
    Math.min(1, Math.max(0.05, s * 1.15)),
    'M 0 0 L -26 78 L 22 148 L -18 225 L 14 295 L 0 360',
  );

  return (
    <g>
      <defs>
        <linearGradient id={`ivoryMist-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="52%" stopColor="#DDD6FE" />
          <stop offset="100%" stopColor="#1E1B4B" />
        </linearGradient>
        <linearGradient id={`monolithLeft-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#DDD6FE" />
          <stop offset="100%" stopColor="#6D28D9" />
        </linearGradient>
        <linearGradient id={`monolithRight-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#C4B5FD" />
          <stop offset="65%" stopColor="#5B21B6" />
          <stop offset="100%" stopColor="#1E1B4B" />
        </linearGradient>
        <linearGradient id={`owenCoat-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2D5A47" />
          <stop offset="55%" stopColor="#173329" />
          <stop offset="100%" stopColor="#091612" />
        </linearGradient>
        <linearGradient id={`owenSkin-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F1C7AB" />
          <stop offset="65%" stopColor="#BD8867" />
          <stop offset="100%" stopColor="#7C4E35" />
        </linearGradient>
        <radialGradient id={`cosmicAura-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.95} />
          <stop offset="28%" stopColor="#C084FC" stopOpacity={0.7} />
          <stop offset="64%" stopColor="#10B981" stopOpacity={0.32} />
          <stop offset="100%" stopColor="#7C3AED" stopOpacity={0} />
        </radialGradient>
      </defs>

      <rect width={1920} height={1080} fill={`url(#ivoryMist-${uid})`} />

      <polygon points="960,-40 380,960 720,960" fill="#FFFFFF" opacity={0.34} />
      <polygon points="960,-40 820,960 1100,960" fill="#F5F3FF" opacity={0.42} />
      <polygon points="960,-40 1200,960 1540,960" fill="#FFFFFF" opacity={0.34} />

      {[
        {x: 455, y: 310, w: 205, h: 495, split: -s * 95},
        {x: 960, y: 245, w: 270, h: 570, split: s * 18},
        {x: 1465, y: 310, w: 205, h: 495, split: s * 95},
      ].map((m, idx) => {
        const hoverY = m.y + drift * (idx === 1 ? -1 : 1);
        return (
          <g
            key={idx}
            transform={`translate(${m.x + m.split}, ${hoverY}) rotate(${idx === 0 ? -s * 6 : idx === 2 ? s * 6 : 0})`}
          >
            <polygon
              points={`0,${-m.h * 0.56} 0,${m.h * 0.5} ${-m.w * 0.38},${m.h * 0.48} ${-m.w * 0.54},${-m.h * 0.24}`}
              fill={`url(#monolithLeft-${uid})`}
              stroke="#4C1D95"
              strokeWidth={3.5}
            />
            <polygon
              points={`0,${-m.h * 0.56} ${m.w * 0.54},${-m.h * 0.24} ${m.w * 0.38},${m.h * 0.48} 0,${m.h * 0.5}`}
              fill={`url(#monolithRight-${uid})`}
              stroke="#3B0764"
              strokeWidth={3.5}
            />
            <polygon
              points={`0,${-m.h * 0.38} ${m.w * 0.22},-16 0,${m.h * 0.34} ${-m.w * 0.22},-16`}
              fill="#1E1B4B"
              stroke="#A855F7"
              strokeWidth={2.5}
              opacity={0.84}
            />
            <polygon
              points={`0,${-m.h * 0.28} ${m.w * 0.11},-14 0,${m.h * 0.22} ${-m.w * 0.11},-14`}
              fill="#E9D5FF"
              opacity={0.45}
            />
            <line x1={0} y1={-m.h * 0.46} x2={0} y2={m.h * 0.46} stroke="#FFFFFF" strokeWidth={2.5} opacity={0.9} />
          </g>
        );
      })}

      {s > 0.04 && (
        <g>
          <path d={`M ${455 - s * 55} 480 L 635 565 L 690 540 L 785 612 L 802 642`} fill="none" stroke="#C084FC" strokeWidth={9} />
          <path d={`M ${455 - s * 55} 480 L 635 565 L 690 540 L 785 612 L 802 642`} fill="none" stroke="#FFFFFF" strokeWidth={3} />
          <path d={`M ${1465 + s * 55} 480 L 1285 570 L 1225 545 L 1135 612 L 1118 642`} fill="none" stroke="#C084FC" strokeWidth={9} />
          <path d={`M ${1465 + s * 55} 480 L 1285 570 L 1225 545 L 1135 612 L 1118 642`} fill="none" stroke="#FFFFFF" strokeWidth={3} />
          <g transform="translate(960, 415)">
            <path
              d="M 0 0 L -26 78 L 22 148 L -18 225 L 14 295 L 0 360"
              fill="none"
              stroke="#A855F7"
              strokeWidth={12}
              strokeDasharray={crackEvo.strokeDasharray}
              strokeDashoffset={crackEvo.strokeDashoffset}
            />
            <path
              d="M 0 0 L -26 78 L 22 148 L -18 225 L 14 295 L 0 360"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={4}
              strokeDasharray={crackEvo.strokeDasharray}
              strokeDashoffset={crackEvo.strokeDashoffset}
            />
          </g>
          <circle cx={960} cy={740} r={240 + s * 95} fill={`url(#cosmicAura-${uid})`} />
        </g>
      )}

      <polygon points="0,890 1920,890 1920,1080 0,1080" fill="#080614" />
      <polygon points="730,890 840,858 1080,858 1190,890" fill="#1E1B4B" stroke="#A855F7" strokeWidth={3.5} />

      {/* ENLARGED CHEST/WAIST-UP CEL-SHADED OWEN REECE IN TATTERED LAB COAT */}
      <g transform="translate(960, 880) scale(1.24)">
        {/* Sweeping Tattered Olive Lab Coat Torso & Coattails */}
        <path
          d="M -126 165 L -92 -94 C -80 -132 -48 -148 -18 -154 L 18 -154 C 48 -148 80 -132 92 -94 L 128 165 L 68 152 L 32 168 L 0 152 L -36 168 L -76 150 Z"
          fill={`url(#owenCoat-${uid})`}
          stroke={INK}
          strokeWidth={5.5}
          strokeLinejoin="round"
        />
        <path d="M 8 -152 C 48 -146 80 -130 92 -94 L 128 165 L 10 165 Z" fill="#091612" opacity={0.82} />
        <polygon points="-28,-150 28,-150 0,-36" fill="#0F172A" stroke={INK} strokeWidth={4} />
        <polygon points="-46,-148 -18,-148 -4,-50 -60,-72" fill="#3B6E57" stroke={INK} strokeWidth={3.5} />
        <polygon points="46,-148 18,-148 4,-50 60,-72" fill="#173329" stroke={INK} strokeWidth={3.5} />

        {/* Arcing Violet & Emerald Power Veins Over Coat */}
        <path
          d="M -84 -112 L -52 -84 L -68 -44 L -28 -18 M 84 -112 L 52 -84 L 68 -44 L 28 -18"
          fill="none"
          stroke={s > 0.1 ? '#34D399' : '#C084FC'}
          strokeWidth={3.5}
          opacity={0.9}
        />

        {/* Rolled Coat Sleeves & Hands Crackling With Energy Orbs */}
        <path d="M -80 -118 L -144 -184 L -116 -208 L -54 -146 Z" fill={`url(#owenCoat-${uid})`} stroke={INK} strokeWidth={5} />
        <path d="M -144 -184 L -158 -222 L -126 -228 L -116 -208 Z" fill={`url(#owenSkin-${uid})`} stroke={INK} strokeWidth={4} />
        <circle cx={-136} cy={-218} r={22} fill="#C084FC" opacity={0.75} />

        <path d="M 80 -118 L 144 -184 L 116 -208 L 54 -146 Z" fill="#0F261D" stroke={INK} strokeWidth={5} />
        <path d="M 144 -184 L 158 -222 L 126 -228 L 116 -208 Z" fill="#9A6648" stroke={INK} strokeWidth={4} />
        <circle cx={136} cy={-218} r={22} fill="#C084FC" opacity={0.75} />

        {/* Chiseled Sculpted Head With Cel Shadow Half, Cheekbones & Glowing Scars */}
        <g transform="translate(0, -198)">
          <path
            d="M -36 8 L -32 -38 C -24 -56 24 -56 32 -38 L 36 8 L 20 38 L 0 46 L -20 38 Z"
            fill={`url(#owenSkin-${uid})`}
            stroke={INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <path d="M 2 -52 L 32 -38 L 36 8 L 20 38 L 0 46 Z" fill="#7C4E35" opacity={0.55} />
          <path
            d="M -38 -18 L -48 -42 L -28 -48 L -34 -70 L -8 -58 L 8 -74 L 22 -54 L 46 -60 L 38 -16 L 26 -36 L 6 -48 L -16 -34 L -28 -42 Z"
            fill="#291D18"
            stroke={INK}
            strokeWidth={4}
          />
          <path d="M -20 -28 L -6 -14 M 20 -28 L 6 -14" fill="none" stroke="#C084FC" strokeWidth={2.5} />
          <polygon points="-24,-15 -7,-10 -12,-4 -24,-8" fill="#A7F3D0" stroke={INK} strokeWidth={1.5} />
          <polygon points="24,-15 7,-10 12,-4 24,-8" fill="#A7F3D0" stroke={INK} strokeWidth={1.5} />
          <path d="M -14 26 Q 0 18 14 26" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
        </g>
      </g>

      {Array.from({length: 22}).map((_, i) => {
        const px = 260 + ((i * 137 + frame * 1.6) % 1400);
        const py = 160 + ((i * 97 + noise2D('owen-e', i, frame * 0.02) * 180) % 720);
        return <circle key={i} cx={px} cy={py} r={2 + (i % 3)} fill={i % 2 === 0 ? '#E9D5FF' : '#34D399'} opacity={0.72} />;
      })}
    </g>
  );
};

/**
 * 13. BattleworldThroneSilhouette: Gothic alabaster cathedral throne hall with emerald
 * stained-glass mullions, volumetric god-rays, God Emperor Doom seated imperiously
 * in cel-shaded white-and-gold royal regalia + riveted steel mask, and Sheriff Strange
 * framed in 3/4 over-the-shoulder crimson Cloak of Levitation glancing toward Doom.
 */
export const BattleworldThroneSilhouette: React.FC<{
  strangePresent?: boolean;
  emeraldFlare?: number;
}> = ({strangePresent = false, emeraldFlare = 0.65}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const rayPulse = 0.44 + Math.sin(frame * 0.04) * 0.12;

  return (
    <g>
      <defs>
        <linearGradient id={`alabasterSky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="48%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
        <linearGradient id={`emeraldRay-${uid}`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#10B981" stopOpacity={0.36 * emeraldFlare} />
          <stop offset="65%" stopColor="#FFFFFF" stopOpacity={0.14} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`whiteCapeL-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
        <linearGradient id={`whiteCapeR-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#CBD5E1" />
          <stop offset="65%" stopColor="#64748B" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <linearGradient id={`doomGold-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
        <linearGradient id={`strangeCloak-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="55%" stopColor="#B91C1C" />
          <stop offset="100%" stopColor="#450A0A" />
        </linearGradient>
      </defs>

      <rect width={1920} height={1080} fill={`url(#alabasterSky-${uid})`} />

      {[310, 620, 1300, 1610].map((wx, idx) => (
        <g key={idx}>
          <path
            d={`M ${wx - 68} 760 L ${wx - 68} 210 Q ${wx} 82 ${wx + 68} 210 L ${wx + 68} 760 Z`}
            fill="#064E3B"
            stroke="#1E293B"
            strokeWidth={6}
            opacity={0.86}
          />
          <line x1={wx} y1={135} x2={wx} y2={760} stroke="#0F172A" strokeWidth={4} />
          {[320, 480, 620].map((wy) => (
            <line key={wy} x1={wx - 68} y1={wy} x2={wx + 68} y2={wy} stroke="#0F172A" strokeWidth={3} opacity={0.75} />
          ))}
          <polygon
            points={`${wx - 62},220 ${wx + 62},220 ${wx + 240},1080 ${wx - 120},1080`}
            fill={`url(#emeraldRay-${uid})`}
            opacity={rayPulse}
          />
        </g>
      ))}

      {[120, 465, 1455, 1800].map((cx, idx) => (
        <g key={idx}>
          <rect x={cx - 48} y={0} width={96} height={840} fill="#CBD5E1" stroke="#334155" strokeWidth={4} />
          <rect x={cx - 22} y={0} width={16} height={840} fill="#94A3B8" opacity={0.45} />
          <rect x={cx + 8} y={0} width={14} height={840} fill="#F8FAFC" opacity={0.4} />
          <rect x={cx - 60} y={795} width={120} height={45} fill="#94A3B8" stroke="#334155" strokeWidth={3} />
        </g>
      ))}

      <polygon points="360,820 1560,820 1680,910 240,910" fill="#E2E8F0" stroke="#475569" strokeWidth={3} />
      <polygon points="240,910 1680,910 1840,1080 80,1080" fill="#CBD5E1" stroke="#334155" strokeWidth={4} />

      <ellipse cx={960} cy={580} rx={300} ry={270} fill="#10B981" opacity={0.18 * emeraldFlare} />

      {/* CARVED OBSIDIAN THRONE + CEL-SHADED WHITE & GOLD GOD EMPEROR DOOM */}
      <g transform="translate(960, 795)">
        <polygon points="-164,30 -188,-415 -68,-450 0,-498 68,-450 188,-415 164,30" fill="#090D16" stroke="#10B981" strokeWidth={5} />
        <polygon points="-148,18 -170,-400 0,-475 170,-400 148,18" fill="#111827" stroke="#334155" strokeWidth={3} />

        <path
          d="M -92 -232 C -156 -204 -204 -128 -232 96 L -128 112 L 0 98 L 128 112 L 232 96 C 204 -128 156 -204 92 -232 Z"
          fill={`url(#whiteCapeL-${uid})`}
          stroke={INK}
          strokeWidth={7}
          strokeLinejoin="round"
        />
        <path
          d="M 12 -228 C 118 -200 188 -122 224 92 L 128 112 L -18 98 Z"
          fill={`url(#whiteCapeR-${uid})`}
          opacity={0.78}
        />

        <polygon points="-98,-208 98,-208 116,-18 -116,-18" fill={`url(#whiteCapeL-${uid})`} stroke={INK} strokeWidth={5.5} />
        <polygon points="0,-208 98,-208 116,-18 0,-18" fill={`url(#whiteCapeR-${uid})`} opacity={0.72} />
        <rect x={-114} y={-28} width={228} height={26} rx={4} fill={`url(#doomGold-${uid})`} stroke={INK} strokeWidth={4} />
        <polygon points="0,-36 22,-15 0,6 -22,-15" fill="#10B981" stroke={INK} strokeWidth={3.5} />

        <polygon points="-108,-2 108,-2 146,112 -146,112" fill={`url(#whiteCapeL-${uid})`} stroke={INK} strokeWidth={5.5} />
        <polygon points="-24,-2 24,-2 38,112 -38,112" fill="#0F172A" stroke={INK} strokeWidth={4} />
        <polygon points="-86,6 -36,6 -42,118 -98,118" fill="#334155" stroke={INK} strokeWidth={4.5} />
        <polygon points="86,6 36,6 42,118 98,118" fill="#1E293B" stroke={INK} strokeWidth={4.5} />

        <path d="M -86 -178 Q 0 -132 86 -178" fill="none" stroke="#F59E0B" strokeWidth={6} strokeDasharray="10 5" />
        <circle cx={-92} cy={-178} r={22} fill={`url(#doomGold-${uid})`} stroke={INK} strokeWidth={4} />
        <circle cx={-92} cy={-178} r={8} fill="#10B981" stroke={INK} strokeWidth={2} />
        <circle cx={92} cy={-178} r={22} fill={`url(#doomGold-${uid})`} stroke={INK} strokeWidth={4} />
        <circle cx={92} cy={-178} r={8} fill="#10B981" stroke={INK} strokeWidth={2} />

        <rect x={-186} y={-96} width={72} height={116} rx={8} fill="#0F172A" stroke="#334155" strokeWidth={4} />
        <rect x={114} y={-96} width={72} height={116} rx={8} fill="#0F172A" stroke="#334155" strokeWidth={4} />
        <path d="M -98 -182 L -158 -142 L -162 -92 L -116 -92 L -102 -134 Z" fill="#64748B" stroke={INK} strokeWidth={5} />
        <path d="M 98 -182 L 158 -142 L 162 -92 L 116 -92 L 102 -134 Z" fill="#334155" stroke={INK} strokeWidth={5} />

        <path
          d="M -104 -188 C -106 -282 -76 -358 0 -376 C 76 -358 106 -282 104 -188 C 72 -172 34 -168 0 -168 C -34 -168 -72 -172 -104 -188 Z"
          fill={`url(#whiteCapeL-${uid})`}
          stroke={INK}
          strokeWidth={6.5}
        />
        <path d="M 0 -376 C 76 -358 106 -282 104 -188 C 72 -172 34 -168 0 -168 Z" fill={`url(#whiteCapeR-${uid})`} opacity={0.78} />
        <path d="M -72 -192 C -70 -268 -52 -328 0 -344 C 52 -328 70 -268 72 -192 Z" fill="#05070B" />
        <g transform="translate(0, -258)">
          <CelDoomFaceplate scale={0.86} eyeColor="#10B981" glowColor="#A7F3D0" />
        </g>
      </g>

      {/* LEFT FOREGROUND: 3/4 OVER-THE-SHOULDER DOCTOR STRANGE LOOKING UP RIGHT AT DOOM */}
      {strangePresent && (
        <g transform="translate(460, 895)">
          <ellipse cx={0} cy={145} rx={170} ry={22} fill="rgba(0,0,0,0.36)" />
          {/* 3/4 Indigo Tunic Shoulder Visible Right */}
          <path
            d="M -112 195 L -88 -25 C -76 -75 -42 -96 0 -98 L 96 -74 L 136 195 Z"
            fill="#1E3A8A"
            stroke={INK}
            strokeWidth={6}
          />
          <polygon points="36,-86 96,-74 136,195 44,195" fill="#0F172A" opacity={0.76} />
          {/* Flowing Winged Crimson Cloak of Levitation With Layered Cloth Folds & Gold Trim */}
          <path
            d="M -134 195 L -126 -38 L -144 -158 C -98 -134 -64 -114 -36 -136 L -8 -102 L 42 -118 L 76 -166 C 102 -136 122 -72 104 -26 L 82 195 Z"
            fill={`url(#strangeCloak-${uid})`}
            stroke={INK}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          {/* Deep Crimson Shadow Folds */}
          <path d="M -86 185 C -74 62 -56 -22 -24 -102 M -22 188 C -16 74 0 -10 18 -86" fill="none" stroke="#450A0A" strokeWidth={5} />
          <path d="M -144 -158 C -98 -134 -64 -114 -36 -136 M 42 -118 L 76 -166" fill="none" stroke="#FACC15" strokeWidth={5.5} />

          {/* 3/4 Back-Angle Head Looking Up Right At Throne (No Blank Beige Circle!) */}
          <g transform="translate(6, -150)">
            {/* Back-Angled Jawline Cheek Glancing Right */}
            <path
              d="M -22 18 L 28 -44 L 46 -28 L 54 -6 L 44 10 L 42 28 C 28 48 6 52 -16 42 Z"
              fill="#D4A383"
              stroke={INK}
              strokeWidth={4.5}
            />
            {/* Goatee Side-Profile Trim & Beard Edge */}
            <path d="M 38 14 L 44 26 L 26 42 L 16 32 Z" fill="#0F172A" />
            {/* Dark Navy Sculpted Back-of-Head Hair With Silver-Grey Temple Streaks */}
            <path
              d="M -42 18 C -48 -32 -28 -68 12 -68 C 44 -66 54 -40 46 -18 C 34 -24 20 -26 6 -18 C -2 4 -12 22 -24 28 Z"
              fill="#0F172A"
              stroke={INK}
              strokeWidth={4.5}
            />
            <path d="M -32 -12 C -20 -36 -6 -48 12 -48" fill="none" stroke="#E2E8F0" strokeWidth={5} strokeLinecap="round" />
            <path d="M 16 -46 C 28 -46 38 -36 42 -22" fill="none" stroke="#CBD5E1" strokeWidth={4} strokeLinecap="round" />
          </g>

          {/* Diagonal Shoulder Harness & Golden Eye of Agamotto Clasp */}
          <path d="M 14 -102 L 88 18" stroke="#D97706" strokeWidth={6} />
          <g transform="translate(56, -42)">
            <circle cx={0} cy={0} r={22} fill={`url(#doomGold-${uid})`} stroke={INK} strokeWidth={4} />
            <ellipse cx={0} cy={0} rx={11} ry={7} fill="#10B981" stroke={INK} strokeWidth={2.5} />
            <circle cx={0} cy={0} r={3.5} fill="#ECFDF5" />
          </g>
        </g>
      )}
    </g>
  );
};

/**
 * 14. DoomVsThanosClimaxSilhouette: Tight chest-up / 3/4 dark graphic-novel clash
 * (zero floating empty yellow ring, zero black cutout blobs). Seamless white-hooded Doom
 * drives a sculpted steel-armored punch through purple/gold armored Thanos as a feathered
 * golden thermal blast exposes an anatomical skull & shattered rib-spine dissolving into ash.
 */
export const DoomVsThanosClimaxSilhouette: React.FC<{
  progress?: number;
}> = ({progress = 0.5}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const p = Math.max(0, Math.min(1, progress));

  const strikeP = interpolate(p, [0, 0.38, 0.55], [0, 1, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const impactGlow = interpolate(p, [0.34, 0.48, 0.85], [0, 1, 0.48], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const spineReveal = interpolate(p, [0.44, 0.65, 1], [0, 1, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const shakeAmp = p >= 0.36 && p <= 0.68 ? Math.sin(((p - 0.36) / 0.32) * Math.PI) * 24 : 0;
  const shakeX = shakeAmp > 0.2 ? noise2D('climax-x', frame * 1.8, 0.1) * shakeAmp : 0;
  const shakeY = shakeAmp > 0.2 ? noise2D('climax-y', frame * 2.0, 0.9) * shakeAmp : 0;

  return (
    <g transform={`translate(${shakeX.toFixed(1)}, ${shakeY.toFixed(1)})`}>
      <defs>
        <radialGradient id={`ashBlast-${uid}`} cx="52%" cy="54%" r="58%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity={0.42 + impactGlow * 0.58} />
          <stop offset="44%" stopColor="#EA580C" stopOpacity={0.48} />
          <stop offset="100%" stopColor="#07060A" stopOpacity={1} />
        </radialGradient>
        <radialGradient id={`xrayBurst-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.95} />
          <stop offset="42%" stopColor="#FEF08A" stopOpacity={0.86} />
          <stop offset="76%" stopColor="#F97316" stopOpacity={0.36} />
          <stop offset="100%" stopColor="#EA580C" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`clashWhiteL-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="58%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
        <linearGradient id={`clashSteel-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="55%" stopColor="#64748B" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <linearGradient id={`thanosPurple-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7E22CE" />
          <stop offset="55%" stopColor="#4C1D95" />
          <stop offset="100%" stopColor="#1E1B4B" />
        </linearGradient>
        <linearGradient id={`thanosGold-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="52%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
        <linearGradient id={`thanosSkin-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="55%" stopColor="#6B21A8" />
          <stop offset="100%" stopColor="#3B0764" />
        </linearGradient>
      </defs>

      <rect width={1920} height={1080} fill="#08060B" />
      <rect width={1920} height={1080} fill={`url(#ashBlast-${uid})`} />

      <g opacity={0.34 + impactGlow * 0.42}>
        {[
          'M -60 220 L 1040 590',
          'M -60 460 L 980 610',
          'M 1980 180 L 1060 580',
          'M 1980 420 L 1080 620',
          'M 1980 860 L 1050 660',
          'M -60 880 L 940 650',
        ].map((d, i) => (
          <path key={i} d={d} stroke="#FEF08A" strokeWidth={3 + (i % 2) * 2} strokeLinecap="round" />
        ))}
      </g>
      <polygon points="0,930 1920,930 1920,1080 0,1080" fill="#060509" stroke="#EA580C" strokeWidth={3} />

      {/* LEFT: CHEST-UP GOD EMPEROR DOOM (SEAMLESS HOOD-TO-SHOULDERS) */}
      <g transform={`translate(${(540 + strikeP * 110).toFixed(1)}, 700)`}>
        <path
          d={`M -62 -255 C -230 -230 -395 -120 ${-480 - strikeP * 40} 380 L -160 380 L -45 -80 Z`}
          fill={`url(#clashWhiteL-${uid})`}
          stroke={INK}
          strokeWidth={7}
          strokeLinejoin="round"
        />
        <path d="M -390 360 C -315 110 -240 -60 -95 -205" fill="none" stroke="#64748B" strokeWidth={6} />

        {/* Alabaster-White Armored Torso Connected Cleanly Under Hood */}
        <path
          d="M -140 380 L -150 -80 C -132 -168 -76 -212 -12 -224 L 88 -212 C 142 -184 172 -102 182 380 Z"
          fill={`url(#clashWhiteL-${uid})`}
          stroke={INK}
          strokeWidth={7}
        />
        <path d="M 10 -216 L 182 380 L -15 380 Z" fill="#94A3B8" opacity={0.62} />
        <circle cx={-66} cy={-168} r={24} fill={`url(#thanosGold-${uid})`} stroke={INK} strokeWidth={4.5} />
        <circle cx={-66} cy={-168} r={8} fill="#10B981" stroke={INK} strokeWidth={2.5} />

        {/* Seamless Hooded Cowl Merging Directly Into Collar */}
        <g transform="translate(8, -242) rotate(5)">
          <path
            d="M -104 68 C -112 -46 -82 -142 0 -164 C 82 -142 112 -46 104 68 C 72 88 -72 88 -104 68 Z"
            fill={`url(#clashWhiteL-${uid})`}
            stroke={INK}
            strokeWidth={6.5}
          />
          <path d="M -70 46 C -68 -44 -48 -114 0 -132 C 48 -114 68 -44 70 46 Z" fill="#05070B" />
          <g transform="translate(8, -44)">
            <CelDoomFaceplate scale={0.86} skewY={-4} eyeColor="#10B981" glowColor="#A7F3D0" />
          </g>
        </g>

        {/* Muscular White & Brushed-Steel Punching Right Arm */}
        <g transform={`translate(${40 + strikeP * 78}, -72)`}>
          <path
            d="M -95 -62 C -75 -112 20 -118 65 -68 L 48 22 L -78 22 Z"
            fill={`url(#clashWhiteL-${uid})`}
            stroke={INK}
            strokeWidth={6}
          />
          <path
            d="M 12 -38 L 195 -48 L 285 -34 L 292 24 L 185 38 L 8 28 Z"
            fill={`url(#clashSteel-${uid})`}
            stroke={INK}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          <polygon points="195,-48 285,-34 292,24 185,38" fill="#475569" stroke={INK} strokeWidth={5} />
          <line x1={120} y1={-40} x2={114} y2={32} stroke={INK} strokeWidth={4.5} />
        </g>
      </g>

      {/* RIGHT: STAGGERING PURPLE-AND-GOLD THANOS WITH FEATHERED THERMAL X-RAY BLAST */}
      <g transform="translate(1310, 695) rotate(8)">
        <path
          d="M -210 420 L -235 -70 C -195 -168 -105 -208 -20 -218 L 110 -206 C 195 -172 245 -85 268 420 Z"
          fill={`url(#thanosPurple-${uid})`}
          stroke={INK}
          strokeWidth={7}
        />
        <path
          d="M -236 -54 C -205 -158 -126 -208 -42 -218 L -32 -118 L -184 -42 Z"
          fill={`url(#thanosGold-${uid})`}
          stroke={INK}
          strokeWidth={6}
        />
        <path
          d="M 244 -48 C 218 -152 142 -202 52 -214 L 46 -112 L 196 -36 Z"
          fill={`url(#thanosGold-${uid})`}
          stroke={INK}
          strokeWidth={6}
        />
        <polygon points="-140,-105 140,-105 108,28 -108,28" fill={`url(#thanosGold-${uid})`} stroke={INK} strokeWidth={5.5} />

        {/* Unmistakable Thanos Head: Grimacing Inked Teeth & Ribbed Chin */}
        <g transform="translate(-8, -288)">
          <path d="M -54 78 L -46 18 L 52 18 L 62 78 Z" fill={`url(#thanosSkin-${uid})`} stroke={INK} strokeWidth={5} />
          <path
            d="M -56 -22 C -60 -78 -24 -116 14 -112 C 52 -108 76 -74 72 -18 C 68 38 42 74 4 76 C -32 76 -52 38 -56 -22 Z"
            fill={`url(#thanosSkin-${uid})`}
            stroke={INK}
            strokeWidth={6}
          />
          <path d="M 10 -110 C 52 -106 76 -74 72 -18 C 68 38 42 74 4 76 Z" fill="#3B0764" opacity={0.45} />
          <path
            d="M -62 -28 L -66 -92 L -18 -124 L 36 -122 L 78 -86 L 76 -26 C 48 -42 22 -52 0 -48 L -14 -88 L -28 -46 C -42 -42 -54 -36 -62 -28 Z"
            fill={`url(#thanosGold-${uid})`}
            stroke={INK}
            strokeWidth={5.5}
          />
          <rect x={-16} y={-122} width={22} height={74} fill="#FEF08A" stroke={INK} strokeWidth={3.5} />
          {/* Grimacing Clenched Jaw With Inked Tooth Line (No Floating Oval Box) */}
          <polygon points="-32,12 14,10 12,26 -30,28" fill="#F8FAFC" stroke={INK} strokeWidth={3.5} />
          {[-20, -10, 0].map((tx) => (
            <line key={tx} x1={tx} y1={11} x2={tx} y2={27} stroke={INK} strokeWidth={2.5} />
          ))}
          {[-22, -11, 0, 11].map((cx) => (
            <line key={cx} x1={cx} y1={38} x2={cx} y2={68} stroke="#2E1065" strokeWidth={3} strokeLinecap="round" />
          ))}
          <polygon points="-40,-24 -16,-16 -22,-8 -40,-14" fill="#FDE047" />
          <polygon points="8,-18 34,-28 32,-18 10,-10" fill="#FDE047" />
        </g>

        {/* FEATHERED GOLDEN THERMAL X-RAY SHOCKWAVE + SHATTERING TITAN SKULL & RIB-SPINE */}
        {spineReveal > 0.04 && (
          <g transform="translate(-26, -34)" opacity={spineReveal}>
            <circle cx={-12} cy={-40} r={215} fill={`url(#xrayBurst-${uid})`} />

            {/* Detailed Dark-Comic Cranium Skull Silhouette */}
            <g transform="translate(-8, -142) rotate(-8)">
              <path
                d="M -36 -18 C -42 -56 -14 -82 14 -80 C 44 -78 60 -48 54 -14 C 50 4 40 14 38 34 L -18 34 C -20 14 -32 4 -36 -18 Z"
                fill="#FFFBEB"
                stroke={INK}
                strokeWidth={4}
              />
              <polygon points="-18,-32 -2,-26 -6,-16 -18,-20" fill="#1E1B4B" />
              <polygon points="34,-30 16,-24 20,-14 32,-18" fill="#1E1B4B" />
              <polygon points="6,-10 12,4 0,4" fill="#1E1B4B" />
              <path d="M -12 18 L 32 18 M -4 12 L -4 26 M 6 12 L 6 26 M 16 12 L 16 26 M 26 12 L 26 26" stroke={INK} strokeWidth={2.5} />
            </g>

            {/* Segmented Cervical Spine + Shattering Ribcage Arches */}
            {[0, 1, 2, 3, 4].map((rb) => (
              <g key={rb} transform={`translate(${rb * 6}, ${-82 + rb * 30})`}>
                <path
                  d="M -4 0 C -58 4 -78 18 -64 32 M 12 0 C 66 4 86 18 72 32"
                  fill="none"
                  stroke="#FFFBEB"
                  strokeWidth={6}
                  strokeLinecap="round"
                />
                <path
                  d="M -4 0 C -58 4 -78 18 -64 32 M 12 0 C 66 4 86 18 72 32"
                  fill="none"
                  stroke={INK}
                  strokeWidth={2}
                  strokeLinecap="round"
                />
                <polygon points="-10,-10 18,-10 22,12 -14,12" fill="#FEF3C7" stroke={INK} strokeWidth={3} />
              </g>
            ))}
          </g>
        )}
      </g>

      {impactGlow > 0.04 && (
        <g transform="translate(1035, 628)" opacity={impactGlow}>
          <polygon
            points="0,-165 24,-42 158,-92 52,-8 190,34 42,28 112,148 10,48 -38,162 -28,36 -152,72 -44,-4 -146,-82 -24,-34"
            fill="#FFFFFF"
            stroke="#F59E0B"
            strokeWidth={4}
          />
          <polygon
            points="0,-95 16,-24 92,-52 30,-4 110,18 24,18 65,86 6,28 -22,94 -16,22 -88,42 -26,-2 -84,-48 -14,-20"
            fill="#FEF08A"
          />
        </g>
      )}

      {Array.from({length: 34}).map((_, i) => {
        const px = 420 + ((i * 119 + frame * (2.6 + (i % 4) * 0.7)) % 1360);
        const py = 120 + ((i * 89 + noise2D('ash-e', i, frame * 0.015) * 190) % 720);
        return <line key={i} x1={px} y1={py} x2={px + 14} y2={py - 6} stroke={i % 2 === 0 ? '#FEF08A' : '#F97316'} strokeWidth={2.8} opacity={0.72} />;
      })}
    </g>
  );
};

const PILLAR_DATA = [
  {
    num: '01',
    title: '1. THE INCURSION TRAP',
    accent: '#EF4444',
    sub: 'TWO EARTHS. ZERO GOOD OPTIONS.',
    cx: 380,
  },
  {
    num: '02',
    title: '2. THE LIVING BATTERY',
    accent: '#10B981',
    sub: 'OWEN REECE ANCHORS REALITY.',
    cx: 960,
  },
  {
    num: '03',
    title: '3. GOD EMPEROR DOOM',
    accent: '#38BDF8',
    sub: 'THE MASK LIFTED AT DAWN.',
    cx: 1540,
  },
] as const;

/**
 * 15. EpilogueDawnAndPillars: Crisp volumetric sunrise over silhouetted Latverian
 * alpine peaks + sleek dark-slate 3-pillar MCU dossier monoliths.
 */
export const EpilogueDawnAndPillars: React.FC<{
  mode?: 'dawn' | 'victor_balcony' | 'pillars';
  revealProgress?: number;
}> = ({mode = 'dawn', revealProgress = 1}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const r = Math.max(0, Math.min(1, revealProgress));
  const rayBreath = 0.72 + Math.sin(frame * 0.04) * 0.14;

  return (
    <g>
      <defs>
        <linearGradient id={`dawnSky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#08131E" />
          <stop offset="52%" stopColor="#0F2933" />
          <stop offset="100%" stopColor="#D97706" stopOpacity={0.62} />
        </linearGradient>
        <radialGradient id={`dawnSun-${uid}`} cx="50%" cy="62%" r="48%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity={0.72} />
          <stop offset="48%" stopColor="#10B981" stopOpacity={0.28} />
          <stop offset="100%" stopColor="#08131E" stopOpacity={0} />
        </radialGradient>
      </defs>

      <rect width={1920} height={1080} fill={`url(#dawnSky-${uid})`} />
      <rect width={1920} height={1080} fill={`url(#dawnSun-${uid})`} opacity={rayBreath} />

      {/* Volumetric Sun Rays Over Alpine Peaks */}
      <polygon points="960,640 280,0 640,0" fill="#FEF3C7" opacity={0.12 * rayBreath} />
      <polygon points="960,640 820,0 1120,0" fill="#A7F3D0" opacity={0.14 * rayBreath} />
      <polygon points="960,640 1320,0 1680,0" fill="#FEF3C7" opacity={0.12 * rayBreath} />

      {/* Silhouetted Latverian Alpine Range */}
      <polygon
        points="-40,860 240,610 520,760 820,565 1120,755 1420,590 1710,745 1960,625 1960,1080 -40,1080"
        fill="#070B12"
        stroke="#34D399"
        strokeWidth={2.5}
      />

      {mode === 'victor_balcony' && (
        <g>
          <rect x={0} y={840} width={1920} height={240} fill="#05070B" stroke="#FDE68A" strokeWidth={3} />
          <g transform="translate(960, 840)">
            <path
              d="M -22 -246 C 24 -246 36 -208 26 -184 C 66 -170 86 -125 94 0 L -94 0 C -86 -125 -66 -170 -26 -184 C -36 -208 -24 -246 -22 -246 Z"
              fill="#050609"
              stroke="#FEF08A"
              strokeWidth={3}
            />
          </g>
        </g>
      )}

      {mode === 'pillars' && (
        <g>
          <rect x={0} y={885} width={1920} height={195} fill="#04060A" stroke="#1E293B" strokeWidth={3} />

          {PILLAR_DATA.map((pil, idx) => {
            const localP = interpolate(r, [idx * 0.2, idx * 0.2 + 0.5], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const slideY = (1 - localP) * 260;
            return (
              <g key={pil.num} transform={`translate(${pil.cx}, ${615 + slideY})`} opacity={localP}>
                <ellipse cx={0} cy={272} rx={215} ry={16} fill="rgba(0,0,0,0.62)" />
                <rect
                  x={-215}
                  y={-275}
                  width={430}
                  height={540}
                  rx={14}
                  fill="rgba(15, 23, 42, 0.94)"
                  stroke={pil.accent}
                  strokeWidth={3.5}
                />
                <rect x={-215} y={-275} width={430} height={10} rx={4} fill={pil.accent} />

                <text
                  x={-172}
                  y={-210}
                  fill={pil.accent}
                  fontSize={28}
                  fontWeight={900}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {pil.num}
                </text>

                {idx === 0 && (
                  <g transform="translate(0, -68)">
                    <circle cx={-38} cy={0} r={54} fill="none" stroke="#EF4444" strokeWidth={4} />
                    <circle cx={38} cy={0} r={54} fill="none" stroke="#38BDF8" strokeWidth={4} />
                  </g>
                )}
                {idx === 1 && (
                  <g transform="translate(0, -68)">
                    <circle cx={0} cy={0} r={22} fill="#10B981" />
                    <ellipse cx={0} cy={0} rx={72} ry={26} fill="none" stroke="#34D399" strokeWidth={3.5} transform="rotate(35)" />
                    <ellipse cx={0} cy={0} rx={72} ry={26} fill="none" stroke="#34D399" strokeWidth={3.5} transform="rotate(-35)" />
                  </g>
                )}
                {idx === 2 && (
                  <g transform="translate(0, -68)">
                    {/* Draped Hood Silhouetted Frame Around Iron Faceplate Mask */}
                    <path
                      d="M 0 -76 L 54 -36 L 62 46 L 0 58 L -62 46 L -54 -36 Z"
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth={3}
                      opacity={0.72}
                    />
                    <polygon points="0,-54 38,-22 30,42 -30,42 -38,-22" fill="#09101C" stroke="#F8FAFC" strokeWidth={3.5} />
                    <polygon points="-20,-10 -6,-5 -17,0" fill="#38BDF8" />
                    <polygon points="20,-10 6,-5 17,0" fill="#38BDF8" />
                  </g>
                )}

                <line x1={-170} y1={52} x2={170} y2={52} stroke="rgba(148, 163, 184, 0.3)" strokeWidth={2} />
                <text
                  x={0}
                  y={104}
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize={25}
                  fontWeight={900}
                  letterSpacing="0.06em"
                  fontFamily="Inter, Segoe UI, sans-serif"
                >
                  {pil.title}
                </text>
                <text
                  x={0}
                  y={144}
                  textAnchor="middle"
                  fill={pil.accent}
                  fontSize={14}
                  fontWeight={800}
                  letterSpacing="0.14em"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {pil.sub}
                </text>
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};
