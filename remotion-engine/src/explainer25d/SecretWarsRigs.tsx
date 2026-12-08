import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';

const INK = '#0D1015';

export interface SecretWarsRigBaseProps {
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
  rimColor?: string;
}

export type GodEmperorDoomMode = 'throne_sit' | 'command' | 'standing' | 'power_drain';
export type RabumAlalMode = 'scan_shard' | 'stride' | 'detonate_bomb';
export type BlackPantherMode = 'look_up' | 'trigger_hesitate' | 'gauntlet_combat';
export type NamorMode = 'detonator' | 'trident';
export type ReedRichardsMode = 'briefing' | 'desperate_reach' | 'mortal_brawl' | 'rebuilder';
export type MoleculeManMode = 'fractured_mind' | 'lightning_rod' | 'cellar_battery' | 'burger_moment';
export type SheriffStrangeMode = 'loyal' | 'teleport_betrayal' | 'ash_dissolve';

const STONES_6 = ['#3B82F6', '#A855F7', '#EF4444', '#F59E0B', '#10B981', '#FACC15'];

/**
 * 1. God Emperor Doom: Blinding alabaster white cloak, gold clasps, silver riveted iron mask,
 * glowing emerald eyes, grounded armored boots, and optional white-to-green power drain.
 */
export const GodEmperorDoomRig25D: React.FC<
  SecretWarsRigBaseProps & {
    mode?: GodEmperorDoomMode;
    drainProgress?: number;
  }
> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  rimColor = '#A7F3D0',
  mode = 'standing',
  drainProgress = 0.65,
}) => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame * 0.08) * 3.5;
  const capeSway = Math.sin(frame * 0.065) * 14;
  const eyePulse = 0.8 + Math.sin(frame * 0.18) * 0.2;
  const isDrain = mode === 'power_drain';
  const drain = isDrain ? Math.max(0, Math.min(1, drainProgress)) : 0;

  const cloakFill = isDrain && drain > 0.55 ? '#144530' : '#F1F5F9';
  const cloakShade = isDrain && drain > 0.55 ? '#0B2219' : '#CBD5E1';
  const tunicFill = isDrain && drain > 0.55 ? '#165339' : '#E2E8F0';
  const plateFill = isDrain && drain > 0.55 ? '#475569' : '#F8FAFC';
  const plateShade = isDrain && drain > 0.55 ? '#334155' : '#CBD5E1';

  return (
    <g transform={`translate(${x}, ${y + breathe}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* Ground Contact Shadow */}
      {mode !== 'throne_sit' && <ellipse cx={0} cy={236} rx={92} ry={18} fill="rgba(0,0,0,0.45)" />}

      {/* Flowing Full-Length Cloak */}
      <path
        d={`M -78 -140 C -118 -20 ${-148 - capeSway} 124 ${-134 - capeSway * 1.1} 224 L ${134 + capeSway * 0.6} 224 C ${146 + capeSway * 0.5} 122 114 -20 78 -140 Z`}
        fill={cloakFill}
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <path
        d={`M -66 -124 C -96 -28 ${-116 - capeSway * 0.8} 96 ${-104 - capeSway} 214 L -56 214 C -68 102 -54 -14 -38 -116 Z`}
        fill={cloakShade}
        opacity={0.75}
      />
      {/* Directional Rim Light Along Left Cloak Edge */}
      <path
        d={`M -74 -132 C -112 -18 ${-140 - capeSway} 122 ${-128 - capeSway} 214`}
        fill="none"
        stroke={rimColor}
        strokeWidth={4}
        opacity={0.65}
      />

      {/* Grounded Armored Legs & Boots */}
      {mode === 'throne_sit' ? (
        <g>
          <path d="M -56 58 L -84 140 L -72 224 L -30 224 L -26 140 L -14 58 Z" fill={plateFill} stroke={INK} strokeWidth={5.5} />
          <path d="M 56 58 L 84 140 L 72 224 L 30 224 L 26 140 L 14 58 Z" fill={plateShade} stroke={INK} strokeWidth={5.5} />
          <rect x={-78} y={204} width={54} height={26} rx={8} fill="#334155" stroke={INK} strokeWidth={5} />
          <rect x={24} y={204} width={54} height={26} rx={8} fill="#1E293B" stroke={INK} strokeWidth={5} />
        </g>
      ) : (
        <g>
          <path d="M -52 54 L -16 54 L -22 152 L -60 152 Z" fill={plateShade} stroke={INK} strokeWidth={5} />
          <path d="M 16 54 L 52 54 L 60 152 L 22 152 Z" fill={plateFill} stroke={INK} strokeWidth={5} />
          <path d="M -62 146 L -20 146 L -18 220 L -68 220 Z" fill="#475569" stroke={INK} strokeWidth={5} />
          <path d="M 20 146 L 62 146 L 68 220 L 18 220 Z" fill="#64748B" stroke={INK} strokeWidth={5} />
          <path d="M -72 214 L -16 214 L -14 234 L -76 234 Z" fill="#1E293B" stroke={INK} strokeWidth={5} />
          <path d="M 16 214 L 72 214 L 76 234 L 14 234 Z" fill="#334155" stroke={INK} strokeWidth={5} />
        </g>
      )}

      {/* Armored Torso, White Tabard & Gold Belt */}
      <path d="M -78 -122 L 78 -122 L 60 44 L -60 44 Z" fill={plateFill} stroke={INK} strokeWidth={6} />
      <path d="M -68 -116 L 14 -116 L 6 38 L -52 38 Z" fill={plateShade} opacity={0.4} />
      <path d="M -46 -114 L 46 -114 L 58 118 L -58 118 Z" fill={tunicFill} stroke={INK} strokeWidth={5} />
      <path d="M 0 -108 L 0 112" stroke={cloakShade} strokeWidth={4} />
      {/* Sculpted Pauldrons */}
      <path d="M -92 -94 C -96 -128 -46 -134 -38 -98 L -62 -76 Z" fill={plateFill} stroke={INK} strokeWidth={5} />
      <path d="M 92 -94 C 96 -128 46 -134 38 -98 L 62 -76 Z" fill={plateShade} stroke={INK} strokeWidth={5} />
      {/* Gold Cloak Clasps & Belt */}
      <rect x={-58} y={28} width={116} height={20} rx={5} fill="#854D0E" stroke={INK} strokeWidth={4.5} />
      <rect x={-16} y={24} width={32} height={28} rx={5} fill="#EAB308" stroke={INK} strokeWidth={4.5} />
      <circle cx={-56} cy={-100} r={14} fill="#EAB308" stroke={INK} strokeWidth={4} />
      <circle cx={56} cy={-100} r={14} fill="#EAB308" stroke={INK} strokeWidth={4} />
      <path d="M -42 -98 Q 0 -78 42 -98" fill="none" stroke="#FACC15" strokeWidth={4.5} strokeDasharray="7 4" />

      {/* Articulated Arms & Gauntlets */}
      {mode === 'command' ? (
        <>
          <g transform="translate(-76, -100) rotate(126)">
            <path d="M -15 0 L 15 0 L 13 62 L -13 62 Z" fill={plateFill} stroke={INK} strokeWidth={5} />
            <g transform="translate(0, 58) rotate(14)">
              <path d="M -14 0 L 14 0 L 12 52 L -12 52 Z" fill={plateShade} stroke={INK} strokeWidth={5} />
              <ellipse cx={0} cy={58} rx={15} ry={13} fill="#CBD5E1" stroke={INK} strokeWidth={4} />
              <circle cx={0} cy={78} r={26 + Math.sin(frame * 0.24) * 5} fill="rgba(16,185,129,0.45)" />
            </g>
          </g>
          <g transform="translate(76, -100) rotate(-126)">
            <path d="M -15 0 L 15 0 L 13 62 L -13 62 Z" fill={plateFill} stroke={INK} strokeWidth={5} />
            <g transform="translate(0, 58) rotate(-14)">
              <path d="M -14 0 L 14 0 L 12 52 L -12 52 Z" fill={plateShade} stroke={INK} strokeWidth={5} />
              <ellipse cx={0} cy={58} rx={15} ry={13} fill="#CBD5E1" stroke={INK} strokeWidth={4} />
              <circle cx={0} cy={78} r={26 + Math.sin(frame * 0.24) * 5} fill="rgba(16,185,129,0.45)" />
            </g>
          </g>
        </>
      ) : (
        <>
          <g transform={`translate(-74, -100) rotate(${mode === 'throne_sit' ? 28 : 14})`}>
            <path d="M -15 0 L 15 0 L 13 58 L -13 58 Z" fill={plateFill} stroke={INK} strokeWidth={5} />
            <g transform={`translate(0, 54) rotate(${mode === 'throne_sit' ? -24 : -8})`}>
              <path d="M -14 0 L 14 0 L 12 50 L -12 50 Z" fill={plateShade} stroke={INK} strokeWidth={5} />
              <ellipse cx={0} cy={56} rx={14} ry={12} fill="#94A3B8" stroke={INK} strokeWidth={4} />
            </g>
          </g>
          <g transform={`translate(74, -100) rotate(${mode === 'throne_sit' ? -28 : -14})`}>
            <path d="M -15 0 L 15 0 L 13 58 L -13 58 Z" fill={plateShade} stroke={INK} strokeWidth={5} />
            <g transform={`translate(0, 54) rotate(${mode === 'throne_sit' ? 24 : 8})`}>
              <path d="M -14 0 L 14 0 L 12 50 L -12 50 Z" fill="#94A3B8" stroke={INK} strokeWidth={5} />
              <ellipse cx={0} cy={56} rx={14} ry={12} fill="#64748B" stroke={INK} strokeWidth={4} />
            </g>
          </g>
        </>
      )}

      {/* Shaded Neck Bridging Jaw/Mask to Collar */}
      <path d="M -22 -142 L 22 -142 L 28 -114 L -28 -114 Z" fill="#475569" stroke={INK} strokeWidth={4.5} />

      {/* Alabaster Hood & Riveted Iron Mask */}
      <g transform="translate(0, -168)">
        <path
          d="M -62 46 C -68 -24 -50 -76 0 -82 C 50 -76 68 -24 62 46 Z"
          fill={cloakFill}
          stroke={INK}
          strokeWidth={5.5}
        />
        <path d="M -46 38 C -50 -18 -34 -62 0 -68 C 34 -62 50 -18 46 38 Z" fill="#091318" stroke={INK} strokeWidth={4} />
        <path
          d="M -36 -28 C -36 -58 36 -58 36 -28 L 32 18 L 16 40 L -16 40 L -32 18 Z"
          fill="#94A3B8"
          stroke={INK}
          strokeWidth={5}
        />
        <path d="M 0 -50 L 34 -26 L 30 16 L 14 38 L 0 40 Z" fill="#64748B" opacity={0.8} />
        {/* Brow Plate & Glowing Emerald Eyes */}
        <path d="M -34 -22 L 0 -15 L 34 -22 L 32 -32 L 0 -24 L -32 -32 Z" fill="#475569" stroke={INK} strokeWidth={3} />
        <ellipse cx={-14} cy={-10} rx={6.5} ry={2.8} fill="#10B981" opacity={eyePulse} />
        <ellipse cx={14} cy={-10} rx={6.5} ry={2.8} fill="#10B981" opacity={eyePulse} />
        {/* Mouth Grille & Rivets */}
        <rect x={-18} y={10} width={36} height={18} rx={4} fill="#334155" stroke={INK} strokeWidth={3.5} />
        {[-10, 0, 10].map((gx) => (
          <rect key={gx} x={gx - 2} y={13} width={4} height={12} fill="#0F172A" />
        ))}
        {[-26, 26].map((rx) => (
          <circle key={rx} cx={rx} cy={4} r={2.5} fill="#E2E8F0" />
        ))}
        {/* Scarred Victor Beneath Mask During Power Drain */}
        {isDrain && drain > 0.35 && (
          <g opacity={interpolate(drain, [0.35, 0.9], [0, 0.95], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}>
            <path
              d="M 6 -34 C 22 -28 32 -12 30 8 C 24 22 14 32 4 36"
              fill="none"
              stroke="#991B1B"
              strokeWidth={4}
              strokeLinecap="round"
            />
          </g>
        )}
      </g>

      {/* White Arcane Fire Stripping Upward in power_drain Mode */}
      {isDrain && drain > 0.05 && (
        <g opacity={Math.sin(Math.min(1, drain) * Math.PI * 0.9)}>
          {[-95, -52, -12, 28, 72, 108].map((fx, idx) => {
            const lift = ((frame * 3.8 + idx * 42) % 240);
            const fy = 120 - lift - drain * 120;
            return (
              <path
                key={idx}
                d={`M ${fx} ${fy + 38} Q ${fx - 12} ${fy + 16} ${fx} ${fy} Q ${fx + 14} ${fy + 18} ${fx + 6} ${fy + 38} Z`}
                fill="#FFFFFF"
                stroke="#A7F3D0"
                strokeWidth={2}
                opacity={1 - lift / 240}
              />
            );
          })}
        </g>
      )}
    </g>
  );
};

/**
 * 2. Rabum Alal Doom: Classic iron mask + blood-purple hood & cloak for the 25-year secret war.
 * Modes: 'scan_shard' | 'stride' | 'detonate_bomb' (fires emerald beam to exact world targetX/targetY).
 */
export const RabumAlalDoomRig25D: React.FC<
  SecretWarsRigBaseProps & {
    mode?: RabumAlalMode;
    targetX?: number;
    targetY?: number;
  }
> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  rimColor = '#34D399',
  mode = 'stride',
  targetX,
  targetY,
}) => {
  const frame = useCurrentFrame();
  const isStride = mode === 'stride';
  const walkCycle = frame * 0.14;
  const stepA = isStride ? Math.sin(walkCycle) : 0;
  const stepB = isStride ? Math.sin(walkCycle + Math.PI) : 0;
  const breathe = isStride ? Math.abs(Math.sin(walkCycle)) * -6 : Math.sin(frame * 0.08) * 3.5;
  const capeSway = Math.sin(frame * 0.08) * 14;

  const sx = flipX ? -scale : scale;
  const resolvedTargetX = targetX ?? x + (flipX ? -420 : 420);
  const resolvedTargetY = targetY ?? y - 40;
  const localTargetX = (resolvedTargetX - x) / sx;
  const localTargetY = (resolvedTargetY - (y + breathe)) / scale;

  const beamOriginX = mode === 'detonate_bomb' ? 116 : 96;
  const beamOriginY = mode === 'detonate_bomb' ? -64 : -48;
  const sparkPulse = 0.72 + Math.abs(Math.sin(frame * 0.65)) * 0.28;

  return (
    <g transform={`translate(${x}, ${y + breathe}) scale(${sx}, ${scale})`}>
      <ellipse cx={0} cy={236} rx={84} ry={16} fill="rgba(0,0,0,0.45)" />

      {/* Blood-Purple Full-Length Cloak */}
      <path
        d={`M -70 -138 C -112 -18 ${-144 - capeSway} 124 ${-128 - capeSway * 1.1} 222 L ${126 + capeSway * 0.5} 222 C ${138 + capeSway * 0.4} 122 104 -18 70 -138 Z`}
        fill="#4A1228"
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <path
        d={`M -62 -118 C -92 -24 ${-110 - capeSway * 0.8} 96 ${-96 - capeSway} 214 L -56 214 C -68 102 -54 -14 -36 -112 Z`}
        fill="#6D1B3B"
        opacity={0.7}
      />
      <path
        d={`M -68 -134 C -106 -16 ${-136 - capeSway} 122 ${-124 - capeSway} 214`}
        fill="none"
        stroke={rimColor}
        strokeWidth={3.5}
        opacity={0.55}
      />

      {/* Grounded Armored Legs & Boots */}
      <g transform={`translate(-22, 54) rotate(${stepB * 18})`}>
        <path d="M -18 0 L 18 0 L 14 90 L -14 90 Z" fill="#334155" stroke={INK} strokeWidth={5} />
        <g transform={`translate(0, 84) rotate(${Math.max(0, -stepB * 14)})`}>
          <path d="M -15 0 L 15 0 L 18 76 L -18 76 Z" fill="#475569" stroke={INK} strokeWidth={5} />
          <path d="M -18 64 L 28 64 L 32 84 L -20 84 Z" fill="#1E293B" stroke={INK} strokeWidth={5} />
        </g>
      </g>
      <g transform={`translate(22, 54) rotate(${stepA * 18})`}>
        <path d="M -18 0 L 18 0 L 14 90 L -14 90 Z" fill="#475569" stroke={INK} strokeWidth={5} />
        <g transform={`translate(0, 84) rotate(${Math.max(0, -stepA * 14)})`}>
          <path d="M -15 0 L 15 0 L 18 76 L -18 76 Z" fill="#64748B" stroke={INK} strokeWidth={5} />
          <path d="M -18 64 L 28 64 L 32 84 L -20 84 Z" fill="#1E293B" stroke={INK} strokeWidth={5} />
        </g>
      </g>

      {/* Armored Torso + Blood-Purple Tunic */}
      <path d="M -74 -120 L 74 -120 L 56 38 L -56 38 Z" fill="#475569" stroke={INK} strokeWidth={5.5} />
      <path d="M -46 -112 L 46 -112 L 58 106 L -58 106 Z" fill="#581630" stroke={INK} strokeWidth={5} />
      <path d="M -86 -94 C -90 -126 -44 -132 -36 -98 L -58 -78 Z" fill="#64748B" stroke={INK} strokeWidth={4.5} />
      <path d="M 86 -94 C 90 -126 44 -132 36 -98 L 58 -78 Z" fill="#475569" stroke={INK} strokeWidth={4.5} />
      <rect x={-54} y={24} width={108} height={18} rx={4} fill="#5C3D24" stroke={INK} strokeWidth={4} />
      <rect x={-14} y={20} width={28} height={26} rx={4} fill="#D9A73E" stroke={INK} strokeWidth={4} />
      <circle cx={-52} cy={-98} r={12} fill="#D9A73E" stroke={INK} strokeWidth={3.5} />
      <circle cx={52} cy={-98} r={12} fill="#D9A73E" stroke={INK} strokeWidth={3.5} />

      {/* Left Arm */}
      <g transform={`translate(-68, -100) rotate(${14 - stepA * 12})`}>
        <path d="M -14 0 L 14 0 L 12 56 L -12 56 Z" fill="#64748B" stroke={INK} strokeWidth={5} />
        <g transform="translate(0, 52) rotate(-10)">
          <path d="M -13 0 L 13 0 L 11 46 L -11 46 Z" fill="#475569" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={52} r={13} fill="#334155" stroke={INK} strokeWidth={4} />
        </g>
      </g>

      {/* Right Arm (Scanning Shard or Firing Emerald Energy Beam to Exact Target) */}
      {mode === 'detonate_bomb' ? (
        <g>
          <path d="M 62 -106 L 106 -76 L 94 -54 L 50 -84 Z" fill="#64748B" stroke={INK} strokeWidth={5} />
          <circle cx={112} cy={-64} r={15} fill="#475569" stroke={INK} strokeWidth={4.5} />
          <circle cx={beamOriginX} cy={beamOriginY} r={18 + Math.sin(frame * 0.4) * 4} fill="rgba(16,185,129,0.55)" />
          {/* Exact World-Space Emerald Beam */}
          <line
            x1={beamOriginX}
            y1={beamOriginY}
            x2={localTargetX}
            y2={localTargetY}
            stroke="rgba(16, 185, 129, 0.4)"
            strokeWidth={22}
            strokeLinecap="round"
          />
          <line
            x1={beamOriginX}
            y1={beamOriginY}
            x2={localTargetX}
            y2={localTargetY}
            stroke="#10B981"
            strokeWidth={9}
            strokeLinecap="round"
          />
          <line
            x1={beamOriginX}
            y1={beamOriginY}
            x2={localTargetX}
            y2={localTargetY}
            stroke="#ECFDF5"
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          {/* Impact Sparks at Exact Target Endpoint */}
          <g transform={`translate(${localTargetX}, ${localTargetY})`} opacity={sparkPulse}>
            <circle cx={0} cy={0} r={34} fill="rgba(52,211,153,0.45)" />
            <circle cx={0} cy={0} r={14} fill="#ECFDF5" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
              <line
                key={deg}
                x1={0}
                y1={0}
                x2={Math.cos(((deg + frame * 5) * Math.PI) / 180) * (36 + (idx % 3) * 14)}
                y2={Math.sin(((deg + frame * 5) * Math.PI) / 180) * (36 + (idx % 3) * 14)}
                stroke="#6EE7B7"
                strokeWidth={4}
                strokeLinecap="round"
              />
            ))}
          </g>
        </g>
      ) : mode === 'scan_shard' ? (
        <g>
          <g transform="translate(68, -98) rotate(-42)">
            <path d="M -14 0 L 14 0 L 12 56 L -12 56 Z" fill="#64748B" stroke={INK} strokeWidth={5} />
            <g transform="translate(0, 52) rotate(-52)">
              <path d="M -13 0 L 13 0 L 11 46 L -11 46 Z" fill="#475569" stroke={INK} strokeWidth={5} />
              <circle cx={0} cy={52} r={13} fill="#334155" stroke={INK} strokeWidth={4} />
            </g>
          </g>
          {/* Floating Glowing Reality Shard Held Above Palm */}
          <g transform={`translate(148, ${-74 + Math.sin(frame * 0.14) * 5}) rotate(${Math.sin(frame * 0.08) * 8})`}>
            <polygon points="0,-32 22,-8 12,28 -16,24 -24,-6" fill="#10B981" stroke="#A7F3D0" strokeWidth={3} />
            <circle cx={0} cy={0} r={42} fill="rgba(16,185,129,0.22)" />
          </g>
        </g>
      ) : (
        <g transform={`translate(66, -100) rotate(${-12 - stepB * 14})`}>
          <path d="M -14 0 L 14 0 L 12 56 L -12 56 Z" fill="#475569" stroke={INK} strokeWidth={5} />
          <g transform="translate(0, 52) rotate(10)">
            <path d="M -13 0 L 13 0 L 11 46 L -11 46 Z" fill="#334155" stroke={INK} strokeWidth={5} />
            <circle cx={0} cy={52} r={13} fill="#1E293B" stroke={INK} strokeWidth={4} />
          </g>
        </g>
      )}

      {/* Shaded Neck */}
      <path d="M -20 -140 L 20 -140 L 26 -112 L -26 -112 Z" fill="#475569" stroke={INK} strokeWidth={4.5} />

      {/* Blood-Purple Hood & Iron Mask */}
      <g transform="translate(0, -162)">
        <path
          d="M -58 44 C -64 -22 -48 -70 0 -76 C 48 -70 64 -22 58 44 Z"
          fill="#581630"
          stroke={INK}
          strokeWidth={5}
        />
        <path d="M -42 36 C -46 -16 -32 -56 0 -62 C 32 -56 46 -16 42 36 Z" fill="#1D0711" />
        <path
          d="M -34 -26 C -34 -56 34 -56 34 -26 L 30 16 L 14 38 L -14 38 L -30 16 Z"
          fill="#8893A2"
          stroke={INK}
          strokeWidth={4.5}
        />
        <path d="M 0 -46 L 32 -24 L 28 14 L 12 34 L 0 36 Z" fill="#5B6675" />
        <ellipse cx={-13} cy={-12} rx={6} ry={2.6} fill="#10B981" />
        <ellipse cx={13} cy={-12} rx={6} ry={2.6} fill="#10B981" />
        <rect x={-16} y={8} width={32} height={16} rx={3} fill="#334155" stroke={INK} strokeWidth={3} />
      </g>
    </g>
  );
};

/**
 * 3. Black Panther: Grounded Wakandan vibranium silhouette with silver necklace teeth,
 * glowing violet rim-light, articulated arms, and optional 6-stone Infinity Gauntlet.
 */
export const BlackPantherRig25D: React.FC<
  SecretWarsRigBaseProps & {
    mode?: BlackPantherMode;
  }
> = ({x = 0, y = 0, scale = 1, flipX = false, rimColor = '#A855F7', mode = 'look_up'}) => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame * 0.08) * 3.5;
  const headTilt = mode === 'look_up' ? -12 : mode === 'trigger_hesitate' ? 4 : -4;
  const violetPulse = 0.65 + Math.sin(frame * 0.16) * 0.25;

  return (
    <g transform={`translate(${x}, ${y + breathe}) scale(${flipX ? -scale : scale}, ${scale})`}>
      <ellipse cx={0} cy={228} rx={78} ry={16} fill="rgba(0,0,0,0.45)" />

      {/* Grounded Legs & Vibranium Boots */}
      <path d="M -42 48 L -12 48 L -20 144 L -52 144 Z" fill="#181B24" stroke={INK} strokeWidth={5} />
      <path d="M 12 48 L 42 48 L 52 144 L 20 144 Z" fill="#11131A" stroke={INK} strokeWidth={5} />
      <path d="M -54 140 L -18 140 L -16 218 L -58 218 Z" fill="#1E222E" stroke={INK} strokeWidth={5} />
      <path d="M 18 140 L 54 140 L 58 218 L 16 218 Z" fill="#161922" stroke={INK} strokeWidth={5} />
      <path d="M -62 212 L -14 212 L -12 228 L -66 228 Z" fill="#0F1117" stroke={INK} strokeWidth={4.5} />
      <path d="M 14 212 L 62 212 L 66 228 L 12 228 Z" fill="#0F1117" stroke={INK} strokeWidth={4.5} />

      {/* Sleek Vibranium Torso */}
      <path d="M -64 -108 L 64 -108 L 44 52 L -44 52 Z" fill="#181C26" stroke={INK} strokeWidth={5.5} />
      <path d="M -52 -102 L 10 -102 L 4 44 L -40 44 Z" fill="#252B3B" opacity={0.55} />
      <path d="M -64 -106 L -44 50" fill="none" stroke={rimColor} strokeWidth={3.5} opacity={violetPulse} />
      {/* Kinetic Purple Circuit Lines */}
      <path d="M -38 -62 L -16 -38 L -24 12 M 38 -62 L 16 -38 L 24 12" fill="none" stroke="#A855F7" strokeWidth={2.5} opacity={violetPulse} />
      {/* Silver Wakandan Necklace & Teeth */}
      <path d="M -42 -102 Q 0 -64 42 -102" fill="none" stroke="#CBD5E1" strokeWidth={5} />
      {[-26, -14, 0, 14, 26].map((tx, idx) => {
        const ty = -84 + (idx === 2 ? 10 : Math.abs(idx - 2) * 3);
        return <polygon key={tx} points={`${tx - 4},${ty} ${tx + 4},${ty} ${tx},${ty + 15}`} fill="#E2E8F0" stroke={INK} strokeWidth={2} />;
      })}

      {/* Right Arm */}
      <g transform={`translate(-62, -96) rotate(${mode === 'trigger_hesitate' ? -36 : 16})`}>
        <path d="M -13 0 L 13 0 L 11 54 L -11 54 Z" fill="#181C26" stroke={INK} strokeWidth={5} />
        <g transform={`translate(0, 50) rotate(${mode === 'trigger_hesitate' ? -28 : -10})`}>
          <path d="M -12 0 L 12 0 L 10 48 L -10 48 Z" fill="#252B3B" stroke={INK} strokeWidth={5} />
          <ellipse cx={0} cy={52} rx={12} ry={11} fill="#1E222E" stroke={INK} strokeWidth={4} />
          {mode === 'trigger_hesitate' && (
            <g transform="translate(0, 62)">
              <rect x={-12} y={-8} width={24} height={20} rx={4} fill="#334155" stroke={INK} strokeWidth={3} />
              <circle cx={0} cy={2} r={6} fill="#EF4444" opacity={0.6 + Math.sin(frame * 0.3) * 0.4} />
            </g>
          )}
        </g>
      </g>

      {/* Left Arm (Standard Clawed Gauntlet or Golden 6-Stone Infinity Gauntlet) */}
      {mode === 'gauntlet_combat' ? (
        <g transform="translate(62, -96) rotate(-52)">
          <path d="M -13 0 L 13 0 L 11 54 L -11 54 Z" fill="#181C26" stroke={INK} strokeWidth={5} />
          <g transform="translate(0, 50) rotate(-32)">
            {/* Golden Infinity Gauntlet Forearm & Fist */}
            <path d="M -16 0 L 16 0 L 14 52 L -14 52 Z" fill="#D4A33E" stroke={INK} strokeWidth={5} />
            <circle cx={0} cy={60} r={19} fill="#EAB308" stroke={INK} strokeWidth={4.5} />
            <circle cx={0} cy={60} r={28} fill="rgba(250,204,21,0.32)" />
            {STONES_6.map((c, i) => {
              const ang = (i / 6) * Math.PI * 2;
              return (
                <circle
                  key={c}
                  cx={Math.cos(ang) * 9}
                  cy={60 + Math.sin(ang) * 9}
                  r={3.8}
                  fill={c}
                  stroke="#FFF"
                  strokeWidth={1}
                />
              );
            })}
          </g>
        </g>
      ) : (
        <g transform="translate(62, -96) rotate(-16)">
          <path d="M -13 0 L 13 0 L 11 54 L -11 54 Z" fill="#11131A" stroke={INK} strokeWidth={5} />
          <g transform="translate(0, 50) rotate(12)">
            <path d="M -12 0 L 12 0 L 10 48 L -10 48 Z" fill="#181C26" stroke={INK} strokeWidth={5} />
            <ellipse cx={0} cy={52} rx={12} ry={11} fill="#1E222E" stroke={INK} strokeWidth={4} />
          </g>
        </g>
      )}

      {/* Shaded Neck */}
      <path d="M -16 -136 L 16 -136 L 22 -106 L -22 -106 Z" fill="#181C26" stroke={INK} strokeWidth={4.5} />

      {/* Panther Cowl Head */}
      <g transform={`translate(0, -158) rotate(${headTilt})`}>
        <polygon points="-28,-28 -36,-54 -14,-36" fill="#181C26" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        <polygon points="28,-28 36,-54 14,-36" fill="#181C26" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        <path
          d="M -34 -18 C -36 -48 36 -48 34 -18 L 30 18 C 22 36 -22 36 -30 18 Z"
          fill="#1B202C"
          stroke={INK}
          strokeWidth={5}
        />
        <path d="M -26 -24 Q 0 -36 26 -24" fill="none" stroke="#94A3B8" strokeWidth={2.5} opacity={0.7} />
        <polygon points="-22,-6 -7,-2 -10,4 -21,2" fill="#E9D5FF" />
        <polygon points="22,-6 7,-2 10,4 21,2" fill="#E9D5FF" />
        <path d="M -16 14 L 0 24 L 16 14" fill="none" stroke="#94A3B8" strokeWidth={2.5} opacity={0.6} />
      </g>
    </g>
  );
};

/**
 * 4. Namor & Cabal Backdrop: Grounded Atlantean king (dark armor, ankle wings, red detonator or gold trident)
 * with optional towering shadowed Cabal silhouettes framing behind him clear of his face.
 */
export const NamorAndCabalRig25D: React.FC<
  SecretWarsRigBaseProps & {
    mode?: NamorMode;
    showCabal?: boolean;
  }
> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  rimColor = '#F59E0B',
  mode = 'detonator',
  showCabal = false,
}) => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame * 0.08) * 3.5;
  const detGlow = 0.65 + Math.sin(frame * 0.25) * 0.35;

  return (
    <g transform={`translate(${x}, ${y + breathe}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* Optional Towering Shadowed Cabal Silhouettes (Sculpted Warrior Profiles Clear of Namor's Face) */}
      {showCabal && (
        <g opacity={0.82}>
          {/* Proxima Midnight Silhouette (Left Flank) */}
          <g transform="translate(-285, -34)">
            <ellipse cx={0} cy={258} rx={64} ry={14} fill="rgba(0,0,0,0.4)" />
            {/* Horned Helmet & Neck */}
            <path d="M -18 -134 L -48 -196 L -12 -154 L 12 -154 L 48 -196 L 18 -134 Z" fill="#181226" stroke={rimColor} strokeWidth={2} />
            <ellipse cx={0} cy={-124} rx={22} ry={26} fill="#161324" stroke={INK} strokeWidth={3.5} />
            <rect x={-9} y={-102} width={18} height={18} fill="#161324" />
            {/* Shoulders, Tapered Armor & Grounded Legs */}
            <path d="M -52 -86 L 52 -86 L 34 42 L -34 42 Z" fill="#171426" stroke={INK} strokeWidth={4} />
            <path d="M -32 42 L -8 42 L -14 252 L -44 252 Z" fill="#12101F" stroke={INK} strokeWidth={3.5} />
            <path d="M 8 42 L 32 42 L 44 252 L 14 252 Z" fill="#12101F" stroke={INK} strokeWidth={3.5} />
            {/* Diagonal Energy Spear */}
            <line x1={58} y1={-190} x2={34} y2={246} stroke="#38BDF8" strokeWidth={5} opacity={0.82} />
            <polygon points="58,-204 48,-178 68,-178" fill="#BAE6FD" />
          </g>
          {/* Thanos Towering Silhouette (Center-Left Rear Flank) */}
          <g transform="translate(-170, -56)">
            <ellipse cx={0} cy={280} rx={82} ry={16} fill="rgba(0,0,0,0.42)" />
            {/* Massive Titan Pauldrons & Tapered Chest */}
            <path d="M -98 -92 C -102 -130 -44 -132 0 -124 C 44 -132 102 -130 98 -92 L 74 54 L -74 54 Z" fill="#181126" stroke={INK} strokeWidth={4.5} />
            <path d="M -96 -86 L -116 32 L -86 42 L -68 -52 Z" fill="#140E20" stroke={INK} strokeWidth={4} />
            <path d="M 96 -86 L 116 32 L 86 42 L 68 -52 Z" fill="#140E20" stroke={INK} strokeWidth={4} />
            <path d="M -62 54 L -16 54 L -22 276 L -68 276 Z" fill="#120C1C" stroke={INK} strokeWidth={4} />
            <path d="M 16 54 L 62 54 L 68 276 L 22 276 Z" fill="#120C1C" stroke={INK} strokeWidth={4} />
            {/* Titan Neck & Sculpted Jaw/Brow */}
            <rect x={-26} y={-146} width={52} height={26} fill="#181126" stroke={INK} strokeWidth={3.5} />
            <path d="M -38 -192 C -40 -232 40 -232 38 -192 L 34 -144 L -34 -144 Z" fill="#1F1630" stroke={INK} strokeWidth={4.5} />
            <circle cx={-15} cy={-178} r={4} fill="#F59E0B" opacity={0.8} />
            <circle cx={15} cy={-178} r={4} fill="#F59E0B" opacity={0.8} />
          </g>
          {/* Corvus Glaive Silhouette (Right Flank) */}
          <g transform="translate(260, -28)">
            <ellipse cx={0} cy={252} rx={66} ry={14} fill="rgba(0,0,0,0.4)" />
            {/* Hooded Cowl & Hunched Shoulders */}
            <path d="M -28 -144 L 0 -174 L 28 -144 L 24 -102 L -24 -102 Z" fill="#171B24" stroke={INK} strokeWidth={4} />
            <circle cx={-9} cy={-130} r={3} fill="#FACC15" opacity={0.75} />
            <circle cx={9} cy={-130} r={3} fill="#FACC15" opacity={0.75} />
            <path d="M -56 -96 L 56 -96 L 68 246 L 22 246 L 0 92 L -22 246 L -68 246 Z" fill="#131720" stroke={INK} strokeWidth={4.5} />
            {/* Curved Double-Edged Glaive */}
            <line x1={-56} y1={-174} x2={-40} y2={242} stroke="#F59E0B" strokeWidth={5} opacity={0.85} />
            <path d="M -56 -174 Q -24 -204 -18 -164 Q -36 -152 -56 -174 Z" fill="#FBBF24" stroke={INK} strokeWidth={2.5} />
          </g>
        </g>
      )}

      <ellipse cx={0} cy={230} rx={78} ry={16} fill="rgba(0,0,0,0.45)" />

      {/* Grounded Legs & Winged Ankles */}
      <path d="M -42 46 L -12 46 L -18 220 L -50 220 Z" fill="#1B2838" stroke={INK} strokeWidth={5} />
      <path d="M 12 46 L 42 46 L 50 220 L 18 220 Z" fill="#14202E" stroke={INK} strokeWidth={5} />
      {/* Iconic White Ankle Wings */}
      <polygon points="-50,198 -82,172 -74,202 -50,214" fill="#F8FAFC" stroke={INK} strokeWidth={3.5} />
      <polygon points="50,198 82,172 74,202 50,214" fill="#E2E8F0" stroke={INK} strokeWidth={3.5} />
      <path d="M -54 212 L -14 212 L -12 228 L -58 228 Z" fill="#0F172A" stroke={INK} strokeWidth={4.5} />
      <path d="M 14 212 L 54 212 L 58 228 L 12 228 Z" fill="#0F172A" stroke={INK} strokeWidth={4.5} />

      {/* Dark Atlantean Scaled Armor & Gold Trim */}
      <path d="M -64 -108 L 64 -108 L 46 50 L -46 50 Z" fill="#1E293B" stroke={INK} strokeWidth={5.5} />
      <path d="M -48 -100 L 14 -100 L 8 44 L -38 44 Z" fill="#334155" opacity={0.5} />
      <path d="M -54 -102 L 0 -54 L 54 -102" fill="none" stroke="#EAB308" strokeWidth={6} />
      <path d="M -46 36 L 46 36 L 42 54 L -42 54 Z" fill="#B45309" stroke={INK} strokeWidth={4} />
      <path d="M -64 -106 L -46 48" fill="none" stroke={rimColor} strokeWidth={3.5} opacity={0.65} />

      {/* Left Arm */}
      <g transform="translate(-62, -96) rotate(16)">
        <path d="M -13 0 L 13 0 L 11 54 L -11 54 Z" fill="#E5B28E" stroke={INK} strokeWidth={5} />
        <g transform="translate(0, 50) rotate(-10)">
          <path d="M -12 0 L 12 0 L 10 48 L -10 48 Z" fill="#D4A07C" stroke={INK} strokeWidth={5} />
          <rect x={-12} y={24} width={24} height={20} rx={4} fill="#EAB308" stroke={INK} strokeWidth={3.5} />
          <circle cx={0} cy={52} r={12} fill="#E5B28E" stroke={INK} strokeWidth={4} />
        </g>
      </g>

      {/* Right Arm: Pressing Red Antimatter Detonator OR Gripping Gold Trident */}
      {mode === 'detonator' ? (
        <g transform="translate(62, -96) rotate(-44)">
          <path d="M -13 0 L 13 0 L 11 54 L -11 54 Z" fill="#D4A07C" stroke={INK} strokeWidth={5} />
          <g transform="translate(0, 50) rotate(-32)">
            <path d="M -12 0 L 12 0 L 10 46 L -10 46 Z" fill="#E5B28E" stroke={INK} strokeWidth={5} />
            <circle cx={0} cy={52} r={12} fill="#E5B28E" stroke={INK} strokeWidth={4} />
            {/* Antimatter Trigger Device */}
            <g transform="translate(8, 62)">
              <rect x={-16} y={-12} width={32} height={26} rx={5} fill="#334155" stroke={INK} strokeWidth={4} />
              <circle cx={0} cy={0} r={9} fill="#EF4444" opacity={detGlow} />
              <circle cx={0} cy={0} r={18} fill="rgba(239,68,68,0.28)" opacity={detGlow} />
            </g>
          </g>
        </g>
      ) : (
        <g transform="translate(62, -96) rotate(-22)">
          <path d="M -13 0 L 13 0 L 11 54 L -11 54 Z" fill="#D4A07C" stroke={INK} strokeWidth={5} />
          <g transform="translate(0, 50) rotate(16)">
            <path d="M -12 0 L 12 0 L 10 46 L -10 46 Z" fill="#E5B28E" stroke={INK} strokeWidth={5} />
            {/* Gold Trident */}
            <g transform="translate(10, 44) rotate(8)">
              <rect x={-4} y={-190} width={8} height={310} rx={3} fill="#EAB308" stroke={INK} strokeWidth={3.5} />
              <path d="M -22 -230 L -22 -186 L 22 -186 L 22 -230 M 0 -244 L 0 -186" fill="none" stroke="#FACC15" strokeWidth={6} strokeLinecap="round" />
            </g>
            <circle cx={0} cy={52} r={12} fill="#E5B28E" stroke={INK} strokeWidth={4} />
          </g>
        </g>
      )}

      {/* Shaded Neck */}
      <path d="M -17 -136 L 17 -136 L 23 -106 L -23 -106 Z" fill="#C99572" stroke={INK} strokeWidth={4.5} />

      {/* Namor Head (Sharp Brows, Pointed Ears, Black Hair) */}
      <g transform="translate(0, -158)">
        <polygon points="-32,-14 -48,-24 -34,2" fill="#E5B28E" stroke={INK} strokeWidth={3.5} />
        <polygon points="32,-14 48,-24 34,2" fill="#E5B28E" stroke={INK} strokeWidth={3.5} />
        <path d="M -34 -22 C -34 -56 34 -56 34 -22 L 30 16 C 20 36 -20 36 -30 16 Z" fill="#E5B28E" stroke={INK} strokeWidth={5} />
        <path d="M -36 -24 C -36 -58 36 -58 36 -24 L 22 -36 L 0 -28 L -22 -36 Z" fill="#111827" stroke={INK} strokeWidth={4} />
        <path d="M -24 -16 L -8 -10 M 24 -16 L 8 -10" stroke="#111827" strokeWidth={4.5} strokeLinecap="round" />
        <ellipse cx={-13} cy={-6} rx={6} ry={3.2} fill="#F8FAFC" />
        <ellipse cx={13} cy={-6} rx={6} ry={3.2} fill="#F8FAFC" />
        <circle cx={-13} cy={-6} r={2.2} fill="#0F172A" />
        <circle cx={13} cy={-6} r={2.2} fill="#0F172A" />
        <path d="M -10 16 Q 0 12 10 16" fill="none" stroke="#7C2D12" strokeWidth={3.5} strokeLinecap="round" />
      </g>
    </g>
  );
};

/**
 * 5. Reed Richards (Bearded Jonathan Hickman Run): Blue/black FF suit, grey temples, grounded stance.
 * Modes: 'briefing' | 'desperate_reach' (stretched arm reaches horizontally to target) | 'mortal_brawl' | 'rebuilder'.
 */
export const ReedRichardsRig25D: React.FC<
  SecretWarsRigBaseProps & {
    mode?: ReedRichardsMode;
    reachTargetX?: number;
    reachTargetY?: number;
  }
> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  rimColor = '#60A5FA',
  mode = 'briefing',
  reachTargetX,
  reachTargetY,
}) => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame * 0.08) * 3.5;
  const sx = flipX ? -scale : scale;
  const localReachX = ((reachTargetX ?? x + (flipX ? -380 : 380)) - x) / sx;
  const localReachY = ((reachTargetY ?? y - 62) - (y + breathe)) / scale;
  const suitBlue = mode === 'rebuilder' ? '#2563EB' : '#1E3A8A';
  const suitDark = mode === 'rebuilder' ? '#1E40AF' : '#0F172A';

  return (
    <g transform={`translate(${x}, ${y + breathe}) scale(${sx}, ${scale})`}>
      <ellipse cx={0} cy={226} rx={74} ry={15} fill="rgba(0,0,0,0.45)" />

      {/* Grounded Legs & Boots */}
      <path d="M -38 46 L -10 46 L -16 218 L -46 218 Z" fill={suitDark} stroke={INK} strokeWidth={5} />
      <path d="M 10 46 L 38 46 L 46 218 L 16 218 Z" fill={suitBlue} stroke={INK} strokeWidth={5} />
      <path d="M -50 212 L -12 212 L -10 226 L -54 226 Z" fill="#0B0F17" stroke={INK} strokeWidth={4.5} />
      <path d="M 12 212 L 50 212 L 54 226 L 10 226 Z" fill="#0B0F17" stroke={INK} strokeWidth={4.5} />

      {/* FF Suit Torso */}
      <path d="M -60 -106 L 60 -106 L 44 50 L -44 50 Z" fill={suitBlue} stroke={INK} strokeWidth={5.5} />
      <path d="M -60 -106 L 60 -106 L 46 -68 L -46 -68 Z" fill={suitDark} stroke={INK} strokeWidth={4} />
      <circle cx={0} cy={-36} r={18} fill="#F8FAFC" stroke={INK} strokeWidth={3.5} />
      <text x={0} y={-29} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={22} fill={suitBlue}>
        4
      </text>
      <path d="M -60 -104 L -44 48" fill="none" stroke={rimColor} strokeWidth={3} opacity={0.6} />

      {/* Left Arm */}
      <g transform={`translate(-58, -94) rotate(${mode === 'mortal_brawl' ? 42 : 14})`}>
        <path d="M -12 0 L 12 0 L 10 52 L -10 52 Z" fill={suitBlue} stroke={INK} strokeWidth={5} />
        <g transform="translate(0, 48) rotate(-14)">
          <path d="M -11 0 L 11 0 L 10 46 L -10 46 Z" fill={suitDark} stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={52} r={11} fill="#E5B999" stroke={INK} strokeWidth={4} />
        </g>
      </g>

      {/* Right Arm: Stretched Reach OR Briefing/Brawl Pose */}
      {mode === 'desperate_reach' ? (
        <g>
          <path
            d={`M 54 -94 Q ${(54 + localReachX) * 0.5} ${-76} ${localReachX - 16} ${localReachY}`}
            fill="none"
            stroke={suitBlue}
            strokeWidth={22}
            strokeLinecap="round"
          />
          <path
            d={`M 54 -94 Q ${(54 + localReachX) * 0.5} ${-76} ${localReachX - 16} ${localReachY}`}
            fill="none"
            stroke={INK}
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.45}
          />
          <g transform={`translate(${localReachX}, ${localReachY})`}>
            <ellipse cx={0} cy={0} rx={15} ry={11} fill="#E5B999" stroke={INK} strokeWidth={4} />
            <path d="M 10 -6 L 22 -8 M 12 0 L 24 0 M 10 6 L 20 8" stroke="#E5B999" strokeWidth={5} strokeLinecap="round" />
          </g>
        </g>
      ) : (
        <g transform={`translate(58, -94) rotate(${mode === 'mortal_brawl' ? -64 : mode === 'rebuilder' ? -36 : -22})`}>
          <path d="M -12 0 L 12 0 L 10 52 L -10 52 Z" fill={suitBlue} stroke={INK} strokeWidth={5} />
          <g transform="translate(0, 48) rotate(-18)">
            <path d="M -11 0 L 11 0 L 10 46 L -10 46 Z" fill={suitDark} stroke={INK} strokeWidth={5} />
            <circle cx={0} cy={52} r={11} fill="#E5B999" stroke={INK} strokeWidth={4} />
            {mode === 'rebuilder' && (
              <circle cx={0} cy={66} r={18 + Math.sin(frame * 0.2) * 4} fill="rgba(96,165,250,0.45)" />
            )}
          </g>
        </g>
      )}

      {/* Shaded Neck */}
      <path d="M -15 -134 L 15 -134 L 21 -104 L -21 -104 Z" fill="#C99978" stroke={INK} strokeWidth={4.5} />

      {/* Bearded Hickman Reed Head + Silver Temples */}
      <g transform="translate(0, -156)">
        <path d="M -34 -22 C -34 -56 34 -56 34 -22 L 30 16 C 20 36 -20 36 -30 16 Z" fill="#E5B999" stroke={INK} strokeWidth={5} />
        <path d="M -36 -22 C -36 -58 36 -58 36 -22 C 20 -38 -20 -38 -36 -22 Z" fill="#3F2E22" stroke={INK} strokeWidth={4.5} />
        {/* Silver Temples */}
        <path d="M -35 -24 L -27 -38 M 35 -24 L 27 -38" stroke="#CBD5E1" strokeWidth={6} strokeLinecap="round" />
        {/* Full Hickman Beard */}
        <path d="M -30 4 C -26 34 26 34 30 4 L 22 14 L 0 10 L -22 14 Z" fill="#3F2E22" stroke={INK} strokeWidth={3.5} />
        <ellipse cx={-12} cy={-8} rx={5.5} ry={3.2} fill="#F8FAFC" />
        <ellipse cx={12} cy={-8} rx={5.5} ry={3.2} fill="#F8FAFC" />
        <circle cx={-12} cy={-8} r={2.2} fill="#1E293B" />
        <circle cx={12} cy={-8} r={2.2} fill="#1E293B" />
        <path d="M -22 -18 L -6 -16 M 22 -18 L 6 -16" stroke="#2D2016" strokeWidth={3.5} strokeLinecap="round" />
      </g>
    </g>
  );
};

