import React, {useId} from 'react';
import {noise2D} from '@remotion/noise';
import {evolvePath} from '@remotion/paths';
import {interpolate, useCurrentFrame} from 'remotion';
import {CelDoomFaceplate} from './ComicRigsMacro';

const INK = '#07080D';

/**
 * 7. SilhouettedSkylineAndCliff: Layered dark spires + cel-shaded jagged cliff ridge
 * with glowing rim-light edges and cel-shaded heroic figure (watcher or Black Panther
 * raising the Infinity Gauntlet). Zero flat-black blob cutouts.
 */
export const SilhouettedSkylineAndCliff: React.FC<{
  tiltY?: number;
  rimColor?: string;
  showHeroSilhouette?: boolean;
  heroBlurPx?: number;
  heroDropY?: number;
  heroVariant?: 'watcher' | 'panther_gauntlet';
}> = ({
  tiltY = 0,
  rimColor = '#F43F5E',
  showHeroSilhouette = true,
  heroBlurPx = 0,
  heroDropY = 0,
  heroVariant = 'watcher',
}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const windShift = Math.sin(frame * 0.08) * 6;
  const breath = Math.sin(frame * 0.06) * 2.5;
  const stonePulse = 0.78 + Math.sin(frame * 0.16) * 0.22;

  return (
    <g>
      <defs>
        <linearGradient id={`cliffRockL-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="48%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#07090F" />
        </linearGradient>
        <linearGradient id={`cliffCloak-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="55%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0B111C" />
        </linearGradient>
        <linearGradient id={`cliffPanther-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="55%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0B0F1A" />
        </linearGradient>
        <linearGradient id={`cliffGold-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="45%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
      </defs>

      <g transform={`translate(0, ${tiltY * 0.55})`}>
        <path
          d="M 0 1080 L 0 740 L 140 710 L 210 470 L 250 720 L 410 695 L 450 380 L 495 705 L 710 735 L 1220 730 L 1410 410 L 1455 700 L 1640 680 L 1690 450 L 1740 715 L 1920 700 L 1920 1080 Z"
          fill="#110B16"
          stroke={INK}
          strokeWidth={5}
        />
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

      <g transform={`translate(0, ${tiltY + heroDropY})`} style={heroBlurPx > 0 ? {filter: `blur(${heroBlurPx}px)`} : undefined}>
        {/* 2-Tone Cel-Shaded Cliff Surface & Faceted Rock Planes */}
        <path
          d="M -60 1120 L -60 890 L 180 845 L 430 820 L 660 855 L 920 885 L 1240 865 L 1540 830 L 1780 855 L 1980 835 L 1980 1120 Z"
          fill={`url(#cliffRockL-${uid})`}
          stroke={INK}
          strokeWidth={5}
        />
        <polygon points="180,845 430,820 510,1120 90,1120" fill="#1E293B" opacity={0.45} />
        <polygon points="1240,865 1540,830 1780,855 1980,1120 1160,1120" fill="#080C14" opacity={0.7} />
        <path
          d="M -60 890 L 180 845 L 430 820 L 660 855 L 920 885 L 1240 865 L 1540 830 L 1780 855 L 1980 835"
          fill="none"
          stroke={rimColor}
          strokeWidth={3.5}
        />

        {showHeroSilhouette && heroVariant === 'watcher' && (
          <g transform={`translate(460, ${824 + breath}) scale(1.18)`}>
            {/* Grounded Elliptical Contact Shadow */}
            <ellipse cx={0} cy={58} rx={72} ry={14} fill="rgba(0,0,0,0.52)" />
            {/* Flowing Slate Cloak Behind Shoulders */}
            <path
              d={`M -34 -184 L -68 22 L ${-48 + windShift * 0.6} 44 L 46 38 L 62 -16 L 34 -184 Z`}
              fill={`url(#cliffCloak-${uid})`}
              stroke={INK}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
            <path d="M 4 -182 L 62 -16 L 46 38 L -4 38 Z" fill="#0B111C" opacity={0.72} />
            {/* Grounded Armored Legs & Boots */}
            <path d="M -32 -48 L -44 54 L -14 56 L -4 -12 L 10 56 L 42 54 L 32 -48 Z" fill="#1E293B" stroke={INK} strokeWidth={4.5} />
            <polygon points="4,-48 32,-48 42,54 10,56 -4,-12" fill="#0B111C" opacity={0.75} />
            {/* Cel-Shaded Chestplate & Articulated Arms */}
            <path
              d="M -42 -176 L 42 -176 L 34 -46 L -34 -46 Z"
              fill={`url(#cliffCloak-${uid})`}
              stroke={INK}
              strokeWidth={5}
            />
            <polygon points="0,-176 42,-176 34,-46 0,-46" fill="#0F172A" opacity={0.75} />
            <path d="M -42 -172 L -68 -108 L -54 -62 L -32 -68 L -38 -114 Z" fill="#334155" stroke={INK} strokeWidth={4.5} />
            <path d="M 42 -172 L 68 -108 L 54 -62 L 32 -68 L 38 -114 Z" fill="#1E293B" stroke={INK} strokeWidth={4.5} />
            {/* Connected Shaded Neck & Cowl */}
            <path d="M -12 -174 L -10 -202 L 10 -202 L 12 -174 Z" fill="#1E293B" stroke={INK} strokeWidth={4} />
            <path
              d="M -20 -244 L -22 -260 L -6 -252 L 8 -252 L 22 -260 L 20 -244 C 28 -230 26 -208 12 -198 L -12 -198 C -26 -208 -28 -230 -20 -244 Z"
              fill={`url(#cliffCloak-${uid})`}
              stroke={INK}
              strokeWidth={4.5}
            />
            <polygon points="-13,-228 -3,-224 -5,-218 -12,-221" fill="#F8FAFC" />
            <polygon points="13,-228 3,-224 5,-218 12,-221" fill="#E2E8F0" />
            {/* Luminous Rim Catchlight */}
            <path
              d="M -22 -260 L -6 -252 L 8 -252 L 22 -260 M -42 -176 L -68 -108 M -20 -244 C -28 -230 -26 -208 -12 -198"
              fill="none"
              stroke={rimColor}
              strokeWidth={3}
              strokeLinecap="round"
            />
          </g>
        )}

        {showHeroSilhouette && heroVariant === 'panther_gauntlet' && (
          <g transform={`translate(460, ${824 + breath}) scale(1.24)`}>
            {/* Grounded Elliptical Floor Contact Shadow */}
            <ellipse cx={0} cy={58} rx={78} ry={15} fill="rgba(0,0,0,0.56)" />
            {/* Grounded Vibranium Legs & Boots */}
            <path d="M -34 -46 L -46 56 L -14 58 L -2 -10 L 12 58 L 46 56 L 34 -46 Z" fill={`url(#cliffPanther-${uid})`} stroke={INK} strokeWidth={5} />
            <polygon points="4,-46 34,-46 46,56 12,58 -2,-10" fill="#090D16" opacity={0.78} />
            <path d="M -36 18 L -18 22 M 18 22 L 36 18" fill="none" stroke="#9333EA" strokeWidth={2.5} opacity={0.75} />

            {/* Obsidian-Violet Vibranium Weave Torso + Silver Necklace Teeth */}
            <path
              d="M -46 -178 C -30 -188 30 -188 46 -178 L 36 -44 L -36 -44 Z"
              fill={`url(#cliffPanther-${uid})`}
              stroke={INK}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <polygon points="4,-184 46,-178 36,-44 4,-44" fill="#090D16" opacity={0.78} />
            <path d="M -32 -118 L -12 -136 L 12 -136 L 32 -118 M -24 -86 L 0 -68 L 24 -86" fill="none" stroke="#A855F7" strokeWidth={2.5} opacity={0.85} />
            {/* Silver Panther-Claw Necklace */}
            <path d="M -28 -166 Q 0 -148 28 -166" fill="none" stroke="#E2E8F0" strokeWidth={4} strokeLinecap="round" />
            {[-16, -6, 6, 16].map((tx, idx) => (
              <polygon key={idx} points={`${tx},-158 ${tx - 3},-144 ${tx},-140 ${tx + 3},-144`} fill="#F8FAFC" stroke={INK} strokeWidth={1.2} />
            ))}

            {/* Left Articulated Vibranium Arm */}
            <path d="M -46 -172 L -72 -108 L -58 -60 L -36 -66 L -40 -114 Z" fill={`url(#cliffPanther-${uid})`} stroke={INK} strokeWidth={4.5} />

            {/* Connected Neck & Pointed Black Panther Cowl With Glowing White Lenses */}
            <path d="M -14 -176 L -12 -202 L 12 -202 L 14 -176 Z" fill="#1E293B" stroke={INK} strokeWidth={4} />
            <g transform="translate(0, -226)">
              <path
                d="M -22 10 C -26 -8 -24 -24 -18 -32 L -20 -44 L -8 -36 C -2 -39 6 -39 12 -36 L 22 -44 L 20 -30 C 28 -20 28 -4 24 12 C 18 24 8 30 0 30 C -8 30 -18 24 -22 10 Z"
                fill={`url(#cliffPanther-${uid})`}
                stroke={INK}
                strokeWidth={4.5}
              />
              <path d="M 4 -37 L 22 -44 L 20 -30 C 28 -20 28 -4 24 12 C 18 24 8 30 0 30 Z" fill="#090D16" opacity={0.8} />
              <polygon points="-14,-8 -3,-4 -5,2 -13,-1" fill="#F8FAFC" stroke={INK} strokeWidth={1.2} />
              <polygon points="15,-8 4,-4 6,2 14,-1" fill="#E2E8F0" stroke={INK} strokeWidth={1.2} />
            </g>

            {/* Raised Right Articulated Arm + Golden Cel-Shaded Infinity Gauntlet With 6 Glowing Stones */}
            <g transform="translate(46, -166)">
              <path d="M -6 -10 L 34 -48 L 50 -24 L 10 14 Z" fill={`url(#cliffPanther-${uid})`} stroke={INK} strokeWidth={4.5} />
              <g transform="translate(48, -56) rotate(14)">
                {/* Golden Gauntlet Forearm & Knuckles */}
                <polygon points="-16,28 16,28 22,-22 -22,-22" fill={`url(#cliffGold-${uid})`} stroke={INK} strokeWidth={4} />
                <path d="M -20 -22 L -18 -42 C -12 -48 12 -48 18 -42 L 20 -22 Z" fill={`url(#cliffGold-${uid})`} stroke={INK} strokeWidth={4} />
                <rect x={14} y={-24} width={14} height={24} rx={5} fill={`url(#cliffGold-${uid})`} stroke={INK} strokeWidth={3} />
                {/* Soft Aura Behind Gauntlet */}
                <circle cx={0} cy={-16} r={34} fill={rimColor} opacity={0.28 * stonePulse} />
                {/* 6 Colored Infinity Stones Glowing Softly */}
                {[
                  {x: -14, y: -22, c: '#A855F7'},
                  {x: -5, y: -26, c: '#3B82F6'},
                  {x: 5, y: -26, c: '#EF4444'},
                  {x: 14, y: -22, c: '#F97316'},
                  {x: 0, y: -10, c: '#FACC15'},
                  {x: 21, y: -12, c: '#10B981'},
                ].map((st, si) => (
                  <g key={si} opacity={stonePulse}>
                    <circle cx={st.x} cy={st.y} r={4.8} fill={st.c} opacity={0.45} />
                    <circle cx={st.x} cy={st.y} r={2.8} fill={st.c} stroke="#FFFBEB" strokeWidth={0.8} />
                  </g>
                ))}
              </g>
            </g>

            {/* Smooth Rim Catchlight Driven By smoothRimColor */}
            <path
              d="M -20 -270 L -8 -262 M -46 -178 C -30 -188 30 -188 46 -178 M -46 -172 L -72 -108 M 80 -238 L 96 -266"
              fill="none"
              stroke={rimColor}
              strokeWidth={3.2}
              strokeLinecap="round"
            />
          </g>
        )}
      </g>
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

      {[120, 320, 1600, 1800].map((px, idx) => (
        <g key={idx}>
          <rect x={px - 28} y={0} width={56} height={1080} fill="#080B12" stroke="#1E293B" strokeWidth={2} />
          <line x1={px} y1={0} x2={px} y2={920} stroke={hologramTint} strokeWidth={1.5} opacity={0.22} />
        </g>
      ))}

      <polygon points={`${760 + beamSway * 0.4},0 ${1160 + beamSway * 0.4},0 1440,940 480,940`} fill={`url(#spotCone-${uid})`} />
      <polygon points={`${320 - beamSway},0 ${500 - beamSway},0 840,940 200,940`} fill={`url(#spotCone-${uid})`} opacity={0.42} />
      <polygon points={`${1420 + beamSway},0 ${1600 + beamSway},0 1740,940 1080,940`} fill={`url(#spotCone-${uid})`} opacity={0.42} />

      <polygon points="220,760 1700,760 1980,1080 -60,1080" fill="#070A10" stroke="#334155" strokeWidth={3} />
      <ellipse cx={960} cy={790} rx={520} ry={84} fill="#0B111E" stroke={hologramTint} strokeWidth={2.5} opacity={0.85} />
      <ellipse cx={960} cy={455} rx={420} ry={250} fill={`url(#holoBloom-${uid})`} />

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

      {showDetonator && (
        <g transform="translate(960, 842)">
          <polygon points="-138,56 138,56 106,-34 -106,-34" fill="#111827" stroke={hologramTint} strokeWidth={3} />
          <circle
            cx={0}
            cy={-8 + triggerPressProgress * 14}
            r={26}
            fill="#EF4444"
            stroke="#FEF08A"
            strokeWidth={3}
            opacity={0.78 + bridgePulse * 0.22}
          />
          <rect x={-124} y={20} width={248} height={28} rx={5} fill="#090D16" stroke={hologramTint} strokeWidth={2} />
          <text x={0} y={38} textAnchor="middle" fill="#FECACA" fontSize={12} fontWeight={800} letterSpacing="0.14em" fontFamily="JetBrains Mono, monospace">
            ANTIMATTER INJECTION
          </text>
        </g>
      )}

      {/* LEFT: BLACK PANTHER (T'CHALLA) */}
      <g transform="translate(330, 880)">
        <path
          d="M -215 210 L -195 10 C -175 -75 -115 -112 -45 -126 L -38 -170 L 42 -170 L 52 -124 C 128 -108 188 -62 212 30 L 235 210 Z"
          fill={`url(#bpArmor-${uid})`}
          stroke={INK}
          strokeWidth={7}
          strokeLinejoin="round"
        />
        <path d="M 10 -122 C 95 -105 162 -60 185 35 L 205 210 L 5 210 Z" fill="#090D16" opacity={0.78} />
        <path d="M -145 45 L -68 8 L -32 72 L -115 170" fill="none" stroke="#9333EA" strokeWidth={3} opacity={0.8} />
        <path d="M 145 45 L 68 8 L 32 72" fill="none" stroke="#A855F7" strokeWidth={2.5} opacity={0.58} />
        <path d="M -178 15 C -145 -52 -95 -88 -45 -105" fill="none" stroke="#F59E0B" strokeWidth={3.5} opacity={0.65} />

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

        <g transform="translate(8, -228) rotate(4)">
          <path
            d="M -62 32 C -74 -15 -70 -64 -52 -88 L -56 -112 L -26 -96 C -10 -104 18 -104 38 -96 L 60 -112 L 58 -84 C 82 -56 84 -10 72 34 C 54 68 28 84 4 86 C -22 86 -46 66 -62 32 Z"
            fill={`url(#bpArmor-${uid})`}
            stroke={INK}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          <path d="M 10 -100 L 60 -112 L 58 -84 C 82 -56 84 -10 72 34 C 54 68 28 84 4 86 Z" fill="#070A12" opacity={0.82} />
          <path d="M -52 -24 L -12 -6 L 26 -14 L 68 -30 M -12 -6 L -6 46 L 14 58" fill="none" stroke="#64748B" strokeWidth={2.5} opacity={0.78} />
          <path d="M -56 -84 L -56 -112 L -26 -96" fill="none" stroke="#F59E0B" strokeWidth={2.5} opacity={0.7} />
          <polygon points="-38,-22 -8,-12 -14,2 -36,-6" fill="#F8FAFC" stroke={INK} strokeWidth={2.5} />
          <polygon points="48,-24 18,-12 24,2 44,-8" fill="#E2E8F0" stroke={INK} strokeWidth={2.5} />
        </g>
      </g>

      {/* RIGHT: NAMOR + TRIDENT */}
      <g transform="translate(1570, 880)">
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

        <path
          d="M -210 210 L -188 22 C -165 -68 -108 -108 -42 -124 L -32 -166 L 44 -166 L 52 -120 C 122 -102 182 -56 206 38 L 228 210 Z"
          fill={`url(#namorScale-${uid})`}
          stroke={INK}
          strokeWidth={7}
          strokeLinejoin="round"
        />
        <path d="M -18 -122 L -205 210 L 228 210 L 206 38 Z" fill="#041E1B" opacity={0.55} />
        <path d="M -112 28 L -18 68 L 88 26 M -98 84 L -14 120 L 76 80" fill="none" stroke="#14B8A6" strokeWidth={3} opacity={0.42} />
        <path d="M -186 24 C -168 -64 -116 -108 -52 -122 L -46 -62 L -142 -14 Z" fill={`url(#namorGold-${uid})`} stroke={INK} strokeWidth={5} />
        <path d="M 188 28 C 170 -60 116 -102 52 -118 L 46 -58 L 144 -10 Z" fill={`url(#namorGold-${uid})`} stroke={INK} strokeWidth={5} />
        <path d="M -54 -110 L 0 -38 L 54 -110" fill="none" stroke="#FACC15" strokeWidth={8} />
        <polygon points="0,-54 18,-36 0,-18 -18,-36" fill="#38BDF8" stroke={INK} strokeWidth={3} />

        <path
          d="M -178 44 L -158 -68 L -116 -64 L -128 58 Z"
          fill={`url(#namorGold-${uid})`}
          stroke={INK}
          strokeWidth={4.5}
        />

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
 * and a commanding chest-up cel-shaded portrait of Rabum Alal Doom.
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

      {revealRabum && (
        <g transform="translate(960, 865)">
          <ellipse cx={0} cy={40} rx={360} ry={180} fill="#10B981" opacity={0.14} />

          <path
            d="M -360 240 L -315 -65 C -265 -195 -165 -248 -88 -268 L 88 -268 C 165 -248 265 -195 315 -65 L 360 240 Z"
            fill={`url(#rabumCapeL-${uid})`}
            stroke={INK}
            strokeWidth={7}
          />
          <path d="M 18 -264 C 138 -238 242 -175 292 -50 L 336 240 L -15 240 Z" fill={`url(#rabumCapeR-${uid})`} opacity={0.9} />
          <path d="M -275 180 C -245 20 -205 -110 -128 -210 M -165 215 C -145 65 -115 -65 -72 -180" fill="none" stroke="#A855F7" strokeWidth={4} opacity={0.45} />
          <path d="M 270 190 C 235 35 190 -100 120 -195" fill="none" stroke="#09030C" strokeWidth={6} opacity={0.65} />

          <polygon points="-155,-145 155,-145 195,240 -195,240" fill="#3B0764" stroke={INK} strokeWidth={6} />
          <polygon points="0,-145 155,-145 195,240 0,240" fill="#1E052A" opacity={0.82} />
          <path d="M -135 -42 L -20 15 L 20 15 L 135 -42" fill="none" stroke="#07080D" strokeWidth={5} />
          <polygon points="-24,-100 24,-100 32,85 -32,85" fill="#1E293B" stroke={INK} strokeWidth={4} />

          <path
            d="M -162 -136 C -158 -268 -118 -384 0 -415 C 118 -384 158 -268 162 -136 C 118 -116 58 -108 0 -108 C -58 -108 -118 -116 -162 -136 Z"
            fill={`url(#rabumCapeL-${uid})`}
            stroke={INK}
            strokeWidth={7}
          />
          <path d="M 0 -415 C 118 -384 158 -268 162 -136 C 118 -116 58 -108 0 -108 Z" fill={`url(#rabumCapeR-${uid})`} opacity={0.85} />
          <path d="M -112 -138 C -106 -248 -78 -338 0 -362 C 78 -338 106 -248 112 -138 Z" fill="#05070B" />
          <path d="M -144 -165 C -136 -275 -94 -372 -8 -406" fill="none" stroke="#C084FC" strokeWidth={4.5} opacity={0.85} />

          <path d="M -112 -132 Q 0 -86 112 -132" fill="none" stroke="#F59E0B" strokeWidth={7} strokeDasharray="14 6" />
          <circle cx={-122} cy={-132} r={24} fill={`url(#goldClasp-${uid})`} stroke={INK} strokeWidth={4.5} />
          <circle cx={-122} cy={-132} r={9} fill="#10B981" stroke={INK} strokeWidth={2.5} />
          <circle cx={122} cy={-132} r={24} fill={`url(#goldClasp-${uid})`} stroke={INK} strokeWidth={4.5} />
          <circle cx={122} cy={-132} r={9} fill="#10B981" stroke={INK} strokeWidth={2.5} />

          <g transform="translate(0, -242)">
            <CelDoomFaceplate scale={1.18} eyeColor="#10B981" glowColor="#A7F3D0" />
          </g>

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
 * 12. IvoryKingsMonolithRig: Three colossal faceted white-violet monoliths with glowing
 * crystalline internal cores + descending god-rays, funneling fractal violet lightning
 * into a cel-shaded kneeling Owen Reece (Molecule Man).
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

      <g transform="translate(960, 880) scale(1.24)">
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

        <path
          d="M -84 -112 L -52 -84 L -68 -44 L -28 -18 M 84 -112 L 52 -84 L 68 -44 L 28 -18"
          fill="none"
          stroke={s > 0.1 ? '#34D399' : '#C084FC'}
          strokeWidth={3.5}
          opacity={0.9}
        />

        <path d="M -80 -118 L -144 -184 L -116 -208 L -54 -146 Z" fill={`url(#owenCoat-${uid})`} stroke={INK} strokeWidth={5} />
        <path d="M -144 -184 L -158 -222 L -126 -228 L -116 -208 Z" fill={`url(#owenSkin-${uid})`} stroke={INK} strokeWidth={4} />
        <circle cx={-136} cy={-218} r={22} fill="#C084FC" opacity={0.75} />

        <path d="M 80 -118 L 144 -184 L 116 -208 L 54 -146 Z" fill="#0F261D" stroke={INK} strokeWidth={5} />
        <path d="M 144 -184 L 158 -222 L 126 -228 L 116 -208 Z" fill="#9A6648" stroke={INK} strokeWidth={4} />
        <circle cx={136} cy={-218} r={22} fill="#C084FC" opacity={0.75} />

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
 * stained-glass mullions, volumetric god-rays, God Emperor Doom seated imperiously,
 * and Sheriff Strange framed in 3/4 over-the-shoulder crimson Cloak of Levitation.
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
          <polygon points={`${wx - 62},220 ${wx + 62},220 ${wx + 240},1080 ${wx - 120},1080`} fill={`url(#emeraldRay-${uid})`} opacity={rayPulse} />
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
        <path d="M 12 -228 C 118 -200 188 -122 224 92 L 128 112 L -18 98 Z" fill={`url(#whiteCapeR-${uid})`} opacity={0.78} />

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

      {strangePresent && (
        <g transform="translate(460, 895)">
          <ellipse cx={0} cy={145} rx={170} ry={22} fill="rgba(0,0,0,0.36)" />
          <path
            d="M -112 195 L -88 -25 C -76 -75 -42 -96 0 -98 L 96 -74 L 136 195 Z"
            fill="#1E3A8A"
            stroke={INK}
            strokeWidth={6}
          />
          <polygon points="36,-86 96,-74 136,195 44,195" fill="#0F172A" opacity={0.76} />
          <path
            d="M -134 195 L -126 -38 L -144 -158 C -98 -134 -64 -114 -36 -136 L -8 -102 L 42 -118 L 76 -166 C 102 -136 122 -72 104 -26 L 82 195 Z"
            fill={`url(#strangeCloak-${uid})`}
            stroke={INK}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          <path d="M -86 185 C -74 62 -56 -22 -24 -102 M -22 188 C -16 74 0 -10 18 -86" fill="none" stroke="#450A0A" strokeWidth={5} />
          <path d="M -144 -158 C -98 -134 -64 -114 -36 -136 M 42 -118 L 76 -166" fill="none" stroke="#FACC15" strokeWidth={5.5} />

          <g transform="translate(6, -150)">
            <path
              d="M -22 18 L 28 -44 L 46 -28 L 54 -6 L 44 10 L 42 28 C 28 48 6 52 -16 42 Z"
              fill="#D4A383"
              stroke={INK}
              strokeWidth={4.5}
            />
            <path d="M 38 14 L 44 26 L 26 42 L 16 32 Z" fill="#0F172A" />
            <path
              d="M -42 18 C -48 -32 -28 -68 12 -68 C 44 -66 54 -40 46 -18 C 34 -24 20 -26 6 -18 C -2 4 -12 22 -24 28 Z"
              fill="#0F172A"
              stroke={INK}
              strokeWidth={4.5}
            />
            <path d="M -32 -12 C -20 -36 -6 -48 12 -48" fill="none" stroke="#E2E8F0" strokeWidth={5} strokeLinecap="round" />
            <path d="M 16 -46 C 28 -46 38 -36 42 -22" fill="none" stroke="#CBD5E1" strokeWidth={4} strokeLinecap="round" />
          </g>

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
 * alpine peaks, cel-shaded unmasked Victor von Doom on the castle balcony,
 * and sleek dark-slate 3-pillar MCU dossier monoliths.
 */
export const EpilogueDawnAndPillars: React.FC<{
  mode?: 'dawn' | 'victor_balcony' | 'pillars';
  revealProgress?: number;
}> = ({mode = 'dawn', revealProgress = 1}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const r = Math.max(0, Math.min(1, revealProgress));
  const rayBreath = 0.72 + Math.sin(frame * 0.04) * 0.14;
  const cloakWave = Math.sin(frame * 0.05) * 8;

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
        <linearGradient id={`victorCloak-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#166534" />
          <stop offset="55%" stopColor="#064E3B" />
          <stop offset="100%" stopColor="#022C22" />
        </linearGradient>
        <linearGradient id={`victorSteel-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#CBD5E1" />
          <stop offset="58%" stopColor="#475569" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <linearGradient id={`victorSkin-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F8D8C2" />
          <stop offset="62%" stopColor="#CC906D" />
          <stop offset="100%" stopColor="#7C4D34" />
        </linearGradient>
        <linearGradient id={`victorGold-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
      </defs>

      <rect width={1920} height={1080} fill={`url(#dawnSky-${uid})`} />
      <rect width={1920} height={1080} fill={`url(#dawnSun-${uid})`} opacity={rayBreath} />

      <polygon points="960,640 280,0 640,0" fill="#FEF3C7" opacity={0.12 * rayBreath} />
      <polygon points="960,640 820,0 1120,0" fill="#A7F3D0" opacity={0.14 * rayBreath} />
      <polygon points="960,640 1320,0 1680,0" fill="#FEF3C7" opacity={0.12 * rayBreath} />

      <polygon
        points="-40,860 240,610 520,760 820,565 1120,755 1420,590 1710,745 1960,625 1960,1080 -40,1080"
        fill="#070B12"
        stroke="#34D399"
        strokeWidth={2.5}
      />

      {mode === 'victor_balcony' && (
        <g>
          {/* Cel-Shaded Unmasked Victor von Doom Profile on Castle Balcony */}
          <g transform="translate(960, 845)">
            {/* Flowing Dark-Green Latverian Cloak Behind Shoulders */}
            <path
              d={`M -165 65 C -145 -85 -98 -172 -42 -192 L 56 -188 C 118 -164 166 -78 ${188 + cloakWave} 65 Z`}
              fill={`url(#victorCloak-${uid})`}
              stroke={INK}
              strokeWidth={6}
              strokeLinejoin="round"
            />
            <path
              d={`M 24 -188 C 98 -162 152 -78 ${178 + cloakWave} 65 L -18 65 Z`}
              fill="#022C22"
              opacity={0.78}
            />
            {/* Warm Golden Dawn Rim Light Along Cloak Ridge */}
            <path
              d="M -142 18 C -122 -96 -82 -162 -38 -188"
              fill="none"
              stroke="#FEF08A"
              strokeWidth={4}
              opacity={0.85}
            />

            {/* Brushed Steel Breastplate & Green Tunic Torso */}
            <path
              d="M -108 55 L -92 -128 C -74 -172 -38 -186 0 -186 C 46 -186 84 -168 102 -122 L 116 55 Z"
              fill={`url(#victorSteel-${uid})`}
              stroke={INK}
              strokeWidth={6}
            />
            <polygon points="-86,-120 96,-120 110,55 -96,55" fill={`url(#victorCloak-${uid})`} stroke={INK} strokeWidth={4.5} />
            <polygon points="8,-120 96,-120 110,55 8,55" fill="#032219" opacity={0.75} />

            {/* Steel Collar Rim & Ornate Gold Clasp Pins */}
            <path d="M -52 -168 Q 0 -130 56 -166" fill="none" stroke="#D97706" strokeWidth={6} />
            <circle cx={-56} cy={-166} r={16} fill={`url(#victorGold-${uid})`} stroke={INK} strokeWidth={4} />
            <circle cx={-56} cy={-166} r={6} fill="#10B981" stroke={INK} strokeWidth={2} />
            <circle cx={56} cy={-166} r={16} fill={`url(#victorGold-${uid})`} stroke={INK} strokeWidth={4} />
            <circle cx={56} cy={-166} r={6} fill="#10B981" stroke={INK} strokeWidth={2} />

            {/* Connected Shaded Neck Bridging Chin to Collar */}
            <path
              d="M -28 -164 L -26 -222 L 26 -222 L 34 -162 C 14 -146 -12 -146 -28 -164 Z"
              fill={`url(#victorSkin-${uid})`}
              stroke={INK}
              strokeWidth={5}
            />
            <path d="M 0 -220 L 26 -220 L 34 -162 L 4 -154 Z" fill="#7C4D34" opacity={0.55} />

            {/* Articulated Armored Forearms & Gauntlets Resting on Balcony Parapet */}
            <path
              d="M -112 -118 L -144 -28 L -78 -4 L -56 -48 L -88 -82 Z"
              fill={`url(#victorSteel-${uid})`}
              stroke={INK}
              strokeWidth={5.5}
              strokeLinejoin="round"
            />
            <path
              d="M 114 -116 L 146 -26 L 78 -4 L 58 -48 L 90 -82 Z"
              fill="#334155"
              stroke={INK}
              strokeWidth={5.5}
              strokeLinejoin="round"
            />

            {/* Unmasked 3/4 Victor Head Profile Facing Sunrise Left With Warm Light on Healed Cheek */}
            <g transform="translate(-4, -264)">
              <path
                d="M -46 -6 C -52 -46 -32 -78 10 -80 C 48 -82 68 -52 64 -10 C 60 30 38 62 4 64 C -28 66 -42 36 -46 -6 Z"
                fill={`url(#victorSkin-${uid})`}
                stroke={INK}
                strokeWidth={5.5}
                strokeLinejoin="round"
              />
              {/* 2-Tone Cel Shadow Plane on Back Cheek */}
              <path d="M 14 -78 C 48 -78 68 -50 64 -10 C 60 30 38 62 4 64 C 24 38 30 6 14 -78 Z" fill="#8C583E" opacity={0.55} />
              {/* Warm Dawn Light Catching Smooth Healed Cheek */}
              <path
                d="M -44 -4 C -40 28 -22 50 0 54 C -14 34 -20 12 -24 -12 Z"
                fill="#FEF08A"
                opacity={0.45}
              />
              <path
                d="M -45 -18 C -46 16 -34 42 -12 56"
                fill="none"
                stroke="#FDE68A"
                strokeWidth={3.5}
                strokeLinecap="round"
              />
              {/* Swept Dark Latverian Hair With Subtle Silver Temple Streak */}
              <path
                d="M -46 -26 C -52 -72 -18 -96 26 -92 C 62 -88 78 -54 70 -6 C 58 -24 44 -34 26 -24 C 18 -46 -8 -52 -24 -42 C -34 -36 -40 -28 -46 -26 Z"
                fill="#1E1B18"
                stroke={INK}
                strokeWidth={5}
              />
              <path d="M 22 -44 C 38 -44 52 -32 58 -14" fill="none" stroke="#CBD5E1" strokeWidth={4} strokeLinecap="round" />
              {/* Calm Determined Brows, Both Eyes & Quiet Expression Looking Out At Dawn */}
              <path d="M -38 -18 L -14 -14 M 0 -16 L 24 -20" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
              {/* Near Left Eye */}
              <polygon points="-35,-10 -15,-7 -18,-1 -32,-4" fill="#F8FAFC" stroke={INK} strokeWidth={1.8} />
              <circle cx={-26} cy={-6} r={2.6} fill="#0F172A" />
              {/* Far Right Eye Beneath Right Eyebrow */}
              <polygon points="2,-10 22,-13 20,-7 4,-4" fill="#E2E8F0" stroke={INK} strokeWidth={1.8} />
              <circle cx={11} cy={-9} r={2.6} fill="#0F172A" />
              <path d="M -22 -4 L -32 18 L -18 22 M -26 38 L 0 36" fill="none" stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
            </g>
          </g>

          {/* Sculpted Stone Castle Balcony Parapet & Gothic Balusters */}
          <rect x={0} y={840} width={1920} height={26} fill="#1E293B" stroke={INK} strokeWidth={4} />
          <line x1={0} y1={844} x2={1920} y2={844} stroke="#FDE68A" strokeWidth={3} opacity={0.78} />
          <rect x={0} y={866} width={1920} height={214} fill="#0F172A" stroke={INK} strokeWidth={4} />
          {Array.from({length: 13}).map((_, bi) => {
            const bx = 90 + bi * 145;
            return (
              <g key={bi}>
                <rect x={bx - 18} y={874} width={36} height={154} rx={6} fill="#1E293B" stroke={INK} strokeWidth={3.5} />
                <line x1={bx - 8} y1={882} x2={bx - 8} y2={1018} stroke="#64748B" strokeWidth={2.5} opacity={0.5} />
              </g>
            );
          })}
          <rect x={0} y={1028} width={1920} height={52} fill="#090D16" stroke={INK} strokeWidth={4} />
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
