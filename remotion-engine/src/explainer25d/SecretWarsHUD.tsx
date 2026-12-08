import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';

export type UniverseCountValue = '∞' | '22' | '2' | '0' | '1' | number;

/**
 * 1. Compact Top-Right Documentary Universe Counter (HTML/CSS fit-content, pinned >= y=132).
 */
export const UniverseCounterHUD: React.FC<{
  count: UniverseCountValue;
  accent?: string;
  y?: number;
  slotIndex?: number;
}> = ({count, accent = '#EF4444', y = 140, slotIndex = 0}) => {
  const frame = useCurrentFrame();
  const safeY = Math.max(132, y + slotIndex * 88);
  const pulse = 0.78 + Math.sin(frame * 0.18) * 0.22;

  return (
    <div
      style={{
        position: 'absolute',
        right: 72,
        top: safeY,
        width: 'fit-content',
        padding: '12px 24px',
        background: 'rgba(11, 15, 22, 0.88)',
        border: `1.5px solid ${accent}`,
        boxShadow: `0 10px 28px rgba(0,0,0,0.48), 0 0 22px ${accent}33`,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        fontFamily: 'JetBrains Mono, Consolas, monospace',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          fontSize: 13,
          fontWeight: 800,
          letterSpacing: '0.16em',
          color: '#CBD5E1',
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
        }}
      >
        UNIVERSES REMAINING
      </div>
      <div
        style={{
          fontSize: 32,
          fontWeight: 900,
          color: accent,
          opacity: pulse,
          whiteSpace: 'nowrap',
        }}
      >
        {String(count)}
      </div>
    </div>
  );
};

/**
 * 2. Act 4 Mid-Video Literal Pause & Freeze-Vote Overlay.
 */
