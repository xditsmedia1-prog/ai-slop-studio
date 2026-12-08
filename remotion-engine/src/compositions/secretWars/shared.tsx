import React, {useId} from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {type ActThemeId, Stage25DPro} from '../../explainer25d/Stage25DPro';
import {
  BattleworldThroneSilhouette,
  CrimsonStormCloudsBG,
  FilmGrainAndLightLeak,
  LibraryOfWorldsProceduralBG,
  ProceduralCollidingEarth,
  RealityFractureOverlay,
} from '../../explainer25d/ProceduralBackgrounds';

export const SvgLayer: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
    {children}
  </svg>
);

export const ProceduralBeatShell: React.FC<{
  themeId: ActThemeId;
  durationInFrames: number;
  fadeInFrames?: number;
  panX?: [number, number];
  zoom?: [number, number];
  cutLen?: number;
  leakColor?: string;
  leakOpacity?: number;
  shakeAmp?: number;
  renderSvg: (subIdx: number, subF: number, f: number) => React.ReactNode;
  hud: React.ReactNode;
}> = ({
  themeId,
  durationInFrames,
  fadeInFrames = 0,
  panX = [-14, 14],
  zoom = [1.0, 1.06],
  cutLen = 135,
  leakColor = '#EF4444',
  leakOpacity = 0.2,
  shakeAmp = 2.2,
  renderSvg,
  hud,
}) => {
  const f = useCurrentFrame();
  const subIdx = Math.floor(f / cutLen);
  const subF = f - subIdx * cutLen;
  const snapScale = interpolate(subF, [0, 12, cutLen], [1.07, 1.0, 1.035], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const sx = noise2D(`shx-${themeId}`, f * 0.14, subIdx) * shakeAmp;
  const sy = noise2D(`shy-${themeId}`, f * 0.17, subIdx + 3) * shakeAmp;

  return (
    <Stage25DPro
      themeId={themeId}
      durationInFrames={durationInFrames}
      fadeInFrames={fadeInFrames}
      panX={panX}
      zoom={zoom}
      backdrop={
        <SvgLayer>
          <g transform={`translate(${(960 + sx).toFixed(1)}, ${(540 + sy).toFixed(1)}) scale(${snapScale.toFixed(4)}) translate(-960, -540)`}>
            {renderSvg(subIdx, subF, f)}
          </g>
        </SvgLayer>
      }
      hud={
        <>
          {hud}
          <FilmGrainAndLightLeak leakColor={leakColor} leakOpacity={leakOpacity} />
        </>
      }
    />
  );
};

export const MacroRadialBackdrop: React.FC<{
  innerColor: string;
  midColor?: string;
  outerColor?: string;
  innerOpacity?: number;
}> = ({innerColor, midColor = '#0B111C', outerColor = '#04060A', innerOpacity = 0.34}) => {
  const uid = useId().replace(/:/g, '');
  return (
    <g>
      <defs>
        <radialGradient id={`macroBg-${uid}`} cx="50%" cy="46%" r="62%">
          <stop offset="0%" stopColor={innerColor} stopOpacity={innerOpacity} />
          <stop offset="52%" stopColor={midColor} stopOpacity={0.92} />
          <stop offset="100%" stopColor={outerColor} stopOpacity={1} />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill={outerColor} />
      <rect width={1920} height={1080} fill={`url(#macroBg-${uid})`} />
    </g>
  );
};

export const ArcaneMandalaLayer: React.FC<{
  color?: string;
  wipeProgress?: number;
  darkMagic?: boolean;
}> = ({color = '#F59E0B', wipeProgress = 0.5, darkMagic = false}) => {
  const f = useCurrentFrame();
  const spinA = f * 0.7;
  const spinB = -f * 0.5;
  const r = 175 + wipeProgress * 190;
  return (
    <g>
      {darkMagic && (
        <ellipse cx={960} cy={540} rx={520} ry={340} fill="rgba(126, 34, 206, 0.26)" />
      )}
      <g transform="translate(960, 520)">
        <g transform={`rotate(${spinA})`}>
          <circle cx={0} cy={0} r={r} fill="none" stroke={color} strokeWidth={4} strokeDasharray="24 12" opacity={0.82} />
          <polygon points={`0,${-r * 0.88} ${r * 0.76},${r * 0.44} ${-r * 0.76},${r * 0.44}`} fill="none" stroke={color} strokeWidth={3} opacity={0.7} />
        </g>
        <g transform={`rotate(${spinB})`}>
          <rect x={-r * 0.56} y={-r * 0.56} width={r * 1.12} height={r * 1.12} fill="none" stroke="#FEF08A" strokeWidth={2.5} opacity={0.65} />
          <circle cx={0} cy={0} r={r * 0.34} fill="none" stroke={color} strokeWidth={5} />
        </g>
      </g>
    </g>
  );
};

export const MakerClashLayer: React.FC<{
  mode: 'maker_dome' | 'steve_vs_tony' | 'battleworld_globe' | 'cellar_core';
  progress?: number;
  burgerGlow?: boolean;
}> = ({mode, progress = 0.5, burgerGlow = false}) => {
  const uid = useId().replace(/:/g, '');
  const f = useCurrentFrame();
  const p = Math.max(0, Math.min(1, progress));
  const spin = f * 0.35;
  const INK = '#07080D';
  const breath = Math.sin(f * 0.06) * 4;

  if (mode === 'maker_dome') {
    return (
      <g>
        <defs>
          <linearGradient id={`makerHelmL-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F1F5F9" />
            <stop offset="52%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
          <linearGradient id={`makerHelmR-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="65%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id={`makerSuit-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="58%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#090D16" />
          </linearGradient>
        </defs>
        <CrimsonStormCloudsBG intensity={1.1} tiltY={-25} />
        <polygon points="740,0 820,0 640,1080 510,1080" fill="rgba(245, 158, 11, 0.22)" />
        <polygon points="1180,0 1260,0 1410,1080 1280,1080" fill="rgba(56, 189, 248, 0.2)" />

        {/* Cel-Shaded The Maker Chest-Up Portrait */}
        <g transform={`translate(960, ${810 + breath})`}>
          {/* Ribbed Dark Containment Suit Torso & Articulated Shoulders */}
          <path
            d="M -210 290 L -184 18 C -162 -68 -108 -108 -46 -122 L 46 -122 C 108 -108 162 -68 184 18 L 210 290 Z"
            fill={`url(#makerSuit-${uid})`}
            stroke={INK}
            strokeWidth={7}
            strokeLinejoin="round"
          />
          <path d="M 8 -122 C 98 -106 162 -66 184 18 L 210 290 L 6 290 Z" fill="#0B111C" opacity={0.82} />
          {/* Left Shoulder Amber Rim Catchlight */}
          <path d="M -184 18 C -162 -68 -108 -108 -46 -122" fill="none" stroke="#F59E0B" strokeWidth={5} opacity={0.85} />
          {/* Armored Ribbed Chest Harness & Glowing Amber Core Conduit */}
          <polygon points="-86,-96 86,-96 68,136 -68,136" fill="#0F172A" stroke={INK} strokeWidth={5} />
          {[-42, -8, 26, 60].map((ry) => (
            <line key={ry} x1={-66} y1={ry} x2={66} y2={ry} stroke="#334155" strokeWidth={4.5} />
          ))}
          <polygon points="0,-68 24,-34 0,0 -24,-34" fill="#FDE047" stroke={INK} strokeWidth={4} />
          {/* Articulated Forearms Framing Chest */}
          <path d="M -178 44 L -124 210 L -56 196 L -102 36 Z" fill="#1E293B" stroke={INK} strokeWidth={5.5} />
          <path d="M 178 44 L 124 210 L 56 196 L 102 36 Z" fill="#0F172A" stroke={INK} strokeWidth={5.5} />

          {/* Connected Armored Neck & Collar Seal */}
          <path
            d="M -46 -110 L -40 -174 L 40 -174 L 46 -110 C 20 -92 -20 -92 -46 -110 Z"
            fill="#1E293B"
            stroke={INK}
            strokeWidth={5.5}
          />
          <rect x={-56} y={-124} width={112} height={24} rx={8} fill="#475569" stroke={INK} strokeWidth={4.5} />

          {/* Brushed Silver-Slate Elongated Dome Helmet + Curved Visor Glare */}
          <g transform="translate(0, -172)">
            <path
              d="M -62 12 C -74 -58 -68 -148 -44 -208 C -26 -252 26 -252 44 -208 C 68 -148 74 -58 62 12 C 44 42 22 54 0 54 C -22 54 -44 42 -62 12 Z"
              fill={`url(#makerHelmL-${uid})`}
              stroke={INK}
              strokeWidth={6.5}
              strokeLinejoin="round"
            />
            {/* Deep Cel Shadow Plane Across Right Dome */}
            <path
              d="M 4 -244 C 24 -242 36 -226 44 -208 C 68 -148 74 -58 62 12 C 44 42 22 54 0 54 Z"
              fill={`url(#makerHelmR-${uid})`}
              opacity={0.88}
            />
            {/* Left Dome Amber Rim & Specular Highlight */}
            <path d="M -58 -16 C -68 -78 -62 -148 -42 -204" fill="none" stroke="#F59E0B" strokeWidth={5} opacity={0.86} />
            <path d="M -42 -170 C -34 -208 -16 -228 -4 -228 L -14 -120 L -48 -116 Z" fill="#FFFFFF" opacity={0.32} />
            {/* Curved Luminous Golden Visor Band & Glare */}
            <path
              d="M -56 -56 Q 0 -32 56 -56 L 48 -18 Q 0 4 -48 -18 Z"
              fill="#090D16"
              stroke={INK}
              strokeWidth={4.5}
            />
            <path
              d="M -46 -48 Q 0 -28 46 -48 L 42 -28 Q 0 -10 -42 -28 Z"
              fill="#FACC15"
              opacity={0.86 + Math.sin(f * 0.14) * 0.12}
            />
            <path d="M -38 -42 Q -12 -32 10 -34" fill="none" stroke="#FEF9C3" strokeWidth={4} strokeLinecap="round" />
            {/* Metallic Jaw Seam Lines */}
            <path d="M -44 10 L -18 28 L 18 28 L 44 10" fill="none" stroke={INK} strokeWidth={4} />
          </g>
        </g>
      </g>
    );
  }

  if (mode === 'steve_vs_tony') {
    const clashShift = Math.sin(f * 0.14) * 24;
    const capX = 680 + clashShift * 0.4;
    const tonyX = 1240 - clashShift * 0.4;
    const impactX = 960;
    const impactY = 610;
    const sparkPulse = 0.72 + Math.sin(f * 0.55) * 0.28;

    return (
      <g>
        <defs>
          <linearGradient id={`capBlue-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="55%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id={`ironRed-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="55%" stopColor="#B91C1C" />
            <stop offset="100%" stopColor="#450A0A" />
          </linearGradient>
          <linearGradient id={`ironGold-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="48%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
          <linearGradient id={`capSkin-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F5D0B5" />
            <stop offset="65%" stopColor="#C98F6D" />
            <stop offset="100%" stopColor="#7C4D34" />
          </linearGradient>
        </defs>

        <CrimsonStormCloudsBG intensity={1.25} tiltY={-40} />
        <ProceduralCollidingEarth x={960} y={240} radius={260} descentProgress={0.88} theme="crimson" />

        {/* LEFT: CEL-SHADED CAPTAIN AMERICA (3/4 TORSO + STAR CREST + METALLIC VIBRANIUM SHIELD) */}
        <g transform={`translate(${capX}, ${825 + breath * 0.7})`}>
          {/* Cobalt Scale-Armor 3/4 Torso */}
          <path
            d="M -185 270 L -164 12 C -144 -72 -92 -112 -32 -124 L 46 -120 C 110 -104 156 -64 176 22 L 194 270 Z"
            fill={`url(#capBlue-${uid})`}
            stroke={INK}
            strokeWidth={7}
            strokeLinejoin="round"
          />
          <path d="M 18 -122 C 98 -106 154 -62 176 22 L 194 270 L 8 270 Z" fill="#0B1633" opacity={0.76} />
          {/* Crimson & White Vertical Stripes */}
          {[-72, -36, 0, 36].map((sx, idx) => (
            <rect
              key={sx}
              x={sx}
              y={34}
              width={26}
              height={170}
              fill={idx % 2 === 0 ? '#DC2626' : '#F8FAFC'}
              stroke={INK}
              strokeWidth={3.5}
            />
          ))}
          {/* White Star Chest Crest */}
          <polygon
            points="0,-88 12,-58 44,-58 18,-38 28,-8 0,-26 -28,-8 -18,-38 -44,-58 -12,-58"
            fill="#F8FAFC"
            stroke={INK}
            strokeWidth={3.5}
          />
          {/* Connected Shaded Neck & Helmeted Jaw */}
          <path d="M -30 -116 L -24 -168 L 28 -168 L 36 -116 Z" fill={`url(#capSkin-${uid})`} stroke={INK} strokeWidth={5} />
          <g transform="translate(8, -214) rotate(4)">
            <path
              d="M -46 14 C -54 -36 -38 -78 4 -82 C 42 -84 62 -52 58 -8 C 54 32 34 60 4 62 C -24 62 -40 42 -46 14 Z"
              fill={`url(#capBlue-${uid})`}
              stroke={INK}
              strokeWidth={6}
            />
            <path d="M -10 14 L 54 4 L 48 44 C 32 60 12 64 -10 52 Z" fill={`url(#capSkin-${uid})`} stroke={INK} strokeWidth={4.5} />
            <polygon points="-24,-54 -14,-54 -6,-26 -14,-26 -19,-40 -24,-26 -32,-26" fill="#F8FAFC" />
            <polygon points="10,-20 42,-26 38,-14 14,-10" fill="#F8FAFC" stroke={INK} strokeWidth={2} />
            <path d="M -38 -24 L -56 -48 L -34 -38" fill="#F8FAFC" stroke={INK} strokeWidth={3} />
          </g>
          {/* Articulated Forearm & Crimson Gauntlet Holding Vibranium Shield */}
          <path d="M 88 -64 L 182 -128 L 204 -92 L 116 -18 Z" fill={`url(#capBlue-${uid})`} stroke={INK} strokeWidth={5.5} />
          <path d="M 164 -116 L 214 -142 L 228 -102 L 180 -82 Z" fill="#B91C1C" stroke={INK} strokeWidth={5} />
        </g>

        {/* METALLIC VIBRANIUM SHIELD AT IMPACT CONTACT */}
        <g transform={`translate(${impactX - 72}, ${impactY}) scale(0.92, 1.06)`}>
          <circle cx={0} cy={0} r={126} fill="#DC2626" stroke={INK} strokeWidth={7} />
          <circle cx={0} cy={0} r={96} fill="#E2E8F0" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={0} r={66} fill="#DC2626" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={0} r={40} fill="#1D4ED8" stroke={INK} strokeWidth={4.5} />
          <polygon
            points="0,-32 9,-9 34,-9 14,6 21,30 0,15 -21,30 -14,6 -34,-9 -9,-9"
            fill="#F8FAFC"
            stroke={INK}
            strokeWidth={2.5}
          />
          <path d="M -92 -64 A 110 110 0 0 1 68 -88" fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={0.55} />
        </g>

        {/* RIGHT: CEL-SHADED IRON MAN (CRIMSON & GOLD ARMOR + ARC REACTOR + REPULSOR GAUNTLET) */}
        <g transform={`translate(${tonyX}, ${825 - breath * 0.7})`}>
          {/* Crimson & Gold Armor Torso */}
          <path
            d="M -182 270 L -162 20 C -144 -68 -96 -108 -38 -122 L 42 -124 C 102 -112 154 -68 174 20 L 194 270 Z"
            fill={`url(#ironRed-${uid})`}
            stroke={INK}
            strokeWidth={7}
            strokeLinejoin="round"
          />
          <path d="M -20 -122 L -182 270 L 8 270 L 12 -122 Z" fill="#450A0A" opacity={0.62} />
          {/* Sculpted Gold Pauldrons & Chest Armor Plates */}
          <path d="M -166 12 C -146 -68 -98 -108 -42 -122 L -36 -56 L -144 -14 Z" fill={`url(#ironGold-${uid})`} stroke={INK} strokeWidth={5.5} />
          <path d="M 166 14 C 148 -66 102 -106 44 -120 L 38 -54 L 146 -12 Z" fill={`url(#ironGold-${uid})`} stroke={INK} strokeWidth={5.5} />
          <polygon points="-74,36 74,36 58,154 -58,154" fill={`url(#ironGold-${uid})`} stroke={INK} strokeWidth={5} />
          {/* Blazing Arc-Reactor Core */}
          <polygon points="0,-78 36,-44 0,-10 -36,-44" fill="#E0F2FE" stroke="#38BDF8" strokeWidth={5} />
          <polygon points="0,-64 20,-44 0,-24 -20,-44" fill="#FFFFFF" />
          {/* Connected Armored Neck & Crimson-Gold Iron Man Helmet */}
          <path d="M -34 -116 L -28 -166 L 28 -166 L 34 -116 Z" fill="#991B1B" stroke={INK} strokeWidth={5} />
          <g transform="translate(-8, -214) rotate(-4)">
            <path
              d="M -54 10 C -58 -42 -42 -84 0 -86 C 42 -84 58 -42 54 10 C 42 48 22 64 0 64 C -22 64 -42 48 -54 10 Z"
              fill={`url(#ironRed-${uid})`}
              stroke={INK}
              strokeWidth={6}
            />
            <polygon points="-46,-18 -24,-54 24,-54 44,-18 36,38 0,56 -36,38" fill={`url(#ironGold-${uid})`} stroke={INK} strokeWidth={4.5} />
            <polygon points="-38,-14 -10,-6 -14,4 -36,-2" fill="#E0F2FE" stroke="#38BDF8" strokeWidth={2.5} />
            <polygon points="28,-16 4,-6 8,4 26,-4" fill="#E0F2FE" stroke="#38BDF8" strokeWidth={2.5} />
            <line x1={-22} y1={28} x2={18} y2={28} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          </g>
          {/* Articulated Left Arm & Repulsor Gauntlet Firing Flush at Shield */}
          <path d="M -92 -64 L -206 -196 L -184 -236 L -62 -106 Z" fill={`url(#ironRed-${uid})`} stroke={INK} strokeWidth={5.5} />
          <path d="M -198 -226 L -246 -226 L -246 -184 L -186 -188 Z" fill={`url(#ironGold-${uid})`} stroke={INK} strokeWidth={5} />
        </g>

        {/* Directional Starburst Repulsor Impact at Exact Shield Contact Point */}
        <g transform={`translate(${impactX + 26}, ${impactY})`} opacity={sparkPulse}>
          <polygon
            points="0,-108 18,-28 96,-64 34,-8 124,18 28,22 72,96 6,34 -26,104 -18,24 -94,46 -32,-2 -88,-56 -16,-24"
            fill="#FFFFFF"
            stroke="#38BDF8"
            strokeWidth={4}
          />
          <polygon
            points="0,-64 12,-16 56,-38 20,-4 72,10 16,14 42,56 4,20 -16,60 -10,14 -54,28 -18,-2 -52,-32 -10,-14"
            fill="#FEF08A"
          />
          <line x1={0} y1={0} x2={tonyX - impactX - 240} y2={12} stroke="#BAE6FD" strokeWidth={12} strokeLinecap="round" opacity={0.88} />
          <line x1={0} y1={0} x2={tonyX - impactX - 240} y2={12} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
        </g>

        <RealityFractureOverlay progress={0.4 + p * 0.5} color="#EF4444" coreColor="#FEF08A" />
      </g>
    );
  }

  if (mode === 'battleworld_globe') {
    return (
      <g>
        <rect width={1920} height={1080} fill="#050911" />
        <BattleworldThroneSilhouette emeraldFlare={0.35} />
        <rect width={1920} height={1080} fill="rgba(5, 9, 17, 0.72)" />
        <g transform="translate(960, 520)">
          <circle cx={0} cy={0} r={285} fill="rgba(16, 185, 129, 0.14)" stroke="#F8FAFC" strokeWidth={4} />
          <g transform={`rotate(${spin})`}>
            {Array.from({length: 10}).map((_, i) => {
              const a0 = (i / 10) * Math.PI * 2;
              const x1 = Math.cos(a0) * 265;
              const y1 = Math.sin(a0) * 265;
              return (
                <g key={i}>
                  <line x1={0} y1={0} x2={x1} y2={y1} stroke="#34D399" strokeWidth={2.5} opacity={0.65} />
                  <circle cx={x1 * 0.62} cy={y1 * 0.62} r={26} fill="none" stroke="#F8FAFC" strokeWidth={1.8} opacity={0.45} />
                </g>
              );
            })}
          </g>
          <circle cx={0} cy={0} r={145} fill="none" stroke="#34D399" strokeWidth={3} strokeDasharray="16 10" />
          <circle cx={0} cy={0} r={28} fill="#ECFEFF" />
        </g>
      </g>
    );
  }

  // cellar_core: Cel-shaded hunched Owen Reece in tattered olive lab coat with glowing violet/emerald veins
  const veinColor = burgerGlow ? '#FBBF24' : '#34D399';
  const veinPulse = 0.78 + Math.sin(f * 0.18) * 0.22;

  return (
    <g>
      <defs>
        <linearGradient id={`cellarCoat-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B6E57" />
          <stop offset="55%" stopColor="#1E3F31" />
          <stop offset="100%" stopColor="#0A1A14" />
        </linearGradient>
        <linearGradient id={`cellarSkin-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F1C7AB" />
          <stop offset="65%" stopColor="#BD8867" />
          <stop offset="100%" stopColor="#7C4E35" />
        </linearGradient>
        <radialGradient id={`cellarAura-${uid}`} cx="50%" cy="46%" r="55%">
          <stop offset="0%" stopColor={burgerGlow ? '#FDE047' : '#34D399'} stopOpacity={burgerGlow ? 0.42 : 0.3} />
          <stop offset="55%" stopColor={burgerGlow ? '#F59E0B' : '#7C3AED'} stopOpacity={0.14} />
          <stop offset="100%" stopColor="#04070B" stopOpacity={0} />
        </radialGradient>
      </defs>

      <LibraryOfWorldsProceduralBG revealRabum={false} shardGlow={burgerGlow ? 0.55 : 0.95} />

      <g transform={`translate(960, ${705 + breath * 0.6})`}>
        {/* Soft Grounded Contact Shadow on Cellar Stone Floor */}
        <ellipse cx={0} cy={175} rx={210} ry={28} fill="rgba(0,0,0,0.52)" />
        <circle cx={0} cy={-30} r={250} fill={`url(#cellarAura-${uid})`} />

        {/* Grounded Folded Knees & Boots */}
        <path
          d="M -146 168 L -98 86 L 98 86 L 146 168 Z"
          fill="#1E293B"
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <polygon points="0,86 98,86 146,168 0,168" fill="#0F172A" opacity={0.78} />

        {/* Hunched Tattered Olive Lab Coat Torso */}
        <path
          d="M -138 148 L -116 -64 C -98 -122 -52 -146 -18 -152 L 24 -152 C 58 -144 102 -118 118 -62 L 140 148 L 78 134 L 38 152 L 0 136 L -40 152 L -82 134 Z"
          fill={`url(#cellarCoat-${uid})`}
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <path d="M 10 -150 C 56 -142 100 -116 118 -62 L 140 148 L 12 148 Z" fill="#091612" opacity={0.78} />
        {/* Lapels & Undershirt */}
        <polygon points="-28,-146 28,-146 0,-28" fill="#0F172A" stroke={INK} strokeWidth={4.5} />
        <polygon points="-50,-144 -18,-144 -4,-44 -64,-68" fill="#4D8B6F" stroke={INK} strokeWidth={4} />
        <polygon points="50,-144 18,-144 4,-44 64,-68" fill="#173329" stroke={INK} strokeWidth={4} />

        {/* Glowing Violet/Emerald (or Golden Burger) Power Veins */}
        <g opacity={veinPulse}>
          <path
            d="M -94 -92 L -56 -58 L -74 -12 L -32 24 M 94 -92 L 56 -58 L 74 -12 L 32 24"
            fill="none"
            stroke={burgerGlow ? '#FCD34D' : '#C084FC'}
            strokeWidth={4}
            strokeLinecap="round"
          />
          <path
            d="M -78 -36 L -44 -10 L -56 36 M 78 -36 L 44 -10 L 56 36"
            fill="none"
            stroke={veinColor}
            strokeWidth={3}
            strokeLinecap="round"
          />
        </g>

        {/* Articulated Hunched Coat Sleeves & Hands Reaching Forward */}
        <path d="M -112 -74 L -132 16 L -54 44 L -36 10 L -86 -20 Z" fill={`url(#cellarCoat-${uid})`} stroke={INK} strokeWidth={5.5} />
        <path d="M 112 -74 L 132 16 L 54 44 L 36 10 L 86 -20 Z" fill="#0F261D" stroke={INK} strokeWidth={5.5} />
        <polygon points="-58,12 -18,22 -24,54 -64,46" fill={`url(#cellarSkin-${uid})`} stroke={INK} strokeWidth={4} />
        <polygon points="58,12 18,22 24,54 64,46" fill="#9A6648" stroke={INK} strokeWidth={4} />

        {/* Connected Neck & Hunched Owen Reece Head */}
        <path d="M -24 -140 L -22 -178 L 22 -178 L 26 -140 Z" fill={`url(#cellarSkin-${uid})`} stroke={INK} strokeWidth={4.5} />
        <g transform="translate(0, -196)">
          <path
            d="M -38 8 L -34 -38 C -24 -56 24 -56 34 -38 L 38 8 L 20 40 L 0 48 L -20 40 Z"
            fill={`url(#cellarSkin-${uid})`}
            stroke={INK}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />
          <path d="M 4 -52 L 34 -38 L 38 8 L 20 40 L 0 48 Z" fill="#7C4E35" opacity={0.58} />
          <path
            d="M -40 -18 L -50 -44 L -28 -50 L -36 -72 L -8 -58 L 10 -76 L 24 -54 L 48 -60 L 40 -16 L 26 -38 L 6 -50 L -16 -34 L -28 -44 Z"
            fill="#291D18"
            stroke={INK}
            strokeWidth={4.5}
          />
          <path d="M -20 -28 L -6 -14 M 20 -28 L 6 -14" fill="none" stroke={burgerGlow ? '#FBBF24' : '#C084FC'} strokeWidth={2.5} />
          <polygon points="-24,-15 -7,-10 -12,-4 -24,-8" fill={burgerGlow ? '#FEF08A' : '#A7F3D0'} stroke={INK} strokeWidth={1.8} />
          <polygon points="24,-15 7,-10 12,-4 24,-8" fill={burgerGlow ? '#FEF08A' : '#A7F3D0'} stroke={INK} strokeWidth={1.8} />
          <path d="M -14 26 Q 0 18 14 26" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
        </g>

        {/* Warm Golden Cheeseburger Held in Hands When burgerGlow=true */}
        {burgerGlow && (
          <g transform="translate(0, 26)">
            <circle cx={0} cy={0} r={48} fill="#FEF08A" opacity={0.62} />
            <path d="M -26 2 C -26 -20 26 -20 26 2 Z" fill="#D97706" stroke={INK} strokeWidth={3.5} />
            <path d="M -28 2 L 28 2 L 24 10 L -24 10 Z" fill="#22C55E" stroke={INK} strokeWidth={2.5} />
            <polygon points="-24,6 24,6 10,18 -14,14" fill="#FACC15" stroke={INK} strokeWidth={2.5} />
            <rect x={-26} y={10} width={52} height={10} rx={4} fill="#78350F" stroke={INK} strokeWidth={3} />
            <rect x={-24} y={20} width={48} height={9} rx={4} fill="#F59E0B" stroke={INK} strokeWidth={3} />
          </g>
        )}
      </g>
    </g>
  );
};
