import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export type ActThemeId =
  | 'cold_open'
  | 'incursion_red'
  | 'namor_amber'
  | 'rabum_emerald'
  | 'freeze_vote'
  | 'liferaft_collapse'
  | 'ivory_void'
  | 'battleworld_white'
  | 'rebellion_orange'
  | 'epilogue_dawn';

export interface ActTheme {
  bgTop: string;
  bgBottom: string;
  rimLight: string;
  accent: string;
  particleColor: string;
  spotlightOpacity: number;
  vignetteOpacity: number;
}

export const ACT_THEMES: Record<ActThemeId, ActTheme> = {
  cold_open: {
    bgTop: '#16090D',
    bgBottom: '#07090E',
    rimLight: '#FF3B4E',
    accent: '#E63946',
    particleColor: '#FFD6D6',
    spotlightOpacity: 0.24,
    vignetteOpacity: 0.72,
  },
  incursion_red: {
    bgTop: '#2B0C12',
    bgBottom: '#0C0A10',
    rimLight: '#FF5252',
    accent: '#FF4444',
    particleColor: '#FF8A80',
    spotlightOpacity: 0.26,
    vignetteOpacity: 0.68,
  },
  namor_amber: {
    bgTop: '#24170B',
    bgBottom: '#0A0B0F',
    rimLight: '#FF9E3D',
    accent: '#F59E0B',
    particleColor: '#FDE68A',
    spotlightOpacity: 0.25,
    vignetteOpacity: 0.7,
  },
  rabum_emerald: {
    bgTop: '#081F1A',
    bgBottom: '#060A0E',
    rimLight: '#22C55E',
    accent: '#10B981',
    particleColor: '#6EE7B7',
    spotlightOpacity: 0.28,
    vignetteOpacity: 0.7,
  },
  freeze_vote: {
    bgTop: '#0E1726',
    bgBottom: '#050810',
    rimLight: '#38BDF8',
    accent: '#FACC15',
    particleColor: '#BAE6FD',
    spotlightOpacity: 0.22,
    vignetteOpacity: 0.74,
  },
  liferaft_collapse: {
    bgTop: '#1A1E2E',
    bgBottom: '#070A12',
    rimLight: '#60A5FA',
    accent: '#EF4444',
    particleColor: '#E2E8F0',
    spotlightOpacity: 0.3,
    vignetteOpacity: 0.66,
  },
  ivory_void: {
    bgTop: '#EAECEF',
    bgBottom: '#CBD2DB',
    rimLight: '#A855F7',
    accent: '#7C3AED',
    particleColor: '#6D28D9',
    spotlightOpacity: 0.14,
    vignetteOpacity: 0.32,
  },
  battleworld_white: {
    bgTop: '#E5E7EB',
    bgBottom: '#B8C1CC',
    rimLight: '#10B981',
    accent: '#059669',
    particleColor: '#FFFFFF',
    spotlightOpacity: 0.22,
    vignetteOpacity: 0.38,
  },
  rebellion_orange: {
    bgTop: '#2A1109',
    bgBottom: '#0D0812',
    rimLight: '#FB923C',
    accent: '#F97316',
    particleColor: '#FDBA74',
    spotlightOpacity: 0.28,
    vignetteOpacity: 0.72,
  },
  epilogue_dawn: {
    bgTop: '#111E28',
    bgBottom: '#070B11',
    rimLight: '#34D399',
    accent: '#10B981',
    particleColor: '#A7F3D0',
    spotlightOpacity: 0.24,
    vignetteOpacity: 0.65,
  },
};