/**
 * 6. Molecule Man (Owen Reece): Hunched, gaunt with jagged face scars & frayed lab shirt.
 * Orbiting magenta atomic rings stay strictly within radius <= 110 around chest center (0, -24)
 * so they NEVER cross his face or rise into y < 230 HUD zones.
 */
export const MoleculeManRig25D: React.FC<
  SecretWarsRigBaseProps & {
    mode?: MoleculeManMode;
  }
> = ({x = 0, y = 0, scale = 1, flipX = false, rimColor = '#E879F9', mode = 'fractured_mind'}) => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame * 0.08) * 3.5;
  const jitter = mode === 'lightning_rod' ? Math.sin(frame * 1.4) * 2.5 : 0;

  return (
    <g transform={`translate(${x + jitter}, ${y + breathe}) scale(${flipX ? -scale : scale}, ${scale})`}>
      <ellipse cx={0} cy={222} rx={72} ry={15} fill="rgba(0,0,0,0.45)" />

      {/* Grounded Legs & Scuffed Shoes */}
      <path d="M -34 46 L -8 46 L -14 214 L -42 214 Z" fill="#1F2937" stroke={INK} strokeWidth={5} />
      <path d="M 8 46 L 34 46 L 42 214 L 14 214 Z" fill="#111827" stroke={INK} strokeWidth={5} />
      <path d="M -46 208 L -10 208 L -8 224 L -50 224 Z" fill="#374151" stroke={INK} strokeWidth={4.5} />
      <path d="M 10 208 L 46 208 L 50 224 L 8 224 Z" fill="#374151" stroke={INK} strokeWidth={4.5} />

      {/* Hunched Gaunt Lab Shirt Torso */}
      <path d="M -54 -96 L 54 -96 L 42 52 L -42 52 Z" fill="#E2E8F0" stroke={INK} strokeWidth={5.5} />
      <path d="M -48 -92 L 6 -92 L 2 46 L -38 46 Z" fill="#CBD5E1" opacity={0.65} />
      <path d="M -18 -96 L 0 -54 L 18 -96" fill="#475569" stroke={INK} strokeWidth={3.5} />
      {/* Frayed Tear Accents */}
      <path d="M -40 36 L -28 52 L -16 38 L -2 54 L 14 38 L 28 52 L 40 36" fill="none" stroke={INK} strokeWidth={3.5} />
      <path d="M -54 -94 L -42 50" fill="none" stroke={rimColor} strokeWidth={3} opacity={0.6} />

      {/* Left & Right Articulated Arms */}
      <g transform={`translate(-52, -84) rotate(${mode === 'lightning_rod' ? 32 : 18})`}>
        <path d="M -11 0 L 11 0 L 9 50 L -9 50 Z" fill="#CBD5E1" stroke={INK} strokeWidth={4.5} />
        <g transform="translate(0, 46) rotate(-18)">
          <path d="M -10 0 L 10 0 L 8 44 L -8 44 Z" fill="#E0B699" stroke={INK} strokeWidth={4.5} />
          <circle cx={0} cy={48} r={10} fill="#E0B699" stroke={INK} strokeWidth={4} />
        </g>
      </g>
      <g transform={`translate(52, -84) rotate(${mode === 'burger_moment' ? -44 : mode === 'lightning_rod' ? -32 : -18})`}>
        <path d="M -11 0 L 11 0 L 9 50 L -9 50 Z" fill="#E2E8F0" stroke={INK} strokeWidth={4.5} />
        <g transform={`translate(0, 46) rotate(${mode === 'burger_moment' ? -38 : 16})`}>
          <path d="M -10 0 L 10 0 L 8 44 L -8 44 Z" fill="#E0B699" stroke={INK} strokeWidth={4.5} />
          <circle cx={0} cy={48} r={10} fill="#E0B699" stroke={INK} strokeWidth={4} />
          {mode === 'burger_moment' && (
            <g transform="translate(0, 62)">
              <path d="M -18 0 Q 0 -16 18 0 Z" fill="#D97706" stroke={INK} strokeWidth={3} />
              <rect x={-19} y={0} width={38} height={7} rx={2} fill="#78350F" stroke={INK} strokeWidth={2.5} />
              <rect x={-18} y={7} width={36} height={6} rx={2} fill="#F59E0B" stroke={INK} strokeWidth={2.5} />
            </g>
          )}
        </g>
      </g>

      {/* Bounded Chest-Level Atomic Rings (Strictly r <= 110 around chest center y=-22, clear of face & HUD) */}
      {(mode === 'fractured_mind' || mode === 'lightning_rod' || mode === 'cellar_battery') && (
        <g transform="translate(0, -22)">
          <ellipse
            cx={0}
            cy={0}
            rx={106}
            ry={32}
            fill="none"
            stroke="#E879F9"
            strokeWidth={3}
            strokeDasharray="14 8"
            transform={`rotate(${frame * 1.4})`}
            opacity={0.75}
          />
          <ellipse
            cx={0}
            cy={0}
            rx={98}
            ry={28}
            fill="none"
            stroke={mode === 'cellar_battery' ? '#34D399' : '#C084FC'}
            strokeWidth={2.5}
            transform={`rotate(${-frame * 1.1 + 58})`}
            opacity={0.68}
          />
          <circle cx={0} cy={0} r={14 + Math.sin(frame * 0.22) * 3} fill="rgba(232,121,249,0.55)" />
        </g>
      )}

      {/* Shaded Hunched Neck */}
      <path d="M -14 -124 L 14 -124 L 20 -94 L -20 -94 Z" fill="#C49678" stroke={INK} strokeWidth={4.5} />

      {/* Gaunt Face with Jagged Lightning-Bolt Cheek Scars */}
      <g transform="translate(0, -148)">
        <path d="M -30 -24 C -30 -56 30 -56 30 -24 L 26 16 C 18 34 -18 34 -26 16 Z" fill="#E0B699" stroke={INK} strokeWidth={5} />
        <path d="M -32 -26 C -34 -58 34 -58 32 -26 L 20 -36 L 0 -30 L -20 -36 Z" fill="#27272A" stroke={INK} strokeWidth={4} />
        {/* Jagged Lightning Scars */}
        <path d="M -20 -16 L -12 -6 L -18 4 L -10 14" fill="none" stroke="#9333EA" strokeWidth={2.8} strokeLinecap="round" />
        <path d="M 20 -16 L 12 -6 L 18 4 L 10 14" fill="none" stroke="#9333EA" strokeWidth={2.8} strokeLinecap="round" />
        <ellipse cx={-10} cy={-8} rx={5.5} ry={3.5} fill="#FAF5FF" />
        <ellipse cx={10} cy={-8} rx={5.5} ry={3.5} fill="#FAF5FF" />
        <circle cx={-10} cy={-8} r={2.2} fill="#7E22CE" />
        <circle cx={10} cy={-8} r={2.2} fill="#7E22CE" />
        <path d="M -8 18 Q 0 14 8 18" fill="none" stroke="#7C2D12" strokeWidth={3} strokeLinecap="round" />
      </g>
    </g>
  );
};