export const FreezeVoteOverlay: React.FC<{
  durationInFrames?: number;
}> = ({durationInFrames = 240}) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 14], [0, 1], {extrapolateRight: 'clamp'});
  const sweep = (frame / Math.max(1, durationInFrames)) * 100;
  const leftActive = Math.floor(frame / 45) % 2 === 0;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'rgba(6, 10, 18, 0.62)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: enter,
        pointerEvents: 'none',
        fontFamily: 'Inter, Segoe UI, system-ui, sans-serif',
      }}
    >
      {/* Glowing Central Pause Emblem */}
      <div
        style={{
          width: 96,
          height: 96,
          borderRadius: 48,
          background: 'rgba(15, 23, 42, 0.92)',
          border: '3px solid #38BDF8',
          boxShadow: '0 0 36px rgba(56, 189, 248, 0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          marginBottom: 42,
        }}
      >
        <div style={{width: 12, height: 38, borderRadius: 3, background: '#F8FAFC'}} />
        <div style={{width: 12, height: 38, borderRadius: 3, background: '#F8FAFC'}} />
      </div>

      {/* Balanced Choice Cards */}
      <div
        style={{
          display: 'flex',
          alignItems: 'stretch',
          justifyContent: 'center',
          gap: 56,
          padding: '0 96px',
        }}
      >
        <div
          style={{
            width: 'fit-content',
            minWidth: 440,
            padding: '28px 36px',
            background: 'rgba(13, 18, 28, 0.92)',
            border: `2px solid ${leftActive ? '#38BDF8' : 'rgba(255,255,255,0.16)'}`,
            boxShadow: leftActive ? '0 0 32px rgba(56, 189, 248, 0.35)' : '0 14px 30px rgba(0,0,0,0.5)',
            transform: `scale(${leftActive ? 1.03 : 0.99})`,
          }}
        >
          <div
            style={{
              fontFamily: 'JetBrains Mono, Consolas, monospace',
              fontSize: 14,
              fontWeight: 800,
              letterSpacing: '0.18em',
              color: '#38BDF8',
              marginBottom: 8,
            }}
          >
            OPTION A // THE ILLUMINATI LINE
          </div>
          <div style={{fontSize: 30, fontWeight: 900, color: '#F8FAFC', whiteSpace: 'nowrap'}}>
            STAY A HERO
          </div>
          <div style={{fontSize: 18, fontWeight: 700, color: '#94A3B8', marginTop: 6, whiteSpace: 'nowrap'}}>
            LET EVERYTHING BURN
          </div>
        </div>

        <div
          style={{
            width: 'fit-content',
            minWidth: 440,
            padding: '28px 36px',
            background: 'rgba(18, 12, 16, 0.92)',
            border: `2px solid ${!leftActive ? '#FACC15' : 'rgba(255,255,255,0.16)'}`,
            boxShadow: !leftActive ? '0 0 32px rgba(250, 204, 21, 0.35)' : '0 14px 30px rgba(0,0,0,0.5)',
            transform: `scale(${!leftActive ? 1.03 : 0.99})`,
          }}
        >
          <div
            style={{
              fontFamily: 'JetBrains Mono, Consolas, monospace',
              fontSize: 14,
              fontWeight: 800,
              letterSpacing: '0.18em',
              color: '#FACC15',
              marginBottom: 8,
            }}
          >
            OPTION B // THE NAMOR & DOOM LINE
          </div>
          <div style={{fontSize: 30, fontWeight: 900, color: '#F8FAFC', whiteSpace: 'nowrap'}}>
            BECOME THE MONSTER
          </div>
          <div style={{fontSize: 18, fontWeight: 700, color: '#CBD5E1', marginTop: 6, whiteSpace: 'nowrap'}}>
            SAVE WHAT&apos;S LEFT
          </div>
        </div>
      </div>

      {/* Animated Sweep Indicator */}
      <div
        style={{
          width: 360,
          height: 4,
          background: 'rgba(255,255,255,0.14)',
          marginTop: 34,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${Math.min(100, sweep)}%`,
            height: '100%',
            background: 'linear-gradient(90deg, #38BDF8 0%, #FACC15 100%)',
          }}
        />
      </div>
    </div>
  );
};

/**
 * 3. Subtle Bottom-Left Documentary Like CTA Pill (animates smoothly over 120 frames / 4s).
 */
export const LikeCTAPill: React.FC<{
  durationInFrames?: number;
  label?: string;
}> = ({durationInFrames = 120, label = 'ENJOYING THE BREAKDOWN? TAP LIKE'}) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 14], [0, 1], {extrapolateRight: 'clamp'});
  const fadeOut = interpolate(frame, [durationInFrames - 18, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const slideY = interpolate(frame, [0, 16], [24, 0], {extrapolateRight: 'clamp'});
  const opacity = Math.min(fadeIn, fadeOut);
  if (opacity <= 0.01) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 72,
        bottom: 64,
        width: 'fit-content',
        padding: '12px 22px',
        background: 'rgba(11, 15, 22, 0.88)',
        borderLeft: '4px solid #38BDF8',
        borderTop: '1px solid rgba(255,255,255,0.14)',
        borderRight: '1px solid rgba(255,255,255,0.1)',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 10px 26px rgba(0,0,0,0.45)',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        opacity,
        transform: `translateY(${slideY}px)`,
        fontFamily: 'Inter, Segoe UI, system-ui, sans-serif',
        pointerEvents: 'none',
      }}
    >
      <svg width={20} height={20} viewBox="0 0 24 24" fill="none">
        <path
          d="M7 10V21H3V10H7ZM10 21H18.2C19.1 21 19.9 20.4 20.1 19.5L21.9 12.5C22.2 11.3 21.3 10 20 10H14L14.9 5.5C15.1 4.6 14.5 3.7 13.6 3.5L12.5 3.2L7.7 9.6C7.3 10.1 7 10.7 7 11.4V21H10Z"
          fill="#38BDF8"
        />
      </svg>
      <span
        style={{
          fontSize: 15,
          fontWeight: 800,
          letterSpacing: '0.1em',
          color: '#F8FAFC',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </span>
    </div>
  );
};

/**
 * 4. Clean 4.0-Second Matte YouTube End Screen (1920x1080) with two safe end-screen anchors,
 * center breathing room, and zero branding watermarks.
 */
export const WatchNextEndScreen: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [0, 16], [0, 1], {extrapolateRight: 'clamp'});
  const glow = 0.68 + Math.sin(frame * 0.14) * 0.28;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'radial-gradient(ellipse at 50% 45%, rgba(16, 185, 129, 0.12) 0%, rgba(7, 11, 17, 0.96) 72%)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '0 130px',
        opacity: fade,
        fontFamily: 'Inter, Segoe UI, system-ui, sans-serif',
      }}
    >
      <div
        style={{
          textAlign: 'center',
          fontFamily: 'JetBrains Mono, Consolas, monospace',
          fontSize: 16,
          fontWeight: 800,
          letterSpacing: '0.28em',
          color: '#34D399',
          marginBottom: 42,
        }}
      >
        CONTINUE THE SAGA
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 120,
        }}
      >
        {/* Left 16:9 YouTube End-Screen Card Frame */}
        <div
          style={{
            width: 600,
            height: 338,
            borderRadius: 14,
            background: 'rgba(13, 19, 28, 0.9)',
            border: '3px solid #10B981',
            boxShadow: `0 0 34px rgba(16, 185, 129, ${0.25 * glow})`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            padding: 24,
          }}
        >
          <div
            style={{
              fontFamily: 'JetBrains Mono, Consolas, monospace',
              fontSize: 14,
              fontWeight: 800,
              letterSpacing: '0.2em',
              color: '#34D399',
            }}
          >
            UP NEXT // EPISODE 01
          </div>
          <div
            style={{
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: '0.04em',
              color: '#F8FAFC',
              textAlign: 'center',
            }}
          >
            WATCH NEXT: DOOM&apos;S MCU HEIST
          </div>
        </div>

        {/* Right Clean Circular / Card Subscribe Anchor */}
        <div
          style={{
            width: 600,
            height: 338,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 18,
          }}
        >
          <div
            style={{
              width: 210,
              height: 210,
              borderRadius: 105,
              background: 'rgba(13, 19, 28, 0.9)',
              border: '3px solid #38BDF8',
              boxShadow: `0 0 34px rgba(56, 189, 248, ${0.25 * glow})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                fontFamily: 'JetBrains Mono, Consolas, monospace',
                fontSize: 18,
                fontWeight: 800,
                letterSpacing: '0.18em',
                color: '#38BDF8',
              }}
            >
              SUBSCRIBE
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