export const Stage25DPro: React.FC<{
  themeId: ActThemeId;
  durationInFrames: number;
  fadeInFrames?: number;
  panX?: [number, number];
  zoom?: [number, number];
  backdrop?: React.ReactNode;
  midground?: React.ReactNode;
  characters?: React.ReactNode;
  foreground?: React.ReactNode;
  hud?: React.ReactNode;
  particleCount?: number;
}> = ({
  themeId,
  durationInFrames,
  fadeInFrames = 0,
  panX = [-18, 18],
  zoom = [1.0, 1.055],
  backdrop,
  midground,
  characters,
  foreground,
  hud,
  particleCount = 26,
}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const theme = ACT_THEMES[themeId];
  const progress = Math.min(1, frame / Math.max(1, durationInFrames));

  const camX = interpolate(progress, [0, 1], panX);
  const camScale = interpolate(progress, [0, 1], zoom);
  const microBobY = Math.sin(frame * 0.045) * 2.2;
  const fadeIn =
    fadeInFrames > 0
      ? interpolate(frame, [0, fadeInFrames], [0, 1], {extrapolateRight: 'clamp'})
      : 1;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${theme.bgTop} 0%, ${theme.bgBottom} 100%)`,
        opacity: fadeIn,
        overflow: 'hidden',
      }}
    >
      {/* Layer 0: Atmospheric Backdrop (0.45x Parallax) */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${camX * 0.45}px, ${microBobY * 0.4}px, 0) scale(${1 + (camScale - 1) * 0.55})`,
        }}
      >
        {backdrop}
      </AbsoluteFill>

      {/* Layer 1: Architectural / Symbolic Midground (0.75x Parallax) */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${camX * 0.75}px, ${microBobY * 0.7}px, 0) scale(${1 + (camScale - 1) * 0.8})`,
        }}
      >
        {midground}
      </AbsoluteFill>

      {/* Layer 2: Grounded Articulated Characters (1.0x Parallax) */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${camX}px, ${microBobY}px, 0) scale(${camScale})`,
        }}
      >
        {characters}
      </AbsoluteFill>

      {/* Layer 3: Fast Foreground VFX & Depth Particles (1.30x Parallax) */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          transform: `translate3d(${camX * 1.3}px, ${microBobY * 1.25}px, 0) scale(${1 + (camScale - 1) * 1.25})`,
        }}
      >
        {foreground}
        <svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
          {Array.from({length: particleCount}).map((_, i) => {
            const seed = i * 137.5;
            const baseX = (seed * 19.3) % width;
            const baseY = (seed * 31.7) % height;
            const y = (baseY - frame * (0.45 + (i % 5) * 0.22) + height * 4) % height;
            const x = baseX + Math.sin(frame * 0.03 + i) * 18;
            const r = 1.4 + (i % 4) * 1.1;
            const opacity = 0.16 + ((i % 5) * 0.09);
            return <circle key={i} cx={x} cy={y} r={r} fill={theme.particleColor} opacity={opacity} />;
          })}
        </svg>
      </AbsoluteFill>

      {/* Atmospheric Top Spotlight & Edge Vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background: `radial-gradient(ellipse 80% 42% at 50% 8%, ${theme.rimLight}${Math.round(theme.spotlightOpacity * 255)
            .toString(16)
            .padStart(2, '0')} 0%, transparent 72%), radial-gradient(ellipse 84% 68% at 50% 50%, transparent 48%, rgba(5, 7, 11, ${theme.vignetteOpacity}) 100%)`,
        }}
      />

      {/* Safe-Zone Documentary HUD Layer */}
      <AbsoluteFill style={{pointerEvents: 'none'}}>{hud}</AbsoluteFill>
    </AbsoluteFill>
  );
};

export const EditorialBadgeHTML: React.FC<{
  kicker?: string;
  label: string;
  accent?: string;
  x?: number;
  y?: number;
}> = ({kicker, label, accent = '#10B981', x = 72, y = 140}) => {
  const frame = useCurrentFrame();
  const safeY = Math.max(132, y);
  const slideX = interpolate(frame, [0, 14], [-28, 0], {extrapolateRight: 'clamp'});
  const opacity = interpolate(frame, [0, 12], [0, 1], {extrapolateRight: 'clamp'});
  const labelFontSize = label.length > 32 ? 20 : 24;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: safeY,
        width: 'fit-content',
        maxWidth: 780,
        padding: '12px 26px 12px 20px',
        background: 'rgba(11, 15, 22, 0.86)',
        borderLeft: `5px solid ${accent}`,
        borderTop: '1px solid rgba(255,255,255,0.12)',
        borderRight: '1px solid rgba(255,255,255,0.08)',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
        transform: `translateX(${slideX}px)`,
        opacity,
        fontFamily: 'Inter, Segoe UI, system-ui, sans-serif',
      }}
    >
      {kicker ? (
        <div
          style={{
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: accent,
            marginBottom: 4,
          }}
        >
          {kicker}
        </div>
      ) : null}
      <div
        style={{
          fontSize: labelFontSize,
          fontWeight: 900,
          letterSpacing: '0.06em',
          lineHeight: 1.18,
          textTransform: 'uppercase',
          color: '#F8FAFC',
          whiteSpace: 'normal',
          overflowWrap: 'break-word',
        }}
      >
        {label}
      </div>
    </div>
  );
};

export const EightHourClockHUD: React.FC<{
  timeText: string;
  sublabel?: string;
  accent?: string;
  slotIndex?: number;
  pulseTime?: boolean;
}> = ({timeText, sublabel = 'INCURSION WINDOW', accent = '#EF4444', slotIndex = 0, pulseTime = false}) => {
  const frame = useCurrentFrame();
  const pulse = 0.72 + Math.sin(frame * 0.2) * 0.28;
  const safeTop = Math.max(132, 140 + slotIndex * 88);
  const timeOpacity = pulseTime ? 0.8 + Math.sin(frame * 0.26) * 0.2 : 1;
  const timeScale = pulseTime ? 1 + Math.sin(frame * 0.26) * 0.025 : 1;

  return (
    <div
      style={{
        position: 'absolute',
        right: 72,
        top: safeTop,
        width: 'fit-content',
        padding: '12px 22px',
        background: 'rgba(11, 15, 22, 0.88)',
        border: `1.5px solid ${accent}`,
        boxShadow: `0 0 24px ${accent}44`,
        textAlign: 'right',
        fontFamily: 'JetBrains Mono, Consolas, monospace',
      }}
    >
      <div style={{fontSize: 12, fontWeight: 700, letterSpacing: '0.18em', color: accent, opacity: pulse}}>
        ● {sublabel}
      </div>
      <div
        style={{
          fontSize: 30,
          fontWeight: 900,
          letterSpacing: '0.08em',
          color: '#F8FAFC',
          marginTop: 2,
          opacity: timeOpacity,
          transform: `scale(${timeScale.toFixed(4)})`,
          transformOrigin: 'right center',
          textShadow: pulseTime ? `0 0 16px ${accent}88` : undefined,
        }}
      >
        {timeText}
      </div>
    </div>
  );
};