/**
 * 7. Beyonders (Ivory Kings): Three towering faceless geometric white-and-violet cosmic titans.
 * Accepts shatterProgress (0..1) fracturing plates into shards funneling down to exact (funnelX, funnelY).
 */
export const BeyondersIvoryKingsRig25D: React.FC<
  SecretWarsRigBaseProps & {
    shatterProgress?: number;
    funnelX?: number;
    funnelY?: number;
  }
> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  rimColor = '#A855F7',
  shatterProgress = 0,
  funnelX,
  funnelY,
}) => {
  const frame = useCurrentFrame();
  const hover = Math.sin(frame * 0.06) * 5;
  const sh = Math.max(0, Math.min(1, shatterProgress));
  const sx = flipX ? -scale : scale;
  const localFunnelX = ((funnelX ?? x) - x) / sx;
  const localFunnelY = ((funnelY ?? y + 320) - (y + hover)) / scale;

  const titans = [
    {dx: -240, dy: 28, s: 0.84},
    {dx: 0, dy: -20, s: 1.06},
    {dx: 240, dy: 28, s: 0.84},
  ];

  return (
    <g transform={`translate(${x}, ${y + hover}) scale(${sx}, ${scale})`}>
      {titans.map((t, idx) => {
        const crackShift = sh * (idx === 1 ? 18 : 26) * (idx === 0 ? -1 : 1);
        const bodyOp = 1 - sh * 0.72;
        return (
          <g key={idx} transform={`translate(${t.dx + crackShift}, ${t.dy}) scale(${t.s})`} opacity={bodyOp}>
            <ellipse cx={0} cy={-20} rx={120} ry={180} fill="rgba(168, 85, 247, 0.16)" />
            {/* Angular Faceted White & Violet Monolith Torso */}
            <polygon points="-90,-95 90,-95 64,120 -64,120" fill="#F8FAFC" stroke={INK} strokeWidth={5.5} />
            <polygon points="0,-95 90,-95 64,120 0,120" fill="#CBD5E1" />
            <polygon points="-68,-74 0,-28 68,-74 0,48" fill="none" stroke={rimColor} strokeWidth={3.5} />
            {/* Articulated Geometric Arms */}
            <polygon points="-90,-86 -136,42 -106,62 -70,-42" fill="#E2E8F0" stroke={INK} strokeWidth={5} />
            <polygon points="90,-86 136,42 106,62 70,-42" fill="#CBD5E1" stroke={INK} strokeWidth={5} />
            {/* Shaded Neck Bridge */}
            <polygon points="-24,-120 24,-120 30,-90 -30,-90" fill="#CBD5E1" stroke={INK} strokeWidth={4.5} />
            {/* Faceless Geometric Ivory Crown/Head */}
            <polygon points="0,-206 42,-154 32,-116 -32,-116 -42,-154" fill="#FFFFFF" stroke={INK} strokeWidth={5.5} />
            <polygon points="0,-206 42,-154 32,-116 0,-116" fill="#DDD6FE" />
            <circle cx={0} cy={-152} r={10} fill="#7C3AED" opacity={0.75 + Math.sin(frame * 0.2 + idx) * 0.25} />
          </g>
        );
      })}

      {/* Fractured Shards Funneling to Exact Target (funnelX, funnelY) */}
      {sh > 0.04 && (
        <g>
          {Array.from({length: 14}).map((_, i) => {
            const startX = ((i % 7) - 3) * 86;
            const startY = -120 + Math.floor(i / 7) * 90;
            const t = Math.min(1, Math.max(0, sh * 1.25 - (i % 4) * 0.08));
            const px = interpolate(t, [0, 1], [startX, localFunnelX]);
            const py = interpolate(t, [0, 1], [startY, localFunnelY]);
            return (
              <g key={i} transform={`translate(${px}, ${py}) rotate(${frame * 4 + i * 37})`}>
                <polygon points="-12,-8 14,-4 8,12 -10,8" fill="#F8FAFC" stroke={rimColor} strokeWidth={2.5} />
              </g>
            );
          })}
          <circle cx={localFunnelX} cy={localFunnelY} r={24 + sh * 22} fill="rgba(168,85,247,0.42)" />
        </g>
      )}
    </g>
  );
};

/**
 * 8. Doom Kills Thanos Climax: God Emperor Doom punches cleanly into Thanos's chest center
 * with white-gold impact sparks at the strike point, revealing the glowing spine & ash scatter.
 */
export const DoomKillsThanosRig25D: React.FC<
  SecretWarsRigBaseProps & {
    progress: number;
  }
> = ({x = 0, y = 0, scale = 1, flipX = false, rimColor = '#A7F3D0', progress}) => {
  const frame = useCurrentFrame();
  const p = Math.max(0, Math.min(1, progress));
  const strike = interpolate(p, [0.1, 0.36], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const ash = interpolate(p, [0.42, 0.95], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const doomX = -220 + strike * 90;
  const thanosX = 210;
  const strikePointX = thanosX - 38;
  const strikePointY = -36;
  const armReach = interpolate(strike, [0, 1], [68, strikePointX - doomX]);

  return (
    <g transform={`translate(${x}, ${y}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* Ground Shadows */}
      <ellipse cx={doomX} cy={234} rx={88} ry={17} fill="rgba(0,0,0,0.45)" />
      <ellipse cx={thanosX} cy={234} rx={96} ry={18} fill="rgba(0,0,0,0.45)" opacity={1 - ash * 0.65} />

      {/* Thanos Silhouette (Right) -> Sculpted Armor, Anatomical Skull, Ribcage & Ash */}
      <g transform={`translate(${thanosX}, 0)`}>
        <g opacity={1 - ash * 0.78}>
          <path d="M -52 52 L -16 52 L -20 226 L -60 226 Z" fill="#1F182E" stroke={INK} strokeWidth={5} />
          <path d="M 16 52 L 52 52 L 60 226 L 20 226 Z" fill="#181224" stroke={INK} strokeWidth={5} />
          <path d="M -64 216 L -14 216 L -12 232 L -68 232 Z" fill="#0F0B18" stroke={INK} strokeWidth={4} />
          <path d="M 14 216 L 64 216 L 68 232 L 12 232 Z" fill="#0F0B18" stroke={INK} strokeWidth={4} />
          {/* Sculpted Broad War Pauldrons & Tapered Torso */}
          <path d="M -98 -96 C -102 -130 -44 -132 0 -122 C 44 -132 102 -130 98 -96 L 68 56 L -68 56 Z" fill="#241B35" stroke={INK} strokeWidth={5.5} />
          <path d="M -94 -88 L -52 -118 L -38 -82 L -74 -62 Z" fill="#D4A33E" opacity={0.6} />
          <path d="M 94 -88 L 52 -118 L 38 -82 L 74 -62 Z" fill="#B4842B" opacity={0.6} />
          <path d="M -32 -148 L 32 -148 L 38 -116 L -38 -116 Z" fill="#1C152B" stroke={INK} strokeWidth={4.5} />
          <path d="M -40 -196 C -42 -236 42 -236 40 -196 L 36 -144 L -36 -144 Z" fill="#2E2242" stroke={INK} strokeWidth={5} />
          <path d="M -92 -94 L -122 14 L -94 24 L -68 -58 Z" fill="#241B35" stroke={INK} strokeWidth={5} />
          <path d="M 92 -94 L 122 14 L 94 24 L 68 -58 Z" fill="#1F182E" stroke={INK} strokeWidth={5} />
        </g>

        {/* Glowing Sculpted Skull, Ribcage & Tapered Spine */}
        {p > 0.34 && (
          <g opacity={interpolate(p, [0.34, 0.54], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}>
            <path
              d="M -26 -178 C -28 -214 28 -214 26 -178 L 22 -152 L 14 -140 L -14 -140 L -22 -152 Z"
              fill="#FEF9C3"
              stroke="#D97706"
              strokeWidth={3}
            />
            <polygon points="-18,-178 -5,-174 -8,-164 -18,-166" fill="#0D1015" />
            <polygon points="18,-178 5,-174 8,-164 18,-166" fill="#0D1015" />
            <polygon points="0,-164 -4,-154 4,-154" fill="#0D1015" />
            <line x1={-10} y1={-146} x2={10} y2={-146} stroke="#0D1015" strokeWidth={2.5} strokeDasharray="3 2" />
            {/* Glowing Ribcage Arcs */}
            {[-94, -72, -50, -28].map((ry, ri) => (
              <path
                key={ry}
                d={`M ${-42 + ri * 4} ${ry} Q 0 ${ry + 12} ${42 - ri * 4} ${ry}`}
                fill="none"
                stroke="#FDE047"
                strokeWidth={5}
                strokeLinecap="round"
                opacity={0.78}
              />
            ))}
            {Array.from({length: 9}).map((_, vi) => {
              const vw = 24 - Math.abs(vi - 4) * 1.4;
              return (
                <rect
                  key={vi}
                  x={-vw / 2}
                  y={-132 + vi * 20}
                  width={vw}
                  height={13}
                  rx={4}
                  fill="#FEF08A"
                  stroke="#D97706"
                  strokeWidth={2}
                />
              );
            })}
          </g>
        )}

        {/* Scattering Ash Particles */}
        {ash > 0.05 && (
          <g opacity={1 - ash * 0.35}>
            {Array.from({length: 18}).map((_, ai) => {
              const ax = 20 + ash * (70 + (ai % 5) * 44) + Math.sin(frame * 0.12 + ai) * 14;
              const ay = -160 + (ai % 6) * 52 - ash * 65;
              return <circle key={ai} cx={ax} cy={ay} r={3 + (ai % 4) * 1.4} fill="#E2E8F0" opacity={0.8} />;
            })}
          </g>
        )}
      </g>

      {/* God Emperor Doom (Left) + Sculpted Armor & Articulated Punching Gauntlet */}
      <g transform={`translate(${doomX}, 0)`}>
        <path
          d="M -72 -136 L -118 222 L 56 222 L 48 -136 Z"
          fill="#F1F5F9"
          stroke={INK}
          strokeWidth={5.5}
        />
        <path d="M -46 48 L -12 48 L -18 222 L -52 222 Z" fill="#CBD5E1" stroke={INK} strokeWidth={5} />
        <path d="M 12 48 L 46 48 L 52 222 L 18 222 Z" fill="#F8FAFC" stroke={INK} strokeWidth={5} />
        <path d="M -58 214 L -12 214 L -10 230 L -62 230 Z" fill="#1E293B" stroke={INK} strokeWidth={4.5} />
        <path d="M 12 214 L 58 214 L 62 230 L 10 230 Z" fill="#334155" stroke={INK} strokeWidth={4.5} />
        {/* Sculpted White Torso, Tabard & Gold Belt */}
        <path d="M -68 -118 L 64 -118 L 50 48 L -50 48 Z" fill="#F8FAFC" stroke={INK} strokeWidth={5.5} />
        <path d="M -40 -114 L 40 -114 L 48 112 L -48 112 Z" fill="#E2E8F0" stroke={INK} strokeWidth={4} />
        <rect x={-52} y={24} width={104} height={18} rx={4} fill="#854D0E" stroke={INK} strokeWidth={4} />
        <rect x={-14} y={20} width={28} height={26} rx={4} fill="#EAB308" stroke={INK} strokeWidth={4} />
        <path d="M -78 -96 C -82 -126 -38 -132 -32 -98 L -54 -80 Z" fill="#F8FAFC" stroke={INK} strokeWidth={4.5} />
        <path d="M 76 -96 C 80 -126 36 -132 30 -98 L 52 -80 Z" fill="#CBD5E1" stroke={INK} strokeWidth={4.5} />
        <circle cx={-48} cy={-98} r={11} fill="#EAB308" stroke={INK} strokeWidth={3.5} />
        <circle cx={46} cy={-98} r={11} fill="#EAB308" stroke={INK} strokeWidth={3.5} />
        <path d="M -68 -116 L -50 46" fill="none" stroke={rimColor} strokeWidth={3.5} opacity={0.7} />
        <path d="M -18 -144 L 18 -144 L 24 -116 L -24 -116 Z" fill="#475569" stroke={INK} strokeWidth={4} />
        <g transform="translate(0, -168)">
          <path d="M -48 42 C -54 -16 -38 -64 0 -70 C 38 -64 54 -16 48 42 Z" fill="#F8FAFC" stroke={INK} strokeWidth={5} />
          <path d="M -30 -26 C -30 -54 30 -54 30 -26 L 26 16 L 12 36 L -12 36 L -26 16 Z" fill="#94A3B8" stroke={INK} strokeWidth={4.5} />
          <rect x={-14} y={10} width={28} height={14} rx={3} fill="#334155" stroke={INK} strokeWidth={2.5} />
          <ellipse cx={12} cy={-10} rx={6.5} ry={2.8} fill="#10B981" />
        </g>

        {/* Punching Right White Gauntlet Connecting Shoulder to Exact Strike Coordinate */}
        <path
          d={`M 48 -98 L ${armReach - 18} ${strikePointY - 13} L ${armReach - 18} ${strikePointY + 15} L 40 -70 Z`}
          fill="#F8FAFC"
          stroke={INK}
          strokeWidth={5}
        />
        <circle cx={armReach} cy={strikePointY} r={19} fill="#E2E8F0" stroke={INK} strokeWidth={4.5} />
      </g>

      {/* White-Gold Impact Sparks at Exact Strike Coordinate */}
      {strike > 0.72 && (
        <g transform={`translate(${strikePointX}, ${strikePointY})`}>
          <circle cx={0} cy={0} r={44} fill="rgba(254, 240, 138, 0.48)" />
          <circle cx={0} cy={0} r={16} fill="#FFFFFF" />
          {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((deg, idx) => (
            <line
              key={deg}
              x1={0}
              y1={0}
              x2={Math.cos(((deg + frame * 3) * Math.PI) / 180) * (48 + (idx % 3) * 18)}
              y2={Math.sin(((deg + frame * 3) * Math.PI) / 180) * (48 + (idx % 3) * 18)}
              stroke="#FEF08A"
              strokeWidth={4.5}
              strokeLinecap="round"
            />
          ))}
        </g>
      )}
    </g>
  );
};

/**
 * 9A. Battle-Damaged Captain America vs. Iron Man Grounded Clash Silhouette.
 */
export const CapVsIronManClashRig25D: React.FC<
  SecretWarsRigBaseProps & {
    localFrame?: number;
  }
> = ({x = 0, y = 0, scale = 1, flipX = false, rimColor = '#EF4444', localFrame}) => {
  const f = localFrame ?? useCurrentFrame();
  const lunge = Math.sin(f * 0.24) * 14;
  const sparkPulse = 0.65 + Math.abs(Math.sin(f * 0.85)) * 0.35;

  return (
    <g transform={`translate(${x}, ${y}) scale(${flipX ? -scale : scale}, ${scale})`}>
      <ellipse cx={-125 + lunge * 0.4} cy={222} rx={76} ry={15} fill="rgba(0,0,0,0.45)" />
      <ellipse cx={125 - lunge * 0.4} cy={222} rx={76} ry={15} fill="rgba(0,0,0,0.45)" />

      {/* Left: Battle-Damaged Captain America */}
      <g transform={`translate(${-130 + lunge * 0.5}, 0)`}>
        <path d="M -38 42 L -10 42 L -16 216 L -48 216 Z" fill="#1E3A8A" stroke={INK} strokeWidth={5} />
        <path d="M 10 42 L 38 42 L 48 216 L 16 216 Z" fill="#172554" stroke={INK} strokeWidth={5} />
        <path d="M -54 -96 L 54 -96 L 42 46 L -42 46 Z" fill="#1D4ED8" stroke={INK} strokeWidth={5.5} />
        <path d="M -54 -94 L -42 44" fill="none" stroke={rimColor} strokeWidth={3} opacity={0.65} />
        <path d="M -14 -126 L 14 -126 L 20 -94 L -20 -94 Z" fill="#D5A686" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={-148} r={30} fill="#1E40AF" stroke={INK} strokeWidth={5} />
        <path d="M -22 -140 L 22 -140 L 18 -122 L -18 -122 Z" fill="#E8BEA0" stroke={INK} strokeWidth={3} />
        {/* Articulated Shield Arm Striking Forward */}
        <path d="M 46 -86 L 106 -52 L 96 -26 L 38 -60 Z" fill="#1D4ED8" stroke={INK} strokeWidth={5} />
        <circle cx={110} cy={-38} r={54} fill="#DC2626" stroke={INK} strokeWidth={5.5} />
        <circle cx={110} cy={-38} r={36} fill="#F8FAFC" stroke={INK} strokeWidth={3.5} />
        <circle cx={110} cy={-38} r={20} fill="#1D4ED8" stroke={INK} strokeWidth={3} />
      </g>

      {/* Right: Battle-Damaged Iron Man */}
      <g transform={`translate(${130 - lunge * 0.5}, 0)`}>
        <path d="M -38 42 L -10 42 L -16 216 L -48 216 Z" fill="#7F1D1D" stroke={INK} strokeWidth={5} />
        <path d="M 10 42 L 38 42 L 48 216 L 16 216 Z" fill="#991B1B" stroke={INK} strokeWidth={5} />
        <path d="M -56 -96 L 56 -96 L 42 46 L -42 46 Z" fill="#B91C1C" stroke={INK} strokeWidth={5.5} />
        <circle cx={0} cy={-38} r={14} fill="#38BDF8" stroke={INK} strokeWidth={3.5} />
        <path d="M -14 -126 L 14 -126 L 20 -94 L -20 -94 Z" fill="#991B1B" stroke={INK} strokeWidth={4} />
        <rect x={-26} y={-178} width={52} height={60} rx={18} fill="#B91C1C" stroke={INK} strokeWidth={5} />
        <path d="M -18 -166 L 18 -166 L 20 -132 L 10 -122 L -10 -122 L -20 -132 Z" fill="#EAB308" stroke={INK} strokeWidth={3.5} />
        <rect x={-16} y={-152} width={11} height={5} fill="#7DD3FC" />
        <rect x={5} y={-152} width={11} height={5} fill="#7DD3FC" />
        {/* Articulated Repulsor Punching Shield Rim */}
        <path d="M -48 -86 L -110 -48 L -100 -24 L -38 -62 Z" fill="#B91C1C" stroke={INK} strokeWidth={5} />
        <circle cx={-114} cy={-36} r={15} fill="#EAB308" stroke={INK} strokeWidth={4} />
      </g>

      {/* Clash Sparks at Exact Shield-Gauntlet Contact */}
      <g transform={`translate(${-8 + lunge * 0.2}, -38)`} opacity={sparkPulse}>
        <circle cx={0} cy={0} r={34} fill="rgba(239,68,68,0.42)" />
        <circle cx={0} cy={0} r={12} fill="#FEF08A" />
        {[-120, -60, 0, 60, 120, 180].map((deg, i) => (
          <line
            key={deg}
            x1={0}
            y1={0}
            x2={Math.cos(((deg + f * 6) * Math.PI) / 180) * (40 + (i % 2) * 18)}
            y2={Math.sin(((deg + f * 6) * Math.PI) / 180) * (40 + (i % 2) * 18)}
            stroke="#FB7185"
            strokeWidth={4}
            strokeLinecap="round"
          />
        ))}
      </g>
    </g>
  );
};

/**
 * 9B. The Maker (Ultimate Reed Richards): Elongated silver dome helmet + dark tactical suit.
 */
export const TheMakerRig25D: React.FC<SecretWarsRigBaseProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  rimColor = '#F59E0B',
}) => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame * 0.08) * 3.5;

  return (
    <g transform={`translate(${x}, ${y + breathe}) scale(${flipX ? -scale : scale}, ${scale})`}>
      <ellipse cx={0} cy={226} rx={72} ry={15} fill="rgba(0,0,0,0.45)" />

      {/* Grounded Legs & Boots */}
      <path d="M -38 46 L -10 46 L -16 218 L -46 218 Z" fill="#181C24" stroke={INK} strokeWidth={5} />
      <path d="M 10 46 L 38 46 L 46 218 L 16 218 Z" fill="#0F131A" stroke={INK} strokeWidth={5} />
      <path d="M -50 212 L -12 212 L -10 226 L -54 226 Z" fill="#090C10" stroke={INK} strokeWidth={4.5} />
      <path d="M 12 212 L 50 212 L 54 226 L 10 226 Z" fill="#090C10" stroke={INK} strokeWidth={4.5} />

      {/* Dark Tactical Containment Suit */}
      <path d="M -58 -106 L 58 -106 L 44 50 L -44 50 Z" fill="#181C26" stroke={INK} strokeWidth={5.5} />
      <path d="M -38 -96 L 38 -96 L 28 -18 L -28 -18 Z" fill="#272D3B" stroke={INK} strokeWidth={3.5} />
      <line x1={0} y1={-96} x2={0} y2={48} stroke="#60A5FA" strokeWidth={3} opacity={0.7} />
      <path d="M -58 -104 L -44 48" fill="none" stroke={rimColor} strokeWidth={3} opacity={0.65} />

      {/* Articulated Arms */}
      <g transform="translate(-56, -94) rotate(14)">
        <path d="M -12 0 L 12 0 L 10 52 L -10 52 Z" fill="#181C26" stroke={INK} strokeWidth={5} />
        <g transform="translate(0, 48) rotate(-10)">
          <path d="M -11 0 L 11 0 L 10 46 L -10 46 Z" fill="#272D3B" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={52} r={11} fill="#334155" stroke={INK} strokeWidth={4} />
        </g>
      </g>
      <g transform="translate(56, -94) rotate(-14)">
        <path d="M -12 0 L 12 0 L 10 52 L -10 52 Z" fill="#0F131A" stroke={INK} strokeWidth={5} />
        <g transform="translate(0, 48) rotate(10)">
          <path d="M -11 0 L 11 0 L 10 46 L -10 46 Z" fill="#181C26" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={52} r={11} fill="#334155" stroke={INK} strokeWidth={4} />
        </g>
      </g>

      {/* Shaded Neck */}
      <path d="M -16 -134 L 16 -134 L 22 -104 L -22 -104 Z" fill="#334155" stroke={INK} strokeWidth={4.5} />

      {/* Iconic Elongated Silver Dome Helmet & Exposed Mouth */}
      <g transform="translate(0, -158)">
        <path
          d="M -32 10 L -38 -62 C -42 -128 42 -128 38 -62 L 32 10 C 24 32 -24 32 -32 10 Z"
          fill="#CBD5E1"
          stroke={INK}
          strokeWidth={5.5}
        />
        <path d="M 0 -108 C 28 -108 36 -66 32 8 L 0 22 Z" fill="#94A3B8" opacity={0.75} />
        <path d="M -28 -68 L 28 -68" stroke="#38BDF8" strokeWidth={3.5} opacity={0.85} />
        {/* Exposed Lower Mouth Cutout */}
        <path d="M -20 4 L 20 4 L 16 26 C 6 32 -6 32 -16 26 Z" fill="#E2B99B" stroke={INK} strokeWidth={3.5} />
        <path d="M -10 16 Q 0 20 10 16" fill="none" stroke="#57392A" strokeWidth={3} strokeLinecap="round" />
      </g>
    </g>
  );
};

/**
 * 10. Sheriff Strange: Grounded Doctor Strange in white-and-black Battleworld Sheriff cloak/sash.
 * Modes: 'loyal' | 'teleport_betrayal' | 'ash_dissolve'.
 */
export const SheriffStrangeRig25D: React.FC<
  SecretWarsRigBaseProps & {
    mode?: SheriffStrangeMode;
    ashProgress?: number;
  }
> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  rimColor = '#A7F3D0',
  mode = 'loyal',
  ashProgress = 0.7,
}) => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame * 0.08) * 3.5;
  const collarSway = Math.sin(frame * 0.09) * 5;
  const isAsh = mode === 'ash_dissolve';
  const ash = isAsh ? Math.max(0, Math.min(1, ashProgress)) : 0;

  return (
    <g
      transform={`translate(${x}, ${y + breathe}) scale(${flipX ? -scale : scale}, ${scale})`}
      opacity={isAsh ? Math.max(0.15, 1 - ash * 0.8) : 1}
    >
      <ellipse cx={0} cy={226} rx={76} ry={15} fill="rgba(0,0,0,0.45)" opacity={1 - ash * 0.75} />

      {/* High-Collared White & Black Sheriff Cloak */}
      <path
        d={`M ${-96 - collarSway} -120 L -116 206 L 116 206 L ${96 + collarSway} -120 C 72 -176 34 -168 20 -116 L -20 -116 C -34 -168 -72 -176 ${-96 - collarSway} -120 Z`}
        fill="#E2E8F0"
        stroke={INK}
        strokeWidth={5.5}
      />
      <path d="M -92 -116 L -48 202 L 48 202 L 92 -116" fill="#0F172A" opacity={0.35} />
      <path d={`M ${-96 - collarSway} -120 L -116 204`} fill="none" stroke={rimColor} strokeWidth={3} opacity={0.65} />

      {/* Grounded Legs & Boots */}
      <path d="M -36 46 L -10 46 L -16 218 L -44 218 Z" fill="#0F172A" stroke={INK} strokeWidth={5} />
      <path d="M 10 46 L 36 46 L 44 218 L 16 218 Z" fill="#1E293B" stroke={INK} strokeWidth={5} />
      <path d="M -48 212 L -12 212 L -10 226 L -52 226 Z" fill="#090C10" stroke={INK} strokeWidth={4.5} />
      <path d="M 12 212 L 48 212 L 52 226 L 10 226 Z" fill="#090C10" stroke={INK} strokeWidth={4.5} />

      {/* Sheriff Tunic & White Diagonal Sash */}
      <path d="M -58 -106 L 58 -106 L 46 52 L -46 52 Z" fill="#181C24" stroke={INK} strokeWidth={5.5} />
      <polygon points="-50,-104 -26,-104 46,44 22,44" fill="#F8FAFC" stroke={INK} strokeWidth={3.5} />
      <circle cx={0} cy={-56} r={16} fill="#EAB308" stroke={INK} strokeWidth={3.5} />
      <circle cx={0} cy={-56} r={6} fill="#10B981" />

      {/* Articulated Arms & Hands */}
      <g transform={`translate(-58, -94) rotate(${mode === 'teleport_betrayal' ? 42 : 16})`}>
        <path d="M -12 0 L 12 0 L 10 52 L -10 52 Z" fill="#181C24" stroke={INK} strokeWidth={5} />
        <g transform="translate(0, 48) rotate(-18)">
          <path d="M -11 0 L 11 0 L 10 46 L -10 46 Z" fill="#334155" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={52} r={11} fill="#E8BEA0" stroke={INK} strokeWidth={4} />
        </g>
      </g>
      <g transform={`translate(58, -94) rotate(${mode === 'teleport_betrayal' ? -42 : -16})`}>
        <path d="M -12 0 L 12 0 L 10 52 L -10 52 Z" fill="#181C24" stroke={INK} strokeWidth={5} />
        <g transform="translate(0, 48) rotate(18)">
          <path d="M -11 0 L 11 0 L 10 46 L -10 46 Z" fill="#334155" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={52} r={11} fill="#E8BEA0" stroke={INK} strokeWidth={4} />
          {mode === 'teleport_betrayal' && (
            <g transform={`translate(0, 68) rotate(${frame * 3})`}>
              <circle cx={0} cy={0} r={34} fill="rgba(245,158,11,0.22)" stroke="#F59E0B" strokeWidth={3} />
              <rect x={-22} y={-22} width={44} height={44} fill="none" stroke="#FCD34D" strokeWidth={2.5} />
            </g>
          )}
        </g>
      </g>

      {/* Shaded Neck */}
      <path d="M -15 -134 L 15 -134 L 21 -104 L -21 -104 Z" fill="#C99978" stroke={INK} strokeWidth={4.5} />

      {/* Strange Head with Silver Temples & Goatee */}
      <g transform="translate(0, -156)">
        <path d="M -32 -22 C -32 -54 32 -54 32 -22 L 28 16 C 18 34 -18 34 -28 16 Z" fill="#E8BEA0" stroke={INK} strokeWidth={5} />
        <path d="M -34 -24 C -36 -56 36 -56 34 -24 C 20 -40 -20 -40 -34 -24 Z" fill="#1E293B" stroke={INK} strokeWidth={4.5} />
        <path d="M -34 -26 L -24 -38 M 34 -26 L 24 -38" stroke="#CBD5E1" strokeWidth={5.5} strokeLinecap="round" />
        <ellipse cx={-12} cy={-8} rx={5.5} ry={3.2} fill="#F8FAFC" />
        <ellipse cx={12} cy={-8} rx={5.5} ry={3.2} fill="#F8FAFC" />
        <circle cx={-12} cy={-8} r={2.2} fill="#0F172A" />
        <circle cx={12} cy={-8} r={2.2} fill="#0F172A" />
        <path d="M -12 10 L 12 10 L 6 28 L 0 32 L -6 28 Z" fill="#1E293B" />
      </g>

      {/* Dissolving Ash Particles */}
      {isAsh && ash > 0.05 && (
        <g>
          {Array.from({length: 16}).map((_, i) => (
            <circle
              key={i}
              cx={((i % 4) - 1.5) * 32 + ash * 78}
              cy={-160 + i * 22 - ash * 90}
              r={3.5}
              fill="#CBD5E1"
              opacity={Math.max(0, 1 - ash * 0.6)}
            />
          ))}
        </g>
      )}
    </g>
  );
};
